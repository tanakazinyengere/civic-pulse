import { AlertTriangle, Clock, CheckCircle2 } from 'lucide-react';
import { type Issue } from '@/lib/mockData';

interface StatsBarProps {
  issues: Issue[];
}

const StatsBar = ({ issues }: StatsBarProps) => {
  const open = issues.filter((i) => i.status === 'open').length;
  const inProgress = issues.filter((i) => i.status === 'in-progress').length;
  const resolved = issues.filter((i) => i.status === 'resolved').length;

  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="civic-card p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
          <AlertTriangle className="w-5 h-5 text-destructive" />
        </div>
        <div>
          <p className="text-2xl font-bold font-heading text-card-foreground">{open}</p>
          <p className="text-xs text-muted-foreground">Open</p>
        </div>
      </div>
      <div className="civic-card p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
          <Clock className="w-5 h-5 text-warning" />
        </div>
        <div>
          <p className="text-2xl font-bold font-heading text-card-foreground">{inProgress}</p>
          <p className="text-xs text-muted-foreground">In Progress</p>
        </div>
      </div>
      <div className="civic-card p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
          <CheckCircle2 className="w-5 h-5 text-success" />
        </div>
        <div>
          <p className="text-2xl font-bold font-heading text-card-foreground">{resolved}</p>
          <p className="text-xs text-muted-foreground">Resolved</p>
        </div>
      </div>
    </div>
  );
};

export default StatsBar;
