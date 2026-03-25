import { MapPin, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HeaderProps {
  onReportClick: () => void;
}

const Header = ({ onReportClick }: HeaderProps) => {
  return (
    <header className="civic-gradient sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary-foreground/20 backdrop-blur-sm">
            <MapPin className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-primary-foreground font-heading tracking-tight">
              CivicPulse
            </h1>
            <p className="text-xs text-primary-foreground/70">Report. Vote. Resolve.</p>
          </div>
        </div>
        <Button
          onClick={onReportClick}
          className="bg-primary-foreground/20 backdrop-blur-sm text-primary-foreground border border-primary-foreground/20 hover:bg-primary-foreground/30 gap-2"
        >
          <Plus className="w-4 h-4" />
          Report Issue
        </Button>
      </div>
    </header>
  );
};

export default Header;
