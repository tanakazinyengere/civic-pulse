import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CalendarDays,
  CalendarPlus,
  Check,
  Clock,
  Loader2,
  MapPin,
  Megaphone,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import PublicPage from '@/components/PublicPage';
import VerificationBadge from '@/components/VerificationBadge';
import EventComposer from '@/components/EventComposer';
import CampaignRoute from '@/components/CampaignRoute';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { api } from '@/lib/api';
import {
  campaignLocation,
  campaignStatusTone,
  categoryLabel,
  formatEventDate,
  formatRange,
  type Campaign,
  type CampaignEvent,
} from '@/lib/community';
import { readOrganisations, ORGANISATIONS_EVENT } from '@/lib/organisations';

const CampaignDetail = () => {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user } = useAuth();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [organisationsVersion, setOrganisationsVersion] = useState(0);

  // The local organisation cache is hydrated in the background after sign-in.
  // Re-read it when it changes so a deep link shows owner controls without a
  // manual refresh.
  useEffect(() => {
    const refresh = () => setOrganisationsVersion((value) => value + 1);
    window.addEventListener(ORGANISATIONS_EVENT, refresh);
    return () => window.removeEventListener(ORGANISATIONS_EVENT, refresh);
  }, []);

  const myOrganisations = useMemo(
    () => (user ? readOrganisations().filter((organisation) => organisation.ownerId === user.id) : []),
    [user, organisationsVersion]
  );
  const isOwner = !!campaign && myOrganisations.some((org) => org.id === campaign.organisationId);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.campaigns
      .get(id)
      .then(({ campaign: row }) => {
        if (cancelled) return;
        setCampaign(row as Campaign);
        setError(null);
      })
      .catch((cause) => {
        if (!cancelled) setError(cause instanceof Error ? cause.message : t('campaign.notFound'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, t]);

  const toggleRegistration = async () => {
    if (!campaign) return;
    if (!user) {
      navigate('/auth');
      return;
    }
    setBusy(true);
    try {
      const result = campaign.registered
        ? await api.campaigns.unregister(campaign.id)
        : await api.campaigns.register(campaign.id);
      setCampaign((current) => (current ? { ...current, ...(result.campaign as Campaign) } : current));
      toast.success(
        campaign.registered ? t('campaign.withdrawn') : t('campaign.joined')
      );
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : t('campaign.registerFailed'));
    } finally {
      setBusy(false);
    }
  };

  const updateStatus = async (status: Campaign['status']) => {
    if (!campaign) return;
    setBusy(true);
    try {
      const { campaign: updated } = await api.campaigns.update(campaign.id, { status });
      setCampaign((current) => (current ? { ...current, ...(updated as Campaign) } : current));
      toast.success(t('campaign.statusUpdated'));
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : t('campaign.statusFailed'));
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <PublicPage eyebrow={t('campaign.eyebrow')}>
        <div className="h-72 animate-pulse rounded-[2rem] border bg-card" />
      </PublicPage>
    );
  }

  if (error || !campaign) {
    return (
      <PublicPage eyebrow={t('campaign.eyebrow')}>
        <div className="rounded-[2rem] border bg-card p-8 text-center shadow-sm">
          <h1 className="font-heading text-xl font-bold text-foreground">{t('campaign.notFound')}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          <Button onClick={() => navigate('/campaigns')} className="mt-5 rounded-2xl">
            {t('campaign.back')}
          </Button>
        </div>
      </PublicPage>
    );
  }

  const events = campaign.events ?? [];

  return (
    <PublicPage eyebrow={t('campaign.eyebrow')}>
      <button
        onClick={() => navigate('/campaigns')}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {t('campaign.back')}
      </button>

      <motion.article
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="overflow-hidden rounded-[2rem] border bg-card shadow-sm"
      >
        <div className="relative h-36 bg-gradient-to-br from-primary/25 via-primary/10 to-amber-400/20 sm:h-48">
          {campaign.coverUrl && (
            <img src={campaign.coverUrl} alt="" className="h-full w-full object-cover" />
          )}
          <span className="absolute start-4 top-4 rounded-full bg-background/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-primary backdrop-blur">
            {categoryLabel(campaign.category)}
          </span>
          <span
            className={`absolute end-4 top-4 rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] ${campaignStatusTone(campaign.status)}`}
          >
            {t(`campaign.status.${campaign.status}`)}
          </span>
        </div>

        <div className="p-5 sm:p-7">
          <h1
            className="font-heading font-bold tracking-[-0.02em] text-foreground"
            style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)' }}
          >
            {campaign.title}
          </h1>

          {campaign.organisationHandle && (
            <Link
              to={`/organisations/${campaign.organisationHandle}`}
              className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              {campaign.organisationName}
              {campaign.organisationVerificationLevel && (
                <VerificationBadge level={campaign.organisationVerificationLevel} showLabel={false} />
              )}
            </Link>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" />
              {campaignLocation(campaign) || t('campaign.noLocation')}
            </span>
            {(campaign.startsAt || campaign.endsAt) && (
              <span className="flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5" />
                {formatRange(campaign.startsAt, campaign.endsAt)}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" />
              {campaign.volunteerCount === 1
                ? t('campaign.volunteerOne')
                : t('campaign.volunteers', { count: String(campaign.volunteerCount) })}
            </span>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <Button
              onClick={toggleRegistration}
              disabled={busy}
              className="h-11 gap-2 rounded-2xl px-5 text-sm font-semibold"
              variant={campaign.registered ? 'outline' : 'default'}
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : campaign.registered ? (
                <Check className="h-4 w-4" />
              ) : (
                <Megaphone className="h-4 w-4" />
              )}
              {campaign.registered ? t('campaign.registered') : t('campaign.join')}
            </Button>
            {isOwner && (
              <>
                <Button
                  variant="outline"
                  onClick={() => setComposerOpen(true)}
                  className="h-11 gap-2 rounded-2xl px-4 text-sm font-semibold"
                >
                  <CalendarPlus className="h-4 w-4" />
                  {t('campaign.addEvent')}
                </Button>
                {campaign.status !== 'active' && (
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={() => updateStatus('active')}
                    className="h-11 rounded-2xl px-4 text-sm font-semibold"
                  >
                    {t('campaign.markActive')}
                  </Button>
                )}
                {campaign.status !== 'completed' && (
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={() => updateStatus('completed')}
                    className="h-11 rounded-2xl px-4 text-sm font-semibold"
                  >
                    {t('campaign.markCompleted')}
                  </Button>
                )}
              </>
            )}
          </div>

          {campaign.description && (
            <p className="mt-6 whitespace-pre-line text-sm leading-relaxed text-foreground/90">
              {campaign.description}
            </p>
          )}

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {campaign.objectives && (
              <section className="rounded-2xl border bg-muted/30 p-4">
                <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  {t('campaign.objectives')}
                </h2>
                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-foreground">
                  {campaign.objectives}
                </p>
              </section>
            )}
            {campaign.volunteerNeeds && (
              <section className="rounded-2xl border bg-muted/30 p-4">
                <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  {t('campaign.needs')}
                </h2>
                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-foreground">
                  {campaign.volunteerNeeds}
                </p>
              </section>
            )}
          </div>
        </div>
      </motion.article>

      <CampaignRoute campaignId={campaign.id} canManage={isOwner} />

      <section className="mt-6">
        <h2 className="font-heading text-sm font-bold uppercase tracking-[0.14em] text-muted-foreground">
          {t('campaign.events')} ({events.length})
        </h2>
        {events.length === 0 ? (
          <p className="mt-2 rounded-2xl border bg-card p-5 text-sm text-muted-foreground">
            {t('campaign.noEvents')}
          </p>
        ) : (
          <div className="mt-3 space-y-2">
            {events.map((event: CampaignEvent) => (
              <button
                key={event.id}
                onClick={() => navigate(`/events/${event.id}`)}
                className="flex w-full items-center gap-3 rounded-2xl border bg-card p-4 text-start shadow-sm transition-colors hover:border-primary/40"
              >
                <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <CalendarDays className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-foreground">{event.title}</span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatEventDate(event.startsAt)}
                    </span>
                    {event.venue && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {event.venue}
                      </span>
                    )}
                    <span>{t('event.going', { count: String(event.attendeeCount) })}</span>
                  </span>
                </span>
                {event.registered && <Check className="h-4 w-4 shrink-0 text-emerald-600" />}
              </button>
            ))}
          </div>
        )}
      </section>

      <EventComposer
        open={composerOpen}
        onClose={() => setComposerOpen(false)}
        organisations={myOrganisations}
        defaultOrganisationId={campaign.organisationId}
        defaultCampaignId={campaign.id}
        campaigns={[{ id: campaign.id, title: campaign.title }]}
        onCreated={(event) => {
          setCampaign((current) =>
            current ? { ...current, events: [...(current.events ?? []), event] } : current
          );
        }}
      />
    </PublicPage>
  );
};

export default CampaignDetail;
