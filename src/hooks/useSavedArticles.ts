import React from 'react';
import { API_BASE } from '@/config/api';

const LS_KEY = 'saved_article_ids';

function readLS(): string[] {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) || '[]') || [];
  } catch {
    return [];
  }
}
function writeLS(ids: string[]) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(ids));
  } catch {}
}

export function useSavedArticles() {
  const [ids, setIds] = React.useState<string[]>(() => readLS());
  const [loading, setLoading] = React.useState(false);

  // hydrate depuis l’API au mount
  React.useEffect(() => {
    // purge une fois les vieux IDs qui venaient du mode démo
    localStorage.removeItem('saved_article_ids');
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const r = await fetch(`${API_BASE}/api/favorites/ids`, {
          credentials: 'include',
        });
        if (r.ok) {
          const j = await r.json();
          const server = Array.isArray(j.ids) ? j.ids : [];
          if (alive) {
            setIds(server);
            writeLS(server); // garde LS en sync
          }
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const isSaved = React.useCallback(
    (id: string) => ids.includes(id),
    [ids]
  );

  const toggle = React.useCallback(
    async (id: string) => {
      const saved = ids.includes(id);
      // Optimistic
      const next = saved ? ids.filter((x) => x !== id) : [...ids, id];
      setIds(next);
      writeLS(next);
      try {
        const url = `${API_BASE}/api/favorites/${encodeURIComponent(id)}`;
        const r = await fetch(url, {
          method: saved ? 'DELETE' : 'POST',
          credentials: 'include',
        });
        if (!r.ok) throw new Error('Failed');
      } catch {
        // rollback en cas d’échec
        setIds(ids);
        writeLS(ids);
      }
    },
    [ids]
  );

  return { ids, isSaved, toggle, loading };
}
