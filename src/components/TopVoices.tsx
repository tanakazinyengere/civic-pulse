import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Trophy, TrendingUp, Users } from 'lucide-react';
import type { Issue } from '@/lib/mockData';
import { getLevelForPoints } from '@/components/CivicLevel';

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
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'CM';

const TopVoices = ({ issues }: TopVoicesProps) => {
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
          city: issue.city || 'Your city',
          reports: 1,
          votes: issue.upvotes,
          points: 50 + issue.upvotes * 5,
        });
      }
    });

    return [...byAuthor.values()].sort(
      (a, b) => b.points - a.points || b.reports - a.reports || a.name.localeCompare(b.name)
    );
  }, [issues]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold font-heading text-foreground flex items-center gap-2">
          <Trophy className="w-4 h-4 text-[hsl(var(--civic-gold))]" /> Community Leaderboard
        </h3>
        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">All time</span>
      </div>

      {leaderboard.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-card/60 p-5 text-center">
          <Users className="w-6 h-6 mx-auto text-muted-foreground mb-2" />
          <p className="text-sm font-medium text-card-foreground">No reporters ranked yet</p>
          <p className="text-xs text-muted-foreground mt-1">
            Submit the first report in your city and claim the top spot.
          </p>
        </div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {leaderboard.slice(0, 8).map((voice, index) => {
            const level = getLevelForPoints(voice.points);

            return (
              <motion.div
                key={voice.name}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
                className="relative min-w-[150px] bg-card border rounded-xl p-4 text-center shrink-0 hover:shadow-md transition-shadow"
              >
                <span className="absolute top-2 left-2 text-[10px] font-bold text-muted-foreground">
                  #{index + 1}
                </span>
                <div className="relative inline-block mb-2">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                    {voice.avatar}
                  </div>
                  {index === 0 && (
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[hsl(var(--civic-gold))] flex items-center justify-center">
                      <Trophy className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
                <p className="text-xs font-semibold text-card-foreground truncate">{voice.name}</p>
                <p className="text-[10px] text-muted-foreground flex items-center justify-center gap-1 mt-0.5">
                  <MapPin className="w-2.5 h-2.5" />
                  {voice.city}
                </p>
                <p className="text-[10px] font-bold text-[hsl(var(--civic-cyan))] mt-1">
                  {voice.points.toLocaleString()} pts
                </p>
                <p className="text-[9px] text-muted-foreground flex items-center justify-center gap-1 mt-0.5">
                  <TrendingUp className="w-2.5 h-2.5" />
                  {voice.reports} report{voice.reports === 1 ? '' : 's'} · Lv.{level.level}
                </p>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TopVoices;
