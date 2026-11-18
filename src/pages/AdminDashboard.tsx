import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Shield, CheckCircle, XCircle, BarChart3, Activity, Star, Eye, Trash2, Handshake, Megaphone, Building2, BadgeCheck, Landmark, AlertTriangle, FileText, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import BrandMark from '@/components/BrandMark';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { api } from '@/lib/api';
import { syncRemoteCaches } from '@/lib/remoteCaches';
import {
  readAllApplications,
  setApplicationStatus,
  type ProgrammeApplication,
} from '@/lib/programmeApplications';
import {
  ORGANISATIONS_EVENT,
  readOrganisationCategories,
  readOrganisations,
  reviewVerification,
  saveOrganisationCategories,
  type Organisation,
  type VerificationLevel,
} from '@/lib/organisations';
import VerificationBadge from '@/components/VerificationBadge';
import { ROLE_LABELS, type MembershipRole, type OfficerApplication } from '@/lib/officers';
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
  const [officerApplications, setOfficerApplications] = useState<OfficerApplication[]>([]);
  const [officerNotes, setOfficerNotes] = useState<Record<string, string>>({});
  const [officerRoles, setOfficerRoles] = useState<Record<string, MembershipRole>>({});
  const [organisations, setOrganisations] = useState<Organisation[]>([]);
  const [orgCategories, setOrgCategories] = useState<string[]>([]);
  const [orgNotes, setOrgNotes] = useState<Record<string, string>>({});
  const [applicationNotes, setApplicationNotes] = useState<Record<string, string>>({});
  const [newCategory, setNewCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'overview' | 'users' | 'verification' | 'sponsors' | 'programmes' | 'organisations' | 'officers'>('overview');

  useEffect(() => {
    const refresh = () => {
      setApplications(readAllApplications());
      setOrganisations(readOrganisations());
      setOrgCategories(readOrganisationCategories());
    };
    refresh();
    window.addEventListener(ORGANISATIONS_EVENT, refresh);
    if (isAdmin) {
      void syncRemoteCaches().then(refresh);
    }
    return () => window.removeEventListener(ORGANISATIONS_EVENT, refresh);
  }, [isAdmin]);

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      toast.error('Admin access required');
      navigate('/dashboard');
    }
  }, [isAdmin, authLoading, navigate]);

  useEffect(() => {
    if (!isAdmin) return;

    const fetchData = async () => {
      try {
        const [profilesRes, sponsorsRes, officerRes] = await Promise.all([
          api.profile.list(),
          api.sponsors.all(),
          api.officerApplications.list().catch(() => ({ applications: [] })),
        ]);
        setProfiles((profilesRes.profiles || []) as Profile[]);
        setSponsors((sponsorsRes.sponsors || []) as SponsorEntry[]);
        setOfficerApplications((officerRes.applications || []) as OfficerApplication[]);
      } catch (error) {
        console.warn('Could not load admin data:', error);
      }
      setLoading(false);
    };
    void fetchData();
  }, [isAdmin]);

  const pendingMunicipalities = profiles.filter((p) => p.user_type === 'municipality' && !p.municipality_verified);
  const pendingSponsors = sponsors.filter(s => s.status === 'pending');
  const pendingApplications = applications.filter((a) => a.status === 'new');
  const pendingOfficerApplications = officerApplications.filter((a) => a.status === 'pending');
  const pendingOrganisations = organisations.filter(
    (organisation) => organisation.verificationRequest === 'pending' || organisation.verificationRequest === 'hold'
  );
  const organisationQueue = [...organisations].sort((a, b) => {
    const rank = (organisation: Organisation) => {
      if (organisation.verificationRequest === 'pending') return 0;
      if (organisation.verificationRequest === 'hold') return 1;
      if (organisation.verificationRequest === 'rejected') return 2;
      if (organisation.verificationRequest === 'none') return 3;
      return 4;
    };
    return rank(a) - rank(b) || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
  const totalUsers = profiles.length;
  const municipalityUsers = profiles.filter((p) => p.user_type === 'municipality').length;
  const verifiedMunicipalities = profiles.filter((p) => p.municipality_verified).length;

  const handleVerify = async (userId: string, verify: boolean) => {
    try {
      await api.profile.setMunicipalityVerified(userId, verify);
      setProfiles((prev) => prev.map((p) => (p.user_id === userId ? { ...p, municipality_verified: verify } : p)));
      toast.success(verify ? 'Municipality verified! ' : 'Verification revoked');
    } catch (error: any) {
      toast.error(error?.message || 'Failed to update');
    }
  };

  const handleSponsorAction = async (id: string, action: 'approve' | 'reject') => {
    try {
      if (action === 'approve') {
        await api.sponsors.setStatus(id, 'live');
        setSponsors(prev => prev.map(s => s.id === id ? { ...s, status: 'live' } : s));
        toast.success('Sponsor approved! ');
      } else {
        await api.sponsors.remove(id);
        setSponsors(prev => prev.filter(s => s.id !== id));
        toast.success('Entry removed');
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed');
    }
  };

  const handleApplicationAction = (
    kind: ProgrammeApplication['kind'],
    id: string,
    status: 'approved' | 'declined'
  ) => {
    const note = (applicationNotes[`${kind}-${id}`] || '').trim();
    setApplicationStatus(kind, id, status, note || undefined);
    setApplications(readAllApplications());
    setApplicationNotes((previous) => ({ ...previous, [`${kind}-${id}`]: '' }));
    toast.success(status === 'approved' ? 'Application approved' : 'Application declined');
  };

  const handleOfficerReview = async (
    id: string,
    status: 'approved' | 'declined'
  ) => {
    const note = (officerNotes[id] || '').trim();
    const role = officerRoles[id] || 'officer';
    try {
      const { application } = await api.officerApplications.review(id, status, note || undefined, role);
      setOfficerApplications((current) =>
        current.map((item) => (item.id === id ? (application as OfficerApplication) : item))
      );
      setOfficerNotes((previous) => ({ ...previous, [id]: '' }));
      toast.success(status === 'approved' ? 'Institutional access approved' : 'Application declined');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not review the application');
    }
  };

  const handleOrganisationReview = (
    handle: string,
    action: 'approved' | 'rejected' | 'hold',
    level: VerificationLevel = 'verified'
  ) => {
    const note = (orgNotes[handle] || '').trim();
    if (action === 'rejected' && !note) {
      toast.error(t('org.admin.rejectNeedsNote'));
      return;
    }
    reviewVerification(handle, action, note, level);
    setOrganisations(readOrganisations());
    setOrgNotes((previous) => ({ ...previous, [handle]: '' }));
    toast.success(
      action === 'approved'
        ? level === 'institutional'
          ? t('org.admin.institutional')
          : t('org.admin.approved')
        : action === 'rejected'
        ? t('org.admin.rejected')
        : t('org.admin.held')
    );
  };

  const addCategory = () => {
    const value = newCategory.trim();
    if (!value) return;
    saveOrganisationCategories([...orgCategories, value]);
    setOrgCategories(readOrganisationCategories());
    setNewCategory('');
    toast.success(t('org.admin.categoryAdded'));
  };

  const removeCategory = (category: string) => {
    saveOrganisationCategories(orgCategories.filter((item) => item !== category));
    setOrgCategories(readOrganisationCategories());
    toast.success(t('org.admin.categoryRemoved'));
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
            { key: 'organisations' as const, label: `${t('org.admin.tab')} (${pendingOrganisations.length})`, icon: Building2 },
            { key: 'officers' as const, label: `Officers (${pendingOfficerApplications.length})`, icon: Landmark },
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

                  <details className="rounded-2xl border border-border/60 bg-muted/20 p-3">
                    <summary className="cursor-pointer text-[11px] font-semibold text-foreground">
                      {t('application.history')} ({a.history.length})
                    </summary>
                    <ol className="mt-2 space-y-2">
                      {a.history.map((event) => (
                        <li key={event.id} className="text-[11px] leading-relaxed text-muted-foreground">
                          <span className="font-semibold text-foreground">
                            {t(`application.event.${event.action}`)}
                          </span>
                          {' · '}
                          {new Date(event.at).toLocaleString()}
                          {event.note && <span className="block">“{event.note}”</span>}
                        </li>
                      ))}
                    </ol>
                  </details>

                  {a.status === 'new' && (
                    <div className="space-y-2">
                      <textarea
                        value={applicationNotes[`${a.kind}-${a.id}`] || ''}
                        onChange={(event) =>
                          setApplicationNotes((previous) => ({
                            ...previous,
                            [`${a.kind}-${a.id}`]: event.target.value,
                          }))
                        }
                        rows={2}
                        placeholder={t('application.notePlaceholder')}
                        className="w-full rounded-xl border border-border/70 bg-background px-3 py-2 text-xs text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                      />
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
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
        {tab === 'organisations' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-heading font-semibold text-foreground">{t('org.admin.title')}</h3>
                <p className="text-xs text-muted-foreground">
                  {t('org.admin.pending', { count: String(pendingOrganisations.length) })}
                </p>
              </div>
              <span className="text-xs text-muted-foreground">{organisations.length} pages</span>
            </div>

            {organisationQueue.length === 0 ? (
              <div className="liquid-glass rounded-3xl p-8 text-center liquid-chrome-border">
                <Building2 className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">{t('org.admin.empty')}</p>
              </div>
            ) : (
              organisationQueue.map((organisation) => {
                const canReview =
                  organisation.verificationRequest === 'pending' ||
                  organisation.verificationRequest === 'hold' ||
                  organisation.verificationRequest === 'rejected';
                const location = [organisation.city, organisation.province, organisation.country]
                  .filter(Boolean)
                  .join(', ');
                const requestTone =
                  organisation.verificationRequest === 'pending'
                    ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                    : organisation.verificationRequest === 'approved'
                    ? 'bg-[hsl(var(--success))]/10 text-[hsl(var(--success))]'
                    : organisation.verificationRequest === 'hold'
                    ? 'bg-orange-500/10 text-orange-700 dark:text-orange-300'
                    : organisation.verificationRequest === 'rejected'
                    ? 'bg-destructive/10 text-destructive'
                    : 'bg-muted text-muted-foreground';

                return (
                  <div key={organisation.handle} className="liquid-glass rounded-3xl p-4 space-y-3 liquid-chrome-border">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-2xl overflow-hidden bg-primary/10 flex items-center justify-center shrink-0 text-sm font-bold text-primary">
                          {organisation.logoUrl ? (
                            <img src={organisation.logoUrl} alt="" className="w-full h-full object-cover" />
                          ) : (
                            organisation.name.slice(0, 2).toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-card-foreground truncate">{organisation.name}</p>
                          <p className="text-[11px] text-muted-foreground truncate">
                            @{organisation.handle} · {organisation.category}
                            {location ? ` · ${location}` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <VerificationBadge level={organisation.verificationLevel} />
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${requestTone}`}>
                          {t(`org.admin.request.${organisation.verificationRequest}`)}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-muted-foreground line-clamp-2">
                      {organisation.description || t('org.admin.none')}
                    </p>

                    <div className="grid gap-1.5 rounded-2xl bg-muted/40 p-3 text-[11px] text-muted-foreground sm:grid-cols-2">
                      <span>
                        <span className="font-semibold text-foreground">{t('org.field.email')}: </span>
                        {organisation.publicEmail || '—'}
                      </span>
                      <span>
                        <span className="font-semibold text-foreground">{t('org.field.representative')}: </span>
                        {organisation.primaryRepresentative || '—'}
                      </span>
                      <span className="sm:col-span-2">
                        <span className="font-semibold text-foreground">{t('org.admin.docs')}: </span>
                        {organisation.documentation || '—'}
                      </span>
                    </div>

                    <details className="rounded-2xl border border-border/60 bg-muted/20 p-3">
                      <summary className="cursor-pointer text-[11px] font-semibold text-foreground">
                        {t('org.admin.history')} ({organisation.verificationHistory.length})
                      </summary>
                      {organisation.verificationHistory.length === 0 ? (
                        <p className="mt-2 text-[11px] text-muted-foreground">{t('org.admin.none')}</p>
                      ) : (
                        <ol className="mt-2 space-y-2">
                          {organisation.verificationHistory.map((event) => (
                            <li key={event.id} className="text-[11px] leading-relaxed text-muted-foreground">
                              <span className="font-semibold text-foreground">{t(`org.event.${event.action}`)}</span>
                              {' · '}
                              {new Date(event.at).toLocaleString()}
                              {event.note && <span className="block">“{event.note}”</span>}
                            </li>
                          ))}
                        </ol>
                      )}
                    </details>

                    {canReview ? (
                      <div className="space-y-2">
                        <textarea
                          value={orgNotes[organisation.handle] || ''}
                          onChange={(event) =>
                            setOrgNotes((previous) => ({ ...previous, [organisation.handle]: event.target.value }))
                          }
                          rows={2}
                          placeholder={t('org.admin.notePlaceholder')}
                          className="w-full rounded-xl border border-border/70 bg-background px-3 py-2 text-xs text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                        />
                        <div className="flex flex-wrap gap-2">
                          <Button
                            onClick={() => handleOrganisationReview(organisation.handle, 'approved', 'verified')}
                            size="sm"
                            className="gap-1 text-xs rounded-2xl"
                          >
                            <BadgeCheck className="w-3 h-3" /> {t('org.admin.approve')}
                          </Button>
                          <Button
                            onClick={() => handleOrganisationReview(organisation.handle, 'approved', 'institutional')}
                            size="sm"
                            variant="outline"
                            className="gap-1 text-xs rounded-2xl"
                          >
                            <Landmark className="w-3 h-3" /> {t('org.admin.approveInstitutional')}
                          </Button>
                          <Button
                            onClick={() => handleOrganisationReview(organisation.handle, 'hold')}
                            size="sm"
                            variant="outline"
                            className="gap-1 text-xs rounded-2xl"
                          >
                            <AlertTriangle className="w-3 h-3" /> {t('org.admin.hold')}
                          </Button>
                          <Button
                            onClick={() => handleOrganisationReview(organisation.handle, 'rejected')}
                            size="sm"
                            variant="outline"
                            className="gap-1 text-xs rounded-2xl text-destructive hover:text-destructive"
                          >
                            <XCircle className="w-3 h-3" /> {t('org.admin.reject')}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <FileText className="w-3.5 h-3.5" />
                        {organisation.verificationRequest === 'none'
                          ? t('org.admin.none')
                          : t(`org.admin.request.${organisation.verificationRequest}`)}
                      </p>
                    )}
                  </div>
                );
              })
            )}

            <div className="liquid-glass rounded-3xl p-4 space-y-3 liquid-chrome-border">
              <div>
                <h4 className="font-heading font-semibold text-card-foreground">{t('org.admin.categories')}</h4>
                <p className="text-xs text-muted-foreground">{t('org.admin.categoriesBody')}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {orgCategories.map((category) => (
                  <span
                    key={category}
                    className="inline-flex items-center gap-1 rounded-full border bg-background px-2.5 py-1 text-[11px] text-foreground"
                  >
                    {category}
                    <button
                      onClick={() => removeCategory(category)}
                      aria-label={`${t('org.admin.categoryRemoved')}: ${category}`}
                      className="text-muted-foreground transition-colors hover:text-destructive"
                    >
                      <XCircle className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={newCategory}
                  onChange={(event) => setNewCategory(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      addCategory();
                    }
                  }}
                  placeholder={t('org.admin.categoryPlaceholder')}
                  className="h-9 min-w-0 flex-1 rounded-xl border border-border/70 bg-background px-3 text-xs text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                />
                <Button onClick={addCategory} size="sm" className="h-9 gap-1 rounded-xl px-3 text-xs">
                  <Plus className="w-3.5 h-3.5" /> {t('org.admin.categoryAdd')}
                </Button>
              </div>
            </div>
          </div>
        )}
        {tab === 'officers' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-heading font-semibold text-foreground">Institutional access</h3>
                <p className="text-xs text-muted-foreground">
                  {pendingOfficerApplications.length} awaiting review
                </p>
              </div>
              <span className="text-xs text-muted-foreground">{officerApplications.length} applications</span>
            </div>

            {officerApplications.length === 0 ? (
              <div className="liquid-glass rounded-3xl p-8 text-center liquid-chrome-border">
                <Landmark className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No institutional access applications yet</p>
              </div>
            ) : (
              [...officerApplications]
                .sort((a, b) => {
                  const rank = (value: OfficerApplication) =>
                    value.status === 'pending' ? 0 : value.status === 'approved' ? 1 : 2;
                  return rank(a) - rank(b) || new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
                })
                .map((application) => (
                  <div key={application.id} className="liquid-glass rounded-3xl p-4 space-y-3 liquid-chrome-border">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-2xl bg-orange-500/10 flex items-center justify-center shrink-0 text-orange-600 dark:text-orange-400">
                          <Landmark className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-card-foreground truncate">
                            {application.applicantName || application.applicantEmail || 'Applicant'}
                          </p>
                          <p className="text-[11px] text-muted-foreground truncate">
                            {application.institutionName} · {application.department} · {application.position}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-medium shrink-0 ${
                          application.status === 'approved'
                            ? 'bg-[hsl(var(--success))]/10 text-[hsl(var(--success))]'
                            : application.status === 'pending'
                            ? 'bg-accent/10 text-accent'
                            : 'bg-destructive/10 text-destructive'
                        }`}
                      >
                        {application.status}
                      </span>
                    </div>

                    <div className="grid gap-1.5 rounded-2xl bg-muted/40 p-3 text-[11px] text-muted-foreground sm:grid-cols-2">
                      <span>
                        <span className="font-semibold text-foreground">Jurisdiction: </span>
                        {application.jurisdiction || '—'}
                      </span>
                      <span>
                        <span className="font-semibold text-foreground">Institutional email: </span>
                        {application.institutionalEmail || '—'}
                      </span>
                      <span>
                        <span className="font-semibold text-foreground">Contact: </span>
                        {application.contact || '—'}
                      </span>
                      <span>
                        <span className="font-semibold text-foreground">Submitted: </span>
                        {new Date(application.submittedAt).toLocaleDateString()}
                      </span>
                      <span className="sm:col-span-2">
                        <span className="font-semibold text-foreground">Authorisation: </span>
                        {application.authorization || '—'}
                      </span>
                      {application.reviewerNote && (
                        <span className="sm:col-span-2">
                          <span className="font-semibold text-foreground">Reviewer note: </span>
                          {application.reviewerNote}
                        </span>
                      )}
                    </div>

                    {application.status === 'pending' ? (
                      <div className="space-y-2">
                        <label className="block text-[11px] font-semibold text-foreground">
                          Membership role
                          <select
                            value={officerRoles[application.id] || 'officer'}
                            onChange={(event) =>
                              setOfficerRoles((previous) => ({
                                ...previous,
                                [application.id]: event.target.value as MembershipRole,
                              }))
                            }
                            className="mt-1 h-9 w-full rounded-xl border border-border/70 bg-background px-3 text-xs text-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                          >
                            {(Object.keys(ROLE_LABELS) as MembershipRole[]).map((role) => (
                              <option key={role} value={role}>
                                {ROLE_LABELS[role]}
                              </option>
                            ))}
                          </select>
                        </label>
                        <textarea
                          value={officerNotes[application.id] || ''}
                          onChange={(event) =>
                            setOfficerNotes((previous) => ({
                              ...previous,
                              [application.id]: event.target.value,
                            }))
                          }
                          rows={2}
                          placeholder="Reason for the decision or evidence needed"
                          className="w-full rounded-xl border border-border/70 bg-background px-3 py-2 text-xs text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                        />
                        <div className="flex gap-2">
                          <Button
                            onClick={() => void handleOfficerReview(application.id, 'approved')}
                            size="sm"
                            className="gap-1 text-xs rounded-2xl"
                          >
                            <CheckCircle className="w-3 h-3" /> Approve access
                          </Button>
                          <Button
                            onClick={() => void handleOfficerReview(application.id, 'declined')}
                            size="sm"
                            variant="outline"
                            className="gap-1 text-xs rounded-2xl"
                          >
                            <XCircle className="w-3 h-3" /> Decline
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <FileText className="w-3.5 h-3.5" />
                        {application.status === 'approved'
                          ? 'Institutional workspace unlocked'
                          : 'Access not granted'}
                      </p>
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
