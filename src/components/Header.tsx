import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Bell,
  CheckCheck,
  ChevronDown,
  CircleHelp,
  CreditCard,
  Handshake,
  Heart,
  LogOut,
  MapPin,
  Plus,
  Search,
  Settings,
  Shield,
  Sparkles,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import SettingsSheet from '@/components/SettingsSheet';
import CivicLevel from '@/components/CivicLevel';
import { getLevelForPoints } from '@/components/CivicLevel';
import { getXpForUser } from '@/lib/xp';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';

export interface AppNotification {
  id: string;
  title: string;
  body?: string;
  time?: string;
  tone?: 'report' | 'xp' | 'rank';
}

interface HeaderProps {
  onReportClick: () => void;
  cityName?: string;
  countryName?: string;
  onOpenLeaderboard?: () => void;
  /** Search lives in the header on the map dashboard. */
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  onSearchSubmit?: () => void;
  onDonate?: () => void;
  notifications?: AppNotification[];
  /** Leaderboard only appears after the person has filed their first report. */
  leaderboardUnlocked?: boolean;
}

const READ_KEY = 'civicpulse_notifications_read';

const readSeen = (): string[] => {
  try {
    const raw = localStorage.getItem(READ_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const Header = ({
  onReportClick,
  cityName,
  countryName,
  onOpenLeaderboard,
  searchValue = '',
  onSearchChange,
  onSearchSubmit,
  onDonate,
  notifications = [],
  leaderboardUnlocked = false,
}: HeaderProps) => {
  const { user, profile, isAdmin, isMunicipality, signOut } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [seen, setSeen] = useState<string[]>(readSeen);
  const menuRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (event: MouseEvent) => {
      const target = event.target as Node;
      if (menuRef.current && !menuRef.current.contains(target)) setMenuOpen(false);
      if (notificationsRef.current && !notificationsRef.current.contains(target)) setNotificationsOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setNotificationsOpen(false);
        setMobileSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    if (mobileSearchOpen) mobileSearchRef.current?.focus();
  }, [mobileSearchOpen]);

  const unread = useMemo(
    () => notifications.filter((item) => !seen.includes(item.id)).length,
    [notifications, seen]
  );

  const markAllRead = () => {
    const next = Array.from(new Set([...seen, ...notifications.map((item) => item.id)]));
    setSeen(next);
    try {
      localStorage.setItem(READ_KEY, JSON.stringify(next));
    } catch {
      // storage may be blocked; the badge still clears for this session
    }
  };

  const displayName =
    profile?.display_name || user?.user_metadata?.display_name || user?.email?.split('@')[0] || 'Resident';
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part: string) => part[0]?.toUpperCase())
    .join('');
  const points = Math.max(Number(profile?.points) || 0, getXpForUser(user?.id));
  const level = getLevelForPoints(points).level;

  const go = (path: string) => {
    setMenuOpen(false);
    setNotificationsOpen(false);
    navigate(path);
  };

  const submitSearch = () => {
    setMobileSearchOpen(false);
    onSearchSubmit?.();
  };

  const searchField = (
    <div className="relative w-full">
      <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        value={searchValue}
        onChange={(event) => onSearchChange?.(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') submitSearch();
        }}
        placeholder={t('search.placeholder')}
        aria-label={t('search.placeholder')}
        className="h-11 w-full rounded-full border border-border/70 bg-muted/60 ps-10 pe-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/40 focus:bg-card focus:ring-2 focus:ring-primary/15"
      />
    </div>
  );

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-2 px-3 sm:h-20 sm:gap-4 sm:px-5">
          <button
            onClick={() => navigate(user ? '/dashboard' : '/')}
            className="flex shrink-0 items-center gap-2.5"
            aria-label={t('nav.home')}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-foreground text-background sm:h-11 sm:w-11">
              <svg viewBox="0 0 32 32" className="h-5 w-5 sm:h-6 sm:w-6" fill="none" aria-hidden="true">
                <path
                  d="M4 17h5l2.2-6.5L15 24l3.2-10.5 2.3 6.5h7.5"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="hidden min-w-0 flex-col text-start sm:flex">
              <span className="font-heading text-sm font-bold leading-none tracking-tight text-foreground">
                {t('app.name')}
              </span>
              <button
                onClick={() => user && go('/profile')}
                className="mt-1 flex max-w-[10rem] items-center gap-0.5 truncate text-[10px] text-muted-foreground transition-colors hover:text-foreground"
                title={t('profile.title')}
              >
                <MapPin className="h-2.5 w-2.5 shrink-0" />
                <span className="truncate">
                  {cityName ? `${cityName}${countryName ? `, ${countryName}` : ''}` : t('app.tagline')}
                </span>
              </button>
            </span>
          </button>

          {/* Search lives in the top header */}
          <div className="hidden min-w-0 flex-1 md:block">{searchField}</div>

          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
            <button
              onClick={() => setMobileSearchOpen((value) => !value)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
              aria-label={t('header.search')}
              aria-expanded={mobileSearchOpen}
            >
              {mobileSearchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
            </button>

            {isAdmin || isMunicipality ? (
              <button
                onClick={() => navigate(isAdmin ? '/admin' : '/dashboard')}
                className="hidden h-9 items-center gap-1 rounded-full border bg-card px-2.5 text-[10px] font-semibold text-muted-foreground transition-colors hover:text-foreground lg:flex"
              >
                <Shield className="h-3 w-3" />
                {isAdmin ? 'Admin' : t('auth.municipality')}
              </button>
            ) : null}

            {user ? (
              <>
                {leaderboardUnlocked && (
                  <button
                    onClick={onOpenLeaderboard}
                    className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-amber-600"
                    aria-label={t('nav.leaderboard')}
                    title={t('nav.leaderboard')}
                  >
                    <Trophy className="h-5 w-5" />
                  </button>
                )}

                {onDonate && (
                  <button
                    onClick={onDonate}
                    className="hidden h-10 items-center gap-1.5 rounded-full border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted sm:flex"
                    aria-label={t('donate')}
                  >
                    <Heart className="h-4 w-4 text-rose-500" />
                    {t('donate')}
                  </button>
                )}

                <div className="relative" ref={notificationsRef}>
                  <button
                    onClick={() => {
                      setNotificationsOpen((value) => !value);
                      setMenuOpen(false);
                    }}
                    className="relative flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    aria-label={t('header.notifications')}
                    aria-expanded={notificationsOpen}
                  >
                    <Bell className="h-5 w-5" />
                    {unread > 0 && (
                      <span className="absolute end-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[9px] font-bold text-destructive-foreground">
                        {unread > 9 ? '9+' : unread}
                      </span>
                    )}
                  </button>

                  <AnimatePresence>
                    {notificationsOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.98 }}
                        transition={{ duration: 0.16 }}
                        className="fixed inset-x-3 top-[4.5rem] z-[130] w-auto overflow-hidden rounded-2xl border bg-popover shadow-xl sm:inset-x-auto sm:end-5 sm:top-[5.5rem] sm:w-[22rem]"
                      >
                        <div className="flex items-center justify-between border-b px-4 py-3">
                          <p className="text-sm font-semibold text-foreground">{t('header.notifications')}</p>
                          <button
                            onClick={markAllRead}
                            className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                          >
                            <CheckCheck className="h-3 w-3" />
                            {t('header.markAllRead')}
                          </button>
                        </div>
                        <div className="max-h-[60vh] overflow-y-auto">
                          {notifications.length === 0 ? (
                            <p className="px-4 py-8 text-center text-xs text-muted-foreground">
                              {t('header.noNotifications')}
                            </p>
                          ) : (
                            notifications.slice(0, 8).map((item) => {
                              const unreadItem = !seen.includes(item.id);
                              return (
                                <div
                                  key={item.id}
                                  className={`flex gap-3 border-b px-4 py-3 last:border-0 ${
                                    unreadItem ? 'bg-primary/[0.04]' : ''
                                  }`}
                                >
                                  <span
                                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                                      item.tone === 'rank'
                                        ? 'bg-amber-500/15 text-amber-600'
                                        : item.tone === 'xp'
                                          ? 'bg-emerald-500/15 text-emerald-600'
                                          : 'bg-primary/10 text-primary'
                                    }`}
                                  >
                                    {item.tone === 'rank' ? (
                                      <Trophy className="h-3.5 w-3.5" />
                                    ) : item.tone === 'xp' ? (
                                      <Sparkles className="h-3.5 w-3.5" />
                                    ) : (
                                      <MapPin className="h-3.5 w-3.5" />
                                    )}
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <p className="text-xs font-semibold text-foreground">{item.title}</p>
                                    {item.body && (
                                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{item.body}</p>
                                    )}
                                    {item.time && (
                                      <p className="mt-0.5 text-[9px] uppercase tracking-wide text-muted-foreground/70">
                                        {item.time}
                                      </p>
                                    )}
                                  </div>
                                  {unreadItem && <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />}
                                </div>
                              );
                            })
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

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
                    onClick={() => {
                      setMenuOpen((value) => !value);
                      setNotificationsOpen(false);
                    }}
                    className="flex h-10 items-center gap-1.5 rounded-full border bg-card ps-1 pe-1.5 transition-colors hover:bg-muted sm:pe-2"
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                  >
                    <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                      {profile?.avatar_url ? (
                        <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        initials || 'R'
                      )}
                    </span>
                    <ChevronDown
                      className={`hidden h-3 w-3 text-muted-foreground transition-transform sm:block ${
                        menuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {menuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.98 }}
                        transition={{ duration: 0.16 }}
                        className="fixed inset-x-3 top-[4.5rem] z-[130] w-auto overflow-hidden rounded-2xl border bg-popover shadow-xl sm:absolute sm:inset-x-auto sm:end-0 sm:top-full sm:mt-2 sm:w-[18.5rem]"
                        role="menu"
                      >
                        <div className="border-b p-4">
                          <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-xs font-bold text-primary">
                              {profile?.avatar_url ? (
                                <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
                              ) : (
                                initials || 'R'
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
                          <MenuItem icon={Award} label={t('menu.civicLevel')} onClick={() => go('/civic-level')} />
                          {leaderboardUnlocked && (
                            <MenuItem
                              icon={Trophy}
                              label={t('nav.leaderboard')}
                              onClick={() => {
                                setMenuOpen(false);
                                onOpenLeaderboard?.();
                              }}
                            />
                          )}
                          <MenuItem icon={CreditCard} label={t('nav.pricing')} onClick={() => go('/pricing')} />
                          <MenuItem icon={Handshake} label={t('nav.sponsors')} onClick={() => go('/sponsors')} />
                          <MenuItem icon={CircleHelp} label={t('nav.help')} onClick={() => go('/faq')} />
                        </div>

                        <div className="border-t p-1.5">
                          {onDonate && (
                            <MenuItem
                              icon={Heart}
                              label={t('donate')}
                              onClick={() => {
                                setMenuOpen(false);
                                onDonate();
                              }}
                            />
                          )}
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
                            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-start text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
                            role="menuitem"
                          >
                            <LogOut className="h-4 w-4" /> {t('nav.signout')}
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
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

        <AnimatePresence>
          {mobileSearchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden border-t border-border/60 md:hidden"
            >
              <div className="px-3 py-2.5">
                <div className="relative">
                  <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    ref={mobileSearchRef}
                    value={searchValue}
                    onChange={(event) => onSearchChange?.(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') submitSearch();
                    }}
                    placeholder={t('search.placeholder')}
                    aria-label={t('search.placeholder')}
                    className="h-11 w-full rounded-full border border-border/70 bg-muted/60 ps-10 pe-10 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary/40 focus:bg-card focus:ring-2 focus:ring-primary/15"
                  />
                  {searchValue && (
                    <button
                      onClick={() => onSearchChange?.('')}
                      className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                      aria-label={t('common.close')}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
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
    className="flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-start text-sm text-foreground transition-colors hover:bg-muted"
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
