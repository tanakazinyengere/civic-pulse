import { useState, useEffect } from 'react';
import { UserPlus, UserCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface FollowButtonProps {
  targetUserId: string;
  compact?: boolean;
}

const FollowButton = ({ targetUserId, compact = false }: FollowButtonProps) => {
  const { user } = useAuth();
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || user.id === targetUserId) return;
    supabase
      .from('follows')
      .select('id')
      .eq('follower_id', user.id)
      .eq('following_id', targetUserId)
      .then(({ data }) => {
        setFollowing((data || []).length > 0);
      });
  }, [user, targetUserId]);

  if (!user || user.id === targetUserId) return null;

  const toggle = async () => {
    setLoading(true);
    if (following) {
      await supabase.from('follows').delete().eq('follower_id', user.id).eq('following_id', targetUserId);
      setFollowing(false);
      toast.info('Unfollowed');
    } else {
      await supabase.from('follows').insert({ follower_id: user.id, following_id: targetUserId });
      setFollowing(true);
      toast.success('Following! You\'ll see their activity.');
    }
    setLoading(false);
  };

  if (compact) {
    return (
      <button
        onClick={toggle}
        disabled={loading}
        className={`text-[10px] px-2 py-0.5 rounded-full font-medium transition-colors ${
          following ? 'bg-primary/10 text-primary' : 'bg-secondary text-secondary-foreground hover:bg-primary/10'
        }`}
      >
        {following ? <UserCheck className="w-3 h-3 inline mr-0.5" /> : <UserPlus className="w-3 h-3 inline mr-0.5" />}
        {following ? 'Following' : 'Follow'}
      </button>
    );
  }

  return (
    <Button onClick={toggle} disabled={loading} variant={following ? 'secondary' : 'default'} size="sm" className="gap-1">
      {following ? <UserCheck className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
      {following ? 'Following' : 'Follow'}
    </Button>
  );
};

export default FollowButton;
