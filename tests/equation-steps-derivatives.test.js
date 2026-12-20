import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DERIVATIVE_TYPES, combine, derive, multiply, evaluate, writePoly, makeDerivative,
} from '../site/equation-steps/js/derivatives.js';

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

test('every type and level gives the right derivative', () => {
  const rng = seeded(42);
  for (const { id } of DERIVATIVE_TYPES) {
    for (const level of ['easy', 'medium', 'hard']) {
      for (let i = 0; i < 100; i++) {
        const d = makeDerivative(id, level, rng);
        assert.equal(d.type, id);
        const answer = d.steps.at(-1);
        assert.equal(answer.answer, true, d.text);
        for (const x of [0.7, 1.3, 2.1]) {
          if (id === 'power') {
            const want = slope((t) => evaluate(d.f, t), x);
            // the line before any fractions are written holds the plain polynomial
            const got = evaluate(derive(d.f), x);
            assert.ok(close(got, want), `${d.text}: ${got} vs ${want}`);
          } else {
            const fn = id === 'product'
              ? (t) => evaluate(d.f, t) * evaluate(d.g, t)
              : (t) => evaluate(d.f, t) / evaluate(d.g, t);
            const fp = derive(d.f), gp = derive(d.g);
            const got = id === 'product'
              ? evaluate(combine([...multiply(fp, d.g), ...multiply(d.f, gp)]), x)
              : evaluate(combine([...multiply(fp, d.g), ...multiply(d.f, gp).map(([c, e]) => [-c, e])]), x) / evaluate(d.g, x) ** 2;
            if (!Number.isFinite(got)) continue; // x on a pole of the quotient
            assert.ok(close(got, slope(fn, x)), `${d.text}: ${got}`);
          }
        }
        // The answer line matches the combined polynomial.
        if (id === 'product') {
          assert.equal(answer.right.text, writePoly(combine([...multiply(derive(d.f), d.g), ...multiply(d.f, derive(d.g))])).text);
        }
      }
    }
  }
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
