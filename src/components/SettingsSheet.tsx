import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Globe, LogOut, Moon, Sun, User, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useGhostGuide } from '@/components/GhostGuide';

interface SettingsSheetProps {
  open: boolean;
  onClose: () => void;
}

const SettingsSheet = ({ open, onClose }: SettingsSheetProps) => {
  const { user, profile, isDemo, signOut } = useAuth();
  const { t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { tutorialMode, setTutorialMode } = useGhostGuide();
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  const name = profile?.display_name || user?.user_metadata?.display_name || user?.email?.split('@')[0] || 'Civic Hero';
  const email = user?.email || '';
  const initials =
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part: string) => part[0]?.toUpperCase())
      .join('') || 'CH';

  const go = (path: string) => {
    onClose();
    navigate(path);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[1500] flex justify-end bg-foreground/35 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 40, opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            onClick={(event) => event.stopPropagation()}
            className="flex h-full w-full max-w-sm flex-col border-l bg-background shadow-2xl"
            style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
            role="dialog"
            aria-modal="true"
            aria-label={t('settings.title')}
          >
            <div className="flex items-center justify-between border-b px-5 py-4">
              <h2 className="font-heading text-lg font-bold tracking-tight text-foreground">{t('settings.title')}</h2>
              <button
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label={t('common.close')}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
              {/* Account */}
              <div className="flex items-center gap-3 rounded-2xl border bg-card p-3">
                <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-sm font-bold text-primary">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    initials
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">{name}</p>
                  <p className="truncate text-[11px] text-muted-foreground">{email}</p>
                </div>
                {isDemo && (
                  <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-600">
                    Preview
                  </span>
                )}
              </div>

              <p className="mb-2 mt-5 px-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                {t('settings.account')}
              </p>
              <div className="overflow-hidden rounded-2xl border bg-card">
                <button
                  onClick={() => go('/profile')}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-foreground transition-colors hover:bg-muted/60"
                >
                  <User className="h-4 w-4 text-muted-foreground" /> {t('profile.title')}
                </button>
                <button
                  onClick={() => go('/civic-level')}
                  className="flex w-full items-center gap-3 border-t px-4 py-3 text-left text-sm text-foreground transition-colors hover:bg-muted/60"
                >
                  <Globe className="h-4 w-4 text-muted-foreground" /> {t('menu.civicLevel')}
                </button>
              </div>

              <p className="mb-2 mt-5 px-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                {t('settings.preferences')}
              </p>
              <div className="overflow-hidden rounded-2xl border bg-card">
                <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <div className="min-w-0">
                    <p className="text-sm text-foreground">{t('settings.language')}</p>
                    <p className="text-[10px] text-muted-foreground">{t('settings.languageHint')}</p>
                  </div>
                  <LanguageSwitcher align="right" />
                </div>

                <div className="flex items-center justify-between gap-3 border-t px-4 py-3">
                  <p className="text-sm text-foreground">{t('settings.appearance')}</p>
                  <div className="flex rounded-full border bg-muted/60 p-0.5">
                    <button
                      onClick={() => theme === 'dark' && toggleTheme()}
                      className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors ${
                        theme === 'light' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'
                      }`}
                    >
                      <Sun className="h-3 w-3" /> {t('settings.light')}
                    </button>
                    <button
                      onClick={() => theme === 'light' && toggleTheme()}
                      className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors ${
                        theme === 'dark' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'
                      }`}
                    >
                      <Moon className="h-3 w-3" /> {t('settings.dark')}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t px-4 py-3">
                  <p className="text-sm text-foreground">{t('settings.tutorials')}</p>
                  <button
                    onClick={() => setTutorialMode(!tutorialMode)}
                    className={`relative h-6 w-11 rounded-full transition-colors ${
                      tutorialMode ? 'bg-primary' : 'bg-muted'
                    }`}
                    role="switch"
                    aria-checked={tutorialMode}
                    aria-label={t('settings.tutorials')}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        tutorialMode ? 'translate-x-[1.375rem]' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
              </div>

              <p className="mb-2 mt-5 px-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                {t('footer.company')}
              </p>
              <div className="overflow-hidden rounded-2xl border bg-card">
                {[
                  { label: t('nav.pricing'), path: '/pricing' },
                  { label: t('nav.sponsors'), path: '/sponsors' },
                  { label: t('nav.help'), path: '/faq' },
                  { label: t('footer.privacy'), path: '/privacy' },
                  { label: t('footer.terms'), path: '/terms' },
                ].map((item, index) => (
                  <button
                    key={item.path}
                    onClick={() => go(item.path)}
                    className={`flex w-full items-center justify-between px-4 py-3 text-left text-sm text-foreground transition-colors hover:bg-muted/60 ${
                      index > 0 ? 'border-t' : ''
                    }`}
                  >
                    {item.label}
                    <span className="text-muted-foreground">›</span>
                  </button>
                ))}
              </div>

              <button
                onClick={async () => {
                  onClose();
                  await signOut();
                  navigate('/');
                }}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/10"
              >
                <LogOut className="h-4 w-4" /> {t('settings.signout')}
              </button>

              <p className="mt-5 text-center text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                Civic Pulse · v1.0 preview
              </p>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SettingsSheet;
