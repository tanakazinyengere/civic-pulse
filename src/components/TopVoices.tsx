import { motion } from 'framer-motion';
import { Linkedin, Trophy } from 'lucide-react';

const mockVoices = [
  { name: 'Amara K.', level: 'Champion', points: 1240, city: 'Nairobi', linkedIn: true, avatar: 'AK', headline: 'Urban Planner' },
  { name: 'Tafara M.', level: 'Guardian', points: 2680, city: 'Harare', linkedIn: true, avatar: 'TM', headline: 'Civil Engineer' },
  { name: 'Nala O.', level: 'Advocate', points: 780, city: 'Lagos', linkedIn: false, avatar: 'NO', headline: '' },
  { name: 'Kwame A.', level: 'Champion', points: 1150, city: 'Accra', linkedIn: true, avatar: 'KA', headline: 'Community Organizer' },
  { name: 'Zanele D.', level: 'Reporter', points: 420, city: 'Johannesburg', linkedIn: false, avatar: 'ZD', headline: '' },
];

const TopVoices = () => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold font-heading text-foreground flex items-center gap-2">
          <Trophy className="w-4 h-4 text-[hsl(var(--civic-gold))]" /> Top Local Voices
        </h3>
        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">This Month</span>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-2">
        {mockVoices.map((v, i) => (
          <motion.div
            key={v.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="relative min-w-[140px] bg-card border rounded-xl p-4 text-center shrink-0 hover:shadow-md transition-shadow"
          >
            <div className="relative inline-block mb-2">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                {v.avatar}
              </div>
              {v.linkedIn && (
                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#0077B5] flex items-center justify-center">
                  <Linkedin className="w-3 h-3 text-white" />
                </div>
              )}
            </div>
            <p className="text-xs font-semibold text-card-foreground truncate">{v.name}</p>
            <p className="text-[10px] text-muted-foreground">{v.level} • {v.city}</p>
            {v.linkedIn && v.headline && (
              <p className="text-[9px] text-[#0077B5] mt-1 truncate">{v.headline}</p>
            )}
            <p className="text-[10px] font-bold text-[hsl(var(--civic-cyan))] mt-1">{v.points.toLocaleString()} pts</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default TopVoices;
