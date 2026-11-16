import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, Star, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';
import BrandMark from '@/components/BrandMark';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { createCheckout } from '@/lib/lemonSqueezy';
import Footer from '@/components/Footer';

interface Sponsor {
  id: string;
  display_name: string;
  avatar_url: string | null;
  logo_url: string | null;
  personal_note: string | null;
}

const Sponsors = () => {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { sponsors: rows } = await api.sponsors.list('live');
        setSponsors((rows || []) as Sponsor[]);
      } catch (error) {
        console.warn('Could not load sponsors:', error);
      }
      setLoading(false);
    };
    void fetch();
  }, []);

  const handleDonate = async () => {
    if (!user) { navigate('/auth?mode=login'); return; }
    try {
      const url = await createCheckout('donation');
      window.open(url, '_blank');
    } catch { toast.error('Failed to open checkout'); }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="civic-gradient border-b border-primary/20">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-primary-foreground/70 hover:text-primary-foreground min-h-[44px]"><ArrowLeft className="w-5 h-5" /></button>
          <BrandMark className="h-5 w-5 text-[hsl(var(--civic-cyan))]" />
          <h1 className="text-lg font-bold text-primary-foreground font-heading">Sponsors & Supporters</h1>
        </div>
      </header>

      <div className="flex-1 container mx-auto px-4 py-8 max-w-4xl space-y-8">
        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="liquid-glass rounded-3xl p-6 sm:p-8 text-center space-y-3 liquid-chrome-border">
          <Star className="w-10 h-10 text-[hsl(var(--civic-gold))] mx-auto" />
          <h2 className="text-xl font-heading font-bold text-foreground">Our Visionaries</h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Our progress is fueled by visionaries. We appreciate those who storm through with us.
          </p>
          <Button onClick={handleDonate} className="btn-civic-crimson gap-2 rounded-2xl interactive-btn mt-2">
            <Heart className="w-4 h-4" /> Join the Sponsors
          </Button>
        </motion.div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1,2,3].map(i => (
              <div key={i} className="liquid-glass rounded-3xl p-6 animate-pulse space-y-3">
                <div className="w-16 h-16 rounded-full bg-muted mx-auto" />
                <div className="h-4 bg-muted rounded w-24 mx-auto" />
                <div className="h-3 bg-muted rounded w-full" />
              </div>
            ))}
          </div>
        ) : sponsors.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <Heart className="w-12 h-12 text-muted-foreground/30 mx-auto" />
            <p className="text-muted-foreground">No sponsors yet. Be the first visionary!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sponsors.map((s, i) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20, delay: i * 0.08 }}
                className="liquid-glass rounded-3xl p-6 text-center space-y-3 liquid-chrome-border hover:shadow-glass transition-shadow"
              >
                <div className="w-16 h-16 rounded-full mx-auto overflow-hidden liquid-glass border-2 border-[hsl(var(--civic-gold))]/30">
                  {(s.logo_url || s.avatar_url) ? (
                    <img src={s.logo_url || s.avatar_url || ''} alt={s.display_name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xl font-bold text-primary">
                      {s.display_name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <p className="font-heading font-bold text-sm text-foreground">{s.display_name}</p>
                {s.personal_note && (
                  <p className="text-xs text-muted-foreground italic">"{s.personal_note}"</p>
                )}
              </motion.div>
            ))}
          </div>
        )}

        {/* Bottom CTA */}
        <div className="text-center pb-8">
          <Button onClick={handleDonate} variant="outline" className="gap-2 rounded-2xl interactive-btn">
            <Heart className="w-4 h-4 text-[hsl(var(--civic-crimson))]" /> Support the Mission
          </Button>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Sponsors;
