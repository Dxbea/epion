// DEBUT BLOC (remplace tout)
import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiSliders } from 'react-icons/fi';
import ChatSidebar from '@/components/chat/ChatSidebar';
import ChatInput from '@/components/chat/ChatInput';
import ChatMessage from '@/components/chat/ChatMessage';
import { type Rigor } from '@/utils/rigorLevels';
import { useChatSession } from '@/hooks/useChatSession';
import FolderPanel from '@/components/chat/FolderPanel';

export type UploadedFile = {
  id: string; name: string; size: number; type: string; url: string; isImage: boolean;
};

export default function ChatSession() {
  const nav = useNavigate();
  const { id } = useParams<{ id: string }>();

  // Hook connecté à l'API
  const {
    sessions,
    messages,
    loading,
    thinking,
    createSession,
    deleteSession,
    sendMessage,
    setSessionMode,
  } = useChatSession(id);

  const [rigor, setRigor] = React.useState<Rigor>('balanced');
  const [collapsed, setCollapsed] = React.useState(false);
  const [hideAppHeader, setHideAppHeader] = React.useState<boolean>(false);
  const [hideAppFooter, setHideAppFooter] = React.useState<boolean>(false);
  const [activeFolderId, setActiveFolderId] = React.useState<string | null>(null);
  const openChat = React.useCallback((cid: string) => {
  setActiveFolderId(null);        // <-- ferme le FolderPanel
  nav(`/chat/${cid}`);

}, [nav]);


  // overlays
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [folderOpen, setFolderOpen] = React.useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [folders, setFolders] = React.useState<string[]>([]);
  const [renamedMap, setRenamedMap] = React.useState<Record<string, string>>({});
  const [layoutOpen, setLayoutOpen] = React.useState(false);



  const filteredConvos = React.useMemo(
    () =>
      sessions.filter((c) =>
        (c.title || 'Sans titre').toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [sessions, searchQuery],
  );

  // Si l'URL n'a pas d'id, on crée une session et on redirige
  React.useEffect(() => {
    if (id) return;
    (async () => {
      const newId = await createSession();
      nav(`/chat/${newId}`, { replace: true });
    })();
  }, [id, nav, createSession]);

  // appliquer classes <body> pour le layout local
  React.useEffect(() => {
    document.body.classList.toggle('chat-hide-app-header', hideAppHeader);
    document.body.classList.toggle('chat-hide-app-footer', hideAppFooter);
  }, [hideAppHeader, hideAppFooter]);

  const onNewChat = async () => {
  const newId = await createSession(undefined, rigor); // ⬅️ passe le mode
  setActiveFolderId(null);
  nav(`/chat/${newId}`);
};
  const onSelect = (cid: string) => nav(`/chat/${cid}`);
  const onDelete = async (cid: string) => {
    await deleteSession(cid);
    if (cid === id) onNewChat();
  };

  const listRef = React.useRef<HTMLDivElement | null>(null);
  React.useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages.length, thinking]);

  const handleSend = async (text: string) => {
    if (!id) return;
    await sendMessage(id, text);
  };

  React.useEffect(() => {
  if (!id) return;
  // petit garde-fou: on ne frappe l’API que si la session existe déjà
  setSessionMode(id, rigor).catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [id, rigor]);

  const empty = !messages.length;

  return (
    <div className="w-full" style={{ minHeight: 'calc(100dvh - var(--app-header-h,64px))' }}>
      <div
        className={`grid isolate h-full min-h-0 bg-[#FAFAF5] text-neutral-900 dark:bg-neutral-950 dark:text-white ${
  collapsed ? 'grid-cols-[3.5rem_1fr]' : 'grid-cols-[15rem_1fr]'
}`}
      >
        {/* Sidebar */}
        <ChatSidebar
          open
          collapsed={collapsed}
          onCollapseToggle={() => setCollapsed((c) => !c)}
          onClose={() => setCollapsed(true)}
          conversations={sessions.map((s) => ({
          id: s.id,
          title: renamedMap[s.id] ?? (s.title || 'Sans titre'), }))}
          currentId={id}
          onSelect={openChat} 
          onNewChat={onNewChat}
          onDelete={onDelete}
          onSearch={() => setSearchOpen(true)}
          onCreateFolder={() => setFolderOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenFolder={(id) => setActiveFolderId(id)}
          onRename={(id, title) => setRenamedMap(m => ({ ...m, [id]: title }))}

        />

        {/* Colonne contenu */}
        <section className="flex min-w-0 flex-col">
          
          {/* Messages */}
<div
  ref={listRef}
  className="flex-1 overflow-y-auto"
  style={{ paddingBottom: 'var(--chat-input-h, 108px)' }}
>
  <div className={`mx-auto w-full max-w-3xl px-4 py-8 ${empty && !activeFolderId ? 'flex h-full items-center justify-center' : ''}`}>

    {activeFolderId ? (
      // ===== Vue dossier dans la même page =====
      <FolderPanel
        folderId={activeFolderId}
        onOpenChat={(chatId) => {
          setActiveFolderId(null); // referme la vue dossier (optionnel)
          onSelect(chatId);        // ton handler existant pour ouvrir le chat
        }}
        onClose={() => setActiveFolderId(null)}
      />
    ) : empty ? (
      // ===== Page d'accueil quand aucun message =====
      <div className="select-none text-center">
        <h1 className="font-[thermal-variable] text-3xl md:text-4xl [font-variation-settings:'opsz'_100,'wght'_600]">
          Learn with epion
        </h1>
        <p className="mt-2 text-black/70 dark:text-white/70">
          Ask for facts, summaries, or explanations. Epion will answer with sources soon.
        </p>
      </div>
    ) : (
      // ===== Fil des messages normal =====
      <div className="space-y-3">
        {messages.map(m => (
          <ChatMessage
            key={m.id}
            message={{
              id: m.id,
              role: m.role,
              content: m.content,
              createdAt: new Date(m.createdAt).getTime()
            }}
          />
        ))}
        {(thinking || loading) && (
          <div className="mt-2 text-center text-sm text-black/60 dark:text-white/60">
            L&apos;IA réfléchit…
          </div>
        )}
      </div>
    )}

  </div>
</div>


          {/* Input */}
          <div className="sticky bottom-0 z-10 border-black/10 bg-[#FAFAF5]/90 backdrop-blur dark:border-white/10 dark:bg-neutral-950/90" style={{ ['--chat-input-h' as any]: '92px' }}>
            <div className="mx-auto w-full max-w-3xl px-4 py-3" style={{ ['--chat-input-h' as any]: '108px' }}>
              <ChatInput rigor={rigor} setRigor={setRigor} onSend={(t) => handleSend(t)} />
            </div>
          </div>
        </section>
      </div>

      {/* ===== Overlays ===== */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" onClick={() => setSearchOpen(false)}>
          <div className="absolute left-1/2 top-24 w-full max-w-xl -translate-x-1/2 rounded-2xl border border-black/10 bg-white p-4 shadow-2xl dark:border-white/10 dark:bg-neutral-900" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 text-lg font-semibold">Rechercher un chat</div>
            <input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tape un titre…"
              className="w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/10 dark:border-white/10 dark:bg-neutral-800"
            />
            <div className="mt-3 max-h-72 overflow-y-auto divide-y divide-black/5 dark:divide-white/5">
              {filteredConvos.map((c) => (
                <button
  key={c.id}
  onClick={() => { openChat(c.id); setSearchOpen(false); }}  // ⬅️ ICI
  className="flex w-full items-center justify-between px-2 py-2 text-left hover:bg-black/5 dark:hover:bg-white/10"
>
                  <span className="truncate">{c.title || 'Sans titre'}</span>
                  <span className="text-xs text-black/50 dark:text-white/50">Ouvrir</span>
                </button>
              ))}
              {filteredConvos.length === 0 && (
                <div className="px-2 py-6 text-center text-sm text-black/60 dark:text-white/60">Aucun résultat.</div>
              )}
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setSearchOpen(false)} className="rounded-lg border border-black/10 px-3 py-1.5 text-sm hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10">Fermer</button>
            </div>
          </div>
        </div>
      )}

      {folderOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" onClick={() => setFolderOpen(false)}>
          <div className="absolute left-1/2 top-28 w-full max-w-md -translate-x-1/2 rounded-2xl border border-black/10 bg-white p-4 shadow-2xl dark:border-white/10 dark:bg-neutral-900" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 text-lg font-semibold">Nouveau dossier</div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const input = (e.currentTarget.elements.namedItem('name') as HTMLInputElement);
                if (!input?.value.trim()) return;
                setFolders((f) => [...f, input.value.trim()]);
                setFolderOpen(false);
              }}
              className="flex items-center gap-2"
            >
              <input name="name" placeholder="Nom du dossier" className="flex-1 rounded-xl border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/10 dark:border-white/10 dark:bg-neutral-800" />
              <button type="button" onClick={() => setFolderOpen(false)} className="rounded-lg border border-black/10 px-3 py-2 text-sm hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10">Annuler</button>
              <button type="submit" className="rounded-lg bg-black px-3 py-2 text-sm text-white hover:bg-black/90 dark:bg-white dark:text-black dark:hover:bg-white/90">Créer</button>
            </form>
            {folders.length > 0 && <div className="mt-4 text-xs text-black/60 dark:text-white/60">Dossiers créés : {folders.join(' • ')}</div>}
          </div>
        </div>
      )}

      {settingsOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" onClick={() => setSettingsOpen(false)}>
          <div className="absolute left-1/2 top-24 w-full max-w-md -translate-x-1/2 rounded-2xl border border-black/10 bg-white p-4 shadow-2xl dark:border-white/10 dark:bg-neutral-900" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 text-lg font-semibold">Paramètres</div>
            <label className="flex items-center justify-between rounded-lg px-3 py-2 hover:bg-black/5 dark:hover:bg-white/10">
              <span>Hide app header</span>
              <input type="checkbox" checked={hideAppHeader} onChange={(e) => setHideAppHeader(e.target.checked)} />
            </label>
            <label className="mt-1 flex items-center justify-between rounded-lg px-3 py-2 hover:bg-black/5 dark:hover:bg:white/10">
              <span>Hide footer</span>
              <input type="checkbox" checked={hideAppFooter} onChange={(e) => setHideAppFooter(e.target.checked)} />
            </label>
            <div className="mt-4 flex justify-end">
              <button onClick={() => setSettingsOpen(false)} className="rounded-lg border border-black/10 px-3 py-1.5 text-sm hover:bg-black/5 dark:border-white/10 dark:hover:bg:white/10">
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
// FIN BLOC
