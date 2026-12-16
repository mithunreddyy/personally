import { CSSProperties, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

import { printLines } from '../../shared/print';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const STRIP = '01234567890123456789';

/**
 * A case study read as a press run: continuous-feed paper down the screen's right edge, its sprocket holes moving
 * with the scroll, and a numbering wheel counting the sheet (the chapter) being read. The wheel rolls between
 * numbers as a chapter is read rather than jumping at its end, and each chapter's name prints in as it reaches
 * the reading line. Under reduced motion the count still follows the reading, in steps
 */
export function SheetCounter({ total }: { total: number }) {
  const root = useRef<HTMLDivElement>(null);
  const [sheet, setSheet] = useState(1);
  const pad = (n: number) => String(n).padStart(2, '0');

  useGSAP(() => {
    const reading = document.querySelector<HTMLElement>('[data-reading]');
    const rows = gsap.utils.toArray<HTMLElement>('[data-reading] section[id]');
    if (!reading || !rows.length) return;
    const [tens, units] = gsap.utils.toArray<HTMLElement>('.wheel-strip', root.current);
    const smooth = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

    /* The wheels as an odometer: the units wheel turns with the reading, the tens wheel only through a carry. A
       wheel shows digit d at -d * 5%, and 0 again at -50%, so 9 rolls forward into 0 */
    const show = (at: number) => {
      const n = 1 + Math.min(Math.max(at, 0), rows.length - 1);
      const u = n % 10;
      const carry = u > 9 ? u - 9 : 0;
      gsap.set(units, { yPercent: -u * 5 });
      gsap.set(tens, { yPercent: -(Math.floor(n / 10) + carry) * 5 });
    };

    rows.forEach((row, i) =>
      ScrollTrigger.create({
        trigger: row,
        start: 'top 60%',
        end: 'bottom 60%',
        onUpdate: self => smooth && show(i + Math.max(0, self.progress - 0.85) / 0.15),
        onToggle: self => {
          if (!self.isActive) return;
          setSheet(i + 1);
          if (!smooth) show(i);
        },
      }),
    );

    // Chapter names below the reading line wait unprinted, then print in as they reach it
    if (smooth) {
      rows.forEach(row => {
        const head = row.querySelector('.row-head');
        if (!head || row.getBoundingClientRect().top < window.innerHeight * 0.6) return;
        gsap.set(head, { clipPath: 'inset(0 0 100% 0)' });
        ScrollTrigger.create({ trigger: row, start: 'top 60%', once: true, onEnter: () => printLines([head]) });
      });
    }

    // The feed shows while the body is read, and moves with the page so its holes travel like paper through a press
    ScrollTrigger.create({
      trigger: reading,
      start: 'top 80%',
      end: 'bottom 20%',
      onToggle: self => root.current!.toggleAttribute('data-on', self.isActive),
      onUpdate: () => root.current!.style.setProperty('--feed', `${-window.scrollY}px`),
    });
    show(0);
  });

  return (
    <div ref={root} className="sheet-run print:hidden" aria-hidden="true">
      <p className="sheet-count">
        Sheet{' '}
        <span className="sheet-wheels">
          {[0, 1].map(w => (
            <span key={w} className="wheel">
              <span className="wheel-size">0</span>
              <span className="wheel-strip" style={{ '--stop': `${-Number(pad(sheet)[w]) * 5}%` } as CSSProperties}>
                {[...STRIP].map((d, j) => (
                  <span key={j}>{d}</span>
                ))}
              </span>
            </span>
          ))}
        </span>{' '}
        of {pad(total)}
      </p>
      <span className="sheet-feed" />
    </div>
  );
}
