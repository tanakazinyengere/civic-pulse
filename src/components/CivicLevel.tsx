interface CivicLevelProps {
  points: number;
  level: number;
  compact?: boolean;
}

const levelData = [
  { level: 1, title: 'Newcomer', minPoints: 0, emoji: '🌱', color: 'text-green-600' },
  { level: 2, title: 'Observer', minPoints: 50, emoji: '👀', color: 'text-blue-500' },
  { level: 3, title: 'Reporter', minPoints: 150, emoji: '📢', color: 'text-yellow-600' },
  { level: 4, title: 'Advocate', minPoints: 500, emoji: '🗣️', color: 'text-orange-500' },
  { level: 5, title: 'Champion', minPoints: 1000, emoji: '🏆', color: 'text-amber-500' },
  { level: 6, title: 'Guardian', minPoints: 2500, emoji: '🛡️', color: 'text-purple-500' },
  { level: 7, title: 'Legend', minPoints: 5000, emoji: '⭐', color: 'text-pink-500' },
  { level: 8, title: 'Civic Hero', minPoints: 10000, emoji: '🦸', color: 'text-red-500' },
];

export const getLevelInfo = (level: number) => {
  return levelData.find((l) => l.level === level) || levelData[0];
};

export const getNextLevel = (level: number) => {
  return levelData.find((l) => l.level === level + 1);
};

const CivicLevel = ({ points, level, compact = false }: CivicLevelProps) => {
  const info = getLevelInfo(level);
  const next = getNextLevel(level);
  const progress = next ? ((points - info.minPoints) / (next.minPoints - info.minPoints)) * 100 : 100;

  if (compact) {
    return (
      <div className="flex items-center gap-1">
        <span className="text-xs">{info.emoji}</span>
        <span className={`text-[10px] font-semibold ${info.color}`}>Lv.{level}</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg">{info.emoji}</span>
          <div>
            <p className={`text-sm font-bold ${info.color}`}>{info.title}</p>
            <p className="text-[10px] text-muted-foreground">Level {level} · {points} points</p>
          </div>
        </div>
        {next && (
          <p className="text-[10px] text-muted-foreground">
            {next.minPoints - points} pts to {next.emoji} {next.title}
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
