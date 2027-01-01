import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkAnswer, answerText, parseExpression, parseSet } from '../site/math-meet/js/lib/answers.js';
import {
  PAPERS, TOPICS, POINTS, paperById, roundsOf, roundQuestions, paperQuestions, topicQuestions, teamCategories,
  pickQuestion,
} from '../site/math-meet/js/lib/library.js';
import { FIGURES } from '../site/math-meet/js/figures.js';
import { textParts } from '../site/math-meet/js/lib/math-text.js';
import { cleanProgress, markSolved } from '../site/math-meet/js/lib/progress.js';
import {
  cleanRounds, roundKey, roundState, setAnswer, submitRound, startAgain, keepScore, gradeRound, scoredRound, meetScore,
} from '../site/math-meet/js/lib/rounds.js';

const module = { exports: {} };
new Function('module', 'exports', readFileSync(
  new URL('../site/calculus-flash-cards/vendor/katex/katex.min.js', import.meta.url), 'utf8'))(module, module.exports);
const katex = module.exports.default || module.exports;

const check = (value, typed, extra) => checkAnswer({ type: 'number', value, ...extra }, typed);

test('equal forms of an answer all count', () => {
  for (const typed of ['-11/5', '-2 1/5', '-2.2', '−2.20', '-22/10', 'x = -11/5', ' - 11 / 5 ']) {
    assert.equal(check('-11/5', typed), 'right', typed);
  }
  for (const typed of ['11/5', '2 1/5', '-2', '-2.21', '-2.0']) assert.equal(check('-11/5', typed), 'wrong', typed);
  assert.equal(check('2520', '2,520'), 'right');
  assert.equal(check('91/10', '9½'), 'wrong');
  assert.equal(check('19/2', '9½'), 'right');
  assert.equal(check('38125/512', '74.4629 grams', { units: ['grams'] }), 'right');
});

test('a decimal that never ends may be rounded, but not too much', () => {
  for (const typed of ['-4.67', '-4.6667', '-4.666...']) assert.equal(check('-14/3', typed), 'right', typed);
  for (const typed of ['-4.7', '-4.66']) assert.equal(check('-14/3', typed), 'close', typed);
  assert.equal(check('1/39', '0.03'), 'close');
  assert.equal(check('1/39', '.0256'), 'right');
});

test('empty and unreadable answers are not called wrong', () => {
  assert.equal(check('12', '  '), 'empty');
  for (const typed of ['3,4', 'abc', '1/0', '.', '-', '3 and 4', '1.2.3']) assert.equal(check('12', typed), 'unreadable', typed);
  assert.equal(checkAnswer({ type: 'letter', value: 'W' }, 'the letter w'), 'right');
});

test('ordered pairs, intervals and base 6 answers', () => {
  const pair = { type: 'pair', value: ['2', '-1'] };
  for (const typed of ['(2, -1)', '2,-1', '( 2 , −1 )', 'x = 2, y = -1', 'y=-1 and x=2', 'x=2 y=-1', '(2.0, -2/2)']) {
    assert.equal(checkAnswer(pair, typed), 'right', typed);
  }
  for (const typed of ['(-1, 2)', '(2, 1)', 'x = -1, y = 2']) assert.equal(checkAnswer(pair, typed), 'wrong', typed);
  for (const typed of ['2', '(2, -1, 3)', 'x = 2, x = -1', '(2, )']) assert.equal(checkAnswer(pair, typed), 'unreadable', typed);

  const interval = { type: 'interval', value: '0 < x < 10' };
  for (const typed of ['0 < x < 10', '0<X<10', '10 > x > 0', '(0, 10)', 'x > 0 and x < 10', 'x<10, x>0', '0 < x and x < 10']) {
    assert.equal(checkAnswer(interval, typed), 'right', typed);
  }
  for (const typed of ['0 <= x <= 10', '0 ≤ x < 10', '[0, 10]', '-2 < x < 10', '(0, 9)', 'x < 10', 'x > 0 or x < 10', 'x < 0 and x > 10']) assert.equal(checkAnswer(interval, typed), 'wrong', typed);
  for (const typed of ['5', '0 < x > 10', 'x', '<', '(0, 10', 'x < 10 or']) assert.equal(checkAnswer(interval, typed), 'unreadable', typed);

  for (const typed of ['1015', '1015_6', '1015₆', '1015 base 6', '1015 (base 6)']) {
    assert.equal(check('1015', typed, { units: ['(base 6)', 'base 6', '_6'] }), 'right', typed);
  }
});

test('inequalities can have pieces, endless ends and gaps', () => {
  const is = (value, typed, result = 'right') =>
    assert.equal(checkAnswer({ type: 'interval', value }, typed), result, `${typed} for ${value}`);
  const pieces = '-33/7 ≤ x < -1/3 or x > 7/2';
  for (const typed of ['-4 5/7 <= x < -1/3 or x > 3 1/2', 'x>3.5 or -1/3>x>=-33/7', '[-33/7, -1/3) U (7/2, inf)',
    '[−33/7, −1/3) ∪ (7/2, ∞)', '-33/7<=x<-1/3, x>7/2', 'x >= -33/7 and x < -1/3 or x > 7/2', '-4.7143 <= x < -0.3333 or x > 3.5']) is(pieces, typed);
  is(pieces, '-4.7 <= x < -1/3 or x > 7/2', 'close');
  for (const typed of ['-33/7 < x < -1/3 or x > 7/2', 'x > 7/2', '-33/7 <= x < -1/3 and x > 7/2']) is(pieces, typed, 'wrong');
  for (const typed of ['n < 1/3 or n > 5/3', 'n<1/3, n>5/3', '(-∞, 1/3)(5/3, ∞)', 'x > 5/3 or x < 1/3']) is('n < 1/3 or n > 5/3', typed);

  const gap = 'x < -5/2 or -13/14 ≤ x ≤ 17/2, x ≠ 1/4';
  for (const typed of ['x < -2 1/2 or -13/14 <= x <= 8 1/2, but x ≠ 1/4', 'x<-5/2 or -13/14<=x<1/4 or 1/4<x<=17/2',
    'x != 0.25 and x < -2.5 or -0.9286 <= x <= 8.5', '(-inf,-5/2) U [-13/14,1/4) U (1/4,17/2]']) is(gap, typed);
  for (const typed of ['x < -5/2 or -13/14 <= x <= 17/2', 'x != 1/4']) is(gap, typed, 'wrong');
  is(gap, 'x < -5/2 or 3', 'unreadable');
});

test('expressions are checked by value, and by form when the question asks', () => {
  const is = (answer, typed, result = 'right') =>
    assert.equal(checkAnswer({ type: 'expression', ...answer }, typed), result, `${typed} for ${answer.value}`);
  const sum = { value: '8√10 + 30 + 2√265' };
  for (const typed of ['30 + 8sqrt(10) + 2sqrt(265)', '8 sqrt 10+2√265+30', '87.8559', '87.86', 'P = 30+8√10+√1060']) is(sum, typed);
  for (const typed of ['87.9', '88']) is(sum, typed, typed === '88' ? 'wrong' : 'close');
  for (const typed of ['8sqrt(10)', '87.8569', '8√(10+30)+2√265']) is(sum, typed, 'wrong');
  for (const typed of ['8sqrt(', '8x + 30', '+', '8 $ 3']) is(sum, typed, 'unreadable');
  const cone = { value: '125(2 + √35)π/648', units: ['cubic inches', 'in^3'] };
  for (const typed of ['125pi(2+sqrt(35))/648', '4.7973', '4.80 in³', '125/648 * (2+√35) * π']) is(cone, typed);
  for (const typed of ['s√3/2', 'sqrt(3)/2 s', '√3s/2', '(s sqrt3)/2', '1/2 s sqrt(3)', '0.8660s']) is({ value: 's√3/2' }, typed);
  is({ value: 's√3/2' }, '0.87s', 'wrong');
  for (const typed of ['x^2', 'x²', 'HG = x*x']) is({ value: 'x²' }, typed);
  is({ value: 'x²' }, '2x', 'wrong');
  const top = { value: '36√5', form: 'simplest' };
  is(top, '36sqrt(5)');
  for (const typed of ['√6480', '12√45', '80.4984']) is(top, typed, 'form');
  const open = { value: 'b² - b³ + ab²', form: 'expanded' };
  for (const typed of ['b^2-b^3+ab^2', 'ab² + b² − b³']) is(open, typed);
  is(open, 'b^2 - b(b^2 - ab)', 'form');
});

test('money, percents and other accepted answers', () => {
  for (const typed of ['$46.08', '46.08', '46.08 dollars']) assert.equal(check('46.08', typed, { units: ['dollars'] }), 'right', typed);
  assert.equal(check('27.1', '27.1%', { units: ['%'] }), 'right');
  assert.equal(check('4', '22', { also: ['22'] }), 'right');
});

test('the answers match the problems, worked out again here', () => {
  const answer = (points) => Number(topicQuestions('star-operations', points)[0].answer.value);
  const first = (x, y) => 4 * x ** 4 + 3 * x ** 3 - (2 * y ** 3 + y ** 4);
  assert.equal(answer(3), first(2, 3));

  const star = (a, b) => -3 * a + 2 * b;
  const solutions = [];
  for (let x = -500; x <= 500; x += 1) if (star(star(7, x), 13 * x - 2) === 19 * x) solutions.push(x);
  assert.deepEqual(solutions, [answer(4)]);

  const products = new Set();
  for (let a = 1; a < 7; a += 1) for (let b = 1; b < 7; b += 1) if (a * a + a * b + b * b === 37) products.add(a * b);
  assert.deepEqual([...products], [answer(5)]);
});

test('the other four rounds match the problems too', () => {
  const answer = (category, points) => topicQuestions(category, points)[0].answer;
  const is = (category, points, value) => {
    const [n, d = 1] = answer(category, points).value.split('/').map(Number);
    assert.ok(Math.abs(n / d - value) < 1e-9, `${category} ${points}: ${n / d} should be ${value}`);
  };
  const ints = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const det = ([[a, b], [c, d]]) => a * d - b * c;

  assert.deepEqual(ints(-100, 100).filter((x) => Math.abs(x) === Math.abs(x - 8)), [Number(answer('inequalities', 3).value)]);
  assert.equal(answer('inequalities', 4).value, 'W');
  assert.deepEqual([-8, -4, 0, 4, 8].map((x) => 2 * Math.abs(Math.abs(x) - 4)), [8, 0, 8, 0, 8]);
  is('inequalities', 5, ints(-4, 4).filter((x) => (x - 3) / (3 - x) <= 4 / (3 * x + 1)).length);

  const x = -11 / 5;
  is('matrices', 3, x);
  assert.ok(Math.abs(det([[-4, 3], [7, x]]) - det([[2, x], [-1, -5]])) < 1e-9);
  is('matrices', 4, 1 / (det([[-2, 5], [3, -1]]) * det([[1, 7], [0, -3]])));
  // Cramer's rule, a different way than the solution shown.
  const rows = [[3, -1, 6], [2, 2, 1], [-4, -3, 4]];
  const right = [-2, -8, 4];
  const det3 = ([p, q, r]) => p[0] * det([[q[1], q[2]], [r[1], r[2]]])
    - p[1] * det([[q[0], q[2]], [r[0], r[2]]]) + p[2] * det([[q[0], q[1]], [r[0], r[1]]]);
  is('matrices', 5, [0, 1, 2].reduce((sum, k) =>
    sum + det3(rows.map((row, i) => row.map((v, j) => (j === k ? right[i] : v)))) / det3(rows), 0));

  is('number-theory', 3, ints(2, 10).reduce((a, b) => (a * b) / gcd(a, b)));
  const pairs = ints(1, 5400).map((a) => [90 * a, 486000 / (90 * a)])
    .filter(([a, b]) => Number.isInteger(b) && gcd(a, b) === 90);
  assert.ok(pairs.length);
  for (const [a, b] of pairs) is('number-theory', 4, (a * b) / gcd(a, b));
  is('number-theory', 5, ints(1, 999).filter((n) => n % 4 === 1 && n % 5 === 2 && n % 6 === 3)
    .slice(0, 3).reduce((a, b) => a + b));

  is('similarity', 3, (39 / 3) * 4);
  is('similarity', 4, 305 * 0.625 ** 3);
  // Each square's top left corner is on the line through the first two.
  let [side, left] = [3, 0];
  for (let i = 0; i < 4; i += 1) { left += side; side = 3 + (2 / 3) * left; }
  is('similarity', 5, side);
});

test('the October 2022 answers match the problems', () => {
  const find = (category, points) => topicQuestions(category, points).find((q) => q.id.startsWith('2022-10/')).answer;
  const is = (category, points, value) => {
    const [n, d = 1] = find(category, points).value.split('/').map(Number);
    assert.ok(Math.abs(n / d - value) < 1e-9, `${category} ${points}: ${n / d} should be ${value}`);
  };
  const ints = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

  is('star-operations', 3, 3 * 2020 - 4 * 2022 + 5);
  const squares = new Set();
  for (const a of ints(1, 17)) for (const b of ints(a + 1, 17)) {
    const c = 17 - a - b;
    if (c > b && a * b * c === 144) squares.add(a * a + b * b + c * c);
  }
  assert.equal(squares.size, 1);
  is('star-operations', 4, [...squares][0]);
  const star = (x, y) => Math.abs(x - y) / (x + y);
  is('star-operations', 5, star(2, star(5, star(3, 1))));

  is('inequalities', 3, Math.max(...[27, -27].flatMap((a) => [42, -42].map((b) => a - b))));
  is('inequalities', 4, Math.max(...ints(-99, 99).filter((x) => -3 * (x - 2) - x * (x - 3) < -x * x - 2 * x - 8)));
  assert.equal(find('inequalities', 5).value, '0 < x < 10');
  for (const x of ints(-400, 400).map((k) => k / 16)) {
    assert.equal(Math.abs(x * x - 3 * x - 10) - 5 * x < 10, x > 0 && x < 10, `x = ${x}`);
  }

  is('matrices', 3, (-162 - 30) / -12);
  const [x, y] = find('matrices', 4).value.map(Number);
  assert.ok(Math.abs(0.4 * x + 0.5 * y - 0.3) < 1e-9 && Math.abs(0.3 * x - 0.2 * y - 0.8) < 1e-9);
  // X itself, from the inverse, where the solution shown skips it.
  const X = [[-2 * 3 + 5, -2 * 6 + 12], [1.5 * 3 - 0.5 * 5, 1.5 * 6 - 0.5 * 12]];
  is('matrices', 5, X[0][0] * X[1][1] - X[0][1] * X[1][0]);

  is('number-theory', 3, ints(1, 999).find((n) => n % 13 === 0 && n % 7 === 1));
  is('number-theory', 4, [3, 4, 5, 6, 8, 9, 10, 11, 12].filter((d) => 7021500420 % d === 0).reduce((a, b) => a + b));
  is('number-theory', 5, Number(['1', '12', '123', '1234'].reduce((sum, n, i) => sum + parseInt(n, i + 2), 0).toString(6)));

  is('similarity', 3, (300 / 2.5) * 5.75);
  is('similarity', 4, (5 * 12) / Math.hypot(5, 12)); // twice the area over the hypotenuse
  const [k] = ints(1, 99).filter((v) => 6 * v * (4 * v + 1) === (3 * v + 12) ** 2);
  is('similarity', 5, (20 * 6 * k) / (3 * k + 12));
});

test('the Team Round answers match the problems', () => {
  const answers = (id) => roundQuestions(paperById(id), 'team').map((q) => q.answer);
  const value = (text) => { const [n, d = 1] = text.split('/').map(Number); return n / d; };
  const is = (answer, expected, name) => assert.ok(Math.abs(value(answer.value) - expected) < 1e-9, `${name}: ${expected}`);
  const ints = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const factors = (n) => ints(1, n).filter((d) => n % d === 0).length;
  const primes = ints(2, 200).filter((n) => factors(n) === 2);
  const times = (A, B) => A.map((row) => [0, 1].map((j) => row[0] * B[0][j] + row[1] * B[1][j]));
  const det3 = ([[a, b, c], [d, e, g], [h, i, j]]) => a * (e * j - g * i) - b * (d * j - g * h) + c * (d * i - e * h);

  const first = answers('2021-10');
  assert.equal(first.length, 9);
  is(first[0], (100 - 2 * 26 + 7) / 5, '2021 1');
  const small = ints(1, 19).find((n) => n * (39 - n) === 378);
  is(first[1], 39 - 2 * small, '2021 2');
  const x = primes.filter((p, i) => {
    const reversed = Number([...String(p)].reverse().join(''));
    return p > 9 && p < 100 && reversed !== p && reversed > 9 && primes.includes(reversed)
      && Number.isInteger(Math.sqrt(p + primes[i + 1])) && (p + primes[i + 2]) % 4 === 0;
  });
  assert.equal(x.length, 1);
  is(first[2], primes[primes.indexOf(x[0]) + 3], '2021 3');
  is(first[3], ints(-10, 10).filter((n) => n !== -3 && n !== 2 && 1 / (n + 3) <= 2 / (n - 2)).length, '2021 4');
  const [A, B] = [[[7, 3], [2, 0]], [[1, 4], [-3, 1]]];
  is(first[4], [times(A, B), times(times(A, A), B), times(A, times(B, B))].flat(2).reduce((a, b) => a + b), '2021 5');
  const DE = 100 - 0.8 * 80;
  is(first[5], DE - 0.8 * (80 - DE / 0.8), '2021 6');
  // Where line FD, with F at 12 - 7.2, meets line AC.
  const px = (5 + (3 / 7.2) * 4.8) / (3 / 7.2 + 5 / 12);
  is(first[6], Math.hypot(px, (5 / 12) * px), '2021 7');
  is(first[7], ints(1, 600).find((n) => factors(n) === 10 && factors(n + 1) === 6), '2021 8');
  const e = 1;
  const a = e / (2 / 3 + 2 / 9);
  const back = (v) => (v - e / 3) * 1.5;
  is(first[8], a / back(back(back(a))), '2021 9');

  const second = answers('2022-10');
  assert.equal(second.length, 9);
  is(second[0], [...String(192n ** 3n * 5n ** 19n)].reduce((sum, digit) => sum + Number(digit), 0), '2022 1');
  is(second[1], ints(1, 79).filter((n) => gcd(n, 80) > 1).length, '2022 2');
  is(second[2], primes.filter((p) => p > 25 && p < 75 && (primes.includes(p - 2) || primes.includes(p + 2)))
    .reduce((sum, p) => sum + p, 0), '2022 3');
  is(second[3], (15 * 20) / Math.hypot(15, 20), '2022 4');
  for (const text of second[4].values) {
    const v = value(text);
    assert.ok(Math.abs(det3([[3, v, 1], [-5, 4, -3], [8, 7, v]]) + 8) < 1e-9, `a = ${text}`);
  }
  assert.equal(new Set(second[4].values).size, 2); // a quadratic has no more than two
  is(second[5], Math.sqrt(2 * 32), '2022 6');
  is(second[6], ints(1, 153).filter((n) => (6 * 120 * 5040) % n ** 3 === 0).length, '2022 7');
  const roots = ints(-50, 50).filter((n) => det3([[n - 1, n - 5, n], [2, n + 1, 6], [1, n, n - 2]]) === -32);
  const y = Math.max(...roots) - Math.min(...roots);
  is(second[7], det3([[y + 2, y, -2], [y + 1, 6, y - 1], [3, 2 * y + 2, 1]]), '2022 8');
  let short = 5;
  for (let i = 1; i <= 22; i += 1) short *= [1 / 2, Math.sqrt(3), 2 / Math.sqrt(3)][i % 3];
  is(second[8], short * Math.sqrt(3), '2022 9');
});

// From here on, each paper's answers are worked out in one list, in the order of the paper's questions.
const ints = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const factors = (n) => ints(1, n).filter((d) => n % d === 0).length;
const primes = ints(2, 200).filter((n) => factors(n) === 2);
const sum = (list) => list.reduce((a, b) => a + b, 0);
const det = (M) => (M.length === 1 ? M[0][0]
  : sum(M[0].map((v, j) => (-1) ** j * v * det(M.slice(1).map((row) => row.filter((_, k) => k !== j))))));
const times = (A, B) => A.map((row) => B[0].map((_, j) => sum(row.map((v, k) => v * B[k][j]))));
/** Solves a system with Cramer's rule. */
const solve = (M, right) => M.map((_, k) => det(M.map((row, i) => row.map((v, j) => (j === k ? right[i] : v)))) / det(M));

const below = (a, b) => a < b - 1e-9;
const atMost = (a, b) => a <= b + 1e-9;

/**
 * `worked` has each answer found another way: a number, a list of numbers, a function of the letters in an
 * expression, or for an inequality a test of whether x fits (with below and atMost, so its ends are exact).
 */
function checkPaper(id, worked) {
  const questions = paperQuestions(paperById(id));
  assert.equal(questions.length, worked.length);
  questions.forEach(({ id: name, answer }, i) => {
    const want = worked[i];
    const near = (text, expected, letters = {}) => {
      const value = parseExpression(text).at(letters);
      assert.ok(Math.abs(value - expected) < 1e-9 * Math.max(1, Math.abs(expected)), `${name}: ${text} should be ${expected}`);
    };
    if (answer.type === 'interval') {
      const pieces = parseSet(answer.value);
      const end = ({ value }) => Number(value.n) / Number(value.d);
      const inside = (x) => pieces.some(({ low, high }) => (!low || (low.closed ? atMost : below)(end(low), x))
        && (!high || (high.closed ? atMost : below)(x, end(high))));
      for (const x of ints(-84 * 12, 84 * 50).map((k) => k / 84)) assert.equal(inside(x), want(x), `${name}: x = ${x}`);
    } else if (typeof want === 'function') {
      for (const v of [{ a: 2, b: 3, s: 4, x: 0.3 }, { a: 5, b: 0.5, s: 1.5, x: 0.8 }]) near(answer.value, want(v), v);
    } else {
      const texts = [answer.values || answer.value].flat();
      const wanted = [want].flat();
      assert.equal(texts.length, wanted.length, name);
      texts.forEach((text, k) => near(text, wanted[k]));
    }
  });
}

test('the October 2023 answers match the problems', () => {
  const units = (p, q) => ints(1, q).reduce((n) => (n * p) % 10, 1);
  const BC = 24 / (18 / 24);
  checkPaper('2023-10', [
    3 * (2 * 25 - 36) - 6 * (2 * 16 - 30) ** 2,
    8 * Math.sqrt(64 + 17) + (8 * 4 + Math.sqrt(36 - 20) + 24) ** 2,
    46.08 / (0.6 * 0.8 * 1.2),

    (69 - 8) / 7 - (-69 - 8) / 7,
    Math.max(...ints(11, 12).filter((c) => 29 - c < 19 && 29 - c > 10 && 4 + c > 11 && 4 + c < 20).map((c) => 29 + 4 + c)),
    (x) => below(0, Math.abs((3 * x + 1) * (2 * x - 7))) && atMost(4 / (3 * x + 1), 5 / (2 * x - 7)),

    solve([[3, 4], [5, 8]], [3, 1]),
    sum(times([[5, -2, 4], [-3, 4, -1], [2, 3, -5]], [[3, -2], [2, 5], [-1, 3]]).flat()),
    sum(ints(-99, 99).filter((x) => det([[x + 1, -3, x - 1], [1, 2 * x + 1, 4], [2, -3, x - 2]]) === 21)),

    Number((526).toString(3)),
    sum(ints(2, 9).filter((d) => 243576 % d === 0)),
    sum(ints(2, 12).map((d) => 35786 % d)),

    (13 - 11) * (8 / 5),
    30 * (60 * (60 / 75)) / 75,
    Math.hypot(24, BC - 24) + Math.hypot(18, 24) + Math.hypot(BC, 24 - 18),

    (30 / 3) * 5,
    100 * (1 - 0.9 ** 3),
    2 * Math.hypot(7, 24) ** 2 - 3 * Math.hypot(5, 12),
    // The small cone's own measurements, where the solution shown scales the big one's volume.
    (Math.PI * (5 / 6) ** 2 * Math.sqrt(25 - (5 / 6) ** 2)) / 3 + (2 / 3) * Math.PI * (5 / 6) ** 3,
    sum(solve([[13, -9], [11, -3]], [1, 0])) + sum(solve([[13, -9], [11, -3]], [0, 1])),
    [[28, 72], [54, 14]].flatMap((row) => solve([[2, 5], [-8, 3]], row)).reduce((a, b) => a * b),
    2 * units(2012, 2020) + 3 * units(2013, 2022) + 4 * units(2017, 2021) + 5 * units(2018, 2023),
    (x) => below(0, Math.abs((4 * x - 1) * (2 * x + 5))) && atMost(2 / (2 * x + 5), Math.abs(3 / (4 * x - 1))),
    ints(1, 999).find((n) => factors(n) > 13),
  ]);
});

test('the October 2024 answers match the problems', () => {
  const three = (x, y, z) => x * (y - z);
  const [A, B] = [[[2, 1], [-1, 3], [3, -2]], [[4, -2, 3], [-3, 2, 1]]];
  const [hotDog, popcorn] = solve([[5, 2], [6, 3]], [22.5, 28.5]);
  const left = (60 * 60) / 36;
  const second = (left * left) / 625;
  const third = (36 * 36) / second;
  const at = (a, b) => a * a - a * b;
  checkPaper('2024-10', [
    (16 - 9) ** 2 - (25 - 4) ** 2,
    three(three(three(8, 7, 3), 12, three(4, 2, 6)), 9, 5),
    Math.sqrt(60 * Math.sqrt(36 * Math.sqrt(third * 1296))),

    (x) => below(Math.abs(2 * x + 5), 7),
    (x) => below(0, Math.abs(x - 1)) && below(4, 1 / (x - 1)),
    (x) => below((6 * x * x + 13 * x - 5) / Math.abs(5 * x ** 3 - 10), 0),

    ints(-99, 99).find((x) => det([[8, 3 * x - 6], [7, 2 * x - 1]]) === -1),
    5 * hotDog + 3 * popcorn,
    det(times(A, B)) + det(times(B, A)),

    gcd(gcd(75, 105), 120),
    ints(2, 99).filter((n) => [2, 3, 5, 7].every((d) => n % d)).length,
    Number((parseInt('234', 6) + parseInt('234', 8)).toString(5)),

    6 / 3,
    ({ s }) => 0.3 * s * Math.sin(Math.PI / 3) + 0.7 * s * Math.sin(Math.PI / 3),
    ({ x }) => 1 + (x - 1) * (1 + x), // the height of line BF, from (0, 1) through (1, x), at G

    ({ a, b }) => at(b, at(b, a)),
    solve([[1, 0], [4, -1]], [11, 0])[1],
    sum(ints(10, 99).filter((n) => Math.floor(n / 10) * (n % 10) === Math.floor(n / 10) + (n % 10))),
    (36 * (36 / 40) * 4) / 6,
    ints(-99, 99).find((x) => det([[4, x], [2, 3 * x]]) === det([[3, 4, -1], [0, 8, x], [7, 1, 2]]) + 1),
    ints(1, 999).find((cents) => 2000 + 4 * cents < 1500 + 5.4 * cents) / 100,
    sum(ints(1, 99).map((a) => ints(1, 100 - a).filter((b) => Math.abs((a + 1 / b) / (1 / a + b) - 13) < 1e-9).length)),
    sum(ints(1, 8).map((x) => x * -1 - (x + 1 - x * x))),
    ints(1, 999).find((n) => factors(n) > 13),
  ]);
});

test('the October 2025 answers match the problems', () => {
  const star = (x, y) => 4 * x ** y - 3 * x * y - 2 * y ** x;
  const team = (a, b) => (3 * a * a - b ** 3) / (b * b - a ** 3);
  const m = ints(-9, 9).find((y) => y && Math.abs((-2 / 3) * (3 / 2) ** -2 - (y / 2) ** -3) < 1e-9);
  const small = ints(-99, 99).filter((x) => Math.abs(2 * x - 7) < 10);
  const [x, y, z] = solve([[2, 1, 0], [0, 5, 1], [7, 0, -3]], [3, 67, -18]);
  const ending = (p, q) => ints(1, q).reduce((n) => (n * p) % 10, 1);
  checkPaper('2025-10', [
    star(star(3, 2), 3),
    1 / ((3 / 2) ** -3 + 4 / 9) + 1 / 8,
    8 * m - 4 * m * m + 10 * m ** 3,

    small[0] * small.at(-1),
    (n) => below(16 / 81, (n - 1) ** 4),
    (v) => below(0, Math.abs((2 * v - 1) * (v + 4))) && atMost(v / (v + 4), 5 / (2 * v - 1)),

    solve([[2, -5], [3, 4]], [-33, 8]),
    z - y - x,
    ints(-99, 99).filter((v) => det([[v, -2, 3], [1, 4, v], [-5, -3, v]]) === det([[13 * v, 9], [-8, 2]])).reverse(),

    sum(primes.filter((p) => p < 100 && p % 10 === 9)),
    (parseInt('2344', 5) + parseInt('1432', 5)) % 0b1001,
    (ending(87, 39) + ending(83, 78)) % 10,

    (24 * (5 + 11)) / 15,
    (11 * ((6 * 27) / 9)) / 6 - 11 - 18,
    10 * (12 / 10) ** 3,

    team(team(-1, 2), -3),
    (18 + 24 + 30) * (24 / 18) * (30 / 24),
    Math.min(...ints(1, 5).flatMap((h) => ints(1, 5).map((t) => [h, t, 7 - h - t]))
      .filter((v) => v[2] > 0 && new Set(v).size === 3).map(([h, t, u]) => 49 * h + 7 * t + u)),
    ints(-99, 99).filter((v) => det([[3 * v, 4, -2 * v], [-2, v, -4], [1, 2, -1]]) === 63).reverse(),
    (v) => atMost(Math.abs(3 * v + 5), Math.abs(4 * v - 8)),
    (0.5 * 12 * 12 * Math.sin((2 * Math.PI) / 3)) / (12 * Math.sin(Math.PI / 3)),
    ints(-50, 50).flatMap((a) => ints(-50, 50).map((b) => [a, b]))
      .filter(([a, b]) => det([[a, 2, 1], [-2, 4, -1], [b, 2, 4]]) === det([[-1, b], [15, a]])
        && det([[-8, -4], [a, b]]) - 2.5 * det([[b, a], [6, -2]]) === -72).map(([a, b]) => a * b),
    sum(ints(1, 100).filter((n) => ints(2, 10).every((d) => n % d))),
    (v) => below(0, Math.abs((2 * v - 5) * (3 * v + 7))) && atMost(3 / (2 * v - 5), Math.abs(5 / (3 * v + 7))),
  ]);
});

test('an answer with several values needs all of them', () => {
  const answer = { type: 'values', values: ['2', '2/5'] };
  for (const typed of ['2 or 2/5', '0.4, 2', 'a = 2 or a = 2/5', '2/5 and 2']) assert.equal(checkAnswer(answer, typed), 'right', typed);
  for (const typed of ['2', 'a = .4', '2, 2']) assert.equal(checkAnswer(answer, typed), 'partial', typed);
  for (const typed of ['3', '2 or 3', '2 2/5']) assert.equal(checkAnswer(answer, typed), 'wrong', typed);
  assert.equal(checkAnswer(answer, '2 or'), 'unreadable');
});

test('papers and topics hold the same questions, and every question works', () => {
  const all = PAPERS.flatMap(paperQuestions);
  assert.equal(new Set(all.map((q) => q.id)).size, all.length);
  assert.deepEqual(
    TOPICS.flatMap((t) => topicQuestions(t.id)).map((q) => q.id).sort(),
    all.map((q) => q.id).sort(),
  );
  for (const t of TOPICS) for (const p of POINTS) assert.ok(topicQuestions(t.id, p).length, `${t.id} ${p}`);
  for (const paper of PAPERS) assert.equal(roundsOf(paper).length, Object.keys(paper.rounds).length);
  for (const q of all) {
    assert.equal(checkAnswer(q.answer, answerText(q.answer)), 'right', q.id);
    for (const name of [q.figure, ...q.steps.map((s) => s.figure)]) if (name) assert.match(FIGURES[name](), /^<svg .*aria-label=/);
    for (const text of [q.text, ...q.steps.map((s) => s.body)]) {
      for (const part of textParts(text)) {
        if (part.kind === 'inline' || part.kind === 'display') katex.renderToString(part.text, { throwOnError: true });
        else assert.doesNotMatch(part.text, /[\\{}^_*]/, text);
      }
    }
  }
});

test('progress keeps a question solved without help, and unsolved questions come first', () => {
  assert.deepEqual(cleanProgress({ a: 'solved', b: 'x' }), { a: 'solved' });
  assert.deepEqual(cleanProgress([1]), {});
  assert.deepEqual(markSolved({ a: 'solved' }, 'a', true), { a: 'solved' });
  assert.deepEqual(markSolved({ a: 'helped' }, 'a', false), { a: 'solved' });
  assert.equal(pickQuestion([{ id: 'a' }, { id: 'b' }], { a: 'helped' }).id, 'b');
});

test('a round is scored from its submitted answers, and can be tried again', () => {
  const paper = paperById('2021-10');
  const questions = roundQuestions(paper, 'matrices');
  const key = roundKey(paper, 'matrices');
  let rounds = setAnswer({}, key, 3, '-2.2');
  rounds = setAnswer(rounds, key, 4, '5');
  rounds = setAnswer(rounds, key, 4, null);
  rounds = setAnswer(rounds, key, 4, '39');
  assert.deepEqual(roundState(rounds, key).draft, { 3: '-2.2', 4: '39' });
  assert.equal(meetScore(paper, rounds).submitted, 0);

  rounds = submitRound(rounds, key, '2026-12-22');
  const { score, outOf, marks } = gradeRound(questions, roundState(rounds, key).done.answers);
  assert.deepEqual([score, outOf], [3, 12]);
  assert.deepEqual([3, 4, 5].map((k) => marks[k].result), ['right', 'wrong', 'empty']);

  rounds = setAnswer(startAgain(rounds, key), key, 3, '1');
  assert.equal(meetScore(paper, rounds).score, 3); // the old score stands until the round is submitted again
  assert.equal(meetScore(paper, keepScore(rounds, key)).score, 3);
  assert.equal(meetScore(paper, submitRound(rounds, key, '')).score, 0);
  assert.deepEqual(cleanRounds(JSON.parse(JSON.stringify(rounds))), rounds);
});

test('a meet is scored out of 60 once its five individual rounds are in', () => {
  for (const paper of PAPERS) {
    let rounds = {};
    meetScore(paper, rounds).rounds.forEach((round, i) => {
      assert.equal(meetScore(paper, rounds).complete, false);
      const key = roundKey(paper, round.id);
      for (const q of roundQuestions(paper, round.id)) {
        if (i || q.points !== 5) rounds = setAnswer(rounds, key, q.key, answerText(q.answer));
      }
      rounds = submitRound(rounds, key, '');
    });
    const { complete, score, outOf, submitted } = meetScore(paper, rounds);
    assert.deepEqual([complete, score, outOf, submitted], [true, 55, 60, 5]);
  }
});

test('the Team Round is scored out of 36, apart from the meet', () => {
  for (const paper of PAPERS) {
    const round = roundsOf(paper).at(-1);
    const key = roundKey(paper, round.id);
    const questions = roundQuestions(paper, round.id);
    assert.deepEqual(questions.map((q) => q.key), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
    let rounds = {};
    for (const q of questions.slice(1)) rounds = setAnswer(rounds, key, q.key, answerText(q.answer));
    assert.equal(scoredRound(paper, round, rounds).score, null);
    rounds = submitRound(rounds, key, '');
    const { score, outOf } = scoredRound(paper, round, rounds);
    assert.deepEqual([score, outOf], [33, 36]);
    const meet = meetScore(paper, rounds);
    assert.deepEqual([meet.submitted, meet.score, meet.outOf, meet.team.score, meet.team.outOf], [0, 0, 60, 33, 36]);
  }
  for (const p of POINTS) assert.equal(topicQuestions('team', p).length, 3 * PAPERS.length);
});

test('every Team question is in one of the five categories', () => {
  const groups = teamCategories();
  assert.ok(groups.every(({ topic }) => topic.id !== 'team'));
  assert.deepEqual(groups.map(({ topic, questions }) => [topic.id, questions.length]), [
    ['star-operations', 7], ['inequalities', 7], ['matrices', 10], ['number-theory', 11], ['similarity', 10],
  ]);
  assert.deepEqual(groups.flatMap((g) => g.questions).map((q) => q.id).sort(), topicQuestions('team').map((q) => q.id).sort());
});

test('broken saved rounds are dropped', () => {
  assert.deepEqual(cleanRounds(null), {});
  assert.deepEqual(cleanRounds({ a: 1, b: { draft: { 3: 5, 4: 'x' }, done: 'no', again: true } }), {
    b: { draft: { 4: 'x' }, done: null, again: false },
  });
});
