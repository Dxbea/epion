import React from 'react';
import { useComments } from '@/hooks/useComments';
import CommentForm from './CommentForm';
import CommentItem from './CommentItem';

export default function CommentsBlock({ articleId }: { articleId?: string }) {
  const { items, nextCursor, loadMore, postComment, deleteComment, loadReplies, reload } = useComments(articleId);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Comments</h3>
        <button onClick={reload} className="text-sm opacity-70 hover:opacity-100">Refresh</button>
      </div>

    <CommentForm onSubmit={async (t) => { await postComment(t); }} />

      <div className="space-y-3">
        {items.map(c => (
        <CommentItem
        key={c.id}
        c={c}
        // before: onReply={(pid, text) => postComment(text, pid)}
        onReply={async (pid, text) => { await postComment(text, pid); }}
        onDelete={async (id) => { await deleteComment(id); }}
        loadReplies={loadReplies}
        />
        ))}
      </div>

      {nextCursor && (
        <div className="flex justify-center">
          <button onClick={loadMore} className="rounded-full border px-4 py-2 text-sm hover:bg-black/5 dark:border-white/10">
            Load more
          </button>
        </div>
      )}
    </section>
  );
}
