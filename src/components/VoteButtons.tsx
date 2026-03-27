import { useState } from 'react';

interface VoteButtonsProps {
  initialUpvotes: number;
  initialDownvotes: number;
  commentsCount: number;
  compact?: boolean;
  onVote?: (type: 'up' | 'down', newCount: number) => void;
}

const VoteButtons = ({ initialUpvotes, initialDownvotes, commentsCount, compact = false, onVote }: VoteButtonsProps) => {
  const [upvotes, setUpvotes] = useState(initialUpvotes);
  const [downvotes, setDownvotes] = useState(initialDownvotes);
  const [voted, setVoted] = useState<'up' | 'down' | null>(null);
  const [reposted, setReposted] = useState(false);

  const handleVote = (type: 'up' | 'down') => {
    if (voted === type) {
      setVoted(null);
      if (type === 'up') { setUpvotes((v) => v - 1); onVote?.('up', upvotes - 1); }
      else { setDownvotes((v) => v - 1); onVote?.('down', downvotes - 1); }
    } else {
      if (voted === 'up') setUpvotes((v) => v - 1);
      if (voted === 'down') setDownvotes((v) => v - 1);
      setVoted(type);
      if (type === 'up') { setUpvotes((v) => v + 1); onVote?.('up', upvotes + 1); }
      else { setDownvotes((v) => v + 1); onVote?.('down', downvotes + 1); }
    }
  };

  const btnSize = compact ? 'text-xs px-2 py-1' : 'text-sm px-3 py-1.5';

  return (
    <div className="flex items-center gap-2">
      {/* Upvote */}
      <button
        onClick={(e) => { e.stopPropagation(); handleVote('up'); }}
        className={`flex items-center gap-1 rounded-lg font-semibold transition-all duration-150 ${btnSize} ${
          voted === 'up'
            ? 'bg-primary/15 text-primary'
            : 'text-muted-foreground hover:bg-muted hover:text-primary'
        }`}
      >
        <span className={`${compact ? 'text-sm' : 'text-base'} leading-none ${voted === 'up' ? 'scale-110' : ''} transition-transform`}>▲</span>
        {upvotes}
      </button>

      {/* Downvote */}
      <button
        onClick={(e) => { e.stopPropagation(); handleVote('down'); }}
        className={`flex items-center gap-1 rounded-lg font-semibold transition-all duration-150 ${btnSize} ${
          voted === 'down'
            ? 'bg-destructive/15 text-destructive'
            : 'text-muted-foreground hover:bg-muted hover:text-destructive'
        }`}
      >
        <span className={`${compact ? 'text-sm' : 'text-base'} leading-none ${voted === 'down' ? 'scale-110' : ''} transition-transform`}>▼</span>
        {downvotes}
      </button>

      {/* Repost */}
      <button
        onClick={(e) => { e.stopPropagation(); setReposted(!reposted); }}
        className={`flex items-center gap-1 rounded-lg font-semibold transition-all duration-150 ${btnSize} ${
          reposted
            ? 'bg-green-500/15 text-green-600'
            : 'text-muted-foreground hover:bg-muted hover:text-green-600'
        }`}
      >
        <span className={`${compact ? 'text-sm' : 'text-base'} leading-none`}>⟲</span>
      </button>

      {/* Comments */}
      <button
        onClick={(e) => { e.stopPropagation(); }}
        className={`flex items-center gap-1 rounded-lg font-semibold transition-all duration-150 ${btnSize} text-muted-foreground hover:bg-muted hover:text-foreground`}
      >
        <span className={`${compact ? 'text-sm' : 'text-base'} leading-none`}>◂</span>
        {commentsCount}
      </button>
    </div>
  );
};

export default VoteButtons;
