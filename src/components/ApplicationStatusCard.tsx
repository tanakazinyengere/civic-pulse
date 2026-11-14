import { CheckCircle2, Clock3, XCircle, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import type { ApplicationEvent, ApplicationStatus } from '@/lib/programmeApplications';

interface ApplicationStatusCardProps {
  title: string;
  body: string;
  status: ApplicationStatus;
  submittedAt: string;
  detail?: string;
  history?: ApplicationEvent[];
  onHome: () => void;
}

const STATUS_STYLES: Record<
  ApplicationStatus,
  { icon: typeof Clock3; wrap: string; label: string }
> = {
  new: { icon: Clock3, wrap: 'bg-amber-400/15 text-amber-600', label: 'application.status.new' },
  approved: {
    icon: CheckCircle2,
    wrap: 'bg-emerald-500/15 text-emerald-600',
    label: 'application.status.approved',
  },
  declined: { icon: XCircle, wrap: 'bg-rose-500/15 text-rose-600', label: 'application.status.declined' },
};

/**
 * The signed-in applicant's own view of a submitted application. This is what
 * makes "the system remembers them" true: the record is keyed by user id.
 */
const ApplicationStatusCard = ({
  title,
  body,
  status,
  submittedAt,
  detail,
  history = [],
  onHome,
}: ApplicationStatusCardProps) => {
  const { t } = useLanguage();
  const style = STATUS_STYLES[status];
  const Icon = style.icon;
  const submitted = new Date(submittedAt);
  const reviewed = history.find((event) => event.action === 'approved' || event.action === 'declined');

  return (
    <div className="mx-auto max-w-xl rounded-[2rem] border bg-card p-7 shadow-sm sm:p-9">
      <div className="flex items-start gap-4">
        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${style.wrap}`}>
          <Icon className="h-6 w-6" />
        </span>
        <div className="min-w-0">
          <h2 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">{title}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-border/60 bg-muted/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            {t('application.statusLabel')}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-background px-2.5 py-1 text-[11px] font-semibold text-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {t(style.label)}
          </span>
        </div>
        {detail && <p className="mt-2 text-sm font-medium text-foreground">{detail}</p>}
        <p className="mt-1 text-[11px] text-muted-foreground">
          {t('application.submittedOn', {
            date: Number.isNaN(submitted.getTime()) ? '—' : submitted.toLocaleDateString(),
          })}
        </p>
        {reviewed && (
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {t('application.reviewedOn', {
              date: Number.isNaN(new Date(reviewed.at).getTime())
                ? '—'
                : new Date(reviewed.at).toLocaleDateString(),
            })}
          </p>
        )}
        {reviewed?.note && (
          <div className="mt-2 rounded-xl border border-border/60 bg-background p-2.5">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
              {t('application.reviewerNote')}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-foreground">{reviewed.note}</p>
          </div>
        )}
      </div>

      <Button onClick={onHome} className="mt-6 h-11 rounded-2xl px-5 text-sm font-semibold">
        {t('gate.backHome')}
        <ArrowRight className="h-4 w-4" />
      </Button>
    </div>
  );
};

export default ApplicationStatusCard;
