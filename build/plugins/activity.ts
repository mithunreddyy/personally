import type { Plugin } from 'vite';

import { calendarUrl, looksComplete, parseCalendar } from '../../src/lib/activity';

/** Dev only: answers /api/activity the way the worker does (worker/index.ts), straight from GitHub, so the
    Activity page and tile work under `npm run dev`. Cached in memory for five minutes. Production uses the worker */
export function activityDev(user: string): Plugin {
  let cached: { at: number; body: string } | null = null;
  return {
    name: 'activity-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url?.split('?')[0] !== '/api/activity') return next();
        res.setHeader('Content-Type', 'application/json');
        try {
          if (!cached || Date.now() - cached.at > 5 * 60_000) {
            const upstream = await fetch(calendarUrl(user), { signal: AbortSignal.timeout(15_000) });
            if (!upstream.ok) throw new Error(String(upstream.status));
            const days = parseCalendar(await upstream.text());
            if (!looksComplete(days)) throw new Error('shape');
            cached = { at: Date.now(), body: JSON.stringify({ user, checkedAt: new Date().toISOString(), days }) };
          }
          res.end(cached.body);
        } catch {
          res.statusCode = 503;
          res.end(JSON.stringify({ error: 'activity unavailable' }));
        }
      });
    },
  };
}
