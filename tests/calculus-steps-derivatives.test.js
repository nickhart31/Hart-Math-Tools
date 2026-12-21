import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DERIVATIVE_TYPES, combine, derive, multiply, evaluate, writePoly, makeDerivative,
} from '../site/calculus-steps/js/derivatives.js';
import { FUNCTION_TYPES, term, writeTerms, deriveTerms, derivativeRule } from '../site/calculus-steps/js/functions.js';

function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A numeric derivative, to check the written answers against.
const slope = (fn, x, h = 1e-5) => (fn(x + h) - fn(x - h)) / (2 * h);
const close = (a, b) => Math.abs(a - b) <= 1e-4 * Math.max(1, Math.abs(a), Math.abs(b));

test('writes polynomials with superscripts and real minus signs', () => {
  assert.equal(writePoly([[3, 4], [-5, 2], [1, 1], [-7, 0]]).text, '3x⁴ − 5x² + x − 7');
  assert.equal(writePoly([[-1, 3], [4, -2]]).text, '−x³ + 4x⁻²');
  assert.equal(writePoly([[4, -2]], { fraction: true }).text, '4/x²');
});

test('polynomial helpers', () => {
  assert.deepEqual(combine([[2, 1], [3, 2], [5, 1], [-3, 2]]), [[7, 1]]);
  assert.deepEqual(derive([[3, 4], [7, 1], [2, 0], [4, -2]]), [[12, 3], [7, 0], [-8, -3]]);
  assert.deepEqual(multiply([[2, 1], [1, 0]], [[3, 1], [-4, 0]]), [[6, 2], [-8, 1], [3, 1], [-4, 0]]);
});

test('the product rule, written out', () => {
  const rng = seeded(1);
  const d = makeDerivative('product', 'hard', rng);
  const names = d.steps.map((s) => s.left.text);
  assert.deepEqual(names.slice(0, 6), ['h(x)', '(fg)′', 'f', 'f′', 'g', 'g′']);
  assert.match(d.steps[6].note, /f′g \+ fg′/);
  assert.equal(d.steps.filter((s) => s.answer).length, 1);
  assert.equal(d.steps.at(-1).answer, true);
  assert.equal(d.steps.at(-1).left.text, 'h′(x)');
});

const ALL = FUNCTION_TYPES.map((t) => t.id);
// The boxed answer against a numeric derivative of the problem, at a few x (where both are defined).
function checkAnswer(d) {
  const answer = d.steps.at(-1);
  assert.equal(answer.answer, true, d.text);
  assert.equal(d.steps.filter((s) => s.answer).length, 1, d.text);
  for (const x of [0.7, 1.3, 2.1]) {
    const want = slope(d.value, x);
    const got = d.derivative(x);
    if (!Number.isFinite(got) || !Number.isFinite(want) || Math.abs(d.value(x)) > 1e6) continue;
    assert.ok(close(got, want), `${d.text}: ${got} vs ${want} at ${x}`);
  }
  for (const s of d.steps) assert.doesNotMatch(s.right.text + s.left.text, /undefined|NaN/, d.text);
}

test('every type and level gives the right derivative (powers of x)', () => {
  const rng = seeded(42);
  for (const { id } of DERIVATIVE_TYPES) {
    for (const level of ['easy', 'medium', 'hard']) {
      for (let i = 0; i < 100; i++) {
        const d = makeDerivative(id, level, rng);
        assert.equal(d.type, id);
        checkAnswer(d);
      }
    }
  }
});

test('with logs, exponentials and trig, every answer is right', () => {
  const rng = seeded(11);
  const sets = [ALL, ALL.filter((k) => k !== 'x'), ...ALL.map((k) => [k]), ['x', 'sin'], ['e', 'ln'], ['tan', 'sec'], ['log', 'exp']];
  for (const fns of sets) {
    for (const id of ['basic', 'product', 'quotient']) {
      for (const level of ['easy', 'medium', 'hard']) {
        for (let i = 0; i < 30; i++) checkAnswer(makeDerivative(id, level, rng, '', fns));
      }
    }
  }
});

test('the problems only use the chosen functions', () => {
  const rng = seeded(4);
  for (let i = 0; i < 50; i++) {
    const d = makeDerivative('product', 'medium', rng, '', ['sin', 'e']);
    assert.doesNotMatch(d.steps[0].right.text, /ln|log|cos|tan|sec|csc|cot|\d+ˣ/, d.text);
    assert.match(d.steps[0].right.text, /sin|eˣ/);
  }
});

test('writes functions the usual way', () => {
  const t = [term(3, 'x', 2), term(2, 'sin'), term(-4, 'ln'), term(5, 'exp', 1, 2), term(1, 'log', 1, 3), term(-1, 'sec'), term(7, 'e')];
  assert.equal(writeTerms(t).text, '3x² + 2 sin x − 4 ln x + 5·2ˣ + log₃ x − sec x + 7eˣ');
  assert.equal(writeTerms(deriveTerms(t)).text, '6x + 2 cos x − 4/x + 5·2ˣ ln 2 + 1/(x ln 3) − sec x tan x + 7eˣ');
  for (const [f, want] of [['tan', 'sec²x'], ['cot', '−csc²x'], ['csc', '−csc x cot x'], ['cos', '−sin x']]) {
    assert.equal(derivativeRule(f).right.text, want);
  }
  assert.equal(derivativeRule('exp').right.text, 'bˣ ln b');
  assert.equal(derivativeRule('log').right.text, '1/(x ln b)');
});

test('a new problem is never the same as the one to avoid', () => {
  const rng = seeded(9);
  let prev = '';
  for (let i = 0; i < 100; i++) {
    const d = makeDerivative('quotient', 'easy', rng, prev);
    assert.notEqual(d.text, prev);
    prev = d.text;
  }
});
