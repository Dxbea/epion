import React from 'react';
import { API_BASE } from '@/config/api';
import type { ReactionsSummary } from '@/types/social';

export function useReactions(articleId: string | undefined) {
  const [summary, setSummary] = React.useState<ReactionsSummary>({
    likes: 0,
    likedByMe: false,
  });
  const [loading, setLoading] = React.useState(false);

  const fetchReactions = React.useCallback(async () => {
    if (!articleId) return;
    try {
      const r = await fetch(`${API_BASE}/api/articles/${articleId}/reactions`, {
        credentials: 'include',
      });
      if (r.ok) setSummary(await r.json());
    } catch {}
  }, [articleId]);

  React.useEffect(() => {
    fetchReactions();
  }, [fetchReactions]);

  const toggleLike = React.useCallback(async () => {
    if (!articleId) return;
    // optimistic
    setSummary((s) => ({
      likes: s.likedByMe ? Math.max(0, s.likes - 1) : s.likes + 1,
      likedByMe: !s.likedByMe,
    }));
    setLoading(true);
    try {
      const r = await fetch(`${API_BASE}/api/articles/${articleId}/like`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!r.ok) throw new Error('http');
      await fetchReactions();
    } catch {
      await fetchReactions();
    } finally {
      setLoading(false);
    }
  }, [articleId, fetchReactions]);

  return { summary, loading, toggleLike, refresh: fetchReactions };
}
