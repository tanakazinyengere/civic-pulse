/** Shared types and display helpers for campaigns and events. */
import type { VerificationLevel } from '@/lib/organisations';

export type CampaignStatus = 'draft' | 'published' | 'active' | 'completed' | 'cancelled';
export type EventStatus = 'draft' | 'scheduled' | 'cancelled' | 'completed';

export interface CampaignEvent {
  id: string;
  organisationId: string;
  organisationHandle: string | null;
  organisationName: string | null;
  organisationVerificationLevel?: VerificationLevel | null;
  campaignId: string | null;
  title: string;
  description: string;
  category: string;
  coverUrl: string;
  venue: string;
  city: string;
  country: string;
  lat: number | null;
  lng: number | null;
  startsAt: string | null;
  endsAt: string | null;
  capacity: number | null;
  registrationDeadline: string | null;
  isOnline: boolean;
  onlineUrl: string;
  status: EventStatus;
  attendeeCount: number;
  registered: boolean;
}

export interface CampaignStop {
  id: string;
  campaignId: string;
  title: string;
  description: string;
  location: string;
  lat: number | null;
  lng: number | null;
  startsAt: string | null;
  durationMinutes: number | null;
  team: string;
  position: number;
}

export interface Campaign {
  id: string;
  organisationId: string;
  organisationHandle: string | null;
  organisationName: string | null;
  organisationLogoUrl: string | null;
  organisationVerificationLevel: VerificationLevel | null;
  title: string;
  slug: string;
  description: string;
  category: string;
  coverUrl: string;
  city: string;
  country: string;
  lat: number | null;
  lng: number | null;
  startsAt: string | null;
  endsAt: string | null;
  objectives: string;
  volunteerNeeds: string;
  status: CampaignStatus;
  visibility: 'public' | 'unlisted';
  volunteerCount: number;
  eventCount: number;
  registered: boolean;
  events?: CampaignEvent[];
}

export const CAMPAIGN_CATEGORIES = [
  'cleanup',
  'awareness',
  'inspection',
  'advocacy',
  'research',
  'restoration',
  'development',
  'fundraising',
  'education',
] as const;

export const EVENT_CATEGORIES = CAMPAIGN_CATEGORIES;

export const categoryLabel = (value: string) =>
  value
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() + part.slice(1))
    .join(' ');

const dateFormatter = (options: Intl.DateTimeFormatOptions) => {
  try {
    return new Intl.DateTimeFormat(undefined, options);
  } catch {
    return null;
  }
};

export const formatEventDate = (value: string | null | undefined) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const formatter =
    dateFormatter({ weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) ??
    null;
  return formatter ? formatter.format(date) : date.toISOString();
};

export const formatDay = (value: string | null | undefined) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const formatter = dateFormatter({ day: 'numeric', month: 'short', year: 'numeric' });
  return formatter ? formatter.format(date) : date.toISOString();
};

export const formatRange = (start: string | null, end: string | null) => {
  if (!start && !end) return '';
  if (!start) return formatDay(end);
  if (!end) return formatDay(start);
  return `${formatDay(start)} – ${formatDay(end)}`;
};

export const campaignLocation = (campaign: { city: string; country: string }) =>
  [campaign.city, campaign.country].filter(Boolean).join(', ');

export const isUpcoming = (value: string | null | undefined) => {
  if (!value) return false;
  const time = Date.parse(value);
  return !Number.isNaN(time) && time >= Date.now();
};

export const daysUntil = (value: string | null | undefined) => {
  if (!value) return null;
  const time = Date.parse(value);
  if (Number.isNaN(time)) return null;
  return Math.ceil((time - Date.now()) / 86_400_000);
};

export const campaignStatusTone = (status: CampaignStatus) => {
  switch (status) {
    case 'active':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400';
    case 'completed':
      return 'bg-muted text-muted-foreground';
    case 'cancelled':
      return 'bg-destructive/10 text-destructive';
    case 'draft':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-400';
    default:
      return 'bg-primary/10 text-primary';
  }
};
