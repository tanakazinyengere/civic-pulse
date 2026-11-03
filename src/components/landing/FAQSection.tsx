import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const faqs = [
  { q: 'Is Civic Pulse really free?', a: 'Yes! Reporting concerns, voting, and commenting are completely free. Pro features like analytics dashboards and direct municipality messaging are available with a subscription.' },
  { q: 'Does my city need to be signed up?', a: 'No. Citizens drive the platform. When enough people in your city report, municipalities naturally pay attention. We also actively onboard city officials.' },
  { q: 'What happens after I report?', a: 'Your report appears on the city map for all citizens to see and vote on. High-priority concerns get surfaced to municipalities for action.' },
  { q: 'Is my data safe?', a: 'Absolutely. We use bank-grade encryption, row-level security, and never share personal data with third parties. Your privacy matters.' },
  { q: 'Can I use this for my organization?', a: 'Yes! Our Embed plan lets municipalities and organizations embed Civic Pulse directly into their website with custom branding.' },
];

const FAQSection = () => {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="py-12 px-4 bg-muted/30">
      <div className="container mx-auto max-w-2xl">
        <div className="text-center mb-8">
          <h2 className="font-heading font-bold text-foreground">Still Have Questions?</h2>
          <p className="text-sm text-muted-foreground mt-2">We've got answers to the most common concerns.</p>
        </div>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div key={i} className="glass-card rounded-xl overflow-hidden">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between p-4 text-left min-h-[44px]"
              >
                <span className="text-sm font-semibold text-foreground pr-4">{faq.q}</span>
                <ChevronDown className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform ${open === i ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <p className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
