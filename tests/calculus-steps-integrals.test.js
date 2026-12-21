import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeIntegral, xvalue, _test } from '../site/calculus-steps/js/integrals.js';
import { FUNCTION_TYPES } from '../site/calculus-steps/js/functions.js';
import { graphSvg } from '../site/calculus-steps/js/graph.js';
import { hintsFor, taskFor } from '../site/calculus-steps/js/coach.js';

function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const slope = (fn, x, h = 1e-5) => (fn(x + h) - fn(x - h)) / (2 * h);
const close = (a, b, tol = 1e-4) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
// Simpson's rule, to check definite integrals.
function simpson(f, a, b, n = 2000) {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}
const ALL = FUNCTION_TYPES.map((t) => t.id);
const SETS = [ALL, ['x'], ...ALL.filter((k) => k !== 'x').map((k) => [k]), ['x', 'sin', 'cos'], ['tan', 'cot'], ['sec', 'csc'], ['ln', 'e', 'x'], ['log', 'exp']];

test('indefinite: the answer\'s derivative is the integrand', () => {
  const rng = seeded(3);
  for (const fns of SETS) {
    for (const level of ['easy', 'medium', 'hard']) {
      for (let i = 0; i < 25; i++) {
        const d = makeIntegral(level, rng, '', fns, 'indefinite');
        assert.equal(d.steps.at(-1).answer, true);
        assert.match(d.steps.at(-1).right.text, /\+ C$/);
        for (const x of [0.4, 0.9, 1.3]) {
          const want = d.f(x);
          if (!Number.isFinite(want) || Math.abs(want) > 1e5) continue;
          assert.ok(close(slope(d.F, x), want), `${d.text}: ${slope(d.F, x)} vs ${want} at ${x}`);
        }
      }
    }
  }
});

test('definite: the exact answer matches the area', () => {
  const rng = seeded(8);
  for (const fns of SETS) {
    for (const level of ['easy', 'medium', 'hard']) {
      for (let i = 0; i < 25; i++) {
        const d = makeIntegral(level, rng, '', fns, 'definite');
        const [a, b] = d.limits;
        assert.ok(a.v < b.v, d.text);
        const exact = xvalue(d.exact);
        assert.ok(close(exact, d.F(b.v) - d.F(a.v)), `${d.text}: exact ${exact} vs F(b) − F(a)`);
        assert.ok(close(exact, simpson(d.f, a.v, b.v), 1e-6), `${d.text}: exact ${exact} vs ${simpson(d.f, a.v, b.v)}`);
        for (const s of d.steps) assert.doesNotMatch(s.left.text + s.right.text, /undefined|NaN/, d.text);
        const svg = graphSvg(d.f, a.v, b.v, a.text, b.text);
        assert.doesNotMatch(svg, /NaN|undefined|Infinity/, d.text);
        assert.match(taskFor(d), /from .* to /);
        for (let j = 1; j < d.steps.length; j++) {
          const h = hintsFor(d, j);
          assert.equal(h.length, 2);
          assert.match(h[0], /\?/);
        }
      }
    }
  }
});

test('writes exact answers the usual way', () => {
  const { writeExact, R, xadd, Q } = _test;
  assert.equal(writeExact(R(56, 3)).text, '56/3');
  assert.equal(writeExact(xadd({ 'e^2': Q(1) }, R(-1))).text, 'e² − 1');
  assert.equal(writeExact({ 'π^3': Q(13, 54), '√3': Q(3, 2) }).text, '13π³/54 + 3√3/2');
  assert.equal(writeExact({ ln2: Q(3, 2) }).text, '(3/2) ln 2');
  assert.equal(writeExact(xadd(R(2), { '/ln2': Q(-1) })).text, '−1/ln 2 + 2');
});

test('only the chosen functions, and each form', () => {
  const rng = seeded(5);
  for (let i = 0; i < 40; i++) {
    const d = makeIntegral('medium', rng, '', ['cos', 'e'], 'indefinite');
    assert.doesNotMatch(d.steps[0].right.text, /sin|tan|ln|log|x²/, d.text);
    assert.equal(d.limits, null);
  }
});
