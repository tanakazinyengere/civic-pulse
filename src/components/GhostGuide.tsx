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
  { id: 'civic-badge', route: '/civic-level', targetSelector: '[data-tip="share-card"]' },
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

const readSnoozed = (): Record<string, number> => {
  try {
    const parsed = JSON.parse(localStorage.getItem('civicpulse_snoozed_tips') || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

/** A tip that was closed without "don't show again" stays away for a day. */
const SNOOZE_MS = 24 * 60 * 60 * 1000;
const isSnoozed = (id: string) => {
  const at = readSnoozed()[id];
  return typeof at === 'number' && Date.now() - at < SNOOZE_MS;
};

/**
 * A tip must never point at something the person cannot see. The target has to
 * be rendered, visible, and inside the viewport before the bubble is placed.
 */
const isTargetUsable = (element: Element) => {
  const rect = element.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return false;

  const style = window.getComputedStyle(element);
  if (style.visibility === 'hidden' || style.display === 'none' || Number(style.opacity) === 0) return false;

  const margin = 8;
  return (
    rect.bottom > margin &&
    rect.top < window.innerHeight - margin &&
    rect.right > margin &&
    rect.left < window.innerWidth - margin
  );
};

/**
 * Tutorials must not float over a modal, sheet or alert dialog. Radix marks its
 * overlays with role="dialog"/aria-modal, and the app's own sheets use
 * data-state="open" with a dialog role, so one check covers both.
 */
const isOverlayOpen = () =>
  !!document.querySelector(
    '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"], [aria-modal="true"]'
  );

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
  const posRef = useRef<BubblePosition | null>(null);
  const followTimersRef = useRef<number[]>([]);

  const clearFollowTimers = () => {
    followTimersRef.current.forEach((id) => window.clearTimeout(id));
    followTimersRef.current = [];
  };

  const clearTimers = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (retryRef.current) clearTimeout(retryRef.current);
    timerRef.current = null;
    retryRef.current = null;
    clearFollowTimers();
  };

  const placeBubble = useCallback((tip: Tip) => {
    const element = document.querySelector(tip.targetSelector);
    if (!element) return false;
    if (!isTargetUsable(element)) return false;
    if (isOverlayOpen()) return false;

    const rect = element.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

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

    const next: BubblePosition = { top, left, width, placement, arrowLeft };
    const prev = posRef.current;
    const changed =
      !prev ||
      Math.abs(prev.top - next.top) > 1 ||
      Math.abs(prev.left - next.left) > 1 ||
      prev.placement !== next.placement ||
      Math.abs(prev.width - next.width) > 1;

    posRef.current = next;
    if (changed) setPosition(next);
    return true;
  }, []);

  const showTip = useCallback(() => {
    if (!tutorialMode || !user || !ALLOWED_ROUTES.has(location.pathname)) return;
    if (isOverlayOpen()) return;

    const seen = readSeen();
    const tip = tipsDatabase.find(
      (item) => item.route === location.pathname && !seen.includes(item.id) && !isSnoozed(item.id)
    );
    if (!tip) return;

    tipRef.current = tip;
    setCurrentTip(tip);

    let attempts = 0;
    const attempt = () => {
      // Something may have opened since the tip was queued (a sheet, a dialog).
      if (isOverlayOpen()) {
        tipRef.current = null;
        setCurrentTip(null);
        return;
      }
      const placed = placeBubble(tip);
      if (placed) {
        // Pages settle after the first paint (fonts, images, entrance
        // animations). Follow the target for a moment so the bubble never
        // ends up pointing at where the element used to be.
        let frames = 0;
        const follow = () => {
          if (tipRef.current?.id !== tip.id) return;
          placeBubble(tip);
          frames += 1;
          if (frames < 100) requestAnimationFrame(follow);
        };
        requestAnimationFrame(follow);
        // Timers still run when the tab is in the background (rAF does not),
        // and they catch late layout shifts from images and fonts.
        [300, 900, 1800].forEach((delay) => {
          followTimersRef.current.push(
            window.setTimeout(() => {
              if (tipRef.current?.id === tip.id) placeBubble(tip);
            }, delay)
          );
        });
        return;
      }
      attempts += 1;
      if (attempts < 10 && tipRef.current?.id === tip.id) {
        retryRef.current = setTimeout(attempt, 260);
      } else {
        setCurrentTip(null);
        setPosition(null);
        tipRef.current = null;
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
    posRef.current = null;
    const delay = setTimeout(showTip, 1300);
    return () => {
      clearTimers();
      clearTimeout(delay);
    };
  }, [showTip]);

  // Keep the bubble glued to its target while the page moves, and get out of
  // the way the moment the target scrolls off or a dialog takes over.
  useEffect(() => {
    if (!currentTip) return;
    const reposition = () => {
      if (!currentTip) return;
      const target = document.querySelector(currentTip.targetSelector);
      if (isOverlayOpen() || !target || !isTargetUsable(target)) {
        setCurrentTip(null);
        setPosition(null);
        posRef.current = null;
        tipRef.current = null;
        return;
      }
      placeBubble(currentTip);
    };
    window.addEventListener('scroll', reposition, true);
    window.addEventListener('resize', reposition);
    return () => {
      window.removeEventListener('scroll', reposition, true);
      window.removeEventListener('resize', reposition);
    };
  }, [currentTip, placeBubble]);

  const pauseAutoHide = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
  };

  const resumeAutoHide = () => {
    if (!currentTip || timerRef.current) return;
    timerRef.current = setTimeout(() => {
      setCurrentTip(null);
      setPosition(null);
      tipRef.current = null;
    }, 4000);
  };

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
    posRef.current = null;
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
          onMouseEnter={pauseAutoHide}
          onMouseLeave={resumeAutoHide}
          onFocusCapture={pauseAutoHide}
          onBlurCapture={resumeAutoHide}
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
