import { useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BrandMark from '@/components/BrandMark';
import { useLanguage } from '@/contexts/LanguageContext';
import ThemeToggle from '@/components/ThemeToggle';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import Footer from '@/components/Footer';

const faqs = [
  { q: 'What is Civic Pulse?', a: 'Civic Pulse is a community-powered platform where everyday people can report local issues like potholes, broken streetlights, or water problems and rally their neighbors to get them fixed.' },
  { q: 'Is Civic Pulse free to use?', a: 'Yes! The core features are completely free. You can report concerns, vote on issues, comment, and track progress at no cost. We also offer Premium and Gold tiers for power users.' },
  { q: 'How do I report a concern?', a: 'Once logged in, tap the Report button in the header. Pick a category, describe the issue, drop a pin or use your GPS location, snap a photo, and submit.' },
  { q: 'Do I need to create an account?', a: 'You can browse the map without an account. But to report issues, vote, comment, or earn civic points, you will need to sign up. It takes less than a minute!' },
  { q: 'How does voting work?', a: 'Every concern has upvote and downvote buttons. Upvoting signals that the issue matters to more people, pushing it higher on the priority list.' },
  { q: 'What are Civic Points and Levels?', a: 'Every action you take - reporting, voting, commenting - earns you Civic Points. As you accumulate points, you level up from Newcomer all the way to Civic Leader.' },
  { q: 'What are Active Missions?', a: 'Active Missions are community-wide goals like mapping all broken streetlights. When you contribute to a mission, you help the whole community reach its goal faster.' },
  { q: 'Can municipalities use Civic Pulse?', a: 'Absolutely! Municipalities can sign up with a dedicated account type to respond to community concerns and update issue statuses. We also offer an Embed plan for website integration.' },
  { q: 'How do I share my impact on LinkedIn?', a: 'Visit your Civic Dashboard and click Share Your Civic Leadership Card. This generates a professional card showing your level and impact stats.' },
  { q: 'Is my data safe?', a: 'Yes. We use industry-standard security practices including encrypted connections, row-level security on all data, and strict access controls.' },
  { q: 'What cities does Civic Pulse support?', a: 'Civic Pulse supports cities across Africa and beyond. When you first visit, you select your country and city. We are continuously adding more locations.' },
  { q: 'How can I donate or support?', a: 'You can support Civic Pulse by clicking the Fuel the Movement link on the main page. Donations help us maintain the platform and expand to new cities.' },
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
            <BrandMark className="h-4 w-4 text-[hsl(var(--civic-cyan))]" />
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
          <p className="text-muted-foreground mt-2 text-sm">Everything you need to know about Civic Pulse</p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div key={i} className="bg-card border rounded-xl overflow-hidden">
              <button
                onClick={() => setOpenIdx(openIdx === i ? null : i)}
                className="w-full flex items-center justify-between px-5 py-4 text-start hover:bg-muted/50 transition-colors"
              >
                <span className="text-sm font-semibold text-card-foreground pe-4">{faq.q}</span>
                {openIdx === i ? <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />}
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
