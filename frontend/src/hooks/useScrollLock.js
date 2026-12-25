import { useEffect } from 'react';

let locks = 0;
let previousOverflow = '';

export function useScrollLock(enabled) {
  useEffect(() => {
    if (!enabled) return undefined;
    if (locks++ === 0) {
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      window.dispatchEvent(new CustomEvent('pastpaper:scroll-lock', { detail: true }));
    }
    return () => {
      if (--locks === 0) {
        document.body.style.overflow = previousOverflow;
        window.dispatchEvent(new CustomEvent('pastpaper:scroll-lock', { detail: false }));
      }
    };
  }, [enabled]);
}
