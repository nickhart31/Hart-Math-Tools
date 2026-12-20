import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PRIMES, SIEVE_PRIMES, AFTER, newSieve, nextOpen, remaining, stepList, stepIndex, hint, clickNumber, finishStep, highlightRest,
} from '../site/sieve/js/sieve.js';

test('the primes up to 100', () => {
  assert.equal(PRIMES.length, 25);
  assert.deepEqual(SIEVE_PRIMES, [2, 3, 5, 7]);
  assert.equal(AFTER, 11);
  assert.equal(stepList().length, 11);
});

test('a perfect run finds all 25 primes with no mistakes', () => {
  const s = newSieve();
  assert.equal(clickNumber(s, 1).ok, true);
  for (const p of SIEVE_PRIMES) {
    assert.equal(s.step.kind, 'find');
    assert.equal(clickNumber(s, p).ok, true);
    assert.deepEqual(s.step, { kind: 'cross', p });
    for (const n of remaining(s, p)) assert.equal(clickNumber(s, n).ok, true);
    assert.equal(finishStep(s).ok, true);
  }
  assert.deepEqual(s.step, { kind: 'find', p: 11 });
  assert.equal(clickNumber(s, 11).ok, true);
  assert.equal(s.step.kind, 'rest');
  highlightRest(s);
  assert.equal(s.step.kind, 'done');
  assert.deepEqual([...s.primes].sort((a, b) => a - b), PRIMES);
  assert.equal(s.mistakes, 0);
  assert.equal(stepIndex(s.step), stepList().length);
});

test('mistakes are stopped and change nothing', () => {
  const s = newSieve();
  assert.equal(clickNumber(s, 5).ok, false); // must start with 1
  clickNumber(s, 1);
  assert.equal(clickNumber(s, 3).ok, false); // 2 is the smallest
  clickNumber(s, 2);
  const r = clickNumber(s, 9);
  assert.equal(r.ok, false);
  assert.match(r.message, /9 ÷ 2 = 4 R 1/);
  assert.equal(s.crossed.has(9), false);
  assert.equal(clickNumber(s, 2).ok, false); // 2 itself stays prime
  clickNumber(s, 4);
  const done = finishStep(s);
  assert.equal(done.ok, false);
  assert.equal(done.left.length, 48);
  assert.deepEqual(s.step, { kind: 'cross', p: 2 });
  assert.equal(s.mistakes, 5);
});

test('already crossed numbers are not mistakes', () => {
  const s = newSieve();
  clickNumber(s, 1);
  clickNumber(s, 2);
  for (const n of remaining(s, 2)) clickNumber(s, n);
  finishStep(s);
  clickNumber(s, 3);
  const r = clickNumber(s, 6);
  assert.equal(r.ok, true);
  assert.match(r.message, /already crossed out/);
  assert.deepEqual(remaining(s, 3), [9, 15, 21, 27, 33, 39, 45, 51, 57, 63, 69, 75, 81, 87, 93, 99]);
});

test('hints point at the next number', () => {
  const s = newSieve();
  assert.equal(hint(s).point, 1);
  clickNumber(s, 1);
  assert.equal(hint(s, 1).point, null);
  assert.equal(hint(s, 2).point, 2);
  clickNumber(s, 2);
  clickNumber(s, 4);
  assert.equal(hint(s, 2).point, 6);
  assert.equal(nextOpen(s), 3);
});
