import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Issue, IssueCategory, IssueStatus } from '@/lib/mockData';
import { withTimeout } from '@/lib/fetchWithTimeout';

export const useRealReports = (city?: string | null) => {
  const [reports, setReports] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReports = useCallback(async () => {
    if (!city) return;
    setLoading(true);
    setError(null);
    let query = supabase.from('reports').select('*').eq('city', city).order('created_at', { ascending: false });
    let data, error;
    try {
      ({ data, error } = await withTimeout(
        query,
        10000,
        'Loading reports is taking too long. Please check your connection and try again.'
      ));
    } catch (timeoutErr: any) {
      console.error('Error fetching reports:', timeoutErr);
      setError(timeoutErr.message || 'Failed to load reports.');
      setLoading(false);
      return;
    }
    if (error) {
      console.error('Error fetching reports:', error);
      setError('Failed to load reports. Please try again.');
      setLoading(false);
      return;
    }
    const mapped: Issue[] = (data || []).map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      category: (r.category as IssueCategory) || 'other',
      status: (r.status as IssueStatus) || 'open',
      photos: [],
      location: r.location || 'Unknown location',
      lat: r.lat || 0,
      lng: r.lng || 0,
      author: 'Community Member',
      authorAvatar: 'CM',
      createdAt: new Date(r.created_at).toLocaleDateString(),
      upvotes: 0,
      downvotes: 0,
      comments: [],
      city: r.city || '',
      country: r.country || '',
      isDemo: false,
    }));
    setReports(mapped);
    setLoading(false);
  }, [city]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  // Subscribe to realtime changes
  useEffect(() => {
    if (!city) return;
    const channel = supabase
      .channel(`reports-${city}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, () => {
        fetchReports();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [city, fetchReports]);

  return { reports, loading, error, refetch: fetchReports };
};
