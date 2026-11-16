import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  Globe2,
  Handshake,
  Link2,
  Loader2,
  MapPin,
  Megaphone,
  MessageSquare,
  Newspaper,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Target,
  UserCheck,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import PublicPage from '@/components/PublicPage';
import VerificationBadge from '@/components/VerificationBadge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { api } from '@/lib/api';
import { formatEventDate, formatRange, type Campaign, type CampaignEvent } from '@/lib/community';
import {
  ORGANISATIONS_EVENT,
  findOrganisationByHandle,
  submitVerification,
  toggleOrganisationFollow,
  type Organisation,
  type OrganisationEntry,
  type VerificationAction,
  type VerificationEvent,
} from '@/lib/organisations';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'O';

const EVENT_STYLES: Record<VerificationAction, { icon: typeof Send; tone: string }> = {
  submitted: { icon: Send, tone: 'bg-primary/10 text-primary' },
  approved: { icon: CheckCircle2, tone: 'bg-emerald-500/10 text-emerald-600' },
  rejected: { icon: XCircle, tone: 'bg-rose-500/10 text-rose-600' },
  hold: { icon: AlertTriangle, tone: 'bg-amber-500/10 text-amber-600' },
};

const latestReviewerEvent = (history: VerificationEvent[]) =>
  history.find((event) => event.action === 'rejected' || event.action === 'hold');

const OrganisationProfile = () => {
  const { handle = '' } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user } = useAuth();
  const [organisation, setOrganisation] = useState<Organisation | undefined>(() =>
    findOrganisationByHandle(handle)
  );
  const [documentation, setDocumentation] = useState('');
  const [verificationNote, setVerificationNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [events, setEvents] = useState<CampaignEvent[]>([]);

  useEffect(() => {
    const current = findOrganisationByHandle(handle);
    setOrganisation(current);
    setDocumentation(current?.documentation ?? '');
    const refresh = () => setOrganisation(findOrganisationByHandle(handle));
    window.addEventListener(ORGANISATIONS_EVENT, refresh);
    return () => window.removeEventListener(ORGANISATIONS_EVENT, refresh);
  }, [handle]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.campaigns.list({ organisation: handle }).catch(() => ({ campaigns: [] })),
      api.events.list({ organisation: handle }).catch(() => ({ events: [] })),
    ]).then(([campaignResult, eventResult]) => {
      if (cancelled) return;
      setCampaigns(campaignResult.campaigns as Campaign[]);
      setEvents(eventResult.events as CampaignEvent[]);
    });
    return () => {
      cancelled = true;
    };
  }, [handle]);

  const location = useMemo(
    () =>
      organisation
        ? [organisation.city, organisation.province, organisation.country].filter(Boolean).join(', ')
        : '',
    [organisation]
  );

  if (!organisation) {
    return (
      <PublicPage eyebrow={t('org.eyebrow')}>
        <div className="mx-auto max-w-xl rounded-[2rem] border bg-card p-8 text-center shadow-sm sm:p-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <h1 className="mt-4 font-heading text-2xl font-bold text-foreground">{t('org.profile.notFound.title')}</h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {t('org.profile.notFound.body')}
          </p>
          <Button onClick={() => navigate('/organisations')} className="mt-6 h-11 gap-2 rounded-2xl px-5 text-sm font-semibold">
            {t('org.profile.notFound.back')}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </PublicPage>
    );
  }

  const isOwner = !!user && user.id === organisation.ownerId;
  const isFollowing = !!user && organisation.followerIds.includes(user.id);
  const reviewerEvent = latestReviewerEvent(organisation.verificationHistory);
  const canApply =
    organisation.verificationRequest === 'none' ||
    organisation.verificationRequest === 'rejected' ||
    organisation.verificationRequest === 'hold';

  const follow = () => {
    if (!user) {
      navigate(`/auth?redirect=${encodeURIComponent(`/organisations/${organisation.handle}`)}`);
      return;
    }
    const result = toggleOrganisationFollow(organisation.handle, user.id);
    if (result.organisation) setOrganisation(result.organisation);
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: organisation.name, text: organisation.description, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // The person cancelled the share sheet, or the clipboard was blocked.
    }
  };

  const applyForVerification = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!documentation.trim()) return;
    setSubmitting(true);
    window.setTimeout(() => {
      const updated = submitVerification(organisation.handle, {
        documentation,
        note: verificationNote,
        actorId: user?.id,
      });
      if (updated) {
        setOrganisation(updated);
        setDocumentation('');
        setVerificationNote('');
        toast.success(t('org.verify.sent'));
      }
      setSubmitting(false);
    }, 500);
  };

  return (
    <PublicPage eyebrow={t('org.eyebrow')}>
      <button
        onClick={() => navigate('/organisations')}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {t('org.profile.all')}
      </button>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="overflow-hidden rounded-[2rem] border bg-card shadow-sm"
      >
        <div className="relative h-32 overflow-hidden bg-gradient-to-br from-primary/25 via-primary/10 to-amber-400/20 sm:h-40">
          {organisation.coverUrl && (
            <img src={organisation.coverUrl} alt="" className="h-full w-full object-cover" />
          )}
        </div>

        <div className="px-5 pb-6 sm:px-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <span className="-mt-9 flex h-[4.5rem] w-[4.5rem] items-center justify-center overflow-hidden rounded-[1.25rem] border-4 border-card bg-primary/10 text-lg font-bold text-primary shadow-sm">
              {organisation.logoUrl ? (
                <img src={organisation.logoUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                initials(organisation.name)
              )}
            </span>
            <div className="flex items-center gap-2 pb-1">
              <Button
                onClick={follow}
                variant={isFollowing ? 'secondary' : 'default'}
                className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold"
              >
                {isFollowing ? <UserCheck className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
                {isFollowing ? t('org.profile.following') : t('org.profile.follow')}
              </Button>
              <Button
                onClick={share}
                variant="outline"
                className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold"
              >
                {copied ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                {copied ? t('org.profile.copied') : t('org.profile.share')}
              </Button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {organisation.name}
            </h1>
            <VerificationBadge level={organisation.verificationLevel} />
            {organisation.verificationRequest === 'pending' && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                <Clock3 className="h-3 w-3" />
                {t('org.badge.pending')}
              </span>
            )}
          </div>

          <p className="mt-1 text-xs text-muted-foreground">
            @{organisation.handle} · {organisation.category}
            {organisation.organisationType ? ` · ${t(`org.type.${organisation.organisationType}`)}` : ''}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {location || t('org.profile.noLocation')}
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {organisation.followerIds.length === 1
                ? t('org.profile.followersOne')
                : t('org.profile.followers', { count: String(organisation.followerIds.length) })}
            </span>
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5" />
              {t('org.profile.joined', {
                date: new Date(organisation.createdAt).toLocaleDateString(),
              })}
            </span>
          </div>

          {organisation.description && (
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">{organisation.description}</p>
          )}
        </div>
      </motion.div>

      {isOwner && (
        <section id="verification" className="mt-4 rounded-[1.75rem] border bg-card p-5 shadow-sm sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-heading text-base font-bold text-foreground">
                {t(`org.verify.${organisation.verificationRequest}.title`)}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {t(`org.verify.${organisation.verificationRequest}.body`)}
              </p>
            </div>
            <span className="hidden sm:block">
              <VerificationBadge level={organisation.verificationLevel} />
            </span>
          </div>

          {canApply && (
            <form onSubmit={applyForVerification} className="mt-4 space-y-3">
              {reviewerEvent?.note && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-[11px] leading-relaxed text-amber-800 dark:text-amber-200">
                  <span className="font-semibold">{t('org.verify.reviewerNote')}: </span>
                  {reviewerEvent.note}
                </div>
              )}
              <label className="block">
                <span className="mb-1.5 block text-[11px] font-semibold text-foreground">
                  {t('org.verify.documentation')} <span className="text-rose-500">*</span>
                </span>
                <textarea
                  value={documentation}
                  onChange={(event) => setDocumentation(event.target.value)}
                  rows={2}
                  required
                  className={inputClass}
                  placeholder={t('org.verify.documentationPlaceholder')}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[11px] font-semibold text-foreground">{t('org.verify.note')}</span>
                <input
                  value={verificationNote}
                  onChange={(event) => setVerificationNote(event.target.value)}
                  className={inputClass}
                  placeholder={t('org.verify.notePlaceholder')}
                />
              </label>
              <Button
                type="submit"
                disabled={submitting || !documentation.trim()}
                className="h-10 gap-2 rounded-xl px-4 text-xs font-semibold"
              >
                {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                {submitting ? t('org.verify.submitting') : t('org.verify.submit')}
              </Button>
            </form>
          )}

          {organisation.verificationRequest === 'pending' && organisation.documentation && (
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-muted/50 p-3 text-[11px] leading-relaxed text-muted-foreground">
              <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                <span className="font-semibold text-foreground">{t('org.verify.documentation')}: </span>
                {organisation.documentation}
              </span>
            </div>
          )}

          {organisation.verificationHistory.length > 0 && (
            <details className="mt-4 rounded-xl border border-border/60 bg-muted/30 p-3">
              <summary className="cursor-pointer text-[11px] font-semibold text-foreground">
                {t('org.verify.history')} ({organisation.verificationHistory.length})
              </summary>
              <ol className="mt-3 space-y-3">
                {organisation.verificationHistory.map((event) => {
                  const style = EVENT_STYLES[event.action];
                  const Icon = style.icon;
                  return (
                    <li key={event.id} className="flex items-start gap-2.5">
                      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${style.tone}`}>
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[11px] font-semibold text-foreground">
                          {t(`org.event.${event.action}`)}
                        </span>
                        <span className="block text-[10px] text-muted-foreground">
                          {new Date(event.at).toLocaleString()}
                        </span>
                        {event.note && (
                          <span className="mt-0.5 block text-[11px] leading-relaxed text-muted-foreground">
                            “{event.note}”
                          </span>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </details>
          )}
        </section>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <InfoCard icon={Sparkles} title={t('org.profile.about')}>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {organisation.description || t('org.profile.empty.about')}
          </p>
          {organisation.mission && (
            <>
              <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                {t('org.profile.mission')}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{organisation.mission}</p>
            </>
          )}
        </InfoCard>

        <InfoCard icon={MapPin} title={t('org.profile.coverage')}>
          <InfoRow label={t('org.field.location')} value={location} fallback={t('org.profile.noLocation')} />
          <InfoRow
            label={t('org.field.operationalLocations')}
            value={organisation.operationalLocations}
            fallback={t('org.profile.notShared')}
          />
          <InfoRow
            label={t('org.field.areas')}
            value={organisation.areasOfOperation}
            fallback={t('org.profile.notShared')}
          />
        </InfoCard>

        <InfoCard icon={Globe2} title={t('org.profile.contact')}>
          {organisation.website ? (
            <a
              href={organisation.website}
              target="_blank"
              rel="noreferrer noopener"
              className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <Link2 className="h-3.5 w-3.5" />
              {organisation.website.replace(/^https?:\/\//, '')}
            </a>
          ) : (
            <p className="text-xs text-muted-foreground">{t('org.profile.noWebsite')}</p>
          )}
          {organisation.publicEmail && (
            <a
              href={`mailto:${organisation.publicEmail}`}
              className="mt-2 flex items-center gap-1.5 text-xs font-medium text-foreground hover:text-primary"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              {organisation.publicEmail}
            </a>
          )}
          {organisation.contactInfo && (
            <p className="mt-2 text-xs text-muted-foreground">{organisation.contactInfo}</p>
          )}
          {organisation.primaryRepresentative && (
            <p className="mt-2 text-[11px] text-muted-foreground">
              <span className="font-semibold text-foreground">{t('org.profile.representative')}: </span>
              {organisation.primaryRepresentative}
            </p>
          )}
        </InfoCard>

        <InfoCard icon={Target} title={t('org.profile.impact')}>
          {organisation.initiatives.length > 0 ? (
            <p className="text-xs leading-relaxed text-muted-foreground">
              {t('org.profile.impactReady', { count: String(organisation.initiatives.length) })}
            </p>
          ) : (
            <p className="text-xs leading-relaxed text-muted-foreground">{t('org.profile.empty.impact')}</p>
          )}
        </InfoCard>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <EntrySection
          icon={Newspaper}
          title={t('org.profile.posts')}
          entries={organisation.posts}
          empty={t('org.profile.empty.posts')}
        />
        <LinkedSection
          icon={Megaphone}
          title={t('org.profile.campaigns')}
          empty={t('org.profile.empty.campaigns')}
          items={campaigns.map((campaign) => ({
            id: campaign.id,
            title: campaign.title,
            meta: [formatRange(campaign.startsAt, campaign.endsAt), `${campaign.volunteerCount} ${t('org.profile.volunteers')}`]
              .filter(Boolean)
              .join(' · '),
            to: `/campaigns/${campaign.id}`,
          }))}
        />
        <LinkedSection
          icon={CalendarDays}
          title={t('org.profile.events')}
          empty={t('org.profile.empty.events')}
          items={events.map((event) => ({
            id: event.id,
            title: event.title,
            meta: [formatEventDate(event.startsAt), event.venue || event.city].filter(Boolean).join(' · '),
            to: `/events/${event.id}`,
          }))}
        />
        <EntrySection
          icon={Handshake}
          title={t('org.profile.initiatives')}
          entries={organisation.initiatives}
          empty={t('org.profile.empty.initiatives')}
        />
      </div>

      {isOwner && (
        <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-muted/30 p-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-foreground">{t('org.profile.ownerNote')}</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">{t('org.profile.ownerNoteBody')}</p>
          </div>
          <Button
            variant="outline"
            onClick={() => navigate('/campaigns')}
            className="h-9 shrink-0 gap-1 rounded-full px-3 text-[11px] font-semibold"
          >
            {t('campaign.start')}
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}
    </PublicPage>
  );
};

const inputClass =
  'w-full rounded-xl border border-border/70 bg-background px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15';

const InfoCard = ({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Sparkles;
  title: string;
  children: React.ReactNode;
}) => (
  <section className="rounded-[1.5rem] border bg-card p-5 shadow-sm">
    <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
      <Icon className="h-4 w-4 text-primary" />
      {title}
    </h2>
    <div className="mt-3">{children}</div>
  </section>
);

const InfoRow = ({ label, value, fallback }: { label: string; value: string; fallback: string }) => (
  <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground first:mt-0">
    <span className="font-semibold text-foreground">{label}: </span>
    {value || fallback}
  </p>
);

const EntrySection = ({
  icon: Icon,
  title,
  entries,
  empty,
}: {
  icon: typeof Newspaper;
  title: string;
  entries: OrganisationEntry[];
  empty: string;
}) => (
  <section className="rounded-[1.5rem] border bg-card p-5 shadow-sm">
    <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
      <Icon className="h-4 w-4 text-primary" />
      {title}
      {entries.length > 0 && (
        <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
          {entries.length}
        </span>
      )}
    </h2>
    {entries.length === 0 ? (
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{empty}</p>
    ) : (
      <ul className="mt-3 space-y-2">
        {entries.map((entry) => (
          <li key={entry.id} className="rounded-xl border border-border/60 p-3">
            <p className="text-xs font-semibold text-foreground">{entry.title}</p>
            {entry.summary && <p className="mt-0.5 text-[11px] text-muted-foreground">{entry.summary}</p>}
            <p className="mt-1 text-[10px] text-muted-foreground">{new Date(entry.createdAt).toLocaleDateString()}</p>
          </li>
        ))}
      </ul>
    )}
  </section>
);

const LinkedSection = ({
  icon: Icon,
  title,
  items,
  empty,
}: {
  icon: typeof Newspaper;
  title: string;
  items: { id: string; title: string; meta: string; to: string }[];
  empty: string;
}) => (
  <section className="rounded-[1.5rem] border bg-card p-5 shadow-sm">
    <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
      <Icon className="h-4 w-4 text-primary" />
      {title}
      {items.length > 0 && (
        <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
          {items.length}
        </span>
      )}
    </h2>
    {items.length === 0 ? (
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{empty}</p>
    ) : (
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              to={item.to}
              className="block rounded-xl border border-border/60 p-3 transition-colors hover:border-primary/40"
            >
              <p className="text-xs font-semibold text-foreground">{item.title}</p>
              {item.meta && <p className="mt-0.5 text-[11px] text-muted-foreground">{item.meta}</p>}
            </Link>
          </li>
        ))}
      </ul>
    )}
  </section>
);

export default OrganisationProfile;
