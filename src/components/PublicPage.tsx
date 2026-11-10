import { type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import BrandMark from '@/components/BrandMark';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import Footer from '@/components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';

interface PublicPageProps {
  children: ReactNode;
  /** Optional compact header title shown next to the mark. */
  eyebrow?: string;
}

const PublicPage = ({ children, eyebrow }: PublicPageProps) => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <header className="border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-2 px-4 sm:px-6">
          <button onClick={() => navigate('/')} className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-foreground text-background">
              <BrandMark className="h-5 w-5" />
            </span>
            <span className="font-heading text-base font-bold tracking-tight">Civic Pulse</span>
            {eyebrow && (
              <span className="hidden rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground sm:inline">
                {eyebrow}
              </span>
            )}
          </button>
          <div className="flex items-center gap-1.5">
            <LanguageSwitcher />
            <button
              onClick={() => navigate('/')}
              className="flex h-9 items-center gap-1.5 rounded-full border bg-card px-3 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t('common.back')}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">{children}</main>
      <Footer />
    </div>
  );
};

export default PublicPage;
