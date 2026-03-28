import { Check, Star, Crown, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import ThemeToggle from '@/components/ThemeToggle';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import Footer from '@/components/Footer';

const tiers = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Get started as a civic advocate',
    icon: '🌱',
    features: [
      'Report up to 10 issues/month',
      'Vote & comment on issues',
      'Basic civic level progression',
      'Map view of local issues',
      'Community feed access',
    ],
    cta: 'Get Started Free',
    variant: 'outline' as const,
    highlight: false,
  },
  {
    name: 'Premium',
    price: '$4.99',
    period: '/month',
    description: 'For active civic advocates',
    icon: '⭐',
    features: [
      'Unlimited issue reports',
      'Priority issue visibility',
      'Advanced analytics dashboard',
      'Create fundraising campaigns',
      '2x civic points earned',
      'Badge: Premium Advocate',
      'Direct municipality messaging',
    ],
    cta: 'Upgrade to Premium',
    variant: 'default' as const,
    highlight: true,
  },
  {
    name: 'Gold Premium',
    price: '$14.99',
    period: '/month',
    description: 'Lead civic change in your city',
    icon: '👑',
    features: [
      'Everything in Premium',
      'Verified Civic Leader badge',
      'Create & manage community groups',
      '5x civic points earned',
      'Featured profile on leaderboard',
      'Monthly impact report',
      'Priority support',
      'LinkedIn milestone integration',
    ],
    cta: 'Go Gold',
    variant: 'default' as const,
    highlight: false,
  },
];

const Pricing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="civic-gradient">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-2 text-primary-foreground hover:text-primary-foreground/80 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="font-heading font-bold text-lg">CivicPulse</span>
          </button>
          <div className="flex items-center gap-1">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex-1 container mx-auto px-4 py-12 max-w-5xl">
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold font-heading text-foreground">
            Become a Civic Champion
          </h1>
          <p className="text-muted-foreground mt-3 max-w-lg mx-auto">
            Choose your level of impact. Every tier helps you advocate louder, collaborate deeper, and drive real change in your community.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tiers.map((tier) => (
            <Card
              key={tier.name}
              className={`relative flex flex-col ${
                tier.highlight
                  ? 'border-primary shadow-lg ring-2 ring-primary/20'
                  : ''
              }`}
            >
              {tier.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-semibold flex items-center gap-1">
                  <Star className="w-3 h-3" /> Most Popular
                </div>
              )}
              <CardHeader className="text-center pb-2">
                <span className="text-3xl mb-2 block">{tier.icon}</span>
                <CardTitle className="text-xl">{tier.name}</CardTitle>
                <CardDescription>{tier.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-4">
                <div className="text-center">
                  <span className="text-3xl font-bold text-foreground">{tier.price}</span>
                  <span className="text-sm text-muted-foreground">{tier.period}</span>
                </div>
                <ul className="space-y-2.5">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm">
                      <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                      <span className="text-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button
                  variant={tier.variant}
                  className={`w-full ${tier.highlight ? '' : ''}`}
                  onClick={() => navigate('/auth?mode=signup')}
                >
                  {tier.name === 'Gold Premium' && <Crown className="w-4 h-4 mr-1" />}
                  {tier.cta}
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
