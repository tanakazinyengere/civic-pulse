import { useState } from 'react';
import { Check, Star, Crown, ArrowLeft, Code, Loader2, Sprout, Zap, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { createCheckout, PURCHASES_AVAILABLE } from '@/lib/lemonSqueezy';
import { toast } from 'sonner';
import ThemeToggle from '@/components/ThemeToggle';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import Footer from '@/components/Footer';

const tiers = [
  {
    id: 'free',
    name: 'pricing.free.name',
    price: '$0',
    period: 'pricing.free.period',
    description: 'pricing.free.desc',
    icon: Sprout as LucideIcon,
    features: ['pricing.free.f1', 'pricing.free.f2', 'pricing.free.f3', 'pricing.free.f4', 'pricing.free.f5'],
    cta: 'pricing.free.cta',
    variant: 'outline' as const,
    highlight: false,
    action: 'free' as const,
  },
  {
    id: 'premium',
    name: 'pricing.premium.name',
    price: '$4.99',
    period: 'pricing.premium.period',
    description: 'pricing.premium.desc',
    icon: Zap as LucideIcon,
    features: [
      'pricing.premium.f1',
      'pricing.premium.f2',
      'pricing.premium.f3',
      'pricing.premium.f4',
      'pricing.premium.f5',
      'pricing.premium.f6',
      'pricing.premium.f7',
    ],
    cta: 'pricing.premium.cta',
    variant: 'default' as const,
    highlight: true,
    action: 'pro' as const,
  },
  {
    id: 'gold',
    name: 'pricing.gold.name',
    price: '$14.99',
    period: 'pricing.gold.period',
    description: 'pricing.gold.desc',
    icon: Crown as LucideIcon,
    features: [
      'pricing.gold.f1',
      'pricing.gold.f2',
      'pricing.gold.f3',
      'pricing.gold.f4',
      'pricing.gold.f5',
      'pricing.gold.f6',
      'pricing.gold.f7',
    ],
    cta: 'pricing.gold.cta',
    variant: 'default' as const,
    highlight: false,
    action: 'pro' as const,
  },
  {
    id: 'embed',
    name: 'pricing.embed.name',
    price: '$8',
    period: 'pricing.embed.period',
    description: 'pricing.embed.desc',
    icon: Code as LucideIcon,
    features: [
      'pricing.embed.f1',
      'pricing.embed.f2',
      'pricing.embed.f3',
      'pricing.embed.f4',
      'pricing.embed.f5',
      'pricing.embed.f6',
    ],
    cta: 'pricing.embed.cta',
    variant: 'outline' as const,
    highlight: false,
    action: 'embed' as const,
  },
];

const Pricing = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user } = useAuth();
  const [loadingTier, setLoadingTier] = useState<string | null>(null);

  const handleTierClick = async (tier: typeof tiers[0]) => {
    if (tier.action === 'free') {
      navigate('/auth?mode=signup');
      return;
    }

    if (tier.action === 'embed') {
      const origin = typeof window !== 'undefined' ? window.location.origin : 'https://civicpulse.app';
      const snippet = `<iframe src="${origin}" title="Civic Pulse" width="100%" height="720" style="border:0;border-radius:12px" loading="lazy"></iframe>`;
      try {
        await navigator.clipboard.writeText(snippet);
        toast.success('Embed code copied to your clipboard');
      } catch {
        toast.error('Could not copy the embed code. Please allow clipboard access.');
      }
      return;
    }

    if (!user) {
      toast.info('Please sign in first');
      navigate('/auth?mode=login&returnTo=/pricing');
      return;
    }

    setLoadingTier(tier.id);
    try {
      const url = await createCheckout('pro');
      window.open(url, '_blank');
    } catch (err: any) {
      toast.error(err.message || t('pricing.checkoutError'));
    } finally {
      setLoadingTier(null);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="civic-gradient border-b border-primary/20">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-primary-foreground hover:text-primary-foreground/80 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="font-heading font-bold text-lg">{t('app.name')}</span>
          </button>
          <div className="flex items-center gap-1">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex-1 container mx-auto px-4 py-12 max-w-6xl">
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold font-heading text-foreground">
            {t('pricing.title')}
          </h1>
          <p className="text-muted-foreground mt-3 max-w-lg mx-auto">
            {t('pricing.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {tiers.map((tier) => (
            <Card
              key={tier.name}
              className={`relative flex flex-col ${
                tier.highlight
                  ? 'border-[hsl(var(--accent))] shadow-lg ring-2 ring-[hsl(var(--accent))]/20'
                  : ''
              }`}
            >
              {tier.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full btn-action-amber text-xs font-semibold flex items-center gap-1">
                  <Star className="w-3 h-3" /> {t('pricing.popular')}
                </div>
              )}
              <CardHeader className="text-center pb-2">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 mb-2">
                  <tier.icon className="w-5 h-5 text-primary" aria-hidden="true" />
                </span>
                <CardTitle className="text-xl">{t(tier.name)}</CardTitle>
                <CardDescription>{t(tier.description)}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-4">
                <div className="text-center">
                  <span className="text-3xl font-bold text-foreground">{tier.price}</span>
                  <span className="text-sm text-muted-foreground">{t(tier.period)}</span>
                </div>
                <ul className="space-y-2.5">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm">
                      <Check className="w-4 h-4 text-[hsl(var(--success))] mt-0.5 shrink-0" />
                      <span className="text-foreground">{t(feature)}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button
                  variant={tier.variant}
                  disabled={loadingTier === tier.id || !PURCHASES_AVAILABLE}
                  className={`w-full min-h-[44px] ${tier.highlight ? 'btn-action-amber' : ''}`}
                  onClick={() => handleTierClick(tier)}
                >
                  {loadingTier === tier.id ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-1" />
                  ) : tier.id === 'gold' ? (
                    <Crown className="w-4 h-4 mr-1" />
                  ) : tier.id === 'embed' ? (
                    <Code className="w-4 h-4 mr-1" />
                  ) : null}
                  {loadingTier === tier.id
                    ? t('pricing.opening')
                    : PURCHASES_AVAILABLE
                      ? t(tier.cta)
                      : t('pricing.unavailable')}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Pricing;
