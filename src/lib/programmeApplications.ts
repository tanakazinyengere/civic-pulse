/**
 * Programme applications (partner + ambassador) live in a small storage adapter.
 *
 * The shape of each record mirrors the future Supabase rows, so replacing the
 * localStorage calls with `supabase.from('organization_applications')` later
 * does not change any of the screens that consume them.
 */

export type ApplicationStatus = 'new' | 'approved' | 'declined';

export type ApplicationAction = 'submitted' | 'approved' | 'declined';

export interface ApplicationEvent {
  id: string;
  at: string;
  action: ApplicationAction;
  note?: string;
  /** Applicant user id, or `admin` for a reviewer action. */
  actorId?: string;
}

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
  /** Append-only review trail, newest first. */
  history: ApplicationEvent[];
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
    return parsed.map((entry, index) => ({
      ...entry,
      status: entry?.status ?? 'new',
      userId: entry?.userId ?? '',
      applicantName: entry?.applicantName ?? entry?.contactName ?? entry?.name ?? '',
      applicantEmail: entry?.applicantEmail ?? entry?.email ?? '',
      history: Array.isArray(entry?.history)
        ? entry.history
        : entry?.submittedAt
        ? [
            {
              id: `history-${entry?.id ?? index}-submitted`,
              at: entry.submittedAt,
              action: 'submitted',
              actorId: entry?.userId ?? '',
            },
          ]
        : [],
    })) as T[];
  } catch {
    return [];
  }
};

const withSubmissionEvent = <T extends BaseApplication>(application: T): T => ({
  ...application,
  history:
    application.history?.length > 0
      ? application.history
      : [
          {
            id: `history-${application.id}-submitted`,
            at: application.submittedAt,
            action: 'submitted',
            actorId: application.userId,
          },
        ],
});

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
  write(PROGRAMME_KEYS.partner, [withSubmissionEvent(application), ...readPartnerApplications()]);
};

export const saveAmbassadorApplication = (application: AmbassadorApplication) => {
  write(PROGRAMME_KEYS.ambassador, [withSubmissionEvent(application), ...readAmbassadorApplications()]);
};

export const findApplicationForUser = <T extends BaseApplication>(applications: T[], userId?: string | null) =>
  userId ? applications.find((application) => application.userId === userId) : undefined;

export const setApplicationStatus = (
  kind: 'partner' | 'ambassador',
  id: string,
  status: 'approved' | 'declined',
  reviewerNote?: string
) => {
  const key = PROGRAMME_KEYS[kind];
  const reviewedAt = new Date().toISOString();
  const applications = read<ProgrammeApplication>(key).map((application) =>
    application.id === id
      ? {
          ...application,
          status,
          reviewedAt,
          reviewerNote,
          history: [
            {
              id: `history-${id}-${status}-${Date.now().toString(36)}`,
              at: reviewedAt,
              action: status,
              note: reviewerNote,
              actorId: 'admin',
            },
            ...(application.history ?? []),
          ],
        }
      : application
  );
  write(key, applications);
};

export const readAllApplications = (): ProgrammeApplication[] => [
  ...readPartnerApplications(),
  ...readAmbassadorApplications(),
].sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
