import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Building2,
  Clock3,
  Flame,
  Loader2,
  MapPin,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import PublicPage from '@/components/PublicPage';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { api } from '@/lib/api';

type Insights = Awaited<ReturnType<typeof api.officer.insights>>;

const formatHours = (value: number | null) => {
  if (value === null || Number.isNaN(value)) return '—';
  if (value < 1) return '<1h';
  if (value < 48) return `${Math.round(value)}h`;
  return `${Math.round(value / 24)}d`;
};

const formatWeek = (value: string) => {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const labelize = (value: string) =>
  value.replace(/[_-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

const OfficerInsights = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { t } = useLanguage();

  const [data, setData] = useState<Insights | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setFailed(false);
    try {
      setData(await api.officer.insights());
    } catch {
      setFailed(true);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  const maxTrend = useMemo(
    () =>
      Math.max(
        1,
        ...(data?.trend ?? []).flatMap((point) => [point.created, point.resolved])
      ),
    [data]
  );
  const maxCategory = useMemo(
    () => Math.max(1, ...(data?.categories ?? []).map((item) => item.total)),
    [data]
  );

  return (
    <PublicPage eyebrow={t('officer.eyebrow')}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <button
            onClick={() => navigate('/officers')}
            className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t('officer.insights.back')}
          </button>
          <h1
            className="font-heading font-bold tracking-[-0.03em] text-foreground"
            style={{ fontSize: 'clamp(1.8rem, 4.5vw, 2.6rem)' }}
          >
            {t('officer.insights.title')}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {t('officer.insights.body')}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => void load()}
          disabled={loading}
          className="h-8 gap-1.5 rounded-full px-3 text-[11px] font-semibold"
        >
          {loading ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <RefreshCw className="h-3 w-3" />
          )}
          {t('officer.insights.refresh')}
        </Button>
      </div>

      {authLoading || loading ? (
        <div className="mt-6 h-64 animate-pulse rounded-[1.5rem] border bg-card" />
      ) : !user ? (
        <div className="mt-6 rounded-[1.5rem] border bg-card p-8 text-center shadow-sm">
          <ShieldCheck className="mx-auto h-8 w-8 text-muted-foreground" />
          <h2 className="mt-3 font-heading text-lg font-bold text-foreground">
            {t('officer.insights.signInTitle')}
          </h2>
          <Button
            onClick={() => navigate('/auth?mode=login&returnTo=/officers/insights')}
            className="mt-4 h-10 gap-2 rounded-2xl px-4 text-sm font-semibold"
          >
            {t('officer.apply.signIn')}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      ) : failed || !data ? (
        <div className="mt-6 rounded-[1.5rem] border bg-card p-8 text-center shadow-sm">
          <BarChart3 className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">{t('officer.insights.failed')}</p>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mt-6 space-y-4"
        >
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { key: 'total', label: t('officer.insights.total'), value: data.totals.total },
              { key: 'open', label: t('officer.insights.open'), value: data.totals.open },
              { key: 'resolved', label: t('officer.insights.resolved'), value: data.totals.resolved },
              {
                key: 'resolution',
                label: t('officer.insights.medianResolution'),
                value: formatHours(data.resolution.medianHours),
              },
            ].map((stat) => (
              <div key={stat.key} className="rounded-2xl border bg-card p-3 shadow-sm">
                <p className="text-xl font-bold text-foreground">{stat.value}</p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-[1.5rem] border bg-card p-4 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  {t('officer.insights.trend')}
                </h2>
                <div className="flex items-center gap-3 text-[10px] font-semibold text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-primary" />
                    {t('officer.insights.created')}
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    {t('officer.insights.resolvedSeries')}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex h-40 items-end gap-2">
                {data.trend.map((point) => (
                  <div key={point.week} className="flex flex-1 flex-col items-center gap-1">
                    <div className="flex h-32 w-full items-end justify-center gap-0.5">
                      <div
                        className="w-1/3 rounded-t bg-primary/80"
                        style={{ height: `${Math.max(3, (point.created / maxTrend) * 100)}%` }}
                        title={`${point.created} created`}
                      />
                      <div
                        className="w-1/3 rounded-t bg-emerald-500/80"
                        style={{ height: `${Math.max(3, (point.resolved / maxTrend) * 100)}%` }}
                        title={`${point.resolved} resolved`}
                      />
                    </div>
                    <span className="text-[9px] text-muted-foreground">{formatWeek(point.week)}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-[1.5rem] border bg-card p-4 shadow-sm">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <Flame className="h-4 w-4 text-orange-500" />
                {t('officer.insights.hotspots')}
              </h2>
              {data.hotspots.length === 0 ? (
                <p className="mt-3 text-xs text-muted-foreground">{t('officer.insights.empty')}</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {data.hotspots.map((hotspot) => (
                    <li
                      key={`${hotspot.city}-${hotspot.location}`}
                      className="flex items-start justify-between gap-2 rounded-xl border bg-muted/30 px-3 py-2"
                    >
                      <span className="min-w-0">
                        <span className="flex items-center gap-1 text-xs font-semibold text-foreground">
                          <MapPin className="h-3 w-3 shrink-0 text-muted-foreground" />
                          <span className="truncate">{hotspot.location}</span>
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {hotspot.city} · {hotspot.total} {t('officer.insights.reports')}
                        </span>
                      </span>
                      <span className="shrink-0 rounded-full bg-orange-500/10 px-2 py-0.5 text-[10px] font-semibold text-orange-700 dark:text-orange-300">
                        {hotspot.open} {t('officer.insights.openLower')}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-[1.5rem] border bg-card p-4 shadow-sm">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <BarChart3 className="h-4 w-4 text-primary" />
                {t('officer.insights.categories')}
              </h2>
              {data.categories.length === 0 ? (
                <p className="mt-3 text-xs text-muted-foreground">{t('officer.insights.empty')}</p>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {data.categories.slice(0, 7).map((category) => (
                    <li key={category.category}>
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-medium text-foreground">
                          {labelize(category.category)}
                        </span>
                        <span className="text-muted-foreground">
                          {category.total} · {category.resolved} {t('officer.insights.resolvedLower')}
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary/70"
                          style={{ width: `${(category.total / maxCategory) * 100}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-[1.5rem] border bg-card p-4 shadow-sm">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <Building2 className="h-4 w-4 text-primary" />
                {t('officer.insights.departments')}
              </h2>
              {data.departments.length === 0 ? (
                <p className="mt-3 text-xs text-muted-foreground">{t('officer.insights.empty')}</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {data.departments.map((department) => (
                    <li
                      key={department.department}
                      className="flex items-center justify-between gap-2 rounded-xl border bg-muted/30 px-3 py-2 text-[11px]"
                    >
                      <span className="min-w-0 truncate font-medium text-foreground">
                        {department.department}
                      </span>
                      <span className="flex shrink-0 items-center gap-2 text-muted-foreground">
                        <span>
                          {department.open} {t('officer.insights.openLower')}
                        </span>
                        {department.overdue > 0 && (
                          <span className="rounded-full bg-destructive/10 px-2 py-0.5 font-semibold text-destructive">
                            {department.overdue} {t('officer.insights.overdueLower')}
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <section className="grid gap-2 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-2xl border bg-card p-3 shadow-sm">
              <Clock3 className="h-4 w-4 text-primary" />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                  {t('officer.insights.firstResponse')}
                </p>
                <p className="text-sm font-semibold text-foreground">
                  {formatHours(data.resolution.medianFirstResponseHours)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border bg-card p-3 shadow-sm">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                  {t('officer.insights.unassigned')}
                </p>
                <p className="text-sm font-semibold text-foreground">{data.totals.unassigned}</p>
              </div>
            </div>
          </section>
        </motion.div>
      )}
    </PublicPage>
  );
};

export default OfficerInsights;
