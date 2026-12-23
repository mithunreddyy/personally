// Every month of a working life, from the CV's experience periods ("Feb 2024 to Aug 2026", "Aug 2026 to
// present"). Plain TypeScript with no imports, so Node can test it directly (career.test.ts)

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

export interface CareerMonth {
  year: number;
  /** 0 for January */
  month: number;
  /** Who I worked for that month, or null for a month between jobs */
  company: string | null;
  /** The first month at that company */
  start: boolean;
}

/** "Aug 2026" as a month count; "present" as `now` */
function when(text: string, now: number) {
  const [name, year] = text.trim().toLowerCase().split(/\s+/);
  if (name === 'present') return now;
  const month = MONTHS.indexOf(name.slice(0, 3));
  if (month < 0 || !Number(year)) throw new Error(`Unreadable month: "${text}"`);
  return Number(year) * 12 + month;
}

/** "CSI Global (client: HSBC)" reads as "CSI Global" */
const short = (company: string) => company.replace(/\s*\(.*\)\s*$/, '');

/** Months from the first job's start to `updated` (YYYY-MM-DD). Where two jobs share a month, the newer one has it */
export function careerMonths(jobs: { company: string; period: string }[], updated: string): CareerMonth[] {
  const now = Number(updated.slice(0, 4)) * 12 + Number(updated.slice(5, 7)) - 1;
  const spans = jobs
    .map(job => {
      const [from, to = 'present'] = job.period.split(/\s+to\s+/i);
      return { company: short(job.company), from: when(from, now), to: Math.min(when(to, now), now) };
    })
    .sort((a, b) => a.from - b.from);
  if (!spans.length) return [];
  const months: CareerMonth[] = [];
  for (let m = spans[0].from; m <= now; m++) {
    const job = spans.filter(s => s.from <= m && m <= s.to).at(-1);
    months.push({ year: Math.floor(m / 12), month: m % 12, company: job?.company ?? null, start: job?.from === m });
  }
  return months;
}

/** Whole years between two dates written YYYY-MM or longer */
export function yearsSince(since: string, on: string) {
  const [year, month] = since.split('-').map(Number);
  const [endYear, endMonth] = on.split('-').map(Number);
  return endYear - year - Number(endMonth < month);
}
