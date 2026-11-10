import { useEffect, useState } from 'react';
import { ArrowLeft, Trophy, Target, Zap, Linkedin, Check } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import BrandMark from '@/components/BrandMark';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { getLocalReportsByUser } from '@/lib/localReports';
import { getXpForUser } from '@/lib/xp';
import CivicLevel, { getLevelForPoints, levelData } from '@/components/CivicLevel';
import ThemeToggle from '@/components/ThemeToggle';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import LinkedInCard from '@/components/LinkedInCard';

const milestones = levelData.map((item) => ({
  level: item.level,
  points: item.minPoints,
  icon: item.icon,
}));

const CivicDashboard = () => {
  const navigate = useNavigate();
  const { user, profile, isDemo } = useAuth();
  const { t } = useLanguage();
  const points = Math.max(Number(profile?.points) || 0, getXpForUser(user?.id));
  const level = getLevelForPoints(points).level;
  const [linkedInOpen, setLinkedInOpen] = useState(false);
  const [reportCount, setReportCount] = useState(0);

  useEffect(() => {
    if (!user) return;

    if (isDemo) {
      setReportCount(getLocalReportsByUser(user.id).length);
      return;
    }

    let active = true;
    supabase
      .from('reports')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .then(({ count }) => {
        if (active) setReportCount(count ?? 0);
      });

    return () => {
      active = false;
    };
  }, [user, isDemo]);

  const stats = [
    { icon: Target, label: t('civic.reports'), value: reportCount.toString() },
    { icon: Trophy, label: t('civic.level'), value: level.toString() },
    { icon: Zap, label: t('civic.points'), value: points.toLocaleString() },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="civic-gradient border-b border-primary/20">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-primary-foreground hover:text-primary-foreground/80 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <BrandMark className="h-4 w-4 text-[hsl(var(--civic-cyan))]" />
            <span className="font-heading font-bold text-lg">{t('nav.profile')}</span>
          </button>
          <div className="flex items-center gap-1">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex-1 container mx-auto px-4 py-8 max-w-3xl space-y-6">
        <Card>
          <CardContent className="pt-6">
            <CivicLevel points={points} level={level} />
          </CardContent>
        </Card>

        {/* LinkedIn Share */}
        <Button
          data-tip="share-card"
          onClick={() => setLinkedInOpen(true)}
          className="w-full gap-2 bg-[#0077B5] text-white hover:bg-[#006097]"
        >
          <Linkedin className="w-4 h-4" /> {t('civic.share')}
        </Button>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardContent className="px-2 pt-4 pb-4 text-center">
                <stat.icon className="w-5 h-5 mx-auto text-[hsl(var(--civic-cyan))] mb-1" />
                <p className="text-xl font-bold text-foreground">{stat.value}</p>
                <p className="truncate text-[10px] text-muted-foreground uppercase tracking-wider">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card data-tip="level-roadmap">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{t('civic.roadmap')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {milestones.map((milestone, index) => {
                const reached = points >= milestone.points;
                const isCurrentLevel =
                  milestone.points <= points &&
                  (milestones[index + 1] ? milestones[index + 1].points > points : true);
                const Icon = milestone.icon;
                const label = t(`level.${milestone.level}`);

                return (
                  <div
                    key={milestone.level}
                    className={`flex items-center gap-3 p-2 rounded-lg ${isCurrentLevel ? 'bg-primary/10 border border-primary/20' : ''}`}
                  >
                    <Icon className={`w-5 h-5 ${reached ? 'text-primary' : 'text-muted-foreground opacity-40'}`} />
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${isCurrentLevel ? 'text-primary' : 'text-foreground'}`}>{label}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {t('level.points', { points: milestone.points.toLocaleString() })}
                      </p>
                    </div>
                    {reached && <Check className="w-4 h-4 text-[hsl(var(--success))]" />}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <Button variant="outline" onClick={() => navigate('/pricing')}>
            {t('civic.viewPlans')}
          </Button>
        </div>
      </div>

      <LinkedInCard open={linkedInOpen} onClose={() => setLinkedInOpen(false)} />
    </div>
  );
};

export default CivicDashboard;
