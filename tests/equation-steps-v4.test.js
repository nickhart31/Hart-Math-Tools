import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { solveSteps, makeStep, fractionProblem, branchAfter, solvedState, canDropSigns, factored, signsDropped, signsWritten } from '../site/equation-steps-v4/js/steps.js';
import { choices, sameLine } from '../site/equation-steps-v4/js/choices.js';
import { X, N, G } from '../site/equation-steps-v4/js/equations.js';
import { KINDS, LEVELS, NUMBERS, makeEquation } from '../site/equation-steps-v4/js/make.js';
import { hintsFor, greeting, answerPick, answerEarly, praiseFor, solvedWords, plain, keepSigns } from '../site/equation-steps-v4/js/coach.js';
import { sideText, term } from '../site/js/lib/terms.js';

function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The value of a side when x is a number (one-variable equations only).
const val = (t, x) => (t.k === 'g'
  ? (t.v.p / t.v.q) * t.items.reduce((s, i) => s + val(i, x), 0)
  : (t.v.p / t.v.q) * (t.k === 'n' ? 1 : x));
const side = (s, x) => s.reduce((a, t) => a + val(t, x), 0);
const answerOf = (steps) => {
  const st = steps.filter((s) => s.after).at(-1).after;
  return `${sideText(st.L)} = ${sideText(st.R)}`;
};

// Hart's two worked examples.
const example1 = { left: [X(3), G(4, [N(2), X(-3)])], right: [X(12), G(-3, [X(1), N(1)])], solveFor: 'x' };
const example2 = { left: [G(term('n', 2, 3), [X(1), N(-3)]), N(1, 2)], right: [X(1, 4), N(1)], solveFor: 'x' };

test('the first worked example: 3x + 4(2 − 3x) = 12x − 3(x + 1)', () => {
  const steps = solveSteps(example1);
  assert.deepEqual(steps.map((s) => s.id), ['distribute', 'combine', 'add-x', 'add', 'div', 'flip', 'check']);
  assert.equal(answerOf(steps), 'x = 11/18');
  const html = steps[0].lines.map((l) => l.l + l.r).join(' ');
  assert.match(html, /data-ring="m"/, 'the multiplier is circled');
  assert.match(html, /data-arrows=/, 'with arrows to the terms inside');
  assert.match(html, /v4-neg/, 'a negative product is coloured');
  // Adding 9x to both sides: the −9x and the +9x under it are slashed, and the 0 is shown, then dropped.
  const add = steps[2];
  assert.equal(add.title, 'Add 9<i class="es-var">x</i> to both sides');
  assert.match(add.lines[0].l, /v4-slash/);
  assert.match(add.lines[1].l, /v4-slash/);
  assert.equal(sideText(add.lines.at(-2).terms.L), '0 + 8');
  assert.equal(sideText(add.lines.at(-1).terms.L), '8');
  assert.ok(steps.at(-1).lines.at(-1).done, 'the check ends with a tick');
});

test('the fractions example, cleared and kept, gives x = 6', () => {
  const cleared = solveSteps(example2, 'clear');
  assert.deepEqual(cleared.map((s) => s.id), ['distribute', 'clear', 'combine', 'add-x', 'add', 'div', 'check']);
  assert.equal(sideText(cleared[1].after.L), '8x − 24 + 6');
  assert.equal(cleared[1].lcd, 12);
  // Clearing: first 12 in front of every term, then a line with what divides out crossed out.
  const [, first, second] = cleared[1].lines;
  assert.doesNotMatch(first.l, /v4-cancel/);
  assert.match(second.l, /v4-cancel/);
  assert.equal(answerOf(cleared), 'x = 6');
  const kept = solveSteps(example2, 'keep');
  assert.deepEqual(kept.map((s) => s.id), ['distribute', 'combine', 'add-x', 'add', 'recip', 'check']);
  assert.equal(sideText(kept[3].after.L), '5x/12');
  assert.equal(answerOf(kept), 'x = 6');
  assert.ok(fractionProblem(example2));
  assert.ok(!fractionProblem(example1), 'an answer of 11/18 is not a fractions problem');
});

test('switching from keeping the fractions to clearing them works after any step', () => {
  for (let at = 0; at <= 5; at++) {
    const steps = solveSteps(example2, 'keep', at);
    assert.equal(answerOf(steps), 'x = 6', `switching after step ${at}`);
  }
  const kept = solveSteps(example2, 'keep');
  assert.equal(branchAfter(kept[1]).lcd, 12);
  assert.equal(branchAfter(kept.at(-2)), null, 'no branch once x is alone');
});

const problems = [];
const rng = seeded(11);
for (const level of LEVELS.map((l) => l.id)) {
  for (const kinds of [...KINDS.map((k) => [k.id]), KINDS.slice(1).map((k) => k.id)]) {
    for (const { id: number } of NUMBERS) {
      for (const variables of ['one', 'literal']) {
        for (let i = 0; i < 4; i++) {
          problems.push(makeEquation({ kinds, level, numbers: [number], variables, solutions: ['one', 'none', 'all'], answers: 'any' }, rng));
        }
      }
    }
  }
}

test('every problem comes out the same as the first Equation Steps, on both paths', () => {
  for (const eq of problems) {
    for (const path of ['clear', 'keep']) {
      const steps = solveSteps(eq, path);
      if (eq.solution === 'one') assert.equal(answerOf(steps), `${eq.solveFor} = ${eq.answerText}`, `${eq.text} (${path})`);
      else assert.equal(steps.at(-1).solution, eq.solution, `${eq.text} (${path})`);
    }
  }
});

test('every line of the work is still true at the answer', () => {
  for (const eq of problems.filter((p) => !p.literal && p.solution === 'one')) {
    const x = eq.answer;
    for (const path of ['clear', 'keep']) {
      for (const s of solveSteps(eq, path)) {
        for (const ln of s.lines.filter((l) => l.terms)) {
          const l = side(ln.terms.L, x);
          const r = side(ln.terms.R, x);
          assert.ok(Math.abs(l - r) < 1e-6 * (1 + Math.abs(l)), `${eq.text}, ${s.id}: ${sideText(ln.terms.L)} = ${sideText(ln.terms.R)}`);
        }
      }
    }
  }
});

test('each step has a title, a short summary, details, and two hints', () => {
  for (const eq of problems.slice(0, 80)) {
    for (const s of solveSteps(eq, 'keep')) {
      assert.ok(s.title && s.summary && s.label, `${eq.text}, ${s.id}`);
      assert.ok(plain(s.summary).length < 200, `${eq.text}, ${s.id}: a summary is short`);
      assert.ok(Array.isArray(s.details));
      assert.equal(hintsFor(s).length, 2, `${eq.text}, ${s.id}`);
    }
  }
});

// Goes through a problem at a support level, taking a good move each time. visit(choices, state) checks each step.
function walk(eq, support, r, used, visit) {
  let st = { L: eq.left, R: eq.right };
  const v = eq.solveFor;
  for (let n = 0; n < 14 && !solvedState(st, v); n++) {
    const opts = choices(eq, st, support, { used, rng: r });
    visit(opts, st);
    // Take a good move other than the first one now and then, so other paths get tested too.
    const good = opts.flatMap((o) => (o.kind === 'ask' ? o.ask.options : [o])).filter((o) => o.kind === 'good');
    assert.ok(good.length, `${eq.text}, ${support}: a good move`);
    const pick = good[Math.floor(r() * good.length)];
    assert.ok(makeStep(st, v, pick.move), `${eq.text}: ${pick.label}`);
    st = pick.step.after;
  }
  assert.ok(solvedState(st, v), `${eq.text}: good moves get to the answer`);
}
const said = (o) => plain(o.label).replace(/\s+/g, ' ');

test('support levels A and B: always four different moves, with right ones and mistakes', () => {
  const r = seeded(5);
  const used = new Map();
  for (const support of ['a', 'b']) {
    for (const eq of problems) {
      walk(eq, support, r, used, (opts, st) => {
        const at = `${support}: ${sideText(st.L)} = ${sideText(st.R)}`;
        assert.deepEqual(opts.map((o) => o.key), ['A', 'B', 'C', 'D'], at);
        assert.equal(new Set(opts.map(said)).size, 4, `${at}: no move twice`);
        assert.ok(opts.some((o) => o.kind === 'wrong'), `${at}: a mistake`);
        assert.ok(opts.every((o) => o.kind === 'good' || o.why), at);
        for (const o of opts) assert.equal(/ to get /.test(said(o)), support === 'a', `${at}: ${said(o)}`);
      });
    }
  }
});

test('what a Level A choice says it gives is true for the moves that are allowed, and never for a mistake', () => {
  const r = seeded(11);
  for (const eq of problems) {
    walk(eq, 'a', r, new Map(), (opts, st) => {
      for (const o of opts) {
        const { state } = o.result;
        if (state) assert.equal(sameLine(state, st), o.kind !== 'wrong', `${sideText(st.L)} = ${sideText(st.R)}: ${said(o)}`);
        if (o.step) assert.ok(sameLine(o.step.after, st), said(o));
      }
    });
  }
});

test('the mistakes keep changing from step to step', () => {
  const r = seeded(3);
  const used = new Map();
  for (const eq of problems.slice(0, 40)) walk(eq, 'a', r, used, () => {});
  assert.ok(used.size >= 15, `${used.size} kinds of mistake`);
  // The same step twice in a row gives different choices.
  const eq = { solveFor: 'x' };
  const st = { L: [G(-10, [X(1), N(-24)]), X(-12), N(36)], R: [X(6), N(24)] };
  const seen = new Map();
  const sets = Array.from({ length: 6 }, () => choices(eq, st, 'a', { used: seen, rng: r }).map(said).sort().join('|'));
  assert.ok(new Set(sets).size >= 4);
});

test('support level C: the same list on every step, with no "it is solved"', () => {
  const r = seeded(7);
  const list = ['Distribute', 'Combine like terms', 'Clear the fractions', 'Add to both sides', 'Subtract from both sides', 'Multiply both sides', 'Divide both sides'];
  for (const eq of problems) {
    walk(eq, 'c', r, new Map(), (opts, st) => {
      const at = `${sideText(st.L)} = ${sideText(st.R)}`;
      assert.deepEqual(opts.map(said), list, at);
      for (const o of opts) {
        if (o.kind !== 'ask') { assert.ok(o.step || o.why, `${at}: ${said(o)}`); continue; }
        assert.ok(o.ask.options.length >= 1 && o.ask.options.length <= 8, `${at}: ${said(o)} has ${o.ask.options.length}`);
        assert.equal(new Set(o.ask.options.map(said)).size, o.ask.options.length, `${at}: ${said(o)}, no amount twice`);
        // Doing the same to both sides is never called wrong.
        for (const q of o.ask.options) {
          assert.ok(['good', 'meh', 'early'].includes(q.kind) && q.tag && q.key, `${at}: ${q.tag}`);
          if (q.step) assert.ok(sameLine(q.step.after, st), `${at}: ${q.tag}`);
          else assert.ok(q.why, `${at}: ${q.tag}`);
        }
      }
    });
  }
  // Every right move is accepted: here x can go to either side, and either constant can be moved after.
  const ask = (st, type) => choices({ solveFor: 'x' }, st, 'c').find((o) => o.type === type).ask.options;
  const st = { L: [X(-22), N(276)], R: [X(6), N(24)] };
  assert.equal(ask(st, 'ask-add').find((o) => said(o) === '22x').kind, 'good');
  assert.equal(ask(st, 'ask-subtract').find((o) => said(o) === '6x').kind, 'good');
  assert.equal(ask(st, 'ask-add').find((o) => said(o) === '24').kind, 'meh');
  const last = { L: [X(-7)], R: [N(21)] };
  assert.equal(ask(last, 'ask-divide').find((o) => said(o) === '−7').kind, 'good');
  assert.equal(ask(last, 'ask-divide').find((o) => said(o) === '7').kind, 'early');
});

test('Delta: hello, answers to picks, and fractions as a/b', () => {
  const first = solveSteps(example2)[0];
  assert.match(greeting(example2, first, 'pick', true, () => 0), /Pick a move/);
  assert.match(greeting(example2, first, 'read', true, () => 0), /keep them, or clear them/);
  assert.match(answerPick({ kind: 'wrong', why: 'Both sides.' }, []), /Pick again/);
  assert.match(answerEarly({ why: 'Allowed.' }), /Pick another move/);
  assert.match(answerPick({ kind: 'meh', why: 'Allowed.' }, []), /Undo/);
  assert.equal(plain('Add <span class="es-frac"><span>3</span><span>2</span></span> to both sides'), 'Add 3/2 to both sides');
});

test('the ring holds the one sign in front of the parentheses', () => {
  const words = (h) => h.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  const [plus] = solveSteps({ left: [X(8), N(30), G(2, [X(2), N(30)])], right: [N(73)], solveFor: 'x' });
  assert.equal(words(plus.lines[0].l), '8x + 30 +2(2x + 30)');
  assert.match(plus.lines[0].l, /data-ring="m"[^>]*>\+2</);
  const [minus] = solveSteps(example1);
  assert.equal(words(minus.lines[0].l), '3x +4(2 − 3x)');
  assert.equal(words(minus.lines[0].r), '12x −3(x + 1)');
  const [first] = solveSteps({ left: [G(-2, [X(1), N(1)]), N(5)], right: [N(9)], solveFor: 'x' });
  assert.equal(words(first.lines[0].l), '−2(x + 1) + 5');
});

test('sign rules start hidden, each with a result to tap', () => {
  const all = [...solveSteps(example1), ...solveSteps(example2, 'clear')].flatMap((s) => s.lines).map((l) => `${l.l ?? ''}${l.r ?? ''}${l.wide ?? ''}`).join('');
  const rules = all.match(/<span class="v4-why"[^>]*>[−+] [×÷]/g);
  assert.ok(rules.length > 4);
  assert.ok(rules.every((r) => r.includes(' hidden')));
  assert.equal(all.match(/class="v4-res v4-signs" aria-expanded="false"/g).length, rules.length);
});

test('distributing and combining are worked out in a full line, with a + between like terms', () => {
  const [first, second] = solveSteps({ left: [G(-10, [X(1), N(-24)]), X(-12), N(36)], right: [X(6), N(24)], solveFor: 'x' });
  assert.deepEqual(first.lines.map((l) => l.kind), ['eq', 'prod', 'eq']);
  assert.deepEqual(second.lines.map((l) => l.kind), ['eq', 'prod', 'prod', 'eq']);
  assert.match(plain(first.lines[1].l), /^\(−10\)\(\+1x\)/, 'x is written with its 1');
  assert.equal(plain(first.lines[1].r), '6x + 24', 'the side with nothing to multiply is written too');
  assert.match(plain(second.lines[1].l), /^\(−10x \+ −12x\) \+ \(\+240 \+ \+36\)$/, 'every sign first, with no answers yet');
  assert.match(plain(second.lines[2].l), /^\(−10x \+ \(−12x\)\)/);
  assert.match(plain(second.lines[2].l), /\(240 \+ 36\)/);
  for (const line of [1, 2]) assert.equal(plain(second.lines[line].r), '6x + 24');
});

test('a plain x is multiplied as 1x, and −x as −1x', () => {
  const step = (g) => solveSteps({ left: [g], right: [N(5)], solveFor: 'x' })[0];
  const [plus, minus] = [step(G(-10, [X(1), N(-24)])), step(G(3, [N(4), X(-1)]))];
  assert.match(plain(plus.lines[1].l), /\(−10\)\(\+1x\).*\(−10\)\(−24\)/);
  assert.match(plain(minus.lines[1].l), /\(\+3\)\(\+4\).*\(\+3\)\(−1x\)/);
  assert.match(plus.details.map(plain).join(' '), /\(−10\)\(\+1x\) = −10x/, 'the notes match the board');
  assert.equal(plain(plus.lines.at(-1).l), '−10x + 240');
  assert.equal(plain(step(G(1, [X(1), N(2)])).lines.at(-1).l), 'x + 2', 'the 1 is only in the products');
});

test('clearing fractions multiplies a plain x as 1x too', () => {
  const clear = (value) => solveSteps({ left: [X(value), N(1, 2)], right: [N(5)], solveFor: 'x' }, 'clear').find((s) => s.id === 'clear');
  assert.match(plain(clear(1).lines[1].l), /^\(\+2\)\(\+1x\)/);
  const minus = clear(-1);
  for (const line of [1, 2]) assert.match(plain(minus.lines[line].l), /^\(\+2\)\(−1x\)/);
  assert.equal(plain(minus.lines.at(-1).l), '−2x + 1');
});

test('the notes for clearing fractions work out one term for each denominator, and one negative', () => {
  const clear = (left, right) => solveSteps({ left, right, solveFor: 'x' }, 'clear').find((s) => s.id === 'clear').details.map(plain);
  const notes = clear([X(-1, 4), N(1, 2), N(-3)], [X(-1), N(-5, 4)]);
  assert.deepEqual(notes.slice(3), [
    '4 ÷ 4 = 1, so 4 · x/4 = 1 · 1x = x.',
    '4 ÷ 2 = 2, so 4 · 1/2 = 2 · 1 = 2.',
    '(+4)(−3) = −12: positive times negative is negative.',
  ]);
});

test('adding or subtracting on both sides shows the scratch work for each side', () => {
  const work = (left, right) => {
    const step = solveSteps({ left, right, solveFor: 'x' }, 'keep')[0];
    const at = step.lines.findIndex((l) => l.kind === 'op') + 1;
    return [step.lines[at].kind, plain(step.lines[at].l), plain(step.lines[at].r)];
  };
  assert.deepEqual(work([N(-14)], [X(2), N(2)]), ['sum', '−14 − 2 = −16', '2 − 2 = 0']);
  assert.deepEqual(work([X(3), N(-5)], [N(7)]), ['sum', '−5 + 5 = 0', '7 + 5 = +12']);
  assert.deepEqual(work([X(5)], [X(2), N(12)]), ['sum', '5x − 2x = +3x', '2x − 2x = 0']);
  assert.deepEqual(work([X(1), N(-2)], [N(1, 2)]), ['side', '−2 + 2 = 0', '1/2 + 2 = 1/2 + 4/2 = +5/2']);
  assert.deepEqual(work([X(4)], [X(2), N(8)]).slice(1), ['4x − 2x = +2x', '2x − 2x = 0']);
});

test('like terms are written with every sign, then only the signs they need', () => {
  const cases = [
    [[8, 3], '+8x + +3x', '8x + 3x'],
    [[8, -3], '+8x + −3x', '8x − 3x'],
    [[3, -8], '+3x + −8x', '3x + (−8x)'],
    [[5, -5], '+5x + −5x', '5x + (−5x)'],
    [[-3, 8], '−3x + +8x', '−3x + 8x'],
    [[-8, 3], '−8x + +3x', '−8x + 3x'],
    [[-8, -3], '−8x + −3x', '−8x + (−3x)'],
    [[8, -3, -9], '+8x + −3x + −9x', '8x − 3x + (−9x)'],
    [[-3, 8, -2], '−3x + +8x + −2x', '−3x + 8x − 2x'],
  ];
  for (const [values, every, needed] of cases) {
    const terms = values.map((n) => X(n));
    assert.equal(plain(signsWritten(terms)), every);
    assert.equal(plain(signsDropped(terms)), needed);
    assert.equal(canDropSigns(terms), values.some((n) => n > 0));
  }
  assert.equal(plain(signsDropped([N(12), N(-5)])), '12 − 5', 'constants too');
  const combine = (left) => solveSteps({ left, right: [N(1)], solveFor: 'x' })[0];
  const step = combine([X(8), N(4), X(-3), N(9)]);
  const said = step.details.map(plain).join(' ');
  assert.match(said, /drop the \+ signs that aren't needed: \+ \+9 is \+ 9\./);
  assert.match(said, /written as subtraction: \+8x \+ −3x is 8x − 3x\./);
  assert.deepEqual(combine([X(-8), N(4), X(-3)]).lines.map((l) => l.kind), ['eq', 'prod', 'eq'], 'no + sign to drop, so no extra line');
});

test('like terms over different denominators still show the common denominator, as side work', () => {
  const step = solveSteps(example2, 'keep')[1];
  assert.deepEqual(step.lines.map((l) => l.kind), ['eq', 'prod', 'prod', 'side', 'eq']);
  assert.match(plain(step.lines[3].l), /−4\/2/);
});

test('a fraction simplifies with common facts first, then bigger primes', () => {
  const show = (a, b) => {
    const f = factored(a, b);
    return f && [f.top, f.bottom].map((l) => l.map((x) => (x.to ? `${x.n}→${x.to}` : x.n)).join(' · ')).join(' / ');
  };
  assert.equal(show(252, 28), '4→1 · 7→1 · 9 / 4→1 · 7→1');
  assert.equal(show(18, 12), '6→1 · 3 / 6→1 · 2');
  assert.equal(show(45, 9), '9→1 · 5 / 9→1');
  assert.equal(show(4, 12), '4→1 / 4→1 · 3');
  assert.equal(show(42, 56), '7→1 · 6→3 / 7→1 · 8→4');
  assert.equal(show(78, 52), '2→1 · 3 · 13→1 / 4→2 · 13→1');
  assert.equal(show(130, 10), '10→1 · 13 / 10→1');
  assert.equal(show(28, 28), '28→1 / 28→1');
  assert.equal(show(7, 3), null, 'nothing cancels');
  const times = (l, f) => l.reduce((p, x) => p * f(x), 1);
  for (let a = 1; a <= 600; a++) {
    for (let b = 2; b <= 90; b++) {
      const f = factored(a, b);
      if (!f) continue;
      assert.deepEqual([times(f.top, (x) => x.n), times(f.bottom, (x) => x.n)], [a, b]);
      const [p, q] = [f.top, f.bottom].map((l) => times(l, (x) => x.to ?? x.n));
      assert.equal(p * b, q * a, `${a}/${b}: the same value after crossing out`);
      for (let k = 2; k <= q; k++) assert.ok(p % k || q % k, `${a}/${b}: nothing more cancels`);
    }
  }
});

test('dividing shows the factors that cancel, and keeps the sign', () => {
  const div = (a, b) => solveSteps({ left: [X(a)], right: [N(b)], solveFor: 'x' }).find((s) => s.id === 'div');
  assert.equal(div(28, 252).lines[1].r.match(/data-one="1"/g).length, 4, 'both 4s and both 7s');
  assert.match(div(28, 252).details.map(plain).join(' '), /Write 252 as 4 · 7 · 9 and 28 as 4 · 7\. The 4s and 7s cancel\. What is left is 9\./);
  assert.match(div(52, 78).details.map(plain).join(' '), /The 13s cancel, and 2\/4 is 1\/2\. What is left is 3\/2\./);
  assert.match(div(-12, 18).lines[1].r, /^−/);
  assert.doesNotMatch(div(3, 7).lines[1].r, /v4-cancel/, '7/3 stays as it is');
});

test('dividing by −1 writes −x as −1x first', () => {
  const step = solveSteps({ left: [X(-1)], right: [N(7)], solveFor: 'x' }).find((s) => s.id === 'div');
  assert.match(plain(step.lines[0].l), /^\(−1x\)\/\(−1\)/);
  assert.match(step.details.map(plain).join(' '), /^−x is the same as −1x, so x is multiplied by −1\./);
  const other = solveSteps({ left: [N(7)], right: [X(-1)], solveFor: 'x' }).find((s) => s.id === 'div');
  assert.match(plain(other.lines[0].r), /^\(−1x\)\/\(−1\)/);
});

test('dividing says what cancels, whatever the two numbers are', () => {
  const said = (a, b) => solveSteps({ left: [X(a)], right: [N(b)], solveFor: 'x' }).find((s) => s.id === 'div').details.map(plain).join(' ');
  assert.match(said(144, 24), /Write 24 as 12 · 2 and 144 as 12 · 12\. The 12s cancel, and 2\/12 is 1\/6\. What is left is 1\/6\./);
  for (let a = 2; a <= 200; a++) for (let b = 1; b <= 200; b++) assert.doesNotMatch(said(a, b), /undefined|The  /, `${b}/${a}`);
});

test('a line never ends between a sign and its number', () => {
  assert.equal(keepSigns('so + (−10x) is written − 10x.'), 'so +\u00a0(−10x) is written −\u00a010x.');
  assert.equal(keepSigns('+ × − = −'), '+ × − = −', 'a sign rule is left alone');
  const half = '<span class="es-frac"><span>3<i class="es-var">x</i></span><span>2</span></span>';
  assert.equal(keepSigns(`by (−${half}), then`), `by <span class="v4-together">(−${half}),</span> then`);
  for (const step of [...solveSteps(example1), ...solveSteps(example2, 'clear'), ...solveSteps(example2, 'keep')]) {
    for (const words of [step.title, step.summary, step.label, ...(step.details ?? [])].filter(Boolean)) {
      assert.doesNotMatch(keepSigns(words), /[−+] [\w(]/);
      assert.equal(plain(keepSigns(words)).replace(/\u00a0/g, ' '), plain(words), 'the words stay the same');
    }
  }
});

test('the words for a plain number are "constant" and "constants" everywhere', () => {
  for (const file of ['index.html', 'js/make.js', 'js/steps.js', 'js/coach.js']) {
    assert.doesNotMatch(readFileSync(new URL(`../site/equation-steps-v4/${file}`, import.meta.url), 'utf8'), /plain number/i, file);
  }
});

test('combining says so when a side has no like terms', () => {
  const notes = (left, right) => solveSteps({ left, right, solveFor: 'x' }).find((s) => s.id === 'combine').details.map(plain);
  assert.ok(notes([X(-10), N(240), X(-12), N(36)], [X(6), N(24)]).includes('6x and +24 are not like terms, so the right side stays the same.'));
  assert.ok(notes([X(6), N(24)], [X(2), N(3), N(5)]).includes('6x and +24 are not like terms, so the left side stays the same.'));
  assert.ok(notes([X(6), X(3)], [N(-9)]).includes('The right side has only one term, −9, so there is nothing to combine.'));
  assert.ok(!notes([X(1), X(2)], [N(4), N(5)]).some((d) => /the (left|right) side/i.test(d)), 'nothing extra when both sides combine');
});

test('two notes say when the first term on a side needs a sign', () => {
  const firsts = (eq, id) => solveSteps({ ...eq, solveFor: 'x' }).find((s) => s.id === id).details.map(plain).filter((d) => d.startsWith('If the first term'));
  const pair = (plus, minus) => [
    `If the first term on a side is positive, it doesn't need a sign: write ${plus}, not +${plus}.`,
    `If the first term on a side is negative, it always needs its sign: write ${minus}.`,
  ];
  const mixed = { left: [G(2, [X(3), N(-4)]), X(1)], right: [G(-3, [X(1), N(2)]), N(1)] };
  assert.deepEqual(firsts(mixed, 'distribute'), pair('6x', '−3x'));
  assert.deepEqual(firsts(mixed, 'combine'), pair('7x', '−3x'));
  // Neither side starts with a negative, or with a positive: a simple example instead.
  assert.deepEqual(firsts({ left: [X(1), X(2)], right: [N(9)] }, 'combine'), pair('3x', '−6x'));
  assert.deepEqual(firsts({ left: [X(-1), X(-2)], right: [N(-9)] }, 'combine'), pair('6x', '−3x'));
});

test('Delta praises the math in every good move, and stays kind after a wrong pick', () => {
  for (const eq of problems.slice(0, 60)) {
    for (const step of solveSteps(eq, 'keep').filter((s) => !['flip', 'check', 'verdict'].includes(s.id))) assert.ok(praiseFor(step), step.id);
  }
  const step = solveSteps({ left: [G(-2, [X(1), N(1)])], right: [N(9)], solveFor: 'x' })[0];
  const good = { kind: 'good', step };
  assert.match(answerPick(good, [], {}), /You kept the negative sign/);
  assert.match(answerPick(good, [], { tries: 1 }), /stuck with it|worked it out/);
  assert.match(answerPick(good, [], { streak: 3 }), /3 in a row/);
  const wrong = { kind: 'wrong', why: 'Both sides.' };
  assert.doesNotMatch(answerPick(wrong, [], { tries: 1 }), /Hint/);
  assert.match(answerPick(wrong, [], { tries: 2 }), /Pick again, or press Hint/);
  assert.match(solvedWords({ check: true }, 0), /right the first time/);
  assert.match(solvedWords({ check: true }, 2), /kept trying/);
});

test('the note about a 0 uses the terms on the board', () => {
  const zeros = (left, right) => solveSteps({ left, right, solveFor: 'x' }).flatMap((s) => s.details).map(plain).filter((d) => d.includes('adding 0'));
  assert.deepEqual(zeros([X(7), N(5)], [N(40)]), ['7x + 0 is just 7x, because adding 0 to anything leaves it the same.']);
  assert.deepEqual(zeros([X(-6), N(276)], [X(22)]), ['0 + 276 is just 276, because adding 0 to anything leaves it the same.']);
});

test('with like terms to combine, the mistakes are worded like the right move', () => {
  const st = { L: [X(1), N(-5)], R: [X(3), X(3), N(-60)] };
  const seen = new Set();
  for (const support of ['a', 'b']) {
    for (let i = 0; i < 40; i++) {
      for (const o of choices({ solveFor: 'x' }, st, support, { rng: seeded(i) })) {
        if (o.type === 'unlike' && support === 'b') assert.match(said(o), /^Combine like terms: /);
        if (o.type === 'unlike') seen.add(said(o));
      }
    }
  }
  assert.ok(seen.has('Combine like terms to get −54x') && seen.has('Combine like terms: 3x with −60'), [...seen].join(' | '));
});
