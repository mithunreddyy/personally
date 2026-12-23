import { Component, ReactNode, Suspense, lazy, useEffect, useMemo, useState } from 'react';

import { scrollToSection } from '../../lib/utils';

const RELOADED = 'games-reloaded';

/**
 * The game's code, fetched with one quiet retry. If it still fails, the file has most likely gone: a tab
 * left open across a deploy asks for the old build's file, or the dev server re-bundled. One fresh page
 * load fixes that, so the page reloads itself, once per session, so a real outage can't loop
 */
function loadGame() {
  const load = () => import('./KeepyUppy');
  return load()
    .catch(() => new Promise(resolve => window.setTimeout(resolve, 600)).then(load))
    .then(module => {
      try {
        window.sessionStorage.removeItem(RELOADED);
      } catch {
        // Storage blocked: nothing to clear
      }
      return module;
    })
    .catch(error => {
      try {
        if (!window.sessionStorage.getItem(RELOADED)) {
          window.sessionStorage.setItem(RELOADED, '1');
          window.location.reload();
          return new Promise<never>(() => {});
        }
      } catch {
        // Storage blocked: a reload could loop, so show the message instead
      }
      throw error;
    });
}

/** The game failing to load or draw leaves the rest of the page working */
class GameBoundary extends Component<{ onRetry: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.error('[games] Keepy-uppy failed', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <p className="text-muted" role="status">
        Keepy-uppy didn’t load.{' '}
        <button type="button" className="link-line" onClick={this.props.onRetry}>
          Try again
        </button>
      </p>
    );
  }
}

/** A one-button game in the walker's lines, inside the paper tile the Play tile opens onto. The stage draws in
    the tile's ink (draw.ts reads the colours where the canvas sits) */
function GamesPanel({ onClose }: { onClose: () => void }) {
  // lazy() remembers a failed load for good, so "Try again" makes a fresh one
  const [attempt, setAttempt] = useState(0);
  const Game = useMemo(() => lazy(loadGame), [attempt]);

  return (
    <section id="games" aria-labelledby="games-title" className="panel tone-white">
      <header className="panel-head">
        <h2 id="games-title" className="panel-title">
          Play
        </h2>
        <p className="panel-k">
          Keepy-uppy, a one-button game.{' '}
          <button type="button" className="link-line hit-44" onClick={onClose}>
            Close
          </button>
        </p>
      </header>

      <div className="games-stagebox">
        <Suspense
          fallback={
            <div className="game flex flex-col gap-2">
              <span className="text-muted">&nbsp;</span>
              <div className="game-stage grid place-items-center text-muted" role="status">
                Loading Keepy-uppy
              </div>
            </div>
          }
        >
          <GameBoundary key={attempt} onRetry={() => setAttempt(n => n + 1)}>
            <Game />
          </GameBoundary>
        </Suspense>
      </div>
    </section>
  );
}

/** Closed until asked for: the Play tile, the command menu and a #games address all open it (scrollToSection
    announces a section that isn't on the page yet), so the footer sits right under the tiles until then */
export function Games() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = (event: Event) => {
      if ((event as CustomEvent<string>).detail === 'games') setOpen(true);
    };
    if (window.location.hash === '#games') setOpen(true);
    window.addEventListener('show-section', show);
    return () => window.removeEventListener('show-section', show);
  }, []);
  // Once it has mounted, bring it into view
  useEffect(() => {
    if (open) requestAnimationFrame(() => scrollToSection('games'));
  }, [open]);
  const close = () => {
    setOpen(false);
    // The address no longer names an open section, and focus goes back to the tile that opened it
    history.replaceState(history.state, '', window.location.pathname + window.location.search);
    const tile = document.getElementById('tile-play');
    tile?.focus();
    tile?.scrollIntoView({ block: 'center' });
  };
  return open ? <GamesPanel onClose={close} /> : null;
}
