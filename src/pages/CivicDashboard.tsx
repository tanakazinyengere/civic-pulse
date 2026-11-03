import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Trophy,
  Target,
  Award,
  Zap,
  Linkedin,
  Flame,
  Vote,
  MessageSquare,
  Medal,
  Handshake,
  Globe2,
  Wallet,
  Star,
  Sprout,
  Eye,
  Megaphone,
  Users,
  Shield,
  Check,
  type LucideIcon,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import CivicLevel from '@/components/CivicLevel';
import Footer from '@/components/Footer';
import ThemeToggle from '@/components/ThemeToggle';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import LinkedInCard from '@/components/LinkedInCard';

interface Badge {
  icon: LucideIcon;
  name: string;
  desc: string;
}

const badgeData: Badge[] = [
  { icon: Flame, name: 'First Spark', desc: 'Submit your first concern' },
  { icon: Vote, name: 'Active Voter', desc: 'Vote on 10 concerns' },
  { icon: MessageSquare, name: 'Loud Voice', desc: 'Leave 5 comments' },
  { icon: Medal, name: 'Streak Master', desc: '7-day activity streak' },
  { icon: Handshake, name: 'Team Player', desc: 'Contribute to a resolution' },
  { icon: Globe2, name: 'Globe Trotter', desc: 'Report in 3 different cities' },
  { icon: Wallet, name: 'Fundraiser', desc: 'Create a community fund' },
  { icon: Star, name: 'Top Voice', desc: 'Reach the monthly leaderboard' },
];

const milestones: { points: number; label: string; icon: LucideIcon }[] = [
  { points: 0, label: 'Newcomer', icon: Sprout },
  { points: 50, label: 'Observer', icon: Eye },
  { points: 150, label: 'Reporter', icon: Megaphone },
  { points: 500, label: 'Advocate', icon: Users },
  { points: 1000, label: 'Champion', icon: Trophy },
  { points: 2500, label: 'Guardian', icon: Shield },
  { points: 5000, label: 'Legend', icon: Star },
  { points: 10000, label: 'Civic Hero', icon: Award },
];

const CivicDashboard = () => {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { t } = useLanguage();
  const points = profile?.points || 0;
  const level = profile?.level || 1;
  const [linkedInOpen, setLinkedInOpen] = useState(false);
  const [reportCount, setReportCount] = useState(0);

  useEffect(() => {
    if (!user) return;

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
  }, [user]);

  const badges = badgeData.map((badge, index) => ({
    ...badge,
    earned: index === 0 ? reportCount > 0 : false,
  }));

  const stats = [
    { icon: Target, label: 'Concerns', value: reportCount.toString() },
    { icon: Trophy, label: 'Level', value: level.toString() },
    { icon: Zap, label: 'Points', value: points.toLocaleString() },
    { icon: Award, label: 'Badges', value: `${badges.filter((b) => b.earned).length}/${badges.length}` },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="civic-gradient border-b border-primary/20">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-primary-foreground hover:text-primary-foreground/80 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <Zap className="w-4 h-4 text-[hsl(var(--civic-cyan))]" />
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
        <Button onClick={() => setLinkedInOpen(true)} className="w-full gap-2 bg-[#0077B5] hover:bg-[#006097] text-white">
          <Linkedin className="w-4 h-4" /> Share Your Civic Leadership Card
        </Button>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardContent className="pt-4 pb-4 text-center">
                <stat.icon className="w-5 h-5 mx-auto text-[hsl(var(--civic-cyan))] mb-1" />
                <p className="text-xl font-bold text-foreground">{stat.value}</p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Level Roadmap</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {milestones.map((milestone, index) => {
                const reached = points >= milestone.points;
                const isCurrentLevel =
                  milestone.points <= points &&
                  (milestones[index + 1] ? milestones[index + 1].points > points : true);
                const Icon = milestone.icon;

                return (
                  <div
                    key={milestone.label}
                    className={`flex items-center gap-3 p-2 rounded-lg ${isCurrentLevel ? 'bg-primary/10 border border-primary/20' : ''}`}
                  >
                    <Icon className={`w-5 h-5 ${reached ? 'text-primary' : 'text-muted-foreground opacity-40'}`} />
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${isCurrentLevel ? 'text-primary' : 'text-foreground'}`}>{milestone.label}</p>
                      <p className="text-[10px] text-muted-foreground">{milestone.points.toLocaleString()} points</p>
                    </div>
                    {reached && <Check className="w-4 h-4 text-[hsl(var(--success))]" />}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Badges</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {badges.map((badge) => (
                <div
                  key={badge.name}
                  className={`text-center p-3 rounded-lg border ${badge.earned ? 'bg-primary/5 border-primary/20 civic-glow' : 'opacity-40 grayscale'}`}
                >
                  <badge.icon className="w-6 h-6 mx-auto mb-1 text-primary" />
                  <p className="text-xs font-semibold text-foreground">{badge.name}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{badge.desc}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <Button variant="outline" onClick={() => navigate('/pricing')}>
            Power up for faster progression
          </Button>
        </div>
      </div>

      <LinkedInCard open={linkedInOpen} onClose={() => setLinkedInOpen(false)} />
      <Footer />
    </div>
  );
};

export default CivicDashboard;
