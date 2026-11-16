/**
 * Organisation pages + verification.
 *
 * Turso is the source of truth once an account is signed in: the screens keep
 * reading synchronously from this local cache, while every mutation is mirrored
 * to the API in the background. Preview (signed-out) mode stays device-only.
 */

import { api } from '@/lib/api';

export const ORGANISATIONS_KEY = 'civicpulse_organizations_v1';
export const ORGANISATION_CATEGORIES_KEY = 'civicpulse_org_categories_v1';
export const ORGANISATIONS_EVENT = 'civicpulse:organisations-changed';

/** Grey / green / orange — never used as a popularity or subscription signal. */
export type VerificationLevel = 'registered' | 'verified' | 'institutional';

/** The workflow state, independent from the badge level. */
export type VerificationRequest = 'none' | 'pending' | 'approved' | 'rejected' | 'hold';

export type VerificationAction = 'submitted' | 'approved' | 'rejected' | 'hold';

export interface VerificationEvent {
  id: string;
  at: string;
  action: VerificationAction;
  note?: string;
  /** Owner user id, or `admin` for a reviewer action. */
  actorId?: string;
}

/** Published content slots. Empty until campaigns/events land in Phase 2. */
export interface OrganisationEntry {
  id: string;
  title: string;
  summary?: string;
  createdAt: string;
  url?: string;
}

export interface Organisation {
  id: string;
  handle: string;
  name: string;
  logoUrl: string;
  coverUrl: string;
  description: string;
  category: string;
  country: string;
  province: string;
  city: string;
  operationalLocations: string;
  website: string;
  publicEmail: string;
  contactInfo: string;
  areasOfOperation: string;
  primaryRepresentative: string;
  mission: string;
  organisationType: string;
  /** File names or links supplied with a verification application. */
  documentation: string;
  ownerId: string;
  createdAt: string;
  verificationLevel: VerificationLevel;
  verificationRequest: VerificationRequest;
  verificationHistory: VerificationEvent[];
  followerIds: string[];
  posts: OrganisationEntry[];
  campaigns: OrganisationEntry[];
  events: OrganisationEntry[];
  initiatives: OrganisationEntry[];
}

export const DEFAULT_ORGANISATION_CATEGORIES = [
  'Environmental',
  'Conservation',
  'Community development',
  'Humanitarian',
  'Public-interest',
  'Advocacy',
  'Health',
  'Educational',
  'Research institution',
  'Community association',
  'Private-sector social impact',
  'Other',
];

export const ORGANISATION_TYPES = [
  'nonprofit',
  'community-group',
  'social-enterprise',
  'research',
  'public-institution',
  'media',
  'other',
] as const;

export type OrganisationType = (typeof ORGANISATION_TYPES)[number];

const isBrowser = () => typeof window !== 'undefined';

const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

const asString = (value: unknown, fallback = '') => (typeof value === 'string' ? value : fallback);

const asArray = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

const normalizeVerificationLevel = (value: unknown): VerificationLevel =>
  value === 'verified' || value === 'institutional' ? value : 'registered';

const normalizeRequest = (value: unknown): VerificationRequest => {
  if (value === 'pending' || value === 'approved' || value === 'rejected' || value === 'hold') return value;
  return 'none';
};

const normalizeOrganisation = (raw: unknown): Organisation => {
  const value = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    id: asString(value.id) || newId('org'),
    handle: slugifyHandle(asString(value.handle) || asString(value.name) || 'organisation'),
    name: asString(value.name, 'Untitled organisation'),
    logoUrl: asString(value.logoUrl),
    coverUrl: asString(value.coverUrl),
    description: asString(value.description),
    category: asString(value.category) || DEFAULT_ORGANISATION_CATEGORIES[0],
    country: asString(value.country),
    province: asString(value.province),
    city: asString(value.city),
    operationalLocations: asString(value.operationalLocations),
    website: asString(value.website),
    publicEmail: asString(value.publicEmail),
    contactInfo: asString(value.contactInfo),
    areasOfOperation: asString(value.areasOfOperation),
    primaryRepresentative: asString(value.primaryRepresentative),
    mission: asString(value.mission),
    organisationType: asString(value.organisationType),
    documentation: asString(value.documentation),
    ownerId: asString(value.ownerId),
    createdAt: asString(value.createdAt) || new Date().toISOString(),
    verificationLevel: normalizeVerificationLevel(value.verificationLevel),
    verificationRequest: normalizeRequest(value.verificationRequest),
    verificationHistory: asArray<VerificationEvent>(value.verificationHistory),
    followerIds: asArray<string>(value.followerIds).filter((id) => typeof id === 'string'),
    posts: asArray<OrganisationEntry>(value.posts),
    campaigns: asArray<OrganisationEntry>(value.campaigns),
    events: asArray<OrganisationEntry>(value.events),
    initiatives: asArray<OrganisationEntry>(value.initiatives),
  };
};

const readRaw = (): Organisation[] => {
  if (!isBrowser()) return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(ORGANISATIONS_KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeOrganisation);
  } catch {
    return [];
  }
};

const notify = () => {
  if (!isBrowser()) return;
  window.dispatchEvent(new Event(ORGANISATIONS_EVENT));
};

const write = (organisations: Organisation[]) => {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(ORGANISATIONS_KEY, JSON.stringify(organisations));
  } catch (error) {
    console.warn('Could not persist organisation:', error);
  }
  notify();
};

export const slugifyHandle = (value: string) =>
  value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32) || 'organisation';

export const readOrganisations = (): Organisation[] =>
  readRaw().sort((a, b) => a.name.localeCompare(b.name));

export const findOrganisationByHandle = (handle: string): Organisation | undefined => {
  const wanted = slugifyHandle(handle);
  return readRaw().find((organisation) => organisation.handle === wanted);
};

export const findOrganisationsForOwner = (userId?: string | null): Organisation[] =>
  userId ? readOrganisations().filter((organisation) => organisation.ownerId === userId) : [];

export const isHandleTaken = (handle: string, exceptId?: string): boolean => {
  const wanted = slugifyHandle(handle);
  return readRaw().some((organisation) => organisation.handle === wanted && organisation.id !== exceptId);
};

export const saveOrganisation = (organisation: Organisation): Organisation => {
  const next = normalizeOrganisation(organisation);
  write([next, ...readRaw()]);
  void api.organisations.create({ ...next } as Record<string, unknown>).catch(() => {
    // Preview mode / offline: the local cache already has the record.
  });
  return next;
};

export const updateOrganisation = (
  handle: string,
  patch: Partial<Organisation>
): Organisation | undefined => {
  const wanted = slugifyHandle(handle);
  let updated: Organisation | undefined;
  const next = readRaw().map((organisation) => {
    if (organisation.handle !== wanted) return organisation;
    updated = normalizeOrganisation({ ...organisation, ...patch });
    return updated;
  });
  if (updated) write(next);
  if (updated) {
    void api.organisations.update(wanted, patch as Record<string, unknown>).catch(() => {
      // Preview mode / offline: the local cache already has the record.
    });
  }
  return updated;
};

export const submitVerification = (
  handle: string,
  input: { documentation: string; note?: string; actorId?: string }
): Organisation | undefined => {
  const organisation = findOrganisationByHandle(handle);
  if (!organisation) return undefined;

  const event: VerificationEvent = {
    id: newId('verify'),
    at: new Date().toISOString(),
    action: 'submitted',
    note: input.note?.trim() || undefined,
    actorId: input.actorId,
  };

  const updated = updateOrganisation(handle, {
    documentation: input.documentation.trim() || organisation.documentation,
    verificationRequest: 'pending',
    verificationHistory: [event, ...organisation.verificationHistory],
  });

  void api.organisations
    .submitVerification(handle, {
      documentation: input.documentation.trim() || organisation.documentation,
      note: input.note?.trim() || undefined,
    })
    .catch(() => {
      // Preview mode / offline: the local cache already has the record.
    });

  return updated;
};

export const reviewVerification = (
  handle: string,
  action: 'approved' | 'rejected' | 'hold',
  note?: string,
  level: VerificationLevel = 'verified'
): Organisation | undefined => {
  const organisation = findOrganisationByHandle(handle);
  if (!organisation) return undefined;

  const event: VerificationEvent = {
    id: newId('verify'),
    at: new Date().toISOString(),
    action,
    note: note?.trim() || undefined,
    actorId: 'admin',
  };

  const nextLevel: VerificationLevel =
    action === 'approved' ? (level === 'institutional' ? 'institutional' : 'verified') : organisation.verificationLevel;

  const updated = updateOrganisation(handle, {
    verificationLevel: nextLevel,
    verificationRequest: action === 'hold' ? 'hold' : action,
    verificationHistory: [event, ...organisation.verificationHistory],
  });

  void api.organisations
    .review(handle, { action, note: note?.trim() || undefined, level })
    .catch(() => {
      // Preview mode / offline: the local cache already has the record.
    });

  return updated;
};

export const toggleOrganisationFollow = (
  handle: string,
  userId: string
): { organisation?: Organisation; following: boolean } => {
  const organisation = findOrganisationByHandle(handle);
  if (!organisation || !userId) return { organisation, following: false };

  const following = !organisation.followerIds.includes(userId);
  const followerIds = following
    ? [...organisation.followerIds, userId]
    : organisation.followerIds.filter((id) => id !== userId);

  const updated = updateOrganisation(handle, { followerIds });

  void (following ? api.organisations.follow(handle) : api.organisations.unfollow(handle)).catch(
    () => {
      // Preview mode / offline: the local cache already has the record.
    }
  );

  return { organisation: updated, following };
};

export const readOrganisationCategories = (): string[] => {
  if (!isBrowser()) return DEFAULT_ORGANISATION_CATEGORIES;
  try {
    const parsed = JSON.parse(localStorage.getItem(ORGANISATION_CATEGORIES_KEY) || '[]');
    if (Array.isArray(parsed)) {
      const clean = parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
      if (clean.length > 0) return clean;
    }
  } catch {
    // fall through to defaults
  }
  return DEFAULT_ORGANISATION_CATEGORIES;
};

export const saveOrganisationCategories = (categories: string[]) => {
  if (!isBrowser()) return;
  const clean = Array.from(new Set(categories.map((category) => category.trim()).filter(Boolean)));
  try {
    localStorage.setItem(
      ORGANISATION_CATEGORIES_KEY,
      JSON.stringify(clean.length > 0 ? clean : DEFAULT_ORGANISATION_CATEGORIES)
    );
  } catch (error) {
    console.warn('Could not persist organisation categories:', error);
  }
  notify();

  void api.organisations
    .saveCategories(clean.length > 0 ? clean : DEFAULT_ORGANISATION_CATEGORIES)
    .catch(() => {
      // Preview mode / offline: the local cache already has the categories.
    });
};

export const createOrganisation = (input: {
  ownerId: string;
  name: string;
  handle?: string;
  category: string;
  description: string;
  country?: string;
  province?: string;
  city?: string;
  operationalLocations?: string;
  website?: string;
  publicEmail?: string;
  contactInfo?: string;
  areasOfOperation?: string;
  primaryRepresentative?: string;
  mission?: string;
  organisationType?: string;
  documentation?: string;
  logoUrl?: string;
  coverUrl?: string;
}): Organisation => {
  const now = new Date().toISOString();
  return saveOrganisation({
    id: newId('org'),
    handle: slugifyHandle(input.handle?.trim() || input.name),
    name: input.name.trim(),
    logoUrl: input.logoUrl?.trim() || '',
    coverUrl: input.coverUrl?.trim() || '',
    description: input.description.trim(),
    category: input.category,
    country: input.country?.trim() || '',
    province: input.province?.trim() || '',
    city: input.city?.trim() || '',
    operationalLocations: input.operationalLocations?.trim() || '',
    website: input.website?.trim() || '',
    publicEmail: input.publicEmail?.trim() || '',
    contactInfo: input.contactInfo?.trim() || '',
    areasOfOperation: input.areasOfOperation?.trim() || '',
    primaryRepresentative: input.primaryRepresentative?.trim() || '',
    mission: input.mission?.trim() || '',
    organisationType: input.organisationType?.trim() || '',
    documentation: input.documentation?.trim() || '',
    ownerId: input.ownerId,
    createdAt: now,
    verificationLevel: 'registered',
    verificationRequest: 'none',
    verificationHistory: [],
    followerIds: [],
    posts: [],
    campaigns: [],
    events: [],
    initiatives: [],
  });
};

/* ------------------------------- Turso mirror ------------------------------ */

/** Replace the local cache with the server copy (called after sign-in). */
export const hydrateOrganisations = (organisations: Organisation[]) => {
  write(organisations.map(normalizeOrganisation));
};

export const syncOrganisationsFromServer = async () => {
  const { organisations } = await api.organisations.list();
  hydrateOrganisations((organisations || []) as Organisation[]);
};

export const syncOrganisationCategoriesFromServer = async () => {
  const { categories } = await api.organisations.categories();
  if (!isBrowser() || !Array.isArray(categories) || categories.length === 0) return;
  try {
    localStorage.setItem(ORGANISATION_CATEGORIES_KEY, JSON.stringify(categories));
  } catch {
    // ignore storage failures
  }
  notify();
};
