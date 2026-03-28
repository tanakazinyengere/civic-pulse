import { useState } from 'react';
import { MapPin, ArrowRight, Globe, Users, CheckCircle, ChevronDown, ExternalLink, Heart } from 'lucide-react';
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
      <header className="civic-gradient">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary-foreground/20 backdrop-blur-sm">
              <MapPin className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-primary-foreground font-heading tracking-tight">CivicPulse</h1>
              <p className="text-xs text-primary-foreground/70">Voice. Advocate. Collaborate.</p>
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
                <span className="inline-block text-4xl mb-4">🏙️</span>
                <h2 className="text-2xl sm:text-3xl font-bold text-primary-foreground font-heading leading-tight max-w-md mx-auto">
                  Your community's voice,{' '}
                  <span className="text-accent">amplified & united</span>
                </h2>
                <p className="text-primary-foreground/80 mt-3 text-sm sm:text-base max-w-sm mx-auto leading-relaxed">
                  Advocate for change — voice concerns about sewage, potholes, water outages & more. Collaborate with your neighbors and drive real impact.
                </p>
                <p className="text-primary-foreground/60 mt-2 text-xs">
                  Created by <span className="font-semibold text-primary-foreground/80">Tanaka Zinyengere</span>.{' '}
                  <a href="https://linkfly.to/tanksnash" target="_blank" rel="noopener noreferrer" className="underline hover:text-primary-foreground/90 inline-flex items-center gap-1">
                    Learn more about our founder <ExternalLink className="w-3 h-3 inline" />
                  </a>
                </p>
              </motion.div>
            </div>

            {/* Features */}
            <div className="container mx-auto px-4 py-8 max-w-md space-y-4 flex-1">
              {[
                { icon: Globe, title: 'See your community', desc: 'Real-time map of concerns voiced in your area' },
                { icon: Users, title: 'Advocate together', desc: 'Upvote ▲ to amplify what matters most to your community' },
                { icon: CheckCircle, title: 'Drive change', desc: 'Collaborate to move concerns from voiced → acknowledged → resolved' },
              ].map((f, i) => (
                <motion.div
                  key={f.title}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  className="flex items-start gap-4 p-4 rounded-xl bg-card border"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <f.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-card-foreground font-heading text-sm">{f.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{f.desc}</p>
                  </div>
                </motion.div>
              ))}

              <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }} className="pt-4 space-y-3">
                <Button onClick={() => setStep('signup')} size="lg" className="w-full gap-2 text-base">
                  Start Pulsing <ArrowRight className="w-4 h-4" />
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
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg border border-pink-300/30 bg-pink-50/50 dark:bg-pink-950/20 text-pink-600 dark:text-pink-400 text-sm font-medium hover:bg-pink-100/50 dark:hover:bg-pink-950/30 transition-colors"
                >
                  <Heart className="w-4 h-4" />
                  Donate to support CivicPulse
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
                <h2 className="text-xl font-bold font-heading text-foreground">Where are you?</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Select your country and city so we can show you what's happening nearby.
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

              <Button onClick={handleStart} disabled={!selectedCountry || !selectedCity} size="lg" className="w-full gap-2 text-base">
                <MapPin className="w-4 h-4" />
                Enter {selectedCity || 'your city'}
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
