import { useState, useEffect, useCallback, useRef, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lightbulb } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';

// ─── Tips Database ───
interface Tip {
  id: string;
  route: string;
  targetSelector?: string;
  component?: string;
}

const tipsDatabase: Tip[] = [
  // Dashboard
  { id: 'dash-map', route: '/dashboard', targetSelector: '[data-tip="map-toggle"]' },
  { id: 'dash-report', route: '/dashboard', targetSelector: '[data-tip="report-btn"]' },
  { id: 'dash-vote', route: '/dashboard' },
  { id: 'dash-missions', route: '/dashboard', targetSelector: '[data-tip="missions"]' },
  { id: 'dash-level', route: '/dashboard' },
  { id: 'dash-share', route: '/dashboard' },
  // Landing
  { id: 'land-explore', route: '/' },
  { id: 'land-donate', route: '/' },
  // Pricing
  { id: 'price-pro', route: '/pricing' },
  // Profile
  { id: 'civic-badge', route: '/civic-level' },
  // Auth
  { id: 'auth-privacy', route: '/auth' },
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
  const { t } = useLanguage();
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
        const bubbleWidth = Math.min(384, window.innerWidth - 24);
        const bubbleHeight = 150;
        setPosition({
          top: Math.max(12, Math.min(rect.bottom + 12, window.innerHeight - bubbleHeight - 16)),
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

  const isNarrow = typeof window !== 'undefined' && window.innerWidth < 640;
  const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 384;
  const bubbleWidth = Math.min(384, viewportWidth - 24);
  const centeredLeft = Math.max(12, (viewportWidth - bubbleWidth) / 2);
  const style = position && !isNarrow
    ? { position: 'fixed' as const, top: position.top, left: position.left }
    : { position: 'fixed' as const, top: position ? Math.max(72, Math.min(position.top, 120)) : 80, left: centeredLeft };

  return (
    <AnimatePresence>
      {currentTip && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9, y: -20 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className="z-[2000] w-[calc(100vw-24px)] max-w-sm"
          style={style}
        >
          <div className="liquid-glass flex max-h-[60vh] items-start gap-3 overflow-y-auto rounded-3xl p-3.5 shadow-glass liquid-chrome-border">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl bg-[hsl(var(--civic-gold))]/20">
              <Lightbulb className="h-4 w-4 text-[hsl(var(--civic-gold))]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium leading-relaxed text-card-foreground">
                {t(`tip.${currentTip.id}`)}
              </p>
              <div className="mt-2 flex items-center gap-3">
                <button onClick={handleDontShowAgain} className="text-[9px] text-muted-foreground transition-colors hover:text-foreground">
                  {t('tip.dontShow')}
                </button>
              </div>
            </div>
            <button onClick={handleDismiss} className="shrink-0 text-muted-foreground hover:text-foreground" aria-label={t('tip.dismiss')}>
              <X className="h-4 w-4" />
            </button>
          </div>
          {/* Pointer arrow */}
          {position && !isNarrow && (
            <div className="absolute -top-2 left-8 h-4 w-4 rotate-45 liquid-glass" />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default GhostGuide;
