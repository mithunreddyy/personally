import { ReactNode, useRef, useSyncExternalStore } from 'react';
import { useGSAP } from '@gsap/react';

import { TileTone } from '../../types';
import { TransitionLink } from '../../shared/List';
import { ThemeToggle } from '../../shared/ThemeToggle';
import { printLines, setType } from '../../shared/print';

/**
 * The top of every page: a band in its app's colour, the same colour as the tile that opens it, with the
 * app's name set huge and a Start button home. A tile grows into this band as the page opens, and the
 * band shrinks back into its tile on Start (lib/viewTransition.ts). `tile` is that tile's id on the home page,
 * and `back` where Start leads when the tile sits lower down the page (a post returns to Writing).
 * When `heading` is left out, the app's name is the page's h1; otherwise the name is decoration over it
 */
const noop = () => () => {};

export function Band({
  tone,
  app,
  tile,
  heading,
  back = { to: '/', label: 'Start' },
  mark,
  plate,
  quiet,
  compact,
  compose,
  children,
}: {
  tone: TileTone;
  app: string;
  tile?: string;
  heading?: ReactNode;
  back?: { to: string; label: string };
  /** A project's logo, set at the band's right (under the words on phones) */
  mark?: ReactNode;
  /** Set in place of the app's name over a heading (the 404's misprint) */
  plate?: ReactNode;
  /** Leaves the app's name off, so the heading alone leads (a post) */
  quiet?: boolean;
  /** A shorter band for pages that are a list of things, so the list starts on the first screen */
  compact?: boolean;
  /** Set the title as type when the page is opened from another one (case studies and posts) */
  compose?: boolean;
  children?: ReactNode;
}) {
  const band = useRef<HTMLElement>(null);
  // False while hydrating a prerendered page, so only a band opened from another page prints its lines
  const opened = useRef(useSyncExternalStore(noop, () => true, () => false));
  useGSAP(() => {
    if (!opened.current) return;
    const meta = band.current!.querySelectorAll('.band-meta > *');
    const title = compose ? band.current!.querySelector<HTMLElement>('.vt-title') : null;
    if (title) setType(title, meta);
    else printLines(meta);
  }, { scope: band });

  return (
    <header ref={band} className={`band tone-${tone}${compact ? ' band-compact' : ''}`} data-tile={tile}>
      {/* The way back and the appearance share the band's top row: the band is the page's only chrome */}
      <div className="band-top">
        <TransitionLink to={back.to} className="band-start">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
          {back.label}
        </TransitionLink>
        <ThemeToggle />
      </div>
      {heading ? (
        <>
          {!quiet &&
            (plate ?? (
              <p className="band-app" aria-hidden="true">
                {app}
              </p>
            ))}
          <h1 className="band-title">{heading}</h1>
        </>
      ) : (
        <h1 className="band-app">
          <span className="vt-title">{app}</span>
        </h1>
      )}
      {mark}
      {children && <div className="band-meta">{children}</div>}
    </header>
  );
}
