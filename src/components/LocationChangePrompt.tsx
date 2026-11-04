import { AnimatePresence, motion } from 'framer-motion';
import { MapPin, Navigation, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { formatCityCountry, type UserLocation } from '@/lib/userLocation';

interface LocationChangePromptProps {
  open: boolean;
  saved: UserLocation;
  detected: UserLocation;
  onUseDetected: () => void;
  onStay: () => void;
  onClose: () => void;
}

const LocationChangePrompt = ({
  open,
  saved,
  detected,
  onUseDetected,
  onStay,
  onClose,
}: LocationChangePromptProps) => {
  const { t } = useLanguage();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[1600] flex items-end justify-center bg-foreground/40 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={onClose}
          role="presentation"
        >
          <motion.div
            initial={{ y: 48, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 48, opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-t-3xl border bg-background shadow-2xl sm:rounded-3xl"
            style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="location-change-title"
          >
            <div className="flex items-start justify-between gap-3 px-5 pt-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Navigation className="h-5 w-5" />
              </span>
              <button
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label={t('common.close')}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-5 pb-1 pt-4">
              <h2 id="location-change-title" className="font-heading text-lg font-bold tracking-tight text-foreground">
                {t('location.changeTitle')}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {t('location.changeDesc', {
                  saved: formatCityCountry(saved),
                  current: formatCityCountry(detected),
                })}
              </p>
            </div>

            <div className="space-y-2 px-5 pb-4 pt-4">
              <div className="flex items-center gap-2 rounded-2xl border bg-card px-3 py-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {t('common.detected')}
                  </p>
                  <p className="truncate text-sm font-semibold text-foreground">{formatCityCountry(detected)}</p>
                </div>
              </div>

              <Button
                onClick={onUseDetected}
                size="lg"
                className="h-12 w-full rounded-2xl bg-foreground text-sm font-semibold text-background hover:bg-foreground/90"
              >
                {t('location.update', { city: detected.city })}
              </Button>
              <Button
                onClick={onStay}
                variant="outline"
                size="lg"
                className="h-12 w-full rounded-2xl text-sm font-semibold"
              >
                {t('location.stay', { city: saved.city })}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LocationChangePrompt;
