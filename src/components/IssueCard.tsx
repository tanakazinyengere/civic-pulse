import { useState } from 'react';
import { ChevronDown, ChevronUp, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import { type Issue, statusColors } from '@/lib/mockData';
import { categoryLabel } from '@/lib/categoryLabel';
import { formatLocation, shortLocation } from '@/lib/locationLabel';
import CategoryIcon from '@/components/CategoryIcon';
import VoteButtons from '@/components/VoteButtons';
import { useLanguage } from '@/contexts/LanguageContext';

interface IssueCardProps {
  issue: Issue;
  onClick: (id: string) => void;
}

const IssueCard = ({ issue, onClick }: IssueCardProps) => {
  const { t } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const photos = issue.photos ?? [];
  const comments = issue.comments ?? [];
  const statusLabel: Record<string, string> = {
    open: t('status.open'),
    'in-progress': t('status.inProgress'),
    resolved: t('status.resolved'),
  };
  const isLong = (issue.description?.length ?? 0) > 110;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="civic-card cursor-pointer overflow-hidden"
      onClick={() => onClick(issue.id)}
    >
      {photos.length > 0 && (
        <div className="relative h-56 overflow-hidden sm:h-64">
          <img src={photos[0].url} alt={issue.title} className="h-full w-full object-cover" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
          {photos[0].lat !== null && photos[0].lng !== null && (
            <div
              className="absolute bottom-2 start-2 flex max-w-[72%] items-center gap-1 rounded bg-foreground/65 px-1.5 py-0.5 text-[9px] text-background backdrop-blur-sm"
              title={issue.location}
            >
              <MapPin className="h-2.5 w-2.5 shrink-0" />
              <span className="truncate">{shortLocation(issue.location) || t('issue.geotagged')}</span>
            </div>
          )}
          {photos.length > 1 && (
            <div className="absolute bottom-2 end-2 rounded bg-foreground/60 px-1.5 py-0.5 text-[9px] text-background backdrop-blur-sm">
              {t('issue.more', { count: String(photos.length - 1) })}
            </div>
          )}
          <span
            className="absolute start-2 top-2 rounded-full px-2.5 py-1 text-[10px] font-semibold shadow-sm"
            style={{
              backgroundColor: `${statusColors[issue.status]}E6`,
              color: '#fff',
            }}
          >
            {statusLabel[issue.status]}
          </span>
        </div>
      )}
      <div className="space-y-3 p-4">
        <div className="flex items-center gap-2">
          <CategoryIcon category={issue.category} className="h-4 w-4 text-primary" />
          <span className="text-xs font-medium text-muted-foreground">{categoryLabel(t, issue.category)}</span>
          {photos.length === 0 && (
            <span
              className="ml-auto rounded-full px-2.5 py-1 text-[11px] font-semibold"
              style={{
                backgroundColor: statusColors[issue.status] + '18',
                color: statusColors[issue.status],
              }}
            >
              {statusLabel[issue.status]}
            </span>
          )}
          {photos.length > 0 && (
            <span className="ml-auto text-[10px] text-muted-foreground">{issue.createdAt}</span>
          )}
        </div>

        <h3 className="font-heading text-base font-semibold leading-snug text-card-foreground">{issue.title}</h3>

        <p className={`text-xs leading-relaxed text-muted-foreground ${expanded ? '' : 'line-clamp-2'}`}>
          {issue.description}
        </p>
        {isLong && (
          <button
            onClick={(event) => {
              event.stopPropagation();
              setExpanded((value) => !value);
            }}
            className="flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
          >
            {expanded ? t('issue.showLess') : t('issue.readMore')}
            {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
        )}

        <div className="flex items-start gap-1.5 text-xs text-muted-foreground" title={issue.location}>
          <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
          <span className="line-clamp-2 break-words leading-snug">{formatLocation(issue.location)}</span>
        </div>

        <div className="flex items-center justify-between border-t pt-2">
          <VoteButtons
            issueId={issue.id}
            issueTitle={issue.title}
            initialUpvotes={issue.upvotes}
            initialDownvotes={issue.downvotes}
            commentsCount={comments.length}
            compact
            onCommentClick={() => onClick(issue.id)}
          />
          <span className="text-xs text-muted-foreground">{issue.author}</span>
        </div>
      </div>
    </motion.div>
  );
};

export default IssueCard;
