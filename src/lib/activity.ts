// A year of public GitHub contributions, read from GitHub's own contribution calendar. Shared by the build
// snapshot (scripts/activity.mjs), the worker (/api/activity) and the page, so all three parse the same way.
// Plain TypeScript with no imports, so Node can run it directly

export interface ActivityDay {
  /** YYYY-MM-DD */
  date: string;
  count: number;
}

/** Every push to one repo on one day, folded into a single run */
export interface ActivityRun {
  /** YYYY-MM-DD, UTC */
  date: string;
  /** The repo's name without the owner */
  repo: string;
  pushes: number;
  /** The branch of the day's latest push */
  branch: string;
}

export interface Activity {
  user: string;
  /** When GitHub was last read, ISO 8601 */
  checkedAt: string;
  days: ActivityDay[];
  /** Newest first. Older snapshots have none */
  runs?: ActivityRun[];
}

export const calendarUrl = (user: string) => `https://github.com/users/${encodeURIComponent(user)}/contributions`;

/** GitHub's public events, the last 90 days at most; 100 is the most one page holds */
export const eventsUrl = (user: string) =>
  `https://api.github.com/users/${encodeURIComponent(user)}/events/public?per_page=100`;

/** Push events, newest first as GitHub sends them, folded to one run per repo per day */
export function parseRuns(events: unknown): ActivityRun[] {
  if (!Array.isArray(events)) return [];
  const runs: ActivityRun[] = [];
  const seen = new Map<string, ActivityRun>();
  for (const event of events as { type?: unknown; created_at?: unknown; repo?: { name?: unknown }; payload?: { ref?: unknown } }[]) {
    if (event?.type !== 'PushEvent' || typeof event.created_at !== 'string' || typeof event.repo?.name !== 'string') continue;
    const date = event.created_at.slice(0, 10);
    const repo = event.repo.name.split('/').pop() ?? event.repo.name;
    const key = `${date}/${repo}`;
    const run = seen.get(key);
    if (run) {
      run.pushes += 1;
      continue;
    }
    const ref = typeof event.payload?.ref === 'string' ? event.payload.ref : '';
    const next = { date, repo, pushes: 1, branch: ref.replace(/^refs\/heads\//, '') || 'a branch' };
    seen.set(key, next);
    runs.push(next);
  }
  // GitHub's order is close to newest first but not exact; sort is stable, so same-day runs keep theirs
  return runs.sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * Each calendar cell carries its date and an id; a tooltip pointing at that id says the count, e.g.
 * "24 contributions on November 1st." or "No contributions on November 30th."
 */
export function parseCalendar(html: string): ActivityDay[] {
  const dates = new Map<string, string>();
  for (const cell of html.matchAll(/<td\b[^>]*>/g)) {
    const date = cell[0].match(/data-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
    const id = cell[0].match(/\bid="([^"]+)"/)?.[1];
    if (date && id) dates.set(id, date);
  }
  const days: ActivityDay[] = [];
  for (const tip of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const date = dates.get(tip[1]);
    if (!date) continue;
    const count = tip[2].match(/^\s*([\d,]+)\s+contributions?\b/)?.[1];
    days.push({ date, count: count ? Number(count.replace(/,/g, '')) : 0 });
  }
  return days.sort((a, b) => a.date.localeCompare(b.date));
}

export interface ActivitySummary {
  total: number;
  activeDays: number;
  busiest: ActivityDay | null;
  longestStreak: number;
}

export function summarize(days: ActivityDay[]): ActivitySummary {
  let total = 0;
  let activeDays = 0;
  let busiest: ActivityDay | null = null;
  let longestStreak = 0;
  let run = 0;
  for (const day of days) {
    total += day.count;
    if (day.count > 0) {
      activeDays += 1;
      run += 1;
      longestStreak = Math.max(longestStreak, run);
      if (!busiest || day.count > busiest.count) busiest = day;
    } else {
      run = 0;
    }
  }
  return { total, activeDays, busiest, longestStreak };
}

/** A calendar that parsed to almost nothing means GitHub changed its page, not that the year was empty */
export const looksComplete = (days: ActivityDay[]) => days.length >= 300;
