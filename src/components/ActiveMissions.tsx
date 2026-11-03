import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Droplets, Lightbulb, TrafficCone, Trash2, Wrench, Target } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { useLanguage } from '@/contexts/LanguageContext';

interface Mission {
  id: string;
  title: string;
  category: string;
  icon: typeof Droplets;
  progress: number;
  neighbors: number;
  goal: string;
  color: string;
}

const missionData: Mission[] = [
  { id: 'm1', title: 'Water Safety Patrol', category: 'water', icon: Droplets, progress: 68, neighbors: 24, goal: '50 reports to trigger municipal review', color: 'hsl(var(--civic-cyan))' },
  { id: 'm2', title: 'Light Up the Streets', category: 'streetlight', icon: Lightbulb, progress: 42, neighbors: 16, goal: 'Map all broken streetlights this month', color: 'hsl(var(--accent))' },
  { id: 'm3', title: 'Pothole Warriors', category: 'pothole', icon: TrafficCone, progress: 85, neighbors: 37, goal: 'Get 100 potholes reported & fixed', color: 'hsl(var(--civic-crimson))' },
  { id: 'm4', title: 'Clean Streets Squad', category: 'waste', icon: Trash2, progress: 31, neighbors: 11, goal: 'Identify all illegal dump sites', color: 'hsl(var(--success))' },
];

const ActiveMissions = () => {
  const { t } = useLanguage();
  const [missions, setMissions] = useState(missionData);

  // Simulate live neighbor count changes
  useEffect(() => {
    const interval = setInterval(() => {
      setMissions(prev => prev.map(m => ({
        ...m,
        neighbors: m.neighbors + (Math.random() > 0.7 ? 1 : 0),
      })));
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold font-heading text-foreground flex items-center gap-2">
           <Target className="w-4 h-4 text-primary" /> Active Community Missions
        </h3>
        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Live</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {missions.map((mission, i) => (
          <motion.div
            key={mission.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="relative p-4 rounded-xl bg-card border overflow-hidden group hover:shadow-lg transition-shadow"
            style={{ boxShadow: `0 0 20px ${mission.color}15` }}
          >
            <div className="absolute inset-0 rounded-xl pointer-events-none" style={{ boxShadow: `inset 0 0 30px ${mission.color}08` }} />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <mission.icon className="w-4 h-4" style={{ color: mission.color }} />
                <span className="text-xs font-bold text-card-foreground">{mission.title}</span>
              </div>
              <p className="text-[10px] text-muted-foreground mb-3">{mission.goal}</p>
              <div className="space-y-1.5">
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: `linear-gradient(90deg, hsl(var(--accent)), hsl(var(--success)))` }}
                    initial={{ width: 0 }}
                    animate={{ width: `${mission.progress}%` }}
                    transition={{ duration: 1, delay: i * 0.15 }}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold" style={{ color: mission.color }}>{mission.progress}%</span>
                  <motion.span
                    key={mission.neighbors}
                    initial={{ scale: 1.2 }}
                    animate={{ scale: 1 }}
                    className="flex items-center gap-1 text-[10px] text-muted-foreground"
                  >
                    <Users className="w-3 h-3" />
                    {mission.neighbors} neighbors active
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
