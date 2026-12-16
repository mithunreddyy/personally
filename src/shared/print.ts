import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { printCss } from '../lib/palette';

gsap.registerPlugin(SplitText);

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Prints lines in one at a time, each fed top to bottom in four steps like a roll through a printer */
export function printLines(lines: ArrayLike<Element>) {
  if (!lines.length || still()) return;
  return gsap.fromTo(
    lines,
    { clipPath: 'inset(0 0 100% 0)' },
    { clipPath: 'inset(0 0 0% 0)', duration: 0.24, ease: 'steps(4)', stagger: 0.09, clearProps: 'clipPath' },
  );
}

/**
 * Sets a title as type in a composing stick: the letters drop into the line one sort at a time, a little
 * crooked and dry (no ink yet), each line locks up as its spacing closes, then the platen comes down, the block
 * dips and the letters take ink. Then `after` (the dek) prints in. The split is undone at the end, so the
 * title is plain text again. Under reduced motion nothing moves
 */
export function setType(title: HTMLElement, after: ArrayLike<Element>) {
  if (still()) return;
  const split = SplitText.create(title, { type: 'lines,chars' });
  const spacing = getComputedStyle(title).letterSpacing;
  const tl = gsap.timeline({ delay: 0.25, onComplete: () => split.revert() });
  tl.fromTo(
    split.chars,
    { y: '-0.7em', rotation: () => gsap.utils.random(-9, 9), autoAlpha: 0 },
    { y: 0, rotation: () => gsap.utils.random(-2.5, 2.5), autoAlpha: 0.38, duration: 0.34, ease: 'back.out(1.6)', stagger: { amount: Math.min(0.9, split.chars.length * 0.035) } },
  )
    .fromTo(split.lines, { letterSpacing: '0.08em' }, { letterSpacing: spacing, duration: 0.3, ease: 'power3.inOut', stagger: 0.08 }, '-=0.25')
    .to(split.chars, { rotation: 0, duration: 0.15, ease: 'power2.out' }, '<')
    // The platen: the block dips under it, the sorts take ink, and it springs back
    .to(title, { y: 5, scale: 0.985, duration: 0.09, ease: 'power2.in', transformOrigin: '0% 100%' })
    .to(split.chars, { autoAlpha: 1, duration: 0.08 }, '<0.05')
    .to(title, { y: 0, scale: 1, duration: 0.3, ease: 'back.out(3)', clearProps: 'transform,transformOrigin' });
  const dek = printLines(after);
  if (dek) tl.add(dek, '-=0.15');
  return tl;
}

type RollDocument = Document & { startViewTransition?: (update: () => void) => { ready: Promise<void>; finished: Promise<void> } };

/** Rolls a change across the page from left to right, like a roller inking a fresh sheet. The page's own
    named transitions sit this one out (transitions.css), so the whole sheet moves as one */
export function roll(change: () => void) {
  const doc = document as RollDocument;
  if (!doc.startViewTransition || still()) return change();
  const root = document.documentElement;
  root.dataset.vt = 'roll';
  const transition = doc.startViewTransition(change);
  transition.ready
    .then(() =>
      root.animate(
        { clipPath: ['inset(0 100% 0 0)', 'inset(0 0 0 0)'] },
        { duration: 720, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
      ),
    )
    .catch(() => {});
  transition.finished.finally(() => delete root.dataset.vt);
}

/** Pull another print: the next print set, rolled across the page. Returns its number, counted from 1 */
export function pullPrint() {
  let style = document.getElementById('print') as HTMLStyleElement | null;
  const { set, css } = printCss(Number(style?.dataset.set ?? -1));
  roll(() => {
    if (!style) {
      style = document.createElement('style');
      style.id = 'print';
      document.head.appendChild(style);
    }
    style.textContent = css;
    style.dataset.set = String(set);
  });
  return set + 1;
}

/**
 * Pull another print by hand: the next print set is laid under the page and the visitor's drag uncovers it
 * from the top, as far as they have pulled. `to` takes how far, 0 to 1. `release` either lets the sheet run
 * the rest of the way (returning the set's number, counted from 1) or slides it back and puts the old set
 * back. The page is held still while the sheet is out. Returns null where it can't be held (no View
 * Transitions, or reduced motion); pullPrint() is the way there
 */
export function pullSheet() {
  const doc = document as RollDocument;
  if (!doc.startViewTransition || still()) return null;
  const root = document.documentElement;
  const before = document.getElementById('print') as HTMLStyleElement | null;
  const was = before ? { css: before.textContent ?? '', set: before.dataset.set } : null;
  const { set, css } = printCss(Number(before?.dataset.set ?? -1));

  const put = (next: { css: string; set?: string } | null) => {
    let style = document.getElementById('print') as HTMLStyleElement | null;
    if (!next) return style?.remove();
    if (!style) {
      style = document.createElement('style');
      style.id = 'print';
      document.head.appendChild(style);
    }
    style.textContent = next.css;
    if (next.set === undefined) delete style.dataset.set;
    else style.dataset.set = next.set;
  };

  let sheet: Animation | null = null;
  let at = 0;
  let outcome: boolean | null = null;
  const settle = () => {
    if (!sheet || outcome === null) return;
    // The way back is quicker than the way on: a sheet let go short snaps back onto the roller
    sheet.playbackRate = outcome ? 1.8 : -2.6;
    // Swapped back under the old snapshot while it still covers the page, so the old set never flashes
    if (!outcome) sheet.onfinish = () => put(was);
    sheet.play();
  };

  root.dataset.vt = 'roll';
  const transition = doc.startViewTransition(() => put({ css, set: String(set) }));
  transition.ready
    .then(() => {
      sheet = root.animate(
        { clipPath: ['inset(0 0 100% 0)', 'inset(0 0 0% 0)'] },
        { duration: 1000, easing: 'linear', fill: 'both', pseudoElement: '::view-transition-new(root)' },
      );
      sheet.pause();
      sheet.currentTime = at * 1000;
      settle();
    })
    .catch(() => {});
  transition.finished.finally(() => delete root.dataset.vt);

  return {
    to(progress: number) {
      at = Math.min(Math.max(progress, 0), 1);
      if (sheet && outcome === null) sheet.currentTime = at * 1000;
    },
    release(commit: boolean) {
      outcome = commit;
      settle();
      return commit ? set + 1 : null;
    },
  };
}

type Point = { x: number; y: number };

/**
 * A halftone screen over the whole page in one colour, for changing page like a sheet going through a press.
 * `cover` swells dots outward from a point until the screen is solid; `uncover` shrinks them away outward
 * from another point and removes the screen. Dots on a 16px grid, each up to 0.72 of a cell across, which is
 * just enough to close the gaps between them
 */
export function halftone(colour: string) {
  const canvas = document.createElement('canvas');
  canvas.className = 'halftone';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cell = 16;
  // The width of the wave's edge, where dots are part grown
  const spread = Math.max(w, h) * 0.22;

  const draw = (o: Point, front: number, grow: boolean) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = colour;
    for (let y = cell / 2; y < h + cell; y += cell)
      for (let x = cell / 2; x < w + cell; x += cell) {
        const local = Math.min(Math.max((front - Math.hypot(x - o.x, y - o.y)) / spread, 0), 1);
        const size = grow ? local : 1 - local;
        if (size <= 0) continue;
        ctx.beginPath();
        ctx.arc(x, y, size * cell * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }
  };
  const run = (o: Point, grow: boolean, duration: number, ease: string) =>
    new Promise<void>(resolve => {
      const far = Math.max(...[[0, 0], [w, 0], [0, h], [w, h]].map(([x, y]) => Math.hypot(x - o.x, y - o.y))) + spread;
      const wave = { front: 0 };
      gsap.to(wave, { front: far, duration, ease, onUpdate: () => draw(o, wave.front, grow), onComplete: resolve });
    });

  return {
    cover: (o: Point) => run(o, true, 0.5, 'power2.in'),
    uncover: (o: Point) => run(o, false, 0.55, 'power2.out').then(() => canvas.remove()),
    remove: () => canvas.remove(),
  };
}
