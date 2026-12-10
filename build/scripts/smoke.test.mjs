// Checks the prerendered site in dist/ (run after `npm run build`): every sitemap route has its own HTML file with a title, one h1, a canonical URL and a Markdown copy.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = join(import.meta.dirname, '..', '..', 'dist');
const read = file => readFileSync(join(dist, file), 'utf8');
const SITE = 'https://mithun.fyi';

const routes = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].slice(SITE.length) || '/');

test('sitemap lists routes', () => assert.ok(routes.length >= 5));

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

test('cv summary: job details folded, first job open, every bullet in the HTML', () => {
  const html = read('cv.html');
  const decode = s => s.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"');
  const page = decode(html);
  const dir = join(import.meta.dirname, '..', '..', 'content', 'experience');
  for (const file of readdirSync(dir).filter(f => f.endsWith('.md'))) {
    for (const bullet of readFileSync(join(dir, file), 'utf8').matchAll(/^- (.+)$/gm)) {
      assert.ok(page.includes(bullet[1].trim()), `${file}: ${bullet[1].slice(0, 40)}`);
    }
  }
  assert.match(html, /<details[^>]*\bopen/, 'first job open');
  assert.ok(!html.includes('class="runs'), 'run grid removed');
});
