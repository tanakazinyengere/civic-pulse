import { beforeEach, describe, expect, it } from 'vitest';
import {
  PROGRAMME_KEYS,
  readAllApplications,
  readAmbassadorApplications,
  readPartnerApplications,
  saveAmbassadorApplication,
  savePartnerApplication,
  setApplicationStatus,
  type AmbassadorApplication,
  type PartnerApplication,
} from '@/lib/programmeApplications';

const partner: PartnerApplication = {
  id: 'partner-1',
  kind: 'partner',
  userId: 'user-1',
  applicantName: 'Tariro Moyo',
  applicantEmail: 'tariro@example.org',
  submittedAt: '2026-11-01T10:00:00.000Z',
  status: 'new',
  history: [],
  organisation: 'Harare Water Watch',
  contactName: 'Tariro Moyo',
  role: 'Coordinator',
  phone: '+263 77 000 0000',
  city: 'Harare',
  website: 'https://example.org',
  message: 'We want to co-host reporting campaigns.',
  packageId: 'growth',
};

const ambassador: AmbassadorApplication = {
  id: 'ambassador-1',
  kind: 'ambassador',
  userId: 'user-2',
  applicantName: 'Kuda Ncube',
  applicantEmail: 'kuda@example.org',
  submittedAt: '2026-11-02T10:00:00.000Z',
  status: 'new',
  history: [],
  age: '21',
  city: 'Bulawayo',
  handle: '@kuda',
  why: 'I organise clean-up days in my ward.',
};

beforeEach(() => {
  localStorage.clear();
});

describe('programme application audit history', () => {
  it('records the submission event when an application is saved', () => {
    savePartnerApplication(partner);
    const [stored] = readPartnerApplications();

    expect(stored.history).toHaveLength(1);
    expect(stored.history[0].action).toBe('submitted');
    expect(stored.history[0].at).toBe(partner.submittedAt);
  });

  it('appends reviewer decisions with notes and timestamps', () => {
    savePartnerApplication(partner);
    setApplicationStatus('partner', partner.id, 'approved', 'Strong local reach.');

    const [stored] = readPartnerApplications();
    expect(stored.status).toBe('approved');
    expect(stored.reviewerNote).toBe('Strong local reach.');
    expect(stored.reviewedAt).toBeTruthy();
    expect(stored.history[0].action).toBe('approved');
    expect(stored.history[0].note).toBe('Strong local reach.');
    expect(stored.history[0].actorId).toBe('admin');
    expect(stored.history[1].action).toBe('submitted');
  });

  it('keeps partner and ambassador records separate but sortable', () => {
    savePartnerApplication(partner);
    saveAmbassadorApplication(ambassador);

    expect(readPartnerApplications()).toHaveLength(1);
    expect(readAmbassadorApplications()).toHaveLength(1);
    expect(readAllApplications().map((application) => application.id)).toEqual([
      ambassador.id,
      partner.id,
    ]);
  });

  it('synthesises a submission event for records created before history existed', () => {
    const legacy: Partial<PartnerApplication> = { ...partner };
    delete legacy.history;
    localStorage.setItem(PROGRAMME_KEYS.partner, JSON.stringify([legacy]));

    const [stored] = readPartnerApplications();
    expect(stored.history).toHaveLength(1);
    expect(stored.history[0].action).toBe('submitted');
  });
});
