/**
 * Address labels arrive from three places: our own reverse geocoding, the
 * browser's saved city, and older reports that stored a full Nominatim
 * `display_name`. That last one can be a whole paragraph of house number,
 * street, suburb, county, state, postcode and country. Cards have room for a
 * place, not a postal record, so normalise and trim without hiding the street.
 */
export function formatLocation(value?: string | null, maxParts = 4): string {
  const raw = (value ?? '').replace(/\s+/g, ' ').trim();
  if (!raw) return '';

  const parts = raw
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

  const unique = parts.filter(
    (part, index) =>
      parts.findIndex((other) => other.toLowerCase() === part.toLowerCase()) === index
  );

  return unique.slice(0, Math.max(1, maxParts)).join(', ');
}

/** A tighter version for badges that sit on top of a photo. */
export function shortLocation(value?: string | null): string {
  const formatted = formatLocation(value);
  if (!formatted) return '';
  return formatted.split(',').slice(0, 2).join(',').trim();
}
