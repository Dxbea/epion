import React from 'react';
import { API_BASE } from '@/config/api';
import type { CommentDTO, CommentsPage } from '@/types/social';

export function useComments(articleId?: string) {
  const [items, setItems] = React.useState<CommentDTO[]>([]);
  const [nextCursor, setNextCursor] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const loadInitial = React.useCallback(async () => {
    if (!articleId) return;
    setLoading(true);
    try {
      const r = await fetch(
        `${API_BASE}/api/articles/${articleId}/comments?take=20`,
        {
          credentials: 'include',
        }
      );
      if (r.ok) {
        const j: CommentsPage = await r.json();
        setItems(j.items);
        setNextCursor(j.nextCursor);
      }
    } finally {
      setLoading(false);
    }
  }, [articleId]);

  React.useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const loadMore = React.useCallback(async () => {
    if (!articleId || !nextCursor) return;
    setLoading(true);
    try {
      const r = await fetch(
        `${API_BASE}/api/articles/${articleId}/comments?take=20&cursor=${encodeURIComponent(
          nextCursor
        )}`,
        {
          credentials: 'include',
        }
      );
      if (r.ok) {
        const j: CommentsPage = await r.json();
        setItems((prev) => [...prev, ...j.items]);
        setNextCursor(j.nextCursor);
      }
    } finally {
      setLoading(false);
    }
  }, [articleId, nextCursor]);

  const postComment = React.useCallback(
    async (content: string, parentId?: string) => {
      if (!articleId) return null;
      const body = JSON.stringify(
        parentId ? { content, parentId } : { content }
      );
      const r = await fetch(`${API_BASE}/api/articles/${articleId}/comments`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body,
      });
      if (!r.ok) throw new Error('Failed');
      const c: CommentDTO = await r.json();
      // si c'est une reply on laisse le composant recharger les replies
      setItems((prev) => (parentId ? prev : [c, ...prev]));
      return c;
    },
    [articleId]
  );

  const deleteComment = React.useCallback(async (id: string) => {
    const r = await fetch(`${API_BASE}/api/comments/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (r.ok) setItems((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const loadReplies = React.useCallback(async (commentId: string) => {
    const r = await fetch(
      `${API_BASE}/api/comments/${commentId}/replies?take=50`,
      {
        credentials: 'include',
      }
    );
    if (!r.ok) return [];
    const j: CommentsPage = await r.json();
    return j.items;
  }, []);

  return {
    items,
    nextCursor,
    loading,
    loadMore,
    postComment,
    deleteComment,
    loadReplies,
    reload: loadInitial,
  };
}
