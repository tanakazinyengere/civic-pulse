import { MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import { type Issue, statusColors } from '@/lib/mockData';
import CategoryIcon from '@/components/CategoryIcon';
import VoteButtons from '@/components/VoteButtons';
import { useLanguage } from '@/contexts/LanguageContext';

interface IssueCardProps {
  issue: Issue;
  onClick: (id: string) => void;
}

const IssueCard = ({ issue, onClick }: IssueCardProps) => {
  const { t } = useLanguage();
  const photos = issue.photos ?? [];
  const comments = issue.comments ?? [];
  const statusLabel: Record<string, string> = {
    open: t('status.open'),
    'in-progress': t('status.inProgress'),
    resolved: t('status.resolved'),
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="civic-card cursor-pointer overflow-hidden"
      onClick={() => onClick(issue.id)}
    >
      {photos.length > 0 && (
        <div className="h-36 overflow-hidden relative">
          <img src={photos[0].url} alt={issue.title} className="w-full h-full object-cover" />
          {photos[0].lat !== null && photos[0].lng !== null && (
            <div className="absolute bottom-2 left-2 bg-foreground/60 text-background text-[9px] px-1.5 py-0.5 rounded flex items-center gap-0.5 backdrop-blur-sm">
              <MapPin className="w-2 h-2" />
              {t('issue.geotagged')}
            </div>
          )}
          {photos.length > 1 && (
            <div className="absolute bottom-2 right-2 bg-foreground/60 text-background text-[9px] px-1.5 py-0.5 rounded backdrop-blur-sm">
              {t('issue.more', { count: String(photos.length - 1) })}
            </div>
          )}
        </div>
      )}
      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <CategoryIcon category={issue.category} className="w-4 h-4 text-primary" />
            <span className="text-xs font-medium text-muted-foreground">
              {t(`category.${issue.category}`)}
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
          <VoteButtons
            issueId={issue.id}
            issueTitle={issue.title}
            initialUpvotes={issue.upvotes}
            initialDownvotes={issue.downvotes}
            commentsCount={comments.length}
            compact
            onCommentClick={() => onClick(issue.id)}
          />
          <span className="text-xs text-muted-foreground">{issue.createdAt}</span>
        </div>
      </div>
    </motion.div>
  );
};

export default IssueCard;
