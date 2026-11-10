import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BrandMark from '@/components/BrandMark';

const Privacy = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background">
      <header className="civic-gradient border-b border-primary/20">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-primary-foreground/70 hover:text-primary-foreground min-h-[44px]"><ArrowLeft className="w-5 h-5" /></button>
          <BrandMark className="h-5 w-5 text-[hsl(var(--civic-cyan))]" />
          <h1 className="text-lg font-bold text-primary-foreground font-heading">Privacy Policy</h1>
        </div>
      </header>
      <div className="container mx-auto px-4 py-8 max-w-3xl prose prose-sm dark:prose-invert">
        <div className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-6">
          <p className="text-muted-foreground text-xs">Last updated: {new Date().toLocaleDateString()}</p>

          <section className="space-y-2">
            <h2 className="text-lg font-heading font-bold text-foreground">1. Information We Collect</h2>
            <p className="text-sm text-muted-foreground">We collect information you provide directly: email address, display name, city/country, and any reports or comments you submit. We also collect cookies for session management.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-heading font-bold text-foreground">2. How We Use Your Data</h2>
            <p className="text-sm text-muted-foreground">Your data is used to provide the Civic Pulse platform services, including displaying community reports, managing your account, and processing donations/subscriptions via Lemon Squeezy.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-heading font-bold text-foreground">3. Data Protection (GDPR)</h2>
            <p className="text-sm text-muted-foreground">You have the right to access, rectify, or delete your personal data. All data is encrypted at rest and in transit using industry-standard SSL/TLS encryption. Row Level Security ensures users can only access their own data.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-heading font-bold text-foreground">4. Data Sharing</h2>
            <p className="text-sm text-muted-foreground">We never sell your personal data. Data is shared only with essential service providers (authentication, payment processing) required to operate the platform.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-heading font-bold text-foreground">5. Cookies</h2>
            <p className="text-sm text-muted-foreground">We use essential cookies for authentication and session management. You can manage cookie preferences via the cookie consent banner or in your account settings.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-heading font-bold text-foreground">6. Contact</h2>
            <p className="text-sm text-muted-foreground">For privacy inquiries, contact us at <a href="mailto:tanakazinyengere2@gmail.com" className="text-primary hover:underline">tanakazinyengere2@gmail.com</a>.</p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Privacy;
