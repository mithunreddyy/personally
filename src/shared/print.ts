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
