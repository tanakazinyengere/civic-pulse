/**
 * Civic XP engine.
 *
 * Points are deliberately simple to reason about but rewarding to earn:
 * every action has a base value, reports scale with the effort that went into
 * them (story length, photos, video), and a small time-of-day + streak bonus
 * keeps people coming back without making the scores meaningless.
 */

export type XpAction =
  | 'report'
  | 'upvote'
  | 'downvote'
  | 'comment'
  | 'share'
  | 'like'
  | 'view'
  | 'invite'
  | 'photo'
  | 'video'
  | 'mission';

export interface XpContext {
  textLength?: number;
  photoCount?: number;
  videoCount?: number;
  streakDays?: number;
}

export interface XpEntry {
  id: string;
  userId: string;
  action: XpAction;
  points: number;
  at: string;
  meta?: Record<string, string | number>;
}

const BASE_POINTS: Record<XpAction, number> = {
  report: 40,
  upvote: 3,
  downvote: 1,
  comment: 6,
  share: 8,
  like: 2,
  view: 1,
  invite: 15,
  photo: 8,
  video: 14,
  mission: 12,
};

const LEDGER_KEY = 'civicpulse_xp_ledger_v1';
const LAST_ACTIVE_KEY = 'civicpulse_last_civic_action';

const readLedger = (): XpEntry[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LEDGER_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as XpEntry[]) : [];
  } catch {
    return [];
  }
};

const writeLedger = (entries: XpEntry[]) => {
  try {
    localStorage.setItem(LEDGER_KEY, JSON.stringify(entries.slice(-400)));
  } catch {
    // storage may be full or blocked, XP still applies for the session
  }
};

/**
 * Early mornings and evenings are when neighbours are most likely to be
 * checking in, so those actions land a little harder. Late-night scrolling
 * still counts, just less.
 */
export const timeMultiplier = (date = new Date()): number => {
  const hour = date.getHours();
  if (hour >= 5 && hour < 9) return 1.2;
  if (hour >= 18 && hour < 22) return 1.15;
  if (hour >= 22 || hour < 5) return 0.9;
  return 1;
};

const readStreak = (): number => {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(LAST_ACTIVE_KEY);
    if (!raw) return 0;
    const last = new Date(raw);
    const diffDays = Math.floor((Date.now() - last.getTime()) / 86_400_000);
    if (diffDays <= 1) {
      const stored = Number(localStorage.getItem('civicpulse_streak_days') || '0');
      return Number.isFinite(stored) ? stored : 0;
    }
    return 0;
  } catch {
    return 0;
  }
};

const touchStreak = () => {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(LAST_ACTIVE_KEY);
    const last = raw ? new Date(raw) : null;
    const diffDays = last ? Math.floor((Date.now() - last.getTime()) / 86_400_000) : 99;
    const stored = Number(localStorage.getItem('civicpulse_streak_days') || '0');
    const next = diffDays === 1 ? stored + 1 : diffDays === 0 ? stored || 1 : 1;
    localStorage.setItem('civicpulse_streak_days', String(next));
    localStorage.setItem(LAST_ACTIVE_KEY, new Date().toISOString());
    return next;
  } catch {
    return 1;
  }
};

export const computeXp = (action: XpAction, context: XpContext = {}): number => {
  let points = BASE_POINTS[action] ?? 1;

  if (action === 'report') {
    // Effort pays: every 40 characters adds 3 XP, capped at 30.
    points += Math.min(30, Math.floor((context.textLength ?? 0) / 40) * 3);
    points += Math.min(40, (context.photoCount ?? 0) * BASE_POINTS.photo);
    points += Math.min(30, (context.videoCount ?? 0) * BASE_POINTS.video);
  }

  if (action === 'comment') {
    points += Math.min(10, Math.floor((context.textLength ?? 0) / 50));
  }

  const streak = context.streakDays ?? readStreak();
  const streakBonus = 1 + Math.min(0.5, Math.max(0, streak - 1) * 0.05);
  return Math.max(1, Math.round(points * timeMultiplier() * streakBonus));
};

export interface XpAward {
  points: number;
  streakDays: number;
  total: number;
}

/** Record an action and return what it was worth. */
export const awardXp = (
  userId: string,
  action: XpAction,
  context: XpContext = {}
): XpAward => {
  const streakDays = touchStreak();
  const points = computeXp(action, { ...context, streakDays });
  const entries = readLedger();
  const entry: XpEntry = {
    id: `xp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    userId,
    action,
    points,
    at: new Date().toISOString(),
  };
  writeLedger([...entries, entry]);
  return { points, streakDays, total: getXpForUser(userId) };
};

export const getXpForUser = (userId?: string): number => {
  if (!userId) return 0;
  return readLedger()
    .filter((entry) => entry.userId === userId)
    .reduce((sum, entry) => sum + entry.points, 0);
};

export interface XpBreakdown {
  reports: number;
  votes: number;
  comments: number;
  shares: number;
  other: number;
  streakDays: number;
  actions: number;
}

export const getXpBreakdown = (userId?: string): XpBreakdown => {
  const empty: XpBreakdown = {
    reports: 0,
    votes: 0,
    comments: 0,
    shares: 0,
    other: 0,
    streakDays: readStreak(),
    actions: 0,
  };
  if (!userId) return empty;

  return readLedger()
    .filter((entry) => entry.userId === userId)
    .reduce<XpBreakdown>((acc, entry) => {
      acc.actions += 1;
      if (entry.action === 'report') acc.reports += entry.points;
      else if (entry.action === 'upvote' || entry.action === 'downvote') acc.votes += entry.points;
      else if (entry.action === 'comment') acc.comments += entry.points;
      else if (entry.action === 'share') acc.shares += entry.points;
      else acc.other += entry.points;
      return acc;
    }, empty);
};

export const getXpLedger = (userId?: string): XpEntry[] =>
  readLedger()
    .filter((entry) => (userId ? entry.userId === userId : true))
    .slice(-7)
    .reverse();
