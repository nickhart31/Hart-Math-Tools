import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  gcd, lcm, gcdList, lcmList, primeFactors, isPrime, solveQuadratic, simplifyFraction, fmt,
  randomInt, additionProblem, dotRows, subtractionProblem,
  SUBTRACTION_TYPES, nextSubtractionType, integerSubtractionProblem,
  numberLineRange, numberLineLabels, compareSymbol, differenceSign, fitNumberLine, pointsForTry, formatScore, scorePercent,
  summarizeProblems, weakestType, formatDuration,
} from '../site/js/lib/math.js';

test('gcd and lcm', () => {
  assert.equal(gcd(12, 18), 6);
  assert.equal(gcd(-12, 18), 6);
  assert.equal(gcd(7, 0), 7);
  assert.equal(lcm(4, 6), 12);
  assert.equal(lcm(0, 5), 0);
  assert.equal(gcdList([24, 36, 60]), 12);
  assert.equal(lcmList([2, 3, 4]), 12);
});

test('prime factors', () => {
  assert.deepEqual(primeFactors(360), [[2, 3], [3, 2], [5, 1]]);
  assert.deepEqual(primeFactors(97), [[97, 1]]);
  assert.throws(() => primeFactors(1), RangeError);
  assert.ok(isPrime(97));
  assert.ok(!isPrime(91));
});

test('quadratic', () => {
  const two = solveQuadratic(1, -3, 2);
  assert.deepEqual(two.roots.map((r) => r.re).sort(), [1, 2]);
  assert.equal(solveQuadratic(1, 2, 1).roots.length, 1);
  const complex = solveQuadratic(1, 0, 1);
  assert.deepEqual(complex.roots, [{ re: -0, im: 1 }, { re: -0, im: -1 }]);
  assert.deepEqual(solveQuadratic(0, 2, -4).roots, [{ re: 2, im: 0 }]);
});

test('fractions and formatting', () => {
  assert.deepEqual(simplifyFraction(6, -8), [-3, 4]);
  assert.throws(() => simplifyFraction(1, 0), RangeError);
  assert.equal(fmt(1 / 3), '0.333333');
  assert.equal(fmt(5), '5');
});

test('dot addition helpers', () => {
  assert.deepEqual(dotRows(0), []);
  assert.deepEqual(dotRows(4), [4]);
  assert.deepEqual(dotRows(5), [5]);
  assert.deepEqual(dotRows(13), [5, 5, 3]);
  assert.deepEqual(dotRows(20), [5, 5, 5, 5]);
  assert.throws(() => dotRows(-1), RangeError);
  assert.equal(randomInt(0, 20, () => 0), 0);
  assert.equal(randomInt(0, 20, () => 0.999999), 20);
  for (let i = 0; i < 500; i++) {
    const { a, b, sum } = additionProblem(20);
    assert.ok(Number.isInteger(a) && a >= 0 && a <= 20);
    assert.ok(Number.isInteger(b) && b >= 0 && b <= 20);
    assert.equal(sum, a + b);
  }
});

test('subtraction problems stay within 0 to max and never go negative', () => {
  for (let i = 0; i < 500; i++) {
    const { a, b, difference } = subtractionProblem(20);
    assert.ok(a >= 0 && a <= 20);
    assert.ok(b >= 0 && b <= a);
    assert.equal(difference, a - b);
  }
  assert.deepEqual(subtractionProblem(20, () => 0), { a: 0, b: 0, difference: 0 });
  assert.deepEqual(subtractionProblem(20, () => 0.999), { a: 20, b: 20, difference: 0 });
});

test('integer subtraction covers each sign set-up and stays on a -20 to 20 line', () => {
  for (const [type, [signA, signB]] of Object.entries(SUBTRACTION_TYPES)) {
    for (let i = 0; i < 300; i++) {
      const { a, b, difference } = integerSubtractionProblem(type, 20);
      assert.equal(Math.sign(a), signA, `${type}: a=${a}`);
      assert.equal(Math.sign(b), signB, `${type}: b=${b}`);
      assert.ok(Math.abs(a) <= 20 && Math.abs(b) <= 20);
      assert.equal(difference, a - b);
      assert.ok(Math.abs(difference) <= 20, `${type}: ${a} - ${b}`);
    }
  }
  assert.throws(() => integerSubtractionProblem('sideways'), RangeError);
});

test('the next set-up is never the same as the last one', () => {
  const seen = new Set();
  let type;
  for (let i = 0; i < 400; i++) {
    const next = nextSubtractionType(type);
    assert.notEqual(next, type);
    assert.ok(next in SUBTRACTION_TYPES);
    seen.add(next);
    type = next;
  }
  assert.equal(seen.size, 4);
});

test('problem set-ups can be limited to the chosen ones', () => {
  const allowed = ['positive-negative', 'negative-negative'];
  let type;
  for (let i = 0; i < 200; i++) {
    const next = nextSubtractionType(type, Math.random, allowed);
    assert.ok(allowed.includes(next));
    assert.notEqual(next, type);
    type = next;
  }
  assert.equal(nextSubtractionType('negative-positive', Math.random, ['negative-positive']), 'negative-positive');
  assert.ok(nextSubtractionType(undefined, Math.random, []) in SUBTRACTION_TYPES);
});

test('the number line runs 3 past each number in the problem', () => {
  assert.deepEqual(numberLineRange(-2, 10), { lo: -5, hi: 13 });
  assert.deepEqual(numberLineRange(4, -7), { lo: -10, hi: 7 });
  assert.deepEqual(numberLineRange(-15, -5), { lo: -18, hi: -2 });
  // Close numbers get a closer view.
  assert.deepEqual(numberLineRange(15, 16), { lo: 14, hi: 17 });
  assert.deepEqual(numberLineRange(7, 7), { lo: 6, hi: 8 });
  assert.deepEqual(numberLineRange(-1, 2), { lo: -3, hi: 4 });
  assert.deepEqual(numberLineRange(-2, 2), { lo: -5, hi: 5 });
  assert.deepEqual(numberLineRange(15, 16, 3), { lo: 12, hi: 19 });
});

test('number line labels thin out when ticks are close, keeping 0 and the ends', () => {
  const all = numberLineLabels(-5, 13, 40, 30);
  assert.equal(all.step, 1);
  assert.equal(all.labels.length, 19);

  const even = numberLineLabels(-5, 13, 20, 30);
  assert.equal(even.step, 2);
  assert.ok(even.labels.includes(-5) && even.labels.includes(13) && even.labels.includes(0));
  assert.ok(!even.labels.includes(-4) && !even.labels.includes(12), 'neighbours of the ends are dropped');
  assert.ok(even.labels.includes(-2) && even.labels.includes(10));

  const fives = numberLineLabels(-23, 3, 10, 30);
  assert.equal(fives.step, 5);
  assert.deepEqual(fives.labels, [-23, -20, -15, -10, -5, 0, 3]);

  // An end right next to 0 gives way to 0.
  assert.deepEqual(numberLineLabels(-1, 20, 12, 30).labels, [0, 5, 10, 15, 20]);
});

test('comparing a and b predicts the sign of a - b', () => {
  assert.equal(compareSymbol(-2, 10), '<');
  assert.equal(compareSymbol(-2, -10), '>');
  assert.equal(compareSymbol(7, 7), '=');
  assert.equal(differenceSign(-2, 10), 'negative');
  assert.equal(differenceSign(-2, -10), 'positive');
  assert.equal(differenceSign(7, 7), 'zero');
});

test('the line trims its ends before it stops labelling every number', () => {
  // -20 - 0 needs 26 gaps with the usual 3 on each side.
  assert.deepEqual(fitNumberLine(-20, 0, 26 * 28, 28), { lo: -23, hi: 3, pad: 3, everyNumber: true });
  assert.deepEqual(fitNumberLine(-20, 0, 24 * 28, 28), { lo: -22, hi: 2, pad: 2, everyNumber: true });
  assert.deepEqual(fitNumberLine(-20, 0, 22 * 28, 28), { lo: -21, hi: 1, pad: 1, everyNumber: true });
  assert.deepEqual(fitNumberLine(-20, 0, 300, 28), { lo: -21, hi: 1, pad: 1, everyNumber: false });
  // Close numbers already use a small pad.
  assert.deepEqual(fitNumberLine(15, 16, 300, 28), { lo: 14, hi: 17, pad: 1, everyNumber: true });
  // The spacing needed can depend on the range, e.g. on how wide its labels are.
  assert.equal(fitNumberLine(-20, 0, 24 * 28, (lo) => (lo < -22 ? 40 : 28)).pad, 2);
});

test('later tries earn fewer points', () => {
  assert.equal(pointsForTry(1), 1);
  assert.equal(pointsForTry(2), 0.5);
  assert.equal(formatScore(pointsForTry(3)), '0.33');
  assert.equal(pointsForTry(4), 0.25);
  assert.throws(() => pointsForTry(0), RangeError);
  assert.equal(formatScore(1 + 0.5 + 1 / 3), '1.83');
  assert.equal(formatScore(3), '3');
  assert.equal(formatScore(0), '0');
});

test('the score as a percent of problems answered', () => {
  assert.equal(scorePercent(0, 0), '');
  assert.equal(scorePercent(7.5, 10), '75%');
  assert.equal(scorePercent(1 + 1 / 3, 2), '67%');
  assert.equal(scorePercent(3, 3), '100%');
});

test('a session summary totals points, first tries, streaks and predictions', () => {
  const rec = (difference, answers, compareRight = true, signRight = true) => ({ difference, answers, compareRight, signRight });
  const s = summarizeProblems([
    rec(5, [5]), rec(-3, [-3]), rec(7, [-7, 7], false), rec(2, [2]), rec(-9, [9, 1], true, false), rec(4, [4]),
  ]);
  assert.equal(s.answered, 6);
  assert.equal(s.points, 4.5);
  assert.equal(s.percent, 75);
  assert.equal(s.firstTry, 4);
  assert.equal(s.bestStreak, 2);
  assert.equal(s.streak, 1);
  assert.equal(s.averageTries, 8 / 6);
  assert.equal(s.compareRight, 5);
  assert.equal(s.signRight, 5);
  assert.deepEqual(s.missed.map((r) => r.difference), [7, -9]);
  assert.equal(s.compareAsked, 6);
  const hidden = summarizeProblems([rec(5, [5], null, true), rec(3, [3], null, false)]);
  assert.equal(hidden.compareAsked, 0);
  assert.equal(hidden.signAsked, 2);
  assert.equal(hidden.signRight, 1);
  const empty = summarizeProblems([]);
  assert.equal(empty.percent, null);
  assert.equal(empty.averageTries, null);
});

test('the weakest set-up is flagged only when there is one', () => {
  const sum = (points, answered) => ({ points, answered });
  assert.equal(weakestType({ a: sum(3, 4), b: sum(1, 4), c: sum(0, 0) }), 'b');
  assert.equal(weakestType({ a: sum(2, 2), b: sum(0, 0) }), null);
  assert.equal(weakestType({ a: sum(2, 2), b: sum(3, 3) }), null);
});

test('durations read as hours, minutes and seconds', () => {
  assert.equal(formatDuration(45_000), '45 s');
  assert.equal(formatDuration(725_000), '12 min 5 s');
  assert.equal(formatDuration(3_780_000), '1 h 3 min');
});
