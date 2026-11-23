import { useCallback, useEffect, useRef, useState } from 'react';
import {
  X,
  Camera,
  MapPin,
  Loader2,
  Images,
  LogIn,
  Navigation,
  ClipboardList,
  Crosshair,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import CategoryIcon from '@/components/CategoryIcon';
import { type IssueCategory } from '@/lib/mockData';
import type { GeoPhoto } from '@/lib/mockData';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { formatCityCountry, getStoredLocation } from '@/lib/userLocation';
import { addLocalReport, blobToDataUrl } from '@/lib/localReports';
import {
  compressImage,
  encodeDescriptionWithPhotos,
  getDevicePosition,
  readExifGps,
} from '@/lib/photoMeta';
import { awardXp } from '@/lib/xp';
import { recordEngagement } from '@/lib/recommendations';

interface ReportFormProps {
  open: boolean;
  onClose: () => void;
  onReportCreated?: () => void;
}

const categories: IssueCategory[] = ['sewage', 'pothole', 'streetlight', 'water', 'waste', 'other'];
const MAX_PHOTOS = 4;
const MAX_DEMO_PHOTOS = 2;
const FIRST_REPORT_KEY = 'civicpulse_first_report_at';

interface PhotoWithGeo {
  id: string;
  file: File;
  dataUrl: string;
  lat: number | null;
  lng: number | null;
  timestamp: string;
  source: 'exif' | 'device' | 'city';
}

interface ReportLocation {
  lat: number;
  lng: number;
  label: string;
  source: 'device' | 'city';
}

interface NominatimAddress {
  house_number?: string;
  road?: string;
  pedestrian?: string;
  footway?: string;
  neighbourhood?: string;
  suburb?: string;
  city_district?: string;
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
  county?: string;
}

interface NominatimResponse {
  display_name?: string;
  address?: NominatimAddress;
}

/**
 * Nominatim's `display_name` can run to house number, street, suburb, county,
 * state, postcode and country. Turn that into the three parts a person would
 * actually say out loud, and fall back to the full label only when the address
 * breakdown is missing.
 */
const buildAddressLabel = (data: NominatimResponse): string | null => {
  const address = data.address;
  if (address) {
    const street = [address.house_number, address.road || address.pedestrian || address.footway]
      .filter(Boolean)
      .join(' ');
    const locality = address.suburb || address.neighbourhood || address.city_district;
    const city = address.city || address.town || address.village || address.municipality || address.county;
    const parts = [street, locality, city].filter(Boolean) as string[];
    const unique = parts.filter(
      (part, index) =>
        parts.findIndex((other) => other.toLowerCase() === part.toLowerCase()) === index
    );
    if (unique.length > 0) return unique.join(', ');
  }
  return data.display_name?.trim() || null;
};

const readFileAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Could not read that photo'));
    reader.readAsDataURL(file);
  });

// Reverse geocoding is rate-limited and the same coordinates are looked up more
// than once (form open, then each photo). Keep the last answers in memory.
const geocodeCache = new Map<string, string | null>();

const ReportForm = ({ open, onClose, onReportCreated }: ReportFormProps) => {
  const { user, profile, isDemo, updateDemoProfile } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const maxPhotos = isDemo ? MAX_DEMO_PHOTOS : MAX_PHOTOS;
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<IssueCategory>('sewage');
  const [reportLocation, setReportLocation] = useState<ReportLocation | null>(null);
  const [photos, setPhotos] = useState<PhotoWithGeo[]>([]);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [processingPhotos, setProcessingPhotos] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [anonymous, setAnonymous] = useState(false);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const submittingRef = useRef(false);
  const detectingRef = useRef(false);

  const reverseGeocode = useCallback(
    async (lat: number, lng: number): Promise<string | null> => {
      const cacheKey = `${lat.toFixed(5)},${lng.toFixed(5)},${language.code}`;
      if (geocodeCache.has(cacheKey)) return geocodeCache.get(cacheKey) ?? null;

      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=jsonv2&addressdetails=1&zoom=18&accept-language=${encodeURIComponent(language.code)}`,
          { headers: { Accept: 'application/json' } }
        );
        if (!response.ok) {
          geocodeCache.set(cacheKey, null);
          return null;
        }
        const data = (await response.json()) as NominatimResponse;
        const label = buildAddressLabel(data);
        geocodeCache.set(cacheKey, label);
        return label;
      } catch {
        geocodeCache.set(cacheKey, null);
        return null;
      }
    },
    [language.code]
  );

  const detectReportLocation = useCallback(async () => {
    if (detectingRef.current) return;
    detectingRef.current = true;
    setDetectingLocation(true);

    const device = await getDevicePosition();
    const stored = getStoredLocation();
    const coords = device ?? (stored ? { lat: stored.lat, lng: stored.lng } : null);

    if (!coords) {
      toast.info(t('report.locationUnavailable'));
      setDetectingLocation(false);
      detectingRef.current = false;
      return;
    }

    const fallbackLabel = stored
      ? formatCityCountry(stored)
      : `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`;

    const label = (await reverseGeocode(coords.lat, coords.lng)) ?? fallbackLabel;

    setReportLocation({
      lat: coords.lat,
      lng: coords.lng,
      label,
      source: device ? 'device' : 'city',
    });
    setDetectingLocation(false);
    detectingRef.current = false;
  }, [reverseGeocode, t]);

  useEffect(() => {
    if (!open) return;
    detectReportLocation();
  }, [open, detectReportLocation]);

  if (open && !user) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[2000] flex flex-col bg-background"
          role="dialog"
          aria-modal="true"
          aria-label={t('report.title')}
        >
          <div className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-3 border-b bg-background/95 px-3 backdrop-blur-xl">
            <button
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label={t('issue.back')}
            >
              <ArrowLeft className="h-5 w-5 rtl:rotate-180" />
            </button>
            <p className="min-w-0 flex-1 truncate font-heading text-sm font-bold text-foreground">
              {t('report.title')}
            </p>
          </div>

          <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto px-5 py-10">
            <div className="w-full max-w-md text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <LogIn className="h-6 w-6 text-primary" />
              </div>
              <h2 className="mb-2 font-heading text-xl font-bold text-card-foreground">{t('report.loginTitle')}</h2>
              <p className="mb-6 text-sm text-muted-foreground">{t('report.loginDesc')}</p>
              <div className="flex gap-3">
                <Button
                  onClick={() => {
                    onClose();
                    navigate('/auth');
                  }}
                  className="flex-1 gap-2"
                >
                  <LogIn className="h-4 w-4" /> {t('report.login')}
                </Button>
                <Button
                  onClick={() => {
                    onClose();
                    navigate('/auth');
                  }}
                  variant="secondary"
                  className="flex-1"
                >
                  {t('report.signup')}
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    );
  }

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []).slice(0, maxPhotos - photos.length);
    event.target.value = '';
    if (files.length === 0) return;

    setProcessingPhotos(true);
    let discovered: { lat: number; lng: number } | null = null;

    for (const file of files) {
      try {
        const dataUrl = await readFileAsDataUrl(file);

        // Photo GPS wins, then the location we already detected for the report.
        let coords = await readExifGps(file);
        let source: PhotoWithGeo['source'] = 'exif';

        if (!coords && reportLocation) {
          coords = { lat: reportLocation.lat, lng: reportLocation.lng };
          source = reportLocation.source;
        }

        if (!coords) {
          const stored = getStoredLocation();
          if (stored) {
            coords = { lat: stored.lat, lng: stored.lng };
            source = 'city';
          }
        }

        if (coords && !discovered) discovered = coords;

        setPhotos((prev) => [
          ...prev,
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            file,
            dataUrl,
            lat: coords?.lat ?? null,
            lng: coords?.lng ?? null,
            timestamp: new Date().toISOString(),
            source,
          },
        ]);

        if (coords) {
          toast.success(
            source === 'exif'
              ? 'Photo location read from its GPS data'
              : 'Photo pinned with your detected location'
          );
        } else {
          toast.info(t('report.locationUnavailable'));
        }
      } catch (error) {
        console.error('Photo processing error:', error);
        toast.error('That photo could not be added');
      }
    }

    // A photo's own GPS is more precise than the city centre. Adopt it when we
    // have no report pin yet, when the current pin is only the saved city, or
    // when the photo is clearly somewhere else.
    if (discovered) {
      const moved =
        !reportLocation ||
        reportLocation.source === 'city' ||
        Math.abs(reportLocation.lat - discovered.lat) > 0.0006 ||
        Math.abs(reportLocation.lng - discovered.lng) > 0.0006;

      if (moved) {
        const stored = getStoredLocation();
        const fallbackLabel = stored
          ? formatCityCountry(stored)
          : `${discovered.lat.toFixed(4)}, ${discovered.lng.toFixed(4)}`;
        const label =
          (await reverseGeocode(discovered.lat, discovered.lng)) ?? fallbackLabel;

        setReportLocation({
          lat: discovered.lat,
          lng: discovered.lng,
          label,
          source: 'device',
        });
      }
    }

    setProcessingPhotos(false);
  };

  const uploadPhotos = async (
    fallbackLat: number,
    fallbackLng: number
  ): Promise<{ uploaded: GeoPhoto[]; failed: number }> => {
    if (!user || photos.length === 0) return { uploaded: [], failed: 0 };

    const uploaded: GeoPhoto[] = [];
    let failed = 0;

    for (let index = 0; index < photos.length; index += 1) {
      const photo = photos[index];
      try {
        const blob = await compressImage(photo.file);
        const filename = `${user.id}/reports/${Date.now()}-${index}-${Math.random().toString(36).slice(2, 8)}.jpg`;
        const { absoluteUrl } = await api.uploads.image(blob, filename);
        uploaded.push({
          url: absoluteUrl,
          lat: photo.lat ?? fallbackLat,
          lng: photo.lng ?? fallbackLng,
          timestamp: photo.timestamp,
        });
      } catch (error) {
        console.error('Photo upload failed:', error);
        failed += 1;
      }
    }

    return { uploaded, failed };
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('sewage');
    setReportLocation(null);
    setPhotos([]);
    setAnonymous(false);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submittingRef.current) return;
    if (!title.trim() || !description.trim()) {
      toast.error(t('report.required'));
      return;
    }
    if (photos.length === 0) {
      toast.error(t('report.photoRequired'));
      return;
    }
    if (!user) return;

    const firstGeo = photos.find((photo) => photo.lat !== null && photo.lng !== null);
    const stored = getStoredLocation();
    const lat = firstGeo?.lat ?? reportLocation?.lat ?? stored?.lat ?? null;
    const lng = firstGeo?.lng ?? reportLocation?.lng ?? stored?.lng ?? null;

    if (lat === null || lng === null) {
      toast.error(t('report.locationUnavailable'));
      return;
    }

    const locationLabel =
      reportLocation?.label ||
      (stored ? formatCityCountry(stored) : `${lat.toFixed(4)}, ${lng.toFixed(4)}`);

    submittingRef.current = true;
    setSubmitting(true);

    const author = anonymous
      ? t('report.anonymous')
      : profile?.display_name || user.user_metadata?.display_name || user.email?.split('@')[0] || 'Resident';

    if (isDemo) {
      try {
        const storedPhotos: GeoPhoto[] = [];
        for (const photo of photos.slice(0, MAX_DEMO_PHOTOS)) {
          const blob = await compressImage(photo.file, 900, 0.62);
          const dataUrl = await blobToDataUrl(blob);
          storedPhotos.push({
            url: dataUrl,
            lat: photo.lat ?? lat,
            lng: photo.lng ?? lng,
            timestamp: photo.timestamp,
          });
        }

        addLocalReport({
          title: title.trim(),
          description: description.trim(),
          category,
          photos: storedPhotos,
          location: locationLabel,
          lat,
          lng,
          author,
          authorAvatar: author
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase())
            .join(''),
          city: stored?.city || profile?.city || '',
          country: stored?.country || profile?.country || '',
          userId: user.id,
        });

        const xpAward = awardXp(user.id, 'report', {
          textLength: title.trim().length + description.trim().length,
          photoCount: photos.length,
        });
        try {
          localStorage.setItem(FIRST_REPORT_KEY, new Date().toISOString());
        } catch {
          // ignore storage failures
        }
        recordEngagement({ userId: user.id, type: 'report', category });

        updateDemoProfile({ points: (Number(profile?.points) || 0) + xpAward.points });

        toast.success(`${t('report.savedLocally')} ${t('report.xpEarned', { points: String(xpAward.points) })}`);
        resetForm();
        onReportCreated?.();
        onClose();
      } catch (error) {
        console.error('Demo report failed:', error);
        toast.error(t('report.failed'));
      } finally {
        submittingRef.current = false;
        setSubmitting(false);
      }
      return;
    }

    try {
      const { uploaded, failed } = await uploadPhotos(lat, lng);
      const storedDescription = encodeDescriptionWithPhotos(description.trim(), uploaded);

      try {
        await api.reports.create({
          title: title.trim(),
          description: storedDescription,
          category,
          location: locationLabel,
          lat,
          lng,
          city: stored?.city || null,
          country: stored?.country || null,
        });
      } catch (error) {
        toast.error(t('report.failed'));
        console.error('Report insert error:', error);
        return;
      }

      const xpAward = awardXp(user.id, 'report', {
        textLength: title.trim().length + description.trim().length,
        photoCount: photos.length,
      });
      try {
        localStorage.setItem(FIRST_REPORT_KEY, new Date().toISOString());
      } catch {
        // ignore storage failures
      }
      recordEngagement({ userId: user.id, type: 'report', category });

      if (photos.length > 0 && uploaded.length === 0) {
        toast.warning('Report submitted, but the photos could not be uploaded.');
      } else if (failed > 0) {
        toast.warning(`Report submitted. ${failed} photo${failed === 1 ? '' : 's'} could not be uploaded.`);
      } else {
        toast.success(`${t('report.success')} ${t('report.xpEarned', { points: String(xpAward.points) })}`);
      }

      resetForm();
      onReportCreated?.();
      onClose();
    } catch (error) {
      console.error('Report submission failed:', error);
      toast.error(t('report.failed'));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const sourceLabel: Record<PhotoWithGeo['source'], string> = {
    exif: 'EXIF',
    device: 'GPS',
    city: 'City',
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[2000] flex flex-col bg-background"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
          role="dialog"
          aria-modal="true"
          aria-label={t('report.title')}
        >
            <div className="flex h-14 shrink-0 items-center gap-3 border-b bg-background/95 px-3 backdrop-blur-xl">
              <button
                onClick={onClose}
                className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label={t('issue.back')}
              >
                <ArrowLeft className="h-5 w-5 rtl:rotate-180" />
              </button>
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-heading text-sm font-bold text-foreground">{t('report.title')}</h2>
                <p className="truncate text-[10px] text-muted-foreground">{t('report.tabHint')}</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <div className="mx-auto w-full max-w-2xl space-y-5 px-4 pb-24 pt-5">
              {/* Category */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-card-foreground">{t('report.category')}</label>
                <div className="grid grid-cols-3 gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-all sm:text-sm ${
                        category === cat
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                      }`}
                    >
                      <CategoryIcon category={cat} className="h-4 w-4 shrink-0" />
                      <span className="truncate">{t(`category.${cat}`)}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-card-foreground">{t('report.headline')} *</label>
                <Input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder={t('report.headlinePlaceholder')}
                  className="bg-secondary/50"
                  maxLength={200}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-card-foreground">{t('report.story')} *</label>
                <Textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder={t('report.storyPlaceholder')}
                  className="min-h-[100px] bg-secondary/50"
                  maxLength={2000}
                />
              </div>

              {/* Detected location: automatic, not typed */}
              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-sm font-medium text-card-foreground">
                  <Crosshair className="h-4 w-4" /> {t('report.autoLocation')}
                </label>
                <div className="rounded-2xl border bg-secondary/40 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-card-foreground">
                        {detectingLocation ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                        )}
                        <span className="truncate">
                          {detectingLocation
                            ? t('report.detecting')
                            : reportLocation?.label || t('profile.locating')}
                        </span>
                      </p>
                      {reportLocation && !detectingLocation && (
                        <p className="mt-1 text-[10px] text-muted-foreground">
                          {reportLocation.lat.toFixed(4)}, {reportLocation.lng.toFixed(4)} ·{' '}
                          {t('report.locationReady')}
                        </p>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={detectReportLocation}
                      disabled={detectingLocation}
                      className="h-8 shrink-0 gap-1 rounded-full px-2.5 text-[10px]"
                    >
                      <Navigation className="h-3 w-3" />
                      {t('profile.refreshLocation')}
                    </Button>
                  </div>
                </div>
                <p className="text-[10px] text-muted-foreground">{t('report.geotagNote')}</p>
              </div>

              {/* Geotagged photos */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-card-foreground">
                  <Camera className="h-4 w-4" /> {t('report.photos')} *
                </label>
                <p className="text-xs text-muted-foreground">{t('report.photosHint')}</p>

                <div className="flex flex-wrap gap-3">
                  {photos.map((photo) => (
                    <div key={photo.id} className="group relative h-20 w-20 overflow-hidden rounded-lg border">
                      <img src={photo.dataUrl} alt="Report evidence preview" className="h-full w-full object-cover" />
                      {photo.lat !== null && photo.lng !== null && (
                        <div className="absolute inset-x-0 bottom-0 flex items-center gap-0.5 bg-foreground/60 px-1 py-0.5 text-[8px] text-background">
                          <MapPin className="h-2 w-2" />
                          {sourceLabel[photo.source]}
                        </div>
                      )}
                      <button
                        type="button"
                        aria-label={t('report.removePhoto')}
                        onClick={() => setPhotos(photos.filter((item) => item.id !== photo.id))}
                        className="absolute end-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-foreground/70 text-background opacity-0 transition-opacity focus:opacity-100 group-hover:opacity-100"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>

                {photos.length < maxPhotos && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      disabled={processingPhotos}
                      className="flex h-20 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
                    >
                      {processingPhotos ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <Camera className="h-5 w-5" />
                      )}
                      <span className="text-[10px] font-medium">{t('report.takePhoto')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => galleryInputRef.current?.click()}
                      disabled={processingPhotos}
                      className="flex h-20 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
                    >
                      {processingPhotos ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <Images className="h-5 w-5" />
                      )}
                      <span className="text-[10px] font-medium">{t('report.choosePhotos')}</span>
                    </button>
                  </div>
                )}

                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={handleImageUpload}
                />
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleImageUpload}
                />

                {photos.length > 0 && (
                  <p className="text-[10px] text-muted-foreground">
                    {t('report.photoCount', { count: String(photos.length), max: String(maxPhotos) })} ·{' '}
                    {t('report.geotagged', {
                      count: String(photos.filter((photo) => photo.lat !== null && photo.lng !== null).length),
                    })}
                  </p>
                )}
              </div>

              {/* Anonymous posting */}
              <label className="flex items-start gap-2.5 rounded-2xl border bg-secondary/30 p-3">
                <input
                  type="checkbox"
                  checked={anonymous}
                  onChange={(event) => setAnonymous(event.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-input"
                />
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-card-foreground">{t('report.anonymous')}</span>
                  <span className="mt-0.5 block text-[10px] leading-snug text-muted-foreground">
                    {t('report.anonymousHint')}
                  </span>
                </span>
              </label>

              <Button
                type="submit"
                className="w-full gap-2 rounded-xl bg-foreground text-background hover:bg-foreground/90"
                size="lg"
                disabled={submitting || processingPhotos || detectingLocation}
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ClipboardList className="h-4 w-4" />}
                {submitting ? t('report.submitting') : t('report.submit')}
              </Button>
              </div>
            </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ReportForm;
