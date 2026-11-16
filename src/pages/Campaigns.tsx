import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CalendarDays, MapPin, Megaphone, Plus, Search, Users } from 'lucide-react';
import PublicPage from '@/components/PublicPage';
import VerificationBadge from '@/components/VerificationBadge';
import CampaignComposer from '@/components/CampaignComposer';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { api } from '@/lib/api';
import {
  CAMPAIGN_CATEGORIES,
  campaignLocation,
  categoryLabel,
  formatRange,
  type Campaign,
} from '@/lib/community';
import { readOrganisations } from '@/lib/organisations';

const Campaigns = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [composerOpen, setComposerOpen] = useState(false);

  const myOrganisations = useMemo(
    () => (user ? readOrganisations().filter((organisation) => organisation.ownerId === user.id) : []),
    [user]
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.campaigns
      .list()
      .then(({ campaigns: rows }) => {
        if (!cancelled) setCampaigns(rows as Campaign[]);
      })
      .catch(() => {
        if (!cancelled) setCampaigns([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return campaigns.filter((campaign) => {
      if (category !== 'all' && campaign.category !== category) return false;
      if (!needle) return true;
      return [
        campaign.title,
        campaign.description,
        campaign.organisationName,
        campaign.city,
        campaign.country,
        campaign.category,
      ]
        .join(' ')
        .toLowerCase()
        .includes(needle);
    });
  }, [campaigns, query, category]);

  const openCreate = () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    if (myOrganisations.length === 0) {
      navigate('/organisations/new');
      return;
    }
    setComposerOpen(true);
  };

  return (
    <PublicPage eyebrow={t('campaign.eyebrow')}>
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-2xl"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
          <Megaphone className="h-3 w-3" />
          {t('campaign.eyebrow')}
        </span>
        <h1
          className="mt-4 font-heading font-bold tracking-[-0.03em] text-foreground"
          style={{ fontSize: 'clamp(2rem, 5vw, 3.1rem)' }}
        >
          {t('campaign.title')}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {t('campaign.body')}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Button onClick={openCreate} className="h-11 gap-2 rounded-2xl px-5 text-sm font-semibold">
            <Plus className="h-4 w-4" />
            {t('campaign.start')}
          </Button>
          <span className="text-[11px] text-muted-foreground">{t('campaign.startNote')}</span>
        </div>
      </motion.div>

      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('campaign.search')}
            className="h-11 w-full rounded-2xl border border-border/70 bg-background ps-9 pe-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
          />
        </label>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label={t('campaign.category')}
          className="h-11 rounded-2xl border border-border/70 bg-background px-3 text-sm text-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
        >
          <option value="all">{t('campaign.allCategories')}</option>
          {CAMPAIGN_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {categoryLabel(item)}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-[11px] text-muted-foreground">
          {filtered.length === 1
            ? t('campaign.countOne')
            : t('campaign.count', { count: String(filtered.length) })}
        </p>
        {(query || category !== 'all') && (
          <button
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="text-[11px] font-semibold text-primary hover:underline"
          >
            {t('campaign.clear')}
          </button>
        )}
      </div>

      {loading ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3].map((index) => (
            <div key={index} className="h-56 animate-pulse rounded-[1.75rem] border bg-card" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-4 rounded-[2rem] border bg-card p-8 text-center shadow-sm sm:p-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <Megaphone className="h-6 w-6" />
          </span>
          <h2 className="mt-4 font-heading text-xl font-bold text-foreground">
            {campaigns.length === 0 ? t('campaign.empty') : t('campaign.noMatch')}
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {campaigns.length === 0 ? t('campaign.emptyBody') : t('campaign.noMatchBody')}
          </p>
          <Button onClick={openCreate} className="mt-5 h-11 gap-2 rounded-2xl px-5 text-sm font-semibold">
            <Plus className="h-4 w-4" />
            {t('campaign.start')}
          </Button>
        </div>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {filtered.map((campaign, index) => (
            <motion.button
              key={campaign.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: Math.min(index * 0.03, 0.2) }}
              onClick={() => navigate(`/campaigns/${campaign.id}`)}
              className="group flex flex-col overflow-hidden rounded-[1.75rem] border bg-card text-start shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <span className="relative block h-24 overflow-hidden bg-gradient-to-br from-primary/20 via-primary/10 to-amber-400/15">
                {campaign.coverUrl && (
                  <img src={campaign.coverUrl} alt="" className="h-full w-full object-cover" />
                )}
                <span className="absolute start-4 top-3 rounded-full bg-background/90 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-primary backdrop-blur">
                  {categoryLabel(campaign.category)}
                </span>
              </span>
              <span className="flex flex-1 flex-col p-4">
                <span className="font-heading text-base font-bold leading-snug text-foreground">
                  {campaign.title}
                </span>
                <span className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <span className="truncate">{campaign.organisationName ?? t('campaign.independent')}</span>
                  {campaign.organisationVerificationLevel && (
                    <VerificationBadge level={campaign.organisationVerificationLevel} showLabel={false} />
                  )}
                </span>
                <span className="mt-2 line-clamp-2 min-h-[2.5rem] text-xs leading-relaxed text-muted-foreground">
                  {campaign.description || t('campaign.noDescription')}
                </span>
                <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border/60 pt-3 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">{campaignLocation(campaign) || t('campaign.noLocation')}</span>
                  </span>
                  {campaign.startsAt && (
                    <span className="flex items-center gap-1">
                      <CalendarDays className="h-3 w-3 shrink-0" />
                      {formatRange(campaign.startsAt, campaign.endsAt)}
                    </span>
                  )}
                </span>
                <span className="mt-2 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-3 text-[11px] font-semibold text-primary">
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {campaign.volunteerCount}
                    </span>
                    <span className="flex items-center gap-1">
                      <CalendarDays className="h-3 w-3" />
                      {campaign.eventCount}
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </span>
              </span>
            </motion.button>
          ))}
        </div>
      )}

      <CampaignComposer
        open={composerOpen}
        onClose={() => setComposerOpen(false)}
        organisations={myOrganisations}
        onCreated={(campaign) => {
          setCampaigns((current) => [campaign, ...current]);
          navigate(`/campaigns/${campaign.id}`);
        }}
      />
    </PublicPage>
  );
};

export default Campaigns;
