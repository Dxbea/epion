// DEBUT BLOC (remplace tout)
import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Chat() {
  const nav = useNavigate();

  React.useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/chat/sessions', { method: 'POST', headers: { 'Content-Type': 'application/json' } });
        const s = await res.json();
        if (s?.id) nav(`/chat/${s.id}`, { replace: true });
        else nav('/chat', { replace: true });
      } catch {
        nav('/chat', { replace: true });
      }
    })();
  }, [nav]);

  return null;
}
// FIN BLOC
