import { useState, useEffect, useCallback, useMemo } from 'react';
import type { Issue, IssueCategory, IssueStatus } from '@/lib/mockData';
import { withTimeout } from '@/lib/fetchWithTimeout';
import { decodePhotosFromDescription } from '@/lib/photoMeta';
import { getLocalReports, LOCAL_REPORTS_EVENT } from '@/lib/localReports';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'CM';

export const useRealReports = (city?: string | null) => {
  const { isDemo } = useAuth();
  const [remoteReports, setRemoteReports] = useState<Issue[]>([]);
  const [localReports, setLocalReports] = useState<Issue[]>(() => getLocalReports(city));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshLocal = useCallback(() => {
    setLocalReports(getLocalReports(city));
  }, [city]);

  const fetchReports = useCallback(async () => {
    if (!city) return;

    const local = getLocalReports(city);
    setLocalReports(local);
    setError(null);

    if (isDemo) {
      setRemoteReports([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    let rows: any[] = [];

    try {
      const result = await withTimeout(
        api.reports.list(city),
        10000,
        'Loading reports is taking too long. Please check your connection and try again.'
      );
      rows = result.reports ?? [];
    } catch (timeoutErr: any) {
      console.error('Error fetching reports:', timeoutErr);
      setError(local.length > 0 ? null : timeoutErr.message || 'Failed to load reports.');
      setLoading(false);
      return;
    }

    const mapped: Issue[] = rows.map((r) => {
      const authorName = String(r.author_display_name || '').trim() || 'Community Member';
      const { description, photos } = decodePhotosFromDescription(r.description || '');

      return {
        id: r.id,
        title: r.title,
        description,
        category: (r.category as IssueCategory) || 'other',
        status: (r.status as IssueStatus) || 'open',
        photos,
        location: r.location || 'Unknown location',
        lat: typeof r.lat === 'number' ? r.lat : 0,
        lng: typeof r.lng === 'number' ? r.lng : 0,
        author: authorName,
        authorAvatar: initials(authorName),
        createdAt: new Date(r.created_at).toLocaleDateString(),
        upvotes: 0,
        downvotes: 0,
        comments: [],
        city: r.city || '',
        country: r.country || '',
        isDemo: false,
      };
    });

    setRemoteReports(mapped);
    setLoading(false);
  }, [city, isDemo]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  // Local demo reports update instantly without a network round trip.
  useEffect(() => {
    refreshLocal();
    window.addEventListener(LOCAL_REPORTS_EVENT, refreshLocal);
    return () => window.removeEventListener(LOCAL_REPORTS_EVENT, refreshLocal);
  }, [refreshLocal]);

  // Turso has no realtime subscription, so poll gently and refresh whenever the
  // tab becomes visible again.
  useEffect(() => {
    if (!city || isDemo) return;

    const interval = window.setInterval(() => {
      void fetchReports();
    }, 30000);

    const onVisible = () => {
      if (document.visibilityState === 'visible') void fetchReports();
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [city, fetchReports, isDemo]);

  const reports = useMemo(() => {
    const seen = new Set<string>();
    return [...localReports, ...remoteReports].filter((report) => {
      if (seen.has(report.id)) return false;
      seen.add(report.id);
      return true;
    });
  }, [localReports, remoteReports]);

  return { reports, loading, error, refetch: fetchReports, refreshLocal };
};
