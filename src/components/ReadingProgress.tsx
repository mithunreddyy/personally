import { useEffect, useRef } from 'react';

import { progressOf, readProgress, saveProgress } from '../lib/readingProgress';

/** A thin bar at the top of a blog post that fills as you read. The furthest point reached is remembered,
    so the Writing list can say how much is left */
export function ReadingProgress({ slug }: { slug: string }) {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const body = document.querySelector<HTMLElement>('[data-reading]');
    const el = bar.current;
    if (!body || !el) return;

    let frame = 0;
    let furthest = readProgress(slug) ?? 0;

    // Only a real scroll saves: on mount the page may still hold the previous page's scroll position
    const update = (save = false) => {
      frame = 0;
      const progress = progressOf(body);
      if (save && (progress >= furthest + 0.01 || (progress >= 0.999 && furthest < 1))) {
        furthest = progress >= 0.999 ? 1 : progress;
        saveProgress(slug, furthest);
      }
      el.style.setProperty('--at', progress.toFixed(4));
      el.toggleAttribute('data-on', window.scrollY > 160);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(() => update(true));
    };
    const onResize = () => {
      if (!frame) frame = requestAnimationFrame(() => update());
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(frame);
    };
  }, [slug]);

  return <div ref={bar} className="reading-bar print:hidden" aria-hidden="true" />;
}
