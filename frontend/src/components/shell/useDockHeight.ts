import { useLayoutEffect } from 'react';

/** Publishes the measured height of everything fixed to the bottom as the `--dock-height` variable. */
export function useDockHeight(stack: HTMLElement | null) {
  useLayoutEffect(() => {
    if (!stack) return;
    const root = document.documentElement;
    const publish = () => root.style.setProperty('--dock-height', `${stack.getBoundingClientRect().height}px`);
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(stack);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--dock-height');
    };
  }, [stack]);
}
