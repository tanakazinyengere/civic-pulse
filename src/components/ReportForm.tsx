import { useState, useRef } from 'react';
import { X, Camera, MapPin, Loader2, ImageIcon, LogIn, Navigation } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { type IssueCategory, categoryLabels, categoryIcons } from '@/lib/mockData';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { getStoredLocation } from '@/lib/userLocation';

interface ReportFormProps {
  open: boolean;
  onClose: () => void;
  onReportCreated?: () => void;
}

const categories: IssueCategory[] = ['sewage', 'pothole', 'streetlight', 'water', 'waste', 'other'];

interface PhotoWithGeo {
  dataUrl: string;
  lat: number | null;
  lng: number | null;
  timestamp: string;
}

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
            <span className="text-4xl mb-4 block">⚡</span>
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

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const addPhotos = (lat: number | null, lng: number | null) => {
      Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPhotos((prev) => [...prev, { dataUrl: reader.result as string, lat, lng, timestamp: new Date().toISOString() }]);
        };
        reader.readAsDataURL(file);
      });
    };

    try {
      if (!navigator.geolocation) {
        addPhotos(null, null);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (position) => {
          addPhotos(position.coords.latitude, position.coords.longitude);
          toast.success('Photo geotagged with your location! 📍');
        },
        () => {
          addPhotos(null, null);
          toast.info('Photo added without geotag — location access denied');
        }
      );
    } catch (err) {
      console.error('Geolocation unavailable:', err);
      addPhotos(null, null);
      toast.info('Photo added without geotag — location unavailable');
    }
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
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`);
            const data = await res.json();
            const addr = data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
            setLocation(addr);
          } catch {
            setLocation(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);
          }
          setGettingLocation(false);
          toast.success('📍 Got your location!');
        },
        () => {
          toast.error('Unable to get your location');
          setGettingLocation(false);
        }
      );
    } catch (err) {
      console.error('Geolocation unavailable:', err);
      toast.error('Unable to access location on this device');
      setGettingLocation(false);
    }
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

    // Use geo coordinates from GPS, or fall back to city center with a small random offset
    const lat = geoLat ?? (userLocation ? userLocation.lat + (Math.random() - 0.5) * 0.008 : null);
    const lng = geoLng ?? (userLocation ? userLocation.lng + (Math.random() - 0.5) * 0.008 : null);

    const { error } = await supabase.from('reports').insert({
      user_id: user.id,
      title: title.trim(),
      description: description.trim(),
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

    toast.success('Report submitted! Thank you for making a difference. 🎉');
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
              <h2 className="text-lg font-bold font-heading text-card-foreground">📋 Report a Concern</h2>
              <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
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
                      <span>{categoryIcons[cat]}</span>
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
                <label className="text-sm font-medium text-card-foreground">📍 Where is it?</label>
                <div className="flex gap-2">
                  <Input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Type address or use GPS →"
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
                <p className="text-xs text-muted-foreground">Photos get auto-geotagged with your GPS 📡</p>
                <div className="flex gap-3 flex-wrap">
                  {photos.map((photo, i) => (
                    <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border group">
                      <img src={photo.dataUrl} alt="" className="w-full h-full object-cover" />
                      {photo.lat && (
                        <div className="absolute bottom-0 left-0 right-0 bg-foreground/60 text-background text-[8px] px-1 py-0.5 flex items-center gap-0.5">
                          <MapPin className="w-2 h-2" />
                          {photo.lat.toFixed(2)}, {photo.lng?.toFixed(2)}
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => setPhotos(photos.filter((_, idx) => idx !== i))}
                        className="absolute top-1 right-1 w-5 h-5 bg-foreground/70 text-background rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-20 h-20 rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center gap-1 text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                  >
                    <ImageIcon className="w-5 h-5" />
                    <span className="text-[10px] font-medium">Add Photo</span>
                  </button>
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
              </div>

              <Button type="submit" className="w-full btn-action-amber rounded-xl" size="lg" disabled={submitting}>
                {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                📋 Submit Report
              </Button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ReportForm;
