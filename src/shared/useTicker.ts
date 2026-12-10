import { RefObject, useEffect, useState } from 'react';

// A live tile changes every this many ms, each on its own beat of the shared tick
export const BEAT = 3200;

/**
 * The shared clock of the live tiles. It never runs under reduced motion (the visitor can still press Play),
 * stops while the grid is off screen or the tab is hidden, and always has a Pause button (WCAG 2.2.2).
 * Tick 0 on the server and on the first client render, so the prerendered page matches
 */
export function useTicker(grid: RefObject<HTMLElement | null>) {
  const [tick, setTick] = useState(0);
  // null until mounted: the prerender knows nothing of the visitor's motion setting
  const [paused, setPaused] = useState<boolean | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    setPaused(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    const el = grid.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, [grid]);

  useEffect(() => {
    if (paused !== false || !inView) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setTick(t => t + 1);
    }, BEAT);
    return () => window.clearInterval(timer);
  }, [paused, inView]);

  return { tick, still: paused !== false || !inView, paused: paused !== false, toggle: () => setPaused(p => !p) };
}

