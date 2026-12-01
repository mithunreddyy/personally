import { useEffect, useState } from 'react';

// One line of text at the top of the screen confirming something that has no control of its own to show
// it: the M, T, V and D shortcuts, a copied film link, the walker's wave. Anything can call announce()
const listeners = new Set<(message: string) => void>();

export function announce(message: string) {
  listeners.forEach(listener => listener(message));
}

const HOLD_MS = 2200;
// Matches notice-out in index.css
const LEAVE_MS = 200;

export function Notice() {
  // `key` changes on every message, so the same message twice in a row still shows again
  const [state, setState] = useState<{ message: string; key: number; leaving?: boolean } | null>(null);

  useEffect(() => {
    const listener = (message: string) => setState(prev => ({ message, key: (prev?.key ?? 0) + 1 }));
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  useEffect(() => {
    if (!state) return;
    const timer = state.leaving
      ? window.setTimeout(() => setState(null), LEAVE_MS)
      : window.setTimeout(() => setState({ ...state, leaving: true }), HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [state]);

  return (
    // The live region is always in the page, so screen readers hear each message as it lands
    <div role="status" aria-live="polite" className="notice-anchor print:hidden">
      {state && (
        <p key={state.key} className={`notice${state.leaving ? ' notice-leaving' : ''}`}>
          {state.message}
        </p>
      )}
    </div>
  );
}
