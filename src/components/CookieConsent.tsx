import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cookie, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

const CookieConsent = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('civicpulse-cookies');
    if (!consent) {
      const timer = setTimeout(() => setShow(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('civicpulse-cookies', 'accepted');
    setShow(false);
  };

  const handleDecline = () => {
    localStorage.setItem('civicpulse-cookies', 'declined');
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:max-w-sm z-[9999] bg-card border rounded-xl shadow-lg p-4 space-y-3"
        >
          <div className="flex items-start gap-3">
            <Cookie className="w-5 h-5 text-accent shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-card-foreground">We use cookies 🍪</p>
              <p className="text-xs text-muted-foreground mt-1">
                We use cookies to enhance your experience, remember your preferences, and improve CivicaPulse.
              </p>
            </div>
            <button onClick={handleDecline} className="text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleAccept} size="sm" className="flex-1 text-xs">
              Accept All
            </Button>
            <Button onClick={handleDecline} size="sm" variant="outline" className="flex-1 text-xs">
              Decline
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieConsent;
