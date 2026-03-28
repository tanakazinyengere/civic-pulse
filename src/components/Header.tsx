import { MapPin, Plus, ChevronDown, LogOut, User, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import ThemeToggle from '@/components/ThemeToggle';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import CivicLevel from '@/components/CivicLevel';

interface HeaderProps {
  onReportClick: () => void;
  cityName?: string;
  countryName?: string;
  onChangeCity?: () => void;
}

const Header = ({ onReportClick, cityName, countryName, onChangeCity }: HeaderProps) => {
  const { user, isAdmin, isMunicipality, signOut, profile } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header className="civic-gradient sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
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
              <p className="text-xs text-primary-foreground/70">Voice. Advocate. Collaborate.</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <LanguageSwitcher />
          <ThemeToggle />
          
          {user ? (
            <>
              {(isAdmin || isMunicipality) && (
                <button
                  onClick={() => isAdmin && navigate('/admin')}
                  className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-full bg-primary-foreground/10 text-primary-foreground text-[10px] font-semibold hover:bg-primary-foreground/20 transition-colors"
                >
                  <Shield className="w-3 h-3" />
                  {isAdmin ? 'Admin' : 'Municipality'}
                </button>
              )}
              <button
                onClick={() => navigate('/civic-level')}
                className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-primary-foreground/10 text-primary-foreground text-xs hover:bg-primary-foreground/20 transition-colors"
              >
                <User className="w-3 h-3" />
                <span className="hidden sm:inline max-w-[80px] truncate">{profile?.display_name || 'User'}</span>
                {profile && <CivicLevel points={profile.points || 0} level={profile.level || 1} compact />}
              </button>
              <Button
                onClick={onReportClick}
                size="sm"
                className="bg-primary-foreground/20 backdrop-blur-sm text-primary-foreground border border-primary-foreground/20 hover:bg-primary-foreground/30 gap-1"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Report</span>
              </Button>
              <button
                onClick={handleSignOut}
                className="p-2 rounded-lg text-primary-foreground/60 hover:text-primary-foreground hover:bg-primary-foreground/10 transition-colors"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Button
                onClick={onReportClick}
                size="sm"
                className="bg-primary-foreground/20 backdrop-blur-sm text-primary-foreground border border-primary-foreground/20 hover:bg-primary-foreground/30 gap-1"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Report</span>
              </Button>
              <Button
                onClick={() => navigate('/auth')}
                size="sm"
                variant="secondary"
                className="gap-1"
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">Sign In</span>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
