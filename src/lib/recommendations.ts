/**
 * A lightweight, explainable recommendation engine.
 *
 * It behaves like a tiny online-learning model: we track the categories and
 * reports a person interacts with, build an affinity vector, then score every
 * nearby report on freshness, momentum, proximity and personal interest. The
 * weights are nudged by real interactions, so the feed adapts per person
 * without needing a backend model.
 */

import type { Issue, IssueCategory } from '@/lib/mockData';

export type EngagementType =
  | 'view'
  | 'open'
  | 'upvote'
  | 'downvote'
  | 'comment'
  | 'share'
  | 'report'
  | 'skip';

export interface EngagementEvent {
  userId: string;
  type: EngagementType;
  category?: IssueCategory;
  issueId?: string;
  at: string;
}

interface CategoryProfile {
  views: number;
  opens: number;
  upvotes: number;
  downvotes: number;
  comments: number;
  shares: number;
  reports: number;
}

const EVENTS_KEY = 'civicpulse_engagement_v1';
const WEIGHTS_KEY = 'civicpulse_reco_weights_v1';

const defaultWeights = {
  freshness: 0.32,
  momentum: 0.28,
  proximity: 0.18,
  affinity: 0.22,
};

type Weights = typeof defaultWeights;

const readEvents = (): EngagementEvent[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(EVENTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as EngagementEvent[]) : [];
  } catch {
    return [];
  }
};

const writeEvents = (events: EngagementEvent[]) => {
  try {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(events.slice(-500)));
  } catch {
    // ignore storage failures
  }
};

export const readWeights = (): Weights => {
  if (typeof window === 'undefined') return { ...defaultWeights };
  try {
    const raw = localStorage.getItem(WEIGHTS_KEY);
    if (!raw) return { ...defaultWeights };
    const parsed = JSON.parse(raw) as Partial<Weights>;
    return { ...defaultWeights, ...parsed };
  } catch {
    return { ...defaultWeights };
  }
};

const saveWeights = (weights: Weights) => {
  try {
    localStorage.setItem(WEIGHTS_KEY, JSON.stringify(weights));
  } catch {
    // ignore storage failures
  }
};

/**
 * Reward the signals that predict a useful interaction and decay the rest.
 * This is intentionally tiny, but it is real online learning: the weights
 * change after every event.
 */
export const recordEngagement = (event: Omit<EngagementEvent, 'at'>) => {
  const entry: EngagementEvent = { ...event, at: new Date().toISOString() };
  writeEvents([...readEvents(), entry]);

  const weights = readWeights();
  const bump = (key: keyof Weights, delta: number) => {
    weights[key] = Math.min(0.6, Math.max(0.08, weights[key] + delta));
  };

  if (event.type === 'upvote' || event.type === 'comment' || event.type === 'share' || event.type === 'report') {
    bump('affinity', 0.015);
    bump('momentum', 0.01);
  } else if (event.type === 'view' || event.type === 'open') {
    bump('freshness', 0.008);
    bump('affinity', 0.004);
  } else if (event.type === 'skip' || event.type === 'downvote') {
    bump('affinity', -0.012);
    bump('momentum', -0.004);
  }

  const total = weights.freshness + weights.momentum + weights.proximity + weights.affinity;
  (Object.keys(weights) as (keyof Weights)[]).forEach((key) => {
    weights[key] = weights[key] / total;
  });
  saveWeights(weights);
};

export const getCategoryProfile = (userId: string): Record<string, CategoryProfile> => {
  const profile: Record<string, CategoryProfile> = {};
  readEvents()
    .filter((event) => event.userId === userId && event.category)
    .forEach((event) => {
      const key = event.category as string;
      profile[key] ??= {
        views: 0,
        opens: 0,
        upvotes: 0,
        downvotes: 0,
        comments: 0,
        shares: 0,
        reports: 0,
      };
      if (event.type === 'view') profile[key].views += 1;
      else if (event.type === 'open') profile[key].opens += 1;
      else if (event.type === 'upvote') profile[key].upvotes += 1;
      else if (event.type === 'downvote') profile[key].downvotes += 1;
      else if (event.type === 'comment') profile[key].comments += 1;
      else if (event.type === 'share') profile[key].shares += 1;
      else if (event.type === 'report') profile[key].reports += 1;
    });
  return profile;
};

export interface ScoredIssue {
  issue: Issue;
  score: number;
  /** Translation key, resolved by the caller so recommendations stay language-neutral. */
  reasonKey: string;
}

const hoursSince = (iso: string): number => {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return 24;
  return Math.max(0, (Date.now() - then) / 3_600_000);
};

const haversineKm = (aLat: number, aLng: number, bLat: number, bLng: number) => {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const earth = 6371;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * earth * Math.asin(Math.min(1, Math.sqrt(h)));
};

export const getRecommendedIssues = (
  issues: Issue[],
  options: {
    userId?: string;
    center?: { lat: number; lng: number };
    limit?: number;
  } = {}
): ScoredIssue[] => {
  const { userId, center, limit = 3 } = options;
  const weights = readWeights();
  const categoryProfile = userId ? getCategoryProfile(userId) : {};

  const scored = issues
    .filter((issue) => !issue.isDemo || issue.status !== 'resolved')
    .map((issue) => {
      const age = hoursSince(issue.createdAt);
      const freshness = Math.max(0, 1 - age / (24 * 14));
      const engagement = issue.upvotes + issue.comments.length * 2 - issue.downvotes;
      const momentum = Math.min(1, engagement / 60);
      const distanceKm =
        center && issue.lat && issue.lng
          ? haversineKm(center.lat, center.lng, issue.lat, issue.lng)
          : 6;
      const proximity = Math.max(0, 1 - distanceKm / 20);

      const category = categoryProfile[issue.category];
      const affinityRaw = category
        ? (category.upvotes * 3 +
            category.comments * 2 +
            category.reports * 3 +
            category.opens +
            category.shares * 2 -
            category.downvotes) /
          Math.max(1, category.views + category.opens + 2)
        : 0.15;
      const affinity = Math.min(1, Math.max(0, affinityRaw));

      const score =
        freshness * weights.freshness +
        momentum * weights.momentum +
        proximity * weights.proximity +
        affinity * weights.affinity;

      let reasonKey = 'reco.fresh';
      if (affinity > 0.5) reasonKey = 'reco.follow';
      else if (momentum > 0.6) reasonKey = 'reco.momentum';
      else if (proximity > 0.7) reasonKey = 'reco.nearby';

      return { issue, score, reasonKey };
    });

  return scored.sort((a, b) => b.score - a.score || b.issue.upvotes - a.issue.upvotes).slice(0, limit);
};

export interface GrowthNudge {
  title: string;
  body: string;
  category?: IssueCategory;
  action: 'report' | 'vote' | 'share' | 'comment';
}

const CATEGORY_LABELS: Record<IssueCategory, string> = {
  sewage: 'sewage',
  pothole: 'potholes',
  streetlight: 'street lights',
  water: 'water',
  waste: 'waste',
  other: 'local concerns',
};

/** The single next best action, chosen from what the person already does. */
export const getGrowthNudge = (
  userId: string | undefined,
  issues: Issue[],
  reportsFiled: number
): GrowthNudge => {
  if (!userId) {
    return {
      title: 'Start with one report',
      body: 'One photo and its location is all it takes to put a problem on the map.',
      action: 'report',
    };
  }

  if (reportsFiled === 0) {
    return {
      title: 'Your first report unlocks the leaderboard',
      body: 'Report something nearby and see how you rank against neighbours.',
      action: 'report',
    };
  }

  const profile = getCategoryProfile(userId);
  const watched = Object.entries(profile).sort((a, b) => b[1].views - a[1].views)[0]?.[0] as
    | IssueCategory
    | undefined;
  const openNearby = issues.filter((issue) => issue.status === 'open');
  const matching = watched ? openNearby.find((issue) => issue.category === watched) : openNearby[0];

  if (matching) {
    return {
      title: `Back a ${CATEGORY_LABELS[matching.category]} report`,
      body: `“${matching.title}” is still open. One upvote moves it up the queue.`,
      category: matching.category,
      action: 'vote',
    };
  }

  return {
    title: 'Bring a neighbour in',
    body: 'Reports with more than three backers get reviewed faster. Share one that matters to you.',
    action: 'share',
  };
};

export const clearEngagement = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(EVENTS_KEY);
  localStorage.removeItem(WEIGHTS_KEY);
};
