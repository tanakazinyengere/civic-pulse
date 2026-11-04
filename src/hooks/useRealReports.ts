import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Issue, IssueCategory, IssueStatus } from '@/lib/mockData';
import { withTimeout } from '@/lib/fetchWithTimeout';
import { decodePhotosFromDescription } from '@/lib/photoMeta';
import { getLocalReports, LOCAL_REPORTS_EVENT } from '@/lib/localReports';
import { useAuth } from '@/contexts/AuthContext';

interface AuthorInfo {
  display_name: string | null;
  avatar_url: string | null;
  city: string | null;
}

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

    const query = supabase
      .from('reports')
      .select('*')
      .eq('city', city)
      .order('created_at', { ascending: false });

    let data: any[] | null = null;
    let queryError: any = null;

    try {
      const result = await withTimeout(
        query,
        10000,
        'Loading reports is taking too long. Please check your connection and try again.'
      );
      data = result.data;
      queryError = result.error;
    } catch (timeoutErr: any) {
      console.error('Error fetching reports:', timeoutErr);
      setError(local.length > 0 ? null : timeoutErr.message || 'Failed to load reports.');
      setLoading(false);
      return;
    }

    if (queryError) {
      console.error('Error fetching reports:', queryError);
      setError(local.length > 0 ? null : 'Failed to load reports. Please try again.');
      setLoading(false);
      return;
    }

    const rows = data ?? [];
    const userIds = [...new Set(rows.map((row) => row.user_id).filter(Boolean))];

    const authorMap: Record<string, AuthorInfo> = {};
    if (userIds.length > 0) {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url, city')
        .in('user_id', userIds);

      profiles?.forEach((profile: any) => {
        authorMap[profile.user_id] = {
          display_name: profile.display_name,
          avatar_url: profile.avatar_url,
          city: profile.city,
        };
      });
    }

    const mapped: Issue[] = rows.map((r) => {
      const author = authorMap[r.user_id];
      const authorName = author?.display_name?.trim() || 'Community Member';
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

  // Subscribe to realtime changes
  useEffect(() => {
    if (!city || isDemo) return;
    const channel = supabase
      .channel(`reports-${city}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, () => {
        fetchReports();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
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
