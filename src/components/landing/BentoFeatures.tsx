import { motion } from 'framer-motion';
import { Camera, MapPin, MessageSquare, Trophy, BarChart3, Shield, Lock, Zap } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const features = [
  { icon: Camera, title: 'Snap & Report', desc: 'Photograph issues with automatic geotag. Your evidence, their action.', span: 'col-span-1', pro: false },
  { icon: MapPin, title: 'Live City Map', desc: 'See every concern in your city on an interactive satellite map.', span: 'col-span-1 sm:col-span-2', pro: false },
  { icon: MessageSquare, title: 'Community Threads', desc: 'Comment, discuss, and rally your neighbors around shared concerns.', span: 'col-span-1', pro: false },
  { icon: Trophy, title: 'Civic Levels', desc: 'Earn points for every action. Level up and unlock badges.', span: 'col-span-1', pro: false },
  { icon: BarChart3, title: 'Impact Dashboard', desc: 'Track your contribution with detailed analytics and insights.', span: 'col-span-1 sm:col-span-2', pro: true },
  { icon: Shield, title: 'Municipality Direct', desc: 'Message city officials directly and get priority responses.', span: 'col-span-1', pro: true },
];

const BentoFeatures = () => {
  const { profile } = useAuth();
  const isPremium = profile?.is_premium;

  return (
    <section className="py-12 px-4">
      <div className="container mx-auto max-w-5xl">
        <div className="text-center mb-8">
          <h2 className="font-heading font-bold text-foreground">Everything You Need to Drive Change</h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto">
            From reporting to resolution — tools that actually work for your community.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {features.map((f, i) => {
            const locked = f.pro && !isPremium;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className={`${f.span} relative p-5 rounded-xl glass-card group ${locked ? 'opacity-60 grayscale' : ''}`}
              >
                {locked && (
                  <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-muted flex items-center justify-center">
                    <Lock className="w-3 h-3 text-muted-foreground" />
                  </div>
                )}
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-heading font-semibold text-foreground text-sm mb-1">{f.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
                {locked && (
                  <p className="flex items-center gap-1 text-[10px] text-[hsl(var(--accent))] font-semibold mt-2">
                    <Zap className="w-3 h-3" /> Pro Feature
                  </p>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default BentoFeatures;
