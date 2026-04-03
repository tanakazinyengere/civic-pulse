import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Issue, IssueCategory, IssueStatus } from '@/lib/mockData';

export const useRealReports = (city?: string | null) => {
  const [reports, setReports] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchReports = useCallback(async () => {
    if (!city) return;
    setLoading(true);
    let query = supabase.from('reports').select('*').eq('city', city).order('created_at', { ascending: false });
    const { data, error } = await query;
    if (error) {
      console.error('Error fetching reports:', error);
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

  return { reports, loading, refetch: fetchReports };
};
