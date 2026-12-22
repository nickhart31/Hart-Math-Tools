import { test } from 'node:test';
import assert from 'node:assert/strict';
import { X, N, G, solve, writeSide, equationText } from '../site/equation-steps/js/equations.js';
import { KINDS, NUMBERS, LEVELS, DEFAULTS, readChoices, makeEquation } from '../site/equation-steps/js/make.js';
import { term, readings, parseTerm, termText } from '../site/js/lib/terms.js';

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

test('fractions and decimals are worked out exactly', () => {
  const f = solve({ left: [X(2, 3), N(1, 2)], right: [N(5, 6)] });
  assert.equal(f.answerText, '1/2');
  assert.deepEqual(lines(f).slice(0, 7), ['2x/3 + 1/2 = 5/6', '2x/3 + 0 = 1/3', '2x/3 = 1/3', '2x = 1', '1x = 1/2', 'x = 1/2', '(2/3)(1/2) + 1/2 = 5/6']);
  const d = (k, p, q = 1) => ({ k, v: { p, q, d: true } });
  const r = solve({ left: [d('x', 3, 10), d('n', 3, 2)], right: [d('n', 27, 10)] });
  assert.deepEqual(lines(r).slice(0, 5), ['0.3x + 1.5 = 2.7', '0.3x + 0 = 1.2', '0.3x = 1.2', '1x = 4', 'x = 4']);
  assert.deepEqual(r.steps.filter((s) => s.op).map((s) => s.op.text), ['−1.5', '0.3']);
});

test('literal equations are solved for the letter asked for', () => {
  const r = solve({ left: [term('ax', 1), term('b', 1)], right: [term('c', 1)], solveFor: 'x' });
  assert.deepEqual(lines(r), [
    'ax + b = c', 'ax + 0 = c − b', 'ax = c − b', '1x = c/a − b/a', 'x = c/a − b/a', 'a(c/a − b/a) + b = c', 'c − b + b = c', 'c = c',
  ]);
  assert.equal(r.steps.find((s) => s.answer).also, 'x = (c − b)/a');
  assert.match(r.steps.find((s) => s.op?.style === 'den').note, /as long as a is not 0/);
  const p = { left: [term('P', 1)], right: [term('L', 2), term('W', 2)] };
  assert.equal(solve({ ...p, solveFor: 'W' }).answerText, 'P/2 − L');
  assert.throws(() => solve({ left: [term('ax', 1)], right: [term('bx', 1), term('c', 1)], solveFor: 'x' }), /factoring/);
});

test('no solution and infinitely many solutions', () => {
  const none = solve({ left: [X(3), N(5)], right: [X(3), N(9)] });
  assert.deepEqual(lines(none).slice(0, 3), ['3x + 5 = 3x + 9', '0 + 5 = 0 + 9', '5 = 9']);
  assert.equal(none.solution, 'none');
  assert.equal(none.steps.at(-1).verdict, 'No solution');
  const all = solve({ left: [G(2, [X(1), N(3)])], right: [X(2), N(6)] });
  assert.equal(all.solution, 'all');
  assert.match(all.steps.at(-1).note, /6 = 6 is always true/);
});

test('typed terms with two meanings give both', () => {
  const read = (s) => readings(s, ['a', 'b', 'x'], 'x').map((t) => termText(t));
  assert.deepEqual(read('2/3x'), ['2x/3']);
  assert.deepEqual(read('(2/3)x'), ['2x/3']);
  assert.deepEqual(read('5/3a'), ['5a/3', '5/(3a)']);
  assert.deepEqual(read('b/3a'), ['b/(3a)', 'ab/3']);
  assert.deepEqual(read('-b/(3a)'), ['−b/(3a)']);
  assert.deepEqual(read('xba'), ['abx']);
  assert.equal(termText(parseTerm('0.50x')), '0.5x');
  for (const bad of ['.', '1.2.3', '(2/3', 'y', '1/0a', '(1/2)3']) assert.deepEqual(read(bad), [], bad);
});

const kindSets = Array.from({ length: 2 ** KINDS.length - 1 }, (_, n) => KINDS.filter((_, i) => ((n + 1) >> i) & 1).map((k) => k.id));

test('every mix of kinds, number type and level makes equations that check out', () => {
  const rng = seeded(42);
  for (const kinds of kindSets) {
    for (const { id: number } of NUMBERS) {
      for (const { id: level } of LEVELS) {
        for (let i = 0; i < 6; i++) {
          const negatives = i % 2 ? 'off' : 'on';
          const e = makeEquation({ kinds, numbers: [number], level, negatives }, rng);
          const about = `${e.text} (${kinds}, ${number}, ${level}, negatives ${negatives})`;
          const has = (id) => e.steps.some((s) => s.move?.id === id);
          assert.equal(e.text, equationText(e));
          assert.ok(Number.isInteger(e.answer), about);
          assert.equal(e.steps.filter((s) => s.answer).length, 1, about);
          assert.equal(e.steps.at(-1).left.text, e.steps.at(-1).right.text, about);
          assert.equal(e.steps.find((s) => s.answer).left.text, 'x');
          assert.equal(has('distribute'), kinds.includes('distribute'), about);
          assert.equal(has('add-x'), kinds.includes('both-sides'), about);
          if (kinds.includes('like-terms')) assert.ok(has('combine'), about);
          if (number === 'decimals') assert.match(e.text, /\d\.\d/); else assert.doesNotMatch(e.text, /\./);
          if (number === 'fractions') assert.match(e.text, /\/\d/);
          if (negatives === 'off') for (const l of e.steps) assert.doesNotMatch(`${l.left.text}|${l.right.text}`, /(^|\||\()−/, about);
        }
      }
    }
  }
});

test('one-step takes one step, two-step takes two, and both picked gives some of each', () => {
  const rng = seeded(3);
  const count = (e) => e.steps.filter((s) => s.op).length;
  const seen = new Set();
  for (let i = 0; i < 100; i++) {
    const level = LEVELS[i % 3].id;
    assert.equal(count(makeEquation({ kinds: ['one-step'], level }, rng)), 1);
    assert.ok(count(makeEquation({ kinds: ['two-step'], level }, rng)) >= 2);
    seen.add(count(makeEquation({ kinds: ['one-step', 'two-step'], level: 'a' }, rng)));
  }
  assert.deepEqual([...seen].sort(), [1, 2]);
});

test('answers can be fractions when that is allowed', () => {
  const rng = seeded(4);
  for (const { id } of NUMBERS) {
    const answers = Array.from({ length: 40 }, () => makeEquation({ numbers: [id], answers: 'any' }, rng).answer);
    assert.ok(answers.some((a) => !Number.isInteger(a)), id);
  }
});

test('the number of solutions is one that was picked, and needs x on both sides', () => {
  const rng = seeded(5);
  for (const kinds of kindSets.filter((k) => k.includes('both-sides'))) {
    for (const solution of ['none', 'all']) {
      for (const { id: level } of LEVELS) {
        for (const { id: number } of NUMBERS) {
          const e = makeEquation({ kinds, level, numbers: [number], solutions: [solution] }, rng);
          assert.equal(e.solution, solution, e.text);
          const [l, r] = e.text.split(' = ');
          assert.notEqual(l, r);
        }
      }
    }
  }
  assert.equal(makeEquation({ kinds: ['two-step'], solutions: ['none'] }, rng).solution, 'one');
  assert.equal(makeEquation({ kinds: ['both-sides'], variables: 'literal', solutions: ['none'] }, rng).solution, 'one');
});

test('literal equations have several letters, and the answer has none of the one solved for', () => {
  const rng = seeded(6);
  for (const kinds of kindSets) {
    for (const { id: number } of NUMBERS) {
      for (const { id: level } of LEVELS) {
        const e = makeEquation({ kinds, level, numbers: [number], variables: 'literal' }, rng);
        assert.ok(e.letters.length > 1, e.text);
        assert.ok(e.letters.includes(e.solveFor), e.text);
        assert.ok(!e.answerText.includes(e.solveFor), `${e.text}: ${e.answerText}`);
        assert.equal(e.steps.at(-1).done, true);
      }
    }
  }
});

test('saved settings from before are still read', () => {
  assert.deepEqual(readChoices(null), DEFAULTS);
  assert.deepEqual(readChoices({ type: 'like-terms', level: 'medium' }), { ...DEFAULTS, kinds: ['like-terms'], level: 'b' });
  assert.deepEqual(readChoices({ type: 'mixed', level: 'hard' }), { ...DEFAULTS, level: 'c' });
  assert.deepEqual(readChoices({ kinds: ['nope'], numbers: 'integers', solutions: [] }), DEFAULTS);
});

test('a new equation is never the same as the one to avoid', () => {
  const rng = seeded(7);
  let prev = '';
  for (let i = 0; i < 200; i++) {
    const e = makeEquation({ kinds: ['one-step'] }, rng, prev);
    assert.notEqual(e.text, prev);
    prev = e.text;
  }
});
