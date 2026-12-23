// Checks the prerendered site in dist/ (run after `npm run build`): every sitemap route has its own HTML file with a title, one h1, a canonical URL and a Markdown copy.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { looksComplete, parseCalendar } from '../../src/lib/activity.ts';
import { distance, faults, palette, PRINT_SETS, RULES } from '../../src/lib/palette.ts';

const dist = join(import.meta.dirname, '..', '..', 'dist');
const read = file => readFileSync(join(dist, file), 'utf8');
const SITE = 'https://mithun.fyi';

test('every print set keeps homepage tiles distinct and text readable in all six shade orders', () => {
  const plays = [...readFileSync(join(import.meta.dirname, '../../src/styles/tokens.css'), 'utf8')
    .matchAll(/--color-tile-white: (#[0-9a-f]+)/gi)].map(match => match[1]);
  assert.equal(plays.length, 2, 'Play has a colour for dark and for light');
  const home = ['cv', 'projects-1', 'projects-2', 'projects-3', 'projects-4', 'writing', 'writing-2',
    'writing-4', 'writing-1', 'stack', 'activity', 'education'];
  for (const set of PRINT_SETS) {
    for (const first of [0, 1, 2]) {
      for (const second of [0, 1]) {
        let turn = 0;
        const order = [first / 3, second / 2, 0];
        const shades = palette(set, () => order[turn++ % 3]);
        assert.deepEqual(faults(shades), []);
        const fills = new Map(plays.map((play, i) => [`play ${i ? 'light' : 'dark'}`, play]));
        for (const name of home) {
          const bg = shades.find(shade => shade.name === name).hex.bg;
          for (const [other, hex] of fills) {
            assert.ok(distance(bg, hex) >= RULES.meet, `${name} and ${other} look alike in ${JSON.stringify(set)}`);
          }
          fills.set(name, bg);
        }
      }
    }
  }
});

test('activity rejects unknown counts and gaps while accepting a year of explicit zeros', () => {
  const calendar = Array.from({ length: 365 }, (_, i) => {
    const date = new Date(Date.UTC(2025, 0, i + 1)).toISOString().slice(0, 10);
    return `<td data-date="${date}" id="day-${i}"></td><tool-tip for="day-${i}">No contributions on ${date}.</tool-tip>`;
  }).join('');
  const days = parseCalendar(calendar);
  assert.equal(looksComplete(days), true);
  assert.equal(days[0].count, 0);
  assert.equal(looksComplete(parseCalendar(calendar.replace('No contributions', 'Count: 4'))), false);
  assert.equal(looksComplete([...days.slice(0, 120), days[119], ...days.slice(121)]), false);
  assert.equal(parseCalendar(calendar.replace('No contributions', '1,240 contributions'))[0].count, 1240);
});

const routes = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].slice(SITE.length) || '/');

test('sitemap lists routes', () => assert.ok(routes.length >= 5));

test('home leads with work and renders measured project results in the initial HTML', () => {
  const html = read('index.html').replaceAll('<!-- -->', '');
  assert.match(html, /Mithun Reddy · GCP AI\/Data Engineer/);
  assert.match(html, /id="tile-about"[\s\S]*id="tile-sieve"[\s\S]*id="tile-writing"/);
  assert.match(html, /class="t-result">54% fewer tokens than Claude Code alone/);
  assert.match(html, /class="t-result">13 to 34% smaller JPEGs/);
  assert.equal((html.match(/ id="contact"/g) ?? []).length, 1);
});

for (const route of routes) {
  test(`page ${route}`, () => {
    const html = read(route === '/' ? 'index.html' : `${route.slice(1)}.html`);
    assert.match(html, /<title>[^<]+<\/title>/);
    assert.equal(html.match(/<h1[\s>]/g)?.length, 1, 'exactly one h1');
    assert.ok(html.includes(`rel="canonical" href="${SITE}${route === '/' ? '/' : route}"`), 'canonical URL');
    assert.ok(existsSync(join(dist, route === '/' ? 'index.md' : `${route.slice(1)}.md`)), 'Markdown copy');
  });
}

test('404 page, llms.txt, CV PDF, service worker', () => {
  assert.match(read('404.html'), /<title>/);
  assert.ok(read('llms.txt').length > 0);
  assert.ok(existsSync(join(dist, 'mithun-reddy-cv.pdf')));
  assert.match(read('sw.js'), /precache|cache/i);
});

test('CV opens the current role and keeps the entire timeline in the HTML', () => {
  const html = read('cv.html');
  const decode = s => s.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"');
  const page = decode(html);
  const dir = join(import.meta.dirname, '..', '..', 'content', 'experience');
  for (const file of readdirSync(dir).filter(f => f.endsWith('.md'))) {
    for (const bullet of readFileSync(join(dir, file), 'utf8').matchAll(/^- (.+)$/gm)) {
      assert.ok(page.includes(bullet[1].trim()), `${file}: ${bullet[1].slice(0, 40)}`);
    }
  }
  const jobs = [...html.matchAll(/<details([^>]*)>/g)];
  assert.equal(jobs.length, readdirSync(dir).filter(file => file.endsWith('.md')).length);
  assert.deepEqual(jobs.map(m => /\bopen\b/.test(m[1])), jobs.map((_, i) => i === 0));
  assert.match(page, /GCP AI\/Data Engineer/);
  assert.ok(page.includes('class="job-plate"'));
  assert.equal((page.match(/class="job-plate"/g) ?? []).length, jobs.length);
});

test('CV project links and skills match the Markdown copy', () => {
  const html = read('cv.html');
  const md = read('cv.md');
  const projects = md.split('## Selected projects')[1].split('## Technical skills')[0];
  for (const [, slug] of projects.matchAll(/\/work\/([\w-]+)\.md/g)) {
    assert.ok(html.includes(`href="/work/${slug}"`));
    assert.ok(routes.includes(`/work/${slug}`));
  }
  const skills = md.split('## Technical skills')[1].split('##')[0];
  const groups = [...skills.matchAll(/^- (.*?): (.*)$/gm)];
  assert.equal(groups.length, 6);
  for (const [, label, values] of groups) {
    assert.ok(html.replaceAll('&amp;', '&').includes(`<dt>${label}</dt><dd>${values}</dd>`), label);
  }
  assert.match(projects, /### CutMark/);
  assert.match(projects, /### \[StepBoard\]/);
  for (const [, point] of projects.matchAll(/^- (.*)$/gm)) assert.ok(html.includes(point), point);
});
