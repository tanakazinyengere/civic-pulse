import { useState } from 'react';
import { Heart, X, CreditCard, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { createCheckout } from '@/lib/lemonSqueezy';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface DonateModalProps {
  open: boolean;
  onClose: () => void;
}

const DonateModal = ({ open, onClose }: DonateModalProps) => {
  const [loading, setLoading] = useState(false);
  const { t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleDonate = async () => {
    if (!user) {
      toast.info('Please sign in to donate');
      navigate('/auth?mode=login&returnTo=/dashboard');
      onClose();
      return;
    }

    setLoading(true);
    try {
      const url = await createCheckout('donation');
      window.open(url, '_blank');
      onClose();
    } catch (err: any) {
      console.error('Checkout error:', err);
      toast.error(err.message || 'Could not start checkout');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-foreground/50 backdrop-blur-sm px-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-card rounded-xl border shadow-xl overflow-hidden"
          >
            <div className="civic-gradient px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-[hsl(var(--civic-crimson))]" />
                <h3 className="text-lg font-bold text-primary-foreground font-heading">{t('donate')}</h3>
              </div>
              <button onClick={onClose} className="text-primary-foreground/60 hover:text-primary-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-sm text-muted-foreground">
                Every contribution keeps {t('app.name')} free and growing. You're helping communities across Africa speak up and get things fixed. 💚
              </p>

              <div className="space-y-2">
                <p className="text-xs font-medium text-foreground">Accepted payment methods</p>
                <div className="flex flex-wrap gap-2">
                  {['Visa', 'Mastercard', 'Google Pay', 'Apple Pay'].map((m) => (
                    <span key={m} className="text-[10px] px-2 py-1 rounded-full bg-muted text-muted-foreground font-medium">
                      {m}
                    </span>
                  ))}
                </div>
              </div>

              <Button
                onClick={handleDonate}
                disabled={loading}
                size="lg"
                className="w-full gap-2 btn-civic-crimson rounded-xl min-h-[44px]"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
                {loading ? 'Opening checkout…' : 'Support the Mission'}
              </Button>

              <p className="text-[10px] text-center text-muted-foreground">
                Secure payment powered by Lemon Squeezy. Created by Tanaka Zinyengere.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DonateModal;
