import { useState, useRef } from 'react';
import { X, Camera, MapPin, Loader2, ImagePlus, LogIn, Navigation, ClipboardList, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import CategoryIcon from '@/components/CategoryIcon';
import { type IssueCategory, categoryLabels } from '@/lib/mockData';
import type { GeoPhoto } from '@/lib/mockData';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { getStoredLocation } from '@/lib/userLocation';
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
  const { user } = useAuth();
  const navigate = useNavigate();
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

  if (open && !user) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[2000] bg-foreground/40 backdrop-blur-sm flex items-end sm:items-center justify-center"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            className="bg-card w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl p-8 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
              <Zap className="w-6 h-6 text-primary" />
            </div>
            <h2 className="text-xl font-bold font-heading text-card-foreground mb-2">Ready to make a difference?</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Log in to report issues and rally your neighbors behind real change.
            </p>
            <div className="flex gap-3">
              <Button onClick={() => { onClose(); navigate('/auth?mode=login'); }} className="flex-1 gap-2">
                <LogIn className="w-4 h-4" /> Log In
              </Button>
              <Button onClick={() => { onClose(); navigate('/auth?mode=signup'); }} variant="secondary" className="flex-1">
                Sign Up
              </Button>
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    );
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).slice(0, MAX_PHOTOS - photos.length);
    e.target.value = '';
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
    try {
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
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`,
              { headers: { Accept: 'application/json' } }
            );
            const data = await res.json();
            const addr = data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
            setLocation(addr);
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
    } catch (err) {
      console.error('Geolocation unavailable:', err);
      toast.error('Unable to access location on this device');
      setGettingLocation(false);
    }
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (!user) return;

    setSubmitting(true);
    const userLocation = getStoredLocation();

    // Use GPS coordinates from the report, or fall back to the city center.
    const lat = geoLat ?? (userLocation ? userLocation.lat + (Math.random() - 0.5) * 0.008 : null);
    const lng = geoLng ?? (userLocation ? userLocation.lng + (Math.random() - 0.5) * 0.008 : null);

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

    setSubmitting(false);

    if (error) {
      toast.error('Failed to submit report. Please try again.');
      console.error('Report insert error:', error);
      return;
    }

    if (photos.length > 0 && uploaded.length === 0) {
      toast.warning('Report submitted, but the photos could not be uploaded.');
    } else if (failed > 0) {
      toast.warning(`Report submitted. ${failed} photo${failed === 1 ? '' : 's'} could not be uploaded.`);
    } else {
      toast.success('Report submitted. Thank you for making a difference!');
    }

    setTitle('');
    setDescription('');
    setCategory('sewage');
    setLocation('');
    setGeoLat(null);
    setGeoLng(null);
    setPhotos([]);
    onReportCreated?.();
    onClose();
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
          className="fixed inset-0 z-[2000] bg-foreground/40 backdrop-blur-sm flex items-end sm:items-center justify-center"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="bg-card w-full sm:max-w-lg sm:rounded-2xl rounded-t-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-5 border-b">
              <h2 className="text-lg font-bold font-heading text-card-foreground flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-primary" />
                Report a Concern
              </h2>
              <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors" aria-label="Close report form">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-5">
              {/* Category */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-card-foreground">What's the issue?</label>
                <div className="grid grid-cols-3 gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all
                        ${category === cat
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                        }`}
                    >
                      <CategoryIcon category={cat} className="w-4 h-4 shrink-0" />
                      <span className="truncate">{categoryLabels[cat]}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-card-foreground">Quick headline *</label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Burst pipe flooding Main St"
                  className="bg-secondary/50"
                  maxLength={200}
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-card-foreground">Tell the full story *</label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What did you see? How bad is it? Who's affected?"
                  className="min-h-[100px] bg-secondary/50"
                  maxLength={2000}
                />
              </div>

              {/* Location */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-card-foreground flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" /> Where is it?
                </label>
                <div className="flex gap-2">
                  <Input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Type address or use GPS"
                    className="bg-secondary/50"
                    maxLength={500}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleGetLocation}
                    disabled={gettingLocation}
                    className="shrink-0 gap-1.5"
                  >
                    {gettingLocation ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Navigation className="w-4 h-4" />
                    )}
                    <span className="hidden sm:inline text-xs">Use my location</span>
                  </Button>
                </div>
              </div>

              {/* Geotagged Photos */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-card-foreground flex items-center gap-2">
                  <Camera className="w-4 h-4" />
                  Snap some evidence
                </label>
                <p className="text-xs text-muted-foreground">
                  Photos are geotagged from EXIF GPS, or your device location, and pinned on the map.
                </p>
                <div className="flex gap-3 flex-wrap">
                  {photos.map((photo) => (
                    <div key={photo.id} className="relative w-20 h-20 rounded-lg overflow-hidden border group">
                      <img src={photo.dataUrl} alt="Report evidence preview" className="w-full h-full object-cover" />
                      {photo.lat !== null && photo.lng !== null && (
                        <div className="absolute bottom-0 left-0 right-0 bg-foreground/60 text-background text-[8px] px-1 py-0.5 flex items-center gap-0.5">
                          <MapPin className="w-2 h-2" />
                          {locationSourceLabel[photo.source]}
                        </div>
                      )}
                      <button
                        type="button"
                        aria-label="Remove photo"
                        onClick={() => setPhotos(photos.filter((p) => p.id !== photo.id))}
                        className="absolute top-1 right-1 w-5 h-5 bg-foreground/70 text-background rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {photos.length < MAX_PHOTOS && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={processingPhotos}
                      className="w-20 h-20 rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center gap-1 text-muted-foreground hover:border-primary hover:text-primary transition-colors disabled:opacity-50"
                    >
                      {processingPhotos ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <ImagePlus className="w-5 h-5" />
                      )}
                      <span className="text-[10px] font-medium">
                        {processingPhotos ? 'Adding' : 'Add Photo'}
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
                    {photos.length} of {MAX_PHOTOS} photos attached ·{' '}
                    {photos.filter((p) => p.lat !== null && p.lng !== null).length} geotagged
                  </p>
                )}
              </div>

              <Button type="submit" className="w-full btn-action-amber rounded-xl gap-2" size="lg" disabled={submitting || processingPhotos}>
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ClipboardList className="w-4 h-4" />}
                {submitting ? 'Submitting…' : 'Submit Report'}
              </Button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ReportForm;
