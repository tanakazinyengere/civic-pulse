import { MapPin, Plus, LogOut, User, Shield, Zap, Settings, Users, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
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
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  // Close menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className="civic-gradient sticky top-0 z-50 border-b border-primary/20">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/')} className="flex items-center gap-3 group">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary-foreground/20 backdrop-blur-sm">
              <Zap className="w-5 h-5 text-[hsl(var(--civic-cyan))]" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-primary-foreground font-heading tracking-tight group-hover:text-primary-foreground/90 transition-colors">
                CivicaPulse
              </h1>
              {cityName ? (
                <p className="flex items-center gap-1 text-xs text-primary-foreground/70">
                  <MapPin className="w-3 h-3" />
                  {cityName}, {countryName}
                </p>
              ) : (
                <p className="text-xs text-primary-foreground/70">Speak Up. Step Up. Power Up.</p>
              )}
            </div>
          </button>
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

              {/* Profile dropdown */}
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-primary-foreground/10 text-primary-foreground text-xs hover:bg-primary-foreground/20 transition-colors"
                >
                  <User className="w-3 h-3" />
                  <span className="hidden sm:inline max-w-[80px] truncate">{profile?.display_name || 'User'}</span>
                  {profile && <CivicLevel points={profile.points || 0} level={profile.level || 1} compact />}
                  <ChevronDown className="w-3 h-3" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-card border rounded-xl shadow-xl overflow-hidden z-50">
                    <div className="p-3 border-b">
                      <p className="text-sm font-semibold text-card-foreground truncate">{profile?.display_name || 'User'}</p>
                      <p className="text-[10px] text-muted-foreground">Civic Advocate</p>
                    </div>
                    <div className="py-1">
                      <button onClick={() => { navigate('/civic-level'); setMenuOpen(false); }} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors">
                        <User className="w-4 h-4 text-muted-foreground" /> My Profile
                      </button>
                      <button onClick={() => { navigate('/pricing'); setMenuOpen(false); }} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors">
                        <Settings className="w-4 h-4 text-muted-foreground" /> Settings & Plans
                      </button>
                      {cityName && (
                        <button onClick={() => { onChangeCity?.(); setMenuOpen(false); }} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors">
                          <MapPin className="w-4 h-4 text-muted-foreground" /> Change City
                        </button>
                      )}
                      <div className="border-t my-1" />
                      <button onClick={() => { handleSignOut(); setMenuOpen(false); }} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-destructive hover:bg-muted transition-colors">
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <Button
                onClick={onReportClick}
                size="sm"
                className="btn-action-amber gap-1 rounded-lg"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Speak Up!</span>
              </Button>
            </>
          ) : (
            <>
              <Button
                onClick={() => navigate('/auth?mode=login')}
                size="sm"
                variant="secondary"
                className="gap-1"
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">Log In</span>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
