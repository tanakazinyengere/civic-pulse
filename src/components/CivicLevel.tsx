import { Award, Eye, Megaphone, Shield, Sprout, Star, Trophy, Users, type LucideIcon } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface CivicLevelProps {
  points: number;
  level: number;
  compact?: boolean;
}

interface LevelInfo {
  level: number;
  title: string;
  minPoints: number;
  icon: LucideIcon;
  color: string;
}

export const levelData: LevelInfo[] = [
  { level: 1, title: 'Newcomer', minPoints: 0, icon: Sprout, color: 'text-green-600' },
  { level: 2, title: 'Observer', minPoints: 50, icon: Eye, color: 'text-blue-500' },
  { level: 3, title: 'Reporter', minPoints: 150, icon: Megaphone, color: 'text-yellow-600' },
  { level: 4, title: 'Advocate', minPoints: 500, icon: Users, color: 'text-orange-500' },
  { level: 5, title: 'Champion', minPoints: 1000, icon: Trophy, color: 'text-amber-500' },
  { level: 6, title: 'Guardian', minPoints: 2500, icon: Shield, color: 'text-purple-500' },
  { level: 7, title: 'Trailblazer', minPoints: 5000, icon: Star, color: 'text-pink-500' },
  { level: 8, title: 'Civic Leader', minPoints: 10000, icon: Award, color: 'text-red-500' },
];

export const getLevelInfo = (level: number) => {
  return levelData.find((l) => l.level === level) || levelData[0];
};

export const getNextLevel = (level: number) => {
  return levelData.find((l) => l.level === level + 1);
};

export const getLevelForPoints = (points: number) => {
  return [...levelData].reverse().find((l) => points >= l.minPoints) || levelData[0];
};

const CivicLevel = ({ points, level, compact = false }: CivicLevelProps) => {
  const { t } = useLanguage();
  const info = getLevelInfo(level);
  const next = getNextLevel(level);
  const Icon = info.icon;
  const NextIcon = next?.icon;
  const levelTitle = (value: LevelInfo) => t(`level.${value.level}`) || value.title;
  const progress = next ? ((points - info.minPoints) / (next.minPoints - info.minPoints)) * 100 : 100;

  if (compact) {
    return (
      <div className="flex items-center gap-1" title={`${levelTitle(info)} · ${points} points`}>
        <Icon className={`w-3 h-3 ${info.color}`} />
        <span className={`text-[10px] font-semibold ${info.color}`}>Lv.{level}</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon className={`w-5 h-5 ${info.color}`} />
          <div>
            <p className={`text-sm font-bold ${info.color}`}>{levelTitle(info)}</p>
            <p className="text-[10px] text-muted-foreground">
              {t('level.summary', { level: String(level), points: points.toLocaleString() })}
            </p>
          </div>
        </div>
        {next && NextIcon && (
          <p className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <NextIcon className={`w-3 h-3 ${next.color}`} />
            {t('level.toNext', {
              points: (next.minPoints - points).toLocaleString(),
              title: levelTitle(next),
            })}
          </p>
        )}
      </div>
      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bg-primary transition-all duration-500"
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
    </div>
  );
};

export default CivicLevel;
