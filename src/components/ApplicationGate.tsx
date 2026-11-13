import { useNavigate } from 'react-router-dom';
import { ArrowRight, LockKeyhole } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

interface ApplicationGateProps {
  /** Where to send the person after a successful sign-in. */
  redirectTo: string;
  title: string;
  body: string;
}

/**
 * Shown instead of an application form when nobody is signed in.
 * Applications are tied to an account so the applicant can be remembered,
 * contacted and reviewed.
 */
const ApplicationGate = ({ redirectTo, title, body }: ApplicationGateProps) => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="mx-auto max-w-xl rounded-[2rem] border bg-card p-7 text-center shadow-sm sm:p-9">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <LockKeyhole className="h-6 w-6" />
      </span>
      <h2 className="mt-5 font-heading text-2xl font-bold tracking-tight text-foreground">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">{body}</p>
      <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
        <Button
          onClick={() => navigate(`/auth?redirect=${encodeURIComponent(redirectTo)}`)}
          className="h-11 rounded-2xl px-5 text-sm font-semibold"
        >
          {t('gate.signIn')}
          <ArrowRight className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          onClick={() => navigate('/')}
          className="h-11 rounded-2xl px-5 text-sm font-semibold"
        >
          {t('gate.backHome')}
        </Button>
      </div>
      <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">{t('gate.note')}</p>
    </div>
  );
};

export default ApplicationGate;
