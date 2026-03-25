import { useState } from 'react';
import { ArrowLeft, MapPin, ThumbsUp, ThumbsDown, Send, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { type Issue, categoryLabels, categoryIcons, statusColors } from '@/lib/mockData';

interface IssueDetailProps {
  issue: Issue;
  onBack: () => void;
}

const statusLabel: Record<string, string> = {
  open: 'Open',
  'in-progress': 'In Progress',
  resolved: 'Resolved',
};

const IssueDetail = ({ issue, onBack }: IssueDetailProps) => {
  const [upvotes, setUpvotes] = useState(issue.upvotes);
  const [downvotes, setDownvotes] = useState(issue.downvotes);
  const [voted, setVoted] = useState<'up' | 'down' | null>(null);
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState(issue.comments);

  const handleVote = (type: 'up' | 'down') => {
    if (voted === type) {
      setVoted(null);
      if (type === 'up') setUpvotes((v) => v - 1);
      else setDownvotes((v) => v - 1);
    } else {
      if (voted === 'up') setUpvotes((v) => v - 1);
      if (voted === 'down') setDownvotes((v) => v - 1);
      setVoted(type);
      if (type === 'up') setUpvotes((v) => v + 1);
      else setDownvotes((v) => v + 1);
    }
  };

  const handleComment = () => {
    if (!comment.trim()) return;
    setComments([
      ...comments,
      {
        id: `new-${Date.now()}`,
        author: 'You',
        avatar: 'YO',
        text: comment.trim(),
        createdAt: 'Just now',
      },
    ]);
    setComment('');
  };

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
        Back to issues
      </button>

      <div className="civic-card overflow-hidden">
        {/* Geotagged Photos */}
        {issue.photos.length > 0 && (
          <div className="flex overflow-x-auto gap-0.5">
            {issue.photos.map((photo, i) => (
              <div key={i} className="relative h-48 min-w-[200px] flex-1">
                <img src={photo.url} alt="" className="w-full h-full object-cover" />
                {photo.lat && (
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
              {categoryIcons[issue.category]} {categoryLabels[issue.category]}
            </span>
            <span
              className="text-xs font-semibold px-2.5 py-1 rounded-full"
              style={{
                backgroundColor: statusColors[issue.status] + '18',
                color: statusColors[issue.status],
              }}
            >
              ● {statusLabel[issue.status]}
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

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="w-4 h-4" />
              <span>{issue.location}</span>
            </div>
            <a
              href={`https://www.google.com/maps?q=${issue.lat},${issue.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-primary hover:underline"
            >
              <ExternalLink className="w-3 h-3" />
              Open in Maps
            </a>
          </div>

          <div className="flex items-center gap-3 pt-3 border-t">
            <button
              onClick={() => handleVote('up')}
              className={`vote-btn ${voted === 'up' ? 'vote-btn-active-up' : ''}`}
            >
              <ThumbsUp className="w-4 h-4" />
              {upvotes}
            </button>
            <button
              onClick={() => handleVote('down')}
              className={`vote-btn ${voted === 'down' ? 'vote-btn-active-down' : ''}`}
            >
              <ThumbsDown className="w-4 h-4" />
              {downvotes}
            </button>
          </div>
        </div>
      </div>

      {/* Comments */}
      <div className="civic-card p-5 space-y-4">
        <h3 className="font-heading font-semibold text-card-foreground">
          Comments ({comments.length})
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
          <p className="text-sm text-muted-foreground py-4 text-center">No comments yet. Be the first!</p>
        )}

        <div className="flex gap-2 pt-2">
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add a comment..."
            className="min-h-[60px] resize-none bg-secondary/50"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleComment();
              }
            }}
          />
          <Button
            onClick={handleComment}
            disabled={!comment.trim()}
            size="icon"
            className="shrink-0 self-end"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default IssueDetail;
