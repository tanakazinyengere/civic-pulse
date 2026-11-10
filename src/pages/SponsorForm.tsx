import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BrandMark from '@/components/BrandMark';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const SponsorForm = () => {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [note, setNote] = useState('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/sponsors'); return; }
    // Check if user is a supporter
    if (profile && !profile.is_supporter) {
      toast.error('Donate first to become a sponsor!');
      navigate('/sponsors');
      return;
    }
    if (profile) setDisplayName(profile.display_name || '');
  }, [user, profile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    let logoUrl = profile?.avatar_url || null;

    if (logoFile) {
      const ext = logoFile.name.split('.').pop();
      const path = `${user.id}/sponsor-logo.${ext}`;
      const { error: uploadError } = await supabase.storage.from('avatars').upload(path, logoFile, { upsert: true });
      if (!uploadError) {
        const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(path);
        logoUrl = urlData.publicUrl;
      }
    }

    const { error } = await supabase.from('sponsors').insert({
      user_id: user.id,
      display_name: displayName.trim(),
      avatar_url: profile?.avatar_url || null,
      logo_url: logoUrl,
      personal_note: note.trim() || null,
      status: 'pending',
    });

    if (error) {
      toast.error('Failed to submit. You may already have a pending entry.');
    } else {
      toast.success('Submitted! Your entry is pending approval.');
      navigate('/sponsors');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="civic-gradient border-b border-primary/20">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-primary-foreground/70 hover:text-primary-foreground min-h-[44px]"><ArrowLeft className="w-5 h-5" /></button>
          <BrandMark className="h-5 w-5 text-[hsl(var(--civic-cyan))]" />
          <h1 className="text-lg font-bold text-primary-foreground font-heading">Sponsor Profile</h1>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-md">
        <form onSubmit={handleSubmit} className="liquid-glass rounded-3xl p-6 space-y-5 liquid-chrome-border">
          {/* Logo Upload */}
          <div className="flex flex-col items-center gap-3">
            <div className="w-24 h-24 rounded-full liquid-glass overflow-hidden border-2 border-primary/20 flex items-center justify-center">
              {logoPreview ? (
                <img src={logoPreview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <User className="w-8 h-8 text-muted-foreground" />
              )}
            </div>
            <label className="cursor-pointer text-xs text-primary hover:underline flex items-center gap-1">
              <Upload className="w-3 h-3" /> Upload Logo or Photo
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Display Name</label>
            <Input value={displayName} onChange={e => setDisplayName(e.target.value)} className="rounded-2xl min-h-[44px]" required />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Personal Note</label>
            <p className="text-[10px] text-muted-foreground">Inspire someone else to also donate.</p>
            <Textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Why I support Civic Pulse..." className="rounded-2xl min-h-[80px]" maxLength={280} />
          </div>

          <Button type="submit" disabled={loading} className="w-full btn-action-amber rounded-2xl interactive-btn min-h-[44px]">
            {loading ? 'Submitting...' : 'Submit for Approval'}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default SponsorForm;
