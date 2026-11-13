/**
 * Programme applications (partner + ambassador) live in a small storage adapter.
 *
 * The shape of each record mirrors the future Supabase rows, so replacing the
 * localStorage calls with `supabase.from('organization_applications')` later
 * does not change any of the screens that consume them.
 */

export type ApplicationStatus = 'new' | 'approved' | 'declined';

export interface BaseApplication {
  id: string;
  /** The signed-in account that submitted the application. */
  userId: string;
  applicantName: string;
  applicantEmail: string;
  submittedAt: string;
  status: ApplicationStatus;
  reviewedAt?: string;
  reviewerNote?: string;
}

export interface PartnerApplication extends BaseApplication {
  kind: 'partner';
  organisation: string;
  contactName: string;
  role: string;
  phone: string;
  city: string;
  website: string;
  message: string;
  packageId: string;
}

export interface AmbassadorApplication extends BaseApplication {
  kind: 'ambassador';
  age: string;
  city: string;
  handle: string;
  why: string;
}

export type ProgrammeApplication = PartnerApplication | AmbassadorApplication;

export const PROGRAMME_KEYS = {
  partner: 'civicpulse_partner_applications_v1',
  ambassador: 'civicpulse_ambassador_applications_v1',
} as const;

const isBrowser = () => typeof window !== 'undefined';

const read = <T extends BaseApplication>(key: string): T[] => {
  if (!isBrowser()) return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.map((entry) => ({
      ...entry,
      status: entry?.status ?? 'new',
      userId: entry?.userId ?? '',
      applicantName: entry?.applicantName ?? entry?.contactName ?? entry?.name ?? '',
      applicantEmail: entry?.applicantEmail ?? entry?.email ?? '',
    })) as T[];
  } catch {
    return [];
  }
};

const write = <T extends BaseApplication>(key: string, applications: T[]) => {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(key, JSON.stringify(applications));
  } catch {
    // Storage can be unavailable (private mode); the confirmation still works.
  }
};

export const readPartnerApplications = () => read<PartnerApplication>(PROGRAMME_KEYS.partner);
export const readAmbassadorApplications = () => read<AmbassadorApplication>(PROGRAMME_KEYS.ambassador);

export const savePartnerApplication = (application: PartnerApplication) => {
  write(PROGRAMME_KEYS.partner, [application, ...readPartnerApplications()]);
};

export const saveAmbassadorApplication = (application: AmbassadorApplication) => {
  write(PROGRAMME_KEYS.ambassador, [application, ...readAmbassadorApplications()]);
};

export const findApplicationForUser = <T extends BaseApplication>(applications: T[], userId?: string | null) =>
  userId ? applications.find((application) => application.userId === userId) : undefined;

export const setApplicationStatus = (
  kind: 'partner' | 'ambassador',
  id: string,
  status: ApplicationStatus,
  reviewerNote?: string
) => {
  const key = PROGRAMME_KEYS[kind];
  const applications = read<ProgrammeApplication>(key).map((application) =>
    application.id === id
      ? { ...application, status, reviewedAt: new Date().toISOString(), reviewerNote }
      : application
  );
  write(key, applications);
};

export const readAllApplications = (): ProgrammeApplication[] => [
  ...readPartnerApplications(),
  ...readAmbassadorApplications(),
].sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
