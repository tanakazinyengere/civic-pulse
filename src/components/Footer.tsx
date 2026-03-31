import { Zap, Heart, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';

const Footer = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <footer className="bg-card border-t">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Zap className="w-4 h-4 text-[hsl(var(--civic-cyan))]" />
              </div>
              <span className="font-heading font-bold text-foreground">{t('app.name')}</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Powering communities across Africa to speak up, step up, and make real change happen — one neighborhood at a time.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Navigate</p>
            <div className="space-y-2">
              <button onClick={() => navigate('/')} className="block text-sm text-foreground hover:text-primary transition-colors">Home</button>
              <button onClick={() => navigate('/pricing')} className="block text-sm text-foreground hover:text-primary transition-colors">{t('nav.pricing')}</button>
              <button onClick={() => navigate('/auth')} className="block text-sm text-foreground hover:text-primary transition-colors">{t('nav.login')} / {t('nav.signup')}</button>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">About</p>
            <div className="space-y-2">
              <a href="https://linkfly.to/tanksnash" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-foreground hover:text-primary transition-colors">
                Our Founder <ExternalLink className="w-3 h-3" />
              </a>
              <p className="text-xs text-muted-foreground">
                Built with <Heart className="w-3 h-3 inline text-[hsl(var(--civic-crimson))]" /> by Tanaka Zinyengere
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-4 border-t text-center">
          <p className="text-xs text-muted-foreground">
            {t('footer.copyright', { year: new Date().getFullYear().toString() })}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
