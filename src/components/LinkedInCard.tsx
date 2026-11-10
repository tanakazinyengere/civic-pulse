import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Linkedin, X, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BrandMark from '@/components/BrandMark';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';

const LinkedInCard = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const points = profile?.points || 0;
  const level = profile?.level || 1;
  const levelName = t(`level.${Math.min(Math.max(level, 1), 8)}`);
  const city = profile?.city || 'my city';
  const displayName = profile?.display_name || 'Civic Advocate';

  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined') return 'https://civicpulse.app';
    return window.location.origin;
  }, []);

  const postText = encodeURIComponent(
    `I'm officially a ${levelName} on Civic Pulse! Together with my community, we're making real change in ${city}. Join the movement → ${shareUrl}`
  );

  const shareToLinkedIn = () => {
    window.open(
      `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(
        `${displayName} - ${levelName} on Civic Pulse`
      )}&summary=${postText}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[2000] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm space-y-4"
          >
            {/* The Card */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1E3A8A] to-[#3B82F6] p-6 text-white shadow-2xl">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <BrandMark className="h-5 w-5 text-[#00F2FF]" />
                    <span className="text-sm font-bold tracking-tight">Civic Pulse</span>
                  </div>
                  <span className="text-[10px] uppercase tracking-widest text-white/60">Civic Leadership Card</span>
                </div>

                <div className="flex items-center gap-3 mb-4">
                  <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-xl font-bold">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-lg">{displayName}</p>
                    <p className="text-sm text-white/70">Civic Advocate</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-white/10 rounded-lg p-3 text-center">
                    <Award className="w-5 h-5 mx-auto mb-1 text-[#FFD700]" />
                    <p className="text-xs text-white/60">Level</p>
                    <p className="font-bold text-sm">{levelName}</p>
                  </div>
                  <div className="bg-white/10 rounded-lg p-3 text-center">
                    <BrandMark className="h-5 w-5 mx-auto mb-1 text-[#00F2FF]" />
                    <p className="text-xs text-white/60">Impact Points</p>
                    <p className="font-bold text-sm">{points.toLocaleString()}</p>
                  </div>
                </div>

                <p className="text-[10px] text-white/40 text-center">{shareUrl.replace(/^https?:\/\//, '')} • Voice. Advocate. Collaborate.</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <Button onClick={shareToLinkedIn} className="flex-1 gap-2 bg-[#0077B5] hover:bg-[#006097] text-white">
                <Linkedin className="w-4 h-4" /> Post to LinkedIn
              </Button>
              <Button onClick={onClose} variant="outline" size="icon" aria-label="Close">
                <X className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LinkedInCard;
