import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock,
  Loader2,
  MapPin,
  Users,
  Video,
} from 'lucide-react';
import { toast } from 'sonner';
import PublicPage from '@/components/PublicPage';
import VerificationBadge from '@/components/VerificationBadge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { api } from '@/lib/api';
import {
  categoryLabel,
  formatEventDate,
  type CampaignEvent,
} from '@/lib/community';

const EventDetail = () => {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user } = useAuth();
  const [event, setEvent] = useState<CampaignEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.events
      .get(id)
      .then(({ event: row }) => {
        if (cancelled) return;
        setEvent(row as CampaignEvent);
        setError(null);
      })
      .catch((cause) => {
        if (!cancelled) setError(cause instanceof Error ? cause.message : t('event.notFound'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, t]);

  const toggle = async () => {
    if (!event) return;
    if (!user) {
      navigate('/auth');
      return;
    }
    setBusy(true);
    try {
      const result = event.registered
        ? await api.events.unregister(event.id)
        : await api.events.register(event.id);
      setEvent(result.event as CampaignEvent);
      toast.success(event.registered ? t('event.cancelled') : t('event.rsvpDone'));
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : t('event.rsvpFailed'));
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <PublicPage eyebrow={t('event.eyebrow')}>
        <div className="h-72 animate-pulse rounded-[2rem] border bg-card" />
      </PublicPage>
    );
  }

  if (error || !event) {
    return (
      <PublicPage eyebrow={t('event.eyebrow')}>
        <div className="rounded-[2rem] border bg-card p-8 text-center shadow-sm">
          <h1 className="font-heading text-xl font-bold text-foreground">{t('event.notFound')}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          <Button onClick={() => navigate('/events')} className="mt-5 rounded-2xl">
            {t('event.back')}
          </Button>
        </div>
      </PublicPage>
    );
  }

  return (
    <PublicPage eyebrow={t('event.eyebrow')}>
      <button
        onClick={() => navigate('/events')}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {t('event.back')}
      </button>

      <motion.article
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="overflow-hidden rounded-[2rem] border bg-card shadow-sm"
      >
        <div className="relative h-32 bg-gradient-to-br from-primary/25 via-primary/10 to-amber-400/20 sm:h-44">
          {event.coverUrl && (
            <img src={event.coverUrl} alt="" className="h-full w-full object-cover" />
          )}
          <span className="absolute start-4 top-4 rounded-full bg-background/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-primary backdrop-blur">
            {categoryLabel(event.category)}
          </span>
        </div>

        <div className="p-5 sm:p-7">
          <h1
            className="font-heading font-bold tracking-[-0.02em] text-foreground"
            style={{ fontSize: 'clamp(1.6rem, 4vw, 2.3rem)' }}
          >
            {event.title}
          </h1>

          {event.organisationHandle && (
            <Link
              to={`/organisations/${event.organisationHandle}`}
              className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              {event.organisationName}
              {event.organisationVerificationLevel && (
                <VerificationBadge level={event.organisationVerificationLevel} showLabel={false} />
              )}
            </Link>
          )}

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-2 rounded-2xl border bg-muted/30 p-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  {t('event.when')}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">{formatEventDate(event.startsAt)}</p>
                {event.endsAt && (
                  <p className="text-[11px] text-muted-foreground">
                    {t('event.until')} {formatEventDate(event.endsAt)}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-2xl border bg-muted/30 p-3">
              {event.isOnline ? (
                <Video className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              ) : (
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              )}
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  {event.isOnline ? t('event.online') : t('event.where')}
                </p>
                <p className="mt-0.5 truncate text-sm font-semibold text-foreground">
                  {event.isOnline
                    ? t('event.onlineBody')
                    : [event.venue, event.city, event.country].filter(Boolean).join(', ') ||
                      t('event.venueTba')}
                </p>
                {event.isOnline && event.onlineUrl && (
                  <a
                    href={event.onlineUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] font-semibold text-primary hover:underline"
                  >
                    {t('event.joinOnline')}
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" />
              {event.capacity
                ? t('event.spots', {
                    count: String(event.attendeeCount),
                    capacity: String(event.capacity),
                  })
                : t('event.going', { count: String(event.attendeeCount) })}
            </span>
            {event.registrationDeadline && (
              <span className="flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5" />
                {t('event.closes')} {formatEventDate(event.registrationDeadline)}
              </span>
            )}
            {event.status !== 'scheduled' && (
              <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em]">
                {t(`event.status.${event.status}`)}
              </span>
            )}
          </div>

          <Button
            onClick={toggle}
            disabled={busy || event.status === 'cancelled' || event.status === 'completed'}
            variant={event.registered ? 'outline' : 'default'}
            className="mt-5 h-11 gap-2 rounded-2xl px-5 text-sm font-semibold"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : event.registered ? (
              <Check className="h-4 w-4" />
            ) : (
              <CalendarDays className="h-4 w-4" />
            )}
            {event.registered ? t('event.registered') : t('event.rsvp')}
          </Button>

          {event.description && (
            <p className="mt-6 whitespace-pre-line text-sm leading-relaxed text-foreground/90">
              {event.description}
            </p>
          )}

          {event.campaignId && (
            <Link
              to={`/campaigns/${event.campaignId}`}
              className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              {t('event.partOfCampaign')}
            </Link>
          )}
        </div>
      </motion.article>
    </PublicPage>
  );
};

export default EventDetail;
