import { useState } from 'react';
import { MapPin, ArrowRight, Globe, Users, CheckCircle, ChevronDown, ExternalLink, Heart, Zap, Megaphone, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { popularCities, storeLocation, type UserLocation } from '@/lib/userLocation';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import DonateModal from '@/components/DonateModal';
import ThemeToggle from '@/components/ThemeToggle';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import Footer from '@/components/Footer';

const countries = Object.keys(popularCities).sort();

const Landing = () => {
  const [step, setStep] = useState<'hero' | 'signup'>('hero');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [donateOpen, setDonateOpen] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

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
              <h1 className="text-lg font-bold text-primary-foreground font-heading tracking-tight">CivicaPulse</h1>
              <p className="text-xs text-primary-foreground/70">Speak Up. Step Up. Power Up.</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <LanguageSwitcher />
            <ThemeToggle />
            <Button onClick={() => navigate('/pricing')} variant="ghost" size="sm" className="text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10">
              Pricing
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
                <span className="inline-block text-4xl mb-4">⚡</span>
                <h2 className="text-2xl sm:text-3xl font-bold text-primary-foreground font-heading leading-tight max-w-md mx-auto">
                  Your neighborhood needs{' '}
                  <span className="text-[hsl(var(--accent))]">heroes like you</span>
                </h2>
                <p className="text-primary-foreground/80 mt-3 text-sm sm:text-base max-w-sm mx-auto leading-relaxed">
                  Spot something broken? Say something. Rally your neighbors. Get it fixed. That's the CivicaPulse way — real people, real impact.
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
            <div className="container mx-auto px-4 py-8 max-w-md space-y-4 flex-1">
              {[
                { icon: Megaphone, title: 'Speak up, be heard', desc: 'Drop a pin, snap a photo — your neighborhood hears you instantly', color: 'text-[hsl(var(--civic-cyan))]', bg: 'bg-[hsl(var(--civic-cyan))]/10' },
                { icon: Flame, title: 'Rally your crew', desc: 'Upvote ▲ to turn up the heat on issues that matter. Together, you\'re unstoppable', color: 'text-[hsl(var(--accent))]', bg: 'bg-accent/10' },
                { icon: CheckCircle, title: 'Watch it get done', desc: 'Track concerns from "spotted" → "on it" → "nailed it!" — real change, real time', color: 'text-[hsl(var(--success))]', bg: 'bg-[hsl(var(--success))]/10' },
              ].map((f, i) => (
                <motion.div
                  key={f.title}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  className="flex items-start gap-4 p-4 rounded-xl bg-card border civic-glow"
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
                <Button onClick={() => setStep('signup')} size="lg" className="w-full gap-2 text-base btn-action-amber rounded-xl">
                  Let's Go! <ArrowRight className="w-4 h-4" />
                </Button>
                {!user && (
                  <div className="flex gap-3">
                    <Button onClick={() => navigate('/auth?mode=login')} variant="outline" size="lg" className="flex-1 text-sm">
                      Log In
                    </Button>
                    <Button onClick={() => navigate('/auth?mode=signup')} variant="secondary" size="lg" className="flex-1 text-sm">
                      Sign Up
                    </Button>
                  </div>
                )}
                <button
                  onClick={() => setDonateOpen(true)}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-[hsl(var(--civic-crimson))]/30 bg-[hsl(var(--civic-crimson))]/5 text-[hsl(var(--civic-crimson))] text-sm font-medium hover:bg-[hsl(var(--civic-crimson))]/10 transition-colors"
                >
                  <Heart className="w-4 h-4" />
                  Fuel the Movement — Donate
                </button>
              </motion.div>
            </div>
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
                <span className="inline-block text-3xl mb-2">📍</span>
                <h2 className="text-xl font-bold font-heading text-foreground">Where's your turf?</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Pick your city so we can show you what's buzzing in your area.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Country</label>
                <div className="relative">
                  <select
                    value={selectedCountry}
                    onChange={(e) => { setSelectedCountry(e.target.value); setSelectedCity(''); }}
                    className="w-full h-11 px-3 pr-10 rounded-lg border border-input bg-card text-foreground text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="">Select your country</option>
                    {countries.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <ChevronDown className="w-4 h-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">City</label>
                <div className="relative">
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    disabled={!selectedCountry}
                    className="w-full h-11 px-3 pr-10 rounded-lg border border-input bg-card text-foreground text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <option value="">Select your city</option>
                    {cities.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
                  </select>
                  <ChevronDown className="w-4 h-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <Button onClick={handleStart} disabled={!selectedCountry || !selectedCity} size="lg" className="w-full gap-2 text-base btn-action-amber rounded-xl">
                <MapPin className="w-4 h-4" />
                Dive into {selectedCity || 'your city'}
              </Button>

              <button onClick={() => setStep('hero')} className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors">
                ← Back
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <DonateModal open={donateOpen} onClose={() => setDonateOpen(false)} />
      <Footer />
    </div>
  );
};

export default Landing;
