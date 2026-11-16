import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { api, ApiError, getToken, setToken, type AuthResponse } from '@/lib/api';
import { syncRemoteCaches } from '@/lib/remoteCaches';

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

export interface Credentials {
  email: string;
  password: string;
}

export interface SignUpInput extends Credentials {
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
  signIn: (input: Credentials) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<void>;
  signInDemo: (input?: DemoSignInInput) => DemoProfile;
  updateDemoProfile: (patch: Partial<DemoProfile>) => void;
  refreshProfile: () => Promise<void>;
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

const makeSession = (token: string, user: User): Session =>
  ({
    access_token: token,
    refresh_token: '',
    expires_in: 60 * 60 * 24 * 30,
    expires_at: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30,
    token_type: 'bearer',
    user,
  }) as Session;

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
  const [demoActive, setDemoActive] = useState(!!INITIAL_DEMO);
  const [roles, setRoles] = useState<AppRole[]>(
    INITIAL_DEMO?.profile?.user_type === 'municipality' ? ['municipality'] : []
  );
  const [profile, setProfile] = useState<any | null>(INITIAL_DEMO?.profile ?? null);
  const demoRef = useRef<StoredDemoSession | null>(INITIAL_DEMO);

  // Restore a real session from the API. A demo session always wins so the
  // offline preview keeps working exactly as before.
  useEffect(() => {
    if (demoRef.current) {
      setLoading(false);
      return;
    }

    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }

    let active = true;
    api.auth
      .me()
      .then(({ user: nextUser, profile: nextProfile, roles: nextRoles }) => {
        if (!active) return;
        setUser(nextUser);
        setProfile(nextProfile);
        setRoles(nextRoles);
        setSession(makeSession(token, nextUser));
        void syncRemoteCaches();
      })
      .catch((error) => {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          setToken(null);
        } else {
          console.warn('Could not restore the Civic Pulse session:', error);
        }
        setUser(null);
        setProfile(null);
        setRoles([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const clearDemo = useCallback(() => {
    demoRef.current = null;
    setDemoActive(false);
    try {
      localStorage.removeItem(DEMO_KEY);
    } catch {
      // ignore storage failures
    }
  }, []);

  const applyAuth = useCallback((response: AuthResponse) => {
    clearDemo();
    setToken(response.token);
    setUser(response.user);
    setProfile(response.profile);
    setRoles(response.roles);
    setSession(makeSession(response.token, response.user));
    setLoading(false);
    void syncRemoteCaches();
  }, [clearDemo]);

  const signIn = useCallback(
    async (input: Credentials) => {
      const response = await api.auth.signIn({
        email: input.email.trim(),
        password: input.password,
      });
      applyAuth(response);
    },
    [applyAuth]
  );

  const signUp = useCallback(
    async (input: SignUpInput) => {
      const response = await api.auth.signUp({
        email: input.email.trim(),
        password: input.password,
        displayName: input.displayName?.trim(),
        userType: input.userType || 'general',
      });
      applyAuth(response);
    },
    [applyAuth]
  );

  const persistDemo = useCallback((next: StoredDemoSession) => {
    demoRef.current = next;
    try {
      localStorage.setItem(DEMO_KEY, JSON.stringify(next));
      localStorage.setItem(DEMO_IDENTITY_KEY, JSON.stringify(next));
    } catch (error) {
      console.warn('Could not persist demo session:', error);
    }
    setToken(null);
    setUser(next.user);
    setSession(null);
    setProfile(next.profile);
    setRoles(next.profile.user_type === 'municipality' ? ['municipality'] : []);
    setDemoActive(true);
    setLoading(false);
  }, []);

  const signInDemo = useCallback((input?: DemoSignInInput): DemoProfile => {
    const existing = demoRef.current ?? readDemoSession() ?? readDemoIdentity();
    const email = input?.email?.trim() || existing?.user.email || 'hero@civicpulse.demo';
    const fallbackName = email.split('@')[0]?.replace(/[._-]+/g, ' ') || 'Resident';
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

  const refreshProfile = useCallback(async () => {
    if (demoRef.current || !user?.id) return;
    try {
      const { profile: nextProfile } = await api.profile.get(user.id);
      setProfile(nextProfile);
    } catch (error) {
      console.warn('Could not refresh profile:', error);
    }
  }, [user?.id]);

  const signOut = useCallback(async () => {
    clearDemo();
    try {
      await api.auth.signOut();
    } catch {
      // The token may already be expired; clearing it locally is enough.
    }
    setToken(null);
    setUser(null);
    setSession(null);
    setRoles([]);
    setProfile(null);
    setLoading(false);
  }, [clearDemo]);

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
        isDemo: demoActive,
        demoProfile: demoActive ? demoRef.current?.profile ?? null : null,
        signIn,
        signUp,
        signInDemo,
        updateDemoProfile,
        refreshProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
