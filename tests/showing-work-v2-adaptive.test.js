import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NUMBERS, RUNGS, afterSkip, afterSolved, checkClimb, equationFor, ladder, levelOf, loadClimb, move, newClimb, pickNumbers, saveClimb } from '../site/showing-work-v2/js/adaptive.js';
import { hasNegative } from '../site/showing-work-v2/js/record.js';

// The same numbers every time.
const seeded = (n) => () => { n = (n * 48271) % 2147483647; return n / 2147483647; };

const right = { items: [{ misses: [], hints: 0 }, { misses: [], hints: 0 }] };
const missed = (n, of = 4) => ({ items: Array.from({ length: of }, (_, i) => ({ misses: i < n ? [{}] : [], hints: 0 })) });
const at = (i, more) => ({ ...newClimb(), at: i, finding: false, ...more });

test('it starts with one step and whole numbers, and fractions and decimals come last', () => {
  assert.deepEqual(levelOf(newClimb()), { no: 1, of: RUNGS.length, name: 'One step, whole numbers' });
  const first = RUNGS.findIndex((r) => ['fractions', 'decimals'].includes(r.numbers));
  assert.ok(RUNGS.slice(0, first).length >= 16);
});

test('every level makes equations with its own kind of number, and an integer for an answer', () => {
  const rng = seeded(5000);
  RUNGS.forEach((r, i) => {
    let negatives = 0;
    for (let n = 0; n < 40; n++) {
      const eq = equationFor(at(i), rng);
      assert.ok(Number.isInteger(eq.answer), eq.text);
      assert.deepEqual([...eq.kinds].sort(), [...r.kinds].sort());
      assert.equal(eq.numbers, r.numbers === 'whole' ? 'integers' : r.numbers);
      if (r.numbers === 'whole') assert.ok(!hasNegative(eq) && eq.answer >= 0, eq.text);
      if (r.numbers === 'integers') negatives += hasNegative(eq);
    }
    if (r.numbers === 'integers') assert.ok(negatives > 35, `${i}: ${negatives}`);
  });
});

test('getting them right goes up, by two until the right level is found', () => {
  let c = afterSolved(newClimb(), right).climb;
  assert.equal(c.at, 2);
  const one = afterSolved(c, missed(1));
  assert.deepEqual([one.climb.at, one.change, one.climb.finding], [2, 0, false]);
  c = afterSolved(one.climb, right).climb;
  assert.equal(c.at, 3);
  assert.equal(afterSolved(c, missed(3)).change, -1);
  assert.equal(afterSolved(at(0), missed(4)).climb.at, 0);
  assert.match(afterSolved(at(RUNGS.length - 1), right).said, /top level/);
});

test('skipping is free once, and twice in a row makes it easier', () => {
  const once = afterSkip(at(6)).climb;
  assert.equal(once.at, 6);
  assert.equal(afterSkip(once).climb.at, 5);
  assert.equal(afterSkip(afterSolved(once, missed(1)).climb).climb.at, 6);
  assert.equal(afterSkip({ ...at(0), skips: 1 }).climb.at, 0);
});

test('only the numbers that are picked come up', () => {
  const c = pickNumbers(at(5), ['whole']);
  assert.equal(RUNGS[c.at].numbers, 'whole');
  for (let now = c, i = 0; i < 20; i++, now = move(now, 1)) assert.equal(RUNGS[now.at].numbers, 'whole');
  assert.equal(pickNumbers(at(0), ['decimals']).at, RUNGS.findIndex((r) => r.numbers === 'decimals'));
  assert.equal(pickNumbers(c, []), c);
  for (const { id } of NUMBERS) assert.ok(ladder([id]).length >= 4);
  const rng = seeded(2000);
  for (let i = 0; i < 30; i++) assert.ok(!hasNegative(equationFor(pickNumbers(newClimb(), ['whole', 'fractions']), rng)));
});

test('the level is kept for each username, and anything saved wrong starts over', () => {
  const data = {};
  const storage = { getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v; } };
  saveClimb('Maple', at(7, { numbers: ['whole', 'integers'] }), storage);
  assert.equal(loadClimb('maple', storage).at, 7);
  assert.equal(loadClimb('Oak', storage).at, 0);
  saveClimb('', at(3), storage);
  assert.equal(loadClimb('', storage).at, 0);
  for (const bad of [null, 5, {}, { at: 99 }, { at: 'x', numbers: 'y' }, { at: 1, numbers: ['no'] }]) assert.ok(RUNGS[checkClimb(bad).at]);
});
