import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lightbulb } from 'lucide-react';

interface TipConfig {
  id: string;
  text: string;
  targetSelector?: string; // CSS selector to position near
}

const tips: TipConfig[] = [
  { id: 'tip-map', text: ' Explore your city map — each pin is a community concern waiting for your voice!', targetSelector: '[data-tip="map-toggle"]' },
  { id: 'tip-report', text: ' Tap "Report" to flag a concern and rally your neighbors behind it.', targetSelector: '[data-tip="report-btn"]' },
  { id: 'tip-vote', text: ' Upvote concerns to push them higher on the priority list.' },
  { id: 'tip-missions', text: ' Check out Active Missions to team up with neighbors on city-wide goals!', targetSelector: '[data-tip="missions"]' },
  { id: 'tip-level', text: ' Every action earns points — level up from Newcomer to Civic Hero!' },
  { id: 'tip-share', text: ' Share your impact on LinkedIn with your Civic Leadership Card.' },
];

const INACTIVITY_TIMEOUT = 60000; // 1 minute of inactivity

const OnboardingTips = () => {
  const [currentTip, setCurrentTip] = useState<number | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [learnerMode, setLearnerMode] = useState(true);
  const [tipPosition, setTipPosition] = useState<{ top?: number; left?: number; right?: number } | null>(null);
  const inactivityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tipCycleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('civicpulse_learner_mode');
    if (stored === 'false') {
      setLearnerMode(false);
      setDismissed(true);
      return;
    }
    const seenTips = JSON.parse(localStorage.getItem('civicpulse_seen_tips') || '[]');
    if (seenTips.length >= tips.length) {
      setDismissed(true);
      return;
    }
    // Show first unseen tip after a short delay
    const timeout = setTimeout(() => {
      const nextIdx = tips.findIndex(t => !seenTips.includes(t.id));
      if (nextIdx >= 0) showTip(nextIdx);
    }, 3000);
    return () => clearTimeout(timeout);
  }, []);

  // Inactivity detection: cycle tips when user is idle
  useEffect(() => {
    if (dismissed || !learnerMode) return;

    const resetInactivity = () => {
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
      inactivityTimer.current = setTimeout(() => {
        // User inactive — cycle to next unseen tip
        const seenTips = JSON.parse(localStorage.getItem('civicpulse_seen_tips') || '[]');
        const nextIdx = tips.findIndex(t => !seenTips.includes(t.id));
        if (nextIdx >= 0 && nextIdx !== currentTip) {
          showTip(nextIdx);
        }
      }, INACTIVITY_TIMEOUT);
    };

    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    events.forEach(e => window.addEventListener(e, resetInactivity, { passive: true }));
    resetInactivity();

    return () => {
      events.forEach(e => window.removeEventListener(e, resetInactivity));
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    };
  }, [dismissed, learnerMode, currentTip]);

  const showTip = useCallback((idx: number) => {
    const tip = tips[idx];
    setCurrentTip(idx);

    // Try to position near the target element
    if (tip.targetSelector) {
      const el = document.querySelector(tip.targetSelector);
      if (el) {
        const rect = el.getBoundingClientRect();
        setTipPosition({
          top: Math.min(rect.bottom + 8, window.innerHeight - 120),
          left: Math.max(8, Math.min(rect.left, window.innerWidth - 350)),
        });
        return;
      }
    }
    setTipPosition(null); // Default centered position
  }, []);

  const dismissTip = useCallback(() => {
    if (currentTip === null) return;
    const seenTips = JSON.parse(localStorage.getItem('civicpulse_seen_tips') || '[]');
    seenTips.push(tips[currentTip].id);
    localStorage.setItem('civicpulse_seen_tips', JSON.stringify(seenTips));
    setCurrentTip(null);
    setTipPosition(null);

    // Schedule next tip after delay
    if (tipCycleTimer.current) clearTimeout(tipCycleTimer.current);
    tipCycleTimer.current = setTimeout(() => {
      const nextIdx = tips.findIndex(t => !seenTips.includes(t.id));
      if (nextIdx >= 0) showTip(nextIdx);
      else setDismissed(true);
    }, 20000);
  }, [currentTip, showTip]);

  const disableAll = () => {
    localStorage.setItem('civicpulse_learner_mode', 'false');
    setCurrentTip(null);
    setDismissed(true);
    if (tipCycleTimer.current) clearTimeout(tipCycleTimer.current);
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
  };

  if (dismissed || !learnerMode) return null;

  const positionStyle = tipPosition
    ? { position: 'fixed' as const, top: tipPosition.top, left: tipPosition.left, transform: 'none' }
    : { position: 'fixed' as const, top: 72, left: '50%', transform: 'translateX(-50%)' };

  return (
    <AnimatePresence>
      {currentTip !== null && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          className="z-[1500] w-[90vw] max-w-sm"
          style={positionStyle}
        >
          <div className="bg-card border-2 border-primary/30 rounded-xl p-3 shadow-2xl flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-[hsl(var(--civic-gold))] shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-xs text-card-foreground font-medium leading-relaxed">{tips[currentTip].text}</p>
              <div className="flex items-center gap-3 mt-1.5">
                <span className="text-[9px] text-muted-foreground">{currentTip + 1}/{tips.length}</span>
                <button onClick={disableAll} className="text-[9px] text-muted-foreground hover:text-foreground">
                  Turn off tips
                </button>
              </div>
            </div>
            <button onClick={dismissTip} className="text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default OnboardingTips;
