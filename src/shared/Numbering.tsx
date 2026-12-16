import { CSSProperties, useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

/**
 * A figure set like a numbering machine: each digit sits on a wheel of 0 to 9 twice over, which spins once
 * and stops on its digit, left to right, the first time the figure is on screen. The page renders the wheels
 * already stopped, so without scripts or under reduced motion the figure just reads. Screen readers get the
 * plain value.
 */
export function Numbering({ value, className }: { value: string | number; className?: string }) {
  const figure = useRef<HTMLSpanElement>(null);
  const text = String(value);

  // What the wheels last showed, so a new value turns them from there rather than from 0
  const shown = useRef<string | null>(null);

  useGSAP(
    () => {
      const before = shown.current;
      shown.current = text;
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        const strips = gsap.utils.toArray<HTMLElement>('.wheel-strip', figure.current);
        if (!strips.length) return;
        // A figure that changes while you watch (the Activity roller) turns each wheel a short way to its new digit
        if (before !== null) {
          const was = [...before].filter(c => /\d/.test(c));
          strips.forEach((strip, i) => {
            const from = was.length === strips.length ? -(10 + Number(was[i])) * 5 : Number(strip.dataset.stop) + 25;
            gsap.fromTo(strip, { yPercent: from, y: 0 }, { yPercent: Number(strip.dataset.stop), y: 0, duration: 0.32, ease: 'power2.out', overwrite: true });
          });
          return;
        }
        const spin = () =>
          strips.forEach((strip, i) =>
            gsap.fromTo(strip, { yPercent: 0, y: 0 }, { yPercent: Number(strip.dataset.stop), y: 0, duration: 0.9 + i * 0.12, delay: i * 0.12, ease: 'power3.out' }),
          );
        const watch = new IntersectionObserver(([entry]) => {
          if (!entry.isIntersecting) return;
          watch.disconnect();
          spin();
        });
        watch.observe(figure.current!);
        return () => watch.disconnect();
      });
    },
    { scope: figure, dependencies: [text], revertOnUpdate: true },
  );

  return (
    <span ref={figure} className={className}>
      <span className="sr-only">{text}</span>
      <span className="numbering" aria-hidden="true">
        {[...text].map((char, i) =>
          /\d/.test(char) ? (
            <span key={i} className="wheel">
              {/* Sizes the wheel to its own digit, so a narrow 7 or 1 keeps the font's spacing */}
              <span className="wheel-size">{char}</span>
              <span className="wheel-strip" data-stop={-(10 + Number(char)) * 5} style={{ '--stop': `${-(10 + Number(char)) * 5}%` } as CSSProperties}>
                {[...'01234567890123456789'].map((d, j) => (
                  <span key={j}>{d}</span>
                ))}
              </span>
            </span>
          ) : (
            <span key={i} className="wheel-still">
              {char}
            </span>
          ),
        )}
      </span>
    </span>
  );
}
