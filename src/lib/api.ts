/**
 * Client for the Civic Pulse API (server/), backed by Turso.
 *
 * The Turso auth token lives only in the ignored `.env` file and is never
 * shipped to the browser. The browser only ever holds an opaque session token
 * issued after a successful email + password sign-in.
 */

const TOKEN_KEY = 'civicpulse_session_token_v1';

// The website calls its own address. The phone app has no server of its own, so it calls the deployed one.
const inPhoneApp = typeof window !== 'undefined' && !!(window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.();
const API_BASE = String(import.meta.env.VITE_API_BASE_URL || (inPhoneApp ? 'https://civicpulse-2zl.pages.dev' : '')).replace(/\/+$/, '');

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export const getToken = (): string | null => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setToken = (token: string | null) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage can be unavailable in private mode; the session still works in memory.
  }
};

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  auth?: boolean;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true } = options;
  const headers: Record<string, string> = {};

  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const token = getToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the Civic Pulse server. Check your connection.');
  }

  const text = await response.text();
  let payload: any = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && auth) setToken(null);
    throw new ApiError(response.status, payload?.error || `Request failed (${response.status}).`);
  }

  return payload as T;
}

const blobToDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read that image.'));
    reader.readAsDataURL(blob);
  });

/** Absolute URL for an uploaded image (relative to the API in native builds). */
export const mediaUrl = (path: string | null | undefined): string => {
  if (!path) return '';
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  return `${API_BASE}${path}`;
};

export interface AuthResponse {
  token: string;
  expiresAt: string;
  user: any;
  profile: any;
  roles: ('admin' | 'municipality' | 'general')[];
}

export const api = {
  auth: {
    signUp: (input: { email: string; password: string; displayName?: string; userType?: string }) =>
      request<AuthResponse>('/api/auth/signup', { method: 'POST', body: input, auth: false }),

    signIn: (input: { email: string; password: string }) =>
      request<AuthResponse>('/api/auth/signin', { method: 'POST', body: input, auth: false }),

    signOut: () => request<{ ok: boolean }>('/api/auth/signout', { method: 'POST' }),

    me: () =>
      request<{ user: any; profile: any; roles: ('admin' | 'municipality' | 'general')[] }>(
        '/api/auth/me'
      ),
  },

  profile: {
    update: (patch: Record<string, unknown>) =>
      request<{ profile: any; user: any }>('/api/profile', { method: 'PATCH', body: patch }),

    list: () => request<{ profiles: any[] }>('/api/profiles'),

    get: (userId: string) =>
      request<{ profile: any }>(`/api/profiles/${encodeURIComponent(userId)}`),

    setMunicipalityVerified: (userId: string, verified: boolean) =>
      request<{ profile: any }>(`/api/admin/profiles/${encodeURIComponent(userId)}`, {
        method: 'PATCH',
        body: { municipality_verified: verified },
      }),
  },

  reports: {
    list: (city?: string | null) =>
      request<{ reports: any[] }>(
        `/api/reports${city ? `?city=${encodeURIComponent(city)}` : ''}`
      ),

    count: (userId: string) =>
      request<{ count: number }>(`/api/reports/count?userId=${encodeURIComponent(userId)}`),

    create: (input: Record<string, unknown>) =>
      request<{ report: any }>('/api/reports', { method: 'POST', body: input }),

    comments: (reportId: string) =>
      request<{ comments: any[] }>(`/api/reports/${encodeURIComponent(reportId)}/comments`),

    timeline: (reportId: string) =>
      request<{
        events: Array<{
          id: string;
          action: string;
          toStatus: string | null;
          createdAt: string;
          actorName: string | null;
          departmentName: string | null;
        }>;
      }>(`/api/reports/${encodeURIComponent(reportId)}/timeline`),

    addComment: (reportId: string, content: string) =>
      request<{ comment: any }>(`/api/reports/${encodeURIComponent(reportId)}/comments`, {
        method: 'POST',
        body: { content },
      }),
  },

  follows: {
    status: (followerId: string, followingId: string) =>
      request<{ following: boolean }>(
        `/api/follows?followerId=${encodeURIComponent(followerId)}&followingId=${encodeURIComponent(followingId)}`
      ),

    follow: (followingId: string) =>
      request<{ following: boolean }>('/api/follows', { method: 'POST', body: { followingId } }),

    unfollow: (followingId: string) =>
      request<{ following: boolean }>(`/api/follows/${encodeURIComponent(followingId)}`, {
        method: 'DELETE',
      }),
  },

  sponsors: {
    list: (status = 'live') =>
      request<{ sponsors: any[] }>(`/api/sponsors?status=${encodeURIComponent(status)}`),

    all: () => request<{ sponsors: any[] }>('/api/sponsors'),

    create: (input: Record<string, unknown>) =>
      request<{ sponsor: any }>('/api/sponsors', { method: 'POST', body: input }),

    setStatus: (id: string, status: 'pending' | 'live' | 'rejected') =>
      request<{ sponsor: any }>(`/api/sponsors/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: { status },
      }),

    remove: (id: string) =>
      request<{ ok: boolean }>(`/api/sponsors/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  },

  organisations: {
    list: () => request<{ organisations: any[] }>('/api/organisations'),

    get: (handle: string) =>
      request<{ organisation: any }>(`/api/organisations/${encodeURIComponent(handle)}`),

    create: (input: Record<string, unknown>) =>
      request<{ organisation: any }>('/api/organisations', { method: 'POST', body: input }),

    update: (handle: string, patch: Record<string, unknown>) =>
      request<{ organisation: any }>(`/api/organisations/${encodeURIComponent(handle)}`, {
        method: 'PATCH',
        body: patch,
      }),

    submitVerification: (handle: string, input: { documentation: string; note?: string }) =>
      request<{ organisation: any }>(
        `/api/organisations/${encodeURIComponent(handle)}/verification`,
        { method: 'POST', body: input }
      ),

    review: (
      handle: string,
      input: { action: 'approved' | 'rejected' | 'hold'; note?: string; level?: string }
    ) =>
      request<{ organisation: any }>(`/api/organisations/${encodeURIComponent(handle)}/review`, {
        method: 'POST',
        body: input,
      }),

    follow: (handle: string) =>
      request<{ following: boolean; organisation: any }>(
        `/api/organisations/${encodeURIComponent(handle)}/follow`,
        { method: 'POST' }
      ),

    unfollow: (handle: string) =>
      request<{ following: boolean; organisation: any }>(
        `/api/organisations/${encodeURIComponent(handle)}/follow`,
        { method: 'DELETE' }
      ),

    categories: () => request<{ categories: string[] }>('/api/organisation-categories'),

    saveCategories: (categories: string[]) =>
      request<{ categories: string[] }>('/api/organisation-categories', {
        method: 'PUT',
        body: { categories },
      }),
  },

  applications: {
    list: () => request<{ applications: any[] }>('/api/applications'),

    create: (input: Record<string, unknown>) =>
      request<{ application: any }>('/api/applications', { method: 'POST', body: input }),

    review: (id: string, status: 'approved' | 'declined', note?: string) =>
      request<{ application: any }>(`/api/applications/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: { status, note },
      }),
  },

  campaigns: {
    list: (params: { organisation?: string; city?: string; status?: string } = {}) => {
      const query = new URLSearchParams();
      if (params.organisation) query.set('organisation', params.organisation);
      if (params.city) query.set('city', params.city);
      if (params.status) query.set('status', params.status);
      const suffix = query.toString() ? `?${query.toString()}` : '';
      return request<{ campaigns: any[] }>(`/api/campaigns${suffix}`);
    },

    get: (id: string) => request<{ campaign: any }>(`/api/campaigns/${encodeURIComponent(id)}`),

    create: (input: Record<string, unknown>) =>
      request<{ campaign: any }>('/api/campaigns', { method: 'POST', body: input }),

    update: (id: string, patch: Record<string, unknown>) =>
      request<{ campaign: any }>(`/api/campaigns/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: patch,
      }),

    register: (id: string, note = '') =>
      request<{ campaign: any }>(`/api/campaigns/${encodeURIComponent(id)}/register`, {
        method: 'POST',
        body: { note },
      }),

    unregister: (id: string) =>
      request<{ campaign: any }>(`/api/campaigns/${encodeURIComponent(id)}/register`, {
        method: 'DELETE',
      }),

    stops: (id: string) =>
      request<{ stops: any[] }>(`/api/campaigns/${encodeURIComponent(id)}/stops`),

    addStop: (id: string, input: Record<string, unknown>) =>
      request<{ stop: any }>(`/api/campaigns/${encodeURIComponent(id)}/stops`, {
        method: 'POST',
        body: input,
      }),

    updateStop: (stopId: string, patch: Record<string, unknown>) =>
      request<{ stop: any }>(`/api/campaign-stops/${encodeURIComponent(stopId)}`, {
        method: 'PATCH',
        body: patch,
      }),

    removeStop: (stopId: string) =>
      request<{ deleted: boolean }>(`/api/campaign-stops/${encodeURIComponent(stopId)}`, {
        method: 'DELETE',
      }),
  },

  events: {
    list: (params: { organisation?: string; campaign?: string; city?: string; upcoming?: boolean } = {}) => {
      const query = new URLSearchParams();
      if (params.organisation) query.set('organisation', params.organisation);
      if (params.campaign) query.set('campaign', params.campaign);
      if (params.city) query.set('city', params.city);
      if (params.upcoming) query.set('upcoming', '1');
      const suffix = query.toString() ? `?${query.toString()}` : '';
      return request<{ events: any[] }>(`/api/events${suffix}`);
    },

    get: (id: string) => request<{ event: any }>(`/api/events/${encodeURIComponent(id)}`),

    create: (input: Record<string, unknown>) =>
      request<{ event: any }>('/api/events', { method: 'POST', body: input }),

    update: (id: string, patch: Record<string, unknown>) =>
      request<{ event: any }>(`/api/events/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: patch,
      }),

    register: (id: string) =>
      request<{ event: any }>(`/api/events/${encodeURIComponent(id)}/register`, {
        method: 'POST',
      }),

    unregister: (id: string) =>
      request<{ event: any }>(`/api/events/${encodeURIComponent(id)}/register`, {
        method: 'DELETE',
      }),
  },

  officerApplications: {
    list: () => request<{ applications: any[] }>('/api/officer-applications'),

    create: (input: Record<string, unknown>) =>
      request<{ application: any }>('/api/officer-applications', {
        method: 'POST',
        body: input,
      }),

    review: (id: string, status: 'approved' | 'declined', note?: string, role?: string) =>
      request<{ application: any }>(`/api/officer-applications/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: { status, note, role },
      }),
  },

  officer: {
    workspace: () =>
      request<{
        userId: string;
        isAdmin: boolean;
        memberships: any[];
        departments: any[];
        counts: {
          awaitingReview: number;
          assigned: number;
          inProgress: number;
          awaitingInspection: number;
          completed: number;
          overdue: number;
        };
        reports: any[];
      }>('/api/officer/workspace'),

    reports: (queue?: string) => {
      const suffix = queue ? `?queue=${encodeURIComponent(queue)}` : '';
      return request<{ reports: any[] }>(`/api/officer/reports${suffix}`);
    },

    insights: () =>
      request<{
        totals: {
          total: number;
          open: number;
          inProgress: number;
          resolved: number;
          overdue: number;
          unassigned: number;
        };
        resolution: {
          medianHours: number | null;
          medianFirstResponseHours: number | null;
          resolvedCount: number;
        };
        categories: Array<{ category: string; total: number; open: number; resolved: number }>;
        hotspots: Array<{
          city: string;
          location: string;
          total: number;
          open: number;
          resolved: number;
          lastReportedAt: string;
        }>;
        departments: Array<{ department: string; total: number; open: number; overdue: number }>;
        trend: Array<{ week: string; created: number; resolved: number }>;
      }>('/api/officer/insights'),

    report: (id: string) =>
      request<{ report: any; events: any[] }>(`/api/officer/reports/${encodeURIComponent(id)}`),

    assign: (id: string, input: { departmentId: string; officerId?: string; note?: string }) =>
      request<{ report: any; events: any[] }>(
        `/api/officer/reports/${encodeURIComponent(id)}/assign`,
        { method: 'POST', body: input }
      ),

    status: (
      id: string,
      input: { status: string; note?: string; evidenceUrl?: string; scheduledFor?: string | null }
    ) =>
      request<{ report: any; events: any[] }>(
        `/api/officer/reports/${encodeURIComponent(id)}/status`,
        { method: 'POST', body: input }
      ),

    departments: () => request<{ departments: any[] }>('/api/officer/departments'),

    team: (institution?: string) => {
      const suffix = institution ? `?institution=${encodeURIComponent(institution)}` : '';
      return request<{ team: any[] }>(`/api/officer/team${suffix}`);
    },
  },

  uploads: {
    image: async (blob: Blob, filename = 'upload.jpg') => {
      const dataUrl = await blobToDataUrl(blob);
      const result = await request<{ id: string; url: string }>('/api/uploads', {
        method: 'POST',
        body: {
          filename,
          mimeType: blob.type || 'image/jpeg',
          dataUrl,
        },
      });
      return { ...result, absoluteUrl: mediaUrl(result.url) };
    },
  },
};
