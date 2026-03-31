import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Shield, CheckCircle, XCircle, BarChart3, Activity, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Profile {
  id: string;
  user_id: string;
  display_name: string;
  user_type: string;
  municipality_verified: boolean;
  points: number;
  level: number;
  city: string | null;
  country: string | null;
  created_at: string;
}

const AdminDashboard = () => {
  const { isAdmin, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'overview' | 'users' | 'verification'>('overview');

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      toast.error('Admin access required');
      navigate('/dashboard');
    }
  }, [isAdmin, authLoading]);

  useEffect(() => {
    const fetchProfiles = async () => {
      const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
      if (data) setProfiles(data as Profile[]);
      setLoading(false);
    };
    fetchProfiles();
  }, []);

  const pendingMunicipalities = profiles.filter((p) => p.user_type === 'municipality' && !p.municipality_verified);
  const totalUsers = profiles.length;
  const municipalityUsers = profiles.filter((p) => p.user_type === 'municipality').length;
  const verifiedMunicipalities = profiles.filter((p) => p.municipality_verified).length;

  const handleVerify = async (userId: string, verify: boolean) => {
    const { error } = await supabase
      .from('profiles')
      .update({ municipality_verified: verify })
      .eq('user_id', userId);
    if (error) { toast.error('Failed to update'); return; }
    setProfiles((prev) =>
      prev.map((p) => (p.user_id === userId ? { ...p, municipality_verified: verify } : p))
    );
    toast.success(verify ? 'Municipality verified! ✅' : 'Verification revoked');
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="civic-gradient border-b border-primary/20">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={() => navigate('/dashboard')} className="text-primary-foreground/70 hover:text-primary-foreground">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <Zap className="w-5 h-5 text-[hsl(var(--civic-cyan))]" />
          <h1 className="text-lg font-bold text-primary-foreground font-heading">{t('app.name')} Admin</h1>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-4xl space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Users', value: totalUsers, icon: Users, color: 'text-primary' },
            { label: 'Municipalities', value: municipalityUsers, icon: Shield, color: 'text-accent' },
            { label: 'Verified', value: verifiedMunicipalities, icon: CheckCircle, color: 'text-[hsl(var(--success))]' },
            { label: 'Pending', value: pendingMunicipalities.length, icon: Activity, color: 'text-[hsl(var(--accent))]' },
          ].map((s) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card border rounded-xl p-4 text-center"
            >
              <s.icon className={`w-5 h-5 mx-auto mb-2 ${s.color}`} />
              <p className="text-2xl font-bold text-card-foreground">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="flex bg-card rounded-lg border p-1 gap-1">
          {[
            { key: 'overview' as const, label: 'Overview', icon: BarChart3 },
            { key: 'users' as const, label: 'All Users', icon: Users },
            { key: 'verification' as const, label: 'Verification', icon: Shield },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium flex-1 justify-center transition-all ${
                tab === t.key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <t.icon className="w-4 h-4" />
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'overview' && (
          <div className="space-y-4">
            <div className="bg-card border rounded-xl p-5">
              <h3 className="font-heading font-semibold text-card-foreground mb-3 flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" />
                Recent Activity
              </h3>
              <div className="space-y-3">
                {profiles.slice(0, 5).map((p) => (
                  <div key={p.id} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                        {p.display_name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-card-foreground">{p.display_name}</p>
                        <p className="text-[10px] text-muted-foreground">{p.user_type} · {new Date(p.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">{p.city || 'N/A'}, {p.country || 'N/A'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="bg-card border rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">User</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Type</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Points</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Level</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Location</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {profiles.map((p) => (
                    <tr key={p.id} className="border-t hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-card-foreground">{p.display_name}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          p.user_type === 'municipality' ? 'bg-accent/15 text-accent' : 'bg-primary/10 text-primary'
                        }`}>
                          {p.user_type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{p.points}</td>
                      <td className="px-4 py-3 text-muted-foreground">{p.level}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{p.city || '—'}, {p.country || '—'}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(p.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'verification' && (
          <div className="space-y-4">
            <h3 className="font-heading font-semibold text-foreground">
              Pending Municipality Verification ({pendingMunicipalities.length})
            </h3>
            {pendingMunicipalities.length === 0 ? (
              <div className="bg-card border rounded-xl p-8 text-center">
                <CheckCircle className="w-8 h-8 text-[hsl(var(--success))] mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">All clear! No pending requests</p>
              </div>
            ) : (
              pendingMunicipalities.map((p) => (
                <div key={p.id} className="bg-card border rounded-xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-sm font-semibold text-accent">
                      {p.display_name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-card-foreground">{p.display_name}</p>
                      <p className="text-xs text-muted-foreground">{p.city || 'N/A'}, {p.country || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => handleVerify(p.user_id, true)} size="sm" className="gap-1 text-xs">
                      <CheckCircle className="w-3 h-3" /> Verify
                    </Button>
                    <Button onClick={() => handleVerify(p.user_id, false)} size="sm" variant="outline" className="gap-1 text-xs">
                      <XCircle className="w-3 h-3" /> Decline
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
