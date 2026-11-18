import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock3,
  Loader2,
  Send,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import PublicPage from '@/components/PublicPage';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { api } from '@/lib/api';
import { formatDateTime, type OfficerApplication } from '@/lib/officers';

const inputClass =
  'h-11 w-full rounded-xl border border-border/70 bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15';

const textareaClass =
  'w-full rounded-xl border border-border/70 bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15';

const OfficerApply = () => {
  const { user, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [applications, setApplications] = useState<OfficerApplication[]>([]);
  const [memberships, setMemberships] = useState<Array<{ institutionName: string; role: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    institutionName: '',
    department: '',
    position: '',
    jurisdiction: '',
    institutionalEmail: '',
    authorization: '',
    contact: '',
  });

  const load = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      // An approved officer may never have a local application row (for example
      // an administrator seeded directly into an institution), so check the
      // workspace memberships as well as the application history.
      const [applicationsResult, workspace] = await Promise.all([
        api.officerApplications.list().catch(() => ({ applications: [] as OfficerApplication[] })),
        api.officer.workspace().catch(() => null),
      ]);
      setApplications(applicationsResult.applications as OfficerApplication[]);
      setMemberships(
        (workspace?.memberships ?? []).map((membership: { institutionName: string; role: string }) => ({
          institutionName: membership.institutionName,
          role: membership.role,
        }))
      );
    } catch {
      setApplications([]);
      setMemberships([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const latest = applications[0];
  const active = latest && latest.status !== 'declined' ? latest : null;

  const update = (key: keyof typeof form) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user) {
      navigate('/auth?mode=login&returnTo=/officers/apply');
      return;
    }
    if (!form.institutionName.trim() || !form.department.trim() || !form.position.trim()) {
      toast.error(t('officer.apply.required'));
      return;
    }

    setSaving(true);
    try {
      await api.officerApplications.create(form);
      toast.success(t('officer.apply.sent'));
      setForm({
        institutionName: '',
        department: '',
        position: '',
        jurisdiction: '',
        institutionalEmail: '',
        authorization: '',
        contact: '',
      });
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('officer.apply.failed'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <PublicPage eyebrow={t('officer.eyebrow')}>
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-2xl"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-orange-600 dark:text-orange-400">
          <ShieldCheck className="h-3 w-3" />
          {t('officer.eyebrow')}
        </span>
        <h1
          className="mt-4 font-heading font-bold tracking-[-0.03em] text-foreground"
          style={{ fontSize: 'clamp(2rem, 5vw, 3.1rem)' }}
        >
          {t('officer.apply.title')}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {t('officer.apply.body')}
        </p>
      </motion.div>

      {authLoading ? (
        <div className="mt-8 h-40 animate-pulse rounded-[2rem] border bg-card" />
      ) : !user ? (
        <div className="mt-8 rounded-[2rem] border bg-card p-8 text-center shadow-sm">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <Building2 className="h-6 w-6" />
          </span>
          <h2 className="mt-4 font-heading text-xl font-bold text-foreground">
            {t('officer.apply.signInTitle')}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            {t('officer.apply.signInBody')}
          </p>
          <Button
            onClick={() => navigate('/auth?mode=login&returnTo=/officers/apply')}
            className="mt-5 h-11 gap-2 rounded-2xl px-5 text-sm font-semibold"
          >
            {t('officer.apply.signIn')}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      ) : loading ? (
        <div className="mt-8 h-40 animate-pulse rounded-[2rem] border bg-card" />
      ) : memberships.length > 0 ? (
        <div className="mt-8 rounded-[2rem] border bg-card p-6 shadow-sm sm:p-8">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
              <BadgeCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-heading text-xl font-bold text-foreground">
                {t('officer.apply.hasAccessTitle')}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {t('officer.apply.hasAccessBody')}
              </p>
            </div>
          </div>

          <ul className="mt-5 space-y-2">
            {memberships.map((membership) => (
              <li
                key={`${membership.institutionName}-${membership.role}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-muted/30 px-3 py-2 text-sm text-foreground"
              >
                <span className="font-medium">{membership.institutionName}</span>
                <span className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                  {membership.role.replace(/_/g, ' ')}
                </span>
              </li>
            ))}
          </ul>

          <Button
            onClick={() => navigate('/officers')}
            className="mt-5 h-11 gap-2 rounded-2xl px-5 text-sm font-semibold"
          >
            {t('officer.apply.openWorkspace')}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      ) : active ? (
        <div className="mt-8 rounded-[2rem] border bg-card p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                {t('officer.apply.current')}
              </p>
              <h2 className="mt-1 font-heading text-xl font-bold text-foreground">
                {active.institutionName}
              </h2>
              <p className="text-sm text-muted-foreground">
                {active.department} · {active.position}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${
                active.status === 'approved'
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
              }`}
            >
              {active.status === 'approved' ? (
                <CheckCircle2 className="h-3 w-3" />
              ) : (
                <Clock3 className="h-3 w-3" />
              )}
              {active.status === 'approved'
                ? t('officer.apply.approved')
                : t('officer.apply.pending')}
            </span>
          </div>

          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border bg-muted/30 p-3">
              <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                {t('officer.apply.jurisdiction')}
              </dt>
              <dd className="mt-0.5 text-sm text-foreground">{active.jurisdiction || '—'}</dd>
            </div>
            <div className="rounded-xl border bg-muted/30 p-3">
              <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                {t('officer.apply.contact')}
              </dt>
              <dd className="mt-0.5 truncate text-sm text-foreground">
                {active.institutionalEmail || active.contact || '—'}
              </dd>
            </div>
          </dl>

          {active.reviewerNote && (
            <p className="mt-4 rounded-xl border border-border/60 bg-muted/40 p-3 text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">{t('officer.apply.note')}: </span>
              {active.reviewerNote}
            </p>
          )}

          <p className="mt-4 text-[11px] text-muted-foreground">
            {t('officer.apply.submitted')} {formatDateTime(active.submittedAt)}
          </p>

          {active.status === 'approved' && (
            <Button
              onClick={() => navigate('/officers')}
              className="mt-5 h-11 gap-2 rounded-2xl px-5 text-sm font-semibold"
            >
              {t('officer.apply.openWorkspace')}
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      ) : (
        <form
          onSubmit={submit}
          className="mt-8 space-y-4 rounded-[2rem] border bg-card p-6 shadow-sm sm:p-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-foreground">
              {t('officer.apply.institution')}
              <input
                value={form.institutionName}
                onChange={update('institutionName')}
                placeholder={t('officer.apply.institutionPlaceholder')}
                className={`${inputClass} mt-1`}
                required
              />
            </label>
            <label className="block text-xs font-semibold text-foreground">
              {t('officer.apply.department')}
              <input
                value={form.department}
                onChange={update('department')}
                placeholder={t('officer.apply.departmentPlaceholder')}
                className={`${inputClass} mt-1`}
                required
              />
            </label>
            <label className="block text-xs font-semibold text-foreground">
              {t('officer.apply.position')}
              <input
                value={form.position}
                onChange={update('position')}
                placeholder={t('officer.apply.positionPlaceholder')}
                className={`${inputClass} mt-1`}
                required
              />
            </label>
            <label className="block text-xs font-semibold text-foreground">
              {t('officer.apply.jurisdiction')}
              <input
                value={form.jurisdiction}
                onChange={update('jurisdiction')}
                placeholder={t('officer.apply.jurisdictionPlaceholder')}
                className={`${inputClass} mt-1`}
              />
            </label>
            <label className="block text-xs font-semibold text-foreground">
              {t('officer.apply.email')}
              <input
                type="email"
                value={form.institutionalEmail}
                onChange={update('institutionalEmail')}
                placeholder={t('officer.apply.emailPlaceholder')}
                className={`${inputClass} mt-1`}
                autoComplete="email"
              />
            </label>
            <label className="block text-xs font-semibold text-foreground">
              {t('officer.apply.contact')}
              <input
                type="tel"
                value={form.contact}
                onChange={update('contact')}
                placeholder={t('officer.apply.contactPlaceholder')}
                className={`${inputClass} mt-1`}
                autoComplete="tel"
              />
            </label>
          </div>

          <label className="block text-xs font-semibold text-foreground">
            {t('officer.apply.authorization')}
            <textarea
              value={form.authorization}
              onChange={update('authorization')}
              rows={3}
              placeholder={t('officer.apply.authorizationPlaceholder')}
              className={`mt-1 ${textareaClass}`}
            />
          </label>

          <p className="rounded-xl border border-orange-500/25 bg-orange-500/5 p-3 text-[11px] leading-relaxed text-orange-800 dark:text-orange-200">
            {t('officer.apply.honesty')}
          </p>

          <Button
            type="submit"
            disabled={saving}
            className="h-11 w-full gap-2 rounded-2xl text-sm font-semibold"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {t('officer.apply.submit')}
          </Button>

          {applications.length > 0 && (
            <p className="text-center text-[11px] text-muted-foreground">
              <XCircle className="mr-1 inline h-3 w-3" />
              {t('officer.apply.previousDeclined')}
            </p>
          )}
        </form>
      )}

      <section className="mt-8 grid gap-3 sm:grid-cols-3">
        {[
          { icon: ShieldCheck, title: t('officer.trust.1.title'), body: t('officer.trust.1.body') },
          { icon: BadgeCheck, title: t('officer.trust.2.title'), body: t('officer.trust.2.body') },
          { icon: Building2, title: t('officer.trust.3.title'), body: t('officer.trust.3.body') },
        ].map((item) => (
          <div key={item.title} className="rounded-2xl border bg-card p-4 shadow-sm">
            <item.icon className="h-4 w-4 text-primary" />
            <h3 className="mt-2 text-xs font-bold text-foreground">{item.title}</h3>
            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{item.body}</p>
          </div>
        ))}
      </section>
    </PublicPage>
  );
};

export default OfficerApply;
