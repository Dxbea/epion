// src/components/chat/FolderPanel.tsx
import React from 'react';
import { FiChevronRight, FiFolder } from 'react-icons/fi';
import { listSessionsByFolder } from '@/api/chatsessions';
import { fetchFolders } from '@/api/chatFolders';

// Types
export type Conversation = { id: string; title: string };

export default function FolderPanel({
  folderId,
  onOpenChat,
  onClose,
}: {
  folderId: string;
  onOpenChat: (chatId: string) => void;
  onClose?: () => void;
}) {
  const [loading, setLoading] = React.useState(true);
  const [folderName, setFolderName] = React.useState<string>('Dossier');
  const [items, setItems] = React.useState<Conversation[]>([]);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        setLoading(true);
        setError(null);
        const folders = await fetchFolders();
        const f = folders.find((x: { id: string; name: string }) => x.id === folderId);
        if (f && !cancelled) setFolderName(f.name?.trim() || 'Dossier');
        const sessions = await listSessionsByFolder(folderId);
        if (!cancelled) {
          setItems(sessions.map((s: any) => ({ id: s.id, title: s.title || 'Sans titre' })));
        }
      } catch (e) {
        if (!cancelled) setError('Impossible de charger ce dossier');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => { cancelled = true; };
  }, [folderId]);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-2 px-6 pt-6 pb-2">
        {onClose && (
          <button
            onClick={onClose}
            className="text-sm rounded-md border border-surface-200 px-2 py-1 hover:bg-black/5 dark:border-neutral-800 dark:hover:bg-white/10"
          >
            Retour au chat
          </button>
        )}
        <FiChevronRight className="opacity-50" />
        <div className="inline-flex items-center gap-2 text-xl font-semibold">
          <FiFolder className="opacity-80" />
          <span className="truncate">{folderName}</span>
        </div>
      </div>
      <div className="px-6 pb-4 text-sm opacity-60">{items.length} chat{items.length > 1 ? 's' : ''}</div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 pb-10 thin-scroll">
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-11 rounded-lg bg-black/5 dark:bg-white/10 animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200">
            {error}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-surface-200 p-6 text-sm opacity-70 dark:border-neutral-800">
            Ce dossier est vide.
          </div>
        ) : (
          <ul className="space-y-2">
            {items.map((c) => (
              <li key={c.id}>
                <button
                  onClick={() => onOpenChat(c.id)}
                  className="flex w-full items-center justify-between rounded-lg border border-surface-200 px-3 py-2 text-left hover:bg-black/5 dark:border-neutral-800 dark:hover:bg-white/10"
                  title={c.title}
                >
                  <span className="truncate">{c.title}</span>
                  <FiChevronRight className="opacity-60" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
