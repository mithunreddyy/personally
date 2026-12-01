import { Component, ComponentType, ReactNode, Suspense, lazy, useState } from 'react';

import { Section } from '../List';

const NAME = 'Free kick';
const RELOAD_FLAG = 'games-reloaded-freekick';

/**
 * The game's code, fetched with one quiet retry. If it still fails, the file has most likely gone: a tab
 * left open across a deploy asks for the old build's file, or the dev server re-bundled. One fresh page
 * load fixes that, so the page reloads itself once per session, so a real outage can't loop
 */
function loadGame(): Promise<{ default: ComponentType }> {
  const load = () => import('./FreeKick');
  return load()
    .catch(() => new Promise(resolve => window.setTimeout(resolve, 600)).then(load))
    .then(module => {
      try {
        window.sessionStorage.removeItem(RELOAD_FLAG);
      } catch {
        // Storage blocked: nothing to clear
      }
      return module;
    })
    .catch(error => {
      try {
        if (!window.sessionStorage.getItem(RELOAD_FLAG)) {
          window.sessionStorage.setItem(RELOAD_FLAG, '1');
          window.location.reload();
          return new Promise<never>(() => {});
        }
      } catch {
        // Storage blocked: show the failure rather than risk reloading in a loop
      }
      throw error;
    });
}

// lazy() remembers a failed load for good, so "Try again" builds a fresh one
const freshView = () => lazy(loadGame);

/** The game failing to load or draw leaves the rest of the page working */
class GameBoundary extends Component<{ onRetry: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.error(`[games] ${NAME} failed`, error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <p className="text-muted" role="status">
        {NAME} didn’t load.{' '}
        <button type="button" className="link-line" onClick={this.props.onRetry}>
          Try again
        </button>
      </p>
    );
  }
}

/** Free kick, the one-button game in the walker's lines */
export function Games({ delay = 0 }: { delay?: number }) {
  const [attempt, setAttempt] = useState({ n: 0, View: freshView() });

  return (
    <Section id="games" title="games" delay={delay}>
      <Suspense
        fallback={
          <div className="game flex flex-col gap-2">
            <span className="text-muted">&nbsp;</span>
            <div className="game-stage grid place-items-center text-muted" role="status">
              Loading {NAME}
            </div>
          </div>
        }
      >
        <GameBoundary key={attempt.n} onRetry={() => setAttempt(a => ({ n: a.n + 1, View: freshView() }))}>
          <attempt.View />
        </GameBoundary>
      </Suspense>
    </Section>
  );
}
