import { useCallback, useEffect, useState } from 'react';

import { Activity, looksComplete } from '../../lib/activity';

/** The owner's year on GitHub, read live from the worker's /api/activity (worker/index.ts, edge-cached for six
    hours). Nothing is saved at build time. `state` is 'loading' until the first answer, then 'ready' or, when
    there is no worker (local dev without wrangler, the Pages backup) or GitHub refused, 'unavailable' */
export async function fetchActivity(signal?: AbortSignal): Promise<Activity | null> {
  const res = await fetch(`${import.meta.env.BASE_URL}api/activity`, { signal, cache: 'no-store' });
  const next = res.ok ? ((await res.json()) as Activity) : null;
  return next && Array.isArray(next.days) && looksComplete(next.days) ? next : null;
}

export function useActivity() {
  const [data, setData] = useState<Activity | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'unavailable'>('loading');

  useEffect(() => {
    const controller = new AbortController();
    fetchActivity(controller.signal)
      .then(next => {
        if (next) setData(next);
        setState(next ? 'ready' : 'unavailable');
      })
      .catch(() => !controller.signal.aborted && setState('unavailable'));
    return () => controller.abort();
  }, []);

  const refresh = useCallback(async () => {
    const next = await fetchActivity().catch(() => null);
    if (next) {
      setData(next);
      setState('ready');
    }
    return next !== null;
  }, []);

  return { data, state, refresh };
}
