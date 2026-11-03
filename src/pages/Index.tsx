import { useState, useMemo, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Map, List, Plus, Heart, Search, Lock, Zap } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import StatsBar from '@/components/StatsBar';
import CategoryFilter from '@/components/CategoryFilter';
import IssueCard from '@/components/IssueCard';
import Footer from '@/components/Footer';
import IssueDetail from '@/components/IssueDetail';
import IssueMap from '@/components/IssueMap';
import ReportForm from '@/components/ReportForm';
import DonateModal from '@/components/DonateModal';
import ActiveMissions from '@/components/ActiveMissions';
import TopVoices from '@/components/TopVoices';
import { IssueListSkeleton, MapSkeleton } from '@/components/SkeletonLoaders';
import { getDemoIssuesForCity, type IssueCategory } from '@/lib/mockData';
import { getStoredLocation, clearLocation } from '@/lib/userLocation';
import { useRealReports } from '@/hooks/useRealReports';

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const userLocation = getStoredLocation();

  useEffect(() => {
    if (!userLocation) navigate('/');
  }, []);

  const cityIssues = useMemo(() => {
    if (!userLocation) return [];
    return getDemoIssuesForCity(userLocation.city, userLocation.country, userLocation.lat, userLocation.lng);
  }, [userLocation?.city, userLocation?.country, userLocation?.lat, userLocation?.lng]);

  const { reports: realReports, loading: reportsLoading, error: reportsError, refetch: refetchReports } = useRealReports(userLocation?.city);

  const allIssues = useMemo(() => [...cityIssues, ...realReports], [cityIssues, realReports]);

  const [view, setView] = useState<'map' | 'list'>('map');
  const [selectedCategory, setSelectedCategory] = useState<IssueCategory | 'all'>('all');
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [donateOpen, setDonateOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMapReady(true), 600);
    return () => clearTimeout(timer);
  }, []);

  const filteredIssues = useMemo(() => {
    let issues = selectedCategory === 'all' ? allIssues : allIssues.filter((i) => i.category === selectedCategory);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      issues = issues.filter(
        (i) => i.title.toLowerCase().includes(q) || i.description.toLowerCase().includes(q) || i.location.toLowerCase().includes(q)
      );
    }
    return issues;
  }, [selectedCategory, allIssues, searchQuery]);

  const selectedIssue = allIssues.find((i) => i.id === selectedIssueId);
  const canViewList = !!user;

  const handleReportCreated = useCallback(() => {
    refetchReports();
  }, [refetchReports]);

  return (
    <div className="min-h-screen bg-background flex flex-col overflow-x-hidden">
      <Header
        onReportClick={() => setReportOpen(true)}
        cityName={userLocation?.city}
        countryName={userLocation?.country}
        onChangeCity={() => { clearLocation(); navigate('/'); }}
      />

      {/* Demo banner */}
      <div className="bg-accent/10 border-b border-accent/20 px-4 py-2">
        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-accent-foreground/70">
          <Zap className="w-3 h-3" /> {t('demo.banner', { city: userLocation?.city || '' })}
        </p>
      </div>

      {/* Search + View Toggle + Filters */}
      <div className="container mx-auto px-4 pt-4 pb-2 max-w-5xl space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('search.placeholder')}
            className="w-full h-10 pl-10 pr-4 rounded-2xl border border-input liquid-glass text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring placeholder:text-muted-foreground"
          />
        </div>
        <div className="flex items-center justify-between">
          <StatsBar issues={allIssues} />
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex liquid-glass rounded-2xl border p-1 gap-1" data-tip="map-toggle">
            <button
              onClick={() => setView('map')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
                view === 'map' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Map className="w-4 h-4" /> {t('map')}
            </button>
            <button
              onClick={() => {
                if (!canViewList) { navigate('/auth?mode=login'); return; }
                setView('list');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
                view === 'list' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {!canViewList && <Lock className="w-3 h-3" />}
              <List className="w-4 h-4" /> {t('list')}
            </button>
          </div>
          <div className="flex-1 overflow-hidden">
            <CategoryFilter selected={selectedCategory} onSelect={setSelectedCategory} />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 container mx-auto px-4 pb-6 max-w-5xl">
        <AnimatePresence mode="wait">
          {selectedIssue ? (
            <motion.div key="detail" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-2xl mx-auto py-2">
              <IssueDetail issue={selectedIssue} onBack={() => setSelectedIssueId(null)} />
            </motion.div>
          ) : view === 'map' ? (
            <motion.div key="map" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
              <div className="relative h-[calc(100vh-380px)] min-h-[350px]">
                {!mapReady ? (
                  <MapSkeleton />
                ) : (
                  <IssueMap issues={filteredIssues} onIssueClick={setSelectedIssueId} center={userLocation ? [userLocation.lat, userLocation.lng] : undefined} zoom={userLocation?.zoom} />
                )}
                {!user && (
                  <div className="absolute top-4 right-4 z-[1000] liquid-glass rounded-2xl border p-3 shadow-glass max-w-[200px]">
                    <p className="text-xs text-muted-foreground mb-2">{t('guest.mapOnly')}</p>
                    <button onClick={() => navigate('/auth?mode=login')} className="text-xs font-semibold text-primary hover:underline">{t('nav.login')} →</button>
                  </div>
                )}
              </div>
              <div data-tip="missions">
                <ActiveMissions />
              </div>
              <TopVoices issues={allIssues} />
            </motion.div>
          ) : (
            <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-2xl mx-auto space-y-4 py-2">
              {reportsError && realReports.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <p className="text-lg font-heading font-semibold">Something went wrong</p>
                  <p className="text-sm mt-1">{reportsError}</p>
                  <button
                    onClick={() => refetchReports()}
                    className="mt-4 text-sm font-semibold text-primary hover:underline"
                  >
                    Try again
                  </button>
                </div>
              ) : reportsLoading && allIssues.length === 0 ? (
                <IssueListSkeleton count={3} />
              ) : filteredIssues.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <p className="text-lg font-heading font-semibold">{t('noResults')}</p>
                  <p className="text-sm mt-1">{t('noResultsHint')}</p>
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

      {/* Donate bar */}
      <div className="border-t liquid-glass px-4 py-3">
        <button
          onClick={() => setDonateOpen(true)}
          className="flex items-center justify-center gap-2 w-full text-sm text-[hsl(var(--civic-crimson))] hover:underline font-medium"
        >
          <Heart className="w-4 h-4" />
          {t('donate')}
        </button>
      </div>

      {/* Mobile FAB */}
      {user && (
        <button
          onClick={() => setReportOpen(true)}
          data-tip="report-btn"
          className="fixed bottom-6 right-6 z-[1000] sm:hidden w-14 h-14 rounded-full btn-action-amber shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
        >
          <Plus className="w-6 h-6" />
        </button>
      )}

      <ReportForm open={reportOpen} onClose={() => setReportOpen(false)} onReportCreated={handleReportCreated} />
      <DonateModal open={donateOpen} onClose={() => setDonateOpen(false)} />
      <Footer />
    </div>
  );
};

export default Index;
