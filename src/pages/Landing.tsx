import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  Camera,
  CheckCircle2,
  ChevronDown,
  Download,
  Flame,
  Heart,
  Landmark,
  MapPin,
  Megaphone,
  MessageCircle,
  Newspaper,
  Quote,
  Radio,
  ShieldCheck,
  TrendingUp,
  ThumbsUp,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import BrandMark from '@/components/BrandMark';
import Footer from '@/components/Footer';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import DonateModal from '@/components/DonateModal';
import AppPreview from '@/components/landing/AppPreview';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';

const easeOut = [0.16, 1, 0.3, 1] as const;

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};

const Landing = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [donateOpen, setDonateOpen] = useState(false);

  const start = () => navigate(user ? '/dashboard' : '/auth');

  const titleParts = t('landing.title').split('. ').filter(Boolean);
  const faqs = [1, 2, 3, 4].map((index) => ({
    q: t(`landing.faq.q${index}`),
    a: t(`landing.faq.a${index}`),
  }));

  const steps = [
    { icon: Camera, title: t('landing.how.step1.title'), desc: t('landing.how.step1.desc') },
    { icon: Users, title: t('landing.how.step2.title'), desc: t('landing.how.step2.desc') },
    { icon: CheckCircle2, title: t('landing.how.step3.title'), desc: t('landing.how.step3.desc') },
  ];

  const features = [
    {
      icon: MapPin,
      title: t('landing.feature1.title'),
      desc: t('landing.feature1.desc'),
      accent: 'from-sky-500/20 via-sky-400/10 to-transparent text-sky-600',
      tag: t('landing.how.step1.title'),
    },
    {
      icon: TrendingUp,
      title: t('landing.feature2.title'),
      desc: t('landing.feature2.desc'),
      accent: 'from-emerald-500/20 via-teal-400/10 to-transparent text-emerald-600',
      tag: t('map'),
    },
    {
      icon: Trophy,
      title: t('landing.feature3.title'),
      desc: t('landing.feature3.desc'),
      accent: 'from-amber-500/20 via-orange-400/10 to-transparent text-amber-600',
      tag: 'XP',
    },
  ];

  const xpRows = [
    { icon: Megaphone, label: t('landing.xp.reports'), value: t('landing.xp.reportsValue') },
    { icon: ThumbsUp, label: t('landing.xp.votes'), value: t('landing.xp.votesValue') },
    { icon: MessageCircle, label: t('landing.xp.comments'), value: t('landing.xp.commentsValue') },
    { icon: Flame, label: t('landing.xp.streak'), value: t('landing.xp.streakValue') },
  ];

  const voices = [
    { quote: t('landing.voices.quote1'), author: t('landing.voices.author1'), initials: 'TB' },
    { quote: t('landing.voices.quote2'), author: t('landing.voices.author2'), initials: 'KA' },
    { quote: t('landing.voices.quote3'), author: t('landing.voices.author3'), initials: 'AM' },
  ];

  const morePartners = [
    { icon: Landmark, name: 'Zimbabwe Civic Trust' },
    { icon: Building2, name: 'Accra City Lab' },
    { icon: Radio, name: 'Bulawayo Community Radio' },
    { icon: Newspaper, name: 'Nairobi Data Collective' },
  ];

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      {/* Download strip — pinned above the nav */}
      <button
        onClick={() => navigate('/download')}
        className="flex h-9 w-full items-center justify-center gap-2 border-b border-white/10 bg-[#07111f] text-[11px] font-semibold text-white/85 transition-colors hover:bg-[#0b1a2e] hover:text-white"
      >
        <Download className="h-3.5 w-3.5" />
        {t('landing.download.bar')}
        <ArrowRight className="h-3 w-3" />
      </button>

      {/* Nav */}
      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <button onClick={() => navigate('/')} className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-foreground text-background">
              <BrandMark className="h-5 w-5" />
            </span>
            <span className="font-heading text-base font-bold tracking-tight">Civic Pulse</span>
          </button>

          <nav className="hidden items-center gap-5 lg:flex">
            <a href="#how" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              {t('landing.how.eyebrow')}
            </a>
            <a href="#features" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              {t('landing.features.eyebrow')}
            </a>
            <a href="#partners" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              {t('nav.sponsors')}
            </a>
            <button
              onClick={() => navigate('/organisations')}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {t('nav.organisations')}
            </button>
            <a href="#ambassadors" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              {t('landing.amb.eyebrow')}
            </a>
            <a href="#faq" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              {t('nav.help')}
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <LanguageSwitcher />
            <Button
              onClick={() => navigate('/download')}
              variant="ghost"
              size="sm"
              className="hidden h-9 gap-1.5 rounded-full px-3 text-xs font-semibold text-muted-foreground hover:text-foreground sm:flex"
            >
              <Download className="h-3.5 w-3.5" />
              {t('landing.download.cta')}
            </Button>
            <Button
              onClick={start}
              size="sm"
              className="h-9 gap-1.5 rounded-full bg-foreground px-3.5 text-xs font-semibold text-background hover:bg-foreground/90 sm:px-4"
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

        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pb-24">
          <motion.div variants={stagger} initial="hidden" animate="show">
            <motion.p
              variants={fadeUp}
              transition={{ duration: 0.5, ease: easeOut }}
              className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/[0.06] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary"
            >
              <MapPin className="h-3 w-3" />
              {t('landing.eyebrow')}
            </motion.p>

            <motion.h1
              variants={fadeUp}
              transition={{ duration: 0.6, ease: easeOut }}
              className="max-w-[13ch] font-heading font-bold leading-[0.98] tracking-[-0.035em] text-foreground"
              style={{ fontSize: 'clamp(2.9rem, 7.2vw, 5.5rem)' }}
            >
              {titleParts.length > 0
                ? titleParts.map((part, index) => {
                    const isLast = index === titleParts.length - 1;
                    return isLast ? (
                      <span
                        key={`${part}-${index}`}
                        className="bg-gradient-to-r from-primary via-sky-500 to-cyan-400 bg-clip-text text-transparent"
                      >
                        {part}
                      </span>
                    ) : (
                      <span key={`${part}-${index}`}>{part}. </span>
                    );
                  })
                : t('landing.title')}
            </motion.h1>

            <motion.p
              variants={fadeUp}
              transition={{ duration: 0.6, ease: easeOut }}
              className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg"
            >
              {t('landing.subtitle')}
            </motion.p>

            <motion.div
              variants={fadeUp}
              transition={{ duration: 0.6, ease: easeOut }}
              className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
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
            </motion.div>

            <motion.p
              variants={fadeUp}
              transition={{ duration: 0.6, ease: easeOut }}
              className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-medium text-muted-foreground"
            >
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-primary" />
                {t('landing.trust')}
              </span>
            </motion.p>

            <motion.div
              variants={fadeUp}
              transition={{ duration: 0.6, ease: easeOut }}
              className="mt-8 flex items-center gap-3 rounded-2xl border bg-card/60 p-3 backdrop-blur sm:max-w-md"
            >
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
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12, ease: easeOut }}
            className="relative"
          >
            <AppPreview />
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-y bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5, ease: easeOut }}
            className="max-w-2xl"
          >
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
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
            className="mt-10 grid gap-4 md:grid-cols-3"
          >
            {steps.map((step, index) => (
              <motion.div
                key={`${step.title}-${index}`}
                variants={fadeUp}
                transition={{ duration: 0.5, ease: easeOut }}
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
          </motion.div>

          <div className="mt-8 flex justify-center">
            <Button
              onClick={start}
              variant="outline"
              className="h-11 gap-2 rounded-full bg-background px-5 text-xs font-semibold"
            >
              {t('landing.cta')}
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5, ease: easeOut }}
            className="max-w-xl"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
              {t('landing.features.eyebrow')}
            </p>
            <h2
              className="mt-3 font-heading font-bold tracking-[-0.02em] text-foreground"
              style={{ fontSize: 'clamp(1.7rem, 4vw, 2.6rem)' }}
            >
              {t('landing.features.title')}
            </h2>
          </motion.div>
          <button
            onClick={start}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            {t('landing.cta')} <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          className="mt-10 grid gap-4 lg:grid-cols-3"
        >
          {features.map((feature, index) => (
            <motion.div
              key={`${feature.title}-${index}`}
              variants={fadeUp}
              transition={{ duration: 0.5, ease: easeOut }}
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
        </motion.div>
      </section>

      {/* XP */}
      <section className="border-y bg-gradient-to-b from-background via-primary/[0.04] to-background">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:items-center">
          <motion.div
            initial={{ opacity: 0, x: -18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.55, ease: easeOut }}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-amber-600">
              <Zap className="h-3 w-3" />
              XP
            </span>
            <h2
              className="mt-4 font-heading font-bold tracking-[-0.02em] text-foreground"
              style={{ fontSize: 'clamp(1.7rem, 4vw, 2.5rem)' }}
            >
              {t('landing.xp.title')}
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t('landing.xp.body')}
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-xl border bg-card px-3 py-2 text-[11px] text-muted-foreground">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
              {t('landing.xp.streakValue')}
            </p>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
            className="grid gap-2.5 sm:grid-cols-2"
          >
            {xpRows.map((row, index) => (
              <motion.div
                key={`${row.label}-${index}`}
                variants={fadeUp}
                transition={{ duration: 0.45, ease: easeOut }}
                className="flex items-center gap-3 rounded-2xl border bg-card p-3.5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <row.icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-semibold text-foreground">{row.label}</span>
                  <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">{row.value}</span>
                </span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Impact */}
      <section className="bg-foreground text-background">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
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

      {/* Voices */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5, ease: easeOut }}
          className="max-w-2xl font-heading font-bold tracking-[-0.02em] text-foreground"
          style={{ fontSize: 'clamp(1.7rem, 4vw, 2.5rem)' }}
        >
          {t('landing.voices.title')}
        </motion.h2>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          className="mt-9 grid gap-4 md:grid-cols-3"
        >
          {voices.map((voice, index) => (
            <motion.figure
              key={`${voice.author}-${index}`}
              variants={fadeUp}
              transition={{ duration: 0.5, ease: easeOut }}
              className="flex flex-col rounded-3xl border bg-card p-5"
            >
              <Quote className="h-5 w-5 shrink-0 text-primary/40" />
              <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-foreground">
                {voice.quote}
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-2.5 border-t pt-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                  {voice.initials}
                </span>
                <span className="min-w-0 truncate text-[11px] font-semibold text-muted-foreground">
                  {voice.author}
                </span>
              </figcaption>
            </motion.figure>
          ))}
        </motion.div>
      </section>

      {/* Partners */}
      <section id="partners" className="border-y bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5, ease: easeOut }}
            className="mx-auto max-w-2xl text-center"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
              {t('landing.partner')}
            </p>
            <h2
              className="mt-3 font-heading font-bold tracking-[-0.02em] text-foreground"
              style={{ fontSize: 'clamp(1.7rem, 4vw, 2.5rem)' }}
            >
              {t('landing.partners.title')}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t('landing.partners.body')}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5, ease: easeOut }}
            className="mx-auto mt-9 flex max-w-3xl flex-col items-center justify-between gap-6 rounded-[2rem] border bg-card px-6 py-7 shadow-sm sm:flex-row sm:gap-10"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0a2a66] text-lg font-black text-white">
                A
              </span>
              <div>
                <p className="font-heading text-2xl font-bold leading-none tracking-tight text-foreground">
                  Afri<span className="text-[#0a2a66] dark:text-sky-400">PRIME</span>
                </p>
                <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  {t('landing.partner')}
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate('/partners/apply')}
              className="inline-flex h-11 items-center gap-2 rounded-full border bg-background px-5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
            >
              {t('landing.partners.cta')}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </motion.div>

          <div className="mt-8">
            <p className="text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              {t('landing.partners.more')}
            </p>
            <motion.div
              variants={stagger}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-60px' }}
              className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
            >
              {morePartners.map((partner) => (
                <motion.div
                  key={partner.name}
                  variants={fadeUp}
                  transition={{ duration: 0.45, ease: easeOut }}
                  className="flex items-center gap-2.5 rounded-2xl border bg-background px-3 py-3"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                    <partner.icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 truncate text-[10px] font-semibold leading-tight text-foreground">
                    {partner.name}
                  </span>
                </motion.div>
              ))}
            </motion.div>

            <p className="mt-5 text-center text-[11px] text-muted-foreground">
              {t('landing.partners.note')}{' '}
              <button
                onClick={() => navigate('/partners/apply')}
                className="font-semibold text-primary hover:underline"
              >
                {t('landing.partners.cta')} →
              </button>
            </p>
            <p className="mt-2 text-center text-[11px] text-muted-foreground">
              <button
                onClick={() => navigate('/organisations')}
                className="font-semibold text-primary hover:underline"
              >
                {t('org.directory.browse')} →
              </button>
            </p>
          </div>
        </div>
      </section>

      {/* Ambassadors */}
      <section id="ambassadors" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55, ease: easeOut }}
          className="relative overflow-hidden rounded-[2rem] border bg-[#07111f] text-white"
        >
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-400/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="relative grid gap-10 p-7 sm:p-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-200">
                <Megaphone className="h-3 w-3" />
                {t('landing.amb.eyebrow')}
              </span>
              <h2
                className="mt-4 font-heading font-bold leading-[1.05] tracking-[-0.02em]"
                style={{ fontSize: 'clamp(1.8rem, 4vw, 2.7rem)' }}
              >
                {t('landing.amb.title')}
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/65 sm:text-base">
                {t('landing.amb.body')}
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  onClick={() => navigate('/ambassadors')}
                  size="lg"
                  className="h-11 gap-2 rounded-2xl bg-amber-300 px-5 text-sm font-bold text-slate-950 hover:bg-amber-200"
                >
                  {t('landing.amb.cta')}
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <p className="flex items-center gap-1.5 text-[11px] text-white/45">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  {t('landing.amb.note')}
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {[
                { icon: Users, title: t('landing.amb.point1.title'), body: t('landing.amb.point1.body') },
                { icon: Megaphone, title: t('landing.amb.point2.title'), body: t('landing.amb.point2.body') },
                { icon: BadgeCheck, title: t('landing.amb.point3.title'), body: t('landing.amb.point3.body') },
              ].map((point) => (
                <div
                  key={point.title}
                  className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-300/15 text-amber-200">
                    <point.icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-white">{point.title}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-white/55">{point.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* Donate */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5, ease: easeOut }}
          className="relative overflow-hidden rounded-[2rem] border bg-card px-6 py-8 sm:px-10 sm:py-10"
        >
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-rose-500/10 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-rose-600">
                <Heart className="h-3 w-3" />
                {t('donate')}
              </span>
              <h2 className="mt-3 font-heading text-xl font-bold tracking-[-0.01em] text-foreground sm:text-2xl">
                {t('landing.donate.title')}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {t('landing.donate.body')}
              </p>
            </div>
            <Button
              onClick={() => setDonateOpen(true)}
              size="lg"
              className="h-12 shrink-0 gap-2 rounded-2xl bg-foreground px-6 text-sm font-semibold text-background hover:bg-foreground/90"
            >
              <Heart className="h-4 w-4" />
              {t('landing.donate.cta')}
            </Button>
          </div>
        </motion.div>
      </section>

      {/* Download */}
      <section id="download" className="border-t">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1fr_0.85fr] lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5, ease: easeOut }}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
              <Download className="h-3 w-3" />
              {t('landing.download.eyebrow')}
            </span>
            <h2
              className="mt-4 max-w-lg font-heading font-bold tracking-[-0.02em] text-foreground"
              style={{ fontSize: 'clamp(1.7rem, 4vw, 2.5rem)' }}
            >
              {t('landing.download.title')}
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t('landing.download.body')}
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                onClick={() => navigate('/download')}
                size="lg"
                className="h-11 gap-2 rounded-2xl bg-foreground px-5 text-sm font-semibold text-background hover:bg-foreground/90"
              >
                <Download className="h-4 w-4" />
                {t('landing.download.button')}
              </Button>
              <p className="text-[11px] text-muted-foreground">{t('landing.download.note')}</p>
            </div>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
            className="grid gap-2.5"
          >
            {[
              t('landing.download.point1'),
              t('landing.download.point2'),
              t('landing.download.point3'),
            ].map((point) => (
              <motion.div
                key={point}
                variants={fadeUp}
                transition={{ duration: 0.45, ease: easeOut }}
                className="flex items-center gap-3 rounded-2xl border bg-card p-4"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <p className="text-xs font-medium leading-relaxed text-foreground">{point}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t bg-muted/30">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
          <h2
            className="text-center font-heading font-bold tracking-[-0.02em] text-foreground"
            style={{ fontSize: 'clamp(1.7rem, 4vw, 2.4rem)' }}
          >
            {t('landing.faq.title')}
          </h2>
          <div className="mt-8 space-y-2">
            {faqs.map((faq, index) => (
              <div key={`${faq.q}-${index}`} className="overflow-hidden rounded-2xl border bg-background">
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="flex min-h-[52px] w-full items-center justify-between gap-4 px-5 py-4 text-start"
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
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55, ease: easeOut }}
          className="relative overflow-hidden rounded-[2rem] bg-[#07111f] px-6 py-14 text-center text-white sm:px-12"
        >
          <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-cyan-400/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-10 h-64 w-64 rounded-full bg-amber-400/15 blur-3xl" />
          <span className="relative inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/70">
            <CheckCircle2 className="h-3 w-3" />
            {t('landing.trust')}
          </span>
          <h2
            className="relative mx-auto mt-4 max-w-2xl font-heading font-bold tracking-[-0.02em]"
            style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)' }}
          >
            {t('landing.final.title')}
          </h2>
          <p className="relative mx-auto mt-3 max-w-md text-sm text-white/60 sm:text-base">
            {t('landing.final.subtitle')}
          </p>
          <div className="relative mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              onClick={start}
              size="lg"
              className="h-12 w-full gap-2 rounded-2xl bg-white px-7 text-sm font-bold text-slate-900 hover:bg-white/90 sm:w-auto"
            >
              {t('landing.final.cta')}
              <ArrowRight className="h-4 w-4" />
            </Button>
            <button
              onClick={() => setDonateOpen(true)}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-white/20 px-6 text-sm font-semibold text-white/80 transition-colors hover:bg-white/10 sm:w-auto"
            >
              <Heart className="h-4 w-4" />
              {t('landing.donate.cta')}
            </button>
          </div>
        </motion.div>
      </section>

      <Footer />

      <DonateModal open={donateOpen} onClose={() => setDonateOpen(false)} />
    </div>
  );
};

export default Landing;
