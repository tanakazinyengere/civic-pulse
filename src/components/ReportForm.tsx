import { useState, useRef } from 'react';
import { X, Camera, MapPin, Loader2, ImagePlus, LogIn, Navigation, ClipboardList, Zap } from 'lucide-react';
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
import { supabase } from '@/integrations/supabase/client';
import { getStoredLocation } from '@/lib/userLocation';
import { addLocalReport, blobToDataUrl } from '@/lib/localReports';
import {
  compressImage,
  encodeDescriptionWithPhotos,
  getDevicePosition,
  readExifGps,
} from '@/lib/photoMeta';

interface ReportFormProps {
  open: boolean;
  onClose: () => void;
  onReportCreated?: () => void;
}

const categories: IssueCategory[] = ['sewage', 'pothole', 'streetlight', 'water', 'waste', 'other'];
const MAX_PHOTOS = 4;
const MAX_DEMO_PHOTOS = 2;

interface PhotoWithGeo {
  id: string;
  file: File;
  dataUrl: string;
  lat: number | null;
  lng: number | null;
  timestamp: string;
  source: 'exif' | 'device' | 'report' | 'city';
}

const readFileAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Could not read that photo'));
    reader.readAsDataURL(file);
  });

const ReportForm = ({ open, onClose, onReportCreated }: ReportFormProps) => {
  const { user, profile, isDemo, updateDemoProfile } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const maxPhotos = isDemo ? MAX_DEMO_PHOTOS : MAX_PHOTOS;
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<IssueCategory>('sewage');
  const [location, setLocation] = useState('');
  const [geoLat, setGeoLat] = useState<number | null>(null);
  const [geoLng, setGeoLng] = useState<number | null>(null);
  const [photos, setPhotos] = useState<PhotoWithGeo[]>([]);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [processingPhotos, setProcessingPhotos] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const submittingRef = useRef(false);

  if (open && !user) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[2000] flex items-end justify-center bg-foreground/40 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            className="max-h-[90dvh] w-full overflow-y-auto rounded-t-2xl bg-card p-7 text-center shadow-2xl sm:max-w-md sm:rounded-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Zap className="h-6 w-6 text-primary" />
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
          </motion.div>
        </motion.div>
      </AnimatePresence>
    );
  }

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []).slice(0, maxPhotos - photos.length);
    event.target.value = '';
    if (files.length === 0) return;

    setProcessingPhotos(true);

    for (const file of files) {
      try {
        const dataUrl = await readFileAsDataUrl(file);

        let coords = await readExifGps(file);
        let source: PhotoWithGeo['source'] = 'exif';

        if (!coords) {
          coords = await getDevicePosition();
          source = 'device';
        }

        if (!coords && geoLat !== null && geoLng !== null) {
          coords = { lat: geoLat, lng: geoLng };
          source = 'report';
        }

        if (!coords) {
          const stored = getStoredLocation();
          if (stored) {
            coords = { lat: stored.lat, lng: stored.lng };
            source = 'city';
          }
        }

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
              ? 'Photo geotagged from its EXIF location'
              : 'Photo geotagged with your current location'
          );
        } else {
          toast.info('Photo added without a geotag — location is unavailable');
        }
      } catch (error) {
        console.error('Photo processing error:', error);
        toast.error('That photo could not be added');
      }
    }

    setProcessingPhotos(false);
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }
    setGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setGeoLat(lat);
        setGeoLng(lng);
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`,
            { headers: { Accept: 'application/json' } }
          );
          const data = await response.json();
          setLocation(data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`);
        } catch {
          setLocation(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);
        }
        setGettingLocation(false);
        toast.success('Location added to your report');
      },
      () => {
        toast.error('Unable to get your location');
        setGettingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const uploadPhotos = async (
    fallbackLat: number | null,
    fallbackLng: number | null
  ): Promise<{ uploaded: GeoPhoto[]; failed: number }> => {
    if (!user || photos.length === 0) return { uploaded: [], failed: 0 };

    const uploaded: GeoPhoto[] = [];
    let failed = 0;

    for (let index = 0; index < photos.length; index += 1) {
      const photo = photos[index];
      try {
        const blob = await compressImage(photo.file);
        const path = `${user.id}/reports/${Date.now()}-${index}-${Math.random().toString(36).slice(2, 8)}.jpg`;
        const { error } = await supabase.storage.from('avatars').upload(path, blob, {
          contentType: 'image/jpeg',
          cacheControl: '3600',
          upsert: false,
        });
        if (error) throw error;

        const { data } = supabase.storage.from('avatars').getPublicUrl(path);
        uploaded.push({
          url: data.publicUrl,
          lat: photo.lat ?? fallbackLat ?? 0,
          lng: photo.lng ?? fallbackLng ?? 0,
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
    setLocation('');
    setGeoLat(null);
    setGeoLng(null);
    setPhotos([]);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submittingRef.current) return;
    if (!title.trim() || !description.trim()) {
      toast.error(t('report.required'));
      return;
    }
    if (!user) return;

    submittingRef.current = true;
    setSubmitting(true);
    const userLocation = getStoredLocation();

    // Use GPS coordinates from the report, or fall back to the city center.
    const lat = geoLat ?? (userLocation ? userLocation.lat + (Math.random() - 0.5) * 0.008 : null);
    const lng = geoLng ?? (userLocation ? userLocation.lng + (Math.random() - 0.5) * 0.008 : null);

    if (isDemo) {
      try {
        const storedPhotos: GeoPhoto[] = [];
        for (const photo of photos.slice(0, MAX_DEMO_PHOTOS)) {
          const blob = await compressImage(photo.file, 900, 0.62);
          const dataUrl = await blobToDataUrl(blob);
          storedPhotos.push({
            url: dataUrl,
            lat: photo.lat ?? lat ?? 0,
            lng: photo.lng ?? lng ?? 0,
            timestamp: photo.timestamp,
          });
        }

        addLocalReport({
          title: title.trim(),
          description: description.trim(),
          category,
          photos: storedPhotos,
          location: location.trim() || (userLocation ? `${userLocation.city}, ${userLocation.country}` : 'Your area'),
          lat: lat ?? userLocation?.lat ?? 0,
          lng: lng ?? userLocation?.lng ?? 0,
          author: profile?.display_name || user.user_metadata?.display_name || 'Civic Hero',
          authorAvatar: (profile?.display_name || user.user_metadata?.display_name || 'Civic Hero')
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part: string) => part[0]?.toUpperCase())
            .join(''),
          city: userLocation?.city || profile?.city || '',
          country: userLocation?.country || profile?.country || '',
          userId: user.id,
        });

        updateDemoProfile({ points: (Number(profile?.points) || 0) + 50 });

        toast.success(t('report.savedLocally'));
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

      const { error } = await supabase.from('reports').insert({
        user_id: user.id,
        title: title.trim(),
        description: storedDescription,
        category,
        location: location.trim() || null,
        lat,
        lng,
        city: userLocation?.city || null,
        country: userLocation?.country || null,
      });

      if (error) {
        toast.error(t('report.failed'));
        console.error('Report insert error:', error);
        return;
      }

      if (photos.length > 0 && uploaded.length === 0) {
        toast.warning('Report submitted, but the photos could not be uploaded.');
      } else if (failed > 0) {
        toast.warning(`Report submitted. ${failed} photo${failed === 1 ? '' : 's'} could not be uploaded.`);
      } else {
        toast.success(t('report.success'));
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

  const locationSourceLabel: Record<PhotoWithGeo['source'], string> = {
    exif: 'EXIF',
    device: 'GPS',
    report: 'Report pin',
    city: 'City',
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[2000] flex items-end justify-center bg-foreground/40 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-card shadow-2xl sm:max-w-lg sm:rounded-2xl"
            style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={t('report.title')}
          >
            <div className="flex shrink-0 items-center justify-between border-b p-4 sm:p-5">
              <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-card-foreground">
                <ClipboardList className="h-5 w-5 text-primary" />
                {t('report.title')}
              </h2>
              <button
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label={t('common.close')}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-4 sm:p-5">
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

              {/* Location */}
              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-sm font-medium text-card-foreground">
                  <MapPin className="h-4 w-4" /> {t('report.location')}
                </label>
                <div className="flex gap-2">
                  <Input
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder={t('report.locationPlaceholder')}
                    className="min-w-0 bg-secondary/50"
                    maxLength={500}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleGetLocation}
                    disabled={gettingLocation}
                    className="shrink-0 gap-1.5 px-3"
                    aria-label={t('report.useLocation')}
                  >
                    {gettingLocation ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Navigation className="h-4 w-4" />
                    )}
                    <span className="hidden text-xs sm:inline">{t('report.useLocation')}</span>
                  </Button>
                </div>
              </div>

              {/* Geotagged Photos */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-card-foreground">
                  <Camera className="h-4 w-4" /> {t('report.photos')}
                </label>
                <p className="text-xs text-muted-foreground">{t('report.photosHint')}</p>
                <div className="flex flex-wrap gap-3">
                  {photos.map((photo) => (
                    <div key={photo.id} className="group relative h-20 w-20 overflow-hidden rounded-lg border">
                      <img src={photo.dataUrl} alt="Report evidence preview" className="h-full w-full object-cover" />
                      {photo.lat !== null && photo.lng !== null && (
                        <div className="absolute bottom-0 left-0 right-0 flex items-center gap-0.5 bg-foreground/60 px-1 py-0.5 text-[8px] text-background">
                          <MapPin className="h-2 w-2" />
                          {locationSourceLabel[photo.source]}
                        </div>
                      )}
                      <button
                        type="button"
                        aria-label={t('report.removePhoto')}
                        onClick={() => setPhotos(photos.filter((item) => item.id !== photo.id))}
                        className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-foreground/70 text-background opacity-0 transition-opacity focus:opacity-100 group-hover:opacity-100"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  {photos.length < maxPhotos && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={processingPhotos}
                      className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
                    >
                      {processingPhotos ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
                      <span className="text-[10px] font-medium">
                        {processingPhotos ? t('report.adding') : t('report.addPhoto')}
                      </span>
                    </button>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  capture="environment"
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

              <Button
                type="submit"
                className="w-full gap-2 rounded-xl bg-foreground text-background hover:bg-foreground/90"
                size="lg"
                disabled={submitting || processingPhotos}
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ClipboardList className="h-4 w-4" />}
                {submitting ? t('report.submitting') : t('report.submit')}
              </Button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ReportForm;
