import exifr from 'exifr';
import type { GeoPhoto } from '@/lib/mockData';

const MARKER_PREFIX = '<!--civicpulse:photos:';
const MARKER_RE = /\n*<!--civicpulse:photos:([A-Za-z0-9+/=]+)-->\s*$/;

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

const isGeoPhoto = (value: unknown): value is GeoPhoto => {
  if (!value || typeof value !== 'object') return false;
  const photo = value as Record<string, unknown>;
  return typeof photo.url === 'string' && isFiniteNumber(photo.lat) && isFiniteNumber(photo.lng);
};

/**
 * Photos are stored inside the report description as a hidden HTML comment.
 * This keeps the existing `reports` table schema intact (no photos column)
 * while still letting every photo travel with its own coordinates.
 */
export function encodeDescriptionWithPhotos(description: string, photos: GeoPhoto[]): string {
  const clean = stripPhotoMarker(description).trimEnd();
  if (photos.length === 0) return clean;

  try {
    const json = JSON.stringify(photos);
    const base64 = btoa(json);
    return `${clean}\n\n${MARKER_PREFIX}${base64}-->`;
  } catch (error) {
    console.error('Could not encode photo metadata:', error);
    return clean;
  }
}

export function stripPhotoMarker(description: string): string {
  return description.replace(MARKER_RE, '').trimEnd();
}

export function decodePhotosFromDescription(description: string): {
  description: string;
  photos: GeoPhoto[];
} {
  const match = description.match(MARKER_RE);
  if (!match) return { description, photos: [] };

  const clean = stripPhotoMarker(description);
  try {
    const json = atob(match[1]);
    const parsed: unknown = JSON.parse(json);
    if (!Array.isArray(parsed)) return { description: clean, photos: [] };
    return { description: clean, photos: parsed.filter(isGeoPhoto) };
  } catch (error) {
    console.error('Could not decode photo metadata:', error);
    return { description: clean, photos: [] };
  }
}

/** Read GPS coordinates embedded in a photo's EXIF data. */
export async function readExifGps(file: File): Promise<{ lat: number; lng: number } | null> {
  try {
    const gps = await exifr.gps(file);
    if (!gps) return null;

    const lat = gps.latitude ?? (gps as { lat?: number }).lat;
    const lng = gps.longitude ?? (gps as { lng?: number }).lng;
    if (isFiniteNumber(lat) && isFiniteNumber(lng)) return { lat, lng };
  } catch (error) {
    console.warn('EXIF GPS unavailable:', error);
  }
  return null;
}

/** Ask the device for its current position (user prompt). */
export function getDevicePosition(): Promise<{ lat: number; lng: number } | null> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resolve(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => resolve({ lat: position.coords.latitude, lng: position.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  });
}

/** Downscale and compress an image before uploading it. */
export function compressImage(file: File, maxDimension = 1600, quality = 0.82): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);

    image.onload = () => {
      try {
        const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
        const width = Math.max(1, Math.round(image.width * scale));
        const height = Math.max(1, Math.round(image.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext('2d');
        if (!context) throw new Error('Canvas is not supported in this browser');
        context.drawImage(image, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            if (blob) resolve(blob);
            else reject(new Error('Could not compress the selected photo'));
          },
          'image/jpeg',
          quality
        );
      } catch (error) {
        URL.revokeObjectURL(objectUrl);
        reject(error);
      }
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read the selected photo'));
    };

    image.src = objectUrl;
  });
}
