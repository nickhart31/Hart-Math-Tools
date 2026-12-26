import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { X, N, G } from '../site/equation-steps-v4/js/equations.js';
import { KINDS, LEVELS, NUMBERS, makeEquation } from '../site/equation-steps-v4/js/make.js';
import { solveSteps, nextMove, solvedState } from '../site/equation-steps-v4/js/steps.js';
import { termText } from '../site/js/lib/terms.js';
import { columns, conclude, current, lineText, newWork, resultCells, setValue, SIDES } from '../site/showing-work/js/work.js';
import { canceled } from '../site/showing-work-v2/js/cancels.js';
import { readProduct, spotsOf, splitSoFar, stageOf } from '../site/showing-work-v2/js/build.js';
import { sumBoxes } from '../site/showing-work-v2/js/sums.js';
import { MOVES, amounts, canRetype, chooseSign, chooseWhat, drop, flipSign, openSimplify, pickTerm, review, saySimple, simplifyChoices, split, tapSplits, typeInstead, startMove, stepBack, submitStep, swapsOf, tally } from '../site/showing-work-v2/js/steps.js';
import { boardRows, sameRows } from '../site/showing-work-v2/js/view.js';
import { answerRight, answerWrong, hintsFor, summaryFor } from '../site/showing-work-v2/js/coach.js';

/** Goes on, and checks that everything on the board stays there, with only new rows under it. */
function goOn(w, step = submitStep) {
  const before = boardRows(w);
  const done = step(w);
  const after = boardRows(w);
  if (w.tone !== 'err') assert.equal(sameRows(before, after), before.length, `${before.map((q) => q.key)} became ${after.map((q) => q.key)}`);
  return done;
}
const fill = (w, vals) => { if (stageOf(w)) build(w); for (const [id, v] of Object.entries(vals)) setValue(w, id, v); return goOn(w); };
/** Starts to add, subtract, multiply or divide, with the sign already chosen. */
const down = (w, sign) => { startMove(w, sign); if (w.phase === 'place' && (sign === '+' || sign === '-') && !w.what) chooseWhat(w, 'both'); };
/** Taps everything that is distributed, for the circles and arrows. */
function tapAll(w) {
  for (const { s, i, n } of stageOf(w).groups) for (const id of [`${s}${i}f`, ...Array.from({ length: n }, (_, j) => `${s}${i}_${j}`)]) assert.equal(goOn(w, () => pickTerm(w, id)), '');
}
/** Does the in-between work the way the board asks for it, a piece at a time. */
function build(w, check = () => {}) {
  for (let guard = 0; guard < 60 && stageOf(w); guard++) {
    const stage = stageOf(w);
    check(w);
    if (stage.kind === 'one') { for (const { s, i } of stage.groups) stage.vals[s + i] = '1'; goOn(w); }
    else if (stage.kind === 'share') tapAll(w);
    else if (stage.kind === 'like') {
      const n = stage.groups.findIndex((_, k) => !stage.found.includes(k));
      for (const i of stage.groups[n].idx) assert.equal(pickTerm(w, stage.groups[n].s + i), '');
      goOn(w);
    }
    else if (stage.kind === 'cut') {
      const pair = stage.pairs?.find((p) => !p.cut);
      if (pair) { assert.equal(drop(w, pair.b, pair.a), ''); continue; }
      const cuts = stage.cells.flatMap((c) => c.tops.flatMap((_, a) => c.bottoms.map((__, b) => [`${c.id}t${a}`, `${c.id}b${b}`])));
      assert.ok(cuts.some(([a, b]) => drop(w, a, b) === ''), 'nothing left to cross out');
    } else if (stage.spots) {
      const spot = spotsOf(stage).find((id) => !stage.spots[id]);
      assert.ok(Object.keys(stage.tokens).some((id) => id[0] === spot[0] && (stage.kind !== 'groups' || !Object.values(stage.spots).includes(id)) && drop(w, id, spot) === ''), `nothing goes in ${spot}`);
    } else if (stage.kind === 'common') {
      for (const { id, terms } of stage.work) {
        const n = terms.reduce((m, t) => m * t.v.q, 1);
        terms.forEach((t, p) => { stage.vals[`${id}${p}n`] = String(Math.abs(t.v.p) * (n / t.v.q)); stage.vals[`${id}${p}d`] = String(n); });
      }
      goOn(w);
    } else { for (const c of stage.cells) if (c.asksSign) c.sign = c.negative ? '-' : '+'; goOn(w); }
    assert.notEqual(w.tone, 'err', `${stage.kind}: ${w.msg}`);
  }
  assert.equal(stageOf(w), null);
}
const plain = (html) => html.replace(/<[^>]+>/g, '');
const written = (w) => boardRows(w).filter((r) => r.kind === 'eq' && !r.live).map((r) => `${plain(r.l)}=${plain(r.r)}`.replace(/\s/g, ''));

test('a 0 left in a right line is written, then dropped', () => {
  const w = newWork({ left: [X(2), N(8)], right: [X(1), N(10)] });
  down(w, '-');
  fill(w, { L0: 'x', R0: 'x' });
  assert.equal(w.phase, 'result');
  assert.ok(fill(w, { L0: 'x', R0: '0' }));
  assert.equal(lineText(current(w)), 'x + 8 = 10');
  assert.deepEqual(written(w), ['2x+8=x+10', '2x−x=+x=x−x=0', 'x+8=0+10', 'x+8=10']);
  down(w, '-');
  assert.deepEqual(columns(current(w).R, false).length, 2); // the number, and an empty column
  fill(w, { L1: '8', R0: '8' });
  fill(w, { L1: '0', R0: '2' });
  assert.equal(w.phase, 'solved');
  assert.equal(lineText(current(w)), 'x = 2');
  const rows = boardRows(w, solveSteps({ left: [X(2), N(8)], right: [X(1), N(10)], solution: 'one' }).find((s) => s.check));
  assert.equal(rows.filter((r) => r.kind === 'head').at(-1).title, 'Check');
  assert.ok(rows.some((r) => r.done));
});

test('the pair that cancels is slashed once the step is finished, not before', () => {
  const w = newWork({ left: [X(2), N(8)], right: [N(10)] });
  down(w, '-');
  fill(w, { L1: '8', R0: '8' });
  assert.ok(!JSON.stringify(boardRows(w)).includes('v4-slash'));
  assert.deepEqual(canceled(current(w)), [{ side: 'L', i: 1 }]);
  fill(w, { L1: '0', R0: '2' });
  assert.equal(JSON.stringify(boardRows(w)).match(/v4-slash/g).length, 2);
});

test('going back from what is left opens the boxes under both sides again', () => {
  const w = newWork({ left: [X(2), N(8)], right: [N(10)] });
  down(w, '-');
  fill(w, { L1: '8', R0: '8' });
  assert.ok(canRetype(w));
  stepBack(w);
  assert.equal(w.phase, 'place');
  assert.deepEqual(w.vals, { L1: '8', R0: '8' });
  stepBack(w); // then one amount at a time, then the choice of what to subtract, then the move
  assert.deepEqual(w.vals, { L1: '8' });
  stepBack(w);
  assert.deepEqual(w.vals, {});
  stepBack(w);
  assert.equal(w.what, '');
  stepBack(w);
  assert.equal(w.phase, 'pick');
  assert.equal(w.lines.length, 1);
});

test('typed text is never written as HTML', () => {
  const w = newWork({ left: [X(2), N(8)], right: [N(10)] });
  down(w, '-');
  setValue(w, 'L1', '"><b>');
  assert.ok(!JSON.stringify(boardRows(w)).includes('<b>'));
});

test('only the rows that changed are written again', () => {
  const w = newWork({ left: [X(2), N(8)], right: [N(10)] });
  down(w, '-');
  const placing = boardRows(w);
  fill(w, { L1: '8', R0: '8' });
  assert.equal(sameRows(placing, boardRows(w)), 3); // everything that was there
});

test('checking at the end points at the wrong step', () => {
  const w = newWork({ left: [X(2), N(8)], right: [N(10)] }, 'end');
  down(w, '-');
  fill(w, { L1: '8', R0: '8' });
  fill(w, { L1: '0', R0: '3' });
  down(w, '/');
  fill(w, { L0: '2', R0: '2' });
  fill(w, { L0: 'x', R0: '3/2' });
  review(w);
  assert.equal(w.phase, 'review');
  const heads = boardRows(w).filter((r) => r.kind === 'head');
  assert.deepEqual(heads.map((r) => r.marked), [true, false]);
  assert.ok(boardRows(w).some((r) => r.bad));
});

test('no solution goes on the board as the answer', () => {
  const w = newWork({ left: [X(2), N(8)], right: [X(2), N(10)] });
  down(w, '-');
  fill(w, { L0: '2x', R0: '2x' });
  fill(w, { L0: '0', R0: '0' });
  assert.match(hintsFor(w)[0], /8 = 10/);
  conclude(w, 'none');
  assert.equal(w.phase, 'solved');
  assert.match(boardRows(w).at(-2).summary, /never true/);
});

test('an empty box or a typing slip is not a wrong try', () => {
  const w = newWork({ left: [X(2), N(8)], right: [N(10)] });
  down(w, '-');
  submitStep(w);
  assert.ok(w.slip);
  fill(w, { L1: '??' });
  assert.ok(w.slip);
  fill(w, { L1: '8' });
  assert.ok(!w.slip);
  assert.match(answerWrong(w.msg, 1), /only did it to the left/);
  assert.match(answerWrong(w.msg, 2), /press Hint/i);
});

test('30/6 is written as a product, and any two numbers that match can be crossed out', () => {
  assert.deepEqual(readProduct('5.6'), [5, 6]);
  assert.deepEqual(readProduct('5 · 6'), [5, 6]);
  assert.equal(readProduct('5.'), null);
  const w = newWork({ left: [X(6)], right: [N(30)] });
  startMove(w, '/');
  assert.equal(drop(w, 'L0', 'L0'), '');
  assert.equal(w.vals.L0, '6');
  drop(w, 'L0', 'R0');
  submitStep(w);
  const stage = stageOf(w);
  assert.equal(stage.kind, 'cut');
  assert.ok(tapSplits(w, 'R0t0') && !tapSplits(w, 'L0t0')); // the 6s of 6x/6 match already
  assert.equal(split(w, 'R0t0'), '');
  stage.vals.f0 = '5.7';
  submitStep(w);
  assert.match(w.msg, /35, not 30/);
  Object.assign(stage.vals, { f0: '10', f1: '3' });
  submitStep(w);
  assert.match(w.msg, /match/);
  assert.match(drop(w, 'R0t0', 'L0b0'), /different fractions/);
  assert.match(drop(w, 'R0t0', 'R0t1'), /both on the top/);
  assert.equal(drop(w, 'R0t0', 'R0b0'), ''); // 10 and 6: 5 and 3 are left
  assert.equal(drop(w, 'R0b0', 'R0t1'), ''); // 3 and 3
  assert.equal(drop(w, 'L0t0', 'L0b0'), '');
  assert.equal(stageOf(w), null);
  fill(w, { L0: 'x', R0: '5' });
  assert.equal(w.phase, 'solved');
  assert.deepEqual(written(w), ['6x6=306', '6·x6=10·36', '1x=5', 'x=5']);
});

test('a fraction can be split as far as the student likes, and one split at a time taken back', () => {
  const start = () => { const w = newWork({ left: [X(6)], right: [N(30)] }); startMove(w, '/'); drop(w, 'L0', 'L0'); drop(w, 'L0', 'R0'); submitStep(w); drop(w, 'L0t0', 'L0b0'); return w; };
  const cut = (w, id, ...ns) => { assert.equal(split(w, id), ''); ns.forEach((n, i) => { stageOf(w).vals[`f${i}`] = String(n); }); submitStep(w); assert.notEqual(w.tone, 'err', w.msg); };
  const right = (w) => stageOf(w).cells.find((c) => c.id === 'R0');
  const nums = (w) => [right(w).tops, right(w).bottoms].map((l) => l.map((f) => f.n));
  const w = start();
  cut(w, 'R0t0', 2, 3, 5);
  cut(w, 'R0b0', 2, 3);
  assert.deepEqual(nums(w), [[2, 3, 5], [2, 3]]);
  assert.match(split(w, 'R0t2'), /5 is only 1/);
  stepBack(w);
  assert.deepEqual(nums(w), [[2, 3, 5], [6]]);
  stepBack(w);
  assert.deepEqual(nums(w), [[30], [6]]);
  split(w, 'R0t0');
  stepBack(w); // closes the boxes
  assert.ok(!stageOf(w).splitting);
  assert.equal(drop(w, 'R0t0', 'R0b0'), ''); // or 6 goes into 30 as it is
  assert.equal(stageOf(w), null);
  const v = start();
  cut(v, 'R0t0', '5.6', '');
  assert.equal(drop(v, 'R0t1', 'R0b0'), '');
  assert.equal(stageOf(v), null);
});

test('a split opens one box at a time until the numbers make it', () => {
  const w = newWork({ left: [X(3)], right: [N(24)] });
  startMove(w, '/'); drop(w, 'L0', 'L0'); drop(w, 'L0', 'R0'); submitStep(w);
  const go = (...ns) => { if (stageOf(w).splitting) stepBack(w); assert.equal(split(w, 'R0t0'), ''); ns.forEach((n, i) => { stageOf(w).vals[`f${i}`] = String(n); }); return splitSoFar(stageOf(w)).open; };
  assert.deepEqual([go(), go(8), go(8, 3), go(2), go(2, 2), go(2, 2, 2), go(2, 2, 2, 3)], [1, 2, 2, 2, 3, 4, 4]);
  assert.deepEqual([go(1), go(5), go(24), go(8, 5), go(12, '', 2), go('8.3'), go('2.2')], [1, 1, 1, 2, 3, 1, 2]);
  const says = (re, ...ns) => { go(...ns); submitStep(w); assert.match(w.msg, re); assert.ok(w.slip); };
  says(/5 doesn.t go into 24/, 5);
  says(/8 · 5 is 40, not 24/, 8, 5);
  says(/8 times what makes 24/, 8);
  says(/Multiplying by 1/, 1);
  says(/24 is still there/, 24);
  says(/goes into 24/);
  go(12, '', 2); // a box emptied on the way isn't needed
  submitStep(w);
  assert.deepEqual(stageOf(w).cells.find((c) => c.id === 'R0').tops.map((f) => f.n), [12, 2]);
});

test('pairs go in any order, with their signs, and a wrong one says why', () => {
  const w = newWork({ left: [G(-10, [X(1), N(-24)])], right: [N(5)] });
  startMove(w, 'distribute');
  tapAll(w);
  assert.equal(drop(w, 'L0_1', 'L0p0a'), '');
  assert.match(drop(w, 'L0_0', 'L0p0b'), /Each pair/);
  assert.equal(drop(w, 'L0f', 'L0p0b'), '');
  assert.match(drop(w, 'L0_1', 'L0p1a'), /already has a pair/);
  assert.equal(drop(w, 'L0f', 'L0p1a'), '');
  stepBack(w); // takes back the last piece only
  assert.equal(Object.keys(stageOf(w).spots).length, 2);
  assert.equal(drop(w, 'L0f', 'L0p1a'), '');
  assert.equal(drop(w, 'L0_0', 'L0p1b'), '');
  assert.equal(stageOf(w), null);
  fill(w, { L0_0: '-10x', L0_1: '240' });
  assert.deepEqual(written(w), ['−10(x−24)=5', '(−24)(−10)+240+(−10)(+1x)−10x=5', '−10x+240=5']);
});

test('x lands as +1x when a number multiplies it, and as +x beside a letter', () => {
  const token = (m) => { const w = newWork({ left: [{ ...G(2, [X(1), N(2)]), ...(m && { m }) }], right: [N(5)], solveFor: 'x' }); startMove(w, 'distribute'); tapAll(w); return termText(stageOf(w).tokens.L0_0); };
  assert.equal(token(), '1x');
  assert.equal(token('a'), 'x');
});

test('a minus in front of parentheses, or of x, needs its 1 written in', () => {
  const w = newWork({ left: [G(-1, [X(1), N(-3)])], right: [N(5)] });
  startMove(w, 'distribute');
  assert.equal(stageOf(w).kind, 'one');
  stageOf(w).vals.L0 = '0';
  submitStep(w);
  assert.match(w.msg, /same size/);
  stageOf(w).vals.L0 = '-1';
  submitStep(w);
  assert.equal(stageOf(w).kind, 'share');
  tapAll(w);
  assert.equal(stageOf(w).kind, 'pairs');
  const x = newWork({ left: [X(-1)], right: [N(5)] });
  startMove(x, '/');
  assert.equal(x.hidden, 'L0');
  assert.deepEqual(amounts(x, 'L', 0), {});
  setValue(x, 'h:L0', '1');
  submitStep(x);
  assert.equal(drop(x, 'L0', 'L0'), '');
  assert.equal(x.vals.L0, '−1');
});

test('the button sets the sign, and one that makes no 0 is explained once, with the other one offered', () => {
  assert.deepEqual(MOVES.map((m) => m.label), ['Distribute', 'Combine like terms', 'Add', 'Subtract', 'Multiply', 'Divide']);
  const w = newWork({ left: [X(2), N(24)], right: [N(10)] });
  startMove(w, '+');
  chooseWhat(w, 'n');
  assert.match(drop(w, 'L1', 'L0'), /not like terms/);
  drop(w, 'L1', 'L1');
  drop(w, 'L1', 'R0');
  assert.deepEqual(swapsOf(w), []);
  submitStep(w);
  assert.equal(w.phase, 'place');
  assert.match(w.msg, /24 \+ 24 doesn.t make 0/);
  assert.deepEqual(swapsOf(w).map((q) => q.label), ['Subtract 24 instead']);
  chooseSign(w, '-', 'n');
  assert.deepEqual([swapsOf(w), boardRows(w)[0].title], [[], 'Subtract from both sides']);
  submitStep(w);
  assert.equal(stageOf(w).kind, 'cut');
  const v = newWork({ left: [X(6)], right: [N(30)] });
  startMove(v, '*');
  drop(v, 'L0', 'L0');
  drop(v, 'L0', 'R0');
  submitStep(v);
  assert.match(v.msg, /6x times 6 is 36x/);
  assert.deepEqual(swapsOf(v).map((q) => q.label), ['Divide by 6 instead']);
  submitStep(v); // and can still be done
  assert.equal(v.phase, 'result');
});

test('multiplying and dividing go around a whole side, and then to every term', () => {
  const start = (eq, move, l, r) => { const w = newWork(eq); startMove(w, move); Object.assign(w.vals, { L0: l, R0: r }); submitStep(w); return w; };
  const clear = { left: [X(1, 4), N(3)], right: [N(7)] };
  const w = newWork(clear);
  startMove(w, '*');
  assert.deepEqual(['L', 'R'].flatMap((s) => columns(current(w)[s], false).flatMap((_, i) => Object.keys(amounts(w, s, i)))), ['L0d', 'L1', 'R0']);
  for (const spot of ['L0', 'R0']) assert.equal(drop(w, 'L0d', spot), '');
  submitStep(w);
  assert.equal(stageOf(w).kind, 'spread');
  build(w);
  fill(w, { L0: 'x', L1: '12', R0: '28' });
  assert.equal(lineText(current(w)), 'x + 12 = 28');
  assert.deepEqual(written(w).slice(0, 1), ['4(x4+3)=4(7)']);
  const v = start({ left: [X(3), N(24)], right: [N(12)] }, '/', '3', '3');
  assert.deepEqual(spotsOf(stageOf(v)), ['L0', 'L1', 'R0']);
  build(v, () => boardRows(v));
  fill(v, { L0: 'x', L1: '8', R0: '4' });
  assert.deepEqual(written(v).slice(0, 2), ['3x+243=123', '3x3+243=123']);
  const why = (re, ...how) => { const q = start(clear, ...how); assert.equal(q.phase, 'place'); assert.match(q.msg, re); };
  why(/Multiplying by 0/, '*', '0', '0');
  why(/can.t divide by 0/, '/', '0', '0');
  why(/left side is multiplied by 4 and the right side by 3/, '*', '4', '3');
  why(/would still be equal, but x\/4 times 5 is 5x\/4/, '*', '5', '5');
  for (const by of ['-4', '3/2', '12', '100']) build(start(clear, '*', by, by).phase === 'place' ? (() => { const q = start(clear, '*', by, by); submitStep(q); return q; })() : start(clear, '*', by, by));
});

test('any fraction can be worked out with the factor boxes, and never has to be', () => {
  const labels = (w) => simplifyChoices(w).map((q) => q.label);
  const begin = (eq, move, by) => { const w = newWork(eq); startMove(w, move); if (by) Object.assign(w.vals, { L0: by, R0: by }); if (by) submitStep(w); return w; };
  const cutAll = (w) => { for (let g = 0; g < 20 && stageOf(w); g++) { const c = stageOf(w).cells.flatMap((q) => q.tops.flatMap((_, a) => q.bottoms.map((__, b) => [`${q.id}t${a}`, `${q.id}b${b}`]))); assert.ok(c.some(([a, b]) => drop(w, a, b) === '')); } };
  const shown = (w) => assert.ok(!/undefined|NaN|\[object/.test(JSON.stringify(boardRows(w))));
  // A typed answer that isn't simplified is right, and gets the boxes once.
  const w = begin({ left: [X(12)], right: [N(18)] }, '/', '12');
  assert.deepEqual(labels(w), []);
  typeInstead(w);
  Object.assign(w.vals, { L0: 'x', R0: '18/12' });
  assert.deepEqual(labels(w), ['Simplify 18/12']);
  assert.equal(submitStep(w), false);
  assert.match(w.msg, /18\/12 is right/);
  assert.match(saySimple(w), /goes into both 18 and 12/);
  hint(w); shown(w);
  assert.equal(split(w, 'R0t0'), '');
  Object.assign(stageOf(w).vals, { f0: '3', f1: '6' });
  submitStep(w);
  cutAll(w);
  shown(w);
  assert.deepEqual([w.vals.L0, w.vals.R0], ['x', '']);
  setValue(w, 'R0', '3/2');
  assert.ok(submitStep(w), w.msg);
  assert.equal(w.phase, 'solved');
  shown(w);
  // 7/4 is simplified already, and Undo closes the boxes.
  const v = begin({ left: [X(4)], right: [N(7)] }, '/', '4');
  build(v);
  setValue(v, 'R0', '7/4');
  openSimplify(v, 'R0');
  hint(v);
  stepBack(v);
  assert.deepEqual([stageOf(v), v.vals.R0], [null, '7/4']);
  openSimplify(v, 'R0');
  assert.equal(saySimple(v), '');
  fill(v, { L0: 'x' });
  assert.equal(v.phase, 'solved');
  // Typing it as it is can be kept too.
  const u = begin({ left: [X(1, 6), X(1, 2)], right: [N(2)] }, 'combine');
  build(u);
  setValue(u, 'L0', '4x/6');
  submitStep(u);
  shown(u);
  assert.equal(stageOf(u).cells[0].tops[0].n, 4);
  typeInstead(u);
  assert.ok(submitStep(u), u.msg);
  assert.equal(lineText(current(u)), '2x/3 = 2');
  // Distributing a fraction: 2/3 \u00b7 6 before it is multiplied.
  const d = begin({ left: [{ ...G(2, [X(6), N(9)]), v: { p: 2, q: 3 } }], right: [N(10)] }, 'distribute');
  build(d);
  assert.deepEqual(labels(d), ['Use factors on 2/3 \u00b7 6', 'Use factors on 2/3 \u00b7 9']);
  openSimplify(d, 'L0_0');
  shown(d);
  cutAll(d);
  fill(d, { L0_0: '4x', L0_1: '6' });
  assert.equal(lineText(current(d)), '4x + 6 = 10');
  shown(d);
  // A fraction coefficient over a number: 2/3 over 4 is 2 over 3 \u00b7 4.
  const f = begin({ left: [X(2, 3)], right: [N(8)] }, '/', '4');
  if (f.phase === 'place') submitStep(f);
  assert.deepEqual(stageOf(f).cells.find((c) => c.id === 'L0').bottoms.map((q) => q.n), [3, 4]);
  // Clearing fractions: 12 can be split to show the 4.
  const c = begin({ left: [X(1, 4), N(1, 3)], right: [N(7)] }, '*', '12');
  while (stageOf(c).kind === 'spread') { const spot = spotsOf(stageOf(c)).find((id) => !stageOf(c).spots[id]); drop(c, `${spot[0]}by`, spot); }
  assert.equal(split(c, 'L0t0'), '');
  Object.assign(stageOf(c).vals, { f0: '3', f1: '4' });
  submitStep(c);
  shown(c);
  assert.match(written(c).join() + boardRows(c).map((r) => plain(r.l ?? '')).join(), /3 \u00b7 4/);
  cutAll(c);
  fill(c, { L0: '3x', L1: '4', R0: '84' });
  assert.equal(lineText(current(c)), '3x + 4 = 84');
});

test('what is left can be typed without splitting, after the minus that is already written', () => {
  const start = (left, right, by) => { const w = newWork({ left, right }); startMove(w, '/'); Object.assign(w.vals, { L0: by, R0: by }); submitStep(w); if (stageOf(w).kind === 'sign') { for (const c of stageOf(w).cells) if (c.asksSign) c.sign = c.negative ? '-' : '+'; goOn(w); } return w; };
  for (const eight of ['8', '-8', '\u22128']) {
    const w = start([N(-16)], [X(2)], '2');
    assert.equal(stageOf(w).kind, 'cut');
    assert.match(w.msg, /Type what is left/);
    assert.match(boardRows(w).at(-1).l, /sw-sign">\u2212/);
    submitStep(w);
    assert.ok(w.slip); // nothing typed yet
    Object.assign(w.vals, { L0: '7', R0: 'x' });
    submitStep(w);
    assert.match(w.msg, /or tap a number to split it/);
    assert.deepEqual([w.bad, w.vals.L0, stageOf(w).kind], [['L0'], '7', 'cut']);
    w.vals.L0 = eight;
    assert.ok(submitStep(w), w.msg);
    assert.equal(lineText(current(w)), 'x = \u22128');
  }
  // What was typed is still there after a split is opened and closed, and 3/2 is right for 18/12.
  const v = start([X(12)], [N(18)], '12');
  v.vals.L0 = 'x';
  split(v, 'R0t0');
  boardRows(v);
  stepBack(v);
  assert.equal(v.vals.L0, 'x');
  v.vals.R0 = '3/2';
  assert.ok(submitStep(v), v.msg);
  assert.equal(v.phase, 'solved');
});

test('the small work under the amounts carries into the next line', () => {
  const start = (left, right, move, vals) => { const w = newWork({ left, right }); startMove(w, move); if (!w.what) chooseWhat(w, 'both'); Object.assign(w.vals, vals); submitStep(w); build(w, () => boardRows(w)); return w; };
  const boxes = (w) => JSON.stringify(boardRows(w)).match(/data-slot=\\"[LR]\d+/g).map((q) => q.slice(-2));
  const w = start([N(-14)], [X(2), N(2)], '-', { L0: '2', R1: '2' });
  assert.deepEqual(boxes(w), ['L0', 'R1']);
  assert.match(plain(boardRows(w).at(-1).l), /^−14 − 2 = $/);
  assert.ok(fill(w, { L0: '-16', R1: '0' }), w.msg);
  assert.deepEqual(written(w), ['−14=2x+2', '−14−2=−16=2−2=0', '−16=2x+0', '−16=2x']);
  // x has nothing above it on the left, so it is written there without being typed.
  const v = start([N(10)], [X(2), N(4)], '-', { L1: '2x', R0: '2x' });
  assert.deepEqual(boxes(v), ['R0']);
  assert.ok(fill(v, { R0: '0' }), v.msg);
  assert.equal(lineText(current(v)), '10 − 2x = 4');
  // Unlike fractions go on from the same denominator.
  const u = start([X(1), N(1, 2)], [N(5, 6)], '-', { L1: '1/2', R0: '1/2' });
  assert.match(plain(boardRows(u).at(-1).r).replace(/\s/g, ''), /^56−12=1012−612=$/);
  assert.ok(fill(u, { L1: '0', R0: '1/3' }), u.msg);
  boardRows(u);
});

test('the circle and arrows appear as the student taps what is distributed', () => {
  const w = newWork({ left: [N(-13), G(3, [X(1), N(18)])], right: [N(5)] });
  startMove(w, 'distribute');
  const drawn = () => { const h = boardRows(w)[1].l; return [(h.match(/data-ring/g) ?? []).length, (/data-arrows="([^"]*)"/.exec(h)?.[1] ?? '').split(' ').filter(Boolean).length]; };
  assert.equal(boardRows(w).length, 2);
  assert.deepEqual(drawn(), [0, 0]);
  assert.match(pickTerm(w, 'L0'), /\u221213 isn\u2019t right in front/);
  assert.match(pickTerm(w, 'R0'), /no parentheses on the right/);
  assert.match(pickTerm(w, 'L1_0'), /Start with the number/);
  assert.equal(pickTerm(w, 'L1f'), '');
  assert.deepEqual(drawn(), [1, 0]);
  assert.match(pickTerm(w, 'L0'), /outside the parentheses/);
  pickTerm(w, 'L1_1'); // in any order
  assert.deepEqual(drawn(), [1, 1]);
  assert.equal(w.msg, 'What else does 3 multiply?');
  assert.match(hintsFor(w)[1], /^Tap x\./);
  stepBack(w);
  assert.deepEqual(drawn(), [1, 0]);
  pickTerm(w, 'L1_1');
  pickTerm(w, 'L1_0');
  assert.equal(stageOf(w).kind, 'pairs');
  assert.deepEqual(drawn(), [1, 2]);
  stepBack(w); // Undo takes back the last arrow
  assert.deepEqual([stageOf(w).kind, stageOf(w).done], ['share', ['L1f', 'L1_1']]);
  stepBack(w);
  stepBack(w);
  stepBack(w);
  assert.equal(w.phase, 'pick');

  // One set of parentheses at a time.
  const v = newWork({ left: [G(-2, [X(1), N(6)])], right: [G(4, [X(1), N(-1)])] });
  startMove(v, 'distribute');
  pickTerm(v, 'L0f');
  assert.match(pickTerm(v, 'R0f'), /Finish \(x \+ 6\) first/);
  pickTerm(v, 'L0_0');
  pickTerm(v, 'L0_1');
  assert.match(v.msg, /other parentheses/);
  build(v, () => boardRows(v));
});

test('the student finds the like terms before they are circled', () => {
  // 3x \u2212 2x + 4x \u2212 12 = 5x \u2212 2
  const w = newWork({ left: [X(3), X(-2), X(4), N(-12)], right: [X(5), N(-2)] });
  startMove(w, 'combine');
  const html = () => JSON.stringify(boardRows(w));
  const rings = () => (html().match(/data-ring|data-box/g) ?? []).length;
  assert.equal(stageOf(w).kind, 'like');
  assert.equal(rings(), 0);
  assert.equal(boardRows(w).length, 2); // the heading and the equation
  assert.ok(!goOn(w) && w.slip); // nothing picked yet
  assert.equal(pickTerm(w, 'L0'), '');
  assert.match(pickTerm(w, 'L3'), /3x has an x, and \u221212 doesn/);
  assert.match(pickTerm(w, 'R0'), /opposite sides/);
  assert.deepEqual(stageOf(w).picked, ['L0']);
  goOn(w);
  assert.match(w.msg, /What else on the left side is like 3x/);
  pickTerm(w, 'L2');
  goOn(w);
  assert.match(w.msg, /one more term/);
  assert.ok(!w.slip);
  assert.equal(rings(), 0);
  pickTerm(w, 'L1');
  goOn(w);
  assert.equal(stageOf(w).kind, 'groups');
  assert.equal(rings(), 3); // the terms with nothing like them stay as they are
  stepBack(w); // Undo opens the last group again, and then takes back one pick at a time
  assert.deepEqual([stageOf(w).kind, stageOf(w).found], ['like', []]);
  pickTerm(w, 'R1');
  goOn(w);
  assert.match(w.msg, /Nothing else on the right side/);
  pickTerm(w, 'R1');
  assert.deepEqual(stageOf(w).picked, []);
  stepBack(w);
  assert.equal(w.phase, 'pick');
});

test('boxes open only under the kind of term that was chosen', () => {
  const open = (w) => SIDES.flatMap((s) => sumBoxes(w, s).filter((b) => !b.hidden).map((b) => b.id));
  const w = newWork({ left: [X(3), N(5), N(24)], right: [X(1), N(-6)] });
  startMove(w, '-');
  assert.deepEqual(open(w), []);
  chooseWhat(w, 'x');
  assert.deepEqual(open(w), ['L0', 'R0']);
  chooseWhat(w, 'both');
  assert.deepEqual(open(w), ['L0', 'L1', 'L2', 'R0', 'R1']);
  chooseWhat(w, 'n');
  assert.deepEqual(open(w), ['L1', 'L2', 'R1']);
  drop(w, 'L2', 'L2'); // 24 goes in once on each side
  assert.deepEqual(open(w), ['L2', 'R1']);
  setValue(w, 'L2', ' '); // taken out again
  assert.deepEqual(open(w), ['L1', 'L2', 'R1']);
  const v = newWork({ left: [X(3), N(24)], right: [X(1)] });
  startMove(v, '-');
  chooseWhat(v, 'n');
  assert.deepEqual(open(v), ['L1', 'R1']); // one at the end of a side with no constant
});

test('a constant can be added while a variable term is subtracted', () => {
  const w = newWork({ left: [X(3), N(-24)], right: [X(1), N(6)] });
  startMove(w, '+');
  chooseWhat(w, 'both');
  drop(w, 'L1', 'L1');
  drop(w, 'L1', 'R1');
  assert.match(w.msg, /Now, which variable term/);
  drop(w, 'R0', 'R0');
  drop(w, 'R0', 'L0');
  submitStep(w);
  assert.deepEqual(swapsOf(w).map((q) => q.label), ['Subtract x instead']);
  flipSign(w, 'x');
  assert.equal(w.signs.n, '+');
  assert.equal(boardRows(w)[0].title, 'Add and subtract on both sides');
  submitStep(w);
  assert.equal(w.phase, 'result', w.msg);
  stepBack(w); // everything is still there
  assert.deepEqual([w.vals, w.signs], [{ L1: '24', R1: '24', R0: 'x', L0: 'x' }, { n: '+', x: '-' }]);
  submitStep(w);
  fill(w, { L0: '2x', L1: '0', R0: '0', R1: '30' });
  assert.equal(lineText(current(w)), '2x = 30');
  assert.equal(boardRows(w)[0].title, 'Subtract x and add 24 on both sides');
});

test('like terms are written with every sign, then more simply', () => {
  const w = newWork({ left: [N(-5), X(8), X(-3), N(12)], right: [N(22)] });
  startMove(w, 'combine');
  for (const ids of [['L0', 'L3'], ['L1', 'L2']]) { for (const id of ids) assert.equal(pickTerm(w, id), ''); goOn(w); }
  const [n, x] = stageOf(w).groups;
  assert.equal(drop(w, 'L1', `L${n.idx[0]}g0`), ''); // the groups can swap
  assert.match(drop(w, 'L0', `L${n.idx[0]}g1`), /not like terms/);
  stepBack(w);
  assert.ok(x);
  fill(w, { L0: '7', L1: '5x' });
  assert.equal(lineText(current(w)), '5x + 7 = 22');
  assert.deepEqual(written(w).slice(1, 3), ['(+8x+−3x)+(−5++12)=22', '(8x−3x)+5x+(−5+12)+7=22']);
});

test('parentheses can be multiplied or divided on both sides without opening them', () => {
  for (const [sign, by, eq, what] of [['/', '-2', { left: [G(-2, [X(1), N(3)])], right: [N(10)] }, 'x + 3 = −5'], ['*', '3', { left: [G(2, [X(1), N(3)]), X(1, 3)], right: [N(10)] }, '6(x + 3) + x = 30']]) {
    const w = newWork(eq);
    down(w, sign);
    fill(w, { L0: by, R0: by });
    build(w, () => assert.ok(!/undefined|NaN/.test(JSON.stringify(boardRows(w)))));
    for (const s of SIDES) for (const c of resultCells(current(w), s)) if (c.ask) setValue(w, c.id, termText(c.term));
    submitStep(w);
    assert.equal(lineText(current(w)), what);
    boardRows(w);
  }
});

test('praise and the words beside a step name what was done', () => {
  const w = newWork({ left: [G(-2, [X(1), N(-4)])], right: [N(10)] });
  startMove(w, 'distribute');
  fill(w, { L0_0: '-2x', L0_1: '8' });
  assert.match(summaryFor(w.lines[0]), /Multiply −2 by every term/);
  assert.match(answerRight(w.lines[0], {}), /negative sign/);
  assert.deepEqual(tally(w), { steps: 1, first: 1, hints: 0 });
});

// Follows the v4 solver's moves, typing the right answers, on many equations of every kind.
function solveAll(eq) {
  const w = newWork(eq);
  for (let guard = 0; guard < 20 && w.phase === 'pick'; guard++) {
    const line = current(w);
    for (const h of hintsFor(w)) assert.ok(h && !/undefined|NaN|<|\[object/.test(h), h);
    if (solvedState({ L: line.L, R: line.R }, w.v) === 'gone') { conclude(w, eq.solution); break; }
    const move = nextMove({ L: line.L, R: line.R }, w.v, 'clear');
    const both = (sign, text) => {
      startMove(w, sign);
      hint(w);
      if (w.hidden) { setValue(w, `h:${w.hidden}`, '1'); submitStep(w); }
      fill(w, { L0: text, R0: text });
    };
    if (move.id === 'distribute' || move.id === 'combine') startMove(w, move.id);
    else if (move.id === 'clear') {
      both('*', String([...line.L, ...line.R].reduce((a, t) => { let m = a; while (m % t.v.q) m += a; return m; }, 1)));
    } else if (move.id === 'div') {
      const t = [...line.L, ...line.R].find((q) => q.k.split('/')[0].includes(w.v));
      both('/', termText({ k: t.k.replace(w.v, '') || 'n', v: t.v }));
    } else {
      const from = move.id === 'add-x' ? move.from : move.side;
      const other = from === 'L' ? 'R' : 'L';
      const i = line[from].findIndex((t) => t.v.p && (move.id === 'add-x') === t.k.includes(w.v));
      const t = line[from][i];
      startMove(w, t.v.p > 0 ? '-' : '+');
      hint(w);
      const kind = move.id === 'add-x' ? 'x' : 'n';
      if (!w.what) chooseWhat(w, kind);
      hint(w);
      // Dragged under itself, then dragged to the other side.
      assert.equal(drop(w, from + i, from + i), '');
      hint(w);
      const cols = columns(line[other], line.literal);
      const j = cols.findIndex((q) => q && q.k === t.k);
      assert.equal(drop(w, from + i, other + (j < 0 ? cols.indexOf(null) : j)), '');
      submitStep(w);
    }
    assert.equal(w.phase, 'result', `${eq.text}: ${move.id}: ${w.msg}`);
    build(w, () => { hint(w); assert.ok(!/undefined|NaN|\[object/.test(JSON.stringify(boardRows(w))), JSON.stringify(boardRows(w))); });
    hint(w);
    for (const s of SIDES) for (const c of resultCells(current(w), s)) if (c.ask) setValue(w, c.id, termText(c.term));
    assert.ok(submitStep(w), `${eq.text}: ${w.msg}`);
    const html = JSON.stringify(boardRows(w));
    assert.ok(!/undefined|NaN|\[object/.test(html), html);
  }
  assert.equal(w.phase, 'solved', eq.text);
  assert.ok(!/<input/.test(JSON.stringify(boardRows(w))));
}
function hint(w) { for (const h of hintsFor(w)) assert.ok(h && !/undefined|NaN|<|\[object/.test(h), h); }

test('every kind of equation can be solved, with hints all the way', () => {
  for (const variables of ['one', 'literal']) {
    for (const level of LEVELS.map((l) => l.id)) {
      for (const kinds of [...KINDS.map((k) => [k.id]), ['distribute', 'like-terms', 'both-sides']]) {
        for (const numbers of NUMBERS.map((n) => n.id)) {
          for (let i = 0; i < 4; i++) solveAll(makeEquation({ kinds, numbers: [numbers], level, variables, negatives: 'on', answers: 'any', solutions: ['one', 'none', 'all'] }));
        }
      }
    }
  }
});

test('the page has every part its script looks for', () => {
  const dir = new URL('../site/showing-work-v2/', import.meta.url);
  const html = readFileSync(new URL('index.html', dir), 'utf8');
  for (const [, id] of readFileSync(new URL('js/page.js', dir), 'utf8').matchAll(/\$\('([\w-]+)'\)/g)) assert.ok(html.includes(`id="${id}"`), id);
});
