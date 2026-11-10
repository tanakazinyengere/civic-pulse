import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUp,
  Award,
  Check,
  CheckCircle2,
  ChevronRight,
  MessageCircle,
  Send,
  TrendingUp,
} from 'lucide-react';
import BrandMark from '@/components/BrandMark';
import { useLanguage } from '@/contexts/LanguageContext';

const screens = ['map', 'detail', 'comments'] as const;
type Screen = (typeof screens)[number];

const tiles = [
  { x: 4802, y: 4508, left: 0, top: 0 },
  { x: 4803, y: 4508, left: 50, top: 0 },
  { x: 4802, y: 4509, left: 0, top: 50 },
  { x: 4803, y: 4509, left: 50, top: 50 },
];

const demoComments = [
  { initials: 'CM', name: 'Community Member', time: '1h', text: 'Same here since Monday. The whole block is dry.' },
  { initials: 'LR', name: 'Local Resident', time: '48m', text: 'Council truck was on the street this morning.' },
  { initials: 'TN', name: 'Thandi N.', time: '12m', text: 'Backing this so it stays on the map.' },
];

const AppPreview = () => {
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);
  const screen = screens[index];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((value) => (value + 1) % screens.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-[21rem] px-4 sm:px-0">
      <div className="pointer-events-none absolute inset-8 -z-10 rounded-[3rem] bg-[radial-gradient(circle_at_50%_20%,rgba(0,194,255,0.22),transparent_60%)] blur-2xl" />

      <div className="relative rounded-[2.6rem] border border-white/10 bg-[#0a1220] p-2 shadow-[0_45px_90px_-35px_rgba(2,15,35,0.65)]">
        <div className="relative flex h-[34rem] flex-col overflow-hidden rounded-[2.1rem] bg-background">
          {/* Status bar */}
          <div className="relative flex shrink-0 items-center justify-between px-5 pb-1 pt-3 text-[9px] font-semibold text-foreground">
            <span>9:41</span>
            <span className="absolute left-1/2 top-2 h-4 w-20 -translate-x-1/2 rounded-full bg-[#0a1220]" />
            <span className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-foreground/70" />
              <span className="h-2 w-3 rounded-sm border border-foreground/60" />
            </span>
          </div>

          {/* App bar */}
          <div className="flex shrink-0 items-center justify-between px-4 py-2">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-foreground text-background">
                <BrandMark className="h-4 w-4" />
              </span>
              <div className="leading-tight">
                <p className="text-[11px] font-bold text-foreground">Civic Pulse</p>
                <p className="flex items-center gap-0.5 text-[8px] text-muted-foreground">
                  {t('landing.preview.location')}
                </p>
              </div>
            </div>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-[9px] font-bold text-primary">
              CM
            </span>
          </div>

          <div className="relative min-h-0 flex-1 overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              {screen === 'map' && <MapScreen key="map" />}
              {screen === 'detail' && <DetailScreen key="detail" />}
              {screen === 'comments' && <CommentsScreen key="comments" />}
            </AnimatePresence>
          </div>

          {/* Screen progress + bottom nav */}
          <div className="shrink-0 border-t px-3 pb-3 pt-2">
            <div className="mb-2 flex items-center justify-center gap-1.5">
              {screens.map((item, itemIndex) => (
                <span
                  key={item}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    itemIndex === index ? 'w-5 bg-primary' : 'w-1.5 bg-border'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center justify-around">
              {[
                { label: t('preview.navMap'), active: screen === 'map' },
                { label: t('preview.navReports'), active: screen === 'detail' },
                { label: t('preview.navMissions'), active: false },
                { label: t('preview.navRank'), active: false },
              ].map((item) => (
                <span
                  key={item.label}
                  className={`flex flex-col items-center gap-1 text-[6px] font-medium ${
                    item.active ? 'text-primary' : 'text-muted-foreground'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${item.active ? 'bg-primary' : 'bg-muted-foreground/40'}`}
                  />
                  {item.label}
                </span>
              ))}
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-400 text-slate-900 shadow">
                <span className="text-sm font-semibold leading-none">+</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Floating cards */}
      <motion.div
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -right-3 top-28 hidden items-center gap-2 rounded-2xl border bg-card/95 px-3 py-2 shadow-lg backdrop-blur sm:flex"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
          <CheckCircle2 className="h-3.5 w-3.5" />
        </span>
        <div>
          <p className="text-[9px] font-bold text-foreground">{t('preview.verified')}</p>
          <p className="text-[8px] text-muted-foreground">{t('preview.earned', { points: '50' })}</p>
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [0, 5, 0] }}
        transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -left-4 bottom-24 hidden items-center gap-2 rounded-2xl border bg-card/95 px-3 py-2 shadow-lg backdrop-blur sm:flex"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-400/15 text-amber-600">
          <TrendingUp className="h-3.5 w-3.5" />
        </span>
        <div>
          <p className="text-[9px] font-bold text-foreground">{t('preview.rankCity', { city: 'Harare' })}</p>
          <p className="text-[8px] text-muted-foreground">{t('preview.ahead', { count: '128' })}</p>
        </div>
      </motion.div>
    </div>
  );
};

const Screen = ({ children }: { children: React.ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, x: 24 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -24 }}
    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
    className="absolute inset-0 flex flex-col"
  >
    {children}
  </motion.div>
);

const MapScreen = () => {
  const { t } = useLanguage();

  return (
    <Screen>
      <div className="relative mx-3 h-40 shrink-0 overflow-hidden rounded-2xl border bg-[linear-gradient(140deg,#e8f1e8,#dbe8f2)]">
        <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 opacity-90">
          {tiles.map((tile) => (
            <img
              key={`${tile.x}-${tile.y}`}
              src={`https://tile.openstreetmap.org/13/${tile.x}/${tile.y}.png`}
              alt=""
              loading="eager"
              className="h-full w-full object-cover"
              onError={(event) => {
                (event.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
          ))}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/20 via-transparent to-transparent" />

        <motion.div
          className="absolute inset-x-0 top-0 z-20 h-10 bg-gradient-to-b from-sky-300/40 to-transparent"
          animate={{ y: [-40, 160, -40] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />

        <span className="absolute left-1.5 top-1.5 z-30 rounded-full bg-white/90 px-1.5 py-0.5 text-[7px] font-semibold text-slate-700 shadow-sm">
          {t('preview.live')}
        </span>

        <Marker className="left-[28%] top-[38%]" color="bg-rose-500" />
        <Marker className="left-[55%] top-[58%]" color="bg-amber-500" />
        <Marker className="left-[72%] top-[30%]" color="bg-emerald-500" />
        <span className="absolute left-[43%] top-[68%] z-20">
          <span className="block h-3 w-3 rounded-full border-2 border-white bg-sky-500 shadow" />
          <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-sky-500 opacity-40" />
        </span>
      </div>

      <div className="grid shrink-0 grid-cols-3 gap-1.5 px-3 pt-2.5">
        {[
          { label: t('status.open'), value: 3, color: 'text-rose-500' },
          { label: t('status.inProgress'), value: 2, color: 'text-amber-500' },
          { label: t('status.resolved'), value: 1, color: 'text-emerald-500' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border bg-card px-2 py-1.5">
            <p className={`text-sm font-bold leading-none ${stat.color}`}>{stat.value}</p>
            <p className="mt-1 truncate text-[7px] font-medium text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="shrink-0 px-3 pt-2.5">
        <div className="mb-1 flex items-center justify-between">
          <p className="text-[9px] font-bold text-foreground">{t('landing.preview.reports')}</p>
          <span className="text-[7px] font-medium text-primary">{t('preview.seeAll')}</span>
        </div>
        <motion.div
          animate={{ scale: [1, 1.015, 1] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          className="flex items-center gap-2 rounded-xl border bg-card p-1.5"
        >
          <img
            src={`${import.meta.env.BASE_URL}reports/water-supply.jpg`}
            alt=""
            className="h-9 w-9 rounded-lg object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[8px] font-semibold text-foreground">{t('preview.reportTitle')}</p>
            <p className="text-[7px] text-muted-foreground">
              {t('preview.reportMeta', { distance: '0.8 km', votes: '89' })}
            </p>
          </div>
          <span className="flex items-center gap-0.5 rounded-md bg-primary/10 px-1 py-0.5 text-[7px] font-bold text-primary">
            <ArrowUp className="h-2 w-2" /> 89
          </span>
        </motion.div>
      </div>

      <div className="shrink-0 px-3 pt-2">
        <div className="flex items-center gap-2 rounded-xl bg-[#0b1526] px-2.5 py-2 text-white">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10">
            <Award className="h-3.5 w-3.5 text-amber-400" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[8px] font-semibold">{t('preview.rankTitle')}</p>
            <p className="text-[6px] text-white/50">{t('preview.rankMeta', { level: '4', points: '1,240' })}</p>
          </div>
          <span className="flex items-center gap-0.5 text-[7px] font-bold text-amber-300">
            <TrendingUp className="h-2 w-2" /> #1
          </span>
        </div>
      </div>
    </Screen>
  );
};

const DetailScreen = () => {
  const { t } = useLanguage();

  const steps = [
    { label: t('preview.stepReported'), done: true },
    { label: t('preview.stepSeen'), done: true },
    { label: t('preview.stepFixing'), done: true },
    { label: t('preview.stepFixed'), done: false },
  ];

  return (
    <Screen>
      <div className="flex shrink-0 items-center gap-1.5 px-3 pb-1.5">
        <ArrowLeft className="h-3 w-3 text-muted-foreground" />
        <span className="text-[8px] font-semibold text-muted-foreground">{t('preview.backToReports')}</span>
      </div>

      <div className="mx-3 overflow-hidden rounded-2xl border bg-card">
        <div className="relative h-24">
          <img
            src={`${import.meta.env.BASE_URL}reports/water-supply.jpg`}
            alt=""
            className="h-full w-full object-cover"
          />
          <span className="absolute left-1.5 top-1.5 rounded-full bg-amber-500 px-1.5 py-0.5 text-[7px] font-bold text-white shadow">
            {t('status.inProgress')}
          </span>
        </div>
        <div className="p-2.5">
          <p className="text-[10px] font-bold leading-snug text-foreground">{t('preview.reportTitle')}</p>
          <p className="mt-0.5 flex items-center gap-0.5 text-[7px] text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-primary/60" />
            {t('preview.detailMeta')}
          </p>

          <div className="mt-2 flex gap-1.5">
            <span className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-foreground py-1.5 text-[8px] font-bold text-background">
              <ArrowUp className="h-2.5 w-2.5" /> {t('preview.upvote')} · 89
            </span>
            <span className="flex flex-1 items-center justify-center gap-1 rounded-lg border py-1.5 text-[8px] font-bold text-foreground">
              <MessageCircle className="h-2.5 w-2.5" /> {t('preview.commentCount', { count: '24' })}
            </span>
          </div>
        </div>
      </div>

      <div className="mx-3 mt-2 rounded-2xl border bg-card p-2.5">
        <p className="mb-2 flex items-center gap-1 text-[8px] font-bold uppercase tracking-wide text-muted-foreground">
          <TrendingUp className="h-2.5 w-2.5 text-primary" />
          {t('preview.progress')}
        </p>
        <div className="space-y-1.5">
          {steps.map((step, stepIndex) => (
            <div key={step.label} className="flex items-center gap-2">
              <span
                className={`flex h-3.5 w-3.5 items-center justify-center rounded-full text-[7px] ${
                  step.done ? 'bg-emerald-500 text-white' : 'border border-dashed text-muted-foreground'
                }`}
              >
                {step.done ? <Check className="h-2 w-2" /> : stepIndex + 1}
              </span>
              <span
                className={`text-[8px] font-medium ${
                  step.done ? 'text-foreground' : 'text-muted-foreground'
                }`}
              >
                {step.label}
              </span>
              {stepIndex < steps.length - 1 && <span className="ms-auto h-px flex-1 bg-border" />}
            </div>
          ))}
        </div>
      </div>

      <div className="mx-3 mt-2 flex items-center gap-2 rounded-xl bg-emerald-500/10 px-2.5 py-2 text-emerald-700">
        <Sparkle />
        <p className="text-[8px] font-semibold">{t('preview.watchNote')}</p>
      </div>
    </Screen>
  );
};

const CommentsScreen = () => {
  const { t } = useLanguage();

  return (
    <Screen>
      <div className="flex shrink-0 items-center justify-between px-3 pb-1.5">
        <div className="flex items-center gap-1.5">
          <ArrowLeft className="h-3 w-3 text-muted-foreground" />
          <span className="text-[8px] font-semibold text-muted-foreground">{t('preview.backToReports')}</span>
        </div>
        <span className="text-[7px] font-medium text-primary">{t('preview.seeAll')}</span>
      </div>

      <div className="mx-3 flex shrink-0 items-center gap-2 rounded-2xl border bg-card p-2">
        <img
          src={`${import.meta.env.BASE_URL}reports/water-supply.jpg`}
          alt=""
          className="h-8 w-8 rounded-lg object-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[8px] font-bold text-foreground">{t('preview.reportTitle')}</p>
          <p className="flex items-center gap-0.5 text-[7px] text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
            {t('preview.peopleTalking', { count: '24' })}
          </p>
        </div>
        <ChevronRight className="h-3 w-3 text-muted-foreground" />
      </div>

      <div className="mt-2 flex min-h-0 flex-1 flex-col gap-1.5 overflow-hidden px-3">
        {demoComments.map((comment, commentIndex) => (
          <motion.div
            key={comment.name}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + commentIndex * 0.12, duration: 0.3 }}
            className="rounded-xl border bg-card p-2"
          >
            <div className="flex items-center gap-1.5">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary/10 text-[6px] font-bold text-primary">
                {comment.initials}
              </span>
              <span className="text-[7px] font-semibold text-foreground">{comment.name}</span>
              <span className="text-[6px] text-muted-foreground">· {comment.time}</span>
            </div>
            <p className="mt-1 text-[8px] leading-snug text-muted-foreground">{comment.text}</p>
          </motion.div>
        ))}
      </div>

      <div className="mx-3 mt-2 mb-1 flex shrink-0 items-center gap-1.5 rounded-full border bg-card px-2 py-1.5">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-[7px] font-bold text-primary">
          CM
        </span>
        <span className="flex-1 truncate text-[8px] text-muted-foreground">{t('preview.commentPlaceholder')}</span>
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-foreground text-background">
          <Send className="h-2.5 w-2.5" />
        </span>
      </div>
    </Screen>
  );
};

const Marker = ({ className, color }: { className: string; color: string }) => (
  <span className={`absolute z-20 ${className}`}>
    <span className={`block h-3 w-3 rounded-full border-2 border-white ${color} shadow`} />
    <span className={`absolute inset-0 -z-10 animate-ping rounded-full ${color} opacity-30`} />
  </span>
);

const Sparkle = () => (
  <svg viewBox="0 0 16 16" className="h-3 w-3 shrink-0" fill="currentColor" aria-hidden="true">
    <path d="M8 1.5 9.4 6 14 7.5 9.4 9 8 13.5 6.6 9 2 7.5 6.6 6 8 1.5Z" />
  </svg>
);

export default AppPreview;
