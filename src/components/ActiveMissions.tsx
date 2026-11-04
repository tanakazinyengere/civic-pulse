import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Droplets, Lightbulb, TrafficCone, Trash2, Target } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface Mission {
  id: string;
  titleKey: string;
  category: string;
  icon: typeof Droplets;
  progress: number;
  neighbors: number;
  goalKey: string;
  color: string;
}

const missionData: Mission[] = [
  {
    id: 'm1',
    titleKey: 'missions.m1.title',
    category: 'water',
    icon: Droplets,
    progress: 68,
    neighbors: 24,
    goalKey: 'missions.m1.goal',
    color: 'hsl(var(--civic-cyan))',
  },
  {
    id: 'm2',
    titleKey: 'missions.m2.title',
    category: 'streetlight',
    icon: Lightbulb,
    progress: 42,
    neighbors: 16,
    goalKey: 'missions.m2.goal',
    color: 'hsl(var(--accent))',
  },
  {
    id: 'm3',
    titleKey: 'missions.m3.title',
    category: 'pothole',
    icon: TrafficCone,
    progress: 85,
    neighbors: 37,
    goalKey: 'missions.m3.goal',
    color: 'hsl(var(--civic-crimson))',
  },
  {
    id: 'm4',
    titleKey: 'missions.m4.title',
    category: 'waste',
    icon: Trash2,
    progress: 31,
    neighbors: 11,
    goalKey: 'missions.m4.goal',
    color: 'hsl(var(--success))',
  },
];

const ActiveMissions = () => {
  const { t } = useLanguage();
  const [missions, setMissions] = useState(missionData);

  // Simulate live neighbour counts so the missions feel alive.
  useEffect(() => {
    const interval = setInterval(() => {
      setMissions((prev) =>
        prev.map((mission) => ({
          ...mission,
          neighbors: mission.neighbors + (Math.random() > 0.7 ? 1 : 0),
        }))
      );
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="flex min-w-0 items-center gap-2 font-heading text-sm font-bold text-foreground">
          <Target className="h-4 w-4 shrink-0 text-primary" />
          <span className="truncate">{t('missions.title')}</span>
        </h3>
        <span className="shrink-0 text-[10px] uppercase tracking-wider text-muted-foreground">
          {t('missions.live')}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {missions.map((mission, index) => (
          <motion.div
            key={mission.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="group relative overflow-hidden rounded-xl border bg-card p-4 transition-shadow hover:shadow-lg"
            style={{ boxShadow: `0 0 20px ${mission.color}15` }}
          >
            <div className="relative z-10">
              <div className="mb-2 flex items-center gap-2">
                <mission.icon className="h-4 w-4 shrink-0" style={{ color: mission.color }} />
                <span className="truncate text-xs font-bold text-card-foreground">
                  {t(mission.titleKey)}
                </span>
              </div>
              <p className="mb-3 text-[10px] leading-snug text-muted-foreground">
                {t(mission.goalKey)}
              </p>
              <div className="space-y-1.5">
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: 'linear-gradient(90deg, hsl(var(--accent)), hsl(var(--success)))' }}
                    initial={{ width: 0 }}
                    animate={{ width: `${mission.progress}%` }}
                    transition={{ duration: 1, delay: index * 0.15 }}
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold" style={{ color: mission.color }}>
                    {mission.progress}%
                  </span>
                  <motion.span
                    key={mission.neighbors}
                    initial={{ scale: 1.2 }}
                    animate={{ scale: 1 }}
                    className="flex items-center gap-1 text-[10px] text-muted-foreground"
                  >
                    <Users className="h-3 w-3" />
                    {t('missions.neighbors', { count: String(mission.neighbors) })}
                  </motion.span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default ActiveMissions;
