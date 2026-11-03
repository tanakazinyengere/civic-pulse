import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Mail, Lock, User, ArrowLeft, Building2, Shield, LogIn, UserPlus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from 'sonner';
import { withTimeout } from '@/lib/fetchWithTimeout';
import { Capacitor } from '@capacitor/core';

// Google refuses sign-in inside an embedded web view and a localhost redirect cannot return to the app, so inside the Android app
// people use email and password; the web site keeps Google and Apple.
const IN_APP = Capacitor.isNativePlatform();
const WEB_ORIGIN = 'https://civicpulse-2zl.pages.dev';

type AuthMode = 'login' | 'signup';
type UserType = 'general' | 'municipality';

const Auth = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [mode, setMode] = useState<AuthMode>('login');
  const [userType, setUserType] = useState<UserType>('general');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'signup') {
        const { error } = await withTimeout(
          supabase.auth.signUp({
            email, password,
            options: {
              data: { display_name: displayName, user_type: userType },
              emailRedirectTo: IN_APP ? WEB_ORIGIN : window.location.origin,
            },
          }),
          10000,
          "Sign up is taking too long. Please check your connection and try again."
        );
        if (error) throw error;
        toast.success('Check your email to confirm your account!');
      } else {
        const { error } = await withTimeout(
          supabase.auth.signInWithPassword({ email, password }),
          10000,
          "Login is taking too long. Please check your connection and try again."
        );
        if (error) throw error;
        toast.success('Welcome back!');
        navigate('/dashboard');
      }
    } catch (error: any) {
      toast.error(error.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (error) {
      toast.error(error.message ?? 'Google sign-in failed');
      setLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'apple',
      options: { redirectTo: window.location.origin },
    });
    if (error) {
      toast.error(error.message ?? 'Apple sign-in failed');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="civic-gradient border-b border-primary/20">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={() => navigate('/')} className="flex items-center gap-2 text-primary-foreground/70 hover:text-primary-foreground transition-colors min-h-[44px]">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary-foreground/20 backdrop-blur-sm">
            <Zap className="w-5 h-5 text-[hsl(var(--civic-cyan))]" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-primary-foreground font-heading tracking-tight">{t('app.name')}</h1>
            <p className="text-xs text-primary-foreground/70">{t('app.tagline')}</p>
          </div>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm space-y-6"
        >
          <div className="text-center">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-2">
              {mode === 'login' ? <LogIn className="w-6 h-6 text-primary" /> : <UserPlus className="w-6 h-6 text-primary" />}
            </span>
            <h2 className="text-xl font-bold font-heading text-foreground">
              {mode === 'login' ? t('auth.welcomeBack') : t('auth.joinMovement')}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {mode === 'login' ? t('auth.loginSubtitle') : t('auth.signupSubtitle')}
            </p>
          </div>

          {!IN_APP && (
            <>
              {/* Social Sign In */}
              <div className="space-y-2">
                <Button onClick={handleGoogleSignIn} variant="outline" size="lg" className="w-full gap-2 text-sm glass-card min-h-[44px]">
                  <svg className="w-4 h-4" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                  Continue with Google
                </Button>
                <Button onClick={handleAppleSignIn} variant="outline" size="lg" className="w-full gap-2 text-sm glass-card min-h-[44px]">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>
                  Continue with Apple
                </Button>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-border" />
                <span className="text-xs text-muted-foreground">or</span>
                <div className="flex-1 h-px bg-border" />
              </div>
            </>
          )}

          {/* User Type Selection (signup only) */}
          <AnimatePresence>
            {mode === 'signup' && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-2">
                <label className="text-sm font-medium text-foreground">{t('auth.joiningAs')}</label>
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => setUserType('general')}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all min-h-[44px] ${userType === 'general' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'}`}>
                    <User className={`w-6 h-6 ${userType === 'general' ? 'text-primary' : 'text-muted-foreground'}`} />
                    <div className="text-center">
                      <p className="text-sm font-semibold text-foreground">{t('auth.civicHero')}</p>
                      <p className="text-[10px] text-muted-foreground">{t('auth.speakUpRally')}</p>
                    </div>
                  </button>
                  <button type="button" onClick={() => setUserType('municipality')}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all min-h-[44px] ${userType === 'municipality' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'}`}>
                    <Building2 className={`w-6 h-6 ${userType === 'municipality' ? 'text-primary' : 'text-muted-foreground'}`} />
                    <div className="text-center">
                      <p className="text-sm font-semibold text-foreground">{t('auth.municipality')}</p>
                      <p className="text-[10px] text-muted-foreground">{t('auth.respondResolve')}</p>
                    </div>
                  </button>
                </div>
                {userType === 'municipality' && (
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-accent/10 border border-accent/20">
                    <Shield className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                    <p className="text-xs text-muted-foreground">Municipality accounts require admin verification.</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">{t('auth.yourName')}</label>
                <div className="relative">
                  <User className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder={t('auth.namePlaceholder')} className="pl-10 min-h-[44px] rounded-2xl" required />
                </div>
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">{t('auth.email')}</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <Input type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="pl-10 min-h-[44px] rounded-2xl" required />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">{t('auth.password')}</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <Input type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="pl-10 min-h-[44px] rounded-2xl" required minLength={6} />
              </div>
            </div>

            {/* Clickwrap consent */}
            {mode === 'signup' && (
              <div className="flex items-start gap-2">
                <input type="checkbox" id="terms-agree" required className="mt-1 rounded border-input" />
                <label htmlFor="terms-agree" className="text-[10px] text-muted-foreground leading-tight">
                  I agree to the{' '}
                  <a href="/terms" target="_blank" className="text-primary hover:underline">Terms of Service</a>
                  {' '}and{' '}
                  <a href="/privacy" target="_blank" className="text-primary hover:underline">Privacy Policy</a>
                </label>
              </div>
            )}

            <Button type="submit" disabled={loading} size="lg" className="w-full text-base min-h-[44px] rounded-2xl">
              {loading ? 'Hang tight...' : mode === 'login' ? t('nav.login') : t('auth.joinMovement')}
            </Button>
          </form>

          <p className="text-[10px] text-center text-muted-foreground">
            We believe in privacy. Your data is encrypted and protected with industry-standard security.
          </p>

          <div className="text-center">
            <button onClick={() => setMode(mode === 'login' ? 'signup' : 'login')} className="text-sm text-muted-foreground hover:text-foreground transition-colors min-h-[44px]">
              {mode === 'login' ? t('auth.newHere') : t('auth.alreadyHero')}
            </button>
          </div>

          <button onClick={() => navigate('/')} className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors min-h-[44px]">
            {t('auth.backHome')}
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default Auth;
