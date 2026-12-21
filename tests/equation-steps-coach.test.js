import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TYPES, LEVELS, makeEquation } from '../site/equation-steps/js/equations.js';
import { DERIVATIVE_TYPES, makeDerivative } from '../site/equation-steps/js/derivatives.js';
import { hintsFor, taskFor, greeting, cheer } from '../site/equation-steps/js/coach.js';

function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const problems = [];
const rng = seeded(7);
for (const level of LEVELS.map((l) => l.id)) {
  for (const { id } of TYPES) for (let i = 0; i < 40; i++) problems.push(makeEquation(id, level, rng));
  for (const { id } of DERIVATIVE_TYPES) for (let i = 0; i < 40; i++) problems.push(makeDerivative(id, level, rng));
}

test('every step after the first says which move it is', () => {
  for (const eq of problems) {
    eq.steps.slice(1).forEach((s, i) => assert.ok(s.move?.id, `${eq.text}, step ${i + 1}: ${s.note}`));
  }
});

test('Delta has a question, then the move, for every step', () => {
  for (const eq of problems) {
    for (let i = 1; i < eq.steps.length; i++) {
      const hints = hintsFor(eq, i);
      assert.equal(hints.length, 2, eq.text);
      assert.match(hints[0], /\?/, `the first hint is a question: ${hints[0]}`);
      for (const h of hints) {
        assert.ok(h.length > 10, h);
        assert.doesNotMatch(h, /undefined|NaN|\[object/, h);
      }
    }
    assert.deepEqual(hintsFor(eq, eq.steps.length), []);
  }
});

test('hints name the actual numbers', () => {
  const eq = makeEquation('two-step', 'easy', seeded(3));
  const add = eq.steps.findIndex((s) => s.move?.id === 'add');
  const n = Math.abs(eq.steps[add].move.n);
  assert.match(hintsFor(eq, add)[1], new RegExp(`(Subtract|Add) ${n}`));
});

test('the task, greeting and cheers', () => {
  const eq = makeEquation('mixed', 'easy', seeded(5));
  assert.equal(taskFor(eq), 'Solve for x.');
  assert.equal(taskFor(makeDerivative('power', 'easy', seeded(1))), 'Find the derivative of f(x).');
  assert.equal(taskFor(makeDerivative('quotient', 'easy', seeded(1))), 'Find the derivative of h(x).');
  assert.match(greeting(eq, seeded(2)), /Hint/);
  const answer = eq.steps.findIndex((s) => s.answer);
  assert.match(cheer(eq, answer, false, seeded(1)), /answer/);
  assert.match(cheer(eq, eq.steps.length - 1, false, seeded(1)), /match|checks/i);
});
