// A year of public GitHub contributions, read from GitHub's own contribution calendar. Shared by the build
// snapshot (scripts/activity.mjs), the worker (/api/activity) and the page, so all three parse the same way.
// Plain TypeScript with no imports, so Node can run it directly

export interface ActivityDay {
  /** YYYY-MM-DD */
  date: string;
  count: number;
}

export interface Activity {
  user: string;
  /** When GitHub was last read, ISO 8601 */
  checkedAt: string;
  days: ActivityDay[];
}

export const calendarUrl = (user: string) => `https://github.com/users/${encodeURIComponent(user)}/contributions`;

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
