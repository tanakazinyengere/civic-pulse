import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BrandMark from '@/components/BrandMark';

const Terms = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background">
      <header className="civic-gradient border-b border-primary/20">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-primary-foreground/70 hover:text-primary-foreground min-h-[44px]"><ArrowLeft className="w-5 h-5" /></button>
          <BrandMark className="h-5 w-5 text-[hsl(var(--civic-cyan))]" />
          <h1 className="text-lg font-bold text-primary-foreground font-heading">Terms of Service</h1>
        </div>
      </header>
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-6">
          <p className="text-muted-foreground text-xs">Last updated: {new Date().toLocaleDateString()}</p>

          <section className="space-y-2">
            <h2 className="text-lg font-heading font-bold text-foreground">1. Acceptance of Terms</h2>
            <p className="text-sm text-muted-foreground">By using Civic Pulse, you agree to these Terms of Service. If you do not agree, please do not use the platform.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-heading font-bold text-foreground">2. User Responsibilities</h2>
            <p className="text-sm text-muted-foreground">You are responsible for the accuracy and legality of content you submit. Harassment, spam, and malicious content are strictly prohibited and will result in account termination.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-heading font-bold text-foreground">3. Disclaimer</h2>
            <p className="text-sm text-muted-foreground">Civic Pulse is provided for informational purposes only. Reports and community content are user-generated. Use at your own risk. We do not guarantee the accuracy of any report.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-heading font-bold text-foreground">4. Payments & Refunds</h2>
            <p className="text-sm text-muted-foreground">Subscriptions and donations are processed via Lemon Squeezy. Pro subscriptions can be cancelled anytime. Donations are non-refundable. Subscription refunds are handled on a case-by-case basis within 14 days of purchase.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-heading font-bold text-foreground">5. DMCA & Copyright</h2>
            <p className="text-sm text-muted-foreground">We respect intellectual property. If you believe content on Civic Pulse infringes your copyright, contact us at <a href="mailto:tanakazinyengere2@gmail.com" className="text-primary hover:underline">tanakazinyengere2@gmail.com</a> with a DMCA notice.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-heading font-bold text-foreground">6. Accessibility</h2>
            <p className="text-sm text-muted-foreground">We are committed to making Civic Pulse accessible to all users. We follow WCAG 2.1 guidelines and continuously improve keyboard navigation, screen reader support, and color contrast.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-heading font-bold text-foreground">7. Limitation of Liability</h2>
            <p className="text-sm text-muted-foreground">Civic Pulse and its creator Tanaka Zinyengere shall not be liable for any indirect, incidental, or consequential damages arising from use of the platform.</p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Terms;
