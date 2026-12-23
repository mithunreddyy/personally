import { PointerEvent, ReactNode, RefObject, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

/**
 * The back of a tile: one more fact, printed in reverse (the tile's ink as the ground, its colour as the type). Tiles turn over one at a time on the
 * live-tile clock (useLiveTiles below); the back is decoration, so it is hidden from screen readers, and the front's
 * text stays in the page while it shows
 */
export function Back({ k, big, note, sum }: { k: string; big?: ReactNode; note?: ReactNode; sum?: string }) {
  return (
    <span className="t-back" aria-hidden="true">
      <span className="t-back-k">{k}</span>
      {big !== undefined && <span className="t-back-big">{big}</span>}
      {note && <span className="t-back-note">{note}</span>}
      {sum && <span className="t-back-note t-back-sum">{sum}</span>}
    </span>
  );
}

/** A press tilts the tile toward the finger: --rx and --ry for `.t:active` in src/index.css */
export function tilt(event: PointerEvent) {
  const tile = (event.target as HTMLElement).closest<HTMLElement>('.t');
  if (!tile) return;
  const box = tile.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - 0.5;
  const y = (event.clientY - box.top) / box.height - 0.5;
  tile.style.setProperty('--rx', `${(-y * 12).toFixed(1)}deg`);
  tile.style.setProperty('--ry', `${(x * 12).toFixed(1)}deg`);
}

/** Anything that changes on its own can be stopped (WCAG 2.2.2) */
export function PauseButton({ paused, toggle }: { paused: boolean; toggle: () => void }) {
  return (
    <button type="button" className="tiles-pause" onClick={toggle} aria-label={paused ? 'Play the live tiles' : 'Pause the live tiles'} title={paused ? 'Play the live tiles' : 'Pause the live tiles'}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
        {paused ? <path d="M8 5.5v13a.8.8 0 0 0 1.2.7l10.4-6.5a.8.8 0 0 0 0-1.4L9.2 4.8A.8.8 0 0 0 8 5.5z" /> : <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />}
      </svg>
      {paused ? 'Play' : 'Pause'}
    </button>
  );
}

const busy = (tile: HTMLElement) => tile.matches(':hover, :focus-within');
const readable = (tile: HTMLElement) => !!tile.querySelector(':scope > .t-turn');

/** Turns the `.t` tiles of a `.tiles` grid over and back. Shared by the home page and the CV */
export function useLiveTiles(grid: RefObject<HTMLElement | null>, still: boolean) {
  const stopped = useRef(still);
  /* Live tiles, the way a phone's start screen keeps them: every tile turns over on its own clock, after a
     random wait, top over bottom or side to side, rests on its back a while, then turns home the same way.
     At most two are ever over, so the grid never churns. The turn is the tiles' only motion: their art holds
     still. A tile you point at or focus turns straight home. Paused, scrolled away or under reduced motion,
     every tile shows its front.
     A tile whose back holds words to read (it has a .t-turn button, on the CV) also turns when pressed and then
     stays; on the clock it rests longer, and pointing at it holds the side it is on */
  const { contextSafe } = useGSAP({ scope: grid });
  // Each tile's turn and its next scheduled turn, so a pause or a pointer can stop them whole
  const turns = useRef(new WeakMap<HTMLElement, gsap.core.Animation>());
  const axis = useRef(new WeakMap<HTMLElement, { prop: 'rotationX' | 'rotationY'; sign: 1 | -1 }>());
  const MAX_OVER = 2;
  // Tiles from the moment they start turning over until they are home again, so the cap counts turns in flight
  const out = useRef(new Set<HTMLElement>());

  /* One card turning, as a phone's live tile does: the whole tile rotates half a turn in one continuous, eased
     move, and the back takes over the moment the tile is edge on. Over, it rests at 180 degrees with the back
     un-mirrored by CSS; home carries on the same way to 360, which reads as the front again. Wide tiles only
     turn top over bottom (a wide card turned side to side swings its edges at the eye); squares turn either way */
  const flip = contextSafe((tile: HTMLElement, back: boolean, then?: () => void) => {
    turns.current.get(tile)?.kill();
    tile.querySelector(':scope > .t-turn')?.setAttribute('aria-pressed', String(back));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (back) tile.dataset.side = 'back';
      else delete tile.dataset.side;
      return then?.();
    }
    const box = tile.getBoundingClientRect();
    const way = back
      ? ({ prop: box.width > box.height * 1.3 || Math.random() < 0.5 ? 'rotationX' : 'rotationY', sign: Math.random() < 0.5 ? 1 : -1 } as const)
      : (axis.current.get(tile) ?? ({ prop: 'rotationX', sign: 1 } as const));
    axis.current.set(tile, way);
    tile.dataset.axis = way.prop === 'rotationX' ? 'x' : 'y';
    tile.dataset.turning = '';
    const from = back ? 0 : 180 * way.sign;
    const angle = { a: from };
    const run = gsap.to(angle, {
      a: from + 180 * way.sign,
      duration: 1.05,
      ease: 'power2.inOut',
      onUpdate: () => {
        const turned = Math.abs(angle.a) % 360;
        // Edge on at 90 (over) and 270 (home): the side swaps there, so neither face is ever seen mirrored
        if (turned >= 90 && turned < 270) tile.dataset.side = 'back';
        else delete tile.dataset.side;
        // A distant eye scaled to the tile, so a big tile turns as calmly as a small one
        gsap.set(tile, { transformPerspective: Math.max(box.width, box.height) * 3, [way.prop]: angle.a });
      },
      onComplete: () => {
        delete tile.dataset.turning;
        if (!back) {
          gsap.set(tile, { clearProps: 'transform' });
          delete tile.dataset.axis;
        }
        then?.();
      },
    });
    turns.current.set(tile, run);
  });

  // Waits on the front, then turns over; rests on the back, then turns home and starts again
  const schedule = contextSafe((tile: HTMLElement, first = false) => {
    const wait = first ? gsap.utils.random(2, 10) : gsap.utils.random(7, 16);
    turns.current.set(
      tile,
      gsap.delayedCall(wait, () => {
        // Busy grid, or the visitor is using this tile: try again a little later
        // A back that isn't there yet (Activity waits on its data) counts as busy too
        if (out.current.size >= MAX_OVER || busy(tile) || !tile.querySelector(':scope > .t-back')) return schedule(tile);
        out.current.add(tile);
        flip(tile, true, () => {
          // Pointed at or focused while it was turning: it goes straight home
          const read = readable(tile);
          if (!read && busy(tile)) return goHome(tile);
          const rest = () => {
            turns.current.set(tile, gsap.delayedCall(read ? gsap.utils.random(9, 12) : gsap.utils.random(4, 6.5), () => (read && busy(tile) ? rest() : goHome(tile))));
          };
          rest();
        });
      }),
    );
  });

  const goHome = contextSafe((tile: HTMLElement) =>
    flip(tile, false, () => {
      out.current.delete(tile);
      if (!stopped.current) schedule(tile);
    }),
  );

  const reset = contextSafe(() =>
    gsap.utils.toArray<HTMLElement>('.t', grid.current).forEach(t => {
      turns.current.get(t)?.kill();
      if (t.dataset.axis) gsap.set(t, { clearProps: 'transform' });
      t.querySelector(':scope > .t-turn')?.setAttribute('aria-pressed', 'false');
      delete t.dataset.side;
      delete t.dataset.turning;
      delete t.dataset.axis;
      out.current.delete(t);
    }),
  );

  useEffect(() => {
    stopped.current = still;
    if (still) return reset();
    gsap.utils.toArray<HTMLElement>('.t', grid.current).forEach(t => schedule(t, true));
    return reset;
    // reset and schedule are new functions each render but do the same thing; only stillness restarts the clocks
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still]);

  useEffect(() => {
    const el = grid.current;
    if (!el) return;
    const home = (event: Event) => {
      const tile = (event.target as Element).closest<HTMLElement>('.t');
      if (tile?.dataset.side === 'back' && !readable(tile)) goHome(tile);
    };
    const press = (event: Event) => {
      const tile = (event.target as Element).closest('.t-turn')?.parentElement;
      if (!tile || 'turning' in tile.dataset) return;
      if (tile.dataset.side === 'back') goHome(tile);
      else flip(tile, true);
    };
    el.addEventListener('click', press);
    el.addEventListener('pointerover', home);
    el.addEventListener('focusin', home);
    return () => {
      el.removeEventListener('click', press);
      el.removeEventListener('pointerover', home);
      el.removeEventListener('focusin', home);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
