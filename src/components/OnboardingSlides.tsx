import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Camera, Check, MapPin, Navigation, TrendingUp, Users } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface OnboardingSlidesProps {
  onDone: () => void;
}

const OnboardingSlides = ({ onDone }: OnboardingSlidesProps) => {
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);

  const slides = [
    { title: t('onboarding.s1.title'), desc: t('onboarding.s1.desc') },
    { title: t('onboarding.s2.title'), desc: t('onboarding.s2.desc') },
    { title: t('onboarding.s3.title'), desc: t('onboarding.s3.desc') },
  ];

  const isLast = index === slides.length - 1;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[9998] flex flex-col bg-background"
      style={{
        paddingTop: 'max(1rem, env(safe-area-inset-top))',
        paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Civic Pulse"
    >
      <div className="mx-auto flex w-full max-w-md items-center justify-between px-5">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-foreground text-background">
            <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
              <path
                d="M4 17h5l2.2-6.5L15 24l3.2-10.5 2.3 6.5h7.5"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="font-heading text-sm font-bold tracking-tight text-foreground">Civic Pulse</span>
        </div>
        <button
          type="button"
          onClick={onDone}
          className="rounded-full px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          {t('onboarding.skip')}
        </button>
      </div>

      <div className="flex flex-1 items-center overflow-y-auto py-4">
        <div className="mx-auto w-full max-w-md px-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
            >
              <div className="relative mb-8 overflow-hidden rounded-[2rem] border bg-card p-6 shadow-[0_30px_80px_-40px_rgba(15,23,42,0.45)]">
                <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-primary/10 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-amber-400/10 blur-2xl" />
                <div className="relative">
                  {index === 0 && <ReportVisual />}
                  {index === 1 && <NeighboursVisual />}
                  {index === 2 && <RankVisual />}
                </div>
              </div>

              <div className="text-center">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  {t('onboarding.step', { current: String(index + 1), total: String(slides.length) })}
                </p>
                <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-foreground" style={{ fontSize: 'clamp(1.4rem, 5vw, 1.8rem)' }}>
                  {slides[index].title}
                </h2>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  {slides[index].desc}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="mx-auto w-full max-w-md px-5">
        <div className="mb-5 flex items-center justify-center gap-2">
          {slides.map((_, dot) => (
            <button
              key={dot}
              type="button"
              aria-label={`Go to slide ${dot + 1}`}
              onClick={() => setIndex(dot)}
              className={`h-1.5 rounded-full transition-all ${
                dot === index ? 'w-7 bg-foreground' : 'w-1.5 bg-border hover:bg-muted-foreground/50'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-3">
          {index > 0 && (
            <button
              type="button"
              onClick={() => setIndex((value) => Math.max(0, value - 1))}
              className="h-12 rounded-2xl px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {t('back')}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (isLast) onDone();
              else setIndex((value) => Math.min(slides.length - 1, value + 1));
            }}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-foreground text-sm font-semibold text-background transition-transform active:scale-[0.99]"
          >
            {isLast ? t('onboarding.start') : t('onboarding.next')}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const ReportVisual = () => (
  <div className="space-y-3">
    <div className="relative overflow-hidden rounded-2xl">
      <img src={`${import.meta.env.BASE_URL}reports/pothole.jpg`} alt="" className="h-36 w-full object-cover" />
      <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[10px] font-medium text-white backdrop-blur">
        <MapPin className="h-3 w-3" /> Live location
      </span>
    </div>
    <div className="rounded-2xl border bg-background/80 p-3">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/15 text-amber-600">
          <Camera className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-foreground">Dangerous pothole on Main St</p>
          <p className="text-[10px] text-muted-foreground">Geotagged · 2 photos · just now</p>
        </div>
        <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9px] font-semibold text-emerald-600">
          Ready
        </span>
      </div>
    </div>
  </div>
);

const NeighboursVisual = () => (
  <div className="space-y-4">
    <div className="flex items-center justify-between">
      <div className="flex -space-x-2">
        {['CM', 'TN', 'AK', 'BO'].map((initials, i) => (
          <span
            key={initials}
            className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-card text-[10px] font-bold text-white ${
              ['bg-sky-500', 'bg-amber-500', 'bg-emerald-500', 'bg-rose-500'][i]
            }`}
          >
            {initials}
          </span>
        ))}
        <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-card bg-muted text-[10px] font-bold text-muted-foreground">
          +18
        </span>
      </div>
      <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-1 text-[10px] font-semibold text-primary">
        <Users className="h-3 w-3" /> 24
      </span>
    </div>
    <div className="space-y-2 rounded-2xl border bg-background/80 p-3">
      {[
        { label: 'Water outage in Ward 4', value: 82 },
        { label: 'Broken streetlight cluster', value: 54 },
      ].map((row) => (
        <div key={row.label} className="space-y-1">
          <div className="flex items-center justify-between text-[10px]">
            <span className="truncate font-medium text-foreground">{row.label}</span>
            <span className="text-muted-foreground">{row.value}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-gradient-to-r from-primary to-cyan-400" style={{ width: `${row.value}%` }} />
          </div>
        </div>
      ))}
    </div>
  </div>
);

const RankVisual = () => (
  <div className="space-y-3">
    <div className="flex items-center gap-3 rounded-2xl border bg-background/80 p-3">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 font-heading text-sm font-bold text-primary">
        You
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-foreground">Chipo Moyo</p>
        <p className="text-[10px] text-muted-foreground">Neighbourhood Champion</p>
      </div>
      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
        <TrendingUp className="h-3.5 w-3.5" /> 1,240 XP
      </span>
    </div>
    <div className="space-y-1.5">
      {[
        { name: 'Tendai N.', xp: '980', place: 2 },
        { name: 'Amina K.', xp: '870', place: 3 },
        { name: 'Bongani O.', xp: '640', place: 4 },
      ].map((row) => (
        <div key={row.name} className="flex items-center gap-3 rounded-xl px-3 py-2">
          <span className="w-4 text-[10px] font-bold text-muted-foreground">#{row.place}</span>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-[9px] font-bold text-muted-foreground">
            {row.name.slice(0, 2).toUpperCase()}
          </span>
          <span className="flex-1 truncate text-[11px] font-medium text-foreground">{row.name}</span>
          <span className="text-[10px] font-semibold text-muted-foreground">{row.xp} XP</span>
        </div>
      ))}
    </div>
    <div className="flex items-center justify-center gap-1.5 text-[10px] font-medium text-muted-foreground">
      <Check className="h-3 w-3 text-emerald-500" /> Earned for verified reports
      <Navigation className="ml-2 h-3 w-3" /> Your city only
    </div>
  </div>
);

export default OnboardingSlides;
