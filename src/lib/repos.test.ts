import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseRepos } from './repos.ts';

const row = (name: string, date: string) => `<li class="col-12" itemprop="owns">
  <h3><a href="/someone/${name}" itemprop="name codeRepository" >
    ${name}</a></h3>${date}</li>`;

test('each repo gets its own push time, and one without a date is left out', () => {
  const html = `<li><a href="/someone">Overview</a></li>
    ${row('Nook', 'Updated <relative-time datetime="2026-12-20T13:07:17Z" class="no-wrap">Dec 20, 2026</relative-time>')}
    ${row('empty', '')}
    ${row('sieve', 'Updated <relative-time datetime="2026-12-15T17:19:39Z" class="no-wrap">Dec 15, 2026</relative-time>')}`;
  assert.deepEqual(parseRepos(html), { nook: '2026-12-20T13:07:17Z', sieve: '2026-12-15T17:19:39Z' });
});

test('a page in another shape gives nothing, so the worker tries the API', () => {
  assert.deepEqual(parseRepos('<html><body>Sign in to continue</body></html>'), {});
});
