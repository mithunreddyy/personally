import { KeyboardEvent, PointerEvent, useEffect, useMemo, useRef, useState } from 'react';

import { PERSONAL_INFO } from '../constants';
import { Activity, ActivityDay, ActivityRun, looksComplete, summarize } from '../lib/activity';
import { Band } from './Band';
import { appear, TextLink } from './List';
import { announce } from './Notice';
import { SEO } from './SEO';

// The build's snapshot (scripts/activity.mjs); the worker's fresher copy replaces it after mount
const SNAPSHOT = Object.values(import.meta.glob('/content/activity.json', { eager: true, import: 'default' }))[0] as
  | Activity
  | undefined;
const EMPTY: Activity = { user: PERSONAL_INFO.github, checkedAt: '', days: [] };

// A square a day, 10 units with a 2 unit gap; each SVG scales to its band, so these are proportions
const CELL = 10;
const PITCH = CELL + 2;
const RUNS_PAGE = 5;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Dates are calendar days with no time zone, so they are read and written in UTC to stay on the same day
const utc = (date: string) => new Date(`${date}T00:00:00Z`);
const dayWords = (date: string) =>
  utc(date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const shortDay = (date: string) => utc(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const countWords = (count: number) => (count === 0 ? 'no contributions' : `${count} ${count === 1 ? 'contribution' : 'contributions'}`);
const runWords = (run: ActivityRun) => `${run.pushes === 1 ? 'pushed' : `${run.pushes} pushes`} to ${run.branch}`;

/** The year is one band on a wide screen, and is cut into two or three as the monitor narrows, so the squares
    stay readable without scrolling sideways */
const bandsFor = (width: number) => (width >= 880 ? 1 : width >= 480 ? 2 : 3);

/** Four steps of ink; an empty day is only an outline */
const level = (count: number) => (count === 0 ? 0 : count < 4 ? 1 : count < 10 ? 2 : count < 20 ? 3 : 4);

async function load(signal?: AbortSignal): Promise<Activity | null> {
  const res = await fetch(`${import.meta.env.BASE_URL}api/activity`, { signal, cache: 'no-store' });
  const next = res.ok ? ((await res.json()) as Activity) : null;
  return next && Array.isArray(next.days) && looksComplete(next.days) ? next : null;
}

/** /activity: a year of public GitHub contributions as a run grid, a square a day, with the recent pushes under it */
export function ActivityView() {
  const [data, setData] = useState<Activity>(SNAPSHOT ?? EMPTY);
  const [fresh, setFresh] = useState(false);
  const [checking, setChecking] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  const accept = (next: Activity) => {
    // The worker leaves runs out when the events API refused; the snapshot's stay
    setData(prev => ({ ...next, runs: next.runs ?? prev.runs }));
    setFresh(true);
  };

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal)
      .then(next => next && accept(next))
      // No worker (local dev, the Pages backup) or GitHub refused: the snapshot stays, and the note says when it is from
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const checkAgain = async () => {
    setChecking(true);
    const next = await load().catch(() => null);
    setChecking(false);
    if (next) {
      accept(next);
      announce('Activity checked just now');
    } else {
      announce("GitHub couldn't be reached. Showing the saved copy");
    }
  };

  const days = data.days;
  const summary = summarize(days);
  const runs = data.runs ?? [];

  return (
    <>
      <SEO
        title="Activity"
        description={`A year of ${PERSONAL_INFO.name}'s public GitHub contributions as a run grid, a square a day, and the latest pushes.`}
        path="/activity"
      />

      <Band tone="pane" app="activity" tile="activity">
        <p className="band-summary">A year of public work, laid out like a scheduler's run history.</p>
      </Band>

      {days.length === 0 ? (
        <p className="text-muted">
          The contribution calendar couldn't be read. It's on GitHub at{' '}
          <TextLink to={`https://github.com/${data.user}`}>{data.user}</TextLink>.
        </p>
      ) : (
        <div className="appear flex flex-col gap-3" style={appear(60)}>
          <section aria-labelledby="activity-grid" className="panel tone-paper run-monitor">
            <header className="panel-head">
              <h2 id="activity-grid" className="panel-title">
                Contributions
              </h2>
              <p className="panel-k">{summary.total.toLocaleString('en-US')} in the past year, one square a day</p>
            </header>
            <RunGrid days={days} busiest={summary.busiest} selected={selected} onSelect={setSelected} />
            {/* The year in three figures, each a small tile inside the monitor */}
            <dl className="stat-tiles">
              <div className="tone-navy">
                <dt>active days of {days.length}</dt>
                <dd>{summary.activeDays}</dd>
              </div>
              {summary.busiest && (
                <div className="tone-mint">
                  <dt>on the busiest day, {shortDay(summary.busiest.date)}</dt>
                  <dd>{summary.busiest.count}</dd>
                </div>
              )}
              <div className="tone-salmon">
                <dt>{summary.longestStreak === 1 ? 'day, the longest run' : 'days in a row, the longest run'}</dt>
                <dd>{summary.longestStreak}</dd>
              </div>
            </dl>
          </section>

          {runs.length > 0 && <RecentRuns runs={runs} user={data.user} selected={selected} onSelect={setSelected} />}

          <p className="text-[13px] leading-[20px] text-muted mt-3">
            GitHub's own count for <TextLink to={`https://github.com/${data.user}`}>{data.user}</TextLink>, public work
            only. Runs are the public pushes of the last 90 days.{' '}
            {data.checkedAt && (
              <>
                {fresh ? 'Checked' : 'Saved'} <time dateTime={data.checkedAt}>{dayWords(data.checkedAt.slice(0, 10))}</time>.{' '}
              </>
            )}
            <button type="button" className="run-check hit-44" onClick={checkAgain} disabled={checking}>
              {checking ? 'Checking' : 'Check again'}
            </button>
          </p>
        </div>
      )}
    </>
  );
}

interface GridProps {
  days: ActivityDay[];
  busiest: ActivityDay | null;
  selected: string | null;
  onSelect: (date: string) => void;
}

/**
 * Weeks run left to right and days top to bottom, Sunday first, as GitHub draws them; the year is cut into
 * bands read one under the other, so nothing scrolls sideways. Point at a square, tap it, or focus the monitor
 * and use the arrow keys: left and right step a week, up and down a day. A range input behind the bands gives
 * keyboards and screen readers the same day the readout names
 */
function RunGrid({ days, busiest, selected, onSelect }: GridProps) {
  const frame = useRef<HTMLDivElement>(null);
  // The server draws one band; the browser counts again once it knows the width
  const [bands, setBands] = useState(1);
  // A mouse picks as it moves; a finger picks on a tap, so a swipe still scrolls the page
  const press = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = frame.current;
    if (!el || !('ResizeObserver' in window)) return;
    const observer = new ResizeObserver(([entry]) => setBands(bandsFor(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // GitHub starts on a Sunday, but count from the first day's weekday in case a copy starts mid-week
  const offset = utc(days[0].date).getUTCDay();
  const weeks = Math.ceil((days.length + offset) / 7);
  const per = Math.ceil(weeks / bands);
  const width = per * PITCH - 2;
  const height = 7 * PITCH - 2;

  const byDate = useMemo(() => new Map(days.map((day, i) => [day.date, i])), [days]);
  const index = byDate.get(selected ?? busiest?.date ?? '') ?? days.length - 1;
  const day = days[index];
  const at = (i: number) => ({ col: Math.floor((i + offset) / 7), row: (i + offset) % 7 });
  const here = at(index);

  const go = (i: number) => onSelect(days[Math.min(Math.max(i, 0), days.length - 1)].date);

  const pick = (event: PointerEvent<SVGSVGElement>, first: number) => {
    const box = event.currentTarget.getBoundingClientRect();
    const col = first + Math.floor(((event.clientX - box.left) / box.width) * per);
    const row = Math.floor(((event.clientY - box.top) / box.height) * 7);
    const i = col * 7 + Math.min(Math.max(row, 0), 6) - offset;
    if (i >= 0 && i < days.length) go(i);
  };

  const step = (event: KeyboardEvent<HTMLInputElement>) => {
    const moves: Record<string, number> = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 };
    if (event.key in moves) go(index + moves[event.key]);
    else if (event.key === 'Home') go(0);
    else if (event.key === 'End') go(days.length - 1);
    else return;
    event.preventDefault();
  };

  const monthName = (date: string) => MONTHS[Number(date.slice(5, 7)) - 1];
  const starts = days.flatMap((d, i) => (d.date.slice(8) === '01' ? [{ col: at(i).col, label: monthName(d.date) }] : []));

  return (
    <div className="flex flex-col gap-4">
      <div className="run-top">
        <p className="run-readout">
          <span className="run-count">{day.count}</span> {day.count === 1 ? 'contribution' : 'contributions'} on {dayWords(day.date)}
        </p>
        <p className="run-legend" aria-hidden="true">
          Less
          {[0, 1, 2, 3, 4].map(l => (
            <svg key={l} viewBox="-1 -1 12 12" width={14} height={14}>
              {l === 0 ? <rect className="run-empty" x={0.5} y={0.5} width={9} height={9} rx={2} /> : <rect className={`run-l${l}`} width={10} height={10} rx={2} />}
            </svg>
          ))}
          More
        </p>
      </div>

      <div ref={frame} className="run-bands">
        <label className="sr-only" htmlFor="activity-day">
          Day
        </label>
        <input
          id="activity-day"
          className="run-range"
          type="range"
          min={0}
          max={days.length - 1}
          step={1}
          value={index}
          aria-valuetext={`${dayWords(day.date)}: ${countWords(day.count)}`}
          onKeyDown={step}
          onChange={event => go(Number(event.target.value))}
        />
        {Array.from({ length: bands }, (_, b) => {
          const first = b * per;
          const inBand = (col: number) => col >= first && col < first + per;
          // Every band names the month it opens in, unless one begins within its first two weeks
          const months = starts.filter(m => inBand(m.col) && m.col < first + per - 1);
          const lead = days[Math.max(first * 7 - offset, 0)];
          const labels = months.some(m => m.col - first < 3) || !lead ? months : [{ col: first, label: monthName(lead.date) }, ...months];
          return (
            <div key={b} className="run-band" aria-hidden="true">
              <div className="run-months">
                {labels.map(month => (
                  <span key={month.col} style={{ left: `${(((month.col - first) * PITCH) / width) * 100}%` }}>
                    {month.label}
                  </span>
                ))}
              </div>
              <div className="run-days">
                <span />
                <span>Mon</span>
                <span />
                <span>Wed</span>
                <span />
                <span>Fri</span>
                <span />
              </div>
              <svg
                viewBox={`-1 -1 ${width + 2} ${height + 2}`}
                className="run-svg"
                onPointerMove={event => {
                  if (event.pointerType === 'mouse') pick(event, first);
                }}
                onPointerDown={event => {
                  if (event.pointerType === 'mouse') pick(event, first);
                  else press.current = { x: event.clientX, y: event.clientY };
                }}
                onPointerUp={event => {
                  const start = press.current;
                  press.current = null;
                  if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 8) pick(event, first);
                }}
                onPointerCancel={() => (press.current = null)}
              >
                {days.map((d, i) => {
                  const { col, row } = at(i);
                  if (!inBand(col)) return null;
                  const l = level(d.count);
                  const x = (col - first) * PITCH;
                  return l === 0 ? (
                    <rect key={d.date} className="run-empty" x={x + 0.5} y={row * PITCH + 0.5} width={CELL - 1} height={CELL - 1} rx={2} />
                  ) : (
                    <rect key={d.date} className={`run-l${l}`} x={x} y={row * PITCH} width={CELL} height={CELL} rx={2} />
                  );
                })}
                {inBand(here.col) && <rect className="run-pick" x={(here.col - first) * PITCH - 1.5} y={here.row * PITCH - 1.5} width={CELL + 3} height={CELL + 3} rx={3} />}
              </svg>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface RunsProps {
  runs: ActivityRun[];
  user: string;
  selected: string | null;
  onSelect: (date: string) => void;
}

/** The latest pushes, a row per repo per day. Pointing at a row picks its day in the grid above */
function RecentRuns({ runs, user, selected, onSelect }: RunsProps) {
  const [shown, setShown] = useState(RUNS_PAGE);
  const left = runs.length - shown;

  return (
    <section aria-labelledby="activity-runs" className="panel run-panel tone-ink">
      <header className="panel-head">
        <h2 id="activity-runs" className="panel-title">
          Recent runs
        </h2>
        <p className="panel-k">Public pushes, newest first</p>
      </header>
      <ul className="run-log">
        {runs.slice(0, shown).map(run => (
          <li key={`${run.date}/${run.repo}`} data-on={run.date === selected || undefined}>
            <time dateTime={run.date}>{shortDay(run.date)}</time>
            <a
              href={`https://github.com/${user}/${run.repo}`}
              target="_blank"
              rel="noreferrer"
              className="link-line hit-44 text-ink"
              onPointerEnter={() => onSelect(run.date)}
              onFocus={() => onSelect(run.date)}
            >
              {run.repo}
            </a>
            <span>{runWords(run)}</span>
          </li>
        ))}
      </ul>
      {left > 0 && (
        <button type="button" className="run-more hit-44" onClick={() => setShown(n => n + RUNS_PAGE)}>
          Show {Math.min(left, RUNS_PAGE)} more
        </button>
      )}
    </section>
  );
}
