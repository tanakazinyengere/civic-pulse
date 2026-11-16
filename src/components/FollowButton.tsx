import { useState, useEffect } from 'react';
import { UserPlus, UserCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface FollowButtonProps {
  targetUserId: string;
  compact?: boolean;
}

const FollowButton = ({ targetUserId, compact = false }: FollowButtonProps) => {
  const { user, isDemo } = useAuth();
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || user.id === targetUserId || isDemo) return;
    api.follows
      .status(user.id, targetUserId)
      .then(({ following: next }) => setFollowing(!!next))
      .catch((error) => console.warn('Could not read follow state:', error));
  }, [user, targetUserId, isDemo]);

  if (!user || user.id === targetUserId) return null;

  const toggle = async () => {
    if (isDemo) {
      toast.info('Following is available once you sign in with an account.');
      return;
    }

    setLoading(true);
    try {
      if (following) {
        await api.follows.unfollow(targetUserId);
        setFollowing(false);
        toast.info('Unfollowed');
      } else {
        await api.follows.follow(targetUserId);
        setFollowing(true);
        toast.success("Following! You'll see their activity.");
      }
    } catch (error: any) {
      toast.error(error?.message || 'Could not update your follow.');
    } finally {
      setLoading(false);
    }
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
