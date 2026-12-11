import { useEffect, useRef, useState } from 'react';

/** A post's or case study's chapters as a row of links in its band, the one being read marked. Marking follows the same eye line
    as the progress bar (features/writing/progress.ts), and works without scripts as plain in-page links */
export function Chapters({ chapters }: { chapters: { id: string; title: string }[] }) {
  const [at, setAt] = useState<string | null>(null);
  // A chapter picked by a link stays marked while the page scrolls to it, even if later chapters are short enough
  // to already sit above the eye line; the reader's own scrolling takes over after that
  const picked = useRef(0);

  useEffect(() => {
    if (chapters.length < 2) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      if (Date.now() < picked.current) return;
      const line = window.innerHeight * 0.6;
      let current: string | null = null;
      for (const { id } of chapters) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setAt(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [chapters]);

  if (chapters.length < 2) return null;

  const go = (id: string) => (event: React.MouseEvent) => {
    const el = document.getElementById(id);
    if (!el) return;
    event.preventDefault();
    picked.current = Date.now() + 900;
    setAt(id);
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    history.replaceState(null, '', `#${id}`);
  };

  return (
    <nav aria-label="Chapters" className="band-pills chapters print:hidden">
      {chapters.map((chapter, i) => (
        <a key={chapter.id} href={`#${chapter.id}`} className="chip" aria-current={at === chapter.id ? 'location' : undefined} onClick={go(chapter.id)}>
          <span className="chapter-n" aria-hidden="true">
            {i + 1}
          </span>
          {chapter.title}
        </a>
      ))}
    </nav>
  );
}
