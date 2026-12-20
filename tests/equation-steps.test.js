import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TYPES, LEVELS, X, N, G, solve, makeEquation, writeSide, equationText } from '../site/equation-steps/js/equations.js';

const lines = (r) => r.steps.map((s) => `${s.left.text} = ${s.right.text}`);

// A small seeded random number generator, so the tests are the same every run.
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('writes sides with real minus signs', () => {
  assert.equal(writeSide([G(3, [X(1), N(-4)]), X(2)]).text, '3(x − 4) + 2x');
  assert.equal(writeSide([N(20), G(-1, [X(1), N(3)])]).text, '20 − (x + 3)');
  assert.equal(writeSide([X(-1), N(-7)]).text, '−x − 7');
  assert.equal(writeSide([X(1, 3)]).text, 'x/3');
});

test('the board example: 3(x − 4) + 2x = 18', () => {
  const r = solve({ left: [G(3, [X(1), N(-4)]), X(2)], right: [N(18)] });
  assert.equal(r.answer, 6);
  assert.deepEqual(lines(r), [
    '3(x − 4) + 2x = 18',
    '3x − 12 + 2x = 18',
    '5x − 12 = 18',
    '5x + 0 = 30',
    '5x = 30',
    '1x = 6',
    'x = 6',
    '3(6 − 4) + 2(6) = 18',
    '3(2) + 12 = 18',
    '6 + 12 = 18',
    '18 = 18',
  ]);
  const ops = r.steps.filter((s) => s.op).map((s) => s.op.text);
  assert.deepEqual(ops, ['+12', '5']);
  // + and − get a dotted line; a division is a fraction bar with the number under it.
  assert.deepEqual(r.steps.filter((s) => s.op).map((s) => s.op.style), ['op', 'den']);
  // The tidied lines come under a dotted line, apart from 1x to x.
  assert.deepEqual(r.steps.map((s) => !!s.sep), [false, false, false, false, true, false, false, false, false, false, false]);
  assert.equal(r.steps[6].answer, true);
  assert.equal(r.steps.at(-1).done, true);
  assert.match(r.steps[1].note, /Distribute the 3/);
  assert.equal(r.steps[2].note, 'Combine like terms');
});

test('variables on both sides go to the bigger coefficient, then x is written first', () => {
  const r = solve({ left: [X(5), N(-15)], right: [X(9), N(-27)] });
  assert.equal(r.answer, 3);
  assert.deepEqual(r.steps.filter((s) => s.op).map((s) => s.op.text), ['−5x', '+27', '4']);
  assert.deepEqual(lines(r).slice(0, 10), [
    '5x − 15 = 9x − 27', '0 − 15 = 4x − 27', '−15 = 4x − 27', '12 = 4x + 0', '12 = 4x', '3 = 1x', '3 = x', 'x = 3',
    '5(3) − 15 = 9(3) − 27', '15 − 15 = 27 − 27',
  ]);
});

test('negative coefficients and x/3 terms', () => {
  const a = solve({ left: [N(15), X(-2)], right: [N(7)] });
  assert.equal(a.answer, 4);
  assert.deepEqual(a.steps.filter((s) => s.op).map((s) => s.op.text), ['−15', '−2']);
  const b = solve({ left: [X(1, 3), N(4)], right: [N(9)] });
  assert.equal(b.answer, 15);
  assert.deepEqual(b.steps.filter((s) => s.op).map((s) => s.op.text), ['−4', '×3']);
  assert.deepEqual(lines(b).slice(0, 5), ['x/3 + 4 = 9', 'x/3 + 0 = 5', 'x/3 = 5', '1x = 15', 'x = 15']);
  const c = solve({ left: [G(-2, [X(1), N(-3)])], right: [N(14)] });
  assert.equal(c.answer, -4);
  assert.equal(c.steps[1].left.text, '−2x + 6');
});

test('every kind and level makes equations whose steps check out', () => {
  const rng = seeded(42);
  for (const t of TYPES) {
    for (const l of LEVELS) {
      for (let i = 0; i < 150; i++) {
        const e = makeEquation(t.id, l.id, rng);
        if (t.id !== 'mixed') assert.equal(e.type, t.id);
        assert.ok(Number.isInteger(e.answer), e.text);
        assert.equal(e.text, equationText(e));
        assert.equal(e.steps.filter((s) => s.answer).length, 1, e.text);
        const last = e.steps.at(-1);
        assert.equal(last.done, true);
        assert.equal(last.left.text, last.right.text, e.text);
        // The answer line reads x = answer.
        const ans = e.steps.find((s) => s.answer);
        assert.equal(ans.left.text, 'x');
        assert.equal(ans.right.text, String(e.answer).replace('-', '−'));
        if (l.id === 'easy') assert.ok(e.answer > 0, e.text);
      }
    }
  }
});

test('a new equation is never the same as the one to avoid', () => {
  const rng = seeded(7);
  let prev = '';
  for (let i = 0; i < 200; i++) {
    const e = makeEquation('two-step', 'easy', rng, prev);
    assert.notEqual(e.text, prev);
    prev = e.text;
  }
});
