import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkAnswer } from '../site/math-meet/js/lib/answers.js';
import {
  MEETS, POINTS, questionsFor, meetQuestions, pickQuestion,
} from '../site/math-meet/js/lib/library.js';
import { FIGURES } from '../site/math-meet/js/figures.js';
import { cleanProgress, markSolved } from '../site/math-meet/js/lib/progress.js';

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

test('the answers match the problems, worked out again here', () => {
  const answer = (points) => Number(questionsFor(1, 'star-operations', points)[0].answer.value);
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
  const answer = (category, points) => questionsFor(1, category, points)[0].answer;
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

test('every category has a 3, 4 and 5 point question whose math renders', () => {
  for (const meet of MEETS) {
    for (const c of meet.categories) for (const p of POINTS) assert.ok(questionsFor(meet.number, c.id, p).length, `${c.id} ${p}`);
    const questions = meetQuestions(meet);
    assert.equal(new Set(questions.map((q) => q.id)).size, questions.length);
    for (const q of questions) {
      assert.equal(checkAnswer(q.answer, q.answer.value), 'right');
      for (const name of [q.figure, ...q.steps.map((s) => s.figure)]) if (name) assert.match(FIGURES[name](), /^<svg .*aria-label=/);
      for (const text of [q.text, ...q.steps.map((s) => s.body)]) {
        assert.equal((text.match(/\$/g) || []).length % 2, 0, text);
        for (const [, a, b] of text.matchAll(/\$\$([^$]+)\$\$|\$([^$]+)\$/g)) katex.renderToString(a || b, { throwOnError: true });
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
