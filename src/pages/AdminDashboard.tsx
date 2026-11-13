import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Shield, CheckCircle, XCircle, BarChart3, Activity, Star, Eye, Trash2, Handshake, Megaphone } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import BrandMark from '@/components/BrandMark';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import {
  readAllApplications,
  setApplicationStatus,
  type ProgrammeApplication,
} from '@/lib/programmeApplications';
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

interface SponsorEntry {
  id: string;
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  logo_url: string | null;
  personal_note: string | null;
  status: string;
  created_at: string;
}

const AdminDashboard = () => {
  const { isAdmin, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [sponsors, setSponsors] = useState<SponsorEntry[]>([]);
  const [applications, setApplications] = useState<ProgrammeApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'overview' | 'users' | 'verification' | 'sponsors' | 'programmes'>('overview');

  useEffect(() => {
    setApplications(readAllApplications());
  }, []);

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      toast.error('Admin access required');
      navigate('/dashboard');
    }
  }, [isAdmin, authLoading]);

  useEffect(() => {
    const fetchData = async () => {
      const [profilesRes, sponsorsRes] = await Promise.all([
        supabase.from('profiles').select('*').order('created_at', { ascending: false }),
        supabase.from('sponsors').select('*').order('created_at', { ascending: false }),
      ]);
      if (profilesRes.data) setProfiles(profilesRes.data as Profile[]);
      if (sponsorsRes.data) setSponsors(sponsorsRes.data as SponsorEntry[]);
      setLoading(false);
    };
    fetchData();
  }, []);

  const pendingMunicipalities = profiles.filter((p) => p.user_type === 'municipality' && !p.municipality_verified);
  const pendingSponsors = sponsors.filter(s => s.status === 'pending');
  const pendingApplications = applications.filter((a) => a.status === 'new');
  const totalUsers = profiles.length;
  const municipalityUsers = profiles.filter((p) => p.user_type === 'municipality').length;
  const verifiedMunicipalities = profiles.filter((p) => p.municipality_verified).length;

  const handleVerify = async (userId: string, verify: boolean) => {
    const { error } = await supabase.from('profiles').update({ municipality_verified: verify }).eq('user_id', userId);
    if (error) { toast.error('Failed to update'); return; }
    setProfiles((prev) => prev.map((p) => (p.user_id === userId ? { ...p, municipality_verified: verify } : p)));
    toast.success(verify ? 'Municipality verified! ' : 'Verification revoked');
  };

  const handleSponsorAction = async (id: string, action: 'approve' | 'reject') => {
    if (action === 'approve') {
      const { error } = await supabase.from('sponsors').update({ status: 'live' }).eq('id', id);
      if (error) { toast.error('Failed'); return; }
      setSponsors(prev => prev.map(s => s.id === id ? { ...s, status: 'live' } : s));
      toast.success('Sponsor approved! ');
    } else {
      const { error } = await supabase.from('sponsors').delete().eq('id', id);
      if (error) { toast.error('Failed'); return; }
      setSponsors(prev => prev.filter(s => s.id !== id));
      toast.success('Entry removed');
    }
  };

  const handleApplicationAction = (
    kind: ProgrammeApplication['kind'],
    id: string,
    status: 'approved' | 'declined'
  ) => {
    setApplicationStatus(kind, id, status);
    setApplications(readAllApplications());
    toast.success(status === 'approved' ? 'Application approved' : 'Application declined');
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
          <button onClick={() => navigate('/dashboard')} className="text-primary-foreground/70 hover:text-primary-foreground min-h-[44px]">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <BrandMark className="h-5 w-5 text-[hsl(var(--civic-cyan))]" />
          <h1 className="text-lg font-bold text-primary-foreground font-heading">{t('app.name')} Admin</h1>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-4xl space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Users', value: totalUsers, icon: Users, color: 'text-primary' },
            { label: 'Municipalities', value: municipalityUsers, icon: Shield, color: 'text-accent' },
            { label: 'Verified', value: verifiedMunicipalities, icon: CheckCircle, color: 'text-[hsl(var(--success))]' },
            { label: 'Sponsors', value: sponsors.filter(s => s.status === 'live').length, icon: Star, color: 'text-[hsl(var(--civic-gold))]' },
          ].map((s) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="liquid-glass rounded-3xl p-4 text-center liquid-chrome-border">
              <s.icon className={`w-5 h-5 mx-auto mb-2 ${s.color}`} />
              <p className="text-2xl font-bold text-card-foreground">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="flex liquid-glass rounded-2xl border p-1 gap-1 flex-wrap">
          {[
            { key: 'overview' as const, label: 'Overview', icon: BarChart3 },
            { key: 'users' as const, label: 'Users', icon: Users },
            { key: 'verification' as const, label: 'Verify', icon: Shield },
            { key: 'sponsors' as const, label: `Sponsors (${pendingSponsors.length})`, icon: Star },
            { key: 'programmes' as const, label: `Programmes (${pendingApplications.length})`, icon: Handshake },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium flex-1 justify-center transition-all ${
                tab === t.key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <t.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </div>

        {tab === 'overview' && (
          <div className="space-y-4">
            <div className="liquid-glass rounded-3xl p-5 liquid-chrome-border">
              <h3 className="font-heading font-semibold text-card-foreground mb-3 flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" /> Recent Activity
              </h3>
              <div className="space-y-3">
                {profiles.slice(0, 5).map((p) => (
                  <div key={p.id} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                        {p.display_name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-card-foreground">{p.display_name}</p>
                        <p className="text-[10px] text-muted-foreground">{p.user_type} · {new Date(p.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">{p.city || 'N/A'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="liquid-glass rounded-3xl overflow-hidden liquid-chrome-border">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">User</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Type</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Pts</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Lvl</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Location</th>
                  </tr>
                </thead>
                <tbody>
                  {profiles.map((p) => (
                    <tr key={p.id} className="border-t border-border/30 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-card-foreground">{p.display_name}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          p.user_type === 'municipality' ? 'bg-accent/15 text-accent' : 'bg-primary/10 text-primary'
                        }`}>{p.user_type}</span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{p.points}</td>
                      <td className="px-4 py-3 text-muted-foreground">{p.level}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{p.city || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'verification' && (
          <div className="space-y-4">
            <h3 className="font-heading font-semibold text-foreground">Pending ({pendingMunicipalities.length})</h3>
            {pendingMunicipalities.length === 0 ? (
              <div className="liquid-glass rounded-3xl p-8 text-center liquid-chrome-border">
                <CheckCircle className="w-8 h-8 text-[hsl(var(--success))] mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">All clear! No pending requests</p>
              </div>
            ) : (
              pendingMunicipalities.map((p) => (
                <div key={p.id} className="liquid-glass rounded-3xl p-4 flex items-center justify-between liquid-chrome-border">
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
                    <Button onClick={() => handleVerify(p.user_id, true)} size="sm" className="gap-1 text-xs rounded-2xl"><CheckCircle className="w-3 h-3" /> Verify</Button>
                    <Button onClick={() => handleVerify(p.user_id, false)} size="sm" variant="outline" className="gap-1 text-xs rounded-2xl"><XCircle className="w-3 h-3" /> Decline</Button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'sponsors' && (
          <div className="space-y-4">
            <h3 className="font-heading font-semibold text-foreground">Review Sponsor Submissions</h3>
            {sponsors.length === 0 ? (
              <div className="liquid-glass rounded-3xl p-8 text-center liquid-chrome-border">
                <Star className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No sponsor entries yet</p>
              </div>
            ) : (
              sponsors.map((s) => (
                <div key={s.id} className="liquid-glass rounded-3xl p-4 flex items-center justify-between gap-3 liquid-chrome-border">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-full overflow-hidden liquid-glass border shrink-0">
                      {(s.logo_url || s.avatar_url) ? (
                        <img src={s.logo_url || s.avatar_url || ''} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-sm font-bold text-primary">
                          {s.display_name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-card-foreground truncate">{s.display_name}</p>
                      {s.personal_note && <p className="text-xs text-muted-foreground truncate italic">"{s.personal_note}"</p>}
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                        s.status === 'live' ? 'bg-[hsl(var(--success))]/10 text-[hsl(var(--success))]' :
                        s.status === 'pending' ? 'bg-accent/10 text-accent' : 'bg-destructive/10 text-destructive'
                      }`}>{s.status}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    {s.status === 'pending' && (
                      <Button onClick={() => handleSponsorAction(s.id, 'approve')} size="sm" className="gap-1 text-xs rounded-2xl">
                        <CheckCircle className="w-3 h-3" /> Approve
                      </Button>
                    )}
                    <Button onClick={() => handleSponsorAction(s.id, 'reject')} size="sm" variant="outline" className="gap-1 text-xs rounded-2xl">
                      <Trash2 className="w-3 h-3" /> Remove
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
        {tab === 'programmes' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-heading font-semibold text-foreground">Programme applications</h3>
              <span className="text-xs text-muted-foreground">{pendingApplications.length} awaiting review</span>
            </div>
            {applications.length === 0 ? (
              <div className="liquid-glass rounded-3xl p-8 text-center liquid-chrome-border">
                <Handshake className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No partner or ambassador applications yet</p>
              </div>
            ) : (
              applications.map((a) => (
                <div key={`${a.kind}-${a.id}`} className="liquid-glass rounded-3xl p-4 space-y-3 liquid-chrome-border">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-primary">
                        {a.kind === 'partner' ? <Handshake className="w-4 h-4" /> : <Megaphone className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-card-foreground truncate">
                          {a.kind === 'partner' ? a.organisation || a.applicantName : a.applicantName}
                        </p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          {a.kind === 'partner' ? 'Partner' : 'Ambassador'} · {a.applicantEmail || 'no email'} ·{' '}
                          {new Date(a.submittedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-medium shrink-0 ${
                        a.status === 'approved'
                          ? 'bg-[hsl(var(--success))]/10 text-[hsl(var(--success))]'
                          : a.status === 'new'
                          ? 'bg-accent/10 text-accent'
                          : 'bg-destructive/10 text-destructive'
                      }`}
                    >
                      {a.status}
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed text-muted-foreground line-clamp-3">
                    {a.kind === 'partner'
                      ? a.message || `${a.role || 'Contact'} · ${a.city || 'No city'} · package: ${a.packageId}`
                      : a.why || `${a.age || '—'} years old · ${a.city || 'No city'}`}
                  </p>

                  {a.status === 'new' && (
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleApplicationAction(a.kind, a.id, 'approved')}
                        size="sm"
                        className="gap-1 text-xs rounded-2xl"
                      >
                        <CheckCircle className="w-3 h-3" /> Approve
                      </Button>
                      <Button
                        onClick={() => handleApplicationAction(a.kind, a.id, 'declined')}
                        size="sm"
                        variant="outline"
                        className="gap-1 text-xs rounded-2xl"
                      >
                        <XCircle className="w-3 h-3" /> Decline
                      </Button>
                    </div>
                  )}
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
