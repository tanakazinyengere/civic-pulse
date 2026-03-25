import { MapPin, ThumbsUp, ThumbsDown, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { type Issue, categoryLabels, categoryIcons, statusColors } from '@/lib/mockData';

interface IssueCardProps {
  issue: Issue;
  onClick: (id: string) => void;
}

const statusLabel: Record<string, string> = {
  open: 'Open',
  'in-progress': 'In Progress',
  resolved: 'Resolved',
};

const IssueCard = ({ issue, onClick }: IssueCardProps) => {
  const photos = issue.photos ?? [];
  const comments = issue.comments ?? [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="civic-card cursor-pointer overflow-hidden"
      onClick={() => onClick(issue.id)}
    >
      {issue.photos.length > 0 && (
        <div className="h-36 overflow-hidden relative">
          <img src={issue.photos[0].url} alt={issue.title} className="w-full h-full object-cover" />
          {issue.photos[0].lat && (
            <div className="absolute bottom-2 left-2 bg-foreground/60 text-background text-[9px] px-1.5 py-0.5 rounded flex items-center gap-0.5 backdrop-blur-sm">
              <MapPin className="w-2 h-2" />
              Geotagged
            </div>
          )}
          {issue.photos.length > 1 && (
            <div className="absolute bottom-2 right-2 bg-foreground/60 text-background text-[9px] px-1.5 py-0.5 rounded backdrop-blur-sm">
              +{issue.photos.length - 1} more
            </div>
          )}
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
          <span
            className="text-[11px] font-semibold px-2.5 py-1 rounded-full whitespace-nowrap"
            style={{
              backgroundColor: statusColors[issue.status] + '18',
              color: statusColors[issue.status],
            }}
          >
            {statusLabel[issue.status]}
          </span>
        </div>

        <h3 className="font-heading font-semibold text-card-foreground leading-snug text-sm">
          {issue.title}
        </h3>

        <p className="text-xs text-muted-foreground line-clamp-2">{issue.description}</p>

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="w-3 h-3" />
          <span>{issue.location}</span>
        </div>

        <div className="flex items-center justify-between pt-2 border-t">
          <div className="flex items-center gap-3">
            <span className="vote-btn vote-btn-active-up text-xs">
              <ThumbsUp className="w-3 h-3" />
              {issue.upvotes}
            </span>
            <span className="vote-btn text-xs">
              <ThumbsDown className="w-3 h-3" />
              {issue.downvotes}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <MessageCircle className="w-3 h-3" />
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
