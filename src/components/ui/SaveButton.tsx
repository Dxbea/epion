import React from 'react';
import { useSavedArticles } from '@/hooks/useSavedArticles';

export default function SaveButton({
  articleId,
  className = '',
  onToggle,
}: {
  articleId: string;
  className?: string;
  onToggle?: (saved: boolean) => void;
}) {
  const { isSaved, toggle } = useSavedArticles();
  const saved = isSaved(articleId);

  const handle = async (e: React.MouseEvent) => {
    e.preventDefault();
    await Promise.resolve(toggle(articleId));
    onToggle?.(!saved);
  };

  return (
    <button onClick={handle} className={className} aria-label={saved ? 'Remove from saved' : 'Save article'}>
      {saved ? 'Saved ★' : 'Save ☆'}
    </button>
  );
}