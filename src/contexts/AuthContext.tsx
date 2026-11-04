import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { User, Session } from '@supabase/supabase-js';

export type AppRole = 'admin' | 'municipality' | 'general';

export interface DemoProfile {
  display_name: string;
  avatar_url: string | null;
  bio: string;
  city: string;
  country: string;
  website: string;
  linkedin: string;
  twitter: string;
  points: number;
  user_type: 'general' | 'municipality';
  created_at: string;
}

export interface DemoSignInInput {
  email?: string;
  displayName?: string;
  userType?: 'general' | 'municipality';
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  roles: AppRole[];
  isAdmin: boolean;
  isMunicipality: boolean;
  profile: any | null;
  isDemo: boolean;
  demoProfile: DemoProfile | null;
  signInDemo: (input?: DemoSignInInput) => DemoProfile;
  updateDemoProfile: (patch: Partial<DemoProfile>) => void;
  signOut: () => Promise<void>;
}

interface StoredDemoSession {
  user: User;
  profile: DemoProfile;
}

const DEMO_KEY = 'civicpulse_demo_session_v1';
// Keeps the preview identity (and therefore its reports + XP) on this device
// even after signing out, so the demo feels like a real returning account.
const DEMO_IDENTITY_KEY = 'civicpulse_demo_identity_v1';

const defaultProfile = (name: string, email: string, type: 'general' | 'municipality'): DemoProfile => ({
  display_name: name,
  avatar_url: null,
  bio: '',
  city: '',
  country: '',
  website: '',
  linkedin: '',
  twitter: '',
  points: 0,
  user_type: type,
  created_at: new Date().toISOString(),
});

const makeDemoUser = (email: string, name: string, type: string, id?: string): User => {
  const now = new Date().toISOString();
  return {
    id: id || `demo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    aud: 'authenticated',
    role: 'authenticated',
    email,
    email_confirmed_at: now,
    phone: '',
    confirmed_at: now,
    last_sign_in_at: now,
    app_metadata: { provider: 'demo', providers: ['demo'] },
    user_metadata: { display_name: name, user_type: type },
    identities: [],
    created_at: now,
    updated_at: now,
  } as unknown as User;
};

const readDemoSession = (): StoredDemoSession | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(DEMO_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredDemoSession;
    if (!parsed?.user?.id) return null;
    return parsed;
  } catch {
    return null;
  }
};

const readDemoIdentity = (): StoredDemoSession | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(DEMO_IDENTITY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredDemoSession;
    if (!parsed?.user?.id) return null;
    return parsed;
  } catch {
    return null;
  }
};

const INITIAL_DEMO = readDemoSession();

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(INITIAL_DEMO?.user ?? null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(!INITIAL_DEMO);
  const [roles, setRoles] = useState<AppRole[]>(
    INITIAL_DEMO?.profile?.user_type === 'municipality' ? ['municipality'] : []
  );
  const [profile, setProfile] = useState<any | null>(INITIAL_DEMO?.profile ?? null);
  const demoRef = useRef<StoredDemoSession | null>(INITIAL_DEMO);

  const fetchUserData = async (userId: string) => {
    const [rolesRes, profileRes] = await Promise.all([
      supabase.from('user_roles').select('role').eq('user_id', userId),
      supabase.from('profiles').select('*').eq('user_id', userId).single(),
    ]);
    if (rolesRes.data) setRoles(rolesRes.data.map((r: any) => r.role as AppRole));
    if (profileRes.data) setProfile(profileRes.data);
  };

  useEffect(() => {
    // A local demo session always wins. Supabase is only used when a real
    // session exists and no demo session has been created on this device.
    if (demoRef.current) {
      setLoading(false);
      return;
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, nextSession) => {
        if (demoRef.current) return;
        setSession(nextSession);
        setUser(nextSession?.user ?? null);
        if (nextSession?.user) {
          setTimeout(async () => {
            await fetchUserData(nextSession.user.id);
          }, 0);
        } else {
          setRoles([]);
          setProfile(null);
        }
        setLoading(false);
      }
    );

    supabase.auth
      .getSession()
      .then(async ({ data: { session: nextSession } }) => {
        if (demoRef.current) return;
        setSession(nextSession);
        setUser(nextSession?.user ?? null);
        if (nextSession?.user) await fetchUserData(nextSession.user.id);
      })
      .catch((error) => {
        console.warn('Could not restore Supabase session:', error);
      })
      .finally(() => {
        if (!demoRef.current) setLoading(false);
      });

    return () => subscription.unsubscribe();
  }, []);

  const persistDemo = useCallback((next: StoredDemoSession) => {
    demoRef.current = next;
    try {
      localStorage.setItem(DEMO_KEY, JSON.stringify(next));
      localStorage.setItem(DEMO_IDENTITY_KEY, JSON.stringify(next));
    } catch (error) {
      console.warn('Could not persist demo session:', error);
    }
    setUser(next.user);
    setSession(null);
    setProfile(next.profile);
    setRoles(next.profile.user_type === 'municipality' ? ['municipality'] : []);
    setLoading(false);
  }, []);

  const signInDemo = useCallback((input?: DemoSignInInput): DemoProfile => {
    const existing = demoRef.current ?? readDemoSession() ?? readDemoIdentity();
    const email = input?.email?.trim() || existing?.user.email || 'hero@civicpulse.demo';
    const fallbackName = email.split('@')[0]?.replace(/[._-]+/g, ' ') || 'Civic Hero';
    const name = (input?.displayName?.trim() || existing?.profile.display_name || fallbackName).replace(/\b\w/g, (c) => c.toUpperCase());
    const type = input?.userType || existing?.profile.user_type || 'general';

    const nextUser = makeDemoUser(email, name, type, existing?.user.id);
    const nextProfile: DemoProfile = {
      ...(existing?.profile ?? defaultProfile(name, email, type)),
      display_name: name,
      user_type: type,
      created_at: existing?.profile.created_at || new Date().toISOString(),
    };

    persistDemo({ user: nextUser, profile: nextProfile });
    return nextProfile;
  }, [persistDemo]);

  // Stable identity matters: the location effect in Home depends on it, and a
  // new function each render would restart location detection on every render.
  const updateDemoProfile = useCallback((patch: Partial<DemoProfile>) => {
    const current = demoRef.current;
    if (!current) return;
    const nextProfile = { ...current.profile, ...patch };
    const nextUser = {
      ...current.user,
      user_metadata: {
        ...(current.user.user_metadata || {}),
        display_name: nextProfile.display_name,
        user_type: nextProfile.user_type,
      },
    } as User;
    persistDemo({ user: nextUser, profile: nextProfile });
  }, [persistDemo]);

  const signOut = useCallback(async () => {
    demoRef.current = null;
    try {
      localStorage.removeItem(DEMO_KEY);
    } catch {
      // ignore storage failures
    }
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.warn('Supabase signOut failed:', error);
    }
    setUser(null);
    setSession(null);
    setRoles([]);
    setProfile(null);
    setLoading(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        roles,
        isAdmin: roles.includes('admin'),
        isMunicipality: roles.includes('municipality'),
        profile,
        isDemo: !!demoRef.current,
        demoProfile: demoRef.current?.profile ?? null,
        signInDemo,
        updateDemoProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
