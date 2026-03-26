import { MapPin, Plus, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HeaderProps {
  onReportClick: () => void;
  cityName?: string;
  countryName?: string;
  onChangeCity?: () => void;
}

const Header = ({ onReportClick, cityName, countryName, onChangeCity }: HeaderProps) => {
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
            {cityName ? (
              <button
                onClick={onChangeCity}
                className="flex items-center gap-1 text-xs text-primary-foreground/70 hover:text-primary-foreground/90 transition-colors"
              >
                <MapPin className="w-3 h-3" />
                {cityName}, {countryName}
                <ChevronDown className="w-3 h-3" />
              </button>
            ) : (
              <p className="text-xs text-primary-foreground/70">Report. Vote. Resolve.</p>
            )}
          </div>
        </div>
        <Button
          onClick={onReportClick}
          className="bg-primary-foreground/20 backdrop-blur-sm text-primary-foreground border border-primary-foreground/20 hover:bg-primary-foreground/30 gap-2"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Report Issue</span>
        </Button>
      </div>
    </header>
  );
};

export default Header;
