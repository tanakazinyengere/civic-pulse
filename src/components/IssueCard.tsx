import { MapPin, MessageCircle, ThumbsUp, ThumbsDown } from 'lucide-react';
import { motion } from 'framer-motion';
import { type Issue, categoryLabels, categoryIcons } from '@/lib/mockData';

interface IssueCardProps {
  issue: Issue;
  onClick: (id: string) => void;
}

const statusClass: Record<string, string> = {
  open: 'status-badge-open',
  'in-progress': 'status-badge-in-progress',
  resolved: 'status-badge-resolved',
};

const statusLabel: Record<string, string> = {
  open: 'Open',
  'in-progress': 'In Progress',
  resolved: 'Resolved',
};

const IssueCard = ({ issue, onClick }: IssueCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="civic-card cursor-pointer overflow-hidden"
      onClick={() => onClick(issue.id)}
    >
      {issue.imageUrl && (
        <div className="h-40 overflow-hidden">
          <img src={issue.imageUrl} alt={issue.title} className="w-full h-full object-cover" />
        </div>
      )}
      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">{categoryIcons[issue.category]}</span>
            <span className="text-xs font-medium text-muted-foreground">
              {categoryLabels[issue.category]}
            </span>
          </div>
          <span className={statusClass[issue.status]}>{statusLabel[issue.status]}</span>
        </div>

        <h3 className="font-heading font-semibold text-card-foreground leading-snug">
          {issue.title}
        </h3>

        <p className="text-sm text-muted-foreground line-clamp-2">{issue.description}</p>

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="w-3.5 h-3.5" />
          <span>{issue.location}</span>
        </div>

        <div className="flex items-center justify-between pt-2 border-t">
          <div className="flex items-center gap-3">
            <span className="vote-btn vote-btn-active-up">
              <ThumbsUp className="w-3.5 h-3.5" />
              {issue.upvotes}
            </span>
            <span className="vote-btn">
              <ThumbsDown className="w-3.5 h-3.5" />
              {issue.downvotes}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <MessageCircle className="w-3.5 h-3.5" />
              {issue.comments.length}
            </span>
            <span className="text-xs text-muted-foreground">{issue.createdAt}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default IssueCard;
