import assert from 'node:assert/strict';
import { test } from 'node:test';

import { move, nextSize, restore, type Slot } from './arrange.ts';

const defaults: Slot[] = [{ id: 'about', size: 'w8' }, { id: 'sieve', size: 'm2' }, { id: 'contact', size: 'w8' }];
const ids = (slots: Slot[]) => slots.map(slot => slot.id).join();

test('a saved layout survives tiles that came, went or were tampered with', () => {
  for (const junk of [null, 'x', {}, [null, 3, { id: 'gone', size: 'm2' }]]) assert.deepEqual(restore(junk, defaults), defaults);
  assert.deepEqual(
    restore([{ id: 'sieve', size: 's1' }, { id: 'sieve', size: 'w4' }, { id: 'about', size: 'huge' }], defaults),
    [{ id: 'sieve', size: 's1' }, { id: 'about', size: 'w8' }, { id: 'contact', size: 'w8' }],
  );
});

test('moves stop at the ends, and sizes stop at what a tile can show', () => {
  assert.equal(ids(move(defaults, 'about', 1)), 'sieve,about,contact');
  assert.equal(ids(move(defaults, 'about', 9)), 'sieve,contact,about');
  assert.equal(ids(move(defaults, 'about', -1)), 'about,sieve,contact');
  assert.equal(nextSize(defaults[1], -1), 's1');
  assert.equal(nextSize({ id: 'sieve', size: 's1' }, -1), null);
  assert.equal(nextSize(defaults[2], 1), null);
});
