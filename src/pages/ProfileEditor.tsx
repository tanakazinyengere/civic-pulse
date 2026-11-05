import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Camera,
  ChevronRight,
  FileText,
  Globe,
  History,
  Linkedin,
  LocateFixed,
  MapPin,
  Megaphone,
  MessageCircle,
  Save,
  Share2,
  Sparkles,
  ThumbsUp,
  Twitter,
  User,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import StatsBar from '@/components/StatsBar';
import { supabase } from '@/integrations/supabase/client';
import { compressImage } from '@/lib/photoMeta';
import { blobToDataUrl, formatRelative, getLocalReports, getLocalReportsByUser } from '@/lib/localReports';
import { getDemoIssuesForCity } from '@/lib/mockData';
import {
  detectDeviceLocation,
  formatCityCountry,
  getStoredLocation,
  storeLocation,
  type UserLocation,
} from '@/lib/userLocation';
import { getLevelForPoints } from '@/components/CivicLevel';
import { getXpBreakdown, getXpForUser, getXpLedger } from '@/lib/xp';
import { toast } from 'sonner';

const actionLabels: Record<string, string> = {
  report: 'Report filed',
  upvote: 'Backed a report',
  downvote: 'Flagged a report',
  comment: 'Added a comment',
  share: 'Shared a report',
  like: 'Liked a report',
  photo: 'Added evidence',
  video: 'Added video evidence',
  invite: 'Brought a neighbour in',
  mission: 'Completed a mission',
  view: 'Checked a report',
};

const ProfileEditor = () => {
  const navigate = useNavigate();
  const { user, profile, isDemo, updateDemoProfile } = useAuth();
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [website, setWebsite] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [twitter, setTwitter] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [storedLocation, setStoredLocation] = useState<UserLocation | null>(() => getStoredLocation());
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!user) {
      navigate('/auth', { replace: true });
      return;
    }
    if (!profile) return;
    setDisplayName(profile.display_name || '');
    setBio(profile.bio || '');
    setWebsite(profile.website || '');
    setLinkedin(profile.linkedin || '');
    setTwitter(profile.twitter || '');
    setAvatarPreview(profile.avatar_url || null);
  }, [user, profile, navigate]);

  const myReports = useMemo(
    () => (user ? getLocalReportsByUser(user.id) : []),
    [user, refreshKey]
  );

  const ledger = useMemo(() => getXpLedger(user?.id), [user?.id, refreshKey]);
  const breakdown = useMemo(() => getXpBreakdown(user?.id), [user?.id, refreshKey]);
  const points = Math.max(Number(profile?.points) || 0, getXpForUser(user?.id));
  const levelInfo = getLevelForPoints(points);

  const cityIssues = useMemo(() => {
    const cityName = storedLocation?.city || profile?.city || '';
    const countryName = storedLocation?.country || profile?.country || '';
    if (!cityName) return [];
    const demo = getDemoIssuesForCity(
      cityName,
      countryName,
      storedLocation?.lat ?? -17.83,
      storedLocation?.lng ?? 31.05
    );
    return [...getLocalReports(cityName), ...demo];
  }, [storedLocation, profile?.city, profile?.country]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const refreshLocation = async () => {
    if (locating) return;
    setLocating(true);
    const detected = await detectDeviceLocation({ timeout: 9000 });
    if (detected) {
      const next: UserLocation = {
        country: detected.country,
        city: detected.city,
        lat: detected.lat,
        lng: detected.lng,
        zoom: detected.zoom,
      };
      storeLocation(next);
      setStoredLocation(next);
      updateDemoProfile({ city: next.city, country: next.country });
      setRefreshKey((value) => value + 1);
      toast.success(formatCityCountry(next));
    } else {
      toast.error(t('report.locationUnavailable'));
    }
    setLocating(false);
  };

  const handleSave = async () => {
    if (!user || !profile) return;
    if (!displayName.trim()) {
      toast.error('Please add a display name.');
      return;
    }

    setSaving(true);

    try {
      let avatarUrl = profile.avatar_url || null;

      if (avatarFile) {
        if (isDemo) {
          const blob = await compressImage(avatarFile, 320, 0.72);
          avatarUrl = await blobToDataUrl(blob);
        } else {
          const ext = avatarFile.name.split('.').pop() || 'jpg';
          const path = `${user.id}/avatar.${ext}`;
          const { error: uploadError } = await supabase.storage
            .from('avatars')
            .upload(path, avatarFile, { upsert: true });
          if (uploadError) throw uploadError;
          const { data } = supabase.storage.from('avatars').getPublicUrl(path);
          avatarUrl = data.publicUrl;
        }
      }

      if (isDemo) {
        updateDemoProfile({
          display_name: displayName.trim(),
          avatar_url: avatarUrl,
          bio: bio.trim(),
          website: website.trim(),
          linkedin: linkedin.trim(),
          twitter: twitter.trim(),
        });
      } else {
        const { error } = await supabase
          .from('profiles')
          .update({ display_name: displayName.trim(), avatar_url: avatarUrl })
          .eq('user_id', user.id);
        if (error) throw error;
      }

      setAvatarFile(null);
      setRefreshKey((value) => value + 1);
      toast.success(t('profile.saved'));
    } catch (error) {
      console.error('Profile update failed:', error);
      toast.error(t('common.error'));
    } finally {
      setSaving(false);
    }
  };

  const initials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'R';

  const memberSince = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
    : '';

  const breakdownRows = [
    { icon: Megaphone, label: t('profile.reports'), value: breakdown.reports, tone: 'bg-primary/10 text-primary' },
    { icon: ThumbsUp, label: t('profile.votes'), value: breakdown.votes, tone: 'bg-emerald-500/10 text-emerald-600' },
    { icon: MessageCircle, label: t('comments'), value: breakdown.comments, tone: 'bg-sky-500/10 text-sky-600' },
    { icon: Share2, label: t('profile.shares'), value: breakdown.shares, tone: 'bg-amber-500/10 text-amber-600' },
    { icon: Sparkles, label: t('profile.engagement'), value: breakdown.other, tone: 'bg-violet-500/10 text-violet-600' },
  ].filter((row) => row.value > 0);

  return (
    <div className="min-h-screen overflow-x-clip bg-background">
      <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-3xl items-center gap-3 px-4">
          <button
            onClick={() => navigate(-1)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label={t('back')}
          >
            <ArrowLeft className="h-5 w-5 rtl:rotate-180" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-heading text-base font-bold text-foreground">{t('profile.title')}</h1>
            <p className="truncate text-[11px] text-muted-foreground">
              {memberSince ? t('profile.memberSince', { date: memberSince }) : t('menu.advocate')}
            </p>
          </div>
          <Button
            onClick={handleSave}
            disabled={saving}
            size="sm"
            className="h-9 gap-1.5 rounded-full bg-foreground px-4 text-xs font-semibold text-background hover:bg-foreground/90"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? t('profile.saving') : t('profile.save')}
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-24 pt-6">
        {/* Identity */}
        <section className="overflow-hidden rounded-3xl border bg-card">
          <div className="relative h-24 bg-gradient-to-r from-primary/20 via-sky-400/15 to-amber-300/20" />
          <div className="px-5 pb-5">
            <div className="-mt-12 flex items-end justify-between gap-4">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="group relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-card bg-primary/10 text-xl font-bold text-primary shadow-md"
                aria-label={t('profile.changePhoto')}
              >
                {avatarPreview ? (
                  <img src={avatarPreview} alt="" className="h-full w-full object-cover" />
                ) : (
                  initials
                )}
                <span className="absolute inset-x-0 bottom-0 flex h-7 items-center justify-center bg-foreground/65 text-background opacity-0 transition-opacity group-hover:opacity-100">
                  <Camera className="h-4 w-4" />
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="mb-1 text-end">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {t('profile.level')}
                </p>
                <p className="flex items-center justify-end gap-1.5 font-heading text-sm font-bold text-foreground">
                  <Award className={`h-4 w-4 ${levelInfo.color}`} />
                  {t(`level.${levelInfo.level}`)}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                { icon: Megaphone, label: t('profile.reports'), value: myReports.length },
                { icon: Zap, label: t('profile.xp'), value: points.toLocaleString() },
                { icon: Award, label: t('profile.level'), value: levelInfo.level },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border bg-background/60 p-3 text-center">
                  <stat.icon className="mx-auto h-3.5 w-3.5 text-muted-foreground" />
                  <p className="mt-1 font-heading text-lg font-bold leading-none text-foreground">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-[9px] font-medium uppercase tracking-wider text-muted-foreground">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Detected location: read-only, never typed */}
        <section
          data-tip="location"
          className="mt-5 rounded-3xl border bg-card p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                <LocateFixed className="h-3 w-3" />
                {t('profile.detectedLocation')}
              </p>
              <p className="mt-1.5 flex items-center gap-1.5 font-heading text-base font-bold text-foreground">
                <MapPin className="h-4 w-4 shrink-0 text-primary" />
                <span className="truncate">
                  {storedLocation ? formatCityCountry(storedLocation) : t('profile.locating')}
                </span>
              </p>
              {storedLocation && (
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {storedLocation.lat.toFixed(4)}, {storedLocation.lng.toFixed(4)} · {t('profile.detectedHint')}
                </p>
              )}
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={refreshLocation}
              disabled={locating}
              className="h-9 shrink-0 gap-1.5 rounded-full px-3 text-[11px]"
            >
              <LocateFixed className={`h-3.5 w-3.5 ${locating ? 'animate-pulse text-primary' : ''}`} />
              {locating ? t('profile.locating') : t('profile.refreshLocation')}
            </Button>
          </div>
        </section>

        {/* XP breakdown */}
        <section className="mt-5 rounded-3xl border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
              <Zap className="h-4 w-4 text-primary" />
              {t('profile.xpBreakdown')}
            </h2>
            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-bold text-primary">
              {points.toLocaleString()} XP
            </span>
          </div>

          <div className="mt-3 space-y-2.5">
            {breakdownRows.length === 0 && (
              <p className="text-xs text-muted-foreground">{t('profile.activityEmpty')}</p>
            )}
            {breakdownRows.map((row) => (
              <div key={row.label} className="flex items-center gap-2.5">
                <span className={`flex h-7 w-7 items-center justify-center rounded-xl ${row.tone}`}>
                  <row.icon className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 flex-1 truncate text-xs text-foreground">{row.label}</span>
                <span className="text-xs font-bold tabular-nums text-foreground">{row.value}</span>
              </div>
            ))}
          </div>

          <div className="mt-3 flex items-center justify-between rounded-2xl bg-muted/60 px-3 py-2">
            <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Sparkles className="h-3 w-3 text-amber-500" />
              {t('profile.streak')}
            </span>
            <span className="text-[11px] font-bold text-foreground">{breakdown.streakDays}</span>
          </div>
        </section>

        {/* Your reports */}
        <section data-tip="your-reports" className="mt-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
              <FileText className="h-4 w-4 text-muted-foreground" />
              {t('profile.yourReports')}
            </h2>
            <span className="text-[11px] text-muted-foreground">{myReports.length}</span>
          </div>

          {myReports.length === 0 ? (
            <div className="rounded-3xl border border-dashed bg-card p-6 text-center">
              <Megaphone className="mx-auto h-6 w-6 text-muted-foreground" />
              <p className="mt-2 text-xs text-muted-foreground">{t('profile.yourReportsEmpty')}</p>
              <Button
                onClick={() => navigate('/dashboard')}
                className="mt-3 h-9 rounded-full bg-foreground px-4 text-[11px] font-semibold text-background hover:bg-foreground/90"
              >
                {t('header.report')}
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {myReports.map((report) => (
                <button
                  key={report.id}
                  onClick={() => navigate(`/dashboard?issue=${encodeURIComponent(report.id)}`)}
                  className="flex w-full items-center gap-3 rounded-2xl border bg-card p-2.5 text-start transition-shadow hover:shadow-md"
                >
                  {report.photos?.[0] ? (
                    <img
                      src={report.photos[0].url}
                      alt=""
                      className="h-14 w-14 shrink-0 rounded-xl object-cover"
                    />
                  ) : (
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-muted">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold text-foreground">{report.title}</span>
                    <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
                      {t(`category.${report.category}`)} · {formatRelative(report.createdAtISO)}
                    </span>
                    <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
                      {report.location}
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180" />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Activity */}
        <section className="mt-5 rounded-3xl border bg-card p-5">
          <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
            <History className="h-4 w-4 text-muted-foreground" />
            {t('profile.yourActivity')}
          </h2>
          {ledger.length === 0 ? (
            <p className="mt-2 text-xs text-muted-foreground">{t('profile.activityEmpty')}</p>
          ) : (
            <div className="mt-3 space-y-2">
              {ledger.map((entry) => (
                <div key={entry.id} className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                    <Sparkles className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-xs text-foreground">
                    {actionLabels[entry.action] ?? entry.action}
                  </span>
                  <span className="text-[10px] tabular-nums text-muted-foreground">
                    {new Date(entry.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                  <span className="w-10 text-right text-xs font-bold text-primary">+{entry.points}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* City status */}
        <section id="city-status" className="mt-5 scroll-mt-24 space-y-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-heading text-sm font-bold text-foreground">{t('profile.cityStatus')}</h2>
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
            >
              {t('profile.openCity')}
              <ChevronRight className="h-3 w-3 rtl:rotate-180" />
            </button>
          </div>
          <StatsBar issues={cityIssues} />
        </section>

        {/* Details */}
        <section className="mt-5 space-y-4 rounded-3xl border bg-card p-5">
          <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
            <User className="h-4 w-4 text-muted-foreground" /> {t('settings.account')}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground" htmlFor="profile-name">
                {t('profile.displayName')}
              </label>
              <Input
                id="profile-name"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                className="h-11 rounded-xl"
                maxLength={60}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground" htmlFor="profile-email">
                {t('profile.email')}
              </label>
              <Input
                id="profile-email"
                value={user?.email || ''}
                disabled
                className="h-11 rounded-xl opacity-60"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground" htmlFor="profile-bio">
              {t('profile.bio')}
            </label>
            <Textarea
              id="profile-bio"
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              placeholder={t('profile.bioPlaceholder')}
              className="min-h-[90px] rounded-xl"
              maxLength={280}
            />
            <p className="text-end text-[10px] text-muted-foreground">{bio.length}/280</p>
          </div>
        </section>

        {/* Links */}
        <section className="mt-5 space-y-4 rounded-3xl border bg-card p-5">
          <h2 className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
            <Globe className="h-4 w-4 text-muted-foreground" /> {t('profile.links')}
          </h2>

          {[
            { id: 'website', icon: Globe, label: t('profile.website'), value: website, set: setWebsite, placeholder: 'https://' },
            { id: 'linkedin', icon: Linkedin, label: t('profile.linkedin'), value: linkedin, set: setLinkedin, placeholder: 'https://linkedin.com/in/…' },
            { id: 'twitter', icon: Twitter, label: t('profile.twitter'), value: twitter, set: setTwitter, placeholder: 'https://x.com/…' },
          ].map((field) => (
            <div key={field.id} className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground" htmlFor={`profile-${field.id}`}>
                {field.label}
              </label>
              <div className="relative">
                <field.icon className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id={`profile-${field.id}`}
                  value={field.value}
                  onChange={(event) => field.set(event.target.value)}
                  placeholder={field.placeholder}
                  className="h-11 rounded-xl ps-9"
                  inputMode="url"
                  maxLength={200}
                />
              </div>
            </div>
          ))}
        </section>

        <Button
          onClick={handleSave}
          disabled={saving}
          size="lg"
          className="mt-5 h-12 w-full gap-2 rounded-2xl bg-foreground text-sm font-semibold text-background hover:bg-foreground/90"
        >
          <Save className="h-4 w-4" />
          {saving ? t('profile.saving') : t('profile.save')}
        </Button>
      </main>
    </div>
  );
};

export default ProfileEditor;
