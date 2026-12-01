import { Contrast } from 'lucide-react';
import { lazy, ReactNode, Suspense, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

import { PERSONAL_INFO } from '../constants';
import { Notice, announce } from './Notice';
import { TextLink } from './List';
import { toggleTheme, useTheme } from '../hooks/useTheme';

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

function ThemeToggle() {
  const { theme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={theme === 'dark'}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      className="theme-toggle fixed z-50 flex items-center justify-center w-11 h-11 text-muted opacity-70 hover:opacity-100 hover:text-ink transition print:hidden"
    >
      <Contrast size={16} strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}

/** Every page but home ends with the way back and the ways to reach me, in plain text. Home has its own
    Connect section, so it doesn't repeat them */
function PageFooter() {
  const { email, github, linkedin } = PERSONAL_INFO;
  return (
    <footer className="mt-10 flex flex-wrap gap-x-5 print:hidden [&_a]:inline-block [&_a]:py-[10.5px]">
      <TextLink to="/">Index</TextLink>
      <TextLink to={`mailto:${email}`}>{email}</TextLink>
      <TextLink to={`https://github.com/${github}`}>GitHub</TextLink>
      <TextLink to={`https://linkedin.com/in/${linkedin}`}>LinkedIn</TextLink>
    </footer>
  );
}

/** Frame shared by every route: theme switch, command menu, notice line, one reading column */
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

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <a href="#content" className="skip-link print:hidden">Skip to content</a>
      <ThemeToggle />
      <PaletteLoader />
      <Notice />
      {/* .page-column sets the margins on every side from the screen's size (src/index.css). data-path is
          the route actually on screen, which a page change waits for (lib/viewTransition.ts) */}
      <main id="content" tabIndex={-1} data-path={pathname} className="page-column outline-none relative min-w-0 text-[15px] leading-[23px] print:p-0 print:max-w-none print:w-full">
        {children}
        {pathname !== '/' && <PageFooter />}
      </main>
    </>
  );
}
