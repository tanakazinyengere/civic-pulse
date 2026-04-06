import { MapPin, Plus, User, Shield, Zap, Settings, ChevronDown, HelpCircle, DollarSign, Mail, Heart, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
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
  const { user, isAdmin, isMunicipality, profile, signOut } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className="civic-gradient sticky top-0 z-50 border-b border-primary/20 backdrop-blur-md">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/')} className="flex items-center gap-3 group">
            <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-primary-foreground/20 backdrop-blur-sm">
              <Zap className="w-5 h-5 text-[hsl(var(--civic-cyan))]" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-primary-foreground font-heading tracking-tight group-hover:text-primary-foreground/90 transition-colors">
                {t('app.name')}
              </h1>
              {cityName ? (
                <p className="flex items-center gap-1 text-xs text-primary-foreground/70">
                  <MapPin className="w-3 h-3" />
                  {cityName}, {countryName}
                </p>
              ) : (
                <p className="text-xs text-primary-foreground/70">{t('app.tagline')}</p>
              )}
            </div>
          </button>
        </div>

        <div className="flex items-center gap-1">
          {/* Nav links */}
          <button
            onClick={() => navigate('/faq')}
            className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-full text-primary-foreground/70 text-xs hover:text-primary-foreground hover:bg-primary-foreground/10 transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            FAQ
          </button>
          <button
            onClick={() => navigate('/pricing')}
            className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-full text-primary-foreground/70 text-xs hover:text-primary-foreground hover:bg-primary-foreground/10 transition-colors"
          >
            <DollarSign className="w-3.5 h-3.5" />
            Pricing
          </button>
          <button
            onClick={() => navigate('/sponsors')}
            className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-full text-primary-foreground/70 text-xs hover:text-primary-foreground hover:bg-primary-foreground/10 transition-colors"
          >
            <Star className="w-3.5 h-3.5" />
            Sponsors
          </button>
          <button
            onClick={() => navigate('/contact')}
            className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-full text-primary-foreground/70 text-xs hover:text-primary-foreground hover:bg-primary-foreground/10 transition-colors"
          >
            <Mail className="w-3.5 h-3.5" />
            Contact
          </button>
          <LanguageSwitcher />
          <ThemeToggle />

          {/* Support heart */}
          <button
            onClick={() => navigate('/sponsors')}
            className="flex items-center justify-center w-8 h-8 rounded-full text-primary-foreground/60 hover:text-[hsl(var(--civic-crimson))] hover:bg-primary-foreground/10 transition-colors"
            title="Support the Mission"
          >
            <Heart className="w-4 h-4" />
          </button>
          
          {user ? (
            <>
              {(isAdmin || isMunicipality) && (
                <button
                  onClick={() => isAdmin && navigate('/admin')}
                  className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-full bg-primary-foreground/10 text-primary-foreground text-[10px] font-semibold hover:bg-primary-foreground/20 transition-colors"
                >
                  <Shield className="w-3 h-3" />
                  {isAdmin ? 'Admin' : t('auth.municipality')}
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
                  <div className="absolute right-0 top-full mt-2 w-48 liquid-glass rounded-2xl shadow-glass overflow-hidden z-50 liquid-chrome-border">
                    <div className="p-3 border-b border-border/50">
                      <p className="text-sm font-semibold text-card-foreground truncate">{profile?.display_name || 'User'}</p>
                      <p className="text-[10px] text-muted-foreground">Civic Advocate</p>
                    </div>
                    <div className="py-1">
                      <button onClick={() => { navigate('/profile'); setMenuOpen(false); }} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-foreground hover:bg-muted/50 transition-colors">
                        <User className="w-4 h-4 text-muted-foreground" /> Edit Profile
                      </button>
                      <button onClick={() => { navigate('/civic-level'); setMenuOpen(false); }} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-foreground hover:bg-muted/50 transition-colors">
                        <Zap className="w-4 h-4 text-muted-foreground" /> {t('nav.profile')}
                      </button>
                      <button onClick={() => { navigate('/pricing'); setMenuOpen(false); }} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-foreground hover:bg-muted/50 transition-colors">
                        <DollarSign className="w-4 h-4 text-muted-foreground" /> Go Pro
                      </button>
                      <button onClick={() => { navigate('/sponsors'); setMenuOpen(false); }} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-foreground hover:bg-muted/50 transition-colors">
                        <Star className="w-4 h-4 text-muted-foreground" /> Sponsors
                      </button>
                      {cityName && (
                        <button onClick={() => { onChangeCity?.(); setMenuOpen(false); }} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-foreground hover:bg-muted/50 transition-colors">
                          <MapPin className="w-4 h-4 text-muted-foreground" /> {t('nav.changeCity')}
                        </button>
                      )}
                      <div className="border-t border-border/50 mt-1 pt-1">
                        <button onClick={() => { signOut(); setMenuOpen(false); }} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-destructive hover:bg-muted/50 transition-colors">
                          <Settings className="w-4 h-4" /> Sign Out
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <Button
                onClick={onReportClick}
                size="sm"
                className="btn-action-amber gap-1 rounded-2xl min-h-[44px]"
                data-tip="report-btn"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">{t('nav.report')}</span>
              </Button>
            </>
          ) : (
            <>
              <Button
                onClick={() => navigate('/auth?mode=login')}
                size="sm"
                variant="secondary"
                className="gap-1 min-h-[44px] rounded-2xl"
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">{t('nav.login')}</span>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
