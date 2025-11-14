import axios from 'axios';

// On évite "Conversation" pour ne pas heurter tes types existants
export type ChatListItem = {
  id: string;
  title: string;
  folderId: string | null;
  createdAt: string;
  updatedAt: string;
};
export type Rigor = 'fast' | 'balanced' | 'precise';

export type ChatMessageItem = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string; // ISO
};

export async function listSessions(folderId?: string): Promise<ChatListItem[]> {
  const qs = folderId ? `?folderId=${encodeURIComponent(folderId)}` : '';
  const res = await axios.get<{ items: ChatListItem[] }>(`/api/chat/sessions${qs}`);
  return res.data.items;
}

// Alias explicite si tu veux garder l’import "listSessionsByFolder"
export async function listSessionsByFolder(folderId: string): Promise<ChatListItem[]> {
  return listSessions(folderId);
}

// Stub pour updateSessionTitle (à compléter côté backend plus tard)
export async function updateSessionTitle(sessionId: string, title: string): Promise<void> {
  await axios.put(`/api/chat/sessions/${sessionId}/title`, { title });
}
export async function setSessionMode(sessionId: string, mode: Rigor): Promise<void> {
  await axios.patch(`/api/chat/sessions/${sessionId}`, { mode });
}
// chatsessions.ts
export async function moveSessionToFolder(
  sessionId: string,
  folderId: string | null
): Promise<void> {
  await fetch(`/api/chat/sessions/${sessionId}/move`, {   // ⬅️ align path
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ folderId }),
  }).then(r => {
    if (!r.ok) throw new Error('move failed');
  });
}
export async function createSession(opts?: {
  title?: string;
  mode?: Rigor;
  folderId?: string | null;
}): Promise<{ id: string; title: string; mode: Rigor; folderId: string | null; createdAt: string; updatedAt: string; }> {
  const res = await axios.post('/api/chat/sessions', {
    title: opts?.title,
    mode: opts?.mode ?? 'balanced',
    folderId: opts?.folderId ?? null,
  });
  return res.data;
}

export async function listMessages(
  sessionId: string,
  take = 30,
  cursor?: string
): Promise<{ items: ChatMessageItem[]; nextCursor: string | null }> {
  const params = new URLSearchParams({ take: String(take) });
  if (cursor) params.set('cursor', cursor);
  const res = await axios.get(`/api/chat/sessions/${sessionId}/messages?${params.toString()}`);
  return res.data;
}

export async function sendMessageToSession(
  sessionId: string,
  content: string
): Promise<{ user: ChatMessageItem; answer: ChatMessageItem }> {
  const res = await axios.post(`/api/chat/sessions/${sessionId}/messages`, { content });
  return res.data;
}
