import { ReactNode } from 'react';

import { TileTone } from '../../types';
import { TransitionLink } from '../../shared/List';
import { ThemeToggle } from '../../shared/ThemeToggle';

/**
 * The top of every page: a band in its app's colour, the same colour as the tile that opens it, with the
 * app's name set huge and a Start button home. A tile grows into this band as the page opens, and the
 * band shrinks back into its tile on Start (lib/viewTransition.ts). `tile` is that tile's id on the home page,
 * and `back` where Start leads when the tile sits lower down the page (a post returns to Writing).
 * When `heading` is left out, the app's name is the page's h1; otherwise the name is decoration over it
 */
export function Band({
  tone,
  app,
  tile,
  heading,
  back = { to: '/', label: 'Start' },
  mark,
  quiet,
  compact,
  children,
}: {
  tone: TileTone;
  app: string;
  tile?: string;
  heading?: ReactNode;
  back?: { to: string; label: string };
  /** A project's logo, set at the band's right (under the words on phones) */
  mark?: ReactNode;
  /** Leaves the app's name off, so the heading alone leads (a post) */
  quiet?: boolean;
  /** A shorter band for pages that are a list of things, so the list starts on the first screen */
  compact?: boolean;
  children?: ReactNode;
}) {
  return (
    <header className={`band tone-${tone}${compact ? ' band-compact' : ''}`} data-tile={tile}>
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
          {!quiet && (
            <p className="band-app" aria-hidden="true">
              {app}
            </p>
          )}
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
