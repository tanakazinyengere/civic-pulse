import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useAuth } from '@/contexts/AuthContext';

const ConfettiWelcome = () => {
  const { user, profile } = useAuth();
  const hasFired = useRef(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const prevUser = useRef<string | null>(null);

  useEffect(() => {
    if (!user || hasFired.current) return;

    // Only celebrate an actual sign-in on this tab, not every reload of a
    // restored preview session.
    const justLoggedIn = sessionStorage.getItem('civicpulse_just_logged_in') === 'true';
    prevUser.current = user.id;
    hasFired.current = true;
    if (!justLoggedIn) return;
    sessionStorage.removeItem('civicpulse_just_logged_in');

    const lastLogin = localStorage.getItem('civicpulse_last_login');
    const isReturning = !!lastLogin;
    localStorage.setItem('civicpulse_last_login', new Date().toISOString());
    localStorage.setItem('civicpulse_returning', isReturning ? 'true' : 'false');

    setShowWelcome(true);

    // Fire confetti
    const colors = ['#FF8C00', '#00F2FF', '#FFD700', '#22c55e', '#FF2D55'];
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.3 },
      colors,
    });

    setTimeout(() => setShowWelcome(false), 4000);
  }, [user]);

  const displayName = profile?.display_name || user?.email?.split('@')[0] || 'Hero';

  return (
    <AnimatePresence>
      {showWelcome && (
        <motion.div
          initial={{ opacity: 0, y: -40, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -40, scale: 0.9 }}
          className="fixed top-20 left-1/2 -translate-x-1/2 z-[2000]"
        >
          <div className="bg-card border-2 border-[hsl(var(--accent))]/40 rounded-2xl px-6 py-4 shadow-2xl text-center" data-returning={localStorage.getItem('civicpulse_last_login') ? 'true' : 'false'}>
            <p className="text-lg font-bold font-heading text-card-foreground">
              {localStorage.getItem('civicpulse_returning') === 'true' ? `Welcome back, ${displayName}! ` : `Welcome, ${displayName}! `}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {localStorage.getItem('civicpulse_returning') === 'true' ? 'Ready to make an impact today?' : 'Your community journey starts now!'}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ConfettiWelcome;
