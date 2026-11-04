import type { GeoPhoto, Issue, IssueCategory, IssueStatus } from '@/lib/mockData';

/**
 * Demo reports live entirely on this device. The app has no backend attached
 * yet, so reports and their photos are persisted in localStorage and merged
 * with any real Supabase reports for the same city.
 */

const STORAGE_KEY = 'civicpulse_local_reports_v1';
export const LOCAL_REPORTS_EVENT = 'civicpulse:local-reports-changed';

export interface LocalReport {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  status: IssueStatus;
  photos: GeoPhoto[];
  location: string;
  lat: number;
  lng: number;
  author: string;
  authorAvatar: string;
  city: string;
  country: string;
  createdAtISO: string;
  userId: string;
}

export interface NewLocalReport {
  title: string;
  description: string;
  category: IssueCategory;
  status?: IssueStatus;
  photos: GeoPhoto[];
  location: string;
  lat: number;
  lng: number;
  author: string;
  authorAvatar: string;
  city: string;
  country: string;
  userId: string;
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'CM';

const safeRead = (): LocalReport[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LocalReport[]) : [];
  } catch {
    return [];
  }
};

const safeWrite = (reports: LocalReport[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  } catch (error) {
    console.warn('Could not persist demo report:', error);
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(LOCAL_REPORTS_EVENT));
  }
};

export const addLocalReport = (input: NewLocalReport): LocalReport => {
  const report: LocalReport = {
    ...input,
    id: `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    status: input.status ?? 'open',
    createdAtISO: new Date().toISOString(),
    authorAvatar: input.authorAvatar || initials(input.author),
  };

  const reports = safeRead();
  // Keep the six most recent reports to stay well within storage limits.
  safeWrite([report, ...reports].slice(0, 6));
  return report;
};

export const getLocalReports = (city?: string | null): Issue[] => {
  const reports = safeRead();
  return reports
    .filter((report) => !city || report.city.toLowerCase() === city.toLowerCase())
    .map((report) => ({
      id: report.id,
      title: report.title,
      description: report.description,
      category: report.category,
      status: report.status,
      photos: report.photos,
      location: report.location,
      lat: report.lat,
      lng: report.lng,
      author: report.author,
      authorAvatar: report.authorAvatar || initials(report.author),
      createdAt: formatRelative(report.createdAtISO),
      upvotes: 0,
      downvotes: 0,
      comments: [],
      city: report.city,
      country: report.country,
      isDemo: false,
    }));
};

export const getLocalReportsByUser = (userId: string): LocalReport[] =>
  safeRead().filter((report) => report.userId === userId);

export const getLocalReportCount = (userId?: string): number => {
  const reports = safeRead();
  return userId ? reports.filter((report) => report.userId === userId).length : reports.length;
};

export const formatRelative = (iso: string): string => {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return 'Just now';
  const diff = Date.now() - then;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
  return new Date(iso).toLocaleDateString();
};

export const blobToDataUrl = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Could not read the compressed photo'));
    reader.readAsDataURL(blob);
  });
