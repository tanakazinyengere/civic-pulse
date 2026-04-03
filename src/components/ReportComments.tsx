import { useState, useEffect } from 'react';
import { Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface Comment {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  display_name?: string;
}

interface ReportCommentsProps {
  reportId: string;
}

const ReportComments = ({ reportId }: ReportCommentsProps) => {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchComments = async () => {
    const { data } = await supabase
      .from('report_comments')
      .select('*')
      .eq('report_id', reportId)
      .order('created_at', { ascending: true });

    if (data) {
      // Fetch display names for comment authors
      const userIds = [...new Set(data.map((c) => c.user_id))];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, display_name')
        .in('user_id', userIds);

      const nameMap: Record<string, string> = {};
      profiles?.forEach((p) => { nameMap[p.user_id] = p.display_name; });

      setComments(data.map((c) => ({ ...c, display_name: nameMap[c.user_id] || 'Community Member' })));
    }
  };

  useEffect(() => {
    fetchComments();
    const channel = supabase
      .channel(`comments-${reportId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'report_comments', filter: `report_id=eq.${reportId}` }, () => {
        fetchComments();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [reportId]);

  const handleSubmit = async () => {
    if (!newComment.trim() || !user) return;
    setSubmitting(true);
    const { error } = await supabase.from('report_comments').insert({
      report_id: reportId,
      user_id: user.id,
      content: newComment.trim(),
    });
    setSubmitting(false);
    if (error) {
      toast.error('Failed to post comment');
      return;
    }
    setNewComment('');
  };

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-semibold text-card-foreground">
        Comments ({comments.length})
      </h4>
      <AnimatePresence>
        {comments.map((c) => (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-3 py-2 border-b last:border-0"
          >
            <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center text-[10px] font-semibold text-secondary-foreground shrink-0">
              {(c.display_name || 'CM').slice(0, 2).toUpperCase()}
            </div>
            <div className="space-y-0.5 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-card-foreground">{c.display_name}</span>
                <span className="text-[10px] text-muted-foreground">{new Date(c.created_at).toLocaleDateString()}</span>
              </div>
              <p className="text-xs text-card-foreground/80">{c.content}</p>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {comments.length === 0 && (
        <p className="text-xs text-muted-foreground text-center py-2">No comments yet. Be the first!</p>
      )}

      {user && (
        <div className="flex gap-2 pt-1">
          <Textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            className="min-h-[50px] resize-none bg-secondary/50 text-xs"
            maxLength={1000}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(); }
            }}
          />
          <Button onClick={handleSubmit} disabled={!newComment.trim() || submitting} size="icon" className="shrink-0 self-end">
            <Send className="w-3.5 h-3.5" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default ReportComments;
