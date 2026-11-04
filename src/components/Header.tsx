import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  DollarSign,
  HelpCircle,
  MapPin,
  Plus,
  Settings,
  Shield,
  Sparkles,
  Star,
  Trophy,
  User,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import SettingsSheet from '@/components/SettingsSheet';
import CivicLevel from '@/components/CivicLevel';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';

interface HeaderProps {
  onReportClick: () => void;
  cityName?: string;
  countryName?: string;
  onOpenLeaderboard?: () => void;
  onOpenSettings?: () => void;
}

const Header = ({ onReportClick, cityName, countryName, onOpenLeaderboard }: HeaderProps) => {
  const { user, profile, isAdmin, isMunicipality, signOut } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const displayName =
    profile?.display_name || user?.user_metadata?.display_name || user?.email?.split('@')[0] || 'Civic Hero';
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part: string) => part[0]?.toUpperCase())
    .join('');
  const points = profile?.points || 0;
  const level = profile?.level || 1;

  const go = (path: string) => {
    setMenuOpen(false);
    navigate(path);
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-2 px-3 sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <button
              onClick={() => navigate(user ? '/dashboard' : '/')}
              className="flex shrink-0 items-center gap-2.5"
              aria-label="Go to home"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-foreground text-background">
                <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
                  <path
                    d="M4 17h5l2.2-6.5L15 24l3.2-10.5 2.3 6.5h7.5"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="hidden min-w-0 flex-col text-left xs:flex sm:flex">
                <span className="font-heading text-sm font-bold leading-none tracking-tight text-foreground">
                  {t('app.name')}
                </span>
                <span className="mt-1 flex max-w-[9rem] items-center gap-0.5 truncate text-[10px] text-muted-foreground">
                  <MapPin className="h-2.5 w-2.5 shrink-0" />
                  <span className="truncate">{cityName ? `${cityName}${countryName ? `, ${countryName}` : ''}` : t('app.tagline')}</span>
                </span>
              </span>
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {isAdmin || isMunicipality ? (
              <button
                onClick={() => navigate(isAdmin ? '/admin' : '/dashboard')}
                className="hidden h-8 items-center gap-1 rounded-full border bg-card px-2.5 text-[10px] font-semibold text-muted-foreground transition-colors hover:text-foreground sm:flex"
              >
                <Shield className="h-3 w-3" />
                {isAdmin ? 'Admin' : t('auth.municipality')}
              </button>
            ) : null}

            {user ? (
              <>
                <Button
                  onClick={onReportClick}
                  size="sm"
                  className="h-10 gap-1.5 rounded-full bg-foreground px-3 text-xs font-semibold text-background hover:bg-foreground/90 sm:px-4"
                  data-tip="report-btn"
                >
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">{t('header.report')}</span>
                </Button>

                <div className="relative" ref={menuRef}>
                  <button
                    onClick={() => setMenuOpen((value) => !value)}
                    className="flex h-10 items-center gap-1.5 rounded-full border bg-card pl-1 pr-1.5 transition-colors hover:bg-muted sm:pr-2"
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                  >
                    <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                      {profile?.avatar_url ? (
                        <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        initials || 'CH'
                      )}
                    </span>
                    <ChevronDown className={`h-3 w-3 text-muted-foreground transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {menuOpen && (
                    <div
                      className="absolute right-0 top-full z-[120] mt-2 w-[min(18rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border bg-popover shadow-xl"
                      role="menu"
                    >
                      <div className="border-b p-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-xs font-bold text-primary">
                            {profile?.avatar_url ? (
                              <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
                            ) : (
                              initials || 'CH'
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-foreground">{displayName}</p>
                            <p className="truncate text-[10px] text-muted-foreground">{t('menu.advocate')}</p>
                          </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between rounded-xl bg-muted/60 px-2.5 py-2">
                          <CivicLevel points={points} level={level} compact />
                          <span className="text-[10px] font-semibold text-muted-foreground">{points} XP</span>
                        </div>
                      </div>

                      <div className="p-1.5">
                        <MenuItem icon={User} label={t('profile.title')} onClick={() => go('/profile')} />
                        <MenuItem icon={Sparkles} label={t('menu.civicLevel')} onClick={() => go('/civic-level')} />
                        <MenuItem
                          icon={Trophy}
                          label={t('nav.leaderboard')}
                          onClick={() => {
                            setMenuOpen(false);
                            onOpenLeaderboard?.();
                          }}
                        />
                        <MenuItem icon={DollarSign} label={t('nav.pricing')} onClick={() => go('/pricing')} />
                        <MenuItem icon={Star} label={t('nav.sponsors')} onClick={() => go('/sponsors')} />
                        <MenuItem icon={HelpCircle} label={t('nav.help')} onClick={() => go('/faq')} />
                      </div>

                      <div className="border-t p-1.5">
                        <MenuItem
                          icon={Settings}
                          label={t('settings.title')}
                          hint={t('menu.settingsHint')}
                          onClick={() => {
                            setMenuOpen(false);
                            setSettingsOpen(true);
                          }}
                        />
                        <button
                          onClick={async () => {
                            setMenuOpen(false);
                            await signOut();
                            navigate('/');
                          }}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
                          role="menuitem"
                        >
                          <Users className="h-4 w-4" /> {t('nav.signout')}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <Button
                onClick={() => navigate('/auth')}
                size="sm"
                className="h-10 rounded-full bg-foreground px-4 text-xs font-semibold text-background hover:bg-foreground/90"
              >
                {t('nav.login')}
              </Button>
            )}
          </div>
        </div>
      </header>

      <SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
};

const MenuItem = ({
  icon: Icon,
  label,
  hint,
  onClick,
}: {
  icon: typeof User;
  label: string;
  hint?: string;
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    className="flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-muted"
    role="menuitem"
  >
    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
    <span className="min-w-0">
      <span className="block truncate font-medium">{label}</span>
      {hint && <span className="block truncate text-[10px] text-muted-foreground">{hint}</span>}
    </span>
  </button>
);

export default Header;
