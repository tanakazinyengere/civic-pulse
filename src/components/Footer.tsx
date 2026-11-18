import { useNavigate } from 'react-router-dom';
import BrandMark from '@/components/BrandMark';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';

const Footer = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user } = useAuth();

  const home = () => navigate(user ? '/dashboard' : '/');

  return (
    <footer className="border-t bg-background">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="space-y-4">
            <button onClick={home} className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-foreground text-background">
                <BrandMark className="h-5 w-5" />
              </span>
              <span className="font-heading text-base font-bold tracking-tight text-foreground">{t('app.name')}</span>
            </button>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">{t('footer.tagline')}</p>

            <div className="flex items-center gap-2 pt-1">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                {t('footer.partner')}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#0a2a66] text-[10px] font-black text-white">
                  A
                </span>
                <span className="font-heading text-sm font-bold tracking-tight text-foreground">
                  Afri<span className="text-[#0a2a66] dark:text-sky-400">PRIME</span>
                </span>
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {t('footer.product')}
            </p>
            <div className="flex flex-col items-start gap-2">
              <button onClick={home} className="text-sm text-foreground transition-colors hover:text-primary">
                {t('footer.home')}
              </button>
              <button
                onClick={() => navigate('/organisations')}
                className="text-sm text-foreground transition-colors hover:text-primary"
              >
                {t('nav.organisations')}
              </button>
              <button
                onClick={() => navigate('/campaigns')}
                className="text-sm text-foreground transition-colors hover:text-primary"
              >
                {t('nav.campaigns')}
              </button>
              <button
                onClick={() => navigate('/events')}
                className="text-sm text-foreground transition-colors hover:text-primary"
              >
                {t('nav.events')}
              </button>
              <button
                onClick={() => navigate(user ? '/dashboard' : '/#how')}
                className="text-sm text-foreground transition-colors hover:text-primary"
              >
                {t('footer.about')}
              </button>
              <button onClick={() => navigate('/pricing')} className="text-sm text-foreground transition-colors hover:text-primary">
                {t('nav.pricing')}
              </button>
              {user && (
                <button
                  onClick={() => navigate('/dashboard')}
                  className="text-sm text-foreground transition-colors hover:text-primary"
                >
                  {t('nav.leaderboard')}
                </button>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {t('footer.company')}
            </p>
            <div className="flex flex-col items-start gap-2">
              <button onClick={() => navigate('/sponsors')} className="text-sm text-foreground transition-colors hover:text-primary">
                {t('nav.sponsors')}
              </button>
              <button onClick={() => navigate('/faq')} className="text-sm text-foreground transition-colors hover:text-primary">
                {t('footer.faq')}
              </button>
              <button onClick={() => navigate('/officers')} className="text-sm text-foreground transition-colors hover:text-primary">
                {t('nav.officer')}
              </button>
              <button onClick={() => navigate('/officers/apply')} className="text-sm text-foreground transition-colors hover:text-primary">
                {t('nav.officerApply')}
              </button>
              {user && (
                <button onClick={() => navigate('/profile')} className="text-sm text-foreground transition-colors hover:text-primary">
                  {t('profile.title')}
                </button>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {t('footer.legal')}
            </p>
            <div className="flex flex-col items-start gap-2">
              <button onClick={() => navigate('/privacy')} className="text-sm text-foreground transition-colors hover:text-primary">
                {t('footer.privacy')}
              </button>
              <button onClick={() => navigate('/terms')} className="text-sm text-foreground transition-colors hover:text-primary">
                {t('footer.terms')}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t pt-5 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-muted-foreground">
            {t('footer.rights', { year: new Date().getFullYear().toString() })}
          </p>
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            {t('footer.partner')} AfriPRIME
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
