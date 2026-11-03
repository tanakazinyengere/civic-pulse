import { motion } from 'framer-motion';
import { Star, Users, MapPin, TrendingUp } from 'lucide-react';

const stats = [
  { icon: Users, label: 'Active Citizens', value: '2,400+', color: 'text-[hsl(var(--civic-cyan))]' },
  { icon: MapPin, label: 'Cities Covered', value: '85+', color: 'text-[hsl(var(--accent))]' },
  { icon: TrendingUp, label: 'Issues Resolved', value: '1,200+', color: 'text-[hsl(var(--success))]' },
  { icon: Star, label: 'Community Rating', value: '4.8/5', color: 'text-[hsl(var(--civic-gold))]' },
];

const testimonials = [
  { name: 'Chipo M.', city: 'Harare', text: 'Finally a platform that actually connects us to the people who can fix things.' },
  { name: 'Kwame O.', city: 'Accra', text: 'Reported a burst pipe — it was fixed in 3 days. This app is powerful.' },
  { name: 'Amina K.', city: 'Nairobi', text: 'Our community group uses Civic Pulse daily. We feel heard for the first time.' },
  { name: 'Thabo N.', city: 'Johannesburg', text: 'The civic level system makes reporting fun. I\'m already level 5!' },
  { name: 'Fatima B.', city: 'Lagos', text: 'Municipality actually responded to my report within 48 hours. Game changer.' },
];

const SocialProof = () => (
  <section className="py-12 px-4 bg-muted/30">
    <div className="container mx-auto max-w-5xl">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="text-center p-4 rounded-xl glass-card"
          >
            <s.icon className={`w-6 h-6 mx-auto mb-2 ${s.color}`} />
            <p className="text-xl font-bold text-foreground font-heading">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Testimonial marquee */}
      <div className="overflow-hidden relative">
        <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-muted/30 to-transparent z-10" />
        <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-muted/30 to-transparent z-10" />
        <motion.div
          className="flex gap-4"
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
        >
          {[...testimonials, ...testimonials].map((t, i) => (
            <div key={i} className="min-w-[280px] p-4 rounded-xl glass-card shrink-0">
              <p className="text-sm text-foreground italic mb-3">"{t.text}"</p>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                  {t.name.slice(0, 2)}
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground">{t.name}</p>
                  <p className="text-[10px] text-muted-foreground">{t.city}</p>
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  </section>
);

export default SocialProof;
