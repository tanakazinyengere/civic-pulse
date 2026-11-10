import { useState } from 'react';
import { ArrowLeft, Mail, Phone, Clock, ExternalLink, Send, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import BrandMark from '@/components/BrandMark';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from 'sonner';
import ThemeToggle from '@/components/ThemeToggle';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import Footer from '@/components/Footer';

const Contact = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    const subject = `Civic Pulse suggestion from ${name.trim()}`;
    const body = `${message.trim()}\n\n— ${name.trim()} (${email.trim()})`;
    window.location.href = `mailto:tanakazinyengere2@gmail.com?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    toast.success('Opening your email app to send the suggestion.');
    setName('');
    setEmail('');
    setMessage('');
  };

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

      <div className="flex-1 container mx-auto px-4 sm:px-10 py-10 max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <Mail className="w-10 h-10 mx-auto text-[hsl(var(--civic-cyan))] mb-3" />
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-foreground">Contact Us</h1>
          <p className="text-muted-foreground mt-2 text-sm">We'd love to hear from you. Reach out anytime.</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Contact Details */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="space-y-6">
            {/* Creator */}
            <div className="glass-card p-5 rounded-xl space-y-3">
              <h3 className="font-heading font-bold text-foreground text-sm">The Creator</h3>
              <p className="text-sm text-muted-foreground">Tanaka Zinyengere — Founder & Developer</p>
              <div className="space-y-2">
                <a href="mailto:tanakazinyengere2@gmail.com" className="flex items-center gap-2 text-sm text-foreground hover:text-primary transition-colors">
                  <Mail className="w-4 h-4 text-muted-foreground" /> tanakazinyengere2@gmail.com
                </a>
                <a href="tel:+37125404366" className="flex items-center gap-2 text-sm text-foreground hover:text-primary transition-colors">
                  <Phone className="w-4 h-4 text-muted-foreground" /> +371 254 04 366
                </a>
                <a href="https://linkfly.to/tanksnash" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-foreground hover:text-primary transition-colors">
                  <ExternalLink className="w-4 h-4 text-muted-foreground" /> Meet the Founder
                </a>
                <a href="https://linkfly.to/tanksnash" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-foreground hover:text-primary transition-colors">
                  <Calendar className="w-4 h-4 text-muted-foreground" /> Book an Appointment
                </a>
              </div>
            </div>

            {/* Company */}
            <div className="glass-card p-5 rounded-xl space-y-3">
              <h3 className="font-heading font-bold text-foreground text-sm">Company</h3>
              <div className="space-y-2">
                <a href="mailto:contienta.app@gmail.com" className="flex items-center gap-2 text-sm text-foreground hover:text-primary transition-colors">
                  <Mail className="w-4 h-4 text-muted-foreground" /> contienta.app@gmail.com
                </a>
              </div>
            </div>

            {/* Working Hours */}
            <div className="glass-card p-5 rounded-xl space-y-3">
              <h3 className="font-heading font-bold text-foreground text-sm flex items-center gap-2">
                <Clock className="w-4 h-4 text-[hsl(var(--civic-cyan))]" /> Working Hours
              </h3>
              <div className="space-y-1 text-sm text-muted-foreground">
                <p>Monday – Friday: <span className="text-foreground font-medium">9:00 AM – 6:00 PM (EET)</span></p>
                <p>Saturday: <span className="text-foreground font-medium">10:00 AM – 2:00 PM (EET)</span></p>
                <p>Sunday: <span className="text-muted-foreground">Closed</span></p>
              </div>
            </div>
          </motion.div>

          {/* Suggestion Form */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            <div className="glass-card p-6 rounded-xl">
              <h3 className="font-heading font-bold text-foreground mb-4">Send a Suggestion</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Your Name</label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" required maxLength={100} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Email</label>
                  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required maxLength={255} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Your Suggestion</label>
                  <Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us how we can improve Civic Pulse..." rows={5} required maxLength={1000} />
                </div>
                <Button type="submit" size="lg" className="w-full gap-2 btn-action-amber rounded-xl">
                  <Send className="w-4 h-4" />
                  Send Suggestion
                </Button>
              </form>
            </div>
          </motion.div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Contact;
