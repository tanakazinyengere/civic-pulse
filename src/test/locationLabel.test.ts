import { describe, expect, it } from 'vitest';
import { formatLocation, shortLocation } from '@/lib/locationLabel';
import { getDemoIssuesForCity } from '@/lib/mockData';

describe('location labels', () => {
  it('normalises spacing and removes repeated parts', () => {
    expect(formatLocation('  Samora   Machel Ave ,  Harare , Harare ')).toBe(
      'Samora Machel Ave, Harare'
    );
  });

  it('keeps a long reverse-geocoded address to a readable place', () => {
    const formatted = formatLocation(
      '123 Samora Machel Ave, Harare CBD, Harare, Harare Province, Zimbabwe'
    );
    expect(formatted.split(',')).toHaveLength(4);
    expect(formatted.startsWith('123 Samora Machel Ave, Harare CBD')).toBe(true);
  });

  it('returns an empty string when no place is available', () => {
    expect(formatLocation(null)).toBe('');
    expect(shortLocation('')).toBe('');
  });

  it('keeps the photo badge to the street and nearest locality', () => {
    expect(shortLocation('123 Samora Machel Ave, Harare CBD, Harare')).toBe(
      '123 Samora Machel Ave, Harare CBD'
    );
  });
});

describe('demo report locations', () => {
  it('gives every Harare report its own tagged street', () => {
    const issues = getDemoIssuesForCity('Harare', 'Zimbabwe', -17.83, 31.05);
    const locations = issues.map((issue) => issue.location);

    expect(issues).toHaveLength(7);
    expect(new Set(locations).size).toBe(issues.length);
    expect(locations.every((location) => location.includes('Harare'))).toBe(true);
    expect(locations.some((location) => location.includes('Samora Machel Ave'))).toBe(true);
    expect(locations.some((location) => location.includes('Borrowdale Rd'))).toBe(true);
  });

  it('uses the city road list for other cities too', () => {
    const issues = getDemoIssuesForCity('Bulawayo', 'Zimbabwe', -20.15, 28.58);
    const locations = issues.map((issue) => issue.location);

    expect(new Set(locations).size).toBe(issues.length);
    expect(locations.every((location) => location.includes('Bulawayo'))).toBe(true);
  });
});
