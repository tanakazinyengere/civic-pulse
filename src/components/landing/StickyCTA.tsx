import { ArrowRight, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';

interface StickyCTAProps {
  onStart: () => void;
  onDonate: () => void;
}

const StickyCTA = ({ onStart, onDonate }: StickyCTAProps) => {
  const isMobile = useIsMobile();

  if (!isMobile) return null;

  return (
    <div className="sticky-cta flex gap-2">
      <Button onClick={onStart} className="flex-1 btn-action-amber gap-1 min-h-[44px] rounded-xl interactive-btn">
        Start Pulsing <ArrowRight className="w-4 h-4" />
      </Button>
      <Button onClick={onDonate} variant="outline" size="icon" className="min-h-[44px] min-w-[44px] rounded-xl border-[hsl(var(--civic-crimson))]/30 text-[hsl(var(--civic-crimson))]">
        <Heart className="w-4 h-4" />
      </Button>
    </div>
  );
};

export default StickyCTA;
