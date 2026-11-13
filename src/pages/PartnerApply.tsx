import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Handshake,
  Loader2,
  Send,
  ShieldCheck,
} from 'lucide-react';
import PublicPage from '@/components/PublicPage';
import ApplicationGate from '@/components/ApplicationGate';
import ApplicationStatusCard from '@/components/ApplicationStatusCard';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  findApplicationForUser,
  readPartnerApplications,
  savePartnerApplication,
  type PartnerApplication,
} from '@/lib/programmeApplications';

const packages = [
  {
    id: 'community',
    name: 'Community',
    price: 'Free',
    summary: 'For local groups and grassroots networks.',
    perks: ['Partner listing on the landing page', 'Shared campaign toolkit', 'Quarterly civic data digest'],
  },
  {
    id: 'growth',
    name: 'Growth',
    price: 'Co-funded',
    summary: 'For media houses, NGOs and city labs.',
    perks: ['Co-branded reporting campaigns', 'Priority access to city dashboards', 'Joint storytelling and press support'],
  },
  {
    id: 'city',
    name: 'City Partner',
    price: 'Custom',
    summary: 'For municipalities and large institutions.',
    perks: ['Full municipal dashboard and routing', 'Service-level reporting and exports', 'Dedicated onboarding and training'],
  },
];

const PartnerApply = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user, profile } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState('growth');

  const existing = useMemo(
    () => findApplicationForUser(readPartnerApplications(), user?.id),
    [user?.id, done]
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSubmitting(true);

    const application: PartnerApplication = {
      id: `partner-${Date.now()}`,
      kind: 'partner',
      userId: user?.id ?? '',
      applicantName: String(form.get('contactName') || '').trim(),
      applicantEmail: String(form.get('email') || '').trim(),
      submittedAt: new Date().toISOString(),
      status: 'new',
      packageId: selectedPackage,
      organisation: String(form.get('organisation') || '').trim(),
      contactName: String(form.get('contactName') || '').trim(),
      role: String(form.get('role') || '').trim(),
      phone: String(form.get('phone') || '').trim(),
      city: String(form.get('city') || '').trim(),
      website: String(form.get('website') || '').trim(),
      message: String(form.get('message') || '').trim(),
    };

    window.setTimeout(() => {
      savePartnerApplication(application);
      setSubmitting(false);
      setDone(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 700);
  };

  if (!user) {
    return (
      <PublicPage eyebrow={t('partner.eyebrow')}>
        <ApplicationGate
          redirectTo="/partners/apply"
          title={t('partner.gate.title')}
          body={t('partner.gate.body')}
        />
      </PublicPage>
    );
  }

  if (existing && !done) {
    return (
      <PublicPage eyebrow={t('partner.eyebrow')}>
        <ApplicationStatusCard
          title={t('partner.status.title')}
          body={t('partner.status.body')}
          status={existing.status}
          submittedAt={existing.submittedAt}
          detail={existing.organisation}
          onHome={() => navigate('/')}
        />
      </PublicPage>
    );
  }

  if (done) {
    return (
      <PublicPage eyebrow={t('partner.eyebrow')}>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-xl rounded-[2rem] border bg-card p-8 text-center shadow-sm"
        >
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
            <CheckCircle2 className="h-7 w-7" />
          </span>
          <h1 className="mt-5 font-heading text-2xl font-bold tracking-tight text-foreground">{t('partner.done.title')}</h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">{t('partner.done.body')}</p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Button onClick={() => navigate('/')} className="h-11 rounded-2xl px-5 text-sm font-semibold">
              {t('partner.done.home')}
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              onClick={() => setDone(false)}
              className="h-11 rounded-2xl px-5 text-sm font-semibold"
            >
              {t('partner.done.another')}
            </Button>
          </div>
        </motion.div>
      </PublicPage>
    );
  }

  return (
    <PublicPage eyebrow={t('partner.eyebrow')}>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-2xl"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
          <Handshake className="h-3 w-3" />
          {t('partner.eyebrow')}
        </span>
        <h1
          className="mt-4 font-heading font-bold tracking-[-0.03em] text-foreground"
          style={{ fontSize: 'clamp(2rem, 5vw, 3.1rem)' }}
        >
          {t('partner.title')}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">{t('partner.body')}</p>
      </motion.div>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4 rounded-[1.75rem] border bg-card p-5 sm:p-6">
          <h2 className="font-heading text-base font-bold text-foreground">{t('partner.details.title')}</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('partner.field.organisation')} required>
              <input name="organisation" required className={inputClass} autoComplete="organization" />
            </Field>
            <Field label={t('partner.field.website')}>
              <input name="website" type="url" className={inputClass} placeholder="https://" autoComplete="url" />
            </Field>
            <Field label={t('partner.field.contact')} required>
              <input
                name="contactName"
                required
                defaultValue={profile?.display_name || ''}
                className={inputClass}
                autoComplete="name"
              />
            </Field>
            <Field label={t('partner.field.role')}>
              <input name="role" className={inputClass} autoComplete="organization-title" />
            </Field>
            <Field label={t('partner.field.email')} required>
              <input
                name="email"
                type="email"
                required
                defaultValue={profile?.email || user.email || ''}
                className={inputClass}
                autoComplete="email"
              />
            </Field>
            <Field label={t('partner.field.phone')}>
              <input name="phone" type="tel" className={inputClass} autoComplete="tel" />
            </Field>
            <Field label={t('partner.field.city')} required>
              <input name="city" required className={inputClass} autoComplete="address-level2" />
            </Field>
          </div>

          <Field label={t('partner.field.message')}>
            <textarea
              name="message"
              rows={4}
              className={`${inputClass} h-auto resize-y py-2.5`}
              placeholder={t('partner.field.messagePlaceholder')}
            />
          </Field>

          <div className="flex items-start gap-2.5 rounded-xl bg-muted/60 p-3 text-[11px] leading-relaxed text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            {t('partner.privacy')}
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="h-12 w-full gap-2 rounded-2xl text-sm font-semibold"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {submitting ? t('partner.submitting') : t('partner.submit')}
          </Button>
        </div>

        <div className="space-y-2.5">
          <h2 className="px-1 font-heading text-base font-bold text-foreground">{t('partner.packages.title')}</h2>
          {packages.map((pack) => {
            const active = selectedPackage === pack.id;
            return (
              <button
                key={pack.id}
                type="button"
                onClick={() => setSelectedPackage(pack.id)}
                aria-pressed={active}
                className={`w-full rounded-2xl border p-4 text-start transition-all ${
                  active
                    ? 'border-primary bg-primary/[0.06] shadow-sm ring-1 ring-primary/30'
                    : 'bg-card hover:border-primary/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                    <Handshake className={`h-3.5 w-3.5 ${active ? 'text-primary' : 'text-muted-foreground'}`} />
                    {t(`partner.package.${pack.id}`)}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide ${
                      active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {pack.price}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">{t(`partner.package.${pack.id}.summary`)}</p>
                <ul className="mt-2.5 space-y-1">
                  {pack.perks.map((perk, perkIndex) => (
                    <li key={perk} className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
                      <Check className={`mt-0.5 h-3 w-3 shrink-0 ${active ? 'text-primary' : 'text-muted-foreground/60'}`} />
                      {t(`partner.package.${pack.id}.perk.${perkIndex + 1}`)}
                    </li>
                  ))}
                </ul>
              </button>
            );
          })}
          <p className="px-1 pt-1 text-[10px] leading-relaxed text-muted-foreground">{t('partner.packages.note')}</p>
        </div>
      </form>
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

export default PartnerApply;
