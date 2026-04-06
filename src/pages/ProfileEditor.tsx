import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Zap, Upload, User, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const ProfileEditor = () => {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/auth?mode=login'); return; }
    if (profile) {
      setDisplayName(profile.display_name || '');
      setAvatarPreview(profile.avatar_url || null);
    }
  }, [user, profile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    if (!user || !profile) return;
    setLoading(true);

    let avatarUrl = profile.avatar_url;

    if (avatarFile) {
      const ext = avatarFile.name.split('.').pop();
      const path = `${user.id}/avatar.${ext}`;
      const { error: uploadError } = await supabase.storage.from('avatars').upload(path, avatarFile, { upsert: true });
      if (!uploadError) {
        const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(path);
        avatarUrl = urlData.publicUrl;
      }
    }

    const { error } = await supabase.from('profiles').update({
      display_name: displayName.trim(),
      avatar_url: avatarUrl,
    }).eq('user_id', user.id);

    if (error) toast.error('Failed to update profile');
    else toast.success('Profile updated!');
    setLoading(false);
  };

  const shortId = user?.id ? `#${user.id.substring(0, 4).toUpperCase()}-${user.id.substring(4, 8).toUpperCase()}` : '';

  return (
    <div className="min-h-screen bg-background">
      <header className="civic-gradient border-b border-primary/20">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-primary-foreground/70 hover:text-primary-foreground min-h-[44px]"><ArrowLeft className="w-5 h-5" /></button>
          <Zap className="w-5 h-5 text-[hsl(var(--civic-cyan))]" />
          <h1 className="text-lg font-bold text-primary-foreground font-heading">Edit Profile</h1>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-md">
        <div className="liquid-glass rounded-3xl p-6 space-y-6 liquid-chrome-border">
          {/* Avatar */}
          <div className="flex flex-col items-center gap-3">
            <div className="w-28 h-28 rounded-full liquid-glass overflow-hidden border-2 border-primary/20 flex items-center justify-center shadow-glass">
              {avatarPreview ? (
                <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <User className="w-10 h-10 text-muted-foreground" />
              )}
            </div>
            <label className="cursor-pointer text-xs text-primary hover:underline flex items-center gap-1">
              <Upload className="w-3 h-3" /> Change Photo
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
            <span className="text-[10px] text-muted-foreground liquid-glass px-2 py-0.5 rounded-full">{shortId}</span>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Display Name</label>
            <Input value={displayName} onChange={e => setDisplayName(e.target.value)} className="rounded-2xl min-h-[44px]" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Email</label>
            <Input value={user?.email || ''} disabled className="rounded-2xl min-h-[44px] opacity-60" />
          </div>

          <Button onClick={handleSave} disabled={loading} className="w-full gap-2 btn-action-amber rounded-2xl interactive-btn min-h-[44px]">
            <Save className="w-4 h-4" />
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProfileEditor;
