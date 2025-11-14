// DEBUT BLOC (remplace tout ce qui est entre ce commentaire et "FIN BLOC")
import * as React from 'react';

export type ChatSessionItem = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
};

export type ChatMessageItem = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
};

export type Rigor = 'fast' | 'balanced' | 'precise';

type SessionsResponse = { items: ChatSessionItem[]; nextCursor: string | null };
type MessagesResponse = { items: ChatMessageItem[]; nextCursor: string | null };

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const msg = await res.text().catch(() => '');
    throw new Error(msg || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

function autoTitleFrom(text: string) {
  const t = text.trim().replace(/\s+/g, ' ');
  return (t.slice(0, 40) + (t.length > 40 ? '…' : '')) || 'New chat';
}

export function useChatSession(sessionId?: string) {
  const [sessions, setSessions] = React.useState<ChatSessionItem[]>([]);
  const [messages, setMessages] = React.useState<ChatMessageItem[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [thinking, setThinking] = React.useState(false);

  // ------ Sessions
  const listSessions = React.useCallback(async () => {
    const res = await fetch(`/api/chat/sessions?take=50`);
    const data = await json<SessionsResponse>(res);
    setSessions(data.items);
    return data.items;
  }, []);

  const createSession = React.useCallback(
    async (title?: string, mode: Rigor = 'balanced') => {
      const res = await fetch(`/api/chat/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(title ? { title, mode } : { mode }),
      });
      const s = await json<{
        id: string;
        title: string;
        createdAt: string;
        updatedAt: string;
      }>(res);
      setSessions(prev => [
        { id: s.id, title: s.title, createdAt: s.createdAt, updatedAt: s.updatedAt },
        ...prev,
      ]);
      return s.id;
    },
    []
  );

  const renameSession = React.useCallback(async (id: string, title: string) => {
    const res = await fetch(`/api/chat/sessions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    });
    const s = await json<{ id: string; title: string; updatedAt: string }>(res);
    setSessions(prev =>
      prev.map(it => (it.id === id ? { ...it, title: s.title, updatedAt: s.updatedAt } : it))
    );
  }, []);

  const setSessionMode = React.useCallback(
    async (id: string, mode: Rigor) => {
      await fetch(`/api/chat/sessions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode }),
      }).then(json);
      // petit refresh pour refléter updatedAt etc.
      listSessions().catch(() => {});
    },
    [listSessions]
  );

  const deleteSession = React.useCallback(async (id: string) => {
    await fetch(`/api/chat/sessions/${id}`, { method: 'DELETE' }).then(r => {
      if (!r.ok && r.status !== 204) throw new Error('Delete failed');
    });
    setSessions(prev => prev.filter(s => s.id !== id));
  }, []);

  // ------ Messages
  const loadMessages = React.useCallback(async (id: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/chat/sessions/${id}/messages?take=100`);
      const data = await json<MessagesResponse>(res);
      setMessages(data.items);
      return data.items;
    } finally {
      setLoading(false);
    }
  }, []);

  const sendMessage = React.useCallback(
    async (id: string, content: string) => {
      setThinking(true);

      // auto-titre optimiste si la session est encore "New chat"
      const sess = sessions.find(s => s.id === id);
      if (sess && (sess.title === 'New chat' || !sess.title?.trim())) {
        const optimistic = autoTitleFrom(content);
        setSessions(prev => prev.map(s => (s.id === id ? { ...s, title: optimistic } : s)));
      }

      try {
        const res = await fetch(`/api/chat/sessions/${id}/messages`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content }),
        });
        const data = await json<{ user: ChatMessageItem; answer: ChatMessageItem }>(res);
        setMessages(prev => [...prev, data.user, data.answer]);

        // resynchronise la liste (titre final + updatedAt)
        listSessions().catch(() => {});
        return data;
      } finally {
        setThinking(false);
      }
    },
    [sessions, listSessions]
  );

  React.useEffect(() => {
    listSessions().catch(() => {});
  }, [listSessions]);

  React.useEffect(() => {
    if (!sessionId) return;
    loadMessages(sessionId).catch(() => {});
  }, [sessionId, loadMessages]);

  return {
    sessions,
    messages,
    loading,
    thinking,
    listSessions,
    loadMessages,
    createSession,
    renameSession,
    deleteSession,
    sendMessage,
    setSessionMode,
  };
}
// FIN BLOC
