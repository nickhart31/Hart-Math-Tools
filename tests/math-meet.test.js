import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkAnswer } from '../site/math-meet/js/lib/answers.js';
import {
  MEETS, POINTS, questionsFor, meetQuestions, pickQuestion,
} from '../site/math-meet/js/lib/library.js';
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
  const answer = (points) => Number(questionsFor(2, 'star-operations', points)[0].answer.value);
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

test('every category has a 3, 4 and 5 point question whose math renders', () => {
  for (const meet of MEETS) {
    for (const c of meet.categories) for (const p of POINTS) assert.ok(questionsFor(meet.number, c.id, p).length, `${c.id} ${p}`);
    const questions = meetQuestions(meet);
    assert.equal(new Set(questions.map((q) => q.id)).size, questions.length);
    for (const q of questions) {
      assert.equal(checkAnswer(q.answer, q.answer.value), 'right');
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
