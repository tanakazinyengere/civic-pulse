import { beforeEach, describe, expect, it } from 'vitest';
import {
  createOrganisation,
  findOrganisationByHandle,
  findOrganisationsForOwner,
  isHandleTaken,
  readOrganisationCategories,
  readOrganisations,
  reviewVerification,
  saveOrganisationCategories,
  slugifyHandle,
  submitVerification,
  toggleOrganisationFollow,
} from '@/lib/organisations';

const create = (name = 'Harare Water Watch', ownerId = 'user-1') =>
  createOrganisation({
    ownerId,
    name,
    category: 'Environmental',
    description: 'Neighbours tracking water cuts.',
    city: 'Harare',
    country: 'Zimbabwe',
  });

beforeEach(() => {
  localStorage.clear();
});

describe('organisation registration', () => {
  it('creates a registered page with a slugged handle', () => {
    const organisation = create('Harare Water Watch!');
    expect(organisation.handle).toBe('harare-water-watch');
    expect(organisation.verificationLevel).toBe('registered');
    expect(organisation.verificationRequest).toBe('none');
    expect(organisation.ownerId).toBe('user-1');
    expect(readOrganisations()).toHaveLength(1);
  });

  it('finds pages by handle and owner', () => {
    create();
    expect(findOrganisationByHandle('HARARE-water-watch')?.name).toBe('Harare Water Watch');
    expect(findOrganisationsForOwner('user-1')).toHaveLength(1);
    expect(findOrganisationsForOwner('user-2')).toHaveLength(0);
  });

  it('detects duplicate handles', () => {
    const organisation = create();
    expect(isHandleTaken('harare-water-watch')).toBe(true);
    expect(isHandleTaken('harare-water-watch', organisation.id)).toBe(false);
    expect(isHandleTaken('another-page')).toBe(false);
  });

  it('keeps handles url-safe', () => {
    expect(slugifyHandle('  Mbare & Southerton Neighbours  ')).toBe('mbare-southerton-neighbours');
    expect(slugifyHandle('')).toBe('organisation');
  });
});

describe('verification workflow', () => {
  it('moves a page into review and records the submission', () => {
    create();
    const updated = submitVerification('harare-water-watch', {
      documentation: 'community-resolution.pdf',
      note: 'Committee resolution attached.',
      actorId: 'user-1',
    });

    expect(updated?.verificationRequest).toBe('pending');
    expect(updated?.verificationLevel).toBe('registered');
    expect(updated?.verificationHistory[0].action).toBe('submitted');
    expect(updated?.verificationHistory[0].note).toBe('Committee resolution attached.');
  });

  it('approves as a verified organisation', () => {
    create();
    submitVerification('harare-water-watch', { documentation: 'docs.pdf' });
    const approved = reviewVerification('harare-water-watch', 'approved', 'Identity confirmed.');

    expect(approved?.verificationRequest).toBe('approved');
    expect(approved?.verificationLevel).toBe('verified');
    expect(approved?.verificationHistory[0].action).toBe('approved');
    expect(approved?.verificationHistory[0].actorId).toBe('admin');
  });

  it('approves an institutional partner separately from verification', () => {
    create();
    submitVerification('harare-water-watch', { documentation: 'docs.pdf' });
    const approved = reviewVerification('harare-water-watch', 'approved', 'Public authority.', 'institutional');

    expect(approved?.verificationLevel).toBe('institutional');
    expect(approved?.verificationRequest).toBe('approved');
  });

  it('holds and rejects without changing the badge level', () => {
    create();
    submitVerification('harare-water-watch', { documentation: 'docs.pdf' });

    const held = reviewVerification('harare-water-watch', 'hold', 'Add a bank letter.');
    expect(held?.verificationRequest).toBe('hold');
    expect(held?.verificationLevel).toBe('registered');

    const rejected = reviewVerification('harare-water-watch', 'rejected', 'Evidence did not match.');
    expect(rejected?.verificationRequest).toBe('rejected');
    expect(rejected?.verificationLevel).toBe('registered');
    expect(rejected?.verificationHistory[0].note).toBe('Evidence did not match.');
  });
});

describe('followers', () => {
  it('toggles a follower without creating duplicate ids', () => {
    create();
    const followed = toggleOrganisationFollow('harare-water-watch', 'user-2');
    expect(followed.following).toBe(true);
    expect(followed.organisation?.followerIds).toEqual(['user-2']);

    const unfollowed = toggleOrganisationFollow('harare-water-watch', 'user-2');
    expect(unfollowed.following).toBe(false);
    expect(unfollowed.organisation?.followerIds).toEqual([]);
  });
});

describe('categories', () => {
  it('falls back to the default list and persists admin changes', () => {
    expect(readOrganisationCategories()).toContain('Environmental');

    saveOrganisationCategories(['Environmental', 'Water and sanitation']);
    expect(readOrganisationCategories()).toEqual(['Environmental', 'Water and sanitation']);
  });
});
