import { useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, HelpCircle, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import ThemeToggle from '@/components/ThemeToggle';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import Footer from '@/components/Footer';

const faqs = [
  {
    q: 'What is Civica?',
    a: 'Civica is a community-powered platform where everyday people can report local issues — like potholes, broken streetlights, or water problems — and rally their neighbors to get them fixed. Think of it as your neighborhood's voice, amplified.',
  },
  {
    q: 'Is Civica free to use?',
    a: 'Yes! The core features are completely free. You can report concerns, vote on issues, comment, and track progress at no cost. We also offer Premium and Gold tiers for power users who want extra features like unlimited reports, priority visibility, and community group management.',
  },
  {
    q: 'How do I report a concern?',
    a: 'Once you're logged in, tap the "Report" button in the header. Pick a category (pothole, water, streetlight, etc.), describe the issue, drop a pin or use your GPS location, snap a photo, and submit. Your concern will appear on the map for your community to see and support.',
  },
  {
    q: 'Do I need to create an account?',
    a: 'You can browse the map and see reported concerns without an account. But to report issues, vote, comment, or earn civic points, you'll need to sign up. It takes less than a minute!',
  },
  {
    q: 'How does voting work?',
    a: 'Every concern has upvote (▲) and downvote (▼) buttons. Upvoting a concern signals that it matters to more people, pushing it higher on the priority list. The more votes an issue gets, the louder the signal to municipalities.',
  },
  {
    q: 'What are Civic Points and Levels?',
    a: 'Every action you take — reporting, voting, commenting — earns you Civic Points. As you accumulate points, you level up from Newcomer all the way to Civic Hero. Higher levels unlock badges and recognition on the leaderboard.',
  },
  {
    q: 'What are Active Missions?',
    a: 'Active Missions are community-wide goals like "Map all broken streetlights this month" or "Get 100 potholes reported." When you contribute to a mission, you help the whole community reach its goal faster. You can see live progress and how many neighbors are participating.',
  },
  {
    q: 'Can municipalities use Civica?',
    a: 'Absolutely! Municipalities can sign up with a dedicated account type to respond to community concerns, update issue statuses, and show residents they're taking action. We also offer an Embed plan so municipalities can integrate Civica directly into their own websites.',
  },
  {
    q: 'How do I share my impact on LinkedIn?',
    a: 'Visit your Civic Dashboard and click "Share Your Civic Leadership Card." This generates a professional card showing your level and impact stats that you can post directly to LinkedIn.',
  },
  {
    q: 'Is my data safe?',
    a: 'Yes. We use industry-standard security practices including encrypted connections, row-level security on all data, and strict access controls. Your personal information is never shared publicly without your consent.',
  },
  {
    q: 'What cities does Civica support?',
    a: 'Civica supports cities across Africa and beyond. When you first visit, you select your country and city. We're continuously adding more locations based on user demand.',
  },
  {
    q: 'How can I donate or support?',
    a: 'You can support Civica by clicking the "Fuel the Movement — Donate" link on the main page. Donations help us maintain the platform, expand to new cities, and build more features for communities.',
  },
];

const FAQ = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="civic-gradient border-b border-primary/20">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-primary-foreground hover:text-primary-foreground/80 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <Zap className="w-4 h-4 text-[hsl(var(--civic-cyan))]" />
            <span className="font-heading font-bold text-lg">{t('app.name')}</span>
          </button>
          <div className="flex items-center gap-1">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex-1 container mx-auto px-4 py-10 max-w-2xl">
        <div className="text-center mb-8">
          <HelpCircle className="w-10 h-10 mx-auto text-[hsl(var(--civic-cyan))] mb-3" />
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-foreground">Frequently Asked Questions</h1>
          <p className="text-muted-foreground mt-2 text-sm">Everything you need to know about Civica</p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div key={i} className="bg-card border rounded-xl overflow-hidden">
              <button
                onClick={() => setOpenIdx(openIdx === i ? null : i)}
                className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-muted/50 transition-colors"
              >
                <span className="text-sm font-semibold text-card-foreground pr-4">{faq.q}</span>
                {openIdx === i ? (
                  <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
                )}
              </button>
              {openIdx === i && (
                <div className="px-5 pb-4 border-t">
                  <p className="text-sm text-muted-foreground leading-relaxed pt-3">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default FAQ;
