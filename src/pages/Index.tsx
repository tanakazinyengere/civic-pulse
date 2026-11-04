import { useState, useMemo, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Map, List, Plus, Search, Zap } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import CategoryFilter from '@/components/CategoryFilter';
import IssueCard from '@/components/IssueCard';
import IssueDetail from '@/components/IssueDetail';
import IssueMap from '@/components/IssueMap';
import ReportForm from '@/components/ReportForm';
import ActiveMissions from '@/components/ActiveMissions';
import TopVoices from '@/components/TopVoices';
import LocationChangePrompt from '@/components/LocationChangePrompt';
import { IssueListSkeleton, MapSkeleton } from '@/components/SkeletonLoaders';
import { getDemoIssuesForCity, type IssueCategory } from '@/lib/mockData';
import {
  DEFAULT_LOCATION,
  detectDeviceLocation,
  formatCityCountry,
  getStoredLocation,
  sameLocation,
  storeLocation,
  type DetectedLocation,
  type UserLocation,
} from '@/lib/userLocation';
import { useRealReports } from '@/hooks/useRealReports';

const DECLINED_LOCATION_KEY = 'civicpulse_location_declined';

const Index = () => {
  const navigate = useNavigate();
  const { user, updateDemoProfile } = useAuth();
  const { t } = useLanguage();

  const [userLocation, setUserLocation] = useState<UserLocation>(
    () => getStoredLocation() ?? DEFAULT_LOCATION
  );
  const [detectedLocation, setDetectedLocation] = useState<DetectedLocation | null>(null);
  const [locationPromptOpen, setLocationPromptOpen] = useState(false);

  // A first-time visitor still gets a usable city instead of being bounced
  // back to the landing page. The default is only a placeholder until device
  // or network location resolves — we do not persist it.

  useEffect(() => {
    let active = true;
    detectDeviceLocation({ timeout: 8000 }).then((detected) => {
      if (!active || !detected) return;
      const current = getStoredLocation();
      const declined = localStorage.getItem(DECLINED_LOCATION_KEY);
      if (declined === `${detected.city}|${detected.country}`) return;

      // No saved city yet: treat the detection as the answer rather than
      // dumping a Bulawayo visitor into Harare until they tap a prompt.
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

  const allIssues = useMemo(() => [...cityIssues, ...realReports], [cityIssues, realReports]);

  const [view, setView] = useState<'map' | 'list'>('map');
  const [selectedCategory, setSelectedCategory] = useState<IssueCategory | 'all'>('all');
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMapReady(true), 600);
    return () => clearTimeout(timer);
  }, []);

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

  const handleReportCreated = useCallback(() => {
    refetchReports();
  }, [refetchReports]);

  const openLeaderboard = useCallback(() => {
    if (!user) return;
    setSelectedIssueId(null);
    setView('map');
    window.setTimeout(() => {
      document.getElementById('leaderboard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }, [user]);

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-background">
      <Header
        onReportClick={() => setReportOpen(true)}
        cityName={userLocation.city}
        countryName={userLocation.country}
        onOpenLeaderboard={openLeaderboard}
      />

      {/* Demo banner */}
      <div className="border-b border-accent/20 bg-accent/10 px-4 py-2">
        <p className="mx-auto flex max-w-5xl items-center justify-center gap-1.5 text-center text-[11px] text-accent-foreground/80">
          <Zap className="h-3 w-3 shrink-0" />
          <span className="line-clamp-2 sm:line-clamp-none">
            {t('demo.banner', { city: userLocation.city })}
          </span>
        </p>
      </div>

      {/* Search + View Toggle + Filters */}
      <div className="container mx-auto max-w-5xl space-y-3 px-4 pb-2 pt-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder={t('search.placeholder')}
            className="h-11 w-full rounded-2xl border border-input bg-card pl-10 pr-4 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
            aria-label={t('search.placeholder')}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-1 rounded-2xl border bg-card p-1" data-tip="map-toggle">
            <button
              onClick={() => setView('map')}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium transition-all ${
                view === 'map'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              aria-pressed={view === 'map'}
            >
              <Map className="h-4 w-4" /> {t('map')}
            </button>
            <button
              onClick={() => setView('list')}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium transition-all ${
                view === 'list'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              aria-pressed={view === 'list'}
            >
              <List className="h-4 w-4" /> {t('list')}
            </button>
          </div>
          <div className="min-w-0 flex-1 overflow-hidden">
            <CategoryFilter selected={selectedCategory} onSelect={setSelectedCategory} />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto max-w-5xl flex-1 px-4 pb-24">
        <AnimatePresence mode="wait">
          {selectedIssue ? (
            <motion.div
              key="detail"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mx-auto max-w-2xl py-2"
            >
              <IssueDetail issue={selectedIssue} onBack={() => setSelectedIssueId(null)} />
            </motion.div>
          ) : view === 'map' ? (
            <motion.div
              key="map"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <div className="relative h-[clamp(320px,calc(100dvh-360px),620px)] overflow-hidden rounded-2xl">
                {!mapReady ? (
                  <MapSkeleton />
                ) : (
                  <IssueMap
                    issues={filteredIssues}
                    onIssueClick={setSelectedIssueId}
                    center={[userLocation.lat, userLocation.lng]}
                    zoom={userLocation.zoom}
                  />
                )}
                {!user && (
                  <div className="absolute right-3 top-3 z-[1000] max-w-[210px] rounded-2xl border bg-card/95 p-3 shadow-glass backdrop-blur">
                    <p className="mb-2 text-[11px] leading-snug text-muted-foreground">
                      {t('guest.mapOnly')}
                    </p>
                    <button
                      onClick={() => navigate('/auth')}
                      className="text-[11px] font-semibold text-primary hover:underline"
                    >
                      {t('nav.login')} →
                    </button>
                  </div>
                )}
              </div>

              <div data-tip="missions">
                <ActiveMissions />
              </div>

              {user && <TopVoices issues={allIssues} />}
            </motion.div>
          ) : (
            <motion.div
              key="list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mx-auto max-w-2xl space-y-4 py-2"
            >
              {reportsError && realReports.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">
                  <p className="font-heading text-lg font-semibold">{t('common.error')}</p>
                  <p className="mt-1 text-sm">{reportsError}</p>
                  <button
                    onClick={() => refetchReports()}
                    className="mt-4 text-sm font-semibold text-primary hover:underline"
                  >
                    {t('common.retry')}
                  </button>
                </div>
              ) : reportsLoading && allIssues.length === 0 ? (
                <IssueListSkeleton count={3} />
              ) : filteredIssues.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">
                  <p className="font-heading text-lg font-semibold">{t('noResults')}</p>
                  <p className="mt-1 text-sm">{t('noResultsHint')}</p>
                </div>
              ) : (
                filteredIssues.map((issue) => (
                  <IssueCard key={issue.id} issue={issue} onClick={setSelectedIssueId} />
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile FAB */}
      {user && (
        <button
          onClick={() => setReportOpen(true)}
          data-tip="report-btn"
          aria-label={t('header.report')}
          className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-5 z-[900] flex h-14 w-14 items-center justify-center rounded-full bg-foreground text-background shadow-lg transition-transform hover:scale-105 sm:hidden"
        >
          <Plus className="h-6 w-6" />
        </button>
      )}

      <ReportForm open={reportOpen} onClose={() => setReportOpen(false)} onReportCreated={handleReportCreated} />
      <LocationChangePrompt
        open={locationPromptOpen}
        saved={userLocation}
        detected={detectedLocation ?? userLocation}
        onUseDetected={applyDetectedLocation}
        onStay={keepSavedLocation}
        onClose={() => setLocationPromptOpen(false)}
      />
    </div>
  );
};

export default Index;
