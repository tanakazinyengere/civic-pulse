import { useState, useEffect, useCallback, useRef, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lightbulb } from 'lucide-react';
import { useLocation } from 'react-router-dom';

// ─── Tips Database ───
interface Tip {
  id: string;
  route: string;
  text: string;
  targetSelector?: string;
  component?: string;
}

const tipsDatabase: Tip[] = [
  // Dashboard
  { id: 'dash-map', route: '/dashboard', text: 'Explore your city map — each pin is a community concern waiting for your voice!', targetSelector: '[data-tip="map-toggle"]' },
  { id: 'dash-report', route: '/dashboard', text: 'Tap "Report" to flag a concern and rally your neighbors behind it.', targetSelector: '[data-tip="report-btn"]' },
  { id: 'dash-vote', route: '/dashboard', text: 'Upvote concerns to push them higher on the priority list.' },
  { id: 'dash-missions', route: '/dashboard', text: 'Check out Active Missions to team up with neighbors on city-wide goals!', targetSelector: '[data-tip="missions"]' },
  { id: 'dash-level', route: '/dashboard', text: 'Every action earns points — level up from Newcomer to Civic Hero!' },
  { id: 'dash-share', route: '/dashboard', text: 'Share your impact on LinkedIn with your Civic Leadership Card.' },
  // Landing
  { id: 'land-explore', route: '/', text: 'Choose your city to see what your neighbors are talking about!' },
  { id: 'land-donate', route: '/', text: 'Support the mission — every donation fuels community change.' },
  // Pricing
  { id: 'price-pro', route: '/pricing', text: 'Go Pro for unlimited reports and priority support!' },
  // Profile
  { id: 'civic-badge', route: '/civic-level', text: 'Share your Civic Leadership Card on LinkedIn to inspire others!' },
  // Auth
  { id: 'auth-privacy', route: '/auth', text: 'We value your privacy. Your data is encrypted and never sold.' },
];

// ─── Context ───
interface GhostGuideContextType {
  tutorialMode: boolean;
  setTutorialMode: (v: boolean) => void;
}

const GhostGuideContext = createContext<GhostGuideContextType>({ tutorialMode: true, setTutorialMode: () => {} });

export const useGhostGuide = () => useContext(GhostGuideContext);

export const GhostGuideProvider = ({ children }: { children: React.ReactNode }) => {
  const [tutorialMode, setTutorialMode] = useState(() => {
    return localStorage.getItem('civicpulse_tutorial_mode') !== 'false';
  });

  const updateTutorialMode = (v: boolean) => {
    setTutorialMode(v);
    localStorage.setItem('civicpulse_tutorial_mode', v ? 'true' : 'false');
  };

  return (
    <GhostGuideContext.Provider value={{ tutorialMode, setTutorialMode: updateTutorialMode }}>
      {children}
    </GhostGuideContext.Provider>
  );
};

// ─── Auto-Pulse Component ───
const AUTO_PULSE_DURATION = 5000;

const GhostGuide = () => {
  const { tutorialMode } = useGhostGuide();
  const location = useLocation();
  const [currentTip, setCurrentTip] = useState<Tip | null>(null);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const getDismissed = (): string[] => JSON.parse(localStorage.getItem('civicpulse_dismissed_tips') || '[]');

  const showRandomTip = useCallback(() => {
    if (!tutorialMode) return;
    const dismissedIds = getDismissed();
    const routeTips = tipsDatabase.filter(t => t.route === location.pathname && !dismissedIds.includes(t.id));
    if (routeTips.length === 0) { setDismissed(true); return; }
    const tip = routeTips[Math.floor(Math.random() * routeTips.length)];
    setCurrentTip(tip);

    if (tip.targetSelector) {
      const el = document.querySelector(tip.targetSelector);
      if (el) {
        const rect = el.getBoundingClientRect();
        const bubbleWidth = Math.min(384, window.innerWidth * 0.9);
        setPosition({
          top: Math.min(rect.bottom + 12, window.innerHeight - 150),
          left: Math.max(12, Math.min(rect.left, window.innerWidth - bubbleWidth - 12)),
        });
      } else setPosition(null);
    } else setPosition(null);

    timerRef.current = setTimeout(() => {
      setCurrentTip(null);
      setPosition(null);
    }, AUTO_PULSE_DURATION);
  }, [tutorialMode, location.pathname]);

  useEffect(() => {
    setDismissed(false);
    setCurrentTip(null);
    const delay = setTimeout(showRandomTip, 3000);
    return () => { clearTimeout(delay); if (timerRef.current) clearTimeout(timerRef.current); };
  }, [location.pathname, showRandomTip]);

  const handleDismiss = () => {
    if (currentTip) {
      const d = getDismissed();
      d.push(currentTip.id);
      localStorage.setItem('civicpulse_dismissed_tips', JSON.stringify(d));
    }
    setCurrentTip(null);
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const handleDontShowAgain = () => {
    handleDismiss();
    localStorage.setItem('civicpulse_tutorial_mode', 'false');
  };

  if (!tutorialMode || dismissed) return null;

  const isNarrow = typeof window !== 'undefined' && window.innerWidth < 420;
  const style = position && !isNarrow
    ? { position: 'fixed' as const, top: position.top, left: position.left }
    : { position: 'fixed' as const, top: position ? Math.max(72, Math.min(position.top, 140)) : 80, left: '50%', transform: 'translateX(-50%)' };

  return (
    <AnimatePresence>
      {currentTip && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9, y: -20 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className="z-[2000] w-[90vw] max-w-sm"
          style={style}
        >
          <div className="liquid-glass rounded-3xl p-3.5 shadow-glass flex items-start gap-3 liquid-chrome-border">
            <div className="w-8 h-8 rounded-2xl bg-[hsl(var(--civic-gold))]/20 flex items-center justify-center shrink-0">
              <Lightbulb className="w-4 h-4 text-[hsl(var(--civic-gold))]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-card-foreground font-medium leading-relaxed">{currentTip.text}</p>
              <div className="flex items-center gap-3 mt-2">
                <button onClick={handleDontShowAgain} className="text-[9px] text-muted-foreground hover:text-foreground transition-colors">
                  Don't show again
                </button>
              </div>
            </div>
            <button onClick={handleDismiss} className="text-muted-foreground hover:text-foreground shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>
          {/* Pointer arrow */}
          {position && (
            <div className="absolute -top-2 left-8 w-4 h-4 rotate-45 liquid-glass" />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default GhostGuide;
