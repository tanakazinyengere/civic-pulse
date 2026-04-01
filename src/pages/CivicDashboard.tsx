import { useState } from 'react';
import { ArrowLeft, Trophy, Target, TrendingUp, Award, Zap, Linkedin } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import CivicLevel, { getLevelInfo, getNextLevel } from '@/components/CivicLevel';
import Footer from '@/components/Footer';
import ThemeToggle from '@/components/ThemeToggle';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import LinkedInCard from '@/components/LinkedInCard';

const badges = [
  { emoji: '🔥', name: 'First Spark', desc: 'Submit your first concern', earned: true },
  { emoji: '🗳️', name: 'Active Voter', desc: 'Vote on 10 concerns', earned: true },
  { emoji: '💬', name: 'Loud Voice', desc: 'Leave 5 comments', earned: false },
  { emoji: '🏅', name: 'Streak Master', desc: '7-day activity streak', earned: false },
  { emoji: '🤝', name: 'Team Player', desc: 'Contribute to a resolution', earned: false },
  { emoji: '🌍', name: 'Globe Trotter', desc: 'Report in 3 different cities', earned: false },
  { emoji: '💰', name: 'Fundraiser', desc: 'Create a community fund', earned: false },
  { emoji: '⭐', name: 'Top Voice', desc: 'Reach the monthly leaderboard', earned: false },
];

const milestones = [
  { points: 0, label: 'Newcomer', emoji: '🌱', reached: true },
  { points: 50, label: 'Observer', emoji: '👀', reached: true },
  { points: 150, label: 'Reporter', emoji: '📢', reached: false },
  { points: 500, label: 'Advocate', emoji: '🗣️', reached: false },
  { points: 1000, label: 'Champion', emoji: '🏆', reached: false },
  { points: 2500, label: 'Guardian', emoji: '🛡️', reached: false },
  { points: 5000, label: 'Legend', emoji: '⭐', reached: false },
  { points: 10000, label: 'Civic Hero', emoji: '🦸', reached: false },
];

const CivicDashboard = () => {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { t } = useLanguage();
  const points = profile?.points || 0;
  const level = profile?.level || 1;
  const [linkedInOpen, setLinkedInOpen] = useState(false);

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
          {[
            { icon: Target, label: 'Concerns', value: '3' },
            { icon: TrendingUp, label: 'Votes Cast', value: '27' },
            { icon: Trophy, label: 'Rank', value: '#142' },
            { icon: Award, label: 'Badges', value: `${badges.filter(b => b.earned).length}/${badges.length}` },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="pt-4 pb-4 text-center">
                <s.icon className="w-5 h-5 mx-auto text-[hsl(var(--civic-cyan))] mb-1" />
                <p className="text-xl font-bold text-foreground">{s.value}</p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{s.label}</p>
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
              {milestones.map((m, i) => {
                const isCurrentLevel = m.points <= points && (milestones[i + 1] ? milestones[i + 1].points > points : true);
                return (
                  <div key={m.label} className={`flex items-center gap-3 p-2 rounded-lg ${isCurrentLevel ? 'bg-primary/10 border border-primary/20' : ''}`}>
                    <span className={`text-lg ${m.reached || m.points <= points ? '' : 'grayscale opacity-40'}`}>{m.emoji}</span>
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${isCurrentLevel ? 'text-primary' : 'text-foreground'}`}>{m.label}</p>
                      <p className="text-[10px] text-muted-foreground">{m.points.toLocaleString()} points</p>
                    </div>
                    {(m.reached || m.points <= points) && (
                      <span className="text-xs text-[hsl(var(--success))] font-semibold">✓</span>
                    )}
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
              {badges.map((b) => (
                <div key={b.name} className={`text-center p-3 rounded-lg border ${b.earned ? 'bg-primary/5 border-primary/20 civic-glow' : 'opacity-40 grayscale'}`}>
                  <span className="text-2xl block mb-1">{b.emoji}</span>
                  <p className="text-xs font-semibold text-foreground">{b.name}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{b.desc}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <Button variant="outline" onClick={() => navigate('/pricing')}>
            Power up for faster progression →
          </Button>
        </div>
      </div>

      <LinkedInCard open={linkedInOpen} onClose={() => setLinkedInOpen(false)} />
      <Footer />
    </div>
  );
};

export default CivicDashboard;
