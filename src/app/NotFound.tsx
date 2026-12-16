import { KeyboardEvent, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { useGSAP } from '@gsap/react';

import { BLOG_POSTS } from '../constants';
import { Band } from '../features/home/Band';
import { TransitionLink } from '../shared/List';
import { announce } from '../shared/Notice';
import { printLines } from '../shared/print';
import { SEO } from '../shared/SEO';

gsap.registerPlugin(useGSAP, Draggable);

/** Close enough that the plate pulls itself the rest of the way, as pins on a press would */
const CATCH = 7;
const FIRST_MISS = { transform: 'translate(16px, -10px)' };

/** The band says what happened and offers the ways on */
export function NotFound() {
  const [registered, setRegistered] = useState(false);
  return (
    <section aria-label="Page not found">
      <SEO title="Not found" description="This page does not exist." noindex />
      <Band tone="cv-1" app="404" heading="Nothing lives at this address" plate={<Misprint onRegister={() => setRegistered(true)} />}>
        <p className="band-summary">It moved, or it was never here. Try one of these.</p>
        <nav aria-label="Places" className="band-pills">
          {[['/cv', 'CV'], ...(BLOG_POSTS.length ? [['/writing', 'Writing']] : []), ['/stack', 'Stack'], ['/activity', 'Activity']].map(([to, label]) => (
            <TransitionLink key={to} to={to} className="chip">
              {label}
            </TransitionLink>
          ))}
        </nav>
        {registered && <p className="misprint-note">Back in register, at least.</p>}
      </Band>
    </section>
  );
}

/**
 * The 404 as a misprint: a pale plate and an ink plate that missed it. Drag the ink plate, or focus it and use
 * the arrow keys (Shift for bigger steps); within a few pixels it pulls itself into line and the band takes a
 * light press. The page renders it already out of line, so it reads the same without scripts
 */
function Misprint({ onRegister }: { onRegister: () => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const ink = useRef<HTMLSpanElement>(null);
  const [off, setOff] = useState({ x: 16, y: -10 });
  const done = useRef(false);

  const { contextSafe } = useGSAP(
    () => {
      // A different miss each visit, never so small it is already caught. Always to the right, so the plate
      // never runs off the band's left edge on a phone
      const start = { x: gsap.utils.random(14, 24, 1), y: (Math.random() < 0.5 ? -1 : 1) * gsap.utils.random(8, 14, 1) };
      gsap.set(ink.current, start);
      setOff(start);
      const [drag] = Draggable.create(ink.current, {
        type: 'x,y',
        bounds: { minX: -60, maxX: 60, minY: -40, maxY: 40 },
        onDrag() {
          setOff({ x: Math.round(this.x), y: Math.round(this.y) });
        },
        onDragEnd() {
          check(this.x, this.y);
        },
      });
      return () => drag.kill();
    },
    { scope: wrap },
  );

  const check = contextSafe((x: number, y: number) => {
    if (done.current || Math.hypot(x, y) > CATCH) return;
    done.current = true;
    Draggable.get(ink.current!)?.disable();
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.to(ink.current, { x: 0, y: 0, duration: still ? 0 : 0.35, ease: 'back.out(3)' });
    setOff({ x: 0, y: 0 });
    if (!still) gsap.fromTo(wrap.current!.closest('.band'), { scale: 1 }, { scale: 0.992, duration: 0.09, yoyo: true, repeat: 1, ease: 'power2.in', delay: 0.3 });
    onRegister();
    announce('In register');
    requestAnimationFrame(() => printLines(wrap.current!.closest('.band')!.querySelectorAll('.misprint-note')));
  });

  const nudge = contextSafe((event: KeyboardEvent<HTMLSpanElement>) => {
    const moves: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const move = moves[event.key];
    if (!move || done.current) return;
    event.preventDefault();
    const step = event.shiftKey ? 8 : 2;
    const x = Number(gsap.getProperty(ink.current, 'x')) + move[0] * step;
    const y = Number(gsap.getProperty(ink.current, 'y')) + move[1] * step;
    gsap.set(ink.current, { x, y });
    Draggable.get(ink.current!)?.update();
    setOff({ x, y });
    check(x, y);
  });

  const miss = Math.round(Math.hypot(off.x, off.y));
  return (
    <div ref={wrap} className="band-app misprint">
      <span className="misprint-plate" aria-hidden="true">
        404
      </span>
      <span
        ref={ink}
        className="misprint-ink"
        role="slider"
        tabIndex={0}
        aria-label="404, printed out of register. Drag the ink plate or use the arrow keys to line it up"
        aria-valuemin={0}
        aria-valuemax={72}
        aria-valuenow={miss}
        aria-valuetext={miss === 0 ? 'In register' : `${miss} pixels out of register`}
        onKeyDown={nudge}
        // The first paint's miss; after that GSAP owns the transform, and this value never changes so React leaves it
        style={FIRST_MISS}
      >
        404
      </span>
    </div>
  );
}
