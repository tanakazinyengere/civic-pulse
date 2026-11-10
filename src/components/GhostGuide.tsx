import { useCallback, useEffect, useLayoutEffect, useRef, useState, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lightbulb } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';

// ─── Tips Database ───
interface Tip {
  id: string;
  route: string;
  targetSelector: string;
}

const tipsDatabase: Tip[] = [
  { id: 'dash-map', route: '/dashboard', targetSelector: '[data-tip="filter-bar"]' },
  { id: 'dash-report', route: '/dashboard', targetSelector: '[data-tip="report-btn"]' },
  { id: 'dash-sheet', route: '/dashboard', targetSelector: '[data-tip="map-toggle"]' },
  { id: 'profile-location', route: '/profile', targetSelector: '[data-tip="location"]' },
  { id: 'profile-reports', route: '/profile', targetSelector: '[data-tip="your-reports"]' },
  { id: 'civic-badge', route: '/civic-level', targetSelector: '[data-tip="level-roadmap"]' },
  { id: 'civic-share', route: '/civic-level', targetSelector: '[data-tip="share-card"]' },
];

// Only the signed-in app gets tips. The marketing site stays quiet.
const ALLOWED_ROUTES = new Set(['/dashboard', '/profile', '/civic-level']);

const READ_KEY = 'civicpulse_dismissed_tips';

// ─── Context ───
interface GhostGuideContextType {
  tutorialMode: boolean;
  setTutorialMode: (v: boolean) => void;
}

const GhostGuideContext = createContext<GhostGuideContextType>({ tutorialMode: true, setTutorialMode: () => {} });

export const useGhostGuide = () => useContext(GhostGuideContext);

export const GhostGuideProvider = ({ children }: { children: React.ReactNode }) => {
  const [tutorialMode, setTutorialMode] = useState(() => {
    if (typeof window === 'undefined') return true;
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

const readSeen = (): string[] => {
  try {
    const raw = localStorage.getItem(READ_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

interface BubblePosition {
  top: number;
  left: number;
  width: number;
  placement: 'above' | 'below';
  arrowLeft: number;
}

const AUTO_HIDE_MS = 9000;
const BUBBLE_HEIGHT = 142;

const GhostGuide = () => {
  const { tutorialMode } = useGhostGuide();
  const { user } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const [currentTip, setCurrentTip] = useState<Tip | null>(null);
  const [position, setPosition] = useState<BubblePosition | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tipRef = useRef<Tip | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);

  const clearTimers = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (retryRef.current) clearTimeout(retryRef.current);
    timerRef.current = null;
    retryRef.current = null;
  };

  const placeBubble = useCallback((tip: Tip) => {
    const element = document.querySelector(tip.targetSelector);
    if (!element) return false;

    const rect = element.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    if (rect.width === 0 && rect.height === 0) return false;

    const width = Math.min(340, viewportWidth - 24);
    const gap = 14;
    const spaceAbove = rect.top;
    const placement: 'above' | 'below' = spaceAbove > BUBBLE_HEIGHT + gap ? 'above' : 'below';

    const top =
      placement === 'above'
        ? Math.max(10, rect.top - BUBBLE_HEIGHT - gap)
        : Math.min(viewportHeight - BUBBLE_HEIGHT - 10, rect.bottom + gap);

    const left = Math.max(
      12,
      Math.min(rect.left + rect.width / 2 - width / 2, viewportWidth - width - 12)
    );
    const arrowLeft = Math.max(
      18,
      Math.min(rect.left + rect.width / 2 - left - 8, width - 34)
    );

    setPosition({ top, left, width, placement, arrowLeft });
    return true;
  }, []);

  const showTip = useCallback(() => {
    if (!tutorialMode || !user || !ALLOWED_ROUTES.has(location.pathname)) return;

    const seen = readSeen();
    const tip = tipsDatabase.find((item) => item.route === location.pathname && !seen.includes(item.id));
    if (!tip) return;

    tipRef.current = tip;
    setCurrentTip(tip);

    let attempts = 0;
    const attempt = () => {
      const placed = placeBubble(tip);
      if (placed) return;
      attempts += 1;
      if (attempts < 8 && tipRef.current?.id === tip.id) {
        retryRef.current = setTimeout(attempt, 220);
      } else {
        setCurrentTip(null);
      }
    };
    attempt();

    timerRef.current = setTimeout(() => {
      setCurrentTip(null);
      setPosition(null);
      tipRef.current = null;
    }, AUTO_HIDE_MS);
  }, [tutorialMode, user, location.pathname, placeBubble]);

  useEffect(() => {
    clearTimers();
    setCurrentTip(null);
    setPosition(null);
    const delay = setTimeout(showTip, 1300);
    return () => {
      clearTimers();
      clearTimeout(delay);
    };
  }, [showTip]);

  // Keep the bubble glued to its target while the page moves.
  useEffect(() => {
    if (!currentTip) return;
    const reposition = () => {
      if (currentTip) placeBubble(currentTip);
    };
    window.addEventListener('scroll', reposition, true);
    window.addEventListener('resize', reposition);
    return () => {
      window.removeEventListener('scroll', reposition, true);
      window.removeEventListener('resize', reposition);
    };
  }, [currentTip, placeBubble]);

  // BUBBLE_HEIGHT is only an estimate (copy length varies by language), so once
  // the bubble is in the DOM re-measure it and keep the arrow close to the target.
  useLayoutEffect(() => {
    if (!currentTip || !position) return;
    const bubble = bubbleRef.current;
    const target = document.querySelector(currentTip.targetSelector);
    if (!bubble || !target) return;

    const rect = target.getBoundingClientRect();
    const height = bubble.offsetHeight;
    if (!height) return;

    const gap = 14;
    const top =
      position.placement === 'above'
        ? Math.max(10, rect.top - height - gap)
        : Math.min(window.innerHeight - height - 10, rect.bottom + gap);

    if (Math.abs(top - position.top) > 1) {
      setPosition({ ...position, top });
    }
  }, [currentTip, position]);

  const dismiss = (forever: boolean) => {
    if (currentTip) {
      const seen = readSeen();
      if (forever && !seen.includes(currentTip.id)) {
        localStorage.setItem(READ_KEY, JSON.stringify([...seen, currentTip.id]));
      }
      if (!forever) {
        // Snooze rather than permanently hide if they simply close it.
        const snoozed = JSON.parse(localStorage.getItem('civicpulse_snoozed_tips') || '{}');
        snoozed[currentTip.id] = Date.now();
        localStorage.setItem('civicpulse_snoozed_tips', JSON.stringify(snoozed));
      }
    }
    clearTimers();
    setCurrentTip(null);
    setPosition(null);
    tipRef.current = null;
  };

  if (!tutorialMode || !user || !ALLOWED_ROUTES.has(location.pathname)) return null;

  return (
    <AnimatePresence>
      {currentTip && position && (
        <motion.div
          initial={{ opacity: 0, y: position.placement === 'above' ? 8 : -8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          className="fixed z-[2000]"
          style={{ top: position.top, left: position.left, width: position.width }}
          role="status"
        >
          <div ref={bubbleRef} className="liquid-glass liquid-chrome-border flex items-start gap-3 rounded-2xl p-3.5 shadow-glass">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[hsl(var(--civic-gold))]/20">
              <Lightbulb className="h-4 w-4 text-[hsl(var(--civic-gold))]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium leading-relaxed text-card-foreground">
                {t(`tip.${currentTip.id}`)}
              </p>
              <div className="mt-2 flex items-center gap-3">
                <button
                  onClick={() => dismiss(false)}
                  className="text-[9px] text-muted-foreground transition-colors hover:text-foreground"
                >
                  {t('tip.dismiss')}
                </button>
                <button
                  onClick={() => dismiss(true)}
                  className="text-[9px] text-muted-foreground transition-colors hover:text-foreground"
                >
                  {t('tip.dontShow')}
                </button>
              </div>
            </div>
            <button
              onClick={() => dismiss(false)}
              className="shrink-0 text-muted-foreground transition-colors hover:text-foreground"
              aria-label={t('tip.dismiss')}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* The arrow always points at the element the tip is explaining */}
          <div
            className={`absolute h-3.5 w-3.5 rotate-45 border bg-card ${
              position.placement === 'above'
                ? '-bottom-[7px] border-b border-r'
                : '-top-[7px] border-l border-t'
            }`}
            style={{ left: position.arrowLeft }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default GhostGuide;
