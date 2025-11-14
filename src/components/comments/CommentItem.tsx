import React from 'react';
import type { CommentDTO } from '@/types/social';
import CommentForm from './CommentForm';

export default function CommentItem({
  c, onReply, onDelete, loadReplies,
}: {
  c: CommentDTO;
  onReply: (parentId: string, content: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  loadReplies: (commentId: string) => Promise<CommentDTO[]>;
}) {
  const [showReply, setShowReply] = React.useState(false);
  const [replies, setReplies] = React.useState<CommentDTO[] | null>(null);
  const [loadingRep, setLoadingRep] = React.useState(false);

  async function openReplies() {
    if (replies !== null) return setReplies(replies); // déjà chargées
    setLoadingRep(true);
    try { setReplies(await loadReplies(c.id)); } finally { setLoadingRep(false); }
  }

  return (
    <div className="rounded-xl border border-black/10 p-3 dark:border-white/10">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium">{c.author?.name ?? c.author?.email ?? '—'}</div>
        <div className="text-xs opacity-60">{new Date(c.createdAt).toLocaleString()}</div>
      </div>
      <div className="mt-1 text-sm">{c.content}</div>

      <div className="mt-2 flex items-center gap-3 text-xs">
        {typeof c.repliesCount === 'number' && c.repliesCount > 0 && (
          <button onClick={openReplies} className="hover:underline">
            {loadingRep ? 'Loading…' : `View replies (${c.repliesCount})`}
          </button>
        )}
        <button onClick={() => setShowReply(s => !s)} className="hover:underline">Reply</button>
        <button onClick={() => onDelete(c.id)} className="text-red-600 hover:underline">Delete</button>
      </div>

      {showReply && (
        <div className="mt-2">
          <CommentForm
            onSubmit={async (t) => { await onReply(c.id, t); setShowReply(false); openReplies(); }}
            autoFocus
            placeholder="Reply…"
          />
        </div>
      )}

      {replies && replies.length > 0 && (
        <div className="mt-3 space-y-2 border-l pl-3">
          {replies.map(r => (
            <div key={r.id} className="text-sm">
              <div className="flex items-center justify-between">
                <div className="font-medium">{r.author?.name ?? r.author?.email ?? '—'}</div>
                <div className="text-xs opacity-60">{new Date(r.createdAt).toLocaleString()}</div>
              </div>
              <div className="mt-1">{r.content}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
