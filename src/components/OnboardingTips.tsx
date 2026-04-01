import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lightbulb } from 'lucide-react';

const tips = [
  { id: 'tip-map', text: '📍 Explore your city map — each pin is a community concern waiting for your voice!' },
  { id: 'tip-speak', text: '📢 Tap "Speak Up" to raise a concern and rally your neighbors behind it.' },
  { id: 'tip-vote', text: '🗳️ Upvote concerns to push them higher on the priority list.' },
  { id: 'tip-missions', text: '🎯 Join Active Missions to team up with neighbors on city-wide goals!' },
  { id: 'tip-level', text: '🏆 Every action earns points — level up from Newcomer to Civic Hero!' },
  { id: 'tip-share', text: '🔗 Share your impact on LinkedIn with your Civic Leadership Card.' },
];

const OnboardingTips = () => {
  const [currentTip, setCurrentTip] = useState<number | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [learnerMode, setLearnerMode] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('civica_learner_mode');
    if (stored === 'false') {
      setLearnerMode(false);
      setDismissed(true);
      return;
    }
    const seenTips = JSON.parse(localStorage.getItem('civica_seen_tips') || '[]');
    if (seenTips.length >= tips.length) {
      setDismissed(true);
      return;
    }
    // Show first unseen tip after a delay
    const timeout = setTimeout(() => {
      const nextIdx = tips.findIndex(t => !seenTips.includes(t.id));
      if (nextIdx >= 0) setCurrentTip(nextIdx);
    }, 3000);
    return () => clearTimeout(timeout);
  }, []);

  const dismissTip = useCallback(() => {
    if (currentTip === null) return;
    const seenTips = JSON.parse(localStorage.getItem('civica_seen_tips') || '[]');
    seenTips.push(tips[currentTip].id);
    localStorage.setItem('civica_seen_tips', JSON.stringify(seenTips));
    setCurrentTip(null);

    // Schedule next tip
    setTimeout(() => {
      const nextIdx = tips.findIndex(t => !seenTips.includes(t.id));
      if (nextIdx >= 0) setCurrentTip(nextIdx);
      else setDismissed(true);
    }, 15000);
  }, [currentTip]);

  const disableAll = () => {
    localStorage.setItem('civica_learner_mode', 'false');
    setCurrentTip(null);
    setDismissed(true);
  };

  if (dismissed || !learnerMode) return null;

  return (
    <AnimatePresence>
      {currentTip !== null && (
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -30 }}
          className="fixed top-16 left-1/2 -translate-x-1/2 z-[1500] w-[90vw] max-w-md"
        >
          <div className="bg-card border-2 border-primary/30 rounded-xl p-4 shadow-2xl flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-[hsl(var(--accent))] shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-card-foreground font-medium">{tips[currentTip].text}</p>
              <button onClick={disableAll} className="text-[10px] text-muted-foreground hover:text-foreground mt-1">
                Turn off tips
              </button>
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
