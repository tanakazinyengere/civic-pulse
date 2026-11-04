import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  MapPin,
  Megaphone,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Footer from '@/components/Footer';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import AppPreview from '@/components/landing/AppPreview';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';

const Landing = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const start = () => navigate(user ? '/dashboard' : '/auth');

  const titleParts = t('landing.title').split('. ').filter(Boolean);
  const faqs = [1, 2, 3, 4].map((index) => ({
    q: t(`landing.faq.q${index}`),
    a: t(`landing.faq.a${index}`),
  }));

  const steps = [
    { icon: Megaphone, title: t('landing.how.step1.title'), desc: t('landing.how.step1.desc') },
    { icon: Users, title: t('landing.how.step2.title'), desc: t('landing.how.step2.desc') },
    { icon: ShieldCheck, title: t('landing.how.step3.title'), desc: t('landing.how.step3.desc') },
  ];

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      {/* Nav */}
      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <button onClick={() => navigate('/')} className="flex items-center gap-2.5">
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
            <span className="font-heading text-base font-bold tracking-tight">Civic Pulse</span>
          </button>

          <nav className="hidden items-center gap-7 md:flex">
            <a href="#how" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              {t('landing.how.eyebrow')}
            </a>
            <a href="#features" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              {t('landing.features.eyebrow')}
            </a>
            <a href="#faq" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              {t('nav.help')}
            </a>
          </nav>

          <div className="flex items-center gap-1.5">
            <LanguageSwitcher />
            <Button
              onClick={start}
              size="sm"
              className="h-9 gap-1.5 rounded-full bg-foreground px-4 text-xs font-semibold text-background hover:bg-foreground/90"
            >
              {user ? t('nav.home') : t('landing.cta')}
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -left-32 top-0 h-[28rem] w-[28rem] rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -right-24 top-32 h-[22rem] w-[22rem] rounded-full bg-amber-400/10 blur-3xl" />
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        </div>

        <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:pb-28">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
            <span className="inline-flex items-center gap-2 rounded-full border bg-card/70 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground shadow-sm backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              {t('landing.eyebrow')}
            </span>

            <h1
              className="mt-6 max-w-xl font-heading font-bold leading-[1.04] tracking-[-0.03em] text-foreground"
              style={{ fontSize: 'clamp(2.35rem, 6vw, 4.15rem)' }}
            >
              {titleParts.map((part, index) => (
                <span key={part}>
                  {index === titleParts.length - 1 ? (
                    <span className="bg-gradient-to-r from-primary via-sky-500 to-cyan-400 bg-clip-text text-transparent">
                      {part}
                      {index < titleParts.length - 1 ? '. ' : ''}
                    </span>
                  ) : (
                    <>
                      {part}.{' '}
                    </>
                  )}
                </span>
              ))}
              {titleParts.length === 0 && t('landing.title')}
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
              {t('landing.subtitle')}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                onClick={start}
                size="lg"
                className="h-12 gap-2 rounded-2xl bg-foreground px-6 text-sm font-semibold text-background shadow-lg shadow-foreground/10 transition-transform hover:bg-foreground/90 active:scale-[0.99]"
              >
                {t('landing.cta')}
                <ArrowRight className="h-4 w-4" />
              </Button>
              <a
                href="#how"
                className="flex h-12 items-center justify-center gap-2 rounded-2xl border bg-card px-6 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              >
                {t('landing.secondary')}
              </a>
            </div>

            <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-medium text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-primary" /> {t('landing.trust')}
              </span>
            </p>

            <div className="mt-8 flex items-center gap-3 rounded-2xl border bg-card/60 p-3 backdrop-blur sm:max-w-md">
              <div className="flex -space-x-2">
                {['CM', 'TN', 'AK'].map((initials, index) => (
                  <span
                    key={initials}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-background text-[9px] font-bold text-white ${
                      ['bg-sky-500', 'bg-amber-500', 'bg-emerald-500'][index]
                    }`}
                  >
                    {initials}
                  </span>
                ))}
              </div>
              <p className="text-[11px] leading-snug text-muted-foreground">
                <span className="font-semibold text-foreground">
                  {t('landing.social.a', { neighbours: '2,400+' })}
                </span>{' '}
                {t('landing.social.b', { cities: '85' })}
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="relative"
          >
            <AppPreview />
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-y bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
              {t('landing.how.eyebrow')}
            </p>
            <h2
              className="mt-3 font-heading font-bold tracking-[-0.02em] text-foreground"
              style={{ fontSize: 'clamp(1.7rem, 4vw, 2.6rem)' }}
            >
              {t('landing.how.title')}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t('landing.how.subtitle')}
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {steps.map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ delay: index * 0.08 }}
                className="relative rounded-3xl border bg-background p-6"
              >
                <span className="absolute right-5 top-4 font-heading text-4xl font-bold tabular-nums text-muted-foreground/15">
                  0{index + 1}
                </span>
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <step.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 font-heading text-base font-bold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
              {t('landing.features.eyebrow')}
            </p>
            <h2
              className="mt-3 font-heading font-bold tracking-[-0.02em] text-foreground"
              style={{ fontSize: 'clamp(1.7rem, 4vw, 2.6rem)' }}
            >
              {t('landing.features.title')}
            </h2>
          </div>
          <button
            onClick={start}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            {t('landing.cta')} <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {[
            {
              icon: MapPin,
              title: t('landing.feature1.title'),
              desc: t('landing.feature1.desc'),
              accent: 'from-sky-500/15 to-cyan-400/5 text-sky-600',
              tag: 'Reports',
            },
            {
              icon: TrendingUp,
              title: t('landing.feature2.title'),
              desc: t('landing.feature2.desc'),
              accent: 'from-emerald-500/15 to-teal-400/5 text-emerald-600',
              tag: 'Map',
            },
            {
              icon: Trophy,
              title: t('landing.feature3.title'),
              desc: t('landing.feature3.desc'),
              accent: 'from-amber-500/15 to-orange-400/5 text-amber-600',
              tag: 'XP',
            },
          ].map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ delay: index * 0.07 }}
              className="group overflow-hidden rounded-3xl border bg-card p-6"
            >
              <div className={`flex h-24 items-end justify-between rounded-2xl bg-gradient-to-br p-4 ${feature.accent}`}>
                <feature.icon className="h-7 w-7" />
                <span className="rounded-full bg-background/70 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
                  {feature.tag}
                </span>
              </div>
              <h3 className="mt-5 font-heading text-base font-bold text-foreground">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Impact */}
      <section className="border-y bg-foreground text-background">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
                {t('landing.impact.eyebrow')}
              </p>
              <h2
                className="mt-3 font-heading font-bold tracking-[-0.02em]"
                style={{ fontSize: 'clamp(1.7rem, 4vw, 2.5rem)' }}
              >
                {t('landing.impact.title')}
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: t('landing.impact.reports'), value: '2,480' },
                { label: t('landing.impact.resolved'), value: '1,214' },
                { label: t('landing.impact.advocates'), value: '2,400' },
                { label: t('landing.impact.cities'), value: '85' },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <p className="font-heading text-2xl font-bold tabular-nums">{stat.value}</p>
                  <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-white/50">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Partnership */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border bg-card px-6 py-8 text-center sm:flex-row sm:gap-8 sm:text-left">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            {t('landing.partner')}
          </p>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0a2a66] text-sm font-black text-white">
              A
            </span>
            <span className="font-heading text-xl font-bold tracking-tight text-foreground">
              Afri<span className="text-[#0a2a66] dark:text-sky-400">PRIME</span>
            </span>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t bg-muted/30">
        <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
          <h2
            className="text-center font-heading font-bold tracking-[-0.02em] text-foreground"
            style={{ fontSize: 'clamp(1.7rem, 4vw, 2.4rem)' }}
          >
            {t('landing.faq.title')}
          </h2>
          <div className="mt-8 space-y-2">
            {faqs.map((faq, index) => (
              <div key={faq.q} className="overflow-hidden rounded-2xl border bg-background">
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="flex min-h-[52px] w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  aria-expanded={openFaq === index}
                >
                  <span className="text-sm font-semibold text-foreground">{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${
                      openFaq === index ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {openFaq === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-4 text-sm leading-relaxed text-muted-foreground">{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#07111f] px-6 py-14 text-center text-white sm:px-12">
          <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-cyan-400/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-10 h-64 w-64 rounded-full bg-amber-400/15 blur-3xl" />
          <h2
            className="relative mx-auto max-w-2xl font-heading font-bold tracking-[-0.02em]"
            style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)' }}
          >
            {t('landing.final.title')}
          </h2>
          <p className="relative mx-auto mt-3 max-w-md text-sm text-white/60 sm:text-base">
            {t('landing.final.subtitle')}
          </p>
          <Button
            onClick={start}
            size="lg"
            className="relative mt-7 h-12 gap-2 rounded-2xl bg-white px-7 text-sm font-bold text-slate-900 hover:bg-white/90"
          >
            {t('landing.final.cta')}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Landing;
