import { useState } from 'react';
import { Heart, X, CreditCard, Smartphone } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

interface DonateModalProps {
  open: boolean;
  onClose: () => void;
}

const amounts = [5, 10, 25, 50, 100];

const DonateModal = ({ open, onClose }: DonateModalProps) => {
  const [amount, setAmount] = useState(10);
  const [customAmount, setCustomAmount] = useState('');

  const handleDonate = () => {
    const donationAmount = customAmount ? parseFloat(customAmount) : amount;
    if (!donationAmount || donationAmount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    // TODO: Integrate with Stripe when enabled
    toast.info('Payment processing will be available soon! Thank you for your support. 💚');
    onClose();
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
            {/* Header */}
            <div className="civic-gradient px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-primary-foreground" />
                <h3 className="text-lg font-bold text-primary-foreground font-heading">Support CivicPulse</h3>
              </div>
              <button onClick={onClose} className="text-primary-foreground/60 hover:text-primary-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-sm text-muted-foreground">
                Help us keep CivicPulse free and growing. Every contribution goes towards maintaining and improving the platform for communities across Africa.
              </p>

              {/* Amount selection */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Select amount (USD)</label>
                <div className="grid grid-cols-5 gap-2">
                  {amounts.map((a) => (
                    <button
                      key={a}
                      onClick={() => { setAmount(a); setCustomAmount(''); }}
                      className={`py-2 rounded-lg text-sm font-semibold transition-all ${
                        amount === a && !customAmount
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground hover:bg-primary/10'
                      }`}
                    >
                      ${a}
                    </button>
                  ))}
                </div>
                <Input
                  type="number"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder="Custom amount"
                  className="mt-2"
                />
              </div>

              {/* Payment methods info */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-foreground">Payment methods</p>
                <div className="flex flex-wrap gap-2">
                  {['Visa', 'Mastercard', 'Stripe', 'Google Pay', 'Apple Pay'].map((m) => (
                    <span key={m} className="text-[10px] px-2 py-1 rounded-full bg-muted text-muted-foreground font-medium">
                      {m}
                    </span>
                  ))}
                </div>
              </div>

              <Button onClick={handleDonate} size="lg" className="w-full gap-2">
                <CreditCard className="w-4 h-4" />
                Donate ${customAmount || amount}
              </Button>

              <p className="text-[10px] text-center text-muted-foreground">
                Secure payment powered by Stripe. Created by Tanaka Zinyengere.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DonateModal;
