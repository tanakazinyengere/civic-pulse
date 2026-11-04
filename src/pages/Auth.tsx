import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Building2, CheckCircle2, Loader2, MapPin, Shield, User } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  getStoredLocation,
  storeLocation,
  type UserLocation,
} from '@/lib/userLocation';
import { toast } from 'sonner';

const Auth = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user, signInDemo, updateDemoProfile } = useAuth();
  const [userType, setUserType] = useState<'general' | 'municipality'>('general');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [accepted, setAccepted] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true });
  }, [user, navigate]);

  const persistLocation = (location: UserLocation) => {
    storeLocation(location);
    updateDemoProfile({ city: location.city, country: location.country });
  };

  const enter = (provider?: 'google' | 'apple') => {
    if (loading) return;
    if (!accepted) {
      toast.error('Please accept the Terms and Privacy Policy to continue.');
      return;
    }

    setLoading(true);
    const saved = getStoredLocation();

    try {
      const profile = signInDemo({
        email: email || `${provider ?? 'civic'}.hero@civicpulse.demo`,
        displayName: displayName || (provider === 'google' ? 'Google User' : provider === 'apple' ? 'Apple User' : 'Resident'),
        userType,
      });

      // Only keep a location the user already confirmed. A first-time visitor
      // is detected on the dashboard instead of being dropped into Harare.
      if (saved) persistLocation(saved);

      // The dashboard detects the device location and asks the advocate to
      // confirm any move, so nothing is overwritten silently here.
      navigate('/dashboard', { replace: true });
    } catch (error) {
      console.error(error);
      toast.error('Could not start the preview. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    enter();
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-background">
      <div className="mx-auto grid min-h-screen max-w-6xl lg:grid-cols-[1.05fr_0.95fr]">
        {/* Brand panel */}
        <div className="relative hidden overflow-hidden bg-[#07111f] p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="pointer-events-none absolute -left-24 top-24 h-80 w-80 rounded-full bg-cyan-400/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-amber-400/10 blur-3xl" />

          <button onClick={() => navigate('/')} className="relative flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
              <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
                <path
                  d="M4 17h5l2.2-6.5L15 24l3.2-10.5 2.3 6.5h7.5"
                  stroke="url(#authGradient)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <defs>
                  <linearGradient id="authGradient" x1="4" y1="10" x2="28" y2="24" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#00F2FF" />
                    <stop offset="1" stopColor="#FFB020" />
                  </linearGradient>
                </defs>
              </svg>
            </span>
            <span className="font-heading text-base font-bold tracking-tight">Civic Pulse</span>
          </button>

          <div className="relative max-w-md">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/45">Preview access</p>
            <h1 className="mt-4 font-heading text-4xl font-bold leading-[1.08] tracking-[-0.03em]">
              Your neighbourhood. Your voice. One tap away.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-white/60">
              No passwords while we are in preview. Pick a name, choose how you want to take part, and we will
              find your city automatically.
            </p>

            <ul className="mt-8 space-y-3">
              {[
                'Report concerns with a photo and exact location',
                'Rally neighbours with upvotes and comments',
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
              <ArrowLeft className="h-4 w-4" />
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
                  <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" aria-hidden="true">
                    <path
                      d="M4 17h5l2.2-6.5L15 24l3.2-10.5 2.3 6.5h7.5"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span className="font-heading text-lg font-bold tracking-tight">Civic Pulse</span>
              </div>

              <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">{t('auth.title')}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{t('auth.subtitle')}</p>

              <div className="mt-6 space-y-2">
                <Button
                  type="button"
                  onClick={() => enter('google')}
                  disabled={loading}
                  variant="outline"
                  size="lg"
                  className="h-12 w-full gap-2 rounded-2xl text-sm font-medium"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                  </svg>
                  {t('auth.continueGoogle')}
                </Button>
                <Button
                  type="button"
                  onClick={() => enter('apple')}
                  disabled={loading}
                  variant="outline"
                  size="lg"
                  className="h-12 w-full gap-2 rounded-2xl text-sm font-medium"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                  </svg>
                  {t('auth.continueApple')}
                </Button>
              </div>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-border" />
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{t('auth.or')}</span>
                <div className="h-px flex-1 bg-border" />
              </div>

              <form onSubmit={onSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground" htmlFor="auth-name">
                    {t('auth.displayName')}
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="auth-name"
                      value={displayName}
                      onChange={(event) => setDisplayName(event.target.value)}
                      placeholder={t('auth.displayNamePlaceholder')}
                      className="h-12 rounded-2xl pl-10"
                      autoComplete="name"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground" htmlFor="auth-email">
                    {t('auth.emailOptional')}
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
                  <p className="text-xs font-semibold text-foreground">{t('auth.joiningAs')}</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setUserType('general')}
                      className={`flex flex-col items-start gap-1 rounded-2xl border p-3 text-left transition-colors ${
                        userType === 'general' ? 'border-foreground bg-foreground/[0.03]' : 'hover:bg-muted/60'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                        <User className="h-3.5 w-3.5" /> {t('auth.general')}
                      </span>
                      <span className="text-[10px] text-muted-foreground">{t('auth.generalDesc')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setUserType('municipality')}
                      className={`flex flex-col items-start gap-1 rounded-2xl border p-3 text-left transition-colors ${
                        userType === 'municipality' ? 'border-foreground bg-foreground/[0.03]' : 'hover:bg-muted/60'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                        <Building2 className="h-3.5 w-3.5" /> {t('auth.municipality')}
                      </span>
                      <span className="text-[10px] text-muted-foreground">{t('auth.municipalityDesc')}</span>
                    </button>
                  </div>
                  {userType === 'municipality' && (
                    <p className="flex items-start gap-1.5 rounded-xl bg-amber-500/10 p-2.5 text-[10px] leading-snug text-amber-700 dark:text-amber-300">
                      <Shield className="mt-0.5 h-3 w-3 shrink-0" />
                      Municipality accounts are verified by an admin before response tools unlock.
                    </p>
                  )}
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
                  {loading ? t('auth.detecting') : t('auth.continue')}
                  {!loading && <ArrowRight className="h-4 w-4" />}
                </Button>
              </form>

              <p className="mt-4 flex items-start gap-1.5 rounded-xl border bg-muted/40 p-3 text-[10px] leading-snug text-muted-foreground">
                <Shield className="mt-0.5 h-3 w-3 shrink-0" />
                {t('auth.demoNote')}
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
