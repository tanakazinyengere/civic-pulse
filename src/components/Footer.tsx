import { Zap, Heart, ExternalLink, Mail, Phone, Shield, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';

const Footer = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <footer className="liquid-glass border-t">
      <div className="container mx-auto px-4 sm:px-10 py-8 max-w-5xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-2xl bg-primary/10 flex items-center justify-center">
                <Zap className="w-4 h-4 text-[hsl(var(--civic-cyan))]" />
              </div>
              <span className="font-heading font-bold text-foreground">{t('app.name')}</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Powering communities across Africa to report, rally, and make real change happen — one neighborhood at a time.
            </p>
            <p className="text-xs text-muted-foreground">
              Created by <span className="font-semibold text-foreground">Tanaka Zinyengere</span>
            </p>
            <a href="https://linkfly.to/tanksnash" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline">
              Meet the Founder <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Navigate</p>
            <div className="space-y-2">
              <button onClick={() => navigate('/')} className="block text-sm text-foreground hover:text-primary transition-colors">Home</button>
              <button onClick={() => navigate('/pricing')} className="block text-sm text-foreground hover:text-primary transition-colors">{t('nav.pricing')}</button>
              <button onClick={() => navigate('/faq')} className="block text-sm text-foreground hover:text-primary transition-colors">FAQ</button>
              <button onClick={() => navigate('/sponsors')} className="block text-sm text-foreground hover:text-primary transition-colors">Sponsors</button>
              <button onClick={() => navigate('/contact')} className="block text-sm text-foreground hover:text-primary transition-colors">Contact</button>
              <button onClick={() => navigate('/auth')} className="block text-sm text-foreground hover:text-primary transition-colors">{t('nav.login')} / {t('nav.signup')}</button>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Contact</p>
            <div className="space-y-2">
              <a href="mailto:tanakazinyengere2@gmail.com" className="flex items-center gap-1.5 text-sm text-foreground hover:text-primary transition-colors">
                <Mail className="w-3.5 h-3.5 text-muted-foreground" /> tanakazinyengere2@gmail.com
              </a>
              <a href="https://linkfly.to/tanksnash" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-foreground hover:text-primary transition-colors">
                <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" /> linkfly.to/tanksnash
              </a>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Legal</p>
            <div className="space-y-2">
              <button onClick={() => navigate('/privacy')} className="block text-sm text-foreground hover:text-primary transition-colors">Privacy Policy</button>
              <button onClick={() => navigate('/terms')} className="block text-sm text-foreground hover:text-primary transition-colors">Terms of Service</button>
              <a href="https://linkfly.to/tanksnash" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-foreground hover:text-primary transition-colors">
                Our Founder <ExternalLink className="w-3 h-3" />
              </a>
              <p className="text-xs text-muted-foreground">
                Built with <Heart className="w-3 h-3 inline text-[hsl(var(--civic-crimson))]" /> by Tanaka Zinyengere
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-4 border-t flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            {t('footer.copyright', { year: new Date().getFullYear().toString() })}
          </p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
            <button onClick={() => navigate('/contact')} className="hover:text-foreground transition-colors">Contact Support</button>
            <span>•</span>
            <button onClick={() => navigate('/terms')} className="hover:text-foreground transition-colors">Terms</button>
            <span>•</span>
            <button onClick={() => navigate('/privacy')} className="hover:text-foreground transition-colors">Privacy</button>
            <span>•</span>
            <span className="flex items-center gap-1"><Lock className="w-3 h-3" /> SSL Encrypted</span>
            <span>•</span>
            <span className="flex items-center gap-1"><Shield className="w-3 h-3" /> RLS Protected</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
