import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Building2, Loader2, ShieldCheck } from 'lucide-react';
import PublicPage from '@/components/PublicPage';
import ApplicationGate from '@/components/ApplicationGate';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  createOrganisation,
  isHandleTaken,
  readOrganisationCategories,
  slugifyHandle,
  ORGANISATION_TYPES,
} from '@/lib/organisations';

const OrganisationNew = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user, profile } = useAuth();
  const categories = useMemo(() => readOrganisationCategories(), []);
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [handleTouched, setHandleTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const effectiveHandle = handleTouched ? handle : slugifyHandle(name);
  const handleTaken = effectiveHandle.length > 0 && isHandleTaken(effectiveHandle);

  if (!user) {
    return (
      <PublicPage eyebrow={t('org.eyebrow')}>
        <ApplicationGate
          redirectTo="/organisations/new"
          title={t('org.new.gate.title')}
          body={t('org.new.gate.body')}
        />
      </PublicPage>
    );
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    const form = new FormData(event.currentTarget);
    const nextHandle = slugifyHandle(effectiveHandle || name);

    if (!name.trim()) {
      setError(t('org.new.error.name'));
      return;
    }
    if (isHandleTaken(nextHandle)) {
      setError(t('org.new.error.handle'));
      return;
    }

    setSubmitting(true);
    window.setTimeout(() => {
      const organisation = createOrganisation({
        ownerId: user.id,
        name,
        handle: nextHandle,
        category: String(form.get('category') || categories[0]),
        description: String(form.get('description') || ''),
        country: String(form.get('country') || ''),
        province: String(form.get('province') || ''),
        city: String(form.get('city') || ''),
        operationalLocations: String(form.get('operationalLocations') || ''),
        website: String(form.get('website') || ''),
        publicEmail: String(form.get('publicEmail') || ''),
        contactInfo: String(form.get('contactInfo') || ''),
        areasOfOperation: String(form.get('areasOfOperation') || ''),
        primaryRepresentative: String(form.get('primaryRepresentative') || ''),
        mission: String(form.get('mission') || ''),
        organisationType: String(form.get('organisationType') || ''),
        documentation: String(form.get('documentation') || ''),
        logoUrl: String(form.get('logoUrl') || ''),
        coverUrl: String(form.get('coverUrl') || ''),
      });
      setSubmitting(false);
      navigate(`/organisations/${organisation.handle}`);
    }, 500);
  };

  return (
    <PublicPage eyebrow={t('org.eyebrow')}>
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-2xl"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
          <Building2 className="h-3 w-3" />
          {t('org.eyebrow')}
        </span>
        <h1
          className="mt-4 font-heading font-bold tracking-[-0.03em] text-foreground"
          style={{ fontSize: 'clamp(2rem, 5vw, 3.1rem)' }}
        >
          {t('org.new.title')}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">{t('org.new.body')}</p>
      </motion.div>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4 rounded-[1.75rem] border bg-card p-5 sm:p-6">
          <h2 className="font-heading text-base font-bold text-foreground">{t('org.new.identity')}</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('org.field.name')} required>
              <input
                name="name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={inputClass}
                autoComplete="organization"
              />
            </Field>
            <Field label={t('org.field.handle')} required hint={t('org.new.handleHint')}>
              <div className="flex h-11 items-center overflow-hidden rounded-xl border border-border/70 bg-background focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/15">
                <span className="shrink-0 border-e border-border/70 bg-muted/60 px-2.5 text-[11px] text-muted-foreground">
                  /organisations/
                </span>
                <input
                  name="handle"
                  required
                  value={effectiveHandle}
                  onChange={(event) => {
                    setHandleTouched(true);
                    setHandle(slugifyHandle(event.target.value));
                  }}
                  className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-sm text-foreground outline-none"
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>
              {handleTaken && <p className="mt-1 text-[10px] font-semibold text-rose-500">{t('org.new.error.handle')}</p>}
            </Field>
            <Field label={t('org.field.category')} required>
              <select name="category" required defaultValue={categories[0]} className={inputClass}>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t('org.field.type')}>
              <select name="organisationType" defaultValue="" className={inputClass}>
                <option value="">{t('org.type.unspecified')}</option>
                {ORGANISATION_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {t(`org.type.${type}`)}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label={t('org.field.description')} required>
            <textarea
              name="description"
              required
              rows={3}
              className={`${inputClass} h-auto resize-y py-2.5`}
              placeholder={t('org.field.descriptionPlaceholder')}
            />
          </Field>

          <Field label={t('org.field.mission')}>
            <textarea
              name="mission"
              rows={3}
              className={`${inputClass} h-auto resize-y py-2.5`}
              placeholder={t('org.field.missionPlaceholder')}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('org.field.logo')}>
              <input name="logoUrl" type="url" className={inputClass} placeholder="https://" />
            </Field>
            <Field label={t('org.field.cover')}>
              <input name="coverUrl" type="url" className={inputClass} placeholder="https://" />
            </Field>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-4 rounded-[1.75rem] border bg-card p-5 sm:p-6">
            <h2 className="font-heading text-base font-bold text-foreground">{t('org.new.presence')}</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('org.field.country')}>
                <input
                  name="country"
                  defaultValue={profile?.country || ''}
                  className={inputClass}
                  autoComplete="country-name"
                />
              </Field>
              <Field label={t('org.field.province')}>
                <input name="province" className={inputClass} autoComplete="address-level1" />
              </Field>
              <Field label={t('org.field.city')}>
                <input
                  name="city"
                  defaultValue={profile?.city || ''}
                  className={inputClass}
                  autoComplete="address-level2"
                />
              </Field>
              <Field label={t('org.field.representative')}>
                <input
                  name="primaryRepresentative"
                  defaultValue={profile?.display_name || ''}
                  className={inputClass}
                  autoComplete="name"
                />
              </Field>
            </div>

            <Field label={t('org.field.operationalLocations')}>
              <input
                name="operationalLocations"
                className={inputClass}
                placeholder={t('org.field.operationalLocationsPlaceholder')}
              />
            </Field>
            <Field label={t('org.field.areas')}>
              <input name="areasOfOperation" className={inputClass} placeholder={t('org.field.areasPlaceholder')} />
            </Field>
            <Field label={t('org.field.website')}>
              <input name="website" type="url" className={inputClass} placeholder="https://" autoComplete="url" />
            </Field>
            <Field label={t('org.field.email')}>
              <input
                name="publicEmail"
                type="email"
                defaultValue={profile?.email || user.email || ''}
                className={inputClass}
                autoComplete="email"
              />
            </Field>
            <Field label={t('org.field.contact')}>
              <input name="contactInfo" className={inputClass} autoComplete="tel" />
            </Field>
            <Field label={t('org.field.documentation')} hint={t('org.field.documentationHint')}>
              <input name="documentation" className={inputClass} placeholder={t('org.field.documentationPlaceholder')} />
            </Field>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl border bg-muted/40 p-4 text-[11px] leading-relaxed text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            {t('org.new.verificationNote')}
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-600">
              {error}
            </p>
          )}

          <Button type="submit" disabled={submitting || handleTaken} className="h-12 w-full gap-2 rounded-2xl text-sm font-semibold">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
            {submitting ? t('org.new.submitting') : t('org.new.submit')}
          </Button>
          <p className="text-center text-[10px] leading-relaxed text-muted-foreground">{t('org.new.privacy')}</p>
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
  hint,
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
  hint?: string;
}) => (
  <label className="block">
    <span className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold text-foreground">
      {label}
      {required && <span className="text-rose-500">*</span>}
    </span>
    {children}
    {hint && <span className="mt-1 block text-[10px] leading-relaxed text-muted-foreground">{hint}</span>}
  </label>
);

export default OrganisationNew;
