import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, Loader2, Lock, MapPin, Shield, User } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import BrandMark from '@/components/BrandMark';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { api, ApiError } from '@/lib/api';
import {
  getStoredLocation,
  storeLocation,
  type UserLocation,
} from '@/lib/userLocation';
import { toast } from 'sonner';

type Mode = 'signup' | 'signin';

const Auth = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t } = useLanguage();
  const { user, isDemo, signIn, signUp, signInDemo, updateDemoProfile, refreshProfile } = useAuth();
  const requestedMode = searchParams.get('mode');
  const [mode, setMode] = useState<Mode>(
    requestedMode === 'login' || requestedMode === 'signin' ? 'signin' : 'signup'
  );
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [accepted, setAccepted] = useState(true);
  const [loading, setLoading] = useState(false);
  const [serverUnavailable, setServerUnavailable] = useState(false);

  // Only ever follow an internal path, never an absolute URL. Links use either
  // `redirect` or `returnTo`, so accept both instead of silently dropping the
  // page the visitor was trying to reach.
  const requested = searchParams.get('redirect') ?? searchParams.get('returnTo');
  const redirectTo = requested && requested.startsWith('/') && !requested.startsWith('//') ? requested : '/dashboard';

  useEffect(() => {
    if (user) navigate(redirectTo, { replace: true });
  }, [user, navigate, redirectTo]);

  const persistLocation = async (location: UserLocation) => {
    storeLocation(location);
    if (isDemo) {
      updateDemoProfile({ city: location.city, country: location.country });
      return;
    }
    try {
      await api.profile.update({ city: location.city, country: location.country });
      await refreshProfile();
    } catch (error) {
      console.warn('Could not save the detected city:', error);
    }
  };

  const enter = async () => {
    if (loading) return;
    if (!accepted) {
      toast.error(t('auth.termsRequired'));
      return;
    }
    if (mode === 'signup' && !displayName.trim()) {
      toast.error(t('auth.displayNamePlaceholder'));
      return;
    }
    if (!email.trim()) {
      toast.error(t('auth.emailRequired'));
      return;
    }
    if (!password) {
      toast.error(t('auth.passwordRequired'));
      return;
    }
    if (mode === 'signup' && password.length < 8) {
      toast.error(t('auth.passwordHint'));
      return;
    }

    setLoading(true);
    setServerUnavailable(false);

    try {
      if (mode === 'signup') {
        await signUp({ email: email.trim(), password, displayName: displayName.trim() });
      } else {
        await signIn({ email: email.trim(), password });
      }

      // Only keep a location the user already confirmed. A first-time visitor
      // is detected on the dashboard instead of being dropped into Harare.
      const saved = getStoredLocation();
      if (saved) await persistLocation(saved);

      navigate(redirectTo, { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 0) {
          setServerUnavailable(true);
          toast.error(t('auth.serverUnavailable'));
        } else if (error.status === 401) {
          toast.error(t('auth.invalidCredentials'));
        } else if (error.status === 409) {
          toast.error(t('auth.accountExists'));
        } else {
          toast.error(error.message);
        }
      } else {
        console.error(error);
        toast.error('Could not sign you in. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void enter();
  };

  const enterPreview = () => {
    const saved = getStoredLocation();
    signInDemo({
      email: email.trim() || undefined,
      displayName: mode === 'signup' ? displayName.trim() || undefined : undefined,
      userType: 'general',
    });
    if (saved) persistLocation(saved);
    navigate(redirectTo, { replace: true });
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-background">
      <div className="mx-auto grid min-h-screen max-w-6xl lg:grid-cols-[1.05fr_0.95fr]">
        {/* Brand panel */}
        <div className="relative hidden overflow-hidden bg-[#07111f] p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="pointer-events-none absolute -left-24 top-24 h-80 w-80 rounded-full bg-cyan-400/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-amber-400/10 blur-3xl" />

          <button onClick={() => navigate('/')} className="relative flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/10 text-cyan-300 ring-1 ring-white/15">
              <BrandMark className="h-5 w-5" />
            </span>
            <span className="font-heading text-base font-bold tracking-tight">Civic Pulse</span>
          </button>

          <div className="relative max-w-md">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/45">Your account</p>
            <h1 className="mt-4 font-heading text-4xl font-bold leading-[1.08] tracking-[-0.03em]">
              Your neighbourhood. Your voice. One tap away.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-white/60">
              Create an account or sign back in. We find your city automatically, so reports land in the right
              place from the first photo.
            </p>

            <ul className="mt-8 space-y-3">
              {[
                'Report concerns with a photo and exact location',
                'Back neighbours with upvotes and comments',
                'Track every fix and earn civic XP',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-white/75">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <p className="relative text-[10px] font-medium uppercase tracking-[0.16em] text-white/35">
            In partnership with AfriPRIME
          </p>
        </div>

        {/* Form panel */}
        <div className="flex flex-col">
          <header className="flex items-center justify-between px-4 py-4 sm:px-8">
            <button
              onClick={() => navigate('/')}
              className="flex h-9 items-center gap-2 rounded-full px-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
              {t('common.close')}
            </button>
            <LanguageSwitcher />
          </header>

          <div className="flex flex-1 items-center justify-center px-4 pb-10 pt-2 sm:px-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="w-full max-w-sm"
            >
              <div className="mb-7 flex items-center gap-3 lg:hidden">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-foreground text-background">
                  <BrandMark className="h-6 w-6" />
                </span>
                <span className="font-heading text-lg font-bold tracking-tight">Civic Pulse</span>
              </div>

              <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">{t('auth.title')}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {mode === 'signup' ? t('auth.signUpSubtitle') : t('auth.signInSubtitle')}
              </p>

              <div className="mt-5 flex rounded-2xl border bg-muted/50 p-1">
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  aria-pressed={mode === 'signup'}
                  className={`flex-1 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                    mode === 'signup' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'
                  }`}
                >
                  {t('auth.createAccount')}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('signin')}
                  aria-pressed={mode === 'signin'}
                  className={`flex-1 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                    mode === 'signin' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'
                  }`}
                >
                  {t('auth.signIn')}
                </button>
              </div>

              <form onSubmit={onSubmit} className="mt-5 space-y-4">
                {mode === 'signup' && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground" htmlFor="auth-name">
                      {t('auth.displayName')}
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="auth-name"
                        value={displayName}
                        onChange={(event) => setDisplayName(event.target.value)}
                        placeholder={t('auth.displayNamePlaceholder')}
                        className="h-12 rounded-2xl ps-10"
                        autoComplete="name"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground" htmlFor="auth-email">
                    {t('auth.email')}
                  </label>
                  <Input
                    id="auth-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    className="h-12 rounded-2xl"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground" htmlFor="auth-password">
                    {t('auth.password')}
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder={mode === 'signup' ? t('auth.passwordPlaceholder') : '••••••••'}
                      className="h-12 rounded-2xl ps-10 pe-11"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                      className="absolute end-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <label className="flex items-start gap-2 text-[10px] leading-snug text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={accepted}
                    onChange={(event) => setAccepted(event.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 rounded border-input"
                  />
                  <span>
                    {t('auth.terms')}{' '}
                    <a href="/terms" target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">
                      Terms
                    </a>{' '}
                    ·{' '}
                    <a href="/privacy" target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">
                      Privacy
                    </a>
                  </span>
                </label>

                <Button
                  type="submit"
                  disabled={loading}
                  size="lg"
                  className="h-12 w-full gap-2 rounded-2xl bg-foreground text-sm font-semibold text-background hover:bg-foreground/90"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
                  {loading
                    ? t('auth.signingIn')
                    : mode === 'signup'
                      ? t('auth.createAccount')
                      : t('auth.signIn')}
                  {!loading && <ArrowRight className="h-4 w-4 rtl:rotate-180" />}
                </Button>
              </form>

              <p className="mt-4 flex items-start gap-1.5 rounded-xl border bg-muted/40 p-3 text-[10px] leading-snug text-muted-foreground">
                <Shield className="mt-0.5 h-3 w-3 shrink-0" />
                {t('auth.secureNote')}
              </p>

              {(serverUnavailable || isDemo) && (
                <button
                  type="button"
                  onClick={enterPreview}
                  className="mt-3 w-full rounded-xl border border-dashed px-3 py-2.5 text-[11px] font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                >
                  {t('auth.previewCta')}
                  <span className="mt-0.5 block text-[10px] font-normal text-muted-foreground/80">
                    {t('auth.previewNote')}
                  </span>
                </button>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
