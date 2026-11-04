import { ArrowUp, Award, CheckCircle2, MapPin, Plus, TrendingUp } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const tiles = [
  { x: 4802, y: 4508, left: 0, top: 0 },
  { x: 4803, y: 4508, left: 50, top: 0 },
  { x: 4802, y: 4509, left: 0, top: 50 },
  { x: 4803, y: 4509, left: 50, top: 50 },
];

const AppPreview = () => {
  const { t } = useLanguage();

  return (
    <div className="relative mx-auto w-full max-w-[22rem] px-4 sm:px-0">
      <div className="pointer-events-none absolute inset-8 -z-10 rounded-[3rem] bg-[radial-gradient(circle_at_50%_20%,rgba(0,194,255,0.22),transparent_60%)] blur-2xl" />

      <div className="relative rounded-[2.6rem] border border-white/10 bg-[#0a1220] p-2 shadow-[0_45px_90px_-35px_rgba(2,15,35,0.65)]">
        <div className="relative overflow-hidden rounded-[2.1rem] bg-background">
          {/* Status bar */}
          <div className="flex items-center justify-between px-5 pb-1 pt-3 text-[9px] font-semibold text-foreground">
            <span>9:41</span>
            <span className="absolute left-1/2 top-2 h-4 w-20 -translate-x-1/2 rounded-full bg-[#0a1220]" />
            <span className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-foreground/70" />
              <span className="h-2 w-3 rounded-sm border border-foreground/60" />
            </span>
          </div>

          {/* App bar */}
          <div className="flex items-center justify-between px-4 py-2">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-foreground text-background">
                <svg viewBox="0 0 32 32" className="h-4 w-4" fill="none" aria-hidden="true">
                  <path
                    d="M4 17h5l2.2-6.5L15 24l3.2-10.5 2.3 6.5h7.5"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <div className="leading-tight">
                <p className="text-[11px] font-bold text-foreground">Civic Pulse</p>
                <p className="flex items-center gap-0.5 text-[8px] text-muted-foreground">
                  <MapPin className="h-2 w-2" /> {t('landing.preview.location')}
                </p>
              </div>
            </div>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-[9px] font-bold text-primary">
              CM
            </span>
          </div>

          {/* Map */}
          <div className="relative mx-3 h-40 overflow-hidden rounded-2xl border bg-[linear-gradient(140deg,#e8f1e8,#dbe8f2)]">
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

            <span className="absolute left-1.5 top-1.5 z-10 rounded-full bg-white/90 px-1.5 py-0.5 text-[7px] font-semibold text-slate-700 shadow-sm">
              {t('preview.live')}
            </span>

            <Marker className="left-[28%] top-[38%]" color="bg-rose-500" />
            <Marker className="left-[55%] top-[58%]" color="bg-amber-500" />
            <Marker className="left-[72%] top-[30%]" color="bg-emerald-500" />
            <Marker className="left-[42%] top-[72%]" color="bg-rose-500" />

            <div className="absolute bottom-1.5 left-1.5 z-10 flex items-center gap-1 rounded-md bg-white/80 px-1 py-0.5 text-[6px] text-slate-600">
              {t('preview.status', { open: '3', progress: '2', resolved: '1' })}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-1.5 px-3 pt-2.5">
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

          {/* Nearby report */}
          <div className="px-3 pt-2.5">
            <div className="mb-1 flex items-center justify-between">
              <p className="text-[9px] font-bold text-foreground">{t('landing.preview.reports')}</p>
              <span className="text-[7px] font-medium text-primary">{t('preview.seeAll')}</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border bg-card p-1.5">
              <img src={`${import.meta.env.BASE_URL}reports/water-supply.jpg`} alt="" className="h-9 w-9 rounded-lg object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[8px] font-semibold text-foreground">{t('preview.reportTitle')}</p>
                <p className="text-[7px] text-muted-foreground">
                  {t('preview.reportMeta', { distance: '0.8 km', votes: '89' })}
                </p>
              </div>
              <span className="flex items-center gap-0.5 rounded-md bg-primary/10 px-1 py-0.5 text-[7px] font-bold text-primary">
                <ArrowUp className="h-2 w-2" /> 89
              </span>
            </div>
          </div>

          {/* Civic rank */}
          <div className="mt-2 px-3">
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

          {/* Bottom nav */}
          <div className="mt-2.5 flex items-center justify-around border-t px-3 pb-3 pt-2">
            {[t('preview.navMap'), t('preview.navReports'), t('preview.navMissions'), t('preview.navRank')].map(
              (item, index) => (
                <span
                  key={item}
                  className={`flex flex-col items-center gap-0.5 text-[6px] font-medium ${
                    index === 0 ? 'text-primary' : 'text-muted-foreground'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${index === 0 ? 'bg-primary' : 'bg-muted-foreground/40'}`} />
                  {item}
                </span>
              )
            )}
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-slate-900">
              <Plus className="h-3 w-3" />
            </span>
          </div>
        </div>
      </div>

      {/* Floating cards */}
      <div className="absolute -right-3 top-28 hidden items-center gap-2 rounded-2xl border bg-card/95 px-3 py-2 shadow-lg backdrop-blur sm:flex">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
          <CheckCircle2 className="h-3.5 w-3.5" />
        </span>
        <div>
          <p className="text-[9px] font-bold text-foreground">{t('preview.verified')}</p>
          <p className="text-[8px] text-muted-foreground">{t('preview.earned', { points: '50' })}</p>
        </div>
      </div>

      <div className="absolute -left-4 bottom-24 hidden items-center gap-2 rounded-2xl border bg-card/95 px-3 py-2 shadow-lg backdrop-blur sm:flex">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-400/15 text-amber-600">
          <TrendingUp className="h-3.5 w-3.5" />
        </span>
        <div>
          <p className="text-[9px] font-bold text-foreground">
            {t('preview.rankCity', { city: 'Harare' })}
          </p>
          <p className="text-[8px] text-muted-foreground">{t('preview.ahead', { count: '128' })}</p>
        </div>
      </div>
    </div>
  );
};

const Marker = ({ className, color }: { className: string; color: string }) => (
  <span className={`absolute z-10 ${className}`}>
    <span className={`block h-3 w-3 rounded-full border-2 border-white ${color} shadow`} />
    <span className={`absolute inset-0 -z-10 animate-ping rounded-full ${color} opacity-30`} />
  </span>
);

export default AppPreview;
