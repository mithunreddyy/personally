import assert from 'node:assert/strict';
import { test } from 'node:test';

import { careerMonths } from './career.ts';

const jobs = [
  { company: 'CSI Global (client: HSBC)', period: 'Aug 2026 to present' },
  { company: 'Pentagram InfoTech', period: 'Feb 2024 to Aug 2026' },
  { company: 'Zensar Technologies', period: 'Jan 2022 to Nov 2023' },
];

test('a month per month from the first job to the CV date, the newer job taking a shared month', () => {
  const months = careerMonths(jobs, '2026-12-13');
  assert.equal(months.length, 60);
  assert.deepEqual(months[0], { year: 2022, month: 0, company: 'Zensar Technologies', start: true });
  // Dec 2023 and Jan 2024 sit between jobs
  assert.deepEqual(months.filter(m => !m.company).map(m => `${m.year}-${m.month}`), ['2023-11', '2024-0']);
  // Aug 2026 belongs to the job that started then
  assert.deepEqual(months.find(m => m.year === 2026 && m.month === 7), { year: 2026, month: 7, company: 'CSI Global', start: true });
  assert.deepEqual(months.at(-1), { year: 2026, month: 11, company: 'CSI Global', start: false });
  assert.equal(months.filter(m => m.start).length, 3);
});

test('an unreadable period fails loudly instead of drawing a wrong career', () => {
  assert.throws(() => careerMonths([{ company: 'X', period: 'Sometime to present' }], '2026-12-13'), /Unreadable month/);
});
