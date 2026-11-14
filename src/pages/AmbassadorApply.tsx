import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Megaphone,
  Send,
  Users,
} from 'lucide-react';
import PublicPage from '@/components/PublicPage';
import ApplicationGate from '@/components/ApplicationGate';
import ApplicationStatusCard from '@/components/ApplicationStatusCard';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  findApplicationForUser,
  readAmbassadorApplications,
  saveAmbassadorApplication,
  type AmbassadorApplication,
} from '@/lib/programmeApplications';

const AmbassadorApply = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user, profile } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const existing = useMemo(
    () => findApplicationForUser(readAmbassadorApplications(), user?.id),
    [user?.id, done]
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSubmitting(true);

    const application: AmbassadorApplication = {
      id: `ambassador-${Date.now()}`,
      kind: 'ambassador',
      userId: user?.id ?? '',
      applicantName: String(form.get('name') || '').trim(),
      applicantEmail: String(form.get('email') || '').trim(),
      submittedAt: new Date().toISOString(),
      status: 'new',
      history: [],
      age: String(form.get('age') || '').trim(),
      city: String(form.get('city') || '').trim(),
      handle: String(form.get('handle') || '').trim(),
      why: String(form.get('why') || '').trim(),
    };

    window.setTimeout(() => {
      saveAmbassadorApplication(application);
      setSubmitting(false);
      setDone(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 700);
  };

  if (!user) {
    return (
      <PublicPage eyebrow={t('amb.eyebrow')}>
        <ApplicationGate
          redirectTo="/ambassadors"
          title={t('amb.gate.title')}
          body={t('amb.gate.body')}
        />
      </PublicPage>
    );
  }

  if (existing && !done) {
    return (
      <PublicPage eyebrow={t('amb.eyebrow')}>
        <ApplicationStatusCard
          title={t('amb.status.title')}
          body={t('amb.status.body')}
          status={existing.status}
          submittedAt={existing.submittedAt}
          history={existing.history}
          detail={existing.city}
          onHome={() => navigate('/')}
        />
      </PublicPage>
    );
  }

  if (done) {
    return (
      <PublicPage eyebrow={t('amb.eyebrow')}>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-xl rounded-[2rem] border bg-card p-8 text-center shadow-sm"
        >
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-400/20 text-amber-600">
            <BadgeCheck className="h-7 w-7" />
          </span>
          <h1 className="mt-5 font-heading text-2xl font-bold tracking-tight text-foreground">{t('amb.done.title')}</h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">{t('amb.done.body')}</p>
          <Button onClick={() => navigate('/')} className="mt-6 h-11 rounded-2xl px-5 text-sm font-semibold">
            {t('amb.done.home')}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </motion.div>
      </PublicPage>
    );
  }

  return (
    <PublicPage eyebrow={t('amb.eyebrow')}>
      <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr] lg:items-start">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-700">
            <Megaphone className="h-3 w-3" />
            {t('amb.eyebrow')}
          </span>
          <h1
            className="mt-4 font-heading font-bold tracking-[-0.03em] text-foreground"
            style={{ fontSize: 'clamp(2rem, 5vw, 3.1rem)' }}
          >
            {t('amb.title')}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">{t('amb.body')}</p>

          <div className="mt-7 rounded-2xl border bg-card p-5">
            <p className="flex items-center gap-1.5 text-sm font-bold text-foreground">
              <Users className="h-4 w-4 text-primary" />
              {t('amb.who.title')}
            </p>
            <ul className="mt-3 space-y-2">
              {[t('amb.who.1'), t('amb.who.2'), t('amb.who.3')].map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-3 rounded-2xl border bg-card p-5">
            <p className="flex items-center gap-1.5 text-sm font-bold text-foreground">
              <GraduationCap className="h-4 w-4 text-primary" />
              {t('amb.perks.title')}
            </p>
            <ul className="mt-3 space-y-2">
              {[t('amb.perks.1'), t('amb.perks.2'), t('amb.perks.3')].map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-4 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <BadgeCheck className="h-3.5 w-3.5 text-primary" />
            {t('amb.note')}
          </p>
        </motion.div>

        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="rounded-[1.75rem] border bg-card p-5 shadow-sm sm:p-6"
        >
          <h2 className="font-heading text-base font-bold text-foreground">{t('amb.form.title')}</h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label={t('amb.field.name')} required>
              <input
                name="name"
                required
                defaultValue={profile?.display_name || ''}
                className={inputClass}
                autoComplete="name"
              />
            </Field>
            <Field label={t('amb.field.age')} required>
              <input name="age" type="number" min={16} max={26} required className={inputClass} />
            </Field>
            <Field label={t('amb.field.email')} required>
              <input
                name="email"
                type="email"
                required
                defaultValue={profile?.email || user.email || ''}
                className={inputClass}
                autoComplete="email"
              />
            </Field>
            <Field label={t('amb.field.city')} required>
              <input name="city" required className={inputClass} autoComplete="address-level2" />
            </Field>
          </div>

          <div className="mt-4">
            <Field label={t('amb.field.handle')}>
              <input name="handle" className={inputClass} placeholder="@handle" />
            </Field>
          </div>

          <div className="mt-4">
            <Field label={t('amb.field.why')} required>
              <textarea
                name="why"
                rows={5}
                required
                className={`${inputClass} h-auto resize-y py-2.5`}
                placeholder={t('amb.field.whyPlaceholder')}
              />
            </Field>
          </div>

          <label className="mt-4 flex items-start gap-2.5 rounded-xl bg-muted/60 p-3 text-[11px] leading-relaxed text-muted-foreground">
            <input
              type="checkbox"
              required
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-border accent-primary"
            />
            {t('amb.field.consent')}
          </label>

          <Button type="submit" disabled={submitting} className="mt-4 h-12 w-full gap-2 rounded-2xl text-sm font-semibold">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {submitting ? t('amb.submitting') : t('amb.submit')}
          </Button>
        </motion.form>
      </div>
    </PublicPage>
  );
};

const inputClass =
  'h-11 w-full rounded-xl border border-border/70 bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15';

const Field = ({
  label,
  children,
  required,
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
}) => (
  <label className="block">
    <span className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold text-foreground">
      {label}
      {required && <span className="text-rose-500">*</span>}
    </span>
    {children}
  </label>
);

export default AmbassadorApply;
