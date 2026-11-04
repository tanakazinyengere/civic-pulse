import { useRef, useState } from 'react';
import { ArrowLeft, MapPin, Send, ExternalLink, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { type Issue, statusColors } from '@/lib/mockData';
import CategoryIcon from '@/components/CategoryIcon';
import VoteButtons from '@/components/VoteButtons';
import ReportComments from '@/components/ReportComments';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { awardXp } from '@/lib/xp';
import { recordEngagement } from '@/lib/recommendations';
import { toast } from 'sonner';

interface IssueDetailProps {
  issue: Issue;
  onBack: () => void;
}

const hasValidCoordinates = (issue: Issue) =>
  Number.isFinite(issue.lat) &&
  Number.isFinite(issue.lng) &&
  !(issue.lat === 0 && issue.lng === 0);

const IssueDetail = ({ issue, onBack }: IssueDetailProps) => {
  const { t } = useLanguage();
  const { user, profile, isDemo, updateDemoProfile } = useAuth();
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState(issue.comments);
  const commentsRef = useRef<HTMLDivElement>(null);

  const statusLabel: Record<string, string> = {
    open: t('status.open'),
    'in-progress': t('status.inProgress'),
    resolved: t('status.resolved'),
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

  const scrollToComments = () => {
    commentsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const mapUrl = hasValidCoordinates(issue)
    ? `https://www.openstreetmap.org/?mlat=${issue.lat}&mlon=${issue.lng}#map=17/${issue.lat}/${issue.lng}`
    : `https://www.openstreetmap.org/search?query=${encodeURIComponent(issue.location)}`;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-4"
    >
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        {t('issue.back')}
      </button>

      <div className="civic-card overflow-hidden">
        {issue.photos.length > 0 && (
          <div className="flex overflow-x-auto gap-0.5">
            {issue.photos.map((photo, i) => (
              <div key={`${photo.url}-${i}`} className="relative h-48 min-w-[200px] flex-1">
                <img src={photo.url} alt={`Report evidence ${i + 1}`} className="w-full h-full object-cover" />
                {photo.lat !== null && photo.lng !== null && (
                  <div className="absolute bottom-2 left-2 bg-foreground/70 text-background text-[10px] px-2 py-1 rounded-md flex items-center gap-1 backdrop-blur-sm">
                    <MapPin className="w-2.5 h-2.5" />
                    {photo.lat.toFixed(4)}, {photo.lng.toFixed(4)}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="p-5 space-y-4">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
              <CategoryIcon category={issue.category} className="w-4 h-4" />
              {t(`category.${issue.category}`)}
            </span>
            <span
              className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
              style={{ backgroundColor: statusColors[issue.status] + '18', color: statusColors[issue.status] }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: statusColors[issue.status] }} />
              {statusLabel[issue.status]}
            </span>
          </div>

          <h2 className="text-xl font-bold font-heading text-card-foreground">{issue.title}</h2>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold">
              {issue.authorAvatar}
            </div>
            <span>{issue.author}</span>
            <span>·</span>
            <span>{issue.createdAt}</span>
          </div>

          <p className="text-card-foreground/80 leading-relaxed text-sm">{issue.description}</p>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>{issue.location}</span>
            </div>
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-primary hover:underline shrink-0"
            >
              <ExternalLink className="w-3 h-3" />
              {t('issue.openMap')}
            </a>
          </div>

          <div className="pt-3 border-t">
            <VoteButtons
              issueId={issue.id}
              issueTitle={issue.title}
              initialUpvotes={issue.upvotes}
              initialDownvotes={issue.downvotes}
              commentsCount={issue.isDemo ? comments.length : 0}
              onCommentClick={scrollToComments}
            />
          </div>
        </div>
      </div>

      {/* Comments */}
      <div ref={commentsRef} className="civic-card p-5 space-y-4 scroll-mt-24">
        {issue.isDemo ? (
          <>
            <h3 className="font-heading font-semibold text-card-foreground flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              {t('issue.comments', { count: String(comments.length) })}
            </h3>

            <AnimatePresence>
              {comments.map((c) => (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-3 py-3 border-b last:border-0"
                >
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-xs font-semibold text-secondary-foreground shrink-0">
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
              <p className="text-sm text-muted-foreground py-4 text-center">{t('issue.noComments')}</p>
            )}

            <div className="flex gap-2 pt-2">
              <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t('issue.addComment')}
                className="min-h-[60px] resize-none bg-secondary/50"
                maxLength={1000}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleComment(); }
                }}
              />
              <Button onClick={handleComment} disabled={!comment.trim()} size="icon" className="shrink-0 self-end">
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </>
        ) : (
          <ReportComments reportId={issue.id} />
        )}
      </div>
    </motion.div>
  );
};

export default IssueDetail;
