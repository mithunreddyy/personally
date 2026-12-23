import { flushSync } from 'react-dom';
import type { NavigateFunction } from 'react-router-dom';

import { halftone } from '../shared/print';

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

/**
 * Changes page with continuity: the old page steps aside and the new one steps in, forward for going
 * deeper and back for returning to the index, and when `title` is given (the clicked entry's title) it
 * travels into the new page's heading (`.vt-title`). Without View Transitions, or under reduced motion,
 * it is a plain navigation.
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
  if (pressing) {
    pressing.next = to === pressing.to ? null : () => navigateWithTransition(navigate, to, title, before, morph);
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

  // A tile or band in a print colour goes through the press instead (below); the next-project row has no colour of its own
  const colour = morph ? getComputedStyle(morph.from).backgroundColor : '';
  if (morph && colour && colour !== 'transparent' && !/^rgba\(.*,\s*0\)$/.test(colour)) {
    press(to, colour, morph, () => {
      before?.();
      navigate(to);
      window.scrollTo(0, 0);
      return routeReady(to.split('#')[0]).then(land);
    }).then(next => {
      refocus();
      next?.();
    });
    return;
  }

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
      delete root.dataset.vt;
      target?.style.removeProperty('view-transition-name');
      morphTarget?.style.removeProperty('view-transition-name');
      morph?.from.style.removeProperty('view-transition-name');
      refocus();
    });
}

let pressing: { to: string; next: (() => void) | null } | null = null;
const centre = (el: Element) => {
  const box = el.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};

/**
 * Opening a tile, or going back to one, as a sheet through the press: halftone dots in the tile's colour swell
 * out from it until the screen is that colour, the page changes underneath, and the dots shrink away outward
 * from the new page's band (or, going back, from the tile). A click on another
 * page while the press runs waits for it to finish (the last one wins); a second click on the same page is ignored
 */
function press(to: string, colour: string, morph: { from: HTMLElement; to: string }, change: () => Promise<void>): Promise<(() => void) | null> {
  const sheet = halftone(colour);
  const run: NonNullable<typeof pressing> = { to, next: null };
  pressing = run;
  return sheet
    .cover(centre(morph.from))
    .then(change)
    .then(() => new Promise<void>(resolve => requestAnimationFrame(() => resolve())))
    .then(() => {
      const target = document.querySelector(morph.to);
      return sheet.uncover(target ? centre(target) : { x: window.innerWidth / 2, y: 0 });
    })
    .catch(() => sheet.remove())
    .then(() => {
      pressing = null;
      return run.next;
    });
}
