import { useState } from 'react';
import { ArrowBigDown, ArrowBigUp, MessageCircle, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { awardXp } from '@/lib/xp';
import { recordEngagement } from '@/lib/recommendations';

type Vote = 'up' | 'down' | null;

interface VoteButtonsProps {
  issueId: string;
  issueTitle?: string;
  initialUpvotes: number;
  initialDownvotes: number;
  commentsCount: number;
  compact?: boolean;
  onVote?: (type: 'up' | 'down', newCount: number) => void;
  onCommentClick?: () => void;
}

const voteStorageKey = (issueId: string) => `civicpulse-vote-${issueId}`;

const readStoredVote = (issueId: string): Vote => {
  try {
    const value = localStorage.getItem(voteStorageKey(issueId));
    return value === 'up' || value === 'down' ? value : null;
  } catch {
    return null;
  }
};

const VoteButtons = ({
  issueId,
  issueTitle,
  initialUpvotes,
  initialDownvotes,
  commentsCount,
  compact = false,
  onVote,
  onCommentClick,
}: VoteButtonsProps) => {
  const { user, profile, isDemo, updateDemoProfile } = useAuth();
  const [voted, setVoted] = useState<Vote>(() => readStoredVote(issueId));
  const [shared, setShared] = useState(false);

  const upvotes = initialUpvotes + (voted === 'up' ? 1 : 0);
  const downvotes = initialDownvotes + (voted === 'down' ? 1 : 0);

  const giveXp = (points: number) => {
    if (!isDemo) return;
    updateDemoProfile({ points: (Number(profile?.points) || 0) + points });
  };

  const handleVote = (type: 'up' | 'down') => {
    const next: Vote = voted === type ? null : type;
    setVoted(next);
    try {
      if (next) localStorage.setItem(voteStorageKey(issueId), next);
      else localStorage.removeItem(voteStorageKey(issueId));
    } catch {
      // Private browsing can block storage — voting still works for this session.
    }

    const newCount =
      next === 'up' ? initialUpvotes + 1 : next === 'down' ? initialDownvotes + 1 : type === 'up' ? initialUpvotes : initialDownvotes;
    onVote?.(type, newCount);

    if (next && user) {
      const award = awardXp(user.id, next === 'up' ? 'upvote' : 'downvote');
      giveXp(award.points);
      recordEngagement({ userId: user.id, type: next === 'up' ? 'upvote' : 'downvote', issueId });
      toast.success(`+${award.points} XP`, { duration: 1200 });
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}${window.location.pathname}?issue=${encodeURIComponent(issueId)}`;
    const title = issueTitle ? `${issueTitle} — Civic Pulse` : 'Civic Pulse';

    try {
      if (navigator.share) {
        await navigator.share({ title, text: title, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success('Report link copied');
      }

      if (!shared && user) {
        const award = awardXp(user.id, 'share');
        giveXp(award.points);
        recordEngagement({ userId: user.id, type: 'share', issueId });
        toast.success(`+${award.points} XP`, { duration: 1200 });
      }
      setShared(true);
    } catch (error) {
      // A dismissed share sheet is not an error worth shouting about.
      if ((error as Error)?.name !== 'AbortError') {
        toast.error('Could not share this report');
      }
    }
  };

  const btnSize = compact ? 'text-xs px-2 py-1' : 'text-sm px-3 py-1.5';
  const iconSize = compact ? 'w-3.5 h-3.5' : 'w-4 h-4';

  return (
    <div className="flex items-center gap-2" data-tip="vote-actions">
      {/* Upvote */}
      <button
        onClick={(e) => { e.stopPropagation(); handleVote('up'); }}
        aria-label={`Upvote (${upvotes})`}
        aria-pressed={voted === 'up'}
        className={`flex items-center gap-1 rounded-lg font-semibold transition-all duration-150 ${btnSize} ${
          voted === 'up'
            ? 'bg-primary/15 text-primary'
            : 'text-muted-foreground hover:bg-muted hover:text-primary'
        }`}
      >
        <ArrowBigUp className={`${iconSize} ${voted === 'up' ? 'scale-110' : ''} transition-transform`} />
        {upvotes}
      </button>

      {/* Downvote */}
      <button
        onClick={(e) => { e.stopPropagation(); handleVote('down'); }}
        aria-label={`Downvote (${downvotes})`}
        aria-pressed={voted === 'down'}
        className={`flex items-center gap-1 rounded-lg font-semibold transition-all duration-150 ${btnSize} ${
          voted === 'down'
            ? 'bg-destructive/15 text-destructive'
            : 'text-muted-foreground hover:bg-muted hover:text-destructive'
        }`}
      >
        <ArrowBigDown className={`${iconSize} ${voted === 'down' ? 'scale-110' : ''} transition-transform`} />
        {downvotes}
      </button>

      {/* Share */}
      <button
        onClick={(e) => { e.stopPropagation(); handleShare(); }}
        aria-label="Share this report"
        className={`flex items-center gap-1 rounded-lg font-semibold transition-all duration-150 ${btnSize} ${
          shared
            ? 'bg-green-500/15 text-green-600'
            : 'text-muted-foreground hover:bg-muted hover:text-green-600'
        }`}
      >
        <Share2 className={iconSize} />
      </button>

      {/* Comments */}
      <button
        onClick={(e) => { e.stopPropagation(); onCommentClick?.(); }}
        aria-label={`Comments (${commentsCount})`}
        className={`flex items-center gap-1 rounded-lg font-semibold transition-all duration-150 ${btnSize} text-muted-foreground hover:bg-muted hover:text-foreground`}
      >
        <MessageCircle className={iconSize} />
        {commentsCount}
      </button>
    </div>
  );
};

export default VoteButtons;
