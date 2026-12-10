import { lazy, ReactNode, Suspense, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

import { announce, Notice } from '../shared/Notice';
import { SiteFooter } from './SiteFooter';

// The command menu (and the Motion library it animates with) loads on first use, not with every page
const CommandPalette = lazy(() => import('./CommandPalette').then(module => ({ default: module.CommandPalette })));

/** Waits for the first ⌘K, then loads the menu already open; from then on the menu handles ⌘K itself */
function PaletteLoader() {
  // undefined: not asked for yet; otherwise the element to hand focus back to on close
  const [opener, setOpener] = useState<HTMLElement | null | undefined>(undefined);

  useEffect(() => {
    if (opener !== undefined) return;
    const load = () => setOpener(document.activeElement instanceof HTMLElement ? document.activeElement : null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        load();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('open-command-palette', load);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('open-command-palette', load);
    };
  }, [opener]);

  if (opener === undefined) return null;
  return (
    <Suspense fallback={null}>
      <CommandPalette defaultOpen returnFocus={opener} />
    </Suspense>
  );
}

/** Frame shared by every route: command menu, notice line, one reading column, and the footer. There is
    no header: each page's band carries the way back and the appearance (Band.tsx) */
export function Shell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();

  // Losing or regaining the connection is said once: every page is saved for offline reading, so only the
  // films stop
  useEffect(() => {
    const offline = () => announce("You're offline. Everything here still works, except the films");
    const online = () => announce('Back online');
    window.addEventListener('offline', offline);
    window.addEventListener('online', online);
    return () => {
      window.removeEventListener('offline', offline);
      window.removeEventListener('online', online);
    };
  }, []);

  const { hash } = useLocation();
  // A new page starts at its top, or at the section its address names (/cv#skills)
  useEffect(() => {
    const section = hash ? document.getElementById(hash.slice(1)) : null;
    if (section) section.scrollIntoView();
    else window.scrollTo(0, 0);
    // Only a change of page lands; a hash change on the same page is the page's own scroll
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <>
      <a href="#content" className="skip-link print:hidden">Skip to content</a>
      <PaletteLoader />
      <Notice />
      {/* .page-column sets the margins on every side from the screen's size (src/index.css). data-path is the
          route actually on screen, which a page change waits for (lib/viewTransition.ts) */}
      <div className="page-column min-w-0 text-[16px] leading-[26px] print:p-0 print:max-w-none print:w-full">
        <main id="content" tabIndex={-1} data-path={pathname} className="outline-none relative min-w-0">
          {children}
          <SiteFooter pathname={pathname} />
        </main>
      </div>
    </>
  );
}
