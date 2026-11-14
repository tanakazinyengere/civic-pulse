import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Building2, MapPin, Plus, Search, Users } from 'lucide-react';
import PublicPage from '@/components/PublicPage';
import VerificationBadge from '@/components/VerificationBadge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  ORGANISATIONS_EVENT,
  readOrganisationCategories,
  readOrganisations,
  type Organisation,
} from '@/lib/organisations';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'O';

const locationOf = (organisation: Organisation) =>
  [organisation.city, organisation.province, organisation.country].filter(Boolean).join(', ');

const Organisations = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user } = useAuth();
  const [organisations, setOrganisations] = useState<Organisation[]>(readOrganisations);
  const [categories, setCategories] = useState<string[]>(readOrganisationCategories);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    const refresh = () => {
      setOrganisations(readOrganisations());
      setCategories(readOrganisationCategories());
    };
    window.addEventListener(ORGANISATIONS_EVENT, refresh);
    return () => window.removeEventListener(ORGANISATIONS_EVENT, refresh);
  }, []);

  const mine = useMemo(
    () => (user ? organisations.filter((organisation) => organisation.ownerId === user.id) : []),
    [organisations, user]
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return organisations.filter((organisation) => {
      if (category !== 'all' && organisation.category !== category) return false;
      if (!needle) return true;
      return [
        organisation.name,
        organisation.handle,
        organisation.description,
        organisation.category,
        organisation.city,
        organisation.country,
        organisation.areasOfOperation,
      ]
        .join(' ')
        .toLowerCase()
        .includes(needle);
    });
  }, [organisations, query, category]);

  const openNew = () =>
    navigate(user ? '/organisations/new' : `/auth?redirect=${encodeURIComponent('/organisations/new')}`);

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
          {t('org.directory.title')}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {t('org.directory.body')}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Button onClick={openNew} className="h-11 gap-2 rounded-2xl px-5 text-sm font-semibold">
            <Plus className="h-4 w-4" />
            {t('org.directory.create')}
          </Button>
          <span className="text-[11px] text-muted-foreground">{t('org.directory.createNote')}</span>
        </div>
      </motion.div>

      {mine.length > 0 && (
        <section className="mt-9">
          <h2 className="font-heading text-sm font-bold uppercase tracking-[0.14em] text-muted-foreground">
            {t('org.directory.yours')}
          </h2>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {mine.map((organisation) => (
              <button
                key={organisation.id}
                onClick={() => navigate(`/organisations/${organisation.handle}`)}
                className="flex items-center gap-3 rounded-2xl border bg-card p-3 text-start transition-colors hover:border-primary/40"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary/10 text-xs font-bold text-primary">
                  {organisation.logoUrl ? (
                    <img src={organisation.logoUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    initials(organisation.name)
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-semibold text-foreground">{organisation.name}</span>
                    <VerificationBadge level={organisation.verificationLevel} showLabel={false} />
                  </span>
                  <span className="block truncate text-[11px] text-muted-foreground">
                    @{organisation.handle} · {organisation.category}
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('org.directory.search')}
            className="h-11 w-full rounded-2xl border border-border/70 bg-background ps-9 pe-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
          />
        </label>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label={t('org.directory.category')}
          className="h-11 rounded-2xl border border-border/70 bg-background px-3 text-sm text-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
        >
          <option value="all">{t('org.directory.allCategories')}</option>
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-[11px] text-muted-foreground">
          {filtered.length === 1 ? t('org.directory.countOne') : t('org.directory.count', { count: String(filtered.length) })}
        </p>
        {(query || category !== 'all') && (
          <button
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="text-[11px] font-semibold text-primary hover:underline"
          >
            {t('org.directory.clear')}
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4 rounded-[2rem] border bg-card p-8 text-center shadow-sm sm:p-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <Building2 className="h-6 w-6" />
          </span>
          <h2 className="mt-4 font-heading text-xl font-bold text-foreground">
            {organisations.length === 0 ? t('org.directory.empty') : t('org.directory.noMatch')}
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {organisations.length === 0 ? t('org.directory.emptyBody') : t('org.directory.noMatchBody')}
          </p>
          <Button onClick={openNew} className="mt-5 h-11 gap-2 rounded-2xl px-5 text-sm font-semibold">
            <Plus className="h-4 w-4" />
            {t('org.directory.create')}
          </Button>
        </div>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {filtered.map((organisation, index) => (
            <motion.button
              key={organisation.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: Math.min(index * 0.03, 0.2) }}
              onClick={() => navigate(`/organisations/${organisation.handle}`)}
              className="group overflow-hidden rounded-[1.75rem] border bg-card text-start shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <span className="relative block h-20 overflow-hidden bg-gradient-to-br from-primary/20 via-primary/10 to-amber-400/15">
                {organisation.coverUrl && (
                  <img src={organisation.coverUrl} alt="" className="h-full w-full object-cover" />
                )}
                <span className="absolute bottom-2 start-4 flex h-11 w-11 translate-y-1/2 items-center justify-center overflow-hidden rounded-2xl border bg-background text-sm font-bold text-primary shadow-sm">
                  {organisation.logoUrl ? (
                    <img src={organisation.logoUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    initials(organisation.name)
                  )}
                </span>
              </span>
              <span className="block p-4 pt-7">
                <span className="flex flex-wrap items-center gap-1.5">
                  <span className="truncate font-heading text-base font-bold text-foreground">
                    {organisation.name}
                  </span>
                  <VerificationBadge level={organisation.verificationLevel} />
                </span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">
                  @{organisation.handle} · {organisation.category}
                </span>
                <span className="mt-2 line-clamp-2 block min-h-[2.5rem] text-xs leading-relaxed text-muted-foreground">
                  {organisation.description || t('org.directory.noDescription')}
                </span>
                <span className="mt-3 flex items-center justify-between gap-2 border-t border-border/60 pt-3">
                  <span className="flex min-w-0 items-center gap-1 text-[11px] text-muted-foreground">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">{locationOf(organisation) || t('org.directory.noLocation')}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-[11px] font-semibold text-primary">
                    <Users className="h-3 w-3" />
                    {organisation.followerIds.length}
                  </span>
                </span>
              </span>
            </motion.button>
          ))}
        </div>
      )}
    </PublicPage>
  );
};

export default Organisations;
