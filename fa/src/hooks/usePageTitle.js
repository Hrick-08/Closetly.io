import { useEffect } from 'react';

/** Sets document.title per route while keeping the "— Closetly" suffix. */
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — Closetly` : 'Closetly — Your Closet. Endless Possibilities.';
  }, [title]);
}

export function useEscapeKey(handler, enabled = true) {
  useEffect(() => {
    if (!enabled) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') handler(event);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [handler, enabled]);
}

export default usePageTitle;
