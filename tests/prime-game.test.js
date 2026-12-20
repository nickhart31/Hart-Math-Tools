import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LEVEL_IDS, LEVELS, levelNumbers, makeNumber, factorCount, readWhole, checkSplit, checkPrimeMark, hintFor,
  parseAnswer, checkAnswer, scoreProblem, factorText, cleanSettings, loadScores, recordProblem, recordRound,
  resetScores, accuracy, isPrime, liveFormat,
} from '../site/js/lib/prime-game.js';

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

test('every level asks only for composite numbers in its range', () => {
  for (const id of LEVEL_IDS) {
    const L = LEVELS[id];
    const nums = levelNumbers(id);
    assert.ok(nums.length > 20, `${id} has enough numbers`);
    for (const n of nums) {
      assert.ok(n >= L.min && n <= L.max);
      assert.ok(!isPrime(n));
      assert.ok(factorCount(n) >= L.minFactors);
    }
  }
  assert.ok(levelNumbers('hard').every((n) => n >= 150));
  assert.ok(levelNumbers('hard').includes(990));
});

test('a new number avoids the recent ones', () => {
  const recent = levelNumbers('easy').slice(1);
  assert.equal(makeNumber('easy', () => 0.5, recent), levelNumbers('easy')[0]);
});

test('splits', () => {
  assert.deepEqual(checkSplit(84, 4, 21), { ok: true });
  assert.equal(checkSplit(84, 4, 20).mistake, true);
  assert.match(checkSplit(84, 4, 20).message, /80, not 84/);
  assert.equal(checkSplit(84, 1, 84).mistake, false);
  assert.match(checkSplit(7, 1, 7).message, /prime/);
  assert.equal(checkSplit(7, 1, 7).mistake, true);
  assert.equal(checkSplit(84, null, 2).mistake, false);
  assert.equal(readWhole(' 12 '), 12);
  assert.equal(readWhole('1.5'), null);
  assert.equal(readWhole(''), null);
});

test('prime marks and hints', () => {
  assert.ok(checkPrimeMark(7).ok);
  assert.equal(checkPrimeMark(21).ok, false);
  assert.match(hintFor(84), /by 2/);
  assert.match(hintFor(21), /by 3/);
  assert.match(hintFor(35), /by 5/);
  assert.match(hintFor(77), /by 7/);
  assert.match(hintFor(13), /Mark it as prime/);
});

test('reading the final answer', () => {
  const t = (s) => parseAnswer(s).terms.map(({ base, exp }) => [base, exp]);
  assert.deepEqual(t('2^2 × 3 × 7'), [[2, 2], [3, 1], [7, 1]]);
  assert.deepEqual(t('2²·3·7'), [[2, 2], [3, 1], [7, 1]]);
  assert.deepEqual(t('2 x 2 x 3 * 7'), [[2, 1], [2, 1], [3, 1], [7, 1]]);
  assert.deepEqual(t('2**3*5'), [[2, 3], [5, 1]]);
  assert.ok(parseAnswer('').error);
  assert.ok(parseAnswer('2 + 3').error);
  assert.ok(parseAnswer('2 ×').error);
});

test('checking the final answer and its bonuses', () => {
  const check = (n, s) => checkAnswer(n, parseAnswer(s).terms);
  assert.deepEqual(check(84, '2^2 × 3 × 7'), { correct: true, message: '', exponents: true, order: true });
  assert.deepEqual(check(84, '2 × 2 × 3 × 7'), { correct: true, message: '', exponents: false, order: true });
  assert.deepEqual(check(84, '7 × 3 × 2^2'), { correct: true, message: '', exponents: true, order: false });
  assert.equal(check(84, '2^2 × 2^0 × 3 × 7').exponents, false);
  assert.equal(check(84, '4 × 3 × 7').correct, false);
  assert.match(check(84, '4 × 3 × 7').message, /4 isn't prime/);
  assert.match(check(84, '2 × 3 × 7').message, /42, not 84/);
  // No repeated prime: no exponent bonus to earn. One prime: no order bonus.
  assert.equal(check(21, '3 × 7').exponents, false);
  assert.equal(check(32, '2^5').order, false);
  assert.equal(check(32, '2^5').exponents, true);
  assert.equal(factorText(360), '2^3 × 3^2 × 5');
});

test('points', () => {
  assert.equal(scoreProblem({ level: 'easy', correct: true }).points, 10);
  assert.equal(scoreProblem({ level: 'hard', correct: true, mistakes: 1, hints: 1, exponents: true, order: true }).points, 20 - 2 - 3 + 5);
  assert.equal(scoreProblem({ level: 'easy', correct: true, mistakes: 9, order: true }).points, 2);
  assert.equal(scoreProblem({ level: 'medium', correct: false, exponents: true }).points, 0);
});

test('saved settings and scores', () => {
  assert.deepEqual(cleanSettings({ level: 'nope', timer: 7 }), { level: 'easy', timer: 0, autoPrime: false });
  assert.deepEqual(cleanSettings({ level: 'hard', timer: 120, autoPrime: true }), { level: 'hard', timer: 120, autoPrime: true });
  const s = memoryStorage();
  recordProblem('easy', true, 15, s);
  recordProblem('easy', false, 0, s);
  assert.deepEqual(loadScores(s).easy, { problems: 2, correct: 1, points: 15, best: {} });
  assert.equal(accuracy(loadScores(s).easy), 50);
  assert.equal(accuracy(loadScores(s).hard), null);
  assert.equal(recordRound('easy', 60, 30, s).isBest, true);
  assert.equal(recordRound('easy', 60, 20, s).isBest, false);
  assert.equal(loadScores(s).easy.best[60], 30);
  assert.equal(resetScores(s).easy.problems, 0);
});

test('the answer box shows exponents as superscripts while typing', () => {
  assert.deepEqual(liveFormat('3^2 × 11'), { value: '3² × 11', caret: 7 });
  assert.deepEqual(liveFormat('2^'), { value: '2^', caret: 2 });
  assert.deepEqual(liveFormat('2^3x5*7'), { value: '2³×5×7', caret: 6 });
  assert.deepEqual(liveFormat('2^10'), { value: '2¹⁰', caret: 3 });
  // The cursor stays put when the change is before it.
  assert.deepEqual(liveFormat('2^2 × 3', 3), { value: '2² × 3', caret: 2 });
  assert.deepEqual(liveFormat('2^2 × 3', 2), { value: '2² × 3', caret: 1 });
  const t = parseAnswer('3² × 11').terms.map(({ base, exp }) => [base, exp]);
  assert.deepEqual(t, [[3, 2], [11, 1]]);
  assert.ok(parseAnswer('3²11').error);
  assert.equal(checkAnswer(99, parseAnswer('3² × 11').terms).exponents, true);
});
