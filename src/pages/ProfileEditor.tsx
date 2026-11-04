import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  Globe,
  Linkedin,
  MapPin,
  Megaphone,
  Save,
  Twitter,
  Upload,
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
import { blobToDataUrl, getLocalReports, getLocalReportsByUser } from '@/lib/localReports';
import { getDemoIssuesForCity } from '@/lib/mockData';
import { getStoredLocation, popularCities, storeLocation, type UserLocation } from '@/lib/userLocation';
import { getLevelForPoints } from '@/components/CivicLevel';
import { toast } from 'sonner';

const findCatalogCity = (city: string, country: string): (UserLocation & { matched: boolean }) | null => {
  const needleCity = city.trim().toLowerCase();
  const needleCountry = country.trim().toLowerCase();
  if (!needleCity) return null;

  for (const [countryName, group] of Object.entries(popularCities)) {
    if (needleCountry && countryName.toLowerCase() !== needleCountry) continue;
    const match = group.cities.find((entry) => entry.name.toLowerCase() === needleCity);
    if (match) {
      return {
        city: match.name,
        country: countryName,
        lat: match.lat,
        lng: match.lng,
        zoom: match.zoom,
        matched: true,
      };
    }
  }
  return null;
};

const ProfileEditor = () => {
  const navigate = useNavigate();
  const { user, profile, isDemo, updateDemoProfile } = useAuth();
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [website, setWebsite] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [twitter, setTwitter] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/auth', { replace: true });
      return;
    }
    if (!profile) return;
    setDisplayName(profile.display_name || '');
    setBio(profile.bio || '');
    setCity(profile.city || '');
    setCountry(profile.country || '');
    setWebsite(profile.website || '');
    setLinkedin(profile.linkedin || '');
    setTwitter(profile.twitter || '');
    setAvatarPreview(profile.avatar_url || null);
  }, [user, profile, navigate]);

  const reportCount = useMemo(
    () => (user ? getLocalReportsByUser(user.id).length : 0),
    [user, saving]
  );
  const points = Number(profile?.points) || 0;
  const levelInfo = getLevelForPoints(points);

  // City status mirrors the reports shown on Home, but lives on the profile
  // so the dashboard stays focused on the map and feed.
  const cityIssues = useMemo(() => {
    const stored = getStoredLocation();
    const cityName = stored?.city || profile?.city || '';
    const countryName = stored?.country || profile?.country || '';
    if (!cityName) return [];
    const demo = getDemoIssuesForCity(
      cityName,
      countryName,
      stored?.lat ?? -17.83,
      stored?.lng ?? 31.05
    );
    return [...demo, ...getLocalReports(cityName)];
  }, [profile?.city, profile?.country]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    if (!user || !profile) return;
    if (!displayName.trim()) {
      toast.error('Please add a display name.');
      return;
    }

    setSaving(true);

    try {
      if (isDemo) {
        let avatarUrl = profile.avatar_url || null;

        if (avatarFile) {
          const blob = await compressImage(avatarFile, 320, 0.72);
          avatarUrl = await blobToDataUrl(blob);
        }

        updateDemoProfile({
          display_name: displayName.trim(),
          avatar_url: avatarUrl,
          bio: bio.trim(),
          city: city.trim(),
          country: country.trim(),
          website: website.trim(),
          linkedin: linkedin.trim(),
          twitter: twitter.trim(),
        });

        // Keep the map aligned with the profile when the city exists in our
        // catalogue; otherwise leave the detected location untouched.
        const match = findCatalogCity(city, country);
        if (match) {
          const { matched: _matched, ...location } = match;
          storeLocation(location);
        }

        toast.success(t('profile.saved'));
        setSaving(false);
        return;
      }

      let avatarUrl = profile.avatar_url || null;
      if (avatarFile) {
        const ext = avatarFile.name.split('.').pop() || 'jpg';
        const path = `${user.id}/avatar.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(path, avatarFile, { upsert: true });
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from('avatars').getPublicUrl(path);
        avatarUrl = data.publicUrl;
      }

      const { error } = await supabase
        .from('profiles')
        .update({ display_name: displayName.trim(), avatar_url: avatarUrl })
        .eq('user_id', user.id);

      if (error) throw error;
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
      .join('') || 'CH';

  const memberSince = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
    : '';

  return (
    <div className="min-h-screen overflow-x-clip bg-background">
      <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-3xl items-center gap-3 px-4">
          <button
            onClick={() => navigate(-1)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label={t('back')}
          >
            <ArrowLeft className="h-5 w-5" />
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
        {/* Identity card */}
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
                <span className="absolute inset-x-0 bottom-0 flex h-7 items-center justify-center bg-foreground/60 text-[9px] font-semibold text-background opacity-0 transition-opacity group-hover:opacity-100">
                  <Upload className="mr-1 h-3 w-3" /> {t('profile.changePhoto')}
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="mb-1 hidden text-right sm:block">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {t('profile.level')}
                </p>
                <p className="font-heading text-sm font-bold text-foreground">{t(`level.${levelInfo.level}`)}</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                { icon: Megaphone, label: t('profile.reports'), value: reportCount },
                { icon: Zap, label: t('profile.xp'), value: points.toLocaleString() },
                { icon: BarChart3, label: t('profile.level'), value: levelInfo.level },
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

        {/* City status */}
        <section className="mt-5 space-y-3" data-tip="stats">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-heading text-sm font-bold text-foreground">{t('stats.title')}</h2>
            <p className="truncate text-[11px] text-muted-foreground">
              {profile?.city || city}
            </p>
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
            <p className="text-right text-[10px] text-muted-foreground">{bio.length}/280</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground" htmlFor="profile-city">
                {t('profile.city')}
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="profile-city"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  className="h-11 rounded-xl pl-9"
                  maxLength={60}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground" htmlFor="profile-country">
                {t('profile.country')}
              </label>
              <Input
                id="profile-country"
                value={country}
                onChange={(event) => setCountry(event.target.value)}
                className="h-11 rounded-xl"
                maxLength={60}
              />
            </div>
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
                <field.icon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id={`profile-${field.id}`}
                  value={field.value}
                  onChange={(event) => field.set(event.target.value)}
                  placeholder={field.placeholder}
                  className="h-11 rounded-xl pl-9"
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
