import { flushSync } from 'react-dom';
import type { NavigateFunction } from 'react-router-dom';

type TransitionDocument = Document & {
  startViewTransition?: (update: () => Promise<void> | void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

// The browser holds the old page on screen while the new one loads. Past this, the new page shows with
// its loading line rather than freezing the screen any longer
const READY_TIMEOUT = 1200;

/** Resolves once the new route is on screen (Shell marks main with the rendered path) and has replaced
    Suspense's loading line (App.tsx marks it), or after the timeout. React Router applies the change in a
    React transition, so the old page stays up while a chunk loads; the path tells the two apart.
    Polls with timers: animation frames don't run while a view transition holds rendering */
function routeReady(to: string): Promise<void> {
  const started = performance.now();
  const path = to.split(/[?#]/)[0];
  return new Promise(resolve => {
    const check = () => {
      const shown = document.querySelector('main')?.getAttribute('data-path') === path && !document.querySelector('[data-route-loading]');
      if (shown || performance.now() - started > READY_TIMEOUT) resolve();
      else window.setTimeout(check, 16);
    };
    check();
  });
}

/** The page change on screen now, and the click waiting for it to finish */
let running: { to: string; next: (() => void) | null } | null = null;

/**
 * Changes page with continuity: the old page steps aside and the new one steps in, forward for going
 * deeper and back for returning to the index, and when `title` is given (the clicked entry's title) it
 * travels into the new page's heading (`.vt-title`). Without View Transitions, or under reduced motion,
 * it is a plain navigation. A click on another page while one runs waits for it (the last one wins); a second
 * click on the same page is ignored.
 */
export function navigateWithTransition(
  navigate: NavigateFunction,
  to: string,
  title?: HTMLElement | null,
  /** Runs just before the page changes, after the old page is captured: the plan closes here */
  before?: () => void,
  /** A tile that grows into the new page's band, or a band that shrinks back into its tile (`to` is a selector) */
  morph?: { from: HTMLElement; to: string },
) {
  if (running) {
    running.next = to === running.to ? null : () => navigateWithTransition(navigate, to, title, before, morph);
    return;
  }
  const doc = document as TransitionDocument;
  const hash = to.includes('#') ? to.slice(to.indexOf('#') + 1) : '';
  // Lands on the section the address names, or the top of the page
  const land = () => {
    const section = hash ? document.getElementById(hash) : null;
    if (section) section.scrollIntoView();
    else window.scrollTo(0, 0);
  };
  // Start puts keyboard focus back on the tile the page was opened from
  const refocus = () => {
    if (!morph?.to.startsWith('#tile-')) return;
    const tile = document.querySelector<HTMLElement>(morph.to);
    // A parent tile isn't focusable itself: its first link is
    (tile?.matches('a, button') ? tile : tile?.querySelector<HTMLElement>('a, button'))?.focus({ preventScroll: true });
  };
  if (!doc.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    before?.();
    navigate(to);
    routeReady(to.split('#')[0]).then(() =>
      requestAnimationFrame(() => {
        if (hash) land();
        refocus();
      }),
    );
    return;
  }

  const run: NonNullable<typeof running> = { to, next: null };
  running = run;
  const root = document.documentElement;
  root.dataset.vt = to === '/' ? 'back' : 'forward';
  let target: HTMLElement | null = null;
  let morphTarget: HTMLElement | null = null;
  if (morph) morph.from.style.viewTransitionName = 'app-band';
  if (title) {
    // A named element must be one box, so a title that wraps is captured as a single block
    title.style.display = 'inline-block';
    title.style.viewTransitionName = 'page-title';
  }

  // The browser skips the growing band when it looks for what was clicked, so the page itself gets the click:
  // hand it to the link or button drawn there
  const forward = ({ target: hit, clientX: x, clientY: y }: MouseEvent) => {
    if (hit !== root || !morphTarget) return;
    const inside = [morphTarget, ...morphTarget.querySelectorAll<HTMLElement>('a, button')].reverse();
    inside.find(el => {
      const box = el.getBoundingClientRect();
      return el.matches('a, button') && x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
    })?.click();
  };
  root.addEventListener('click', forward);

  const transition = doc.startViewTransition(async () => {
    before?.();
    flushSync(() => navigate(to));
    window.scrollTo(0, 0);
    await routeReady(to.split('#')[0]);
    land();
    if (morph) {
      morph.from.style.removeProperty('view-transition-name');
      morphTarget = document.querySelector<HTMLElement>(morph.to);
      if (morphTarget) morphTarget.style.viewTransitionName = 'app-band';
    }
    if (title) {
      target = document.querySelector<HTMLElement>('.vt-title');
      if (target) target.style.viewTransitionName = 'page-title';
    }
  });

  // A skipped transition (another one started, a duplicate name) still navigates; nothing to report
  transition.ready.catch(() => {});
  transition.finished
    .catch(() => {})
    .finally(() => {
      root.removeEventListener('click', forward);
      delete root.dataset.vt;
      target?.style.removeProperty('view-transition-name');
      morphTarget?.style.removeProperty('view-transition-name');
      morph?.from.style.removeProperty('view-transition-name');
      refocus();
      running = null;
      run.next?.();
    });
}
