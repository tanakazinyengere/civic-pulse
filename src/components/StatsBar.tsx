import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { type Issue } from '@/lib/mockData';
import { useLanguage } from '@/contexts/LanguageContext';

interface StatsBarProps {
  issues: Issue[];
}

const StatsBar = ({ issues }: StatsBarProps) => {
  const { t } = useLanguage();
  const open = issues.filter((issue) => issue.status === 'open').length;
  const inProgress = issues.filter((issue) => issue.status === 'in-progress').length;
  const resolved = issues.filter((issue) => issue.status === 'resolved').length;

  const stats = [
    { icon: AlertTriangle, label: t('stats.open'), value: open, tone: 'bg-destructive/10 text-destructive' },
    { icon: Clock, label: t('stats.inProgress'), value: inProgress, tone: 'bg-warning/10 text-warning' },
    { icon: CheckCircle2, label: t('stats.resolved'), value: resolved, tone: 'bg-success/10 text-success' },
  ];

  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="flex flex-col items-center gap-1 rounded-2xl border bg-card p-3 text-center sm:flex-row sm:gap-3 sm:text-left"
        >
          <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10 ${stat.tone}`}>
            <stat.icon className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <p className="font-heading text-lg font-bold leading-none text-card-foreground sm:text-2xl">
              {stat.value}
            </p>
            <p className="mt-1 truncate text-[10px] text-muted-foreground sm:text-xs">{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsBar;
