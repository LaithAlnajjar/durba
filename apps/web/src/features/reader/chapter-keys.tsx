'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/** Left and right go to the neighbouring chapter, unless something on the page has the focus. */
export function ChapterKeys({ previous, next }: { previous?: string; next?: string }) {
  const router = useRouter();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target !== document.body) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const href = { ArrowLeft: previous, ArrowRight: next }[event.key];
      if (href) router.push(href);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [router, previous, next]);
  return null;
}
