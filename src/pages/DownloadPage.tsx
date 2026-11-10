import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Apple,
  ArrowRight,
  CheckCircle2,
  Download as DownloadIcon,
  Info,
  Monitor,
  Smartphone,
} from 'lucide-react';
import PublicPage from '@/components/PublicPage';
import BrandMark from '@/components/BrandMark';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DownloadPage = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [tried, setTried] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalled(standalone);

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = async () => {
    if (!promptEvent) {
      setTried(true);
      return;
    }
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === 'accepted') setInstalled(true);
    setPromptEvent(null);
  };

  return (
    <PublicPage eyebrow={t('download.eyebrow')}>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-[2rem] border bg-[#07111f] p-7 text-white sm:p-10"
      >
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyan-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-amber-400/10 blur-3xl" />

        <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-cyan-300 ring-1 ring-white/15">
                <BrandMark className="h-7 w-7" />
              </span>
              <div>
                <p className="font-heading text-lg font-bold leading-none">Civic Pulse</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-white/45">{t('download.eyebrow')}</p>
              </div>
            </div>
            <h1
              className="mt-5 font-heading font-bold leading-[1.05] tracking-[-0.03em]"
              style={{ fontSize: 'clamp(1.9rem, 4.4vw, 2.8rem)' }}
            >
              {t('download.title')}
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/65">{t('download.body')}</p>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center">
              <Button
                onClick={install}
                size="lg"
                disabled={installed}
                className="h-12 gap-2 rounded-2xl bg-white px-6 text-sm font-bold text-slate-900 hover:bg-white/90"
              >
                <DownloadIcon className="h-4 w-4" />
                {installed ? t('download.installed') : t('download.install')}
              </Button>
              <Button
                onClick={() => navigate('/dashboard')}
                variant="outline"
                className="h-12 gap-2 rounded-2xl border-white/20 bg-transparent px-5 text-sm font-semibold text-white hover:bg-white/10"
              >
                {t('nav.home')}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            {tried && !promptEvent && !installed && (
              <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-amber-200/80">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {t('download.unavailable')}
              </p>
            )}
            <p className="mt-3 text-[11px] text-white/40">{t('download.note')}</p>
          </div>

          <div className="grid gap-2.5">
            {[t('download.perks.1'), t('download.perks.2'), t('download.perks.3')].map((perk) => (
              <div key={perk} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <p className="text-xs font-medium leading-relaxed text-white/75">{perk}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {[
          { icon: Apple, title: t('download.ios.title'), body: t('download.ios.body') },
          { icon: Smartphone, title: t('download.android.title'), body: t('download.android.body') },
          { icon: Monitor, title: t('download.desktop.title'), body: t('download.desktop.body') },
        ].map((item, index) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.1 + index * 0.06 }}
            className="rounded-2xl border bg-card p-5"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <item.icon className="h-4 w-4" />
            </span>
            <p className="mt-3 text-sm font-bold text-foreground">{item.title}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{item.body}</p>
          </motion.div>
        ))}
      </div>

      <div className="mt-3 flex items-start gap-3 rounded-2xl border border-dashed bg-muted/40 p-5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-background text-muted-foreground">
          <Smartphone className="h-4 w-4" />
        </span>
        <div>
          <p className="text-xs font-bold text-foreground">{t('download.native.title')}</p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{t('download.native.body')}</p>
        </div>
      </div>
    </PublicPage>
  );
};

export default DownloadPage;
