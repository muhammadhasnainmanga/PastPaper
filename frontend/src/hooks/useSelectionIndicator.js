import { useEffect, useLayoutEffect, useRef } from 'react';

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function useSelectionIndicator(value) {
  const ref = useRef(null);
  useBrowserLayoutEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const update = () => {
      const active = root.querySelector('.is-active');
      if (!active) {
        delete root.dataset.indicator;
        return;
      }
      root.style.setProperty('--selection-x', `${active.offsetLeft}px`);
      root.style.setProperty('--selection-y', `${active.offsetTop}px`);
      root.style.setProperty('--selection-w', `${active.offsetWidth}px`);
      root.style.setProperty('--selection-h', `${active.offsetHeight}px`);
      root.dataset.indicator = 'true';
    };
    update();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    observer?.observe(root);
    document.fonts?.ready.then(update);
    return () => observer?.disconnect();
  }, [value]);
  return ref;
}
