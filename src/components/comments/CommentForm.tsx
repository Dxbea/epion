import React from 'react';

export default function CommentForm({
  onSubmit,
  autoFocus,
  placeholder = 'Write a comment…',
}: {
  onSubmit: (text: string) => Promise<void> | void;
  autoFocus?: boolean;
  placeholder?: string;
}) {
  const [text, setText] = React.useState('');
  const [sending, setSending] = React.useState(false);

  async function handle() {
    const t = text.trim();
    if (!t) return;
    setSending(true);
    try { await onSubmit(t); setText(''); } finally { setSending(false); }
  }

  return (
    <div className="flex items-start gap-2">
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder={placeholder}
        className="min-h-[44px] flex-1 rounded-xl border px-3 py-2 resize-none text-sm focus:outline-none focus:ring-2 focus:ring-[#4290D3]
                   dark:border-white/10 dark:bg-neutral-950"
        autoFocus={autoFocus}
      />
      <button
        onClick={handle}
        disabled={sending || !text.trim()}
        className="h-9 shrink-0 rounded-full bg-black px-4 text-sm text-white disabled:opacity-50 dark:bg-white dark:text-black"
      >
        Send
      </button>
    </div>
  );
}
