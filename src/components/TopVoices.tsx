import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Sparkles, Trophy, TrendingUp } from 'lucide-react';
import type { Issue } from '@/lib/mockData';
import { getLevelForPoints } from '@/components/CivicLevel';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';

interface TopVoicesProps {
  issues: Issue[];
}

interface LeaderboardEntry {
  name: string;
  avatar: string;
  city: string;
  reports: number;
  votes: number;
  points: number;
  isYou: boolean;
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'CM';

const TopVoices = ({ issues }: TopVoicesProps) => {
  const { t } = useLanguage();
  const { user, profile } = useAuth();

  const displayName =
    profile?.display_name || user?.user_metadata?.display_name || user?.email?.split('@')[0] || 'Civic Hero';
  const homeCity = profile?.city || issues.find((issue) => !issue.isDemo)?.city || issues[0]?.city || '';

  const leaderboard = useMemo<LeaderboardEntry[]>(() => {
    const realReports = issues.filter((issue) => !issue.isDemo);
    const byAuthor = new Map<string, LeaderboardEntry>();

    realReports.forEach((issue) => {
      const name = issue.author?.trim() || 'Community Member';
      const existing = byAuthor.get(name);

      if (existing) {
        existing.reports += 1;
        existing.votes += issue.upvotes;
        existing.points += 50 + issue.upvotes * 5;
        if (!existing.city && issue.city) existing.city = issue.city;
      } else {
        byAuthor.set(name, {
          name,
          avatar: issue.authorAvatar || initials(name),
          city: issue.city || homeCity || 'Your city',
          reports: 1,
          votes: issue.upvotes,
          points: 50 + issue.upvotes * 5,
          isYou: false,
        });
      }
    });

    // Always rank the signed-in advocate, even before their first report.
    const youKey = [...byAuthor.keys()].find(
      (name) => name.trim().toLowerCase() === displayName.trim().toLowerCase()
    );
    const yourEntry = youKey ? byAuthor.get(youKey) : undefined;
    const profilePoints = Number(profile?.points) || 0;

    if (yourEntry) {
      yourEntry.isYou = true;
      yourEntry.points = Math.max(yourEntry.points, profilePoints);
    } else {
      byAuthor.set(displayName, {
        name: displayName,
        avatar: initials(displayName),
        city: homeCity || 'Your city',
        reports: 0,
        votes: 0,
        points: profilePoints,
        isYou: true,
      });
    }

    return [...byAuthor.values()].sort(
      (a, b) => b.points - a.points || b.reports - a.reports || a.name.localeCompare(b.name)
    );
  }, [issues, displayName, homeCity, profile?.points]);

  if (!user) return null;

  const yourIndex = leaderboard.findIndex((entry) => entry.isYou);
  const visible = leaderboard.slice(0, 8);
  if (yourIndex >= 8) {
    visible[visible.length - 1] = leaderboard[yourIndex];
  }

  return (
    <div id="leaderboard" className="scroll-mt-24 space-y-3">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
            <Trophy className="h-4 w-4 text-[hsl(var(--civic-gold))]" /> {t('leaderboard.title')}
          </h3>
          <p className="mt-0.5 text-[10px] text-muted-foreground">{t('leaderboard.subtitle')}</p>
        </div>
        <span className="shrink-0 text-[10px] uppercase tracking-wider text-muted-foreground">
          {t('leaderboard.allTime')}
        </span>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2">
        {visible.map((voice) => {
          const level = getLevelForPoints(voice.points);
          const rank = leaderboard.findIndex((entry) => entry.name === voice.name) + 1;

          return (
            <motion.div
              key={voice.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(rank, 8) * 0.04 }}
              className={`relative min-w-[9.5rem] shrink-0 rounded-2xl border p-4 text-center transition-shadow hover:shadow-md ${
                voice.isYou ? 'border-primary/40 bg-primary/[0.04] ring-1 ring-primary/20' : 'bg-card'
              }`}
            >
              <span className="absolute left-2.5 top-2 text-[10px] font-bold text-muted-foreground">
                {t('leaderboard.rank', { rank: String(rank) })}
              </span>
              {voice.isYou && (
                <span className="absolute right-2 top-2 inline-flex items-center gap-0.5 rounded-full bg-primary/10 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-primary">
                  <Sparkles className="h-2 w-2" /> {t('leaderboard.you')}
                </span>
              )}
              <div className="relative mb-2 inline-block">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                  {voice.avatar}
                </div>
                {rank === 1 && (
                  <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[hsl(var(--civic-gold))]">
                    <Trophy className="h-3 w-3 text-white" />
                  </div>
                )}
              </div>
              <p className="truncate text-xs font-semibold text-card-foreground">{voice.name}</p>
              <p className="mt-0.5 flex items-center justify-center gap-1 text-[10px] text-muted-foreground">
                <MapPin className="h-2.5 w-2.5" />
                <span className="truncate">{voice.city}</span>
              </p>
              <p className="mt-1 text-[10px] font-bold text-[hsl(var(--civic-cyan))]">
                {t('leaderboard.points', { points: voice.points.toLocaleString() })}
              </p>
              <p className="mt-0.5 flex items-center justify-center gap-1 text-[9px] text-muted-foreground">
                <TrendingUp className="h-2.5 w-2.5" />
                {t(voice.reports === 1 ? 'leaderboard.reportSingular' : 'leaderboard.reports', {
                  count: String(voice.reports),
                })}{' '}
                · Lv.{level.level}
              </p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default TopVoices;
