// Saves a year of public GitHub contributions, and the last 90 days of pushes, to content/activity.json, the
// snapshot /activity is built from. Runs before each build. Without a network, or if GitHub's page changes
// shape, the last snapshot is kept and the build goes on
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { calendarUrl, eventsUrl, looksComplete, parseCalendar, parseRuns } from '../src/lib/activity.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'content', 'activity.json');
const profile = readFileSync(join(root, 'content', 'profile.md'), 'utf8');
const user = profile.match(/^github:\s*"?([^"\n]+)"?\s*$/m)?.[1]?.trim();
const headers = { 'user-agent': 'mithun.fyi build' };

/** The pushes are a side dish: if the events API refuses, the last snapshot's runs stay */
async function runs() {
  try {
    const res = await fetch(eventsUrl(user), {
      headers: { ...headers, accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error(`events answered ${res.status}`);
    return parseRuns(await res.json());
  } catch (error) {
    console.warn(`activity: kept the last pushes (${error.message})`);
    return existsSync(out) ? (JSON.parse(readFileSync(out, 'utf8')).runs ?? []) : [];
  }
}

try {
  if (!user) throw new Error('no github name in content/profile.md');
  const res = await fetch(calendarUrl(user), { headers, signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  const days = parseCalendar(await res.text());
  if (!looksComplete(days)) throw new Error(`only ${days.length} days parsed`);
  const pushes = await runs();
  writeFileSync(out, `${JSON.stringify({ user, checkedAt: new Date().toISOString(), days, runs: pushes })}\n`);
  console.log(`activity: ${days.length} days and ${pushes.length} runs saved`);
} catch (error) {
  console.warn(`activity: kept the last snapshot (${error.message})`);
}
