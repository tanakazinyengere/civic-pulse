import { useState } from 'react';
import { MapPin, ArrowRight, ChevronDown, ExternalLink, Heart, Zap, Megaphone, Flame, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { popularCities, storeLocation, type UserLocation } from '@/lib/userLocation';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import DonateModal from '@/components/DonateModal';
import ThemeToggle from '@/components/ThemeToggle';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import Footer from '@/components/Footer';
import SocialProof from '@/components/landing/SocialProof';
import BentoFeatures from '@/components/landing/BentoFeatures';
import FAQSection from '@/components/landing/FAQSection';
import StickyCTA from '@/components/landing/StickyCTA';

const countries = Object.keys(popularCities).sort();

const Landing = () => {
  const [step, setStep] = useState<'hero' | 'signup'>('hero');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [donateOpen, setDonateOpen] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();

  const cities = selectedCountry ? popularCities[selectedCountry]?.cities ?? [] : [];

  const handleStart = () => {
    const city = cities.find((c) => c.name === selectedCity);
    if (!city || !selectedCountry) return;
    const loc: UserLocation = {
      country: selectedCountry,
      city: selectedCity,
      lat: city.lat,
      lng: city.lng,
      zoom: city.zoom,
    };
    storeLocation(loc);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="civic-gradient border-b border-primary/20">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary-foreground/20 backdrop-blur-sm">
              <Zap className="w-5 h-5 text-[hsl(var(--civic-cyan))]" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-primary-foreground font-heading tracking-tight">{t('app.name')}</h1>
              <p className="text-xs text-primary-foreground/70">{t('app.tagline')}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <LanguageSwitcher />
            <ThemeToggle />
            <Button onClick={() => navigate('/pricing')} variant="ghost" size="sm" className="text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10">
              {t('nav.pricing')}
            </Button>
          </div>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {step === 'hero' ? (
          <motion.div
            key="hero"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, x: -40 }}
            className="flex-1 flex flex-col"
          >
            {/* Hero */}
            <div className="civic-gradient px-4 pb-12 pt-6 text-center">
              <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
                <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary-foreground/15 mb-4">
                  <Zap className="w-7 h-7 text-[hsl(var(--civic-cyan))]" />
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-primary-foreground font-heading leading-tight max-w-md mx-auto">
                  {t('hero.title').split('heroes').length > 1 ? (
                    <>{t('hero.title').split('heroes')[0]}<span className="text-[hsl(var(--accent))]">heroes</span>{t('hero.title').split('heroes')[1]}</>
                  ) : t('hero.title')}
                </h2>
                <p className="text-primary-foreground/80 mt-3 text-sm sm:text-base max-w-sm mx-auto leading-relaxed">
                  {t('hero.subtitle')}
                </p>
                <p className="text-primary-foreground/60 mt-2 text-xs">
                  Created by <span className="font-semibold text-primary-foreground/80">Tanaka Zinyengere</span>.{' '}
                  <a href="https://linkfly.to/tanksnash" target="_blank" rel="noopener noreferrer" className="underline hover:text-primary-foreground/90 inline-flex items-center gap-1">
                    Meet the founder <ExternalLink className="w-3 h-3 inline" />
                  </a>
                </p>
              </motion.div>
            </div>

            {/* Features */}
            <div className="container mx-auto px-4 py-8 max-w-md space-y-4">
              {[
                { icon: Megaphone, title: t('feature1.title'), desc: t('feature1.desc'), color: 'text-[hsl(var(--civic-cyan))]', bg: 'bg-[hsl(var(--civic-cyan))]/10' },
                { icon: Flame, title: t('feature2.title'), desc: t('feature2.desc'), color: 'text-[hsl(var(--accent))]', bg: 'bg-accent/10' },
                { icon: CheckCircle, title: t('feature3.title'), desc: t('feature3.desc'), color: 'text-[hsl(var(--success))]', bg: 'bg-[hsl(var(--success))]/10' },
              ].map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  className="flex items-start gap-4 p-4 rounded-xl bg-card border civic-glow interactive-btn cursor-default"
                >
                  <div className={`w-10 h-10 rounded-lg ${f.bg} flex items-center justify-center shrink-0`}>
                    <f.icon className={`w-5 h-5 ${f.color}`} />
                  </div>
                  <div>
                    <p className="font-semibold text-card-foreground font-heading text-sm">{f.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{f.desc}</p>
                  </div>
                </motion.div>
              ))}

              <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }} className="pt-4 space-y-3">
                <Button onClick={() => setStep('signup')} size="lg" className="w-full gap-2 text-base btn-action-amber rounded-xl interactive-btn">
                  {t('hero.cta')} <ArrowRight className="w-4 h-4" />
                </Button>
                {!user && (
                  <div className="flex gap-3">
                    <Button onClick={() => navigate('/auth?mode=login')} variant="outline" size="lg" className="flex-1 text-sm interactive-btn">
                      {t('nav.login')}
                    </Button>
                    <Button onClick={() => navigate('/auth?mode=signup')} variant="secondary" size="lg" className="flex-1 text-sm interactive-btn">
                      {t('nav.signup')}
                    </Button>
                  </div>
                )}
                <button
                  onClick={() => setDonateOpen(true)}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-[hsl(var(--civic-crimson))]/30 bg-[hsl(var(--civic-crimson))]/5 text-[hsl(var(--civic-crimson))] text-sm font-medium hover:bg-[hsl(var(--civic-crimson))]/10 transition-colors interactive-btn"
                >
                  <Heart className="w-4 h-4" />
                  {t('donate')}
                </button>
              </motion.div>
            </div>

            {/* Sales funnel sections */}
            <SocialProof />
            <BentoFeatures />
            <FAQSection />
          </motion.div>
        ) : (
          <motion.div
            key="signup"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col items-center justify-center px-4 py-8"
          >
            <div className="w-full max-w-sm space-y-6">
              <div className="text-center">
                <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-2">
                  <MapPin className="w-6 h-6 text-primary" />
                </span>
                <h2 className="text-xl font-bold font-heading text-foreground">{t('location.title')}</h2>
                <p className="text-sm text-muted-foreground mt-1">{t('location.subtitle')}</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">{t('location.country')}</label>
                <div className="relative">
                  <select
                    value={selectedCountry}
                    onChange={(e) => { setSelectedCountry(e.target.value); setSelectedCity(''); }}
                    className="w-full h-11 px-3 pr-10 rounded-lg border border-input bg-card text-foreground text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="">{t('location.selectCountry')}</option>
                    {countries.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <ChevronDown className="w-4 h-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">{t('location.city')}</label>
                <div className="relative">
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    disabled={!selectedCountry}
                    className="w-full h-11 px-3 pr-10 rounded-lg border border-input bg-card text-foreground text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <option value="">{t('location.selectCity')}</option>
                    {cities.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
                  </select>
                  <ChevronDown className="w-4 h-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <Button onClick={handleStart} disabled={!selectedCountry || !selectedCity} size="lg" className="w-full gap-2 text-base btn-action-amber rounded-xl interactive-btn">
                <MapPin className="w-4 h-4" />
                {t('location.dive', { city: selectedCity || t('location.city').toLowerCase() })}
              </Button>

              <button onClick={() => setStep('hero')} className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors">
                {t('back')}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <StickyCTA onStart={() => setStep('signup')} onDonate={() => setDonateOpen(true)} />
      <DonateModal open={donateOpen} onClose={() => setDonateOpen(false)} />
      <Footer />
    </div>
  );
};

export default Landing;
