import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarDays, Check, Clock, Loader2, MapPin, Search, Users, Video } from 'lucide-react';
import { toast } from 'sonner';
import PublicPage from '@/components/PublicPage';
import VerificationBadge from '@/components/VerificationBadge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { api } from '@/lib/api';
import {
  EVENT_CATEGORIES,
  categoryLabel,
  formatEventDate,
  type CampaignEvent,
} from '@/lib/community';

const Events = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user } = useAuth();
  const [events, setEvents] = useState<CampaignEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [upcomingOnly, setUpcomingOnly] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.events
      .list()
      .then(({ events: rows }) => {
        if (!cancelled) setEvents(rows as CampaignEvent[]);
      })
      .catch(() => {
        if (!cancelled) setEvents([]);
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
    const now = Date.now();
    return events
      .filter((event) => {
        if (upcomingOnly) {
          const time = event.startsAt ? Date.parse(event.startsAt) : 0;
          if (!time || time < now) return false;
        }
        if (category !== 'all' && event.category !== category) return false;
        if (!needle) return true;
        return [event.title, event.description, event.venue, event.city, event.organisationName]
          .join(' ')
          .toLowerCase()
          .includes(needle);
      })
      .sort((a, b) => (a.startsAt ?? '').localeCompare(b.startsAt ?? ''));
  }, [events, query, category, upcomingOnly]);

  const toggle = async (event: CampaignEvent) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    setBusyId(event.id);
    try {
      const result = event.registered
        ? await api.events.unregister(event.id)
        : await api.events.register(event.id);
      const updated = result.event as CampaignEvent;
      setEvents((current) => current.map((item) => (item.id === event.id ? updated : item)));
      toast.success(event.registered ? t('event.cancelled') : t('event.rsvpDone'));
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : t('event.rsvpFailed'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <PublicPage eyebrow={t('event.eyebrow')}>
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-2xl"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
          <CalendarDays className="h-3 w-3" />
          {t('event.eyebrow')}
        </span>
        <h1
          className="mt-4 font-heading font-bold tracking-[-0.03em] text-foreground"
          style={{ fontSize: 'clamp(2rem, 5vw, 3.1rem)' }}
        >
          {t('event.title')}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {t('event.body')}
        </p>
      </motion.div>

      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('event.search')}
            className="h-11 w-full rounded-2xl border border-border/70 bg-background ps-9 pe-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
          />
        </label>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label={t('event.category')}
          className="h-11 rounded-2xl border border-border/70 bg-background px-3 text-sm text-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
        >
          <option value="all">{t('event.allCategories')}</option>
          {EVENT_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {categoryLabel(item)}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-[11px] text-muted-foreground">
          {filtered.length === 1
            ? t('event.countOne')
            : t('event.count', { count: String(filtered.length) })}
        </p>
        <button
          onClick={() => setUpcomingOnly((value) => !value)}
          className="rounded-full border bg-card px-3 py-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground"
        >
          {upcomingOnly ? t('event.showPast') : t('event.showUpcoming')}
        </button>
      </div>

      {loading ? (
        <div className="mt-4 space-y-2">
          {[0, 1, 2].map((index) => (
            <div key={index} className="h-28 animate-pulse rounded-[1.5rem] border bg-card" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-4 rounded-[2rem] border bg-card p-8 text-center shadow-sm sm:p-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <CalendarDays className="h-6 w-6" />
          </span>
          <h2 className="mt-4 font-heading text-xl font-bold text-foreground">{t('event.empty')}</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {t('event.emptyBody')}
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-2">
          {filtered.map((event, index) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(index * 0.03, 0.2) }}
              className="rounded-[1.5rem] border bg-card p-4 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <button
                  onClick={() => navigate(`/events/${event.id}`)}
                  className="min-w-0 flex-1 text-start"
                >
                  <span className="flex items-center gap-1.5">
                    <span className="truncate font-heading text-base font-bold text-foreground">
                      {event.title}
                    </span>
                    {event.organisationVerificationLevel && (
                      <VerificationBadge level={event.organisationVerificationLevel} showLabel={false} />
                    )}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                    {event.organisationName}
                  </span>
                  <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatEventDate(event.startsAt)}
                    </span>
                    <span className="flex items-center gap-1">
                      {event.isOnline ? <Video className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
                      {event.isOnline ? t('event.online') : event.venue || event.city || t('event.venueTba')}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {event.capacity
                        ? t('event.spots', {
                            count: String(event.attendeeCount),
                            capacity: String(event.capacity),
                          })
                        : t('event.going', { count: String(event.attendeeCount) })}
                    </span>
                  </span>
                </button>
                <Button
                  size="sm"
                  variant={event.registered ? 'outline' : 'default'}
                  disabled={busyId === event.id}
                  onClick={() => toggle(event)}
                  className="h-9 shrink-0 gap-1.5 rounded-full px-3 text-xs font-semibold"
                >
                  {busyId === event.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : event.registered ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : null}
                  {event.registered ? t('event.registered') : t('event.rsvp')}
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </PublicPage>
  );
};

export default Events;
