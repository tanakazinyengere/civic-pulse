import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, MapPin, Send, ArrowUpRight, MessageCircle, FileText, History } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { type Issue, statusColors } from '@/lib/mockData';
import CategoryIcon from '@/components/CategoryIcon';
import VoteButtons from '@/components/VoteButtons';
import ReportComments from '@/components/ReportComments';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { api } from '@/lib/api';
import { categoryLabel } from '@/lib/categoryLabel';
import { formatLocation } from '@/lib/locationLabel';
import { awardXp } from '@/lib/xp';
import { recordEngagement } from '@/lib/recommendations';
import { toast } from 'sonner';

interface TimelineEvent {
  id: string;
  action: string;
  toStatus: string | null;
  createdAt: string;
  actorName: string | null;
  departmentName: string | null;
}

interface IssueDetailProps {
  issue: Issue;
  onBack: () => void;
  showBack?: boolean;
}

const hasValidCoordinates = (issue: Issue) =>
  Number.isFinite(issue.lat) &&
  Number.isFinite(issue.lng) &&
  !(issue.lat === 0 && issue.lng === 0);

const IssueDetail = ({ issue, onBack, showBack = true }: IssueDetailProps) => {
  const { t } = useLanguage();
  const { user, profile, isDemo, updateDemoProfile } = useAuth();
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState(issue.comments);
  const [tab, setTab] = useState<'report' | 'comments'>('report');
  const [activeNeighbours, setActiveNeighbours] = useState(0);
  const [typingName, setTypingName] = useState<string | null>(null);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);

  // Real reports carry an audited operational history. Fetch it once so the
  // detail view can show citizens the same progress the city recorded.
  useEffect(() => {
    if (issue.isDemo) {
      setTimeline([]);
      return;
    }
    let active = true;
    api.reports
      .timeline(issue.id)
      .then(({ events }) => {
        if (active) setTimeline(events);
      })
      .catch(() => {
        if (active) setTimeline([]);
      });
    return () => {
      active = false;
    };
  }, [issue.id, issue.isDemo]);

  // Demo reports have no live socket behind them, so seed a stable "active now"
  // count from the report id and let a neighbour type after a short pause.
  useEffect(() => {
    if (!issue.isDemo || tab !== 'comments') {
      setTypingName(null);
      return;
    }

    const seed = [...issue.id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
    setActiveNeighbours(2 + (seed % 4));

    const neighbours = comments.map((item) => item.author).filter(Boolean);
    const name = neighbours[seed % Math.max(neighbours.length, 1)] || t('issue.you');

    let hideTimer: number | undefined;
    const showTimer = window.setTimeout(() => {
      setTypingName(name);
      hideTimer = window.setTimeout(() => setTypingName(null), 4200);
    }, 2600);

    return () => {
      window.clearTimeout(showTimer);
      if (hideTimer) window.clearTimeout(hideTimer);
    };
  }, [issue.id, issue.isDemo, tab, comments, t]);

  const statusLabel: Record<string, string> = {
    open: t('status.open'),
    'in-progress': t('status.inProgress'),
    resolved: t('status.resolved'),
  };

  const progressLabel = (event: TimelineEvent) => {
    if (event.action === 'assigned') {
      return event.departmentName
        ? t('issue.progress.assignedTo', { department: event.departmentName })
        : t('issue.progress.assigned');
    }
    switch (event.toStatus) {
      case 'verified':
        return t('issue.progress.verified');
      case 'scheduled':
        return t('issue.progress.scheduled');
      case 'in_progress':
        return t('issue.progress.inProgress');
      case 'awaiting_inspection':
        return t('issue.progress.inspection');
      case 'resolved_pending_confirmation':
        return t('issue.progress.pendingConfirmation');
      case 'confirmed_resolved':
        return t('issue.progress.resolved');
      case 'rejected':
      case 'duplicate':
        return t('issue.progress.closed');
      case 'disputed':
        return t('issue.progress.disputed');
      case 'archived':
        return t('issue.progress.archived');
      default:
        return t('issue.progress.received');
    }
  };

  const handleComment = () => {
    if (!comment.trim()) return;
    setComments([
      ...comments,
      {
        id: `new-${Date.now()}`,
        author: t('issue.you'),
        avatar: 'YO',
        text: comment.trim(),
        createdAt: t('issue.justNow'),
      },
    ]);
    setComment('');
    if (user) {
      const award = awardXp(user.id, 'comment', { textLength: comment.trim().length });
      if (isDemo) {
        updateDemoProfile({ points: (Number(profile?.points) || 0) + award.points });
      }
      recordEngagement({
        userId: user.id,
        type: 'comment',
        category: issue.category,
        issueId: issue.id,
      });
      toast.success(`+${award.points} XP`, { duration: 1200 });
    }
  };

  const openComments = () => {
    setTab('comments');
    rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // The location is the report's own pin, so it opens the exact spot rather
  // than a search result. No separate "Open map" control is needed.
  const mapUrl = hasValidCoordinates(issue)
    ? `https://www.google.com/maps/search/?api=1&query=${issue.lat},${issue.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(issue.location)}`;

  return (
    <div ref={rootRef} className="space-y-4">
      {showBack && (
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          {t('issue.back')}
        </button>
      )}

      {/* Report / Comments tabs */}
      <div className="flex gap-1 rounded-2xl border bg-muted/50 p-1">
        <button
          onClick={() => setTab('report')}
          aria-pressed={tab === 'report'}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
            tab === 'report' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          {t('issue.reportTab')}
        </button>
        <button
          onClick={openComments}
          aria-pressed={tab === 'comments'}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
            tab === 'comments' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'
          }`}
        >
          <MessageCircle className="h-3.5 w-3.5" />
          {t('issue.comments', { count: String(issue.isDemo ? comments.length : 0) })}
        </button>
      </div>

      {tab === 'report' ? (
        <>
          <div className="civic-card overflow-hidden">
            {issue.photos.length > 0 && (
              <div className="flex gap-0.5 overflow-x-auto">
                {issue.photos.map((photo, i) => (
                  <div key={`${photo.url}-${i}`} className="relative h-56 min-w-[220px] flex-1">
                    <img src={photo.url} alt={`Report evidence ${i + 1}`} className="h-full w-full object-cover" />
                    {photo.lat !== null && photo.lng !== null && (
                      <div className="absolute bottom-2 start-2 flex items-center gap-1 rounded-md bg-foreground/70 px-2 py-1 text-[10px] text-background backdrop-blur-sm">
                        <MapPin className="h-2.5 w-2.5" />
                        {photo.lat.toFixed(4)}, {photo.lng.toFixed(4)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-4 p-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                  <CategoryIcon category={issue.category} className="h-4 w-4" />
                  {categoryLabel(t, issue.category)}
                </span>
                <span
                  className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
                  style={{ backgroundColor: statusColors[issue.status] + '18', color: statusColors[issue.status] }}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: statusColors[issue.status] }} />
                  {statusLabel[issue.status]}
                </span>
              </div>

              <h2 className="font-heading text-xl font-bold text-card-foreground">{issue.title}</h2>

              {/* Location sits directly under the title and opens the pin */}
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex max-w-full items-start gap-1.5 text-sm text-primary hover:underline"
                title={issue.location}
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                <span className="min-w-0 break-words">{formatLocation(issue.location)}</span>
                <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-70 transition-transform group-hover:-translate-y-0.5" />
              </a>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {issue.authorAvatar}
                </div>
                <span>{issue.author}</span>
                <span>·</span>
                <span>{issue.createdAt}</span>
              </div>

              <p className="text-sm leading-relaxed text-card-foreground/80">{issue.description}</p>

              <div className="border-t pt-3">
                <VoteButtons
                  issueId={issue.id}
                  issueTitle={issue.title}
                  initialUpvotes={issue.upvotes}
                  initialDownvotes={issue.downvotes}
                  commentsCount={issue.isDemo ? comments.length : 0}
                  onCommentClick={openComments}
                />
              </div>
            </div>
          </div>

          {timeline.length > 0 && (
            <div className="civic-card p-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <History className="h-4 w-4" />
                {t('issue.progress.title')}
              </h3>
              <ol className="mt-3 space-y-3">
                {timeline.map((event, index) => (
                  <li key={event.id} className="flex gap-3">
                    <span className="relative flex w-3 shrink-0 justify-center">
                      <span
                        className={`mt-1 h-2 w-2 rounded-full ${
                          index === timeline.length - 1 ? 'bg-primary' : 'bg-muted-foreground/40'
                        }`}
                      />
                      {index < timeline.length - 1 && (
                        <span className="absolute top-3 h-full w-px bg-border" />
                      )}
                    </span>
                    <span className="min-w-0 pb-1">
                      <span className="block text-xs font-medium text-foreground">
                        {progressLabel(event)}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-muted-foreground">
                        {new Date(event.createdAt).toLocaleDateString(undefined, {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                        {event.actorName ? ` · ${event.actorName}` : ''}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          <div className="civic-card p-5">
            <button
              onClick={openComments}
              className="flex w-full items-center justify-between gap-2 text-sm font-semibold text-foreground"
            >              <span className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4" />
                {t('issue.comments', { count: String(issue.isDemo ? comments.length : 0) })}
              </span>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
            </button>
            <p className="mt-1.5 text-xs text-muted-foreground">{t('issue.commentsHint')}</p>
          </div>
        </>
      ) : (
        <div className="civic-card space-y-4 p-5">
          {issue.isDemo ? (
            <>
              <h3 className="flex items-center gap-2 font-heading font-semibold text-card-foreground">
                <MessageCircle className="h-4 w-4" />
                {t('issue.comments', { count: String(comments.length) })}
              </h3>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-70" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
                  </span>
                  {t('issue.activeNow', { count: String(activeNeighbours) })}
                </span>
                <AnimatePresence>
                  {typingName && (
                    <motion.span
                      initial={{ opacity: 0, y: 2 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="inline-flex items-center gap-1.5"
                    >
                      <span className="inline-flex items-end gap-0.5" aria-hidden="true">
                        <span className="h-1 w-1 animate-bounce rounded-full bg-muted-foreground [animation-delay:0ms]" />
                        <span className="h-1 w-1 animate-bounce rounded-full bg-muted-foreground [animation-delay:150ms]" />
                        <span className="h-1 w-1 animate-bounce rounded-full bg-muted-foreground [animation-delay:300ms]" />
                      </span>
                      {t('issue.typing', { name: typingName })}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <AnimatePresence>
                {comments.map((c) => (
                  <motion.div
                    key={c.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-3 border-b py-3 last:border-0"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">
                      {c.avatar}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-card-foreground">{c.author}</span>
                        <span className="text-xs text-muted-foreground">{c.createdAt}</span>
                      </div>
                      <p className="text-sm text-card-foreground/80">{c.text}</p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {comments.length === 0 && (
                <p className="py-4 text-center text-sm text-muted-foreground">{t('issue.noComments')}</p>
              )}

              <div className="flex gap-2 pt-2">
                <Textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={t('issue.addComment')}
                  className="min-h-[60px] resize-none bg-secondary/50"
                  maxLength={1000}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleComment();
                    }
                  }}
                />
                <Button onClick={handleComment} disabled={!comment.trim()} size="icon" className="shrink-0 self-end">
                  <Send className="h-4 w-4 rtl:-scale-x-100" />
                </Button>
              </div>
            </>
          ) : (
            <ReportComments reportId={issue.id} />
          )}
        </div>
      )}
    </div>
  );
};

export default IssueDetail;
