import { BadgeCheck, Landmark, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { VerificationLevel } from '@/lib/organisations';

const LEVELS: Record<
  VerificationLevel,
  { icon: typeof ShieldCheck; className: string }
> = {
  registered: {
    icon: ShieldCheck,
    className: 'border-slate-400/30 bg-slate-500/10 text-slate-600 dark:text-slate-300',
  },
  verified: {
    icon: BadgeCheck,
    className: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  },
  institutional: {
    icon: Landmark,
    className: 'border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-300',
  },
};

interface VerificationBadgeProps {
  level: VerificationLevel;
  className?: string;
  showLabel?: boolean;
}

/**
 * Grey = registered profile, green = verified organisation, orange =
 * institutional partner. These colours describe verification only.
 */
const VerificationBadge = ({ level, className = '', showLabel = true }: VerificationBadgeProps) => {
  const { t } = useLanguage();
  const style = LEVELS[level];
  const Icon = style.icon;

  return (
    <span
      title={t(`org.badge.${level}`)}
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${style.className} ${className}`}
    >
      <Icon className="h-3 w-3" />
      {showLabel ? t(`org.badge.${level}`) : <span className="sr-only">{t(`org.badge.${level}`)}</span>}
    </span>
  );
};

export default VerificationBadge;
