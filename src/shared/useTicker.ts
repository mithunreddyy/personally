import { RefObject, useEffect, useState } from 'react';

const BEAT = 3200;
let manualPause = false;

export function useTicker(grid: RefObject<HTMLElement | null>) {
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(true);
  const [inView, setInView] = useState(true);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setPaused(manualPause || preference.matches);
    const syncVisibility = () => setVisible(!document.hidden);
    syncMotion();
    syncVisibility();
    preference.addEventListener('change', syncMotion);
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      preference.removeEventListener('change', syncMotion);
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, []);

  useEffect(() => {
    const el = grid.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, [grid]);

  const still = paused || !inView || !visible;
  useEffect(() => {
    if (still) return;
    const timer = window.setInterval(() => setTick(t => t + 1), BEAT);
    return () => window.clearInterval(timer);
  }, [still]);

  const toggle = () => {
    manualPause = !paused;
    setPaused(manualPause);
  };
  return { tick, still, paused, toggle };
}
