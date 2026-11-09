import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Box,
  ChevronDown,
  ChevronUp,
  List,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Plus,
  Satellite,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import Header, { type AppNotification } from '@/components/Header';
import CategoryFilter from '@/components/CategoryFilter';
import IssueCard from '@/components/IssueCard';
import IssueDetail from '@/components/IssueDetail';
import IssueMap, { type MapViewStyle } from '@/components/IssueMap';
import ReportForm from '@/components/ReportForm';
import TopVoices from '@/components/TopVoices';
import LocationChangePrompt from '@/components/LocationChangePrompt';
import DonateModal from '@/components/DonateModal';
import { IssueListSkeleton } from '@/components/SkeletonLoaders';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { getDemoIssuesForCity, type Issue, type IssueCategory } from '@/lib/mockData';
import {
  DEFAULT_LOCATION,
  detectDeviceLocation,
  getStoredLocation,
  sameLocation,
  storeLocation,
  type DetectedLocation,
  type UserLocation,
} from '@/lib/userLocation';
import { useRealReports } from '@/hooks/useRealReports';
import { getLocalReportsByUser } from '@/lib/localReports';
import { getRecommendedIssues, recordEngagement } from '@/lib/recommendations';
import { getXpLedger } from '@/lib/xp';

const DECLINED_LOCATION_KEY = 'civicpulse_location_declined';
const FIRST_REPORT_KEY = 'civicpulse_first_report_at';

const styles: { id: MapViewStyle; icon: typeof MapIcon; labelKey: string }[] = [
  { id: 'streets', icon: MapIcon, labelKey: 'map.streets' },
  { id: 'satellite', icon: Satellite, labelKey: 'map.satellite' },
  { id: '3d', icon: Box, labelKey: 'map.3d' },
];

const Index = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, profile, updateDemoProfile } = useAuth();
  const { t } = useLanguage();

  const [userLocation, setUserLocation] = useState<UserLocation>(
    () => getStoredLocation() ?? DEFAULT_LOCATION
  );
  const [detectedLocation, setDetectedLocation] = useState<DetectedLocation | null>(null);
  const [locationPromptOpen, setLocationPromptOpen] = useState(false);
  const [locating, setLocating] = useState(false);

  // A first-time visitor still gets a usable city while the real location
  // resolves. The placeholder is never persisted.
  useEffect(() => {
    let active = true;
    detectDeviceLocation({ timeout: 8000 }).then((detected) => {
      if (!active || !detected) return;
      const current = getStoredLocation();
      const declined = localStorage.getItem(DECLINED_LOCATION_KEY);
      if (declined === `${detected.city}|${detected.country}`) return;

      if (!current) {
        const next: UserLocation = {
          country: detected.country,
          city: detected.city,
          lat: detected.lat,
          lng: detected.lng,
          zoom: detected.zoom,
        };
        storeLocation(next);
        setUserLocation(next);
        updateDemoProfile({ city: next.city, country: next.country });
        return;
      }

      if (sameLocation(current, detected)) return;
      setDetectedLocation(detected);
      setLocationPromptOpen(true);
    });
    return () => {
      active = false;
    };
  }, [user?.id, updateDemoProfile]);

  const applyDetectedLocation = () => {
    if (!detectedLocation) return;
    const next: UserLocation = {
      country: detectedLocation.country,
      city: detectedLocation.city,
      lat: detectedLocation.lat,
      lng: detectedLocation.lng,
      zoom: detectedLocation.zoom,
    };
    storeLocation(next);
    setUserLocation(next);
    updateDemoProfile({ city: next.city, country: next.country });
    localStorage.removeItem(DECLINED_LOCATION_KEY);
    setLocationPromptOpen(false);
    setDetectedLocation(null);
  };

  const keepSavedLocation = () => {
    if (detectedLocation) {
      localStorage.setItem(DECLINED_LOCATION_KEY, `${detectedLocation.city}|${detectedLocation.country}`);
    }
    setLocationPromptOpen(false);
  };

  const cityIssues = useMemo(
    () =>
      getDemoIssuesForCity(
        userLocation.city,
        userLocation.country,
        userLocation.lat,
        userLocation.lng
      ),
    [userLocation.city, userLocation.country, userLocation.lat, userLocation.lng]
  );

  const {
    reports: realReports,
    loading: reportsLoading,
    error: reportsError,
    refetch: refetchReports,
  } = useRealReports(userLocation.city);

  const allIssues = useMemo(() => [...realReports, ...cityIssues], [cityIssues, realReports]);

  const [view, setView] = useState<'map' | 'list'>('map');
  const [mapStyle, setMapStyle] = useState<MapViewStyle>('streets');
  const [selectedCategory, setSelectedCategory] = useState<IssueCategory | 'all'>('all');
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [donateOpen, setDonateOpen] = useState(false);
  const [sheetExpanded, setSheetExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [reportTick, setReportTick] = useState(0);
  const [mapCenter, setMapCenter] = useState<[number, number]>([
    userLocation.lat,
    userLocation.lng,
  ]);
  const [mapZoom, setMapZoom] = useState(userLocation.zoom);
  const [xpTick, setXpTick] = useState(0);
  const lastLedgerId = useRef<string | null>(null);

  useEffect(() => {
    setMapCenter([userLocation.lat, userLocation.lng]);
    setMapZoom(userLocation.zoom);
  }, [userLocation.lat, userLocation.lng, userLocation.zoom]);

  useEffect(() => {
    if (searchQuery.trim()) setSheetExpanded(true);
  }, [searchQuery]);

  const filteredIssues = useMemo(() => {
    let issues =
      selectedCategory === 'all'
        ? allIssues
        : allIssues.filter((issue) => issue.category === selectedCategory);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      issues = issues.filter(
        (issue) =>
          issue.title.toLowerCase().includes(q) ||
          issue.description.toLowerCase().includes(q) ||
          issue.location.toLowerCase().includes(q)
      );
    }
    return issues;
  }, [selectedCategory, allIssues, searchQuery]);

  const selectedIssue = allIssues.find((issue) => issue.id === selectedIssueId);

  // Deep-link a report from the profile's "your reports" list.
  useEffect(() => {
    const requested = searchParams.get('issue');
    if (!requested || !allIssues.some((issue) => issue.id === requested)) return;
    setSelectedIssueId(requested);
    const next = new URLSearchParams(searchParams);
    next.delete('issue');
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, allIssues]);

  const myReports = useMemo(
    () => (user ? getLocalReportsByUser(user.id) : []),
    [user, reportTick]
  );

  const leaderboardUnlocked = Boolean(
    user &&
      (myReports.length > 0 ||
        (typeof window !== 'undefined' && localStorage.getItem(FIRST_REPORT_KEY)))
  );

  const xpLedger = useMemo(() => getXpLedger(user?.id).slice(0, 3), [user?.id, xpTick]);

  useEffect(() => {
    const latest = getXpLedger(user?.id)[0];
    if (!latest) return;
    if (lastLedgerId.current && lastLedgerId.current !== latest.id) setXpTick((value) => value + 1);
    lastLedgerId.current = latest.id;
  }, [allIssues, user?.id]);

  const recommended = useMemo(
    () =>
      getRecommendedIssues(filteredIssues, {
        userId: user?.id,
        center: { lat: mapCenter[0], lng: mapCenter[1] },
        limit: 3,
      }),
    [filteredIssues, user?.id, mapCenter]
  );

  const notifications = useMemo<AppNotification[]>(() => {
    const items: AppNotification[] = [];

    xpLedger.slice(0, 2).forEach((entry) => {
      items.push({
        id: `xp-${entry.id}`,
        title: t('notifications.xp', { points: String(entry.points) }),
        body: t(`xp.${entry.action}`) === `xp.${entry.action}` ? undefined : t(`xp.${entry.action}`),
        time: new Date(entry.at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
        tone: 'xp',
      });
    });

    allIssues
      .filter((issue) => !issue.isDemo)
      .slice(0, 4)
      .forEach((issue) => {
        items.push({
          id: `report-${issue.id}`,
          title: t('notifications.newReport'),
          body: issue.title,
          time: issue.createdAt,
          tone: 'report',
        });
      });

    if (leaderboardUnlocked) {
      items.push({
        id: 'rank-ready',
        title: t('notifications.rank'),
        body: t('leaderboard.subtitle'),
        tone: 'rank',
      });
    }

    return items;
  }, [xpLedger, allIssues, leaderboardUnlocked, t]);

  const openIssue = useCallback(
    (id: string) => {
      const issue = allIssues.find((item) => item.id === id);
      if (!issue) return;
      setSelectedIssueId(id);
      if (user) recordEngagement({ userId: user.id, type: 'open', category: issue.category, issueId: id });
    },
    [allIssues, user]
  );

  const handleReportCreated = useCallback(() => {
    setReportTick((value) => value + 1);
    setXpTick((value) => value + 1);
    refetchReports();
  }, [refetchReports]);

  const locateMe = () => {
    if (locating) return;
    setLocating(true);
    detectDeviceLocation({ timeout: 9000 }).then((detected) => {
      if (!detected) {
        setLocating(false);
        return;
      }
      const next: UserLocation = {
        country: detected.country,
        city: detected.city,
        lat: detected.lat,
        lng: detected.lng,
        zoom: detected.zoom,
      };
      storeLocation(next);
      setUserLocation(next);
      setMapCenter([detected.lat, detected.lng]);
      setMapZoom(Math.max(13, detected.zoom));
      setLocating(false);
    });
  };

  const targetCity = userLocation.city || profile?.city || '';

  return (
    <div className="relative flex h-[100dvh] flex-col overflow-hidden bg-background">
      <Header
        onReportClick={() => setReportOpen(true)}
        cityName={userLocation.city}
        countryName={userLocation.country}
        onOpenLeaderboard={() => setLeaderboardOpen(true)}
        onDonate={() => setDonateOpen(true)}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={() => setSheetExpanded(true)}
        notifications={notifications}
        leaderboardUnlocked={leaderboardUnlocked}
      />

      <main className="relative isolate min-h-0 flex-1 overflow-hidden">
        {/* Full-bleed map */}
        <div className="absolute inset-0">
          <IssueMap
            issues={filteredIssues}
            onIssueClick={openIssue}
            center={mapCenter}
            zoom={mapZoom}
            viewStyle={mapStyle}
            showLegend={false}
          />
        </div>

        {/* Filter chips float above the map */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[520] px-3 pt-3">
          <div className="pointer-events-auto flex items-center gap-2">
            <div
              data-tip="filter-bar"
              className="min-w-0 flex-1 overflow-hidden rounded-full border border-border/60 bg-background/90 px-1 shadow-sm backdrop-blur"
            >
              <CategoryFilter selected={selectedCategory} onSelect={setSelectedCategory} />
            </div>
            <button
              onClick={() => user && navigate('/profile#city-status')}
              className="hidden shrink-0 items-center gap-1.5 rounded-full border border-border/60 bg-background/90 px-3 py-2 text-[11px] font-semibold text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background sm:flex"
            >
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              {t('profile.cityStatus')}
            </button>
          </div>
        </div>

        {/* Map controls */}
        <div className="absolute right-3 top-16 z-[520] flex flex-col gap-2">
          <div className="overflow-hidden rounded-2xl border border-border/60 bg-background/95 shadow-lg backdrop-blur">
            {styles.map((style) => {
              const Icon = style.icon;
              const active = mapStyle === style.id;
              return (
                <button
                  key={style.id}
                  onClick={() => setMapStyle(style.id)}
                  aria-label={t(style.labelKey)}
                  aria-pressed={active}
                  title={t(style.labelKey)}
                  className={`flex h-10 w-10 items-center justify-center transition-colors ${
                    active
                      ? 'bg-foreground text-background'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </button>
              );
            })}
          </div>
          <button
            onClick={locateMe}
            aria-label={t('report.useLocation')}
            title={t('report.useLocation')}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border/60 bg-background/95 text-muted-foreground shadow-lg backdrop-blur transition-colors hover:bg-muted hover:text-foreground"
          >
            <LocateFixed className={`h-4 w-4 ${locating ? 'animate-pulse text-primary' : ''}`} />
          </button>
          <button
            onClick={() => setView('list')}
            aria-label={t('map.showList')}
            title={t('map.showList')}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border/60 bg-background/95 text-muted-foreground shadow-lg backdrop-blur transition-colors hover:bg-muted hover:text-foreground"
          >
            <List className="h-4 w-4" />
          </button>
        </div>

        {/* Report FAB, kept clear of the sheet */}
        {user && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 380, damping: 24, delay: 0.15 }}
            onClick={() => setReportOpen(true)}
            data-tip="report-btn"
            aria-label={t('header.report')}
            className={`absolute right-4 z-[540] flex h-14 w-14 items-center justify-center rounded-full bg-foreground text-background shadow-2xl transition-all hover:scale-105 ${
              sheetExpanded ? 'bottom-[calc(68dvh+0.75rem)]' : 'bottom-[calc(34dvh+0.75rem)]'
            }`}
          >
            <Plus className="h-6 w-6" />
          </motion.button>
        )}

        {/* Bottom sheet */}
        <section
          className={`absolute inset-x-0 bottom-0 z-[530] flex flex-col rounded-t-[1.75rem] border-t border-border/70 bg-background shadow-[0_-12px_40px_-20px_rgba(0,0,0,0.35)] transition-[height] duration-300 ease-out ${
            sheetExpanded ? 'h-[68dvh]' : 'h-[34dvh]'
          }`}
          data-tip="map-toggle"
        >
          <button
            onClick={() => setSheetExpanded((value) => !value)}
            className="flex w-full shrink-0 flex-col items-center pb-1 pt-2"
            aria-label={sheetExpanded ? t('map.showMap') : t('map.showList')}
          >
            <span className="h-1 w-10 rounded-full bg-border" />
          </button>

          <div className="flex shrink-0 items-center justify-between gap-3 px-4 pb-2 pt-1">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                <MapPin className="h-3 w-3" />
                {targetCity || t('location.city')}
              </p>
              <h2 className="truncate font-heading text-base font-bold text-foreground">
                {t('map.nearby')} · {filteredIssues.length}
              </h2>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                onClick={() => setView('list')}
                className="flex h-9 items-center gap-1.5 rounded-full border bg-card px-3 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted"
              >
                <List className="h-3.5 w-3.5" />
                {t('map.showList')}
              </button>
              <button
                onClick={() => setSheetExpanded((value) => !value)}
                aria-label={sheetExpanded ? t('map.showMap') : t('map.showList')}
                className="flex h-9 w-9 items-center justify-center rounded-full border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {sheetExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {reportsLoading && allIssues.length === 0 ? (
              <IssueListSkeleton count={2} />
            ) : filteredIssues.length === 0 ? (
              <div className="py-10 text-center text-muted-foreground">
                <p className="font-heading text-sm font-semibold">{t('noResults')}</p>
                <p className="mt-1 text-xs">{t('noResultsHint')}</p>
              </div>
            ) : (
              <>
                {recommended.length > 0 && !searchQuery.trim() && (
                  <div className="mb-3">
                    <p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      <Sparkles className="h-3 w-3 text-primary" />
                      {t('reco.title')}
                    </p>
                    <div className="scrollbar-hide -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1">
                      {recommended.map(({ issue, reasonKey }) => (
                        <button
                          key={issue.id}
                          onClick={() => openIssue(issue.id)}
                          className="w-[15rem] shrink-0 overflow-hidden rounded-2xl border bg-card text-start transition-shadow hover:shadow-md"
                        >
                          {issue.photos?.[0] ? (
                            <img
                              src={issue.photos[0].url}
                              alt=""
                              className="h-20 w-full object-cover"
                              loading="lazy"
                            />
                          ) : (
                            <div className="flex h-20 w-full items-center justify-center bg-muted">
                              <MapPin className="h-5 w-5 text-muted-foreground" />
                            </div>
                          )}
                          <div className="p-2.5">
                            <p className="line-clamp-1 text-xs font-semibold text-foreground">{issue.title}</p>
                            <p className="mt-0.5 line-clamp-1 text-[10px] text-muted-foreground">
                              {t(reasonKey, { category: t(`category.${issue.category}`) })}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2 pb-4">
                  {filteredIssues.map((issue) => (
                    <NearbyRow key={issue.id} issue={issue} onClick={() => openIssue(issue.id)} />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        {/* Full list view */}
        <AnimatePresence>
          {view === 'list' && (
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              className="absolute inset-0 z-[560] flex flex-col bg-background"
            >
              <div className="flex shrink-0 items-center justify-between gap-3 border-b px-4 py-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    {targetCity || t('location.city')}
                  </p>
                  <h2 className="truncate font-heading text-base font-bold text-foreground">
                    {t('map.results', { count: String(filteredIssues.length) })}
                  </h2>
                </div>
                <button
                  onClick={() => setView('map')}
                  className="flex h-9 items-center gap-1.5 rounded-full border bg-card px-3 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  <MapIcon className="h-3.5 w-3.5" />
                  {t('map.showMap')}
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
                {reportsError && realReports.length === 0 ? (
                  <div className="py-12 text-center text-muted-foreground">
                    <p className="font-heading text-sm font-semibold">{t('common.error')}</p>
                    <p className="mt-1 text-xs">{reportsError}</p>
                    <button
                      onClick={() => refetchReports()}
                      className="mt-4 text-xs font-semibold text-primary hover:underline"
                    >
                      {t('common.retry')}
                    </button>
                  </div>
                ) : filteredIssues.length === 0 ? (
                  <div className="py-12 text-center text-muted-foreground">
                    <p className="font-heading text-sm font-semibold">{t('noResults')}</p>
                    <p className="mt-1 text-xs">{t('noResultsHint')}</p>
                  </div>
                ) : (
                  <div className="mx-auto max-w-2xl space-y-3 pb-10">
                    {filteredIssues.map((issue) => (
                      <IssueCard key={issue.id} issue={issue} onClick={openIssue} />
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Report detail — its own tab, header replaced */}
        <AnimatePresence>
          {selectedIssue && (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.22 }}
              className="fixed inset-0 z-[1400] flex flex-col overflow-y-auto bg-background"
            >
              <div className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-3 border-b bg-background/95 px-3 backdrop-blur-xl">
                <button
                  onClick={() => setSelectedIssueId(null)}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label={t('issue.back')}
                >
                  <ArrowLeft className="h-5 w-5 rtl:rotate-180" />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-heading text-sm font-bold text-foreground">{t('header.report')}</p>
                  <p className="truncate text-[10px] text-muted-foreground">{selectedIssue.location}</p>
                </div>
                <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold text-muted-foreground">
                  {t(`category.${selectedIssue.category}`)}
                </span>
              </div>
              <div className="mx-auto w-full max-w-2xl px-4 pb-24 pt-4">
                <IssueDetail issue={selectedIssue} onBack={() => setSelectedIssueId(null)} showBack={false} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <ReportForm open={reportOpen} onClose={() => setReportOpen(false)} onReportCreated={handleReportCreated} />

      <LocationChangePrompt
        open={locationPromptOpen}
        saved={userLocation}
        detected={detectedLocation ?? userLocation}
        onUseDetected={applyDetectedLocation}
        onStay={keepSavedLocation}
        onClose={() => setLocationPromptOpen(false)}
      />

      <DonateModal open={donateOpen} onClose={() => setDonateOpen(false)} />

      <AnimatePresence>
        {leaderboardOpen && leaderboardUnlocked && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1600] flex items-end justify-center bg-foreground/40 backdrop-blur-sm sm:items-center sm:p-4"
            onClick={() => setLeaderboardOpen(false)}
          >
            <motion.div
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              onClick={(event) => event.stopPropagation()}
              className="w-full rounded-t-3xl bg-background p-5 shadow-2xl sm:max-w-2xl sm:rounded-3xl"
              role="dialog"
              aria-modal="true"
              aria-label={t('leaderboard.title')}
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="flex items-center gap-2 font-heading text-base font-bold text-foreground">
                  <Trophy className="h-4 w-4 text-amber-500" />
                  {t('leaderboard.title')}
                </p>
                <button
                  onClick={() => setLeaderboardOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label={t('common.close')}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <TopVoices issues={allIssues} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const NearbyRow = ({ issue, onClick }: { issue: Issue; onClick: () => void }) => {
  const { t } = useLanguage();
  const statusLabel =
    issue.status === 'in-progress'
      ? t('status.inProgress')
      : issue.status === 'resolved'
        ? t('status.resolved')
        : t('status.open');

  return (
    <motion.button
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl border bg-card p-2.5 text-start transition-shadow hover:shadow-md"
    >
      {issue.photos?.[0] ? (
        <img src={issue.photos[0].url} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" loading="lazy" />
      ) : (
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-muted">
          <MapPin className="h-5 w-5 text-muted-foreground" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            {t(`category.${issue.category}`)}
          </span>
          <span className="shrink-0 text-[9px] font-semibold text-muted-foreground">· {statusLabel}</span>
        </span>
        <span className="mt-0.5 block truncate text-xs font-semibold text-foreground">{issue.title}</span>
        <span className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground">
          <MapPin className="h-2.5 w-2.5 shrink-0" />
          <span className="truncate">{issue.location}</span>
        </span>
      </span>
      <span className="shrink-0 rounded-full bg-muted px-2 py-1 text-[10px] font-bold text-muted-foreground">
        {issue.upvotes}
      </span>
    </motion.button>
  );
};

export default Index;
