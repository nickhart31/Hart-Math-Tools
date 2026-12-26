import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkStep, current, factors, gcd, linearText, multiply, newWork, noCommon, openBoxes, pairsOf, pickPair, polyText, primesOf, readLinear, readNumber,
} from '../site/factoring/js/factor.js';
import { KINDS, fromAddress, makeQuadratic, readChoices } from '../site/factoring/js/make.js';
import { boardRows, sameRows } from '../site/factoring/js/view.js';
import { hintsFor, noteFor, promptFor, titleOf } from '../site/factoring/js/coach.js';

const type = (work, vals) => { Object.assign(work.vals, vals); return checkStep(work); };
const kinds = (work) => work.steps.map((s) => s.kind).join(' ');
const plus = (n) => (n < 0 ? String(n) : `+${n}`);

/** Does the next thing a student would do right. */
function goOn(work) {
  const step = current(work);
  const { a, b, c } = step.poly;
  switch (step.kind) {
    case 'common': {
      const g = gcd(a, b, c);
      if (g === 1) return noCommon(work);
      return step.g ? type(work, Object.fromEntries(openBoxes(work).map((k) => [k, step.poly[k] / step.g]))) : type(work, { g });
    }
    case 'product': return type(work, { ac: a * c });
    case 'primes': return type(work, Object.fromEntries(primesOf(step.product).map((p, i) => [`p${i}`, p])));
    case 'pairs': {
      const at = step.found.findIndex(([m, n]) => m + n === b);
      if (at >= 0) return pickPair(work, at);
      const [m, n] = pairsOf(step.product)[step.found.length];
      return type(work, { m, n, s: m + n });
    }
    case 'split': return type(work, { m: step.pair[0], n: step.pair[1] });
    case 'group': {
      const [m, n] = step.pair;
      const g = gcd(a, m);
      const h = gcd(n, c) * Math.sign(n);
      return type(work, { o1: `${g}x`, i1: linearText({ x: a / g, n: m / g }), o2: h, i2: linearText({ x: n / h, n: c / h }) });
    }
    default: {
      const k = work.outer > 1 ? { k: work.outer } : {};
      return a === 1 ? type(work, { ...k, f1: plus(step.pair[0]), f2: plus(step.pair[1]) })
        : type(work, { ...k, f1: linearText(step.group.inside), f2: linearText(step.group.out) });
    }
  }
}

test('numbers and x terms are read the way students type them', () => {
  assert.equal(readNumber(' −7 '), -7);
  assert.equal(readNumber('+3'), 3);
  assert.equal(readNumber('2x'), null);
  assert.deepEqual(readLinear('2x − 3'), { x: 2, n: -3 });
  assert.deepEqual(readLinear('-x+1'), { x: -1, n: 1 });
  assert.deepEqual(readLinear('4'), { x: 0, n: 4 });
  for (const bad of ['', 'x3', '2x+', 'xx', 'y+1', '+']) assert.equal(readLinear(bad), null, bad);
});

test('pairs and primes', () => {
  assert.deepEqual(pairsOf(6), [[1, 6], [-1, -6], [2, 3], [-2, -3]]);
  assert.deepEqual(pairsOf(-4), [[1, -4], [-1, 4], [2, -2]]);
  assert.deepEqual(primesOf(-12), [2, 2, 3]);
  assert.equal(polyText({ a: 1, b: -1, c: 6 }), 'x² − x + 6');
  assert.equal(polyText({ a: 1, b: 0, c: -9 }), 'x² − 9');
});

test('x² + 7x + 12: no common factor, primes, pairs, factors', () => {
  const work = newWork({ a: 1, b: 7, c: 12 });
  assert.ok(noCommon(work));
  assert.equal(type(work, { p0: 4 }), false);
  assert.match(work.msg, /isn't prime/);
  assert.equal(type(work, { p0: 2 }), false);
  assert.equal(work.slip, true); // not finished, so not counted as wrong
  assert.ok(type(work, { p1: 2, p2: 3 }));
  assert.equal(type(work, { m: 5, n: 2, s: 7 }), false);
  assert.match(work.msg, /is 10, and it has to be 12/);
  assert.equal(type(work, { m: 2, n: 6, s: 9 }), false);
  assert.deepEqual(work.bad, ['s']);
  assert.ok(type(work, { s: 8 }));
  assert.equal(pickPair(work, 0), false);
  assert.match(work.msg, /add to 8, and you need 7/);
  assert.equal(type(work, { m: 6, n: 2, s: 8 }), false); // the same pair again
  assert.ok(type(work, { m: 3, n: 4, s: 7 }));
  assert.ok(pickPair(work, 1));
  assert.equal(type(work, { f1: '3', f2: '4' }), false);
  assert.match(work.msg, /sign/);
  assert.equal(type(work, { f1: '-3', f2: '-4' }), false);
  assert.match(work.msg, /multiplies to x² − 7x \+ 12/);
  assert.ok(type(work, { f1: '+4', f2: '+3' }));
  assert.ok(work.done);
  assert.equal(kinds(work), 'common primes pairs write');
});

test('a common factor that is not the greatest comes again, and has to be in the answer', () => {
  const work = newWork({ a: 6, b: 30, c: 36 });
  assert.equal(noCommon(work), false);
  assert.equal(type(work, { g: 4 }), false);
  assert.match(work.msg, /doesn't go into 6 and 30, even though it goes into 36/);
  assert.ok(type(work, { g: 2 }));
  assert.equal(type(work, { a: 3, b: 15, c: 16 }), false);
  assert.deepEqual(work.bad, ['c']);
  assert.ok(type(work, { c: 18 }));
  assert.equal(current(work).kind, 'common');
  while (!work.done && current(work).kind !== 'write') assert.ok(goOn(work));
  assert.equal(work.outer, 6);
  assert.equal(type(work, { k: 3, f1: '+2', f2: '+3' }), false);
  assert.deepEqual(work.bad, ['k']);
  assert.ok(type(work, { k: 6 }));
});

test('when a is not 1, the pair multiplies to a · c and the groups have to match', () => {
  const work = newWork({ a: 4, b: 4, c: -3 });
  noCommon(work);
  assert.equal(type(work, { ac: 12 }), false);
  assert.match(work.msg, /sign/);
  assert.ok(type(work, { ac: -12 }));
  assert.ok(type(work, { p0: 2, p1: 2, p2: 3 }));
  assert.ok(type(work, { m: 6, n: -2, s: 4 }));
  assert.ok(pickPair(work, 0));
  assert.equal(type(work, { m: 6, n: 2 }), false);
  assert.ok(type(work, { n: -2 }));
  assert.equal(type(work, { o1: 'x', i1: '4x+6', o2: '-1', i2: '2x+3' }), false);
  assert.match(work.msg, /have to match/);
  assert.equal(type(work, { o1: '2x', i1: '2x+3', o2: '1', i2: '-2x-3' }), false);
  assert.match(work.msg, /opposites/);
  assert.ok(type(work, { o2: '-1', i2: '2x+3' }));
  assert.ok(type(work, { f1: '2x-1', f2: '2x+3' }));
  assert.equal(kinds(work), 'common product primes pairs split group write');
});

test('every kind of problem can be made and worked through, with the board and hints for each step', () => {
  for (const kind of Object.keys(KINDS)) {
    for (const signs of ['plus', 'mixed']) {
      for (let i = 0; i < 150; i++) {
        const poly = makeQuadratic({ kinds: [kind], signs });
        assert.ok(factors(poly));
        assert.equal(gcd(poly.a, poly.b, poly.c) > 1, kind === 'common' || kind === 'both');
        if (signs === 'plus') assert.ok(poly.b > 0 && poly.c > 0);
        const work = newWork(poly);
        for (let n = 0; !work.done; n++) {
          assert.ok(n < 40, polyText(poly));
          const before = boardRows(work);
          const words = [promptFor(work), titleOf(current(work)), ...hintsFor(work)].join(' ');
          assert.doesNotMatch(words, /undefined|NaN|null/, words);
          assert.ok(goOn(work), `${polyText(poly)}: ${work.msg}`);
          const after = boardRows(work);
          // What was on the board stays: only the row for a new pair moves down.
          assert.ok(sameRows(before, after) >= before.length - 1);
          assert.doesNotMatch(after.map((r) => r.html ?? r.note).join(' '), /undefined|NaN|null/);
        }
        for (const s of work.steps) assert.doesNotMatch(noteFor(s.kind === 'group' ? { ...s, inside: { x: 1, n: 1 } } : s, work.answer), /undefined|NaN/);
        const back = multiply(...work.answer);
        for (const k of ['a', 'b', 'c']) assert.equal(back[k] * work.outer, poly[k]);
      }
    }
  }
});

test('settings and the address', () => {
  assert.deepEqual(readChoices({ kinds: ['lead', 'odd'], signs: 'odd' }), { kinds: ['lead'], signs: 'mixed' });
  assert.equal(readChoices().kinds.length, 3);
  assert.deepEqual(fromAddress('?q=2,7,3'), { a: 2, b: 7, c: 3 });
  for (const bad of ['', '?q=1,1,1', '?q=1,2', '?q=1,2,0', '?q=-1,0,4', '?q=a,b,c']) assert.equal(fromAddress(bad), null, bad);
});
