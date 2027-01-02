import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { X, N, G } from '../site/equation-steps-v4/js/equations.js';
import { KINDS, LEVELS, NUMBERS } from '../site/equation-steps-v4/js/make.js';
import { LONGER, OPERATIONS, makeEquation, solvedBy, readChoices } from '../site/showing-work-v3/js/make.js';
import { solveSteps, nextMove, solvedState } from '../site/equation-steps-v4/js/steps.js';
import { termText } from '../site/js/lib/terms.js';
import { columns, current, lineText, newWork, resultCells, setValue, SIDES } from '../site/showing-work/js/work.js';
import { canceled } from '../site/showing-work-v3/js/cancels.js';
import { readProduct, splitSoFar, splitStep, stageOf } from '../site/showing-work-v3/js/build.js';
import { canClear, sumBoxes } from '../site/showing-work-v3/js/sums.js';
import { leftAlone, MOVES, amounts, askPlace, canRetype, choosing, cross, endWith, fixStep, needsTap, openSimplify, pickTerm, review, saySimple, sheetsOf, simplifyChoices, split, tapSplits, typeAnswer, typeInstead, typeWork, startMove, stepBack, tapWork, submitStep, swapMove, swapsOf, tally } from '../site/showing-work-v3/js/steps.js';
import { isFull, openLines, totalOf } from '../site/showing-work-v3/js/margin.js';
import { boardRows, sameRows } from '../site/showing-work-v3/js/view.js';
import { finished, newRecord } from '../site/showing-work-v3/js/record.js';
import { SKILLS } from '../site/showing-work-v3/js/score.js';
import { answerRight, answerWrong, hintsFor, summaryFor } from '../site/showing-work-v3/js/coach.js';

/** Goes on, and checks that everything on the board stays there, with only new rows under it. */
function goOn(w, step = submitStep) {
  const before = boardRows(w);
  const done = step(w);
  const after = boardRows(w);
  if (w.tone !== 'err') assert.equal(sameRows(before, after), before.length, `${before.map((q) => q.key)} became ${after.map((q) => q.key)}`);
  return done;
}
const fill = (w, vals) => { if (stageOf(w)) build(w); for (const [id, v] of Object.entries(vals)) setValue(w, id, v); return goOn(w); };
/** Turns the term with an id into 0: taps it, types its opposite (or itself, to subtract), and types that at `other` on the other side. */
function clear(w, id, other, text, move = '+') {
  startMove(w, move);
  assert.equal(pickTerm(w, id), '');
  setValue(w, id, text);
  goOn(w);
  assert.ok(w.zero, w.msg);
  setValue(w, other, text);
  goOn(w);
  assert.equal(w.phase, 'result', w.msg);
}
/** Starts to multiply or divide, with a number tapped if there is one to clear. */
function begin(w, move) {
  startMove(w, move);
  if (needsTap(w)) tapNumber(w);
}
function tapNumber(w) {
  const ids = SIDES.flatMap((s) => current(w)[s].flatMap((_, i) => Object.keys(amounts(w, s, i))));
  assert.ok(ids.some((id) => pickTerm(w, id) === ''), 'nothing to tap');
}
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
      for (const i of stage.groups[n].idx) assert.equal(goOn(w, () => pickTerm(w, stage.groups[n].s + i)), '');
    }
    else if (stage.kind === 'cut') {
      const pair = stage.pairs?.find((p) => !p.cut);
      if (pair) { assert.equal(cross(w, pair.b, pair.a), ''); continue; }
      const cuts = stage.cells.flatMap((c) => c.tops.flatMap((_, a) => c.bottoms.map((__, b) => [`${c.id}t${a}`, `${c.id}b${b}`])));
      assert.ok(cuts.some(([a, b]) => cross(w, a, b) === ''), 'nothing left to cross out');
    } else if (stage.kind === 'spread') {
      for (const [id, by] of Object.entries(stage.wants)) stage.vals[id] = termText(by);
      goOn(w);
    }
    assert.notEqual(w.tone, 'err', `${stage.kind}: ${w.msg}`);
  }
  assert.equal(stageOf(w), null);
}
const plain = (html) => html.replace(/<[^>]+>/g, '');
const inPlay = (w) => plain(boardRows(w).findLast((r) => r.kind === 'head').margin); // the margin of the last step
const written = (w) => boardRows(w).filter((r) => r.kind === 'eq' && !r.live).map((r) => `${plain(r.l)}=${plain(r.r)}`.replace(/\s/g, ''));

test('a 0 left in a right line is written, then dropped', () => {
  const w = newWork({ left: [X(2), N(8)], right: [X(1), N(10)] });
  clear(w, 'R0', 'L0', '-x');
  assert.ok(fill(w, { L0: 'x' }));
  assert.equal(lineText(current(w)), 'x + 8 = 10');
  assert.deepEqual(written(w), ['2x+8=x+10', 'x+8=0+10', 'x+8=10']);
  assert.deepEqual(columns(current(w).R, false).length, 2); // the number, and an empty column
  clear(w, 'L1', 'R0', '-8');
  fill(w, { R0: '2' });
  assert.equal(w.phase, 'solved');
  assert.equal(lineText(current(w)), 'x = 2');
  const rows = boardRows(w, solveSteps({ left: [X(2), N(8)], right: [X(1), N(10)], solution: 'one' }).find((s) => s.check));
  assert.equal(rows.filter((r) => r.kind === 'head').at(-1).title, 'Check');
  assert.ok(rows.some((r) => r.done));
});

test('the pair that cancels is slashed once the student crosses it out, not before', () => {
  const w = newWork({ left: [X(2), N(8)], right: [N(10)] });
  clear(w, 'L1', 'R0', '-8');
  assert.ok(!JSON.stringify(boardRows(w)).includes('v4-slash'));
  assert.deepEqual(canceled(current(w)), [{ side: 'L', i: 1 }]);
  fill(w, { R0: '2' });
  assert.equal(JSON.stringify(boardRows(w)).match(/v4-slash/g).length, 2);
});

test('Undo goes back one thing at a time: the other side, the opposite, the tap, and then the move', () => {
  const w = newWork({ left: [X(2), N(8)], right: [N(10)] });
  clear(w, 'L1', 'R0', '-8');
  assert.ok(canRetype(w));
  stepBack(w);
  assert.equal(w.phase, 'place');
  assert.deepEqual([w.vals, w.tap, w.zero], [{ L1: '-8', R0: '-8' }, 'L1', true]);
  stepBack(w);
  assert.deepEqual([w.vals, w.zero], [{ L1: '-8' }, true]);
  stepBack(w); // its box opens again, with what was typed
  assert.deepEqual([w.vals, w.zero], [{ L1: '-8' }, false]);
  assert.match(boardRows(w).at(-1).l, /value="-8"/);
  stepBack(w);
  assert.deepEqual([w.vals, w.tap], [{}, 'L1']);
  stepBack(w);
  assert.equal(w.tap, '');
  stepBack(w);
  assert.equal(w.phase, 'pick');
  assert.equal(w.lines.length, 1);
});

test('typed text is never written as HTML', () => {
  const w = newWork({ left: [X(2), N(8)], right: [N(10)] });
  startMove(w, '+');
  pickTerm(w, 'L1');
  setValue(w, 'L1', '"><b>');
  assert.ok(!JSON.stringify(boardRows(w)).includes('<b>'));
  submitStep(w);
  assert.ok(w.slip && /can.t read/.test(w.msg));
});

test('checking at the end points at the wrong step', () => {
  const w = newWork({ left: [X(2), N(8)], right: [N(10)] }, 'end');
  clear(w, 'L1', 'R0', '-8');
  fill(w, { L1: '0', R0: '3' });
  begin(w, '/');
  fill(w, { L0: '2', R0: '2' });
  fill(w, { L0: 'x', R0: '3/2' });
  review(w);
  assert.equal(w.phase, 'review');
  const heads = boardRows(w).filter((r) => r.kind === 'head');
  assert.deepEqual(heads.map((r) => r.marked), [true, false]);
  assert.deepEqual(heads.map((r) => r.move), ['+', '/']); // the sign and the line beside each step's name
  assert.ok(boardRows(w).some((r) => r.bad));
  // The wrong opposite isn't given away until then either.
  const v = newWork({ left: [X(2), N(8)], right: [N(10)] }, 'end');
  clear(v, 'L1', 'R0', '8');
  assert.ok(!v.praise && !JSON.stringify(boardRows(v)).includes('sw-zero'));
  fill(v, { L1: '16', R0: '18' });
  assert.equal(lineText(current(v)), '2x + 16 = 18');
});

test('no solution goes on the board as the answer', () => {
  const w = newWork({ left: [X(2), N(8)], right: [X(2), N(10)] });
  clear(w, 'L0', 'R0', '-2x');
  fill(w, { R0: '0' });
  assert.match(hintsFor(w)[0], /8 = 10/);
  // The final step waits for the student, and a wrong choice doesn't finish the problem.
  assert.ok(choosing(w) && boardRows(w).at(-1).ask);
  for (const wrong of ['one', 'all']) { endWith(w, wrong); assert.deepEqual([w.phase, w.tone], ['pick', 'err']); }
  endWith(w, 'none');
  assert.equal(w.phase, 'solved');
  assert.match(boardRows(w).at(-2).summary, /never true/);
  assert.equal(boardRows(w).at(-1).html, 'No solution');
});

test('at the end only, any choice can be made, and a wrong one is marked when the work is checked', () => {
  const w = newWork({ left: [N(8)], right: [N(8)] }, 'end');
  endWith(w, 'one');
  assert.match(w.msg, /^One solution\. Check/);
  review(w);
  assert.deepEqual([w.phase, boardRows(w).at(-2).marked], ['review', true]);
  fixStep(w);
  assert.ok(choosing(w));
  endWith(w, 'all');
  review(w);
  assert.equal(w.phase, 'solved');
});

test('the answer is written again in a final step of its own, with the variable first', () => {
  const w = newWork({ left: [N(9)], right: [X(1), N(5)] });
  assert.ok(!choosing(w));
  clear(w, 'R1', 'L0', '-5');
  fill(w, { L0: '4' });
  assert.equal(w.phase, 'solved');
  const rows = boardRows(w);
  assert.deepEqual(rows.filter((r) => r.answer).map((r) => r.key), ['final']);
  assert.deepEqual([rows.at(-2).title, rows.at(-2).part, rows.at(-3).part], ['Final answer', 2, 1]);
  assert.match(rows.at(-2).summary, /written with x first/);
});

test('the opposite is checked, and a wrong one says what it makes', () => {
  const start = () => { const w = newWork({ left: [N(-47)], right: [X(9), N(-65)] }); startMove(w, '+'); return w; };
  const w = start();
  submitStep(w);
  assert.ok(w.slip && /Tap the term/.test(w.msg));
  assert.deepEqual(canClear(w), ['L0', 'R0', 'R1']);
  assert.equal(pickTerm(w, 'R1'), '');
  assert.equal(w.msg, 'What\u2019s the opposite of \u221265?');
  const says = (text, re, slip = false) => { setValue(w, 'R1', text); submitStep(w); assert.match(w.msg, re); assert.deepEqual([w.slip, w.zero, w.bad], [slip, false, ['R1']]); };
  says('', /Type the opposite/, true);
  says('??', /can.t read/, true);
  says('-65', /^\u221265 \+ \(\u221265\) makes \u2212130, not 0\. The opposite is on the other side/);
  says('60', /makes \u22125, not 0\. Opposites are the same distance/);
  says('65x', /not like terms/);
  says('0', /Adding 0/);
  for (const text of ['65', '+65']) {
    const v = start();
    pickTerm(v, 'R1');
    assert.equal(plain(boardRows(v)[1].r).trim(), '9x\u2212 65');
    setValue(v, 'R1', text);
    goOn(v);
    assert.ok(v.zero);
    assert.match(v.praise, /add to 0/);
    assert.match(v.msg, /add \+65 to the left side/);
    assert.match(inPlay(v), /^Show your work\u221265 \+ 65 = 0/);
    submitStep(v);
    assert.ok(v.slip && /left side needs \+65/.test(v.msg));
    setValue(v, 'L0', '60');
    submitStep(v);
    assert.match(v.msg, /left side needs \+65 too/);
    assert.deepEqual([v.slip, v.bad], [false, ['L0']]);
    setValue(v, 'L0', text);
    goOn(v);
    build(v, () => boardRows(v));
    assert.match(inPlay(v), /\u221247 \+ 65 = $/);
    assert.ok(fill(v, { L0: '18' }), v.msg); // the 0 isn't asked for again
    assert.equal(lineText(current(v)), '18 = 9x');
    assert.equal(boardRows(v)[0].title, 'Add 65 to both sides');
    assert.match(boardRows(v)[0].summary, /opposite of \u221265 is 65/);
  }
  // A negative opposite, with its link to subtracting.
  const u = newWork({ left: [X(2), N(6)], right: [N(14)] });
  clear(u, 'L1', 'R0', '-6');
  assert.match(plain(boardRows(u).find((r) => r.kind === 'op').l), /\+ \(\u22126\)/);
  assert.match(answerWrong('Why.', 2), /press Hint/i);
});

test('30/6 is written as a product, and any two numbers that match can be crossed out', () => {
  assert.deepEqual(readProduct('5.6'), [5, 6]);
  assert.deepEqual(readProduct('5 · 6'), [5, 6]);
  assert.equal(readProduct('5.'), null);
  const w = newWork({ left: [X(6)], right: [N(30)] });
  startMove(w, '/');
  assert.ok(needsTap(w));
  assert.match(pickTerm(w, 'R0'), /30 isn\u2019t next to x/);
  assert.equal(pickTerm(w, 'L0'), '');
  assert.match(w.msg, /clearing 6\. What do you divide both sides by/);
  Object.assign(w.vals, { L0: '6', R0: '6' });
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
  assert.match(cross(w, 'R0t0', 'L0b0'), /different fractions/);
  assert.match(cross(w, 'R0t0', 'R0t1'), /both on the top/);
  assert.equal(cross(w, 'R0t0', 'R0b0'), ''); // 10 and 6: 5 and 3 are left
  assert.equal(cross(w, 'R0b0', 'R0t1'), ''); // 3 and 3
  assert.equal(cross(w, 'L0t0', 'L0b0'), '');
  assert.equal(stageOf(w), null);
  fill(w, { L0: 'x', R0: '5' });
  assert.equal(w.phase, 'solved');
  assert.deepEqual(written(w), ['6x6=306', '1x=5', 'x=5', 'x=5']);
});

test('a fraction can be split as far as the student likes, and one split at a time taken back', () => {
  const start = () => { const w = newWork({ left: [X(6)], right: [N(30)] }); begin(w, '/'); Object.assign(w.vals, { L0: '6', R0: '6' }); submitStep(w); cross(w, 'L0t0', 'L0b0'); return w; };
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
  assert.equal(cross(w, 'R0t0', 'R0b0'), ''); // or 6 goes into 30 as it is
  assert.equal(stageOf(w), null);
  const v = start();
  cut(v, 'R0t0', '5.6', '');
  assert.equal(cross(v, 'R0t1', 'R0b0'), '');
  assert.equal(stageOf(v), null);
});

test('a split opens one box at a time until the numbers make it', () => {
  const w = newWork({ left: [X(3)], right: [N(24)] });
  begin(w, '/'); Object.assign(w.vals, { L0: '3', R0: '3' }); submitStep(w);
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

test('a split goes on by itself once a number can only be finished', () => {
  const at = (n, ...vals) => splitStep({ splitting: { id: 'R0t0', n }, vals: Object.fromEntries(vals.map((v, i) => [`f${i}`, v])) }, vals.length - 1);
  assert.deepEqual([at(18, '6'), at(18, '6', '3'), at(12, '2', '2'), at(12, '2', '2', '3')], ['next', 'done', 'next', 'done']);
  assert.deepEqual([at(36, '1'), at(36, '12'), at(36, '12', '3')], ['', 'next', 'done']); // 12 and 18 start with a 1
  assert.deepEqual([at(48, '2'), at(48, '24'), at(48, '2', '2')], ['', 'next', '']); // it could be 24
  assert.deepEqual([at(18, '5'), at(18, '18'), at(18, '1'), at(18, '')], ['', '', '', '']);
});

test('a fraction that was left as it was is written simplified, and says so', () => {
  const w = newWork({ left: [X(12)], right: [N(18)] });
  begin(w, '/'); Object.assign(w.vals, { L0: '12', R0: '12' }); submitStep(w);
  typeAnswer(w, 'L0', 'x'); typeAnswer(w, 'R0', '18/12');
  submitStep(w);
  if (w.phase === 'result') submitStep(w); // it is offered once
  assert.deepEqual(leftAlone(w, w.lines[0]), [{ id: 'R0', from: '18/12', to: '3/2' }]);
  assert.match(boardRows(w)[0].margin, /simplified for you/);
});

test('the pairs are written once everything is tapped, and x is +1x when a number multiplies it', () => {
  const w = newWork({ left: [G(-10, [X(1), N(-24)])], right: [N(5)] });
  startMove(w, 'distribute');
  tapAll(w);
  assert.equal(stageOf(w), null);
  fill(w, { L0_0: '-10x', L0_1: '240' });
  assert.deepEqual(written(w), ['−10(x−24)=5', '(−10)(+1x)+(−10)(−24)=5', '−10x+240=5']);
  const v = newWork({ left: [{ ...G(2, [X(1), N(2)]), m: 'a' }], right: [N(5)], solveFor: 'x' });
  startMove(v, 'distribute');
  tapAll(v);
  assert.match(plain(boardRows(v).at(-2).l), /\(\+x\)/); // beside a letter it stays x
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
  assert.equal(stageOf(w), null);
  const x = newWork({ left: [X(-1)], right: [N(5)] });
  startMove(x, '/');
  assert.equal(x.hidden, 'L0');
  assert.deepEqual(amounts(x, 'L', 0), {});
  setValue(x, 'h:L0', '1');
  submitStep(x);
  assert.equal(pickTerm(x, 'L0'), '');
  assert.match(x.msg, /clearing \u22121/);
});

test('adding and subtracting each have a button, and multiplying the wrong way is explained once, with the other way offered', () => {
  assert.deepEqual(MOVES.map((m) => m.label), ['Distribute', 'Combine like terms', 'Add to both sides', 'Subtract from both sides', 'Multiply both sides', 'Divide both sides']);
  const start = () => { const v = newWork({ left: [X(6)], right: [N(30)] }); begin(v, '*'); Object.assign(v.vals, { L0: '6', R0: '6' }); submitStep(v); return v; };
  const v = start();
  assert.match(v.msg, /6x times 6 is 36x/);
  assert.deepEqual(swapsOf(v).map((q) => q.label), ['Divide by 6 instead']);
  submitStep(v); // and can still be done
  assert.equal(v.phase, 'result');
  const w = start();
  swapMove(w, '/');
  assert.deepEqual([swapsOf(w), w.move, w.tap], [[], '/', 'L0']);
  submitStep(w);
  assert.equal(stageOf(w).kind, 'cut');
});

test('multiplying and dividing go around a whole side, and then to every term', () => {
  const start = (eq, move, l, r) => { const w = newWork(eq); begin(w, move); Object.assign(w.vals, { L0: l, R0: r }); submitStep(w); return w; };
  const fractions = { left: [X(1, 4), N(3)], right: [N(7)] };
  const w = newWork(fractions);
  startMove(w, '*');
  assert.deepEqual(['L', 'R'].flatMap((s) => columns(current(w)[s], false).flatMap((_, i) => Object.keys(amounts(w, s, i)))), ['L0d', 'L1', 'R0']);
  assert.match(pickTerm(w, 'L1'), /3 isn\u2019t next to x or under a fraction bar/);
  assert.ok(boardRows(w).at(-1).l.includes('sw-later')); // room for the box and the parentheses
  assert.equal(pickTerm(w, 'L0d'), '');
  Object.assign(w.vals, { L0: '4', R0: '4' });
  submitStep(w);
  assert.equal(stageOf(w).kind, 'spread');
  Object.assign(stageOf(w).vals, { L0: '4', L1: '', R0: '4' });
  submitStep(w);
  assert.ok(w.slip && /3 has to be multiplied too/.test(w.msg));
  stageOf(w).vals.L1 = '3';
  submitStep(w);
  assert.match(w.msg, /both sides by 4, so 3 has to be multiplied by 4 too/);
  assert.deepEqual([w.slip, w.bad], [false, ['b:L1']]);
  build(w);
  fill(w, { L0: 'x', L1: '12', R0: '28' });
  assert.equal(lineText(current(w)), 'x + 12 = 28');
  assert.deepEqual(written(w).slice(0, 1), ['4(x4+3)=4(7)']);
  const v = start({ left: [X(3), N(24)], right: [N(12)] }, '/', '3', '3');
  assert.deepEqual(Object.keys(stageOf(v).wants), ['L0', 'L1', 'R0']);
  build(v, () => boardRows(v));
  fill(v, { L0: 'x', L1: '8', R0: '4' });
  assert.deepEqual(written(v).slice(0, 2), ['3x+243=123', '3x3+243=123']);
  const why = (re, ...how) => { const q = start(fractions, ...how); assert.equal(q.phase, 'place'); assert.match(q.msg, re); };
  why(/Multiplying by 0/, '*', '0', '0');
  why(/can.t divide by 0/, '/', '0', '0');
  why(/left side is multiplied by 4 and the right side by 3/, '*', '4', '3');
  why(/would still be equal, but x\/4 times 5 is 5x\/4/, '*', '5', '5');
  for (const by of ['-4', '3/2', '12', '100']) build(start(fractions, '*', by, by).phase === 'place' ? (() => { const q = start(fractions, '*', by, by); submitStep(q); return q; })() : start(fractions, '*', by, by));
});

test('any fraction can be worked out with the factor boxes, and never has to be', () => {
  const labels = (w) => simplifyChoices(w).map((q) => q.label);
  const make = (eq, move, by) => { const w = newWork(eq); if (move === 'distribute' || move === 'combine') startMove(w, move); else begin(w, move); if (by) Object.assign(w.vals, { L0: by, R0: by }); if (by) submitStep(w); return w; };
  const cutAll = (w) => { for (let g = 0; g < 20 && stageOf(w); g++) { const c = stageOf(w).cells.flatMap((q) => q.tops.flatMap((_, a) => q.bottoms.map((__, b) => [`${q.id}t${a}`, `${q.id}b${b}`]))); assert.ok(c.some(([a, b]) => cross(w, a, b) === '')); } };
  const shown = (w) => assert.ok(!/undefined|NaN|\[object/.test(JSON.stringify(boardRows(w))));
  // Typed in the step before the margin is worked out, 4/12 is right, and it gets the boxes once.
  const w = make({ left: [X(1), N(1, 2), N(-1, 6)], right: [N(5)] }, 'combine');
  build(w);
  assert.deepEqual(labels(w), []);
  typeAnswer(w, 'L1', '4/12');
  assert.deepEqual(labels(w), ['Simplify 4/12']);
  assert.equal(submitStep(w), false);
  assert.match(w.msg, /4\/12 is right/);
  assert.match(saySimple(w), /goes into both 4 and 12/);
  hint(w); shown(w);
  assert.equal(split(w, 'L1b0'), '');
  Object.assign(stageOf(w).vals, { f0: '3', f1: '4' });
  submitStep(w);
  cutAll(w);
  shown(w);
  assert.equal(w.vals.L1, '');
  typeAnswer(w, 'L1', '1/3');
  assert.ok(submitStep(w), w.msg);
  shown(w);
  // 7/4 is simplified already, and Undo closes the boxes.
  const v = make({ left: [X(4)], right: [N(7)] }, '/', '4');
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
  const u = make({ left: [X(1, 6), X(1, 2)], right: [N(2)] }, 'combine');
  build(u);
  typeAnswer(u, 'L0', '4x/6');
  submitStep(u);
  assert.match(u.msg, /4\/6 is right. Can it be simpler/);
  shown(u);
  assert.equal(stageOf(u).cells[0].tops[0].n, 4);
  typeInstead(u);
  assert.ok(submitStep(u), u.msg);
  assert.equal(lineText(current(u)), '2x/3 = 2');
  // Distributing a fraction: 2/3 \u00b7 6 before it is multiplied.
  const d = make({ left: [{ ...G(2, [X(6), N(9)]), v: { p: 2, q: 3 } }], right: [N(10)] }, 'distribute');
  tapAll(d);
  assert.deepEqual(labels(d), []); // the numbers are ready to split and cross out, in the margin
  assert.match(boardRows(d)[0].margin, /data-token="L0_0t1".*data-work="L0_0:0c"/);
  shown(d);
  cutAll(d);
  fill(d, { L0_0: '4x', L0_1: '6' });
  assert.equal(lineText(current(d)), '4x + 6 = 10');
  shown(d);
  // A fraction coefficient over a number: 2/3 over 4 is 2 over 3 \u00b7 4.
  const f = make({ left: [X(2, 3)], right: [N(8)] }, '/', '4');
  if (f.phase === 'place') submitStep(f);
  assert.deepEqual(stageOf(f).cells.find((c) => c.id === 'L0').bottoms.map((q) => q.n), [3, 4]);
  // Clearing fractions: 12 can be split to show the 4.
  const c = make({ left: [X(1, 4), N(1, 3)], right: [N(7)] }, '*', '12');
  for (const id of Object.keys(stageOf(c).wants)) stageOf(c).vals[id] = '12';
  submitStep(c);
  assert.equal(split(c, 'L0t0'), '');
  Object.assign(stageOf(c).vals, { f0: '3', f1: '4' });
  submitStep(c);
  shown(c);
  assert.match(inPlay(c), /3 \u00b7 4/);
  cutAll(c);
  fill(c, { L0: '3x', L1: '4', R0: '84' });
  assert.equal(lineText(current(c)), '3x + 4 = 84');
});

test('what is left can be typed without splitting, sign and all', () => {
  const start = (left, right, by) => { const w = newWork({ left, right }); begin(w, '/'); Object.assign(w.vals, { L0: by, R0: by }); submitStep(w); return w; };
  for (const eight of ['-8', '\u22128']) {
    const w = start([N(-16)], [X(2)], '2');
    assert.equal(stageOf(w).kind, 'cut');
    assert.match(w.msg, /^Work out each one\.$/);
    assert.match(inPlay(w), /\u2212162 = \u2212162 = 2x2 = 2 \u00b7 x2 = $/); // the sign is typed, as it is part of the answer
    submitStep(w);
    assert.ok(w.slip); // nothing typed yet
    typeAnswer(w, 'L0', '7');
    typeAnswer(w, 'R0', 'x');
    submitStep(w);
    assert.match(w.msg, /tap a number to split it/);
    assert.deepEqual([w.bad, w.vals.L0, stageOf(w).kind], [['L0'], '7', 'cut']);
    assert.match(hintsFor(w).at(-1), /\u221216 divided by 2 is \u22128/);
    typeAnswer(w, 'L0', '8');
    submitStep(w);
    assert.match(w.msg, /different signs make a negative/);
    typeAnswer(w, 'L0', eight);
    assert.ok(submitStep(w), w.msg);
    assert.equal(lineText(current(w)), 'x = \u22128');
  }
  // What was typed is still there after a split is opened and closed, and 3/2 is right for 18/12.
  const v = start([X(12)], [N(18)], '12');
  typeAnswer(v, 'L0', 'x');
  // 18/12 is right, and its numbers are there to split already. It makes way for what is left once they are crossed out.
  const u = start([X(12)], [N(18)], '12');
  typeAnswer(u, 'L0', 'x');
  typeAnswer(u, 'R0', '18/12');
  assert.deepEqual(simplifyChoices(u), []);
  submitStep(u);
  assert.match(u.msg, /18\/12 is right. Can it be simpler/);
  assert.ok(!stageOf(u).extra);
  assert.equal(cross(u, 'R0t0', 'R0b0'), '');
  assert.equal(u.vals.R0, '');
  split(v, 'R0t0');
  boardRows(v);
  stepBack(v);
  assert.equal(v.vals.L0, 'x');
  typeAnswer(v, 'R0', '3/2');
  assert.ok(submitStep(v), v.msg);
  assert.equal(v.phase, 'solved');
});

test('the small work under the amounts carries into the next line', () => {
  const start = (left, right, ...how) => { const w = newWork({ left, right }); clear(w, ...how); build(w, () => boardRows(w)); return w; };
  const boxes = (w) => (JSON.stringify(boardRows(w)).match(/data-slot=\\"[LR]\d+/g) ?? []).map((q) => q.slice(-2));
  const w = start([N(-14)], [X(2), N(2)], 'R1', 'L0', '-2');
  assert.deepEqual(boxes(w), ['L0']);
  assert.match(inPlay(w), /2 \+ \(−2\) = 2 − 2 = 0.*−14 \+ \(−2\) = −14 − 2 = $/);
  assert.ok(fill(w, { L0: '-16' }), w.msg);
  assert.deepEqual(written(w), ['−14=2x+2', '−16=2x+0', '−16=2x']);
  // x has nothing above it on the left, so it is written there and there is nothing left to type.
  const v = start([N(10)], [X(2), N(4)], 'R0', 'L1', '-2x');
  assert.deepEqual(boxes(v), []);
  assert.match(v.msg, /Nothing else to work out/);
  hint(v);
  assert.ok(submitStep(v), v.msg);
  assert.equal(lineText(current(v)), '10 − 2x = 4');
  // Unlike fractions go on from the same denominator.
  const u = start([X(1), N(1, 2)], [N(5, 6)], 'L1', 'R0', '-1/2');
  const [sheet] = sheetsOf(u);
  assert.match(inPlay(u).replace(/\s/g, ''), /56\+\(−12\)=56−12=−$/);
  const over = (parts) => Object.entries(parts).forEach(([key, text]) => typeWork(u, sheet, 0, key, text));
  submitStep(u);
  assert.ok(u.slip && /same bottom number first/.test(u.msg));
  over({ n0: '5', d0: '6', n1: '2', d1: '4' });
  submitStep(u);
  assert.match(u.msg, /bottoms have to match/);
  over({ n1: '1', d1: '6' });
  submitStep(u);
  assert.match(u.msg, /changes the size of 1\/2/);
  assert.match(hintsFor(u)[1], /Use 6 for the bottoms: 5\/6 is 5\/6 and 1\/2 is 3\/6/);
  over({ n1: '3' });
  typeLine(u, sheet, 1, '2/6');
  assert.equal(u.vals.R0, '2/6');
  // 2/6 can be simpler, and that is done in the margin too.
  assert.match(boardRows(u)[0].margin, /data-work="R0:1r".*data-token="R0rt0"/);
  submitStep(u);
  assert.match(u.msg, /2\/6 is right. Can it be simpler/);
  typeAnswer(u, 'R0', '1/3');
  assert.ok(submitStep(u), u.msg);
  assert.match(plain(boardRows(u)[0].margin).replace(/\s/g, ''), /=56−36=13$/);
});

test('an answer that can be simplified has a second box after it, and its numbers under it', () => {
  const start = () => { const w = newWork({ left: [X(1), N(-11, 6)], right: [N(19, 6)] }); clear(w, 'L1', 'R0', '-11/6', '-'); build(w); return [w, sheetsOf(w)[0]]; };
  const has = (w, what) => boardRows(w)[0].margin.includes(what);
  const [w, sheet] = start();
  // What is as simple as it gets goes straight into the step.
  for (const text of ['5', '7/6', '-3', '30', '30/']) {
    typeWork(w, sheet, 0, 'c', text);
    assert.equal(w.vals.R0, text);
    assert.ok(!has(w, 'R0:0r') && !has(w, 'data-token'), text);
  }
  typeWork(w, sheet, 0, 'c', '30/6');
  assert.equal(w.vals.R0, '30/6');
  assert.ok(has(w, 'data-work="R0:0r"') && has(w, 'data-token="R0rt0"'));
  assert.match(w.msg, /can be simplified/);
  // Typed without splitting anything.
  typeWork(w, sheet, 0, 'r', '6');
  assert.equal(w.vals.R0, '6');
  submitStep(w);
  assert.match(w.msg, /30\/6 doesn\u2019t simplify to 6/);
  assert.deepEqual(w.offs.map((q) => q.key), ['r']);
  stepBack(w);
  assert.equal(w.vals.R0, '30/6');
  // Or split and crossed out, and then the box in the step waits for what is left.
  assert.equal(split(w, 'R0rt0'), '');
  Object.assign(stageOf(w).vals, { f0: '6', f1: '5' });
  submitStep(w);
  assert.equal(cross(w, 'R0rt0', 'R0rb0'), '');
  assert.deepEqual([w.vals.R0, stageOf(w)], ['', null]);
  submitStep(w);
  assert.ok(w.slip && /What is left of 30\/6/.test(w.msg));
  // Undo takes back one thing at a time.
  typeAnswer(w, 'R0', '5');
  assert.equal(sheet.lines[0].r, '5');
  stepBack(w);
  assert.equal(w.vals.R0, '');
  stepBack(w);
  assert.deepEqual([w.vals.R0, stageOf(w).cells[0].tops.length], ['30/6', 2]);
  stepBack(w);
  assert.equal(stageOf(w).cells[0].tops.length, 1);
  stepBack(w);
  assert.deepEqual([w.vals.R0, stageOf(w)], ['', null]);
  assert.ok(!has(w, 'data-token'));
  // Once it is done, it reads 30/6 = 5.
  typeWork(w, sheet, 0, 'c', '30/6');
  typeWork(w, sheet, 0, 'r', '5');
  assert.ok(submitStep(w), w.msg);
  assert.equal(lineText(current(w)), 'x = 5');
  assert.match(plain(boardRows(w)[0].margin), /= 306= 5$/);
});

test('work in the margin is written the simpler way beside it', () => {
  // A sum without its parentheses, also while numbers are being picked.
  const w = inMargin({ left: [X(1), N(2), N(-3), N(5)], right: [N(7)] });
  const [sheet] = sheetsOf(w);
  const same = () => /sw-same">([^<]*)</.exec(boardRows(w)[0].margin)[1];
  typeWork(w, sheet, 0, 'a', '2');
  assert.equal(same(), '');
  typeWork(w, sheet, 0, 'b', '-3');
  assert.equal(same(), '= 2 \u2212 3');
  typeWork(w, sheet, 0, 'b', '5');
  assert.equal(same(), '');
  // Dividing with a fraction is multiplying by it flipped, with the numbers to cross out there.
  const start = (left, right, by) => { const v = newWork({ left, right }); begin(v, '/'); Object.assign(v.vals, { L0: by, R0: by }); submitStep(v); return v; };
  const v = start([X(2, 3)], [N(5, 6)], '2/3');
  assert.match(inPlay(v), /2x3 \u00f7 23 = 2x3 \u00b7 32 = 56 \u00f7 23 = 56 \u00b7 32 = $/);
  assert.equal(cross(v, 'L0t0', 'L0b1'), '');
  assert.equal(cross(v, 'L0t1', 'L0b0'), '');
  typeAnswer(v, 'L0', 'x');
  typeAnswer(v, 'R0', '5/9');
  submitStep(v);
  assert.match(v.msg, /Dividing by 2\/3 is the same as multiplying by 3\/2/);
  typeAnswer(v, 'R0', '5/4');
  assert.ok(submitStep(v), v.msg);
  assert.equal(lineText(current(v)), 'x = 5/4');
  // Whole numbers stay a fraction to simplify.
  assert.match(inPlay(start([X(6)], [N(30)], '6')), /306 = $/);
});

test('a fraction stays as it was, and the copy after it is split and crossed out', () => {
  const start = () => { const w = newWork({ left: [X(3)], right: [N(24)] }); begin(w, '/'); Object.assign(w.vals, { L0: '3', R0: '3' }); submitStep(w); return w; };
  const w = start();
  assert.match(inPlay(w), /243 = 243 = $/);
  assert.equal(split(w, 'R0t0'), '');
  Object.assign(stageOf(w).vals, { f0: '8', f1: '3' });
  submitStep(w);
  assert.match(inPlay(w), /243 = 8 \u00b7 33 = $/);
  assert.equal(cross(w, 'R0t1', 'R0b0'), '');
  assert.equal(cross(w, 'L0t0', 'L0b0'), '');
  typeAnswer(w, 'L0', 'x');
  typeAnswer(w, 'R0', '8/1');
  assert.ok(submitStep(w), w.msg);
  assert.match(plain(boardRows(w)[0].margin), /243 = 8 \u00b7 33 = 8$/); // not 8/1
  // Typed without splitting, there is no copy left.
  const v = start();
  typeAnswer(v, 'L0', 'x');
  typeAnswer(v, 'R0', '8');
  assert.ok(submitStep(v), v.msg);
  assert.match(plain(boardRows(v)[0].margin), /243 = 8$/);
  assert.doesNotMatch(plain(boardRows(v)[0].margin), /243 = 243/);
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
  assert.equal(stageOf(w), null);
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

test('a like term is circled or boxed as it is tapped, and the last one of a group finishes it', () => {
  // 3x \u2212 2x + 4x \u2212 12 = 5x \u2212 2
  const w = newWork({ left: [X(3), X(-2), X(4), N(-12)], right: [X(5), N(-2)] });
  startMove(w, 'combine');
  const html = () => JSON.stringify(boardRows(w));
  const rings = () => (html().match(/data-ring|data-box/g) ?? []).length;
  assert.equal(stageOf(w).kind, 'like');
  assert.equal(rings(), 0);
  assert.equal(boardRows(w).length, 2); // the heading and the equation
  assert.equal(pickTerm(w, 'L0'), '');
  assert.equal(rings(), 1);
  // One that doesn't go with it is explained right away, and isn't picked.
  assert.match(pickTerm(w, 'L3'), /3x has an x, and \u221212 doesn/);
  assert.match(pickTerm(w, 'R0'), /opposite sides/);
  assert.ok(!/data-box/.test(html()));
  assert.deepEqual(stageOf(w).picked, ['L0']);
  pickTerm(w, 'L0'); // tapped again to let go
  assert.equal(rings(), 0);
  for (const id of ['L0', 'L2']) assert.equal(pickTerm(w, id), '');
  assert.equal(rings(), 2);
  assert.equal(stageOf(w).kind, 'like'); // one more to find
  assert.equal(pickTerm(w, 'L1'), '');
  assert.equal(stageOf(w), null);
  assert.equal(rings(), 3); // the terms with nothing like them stay as they are
  stepBack(w); // Undo opens the last group again
  assert.deepEqual([stageOf(w).kind, stageOf(w).found], ['like', []]);
  assert.match(pickTerm(w, 'R1'), /Nothing else on the right side/);
  assert.deepEqual(stageOf(w).picked, []);
  stepBack(w);
  assert.equal(w.phase, 'pick');
});

test('the other side gets a box under its like term, or at the end', () => {
  const open = (w) => SIDES.flatMap((s) => sumBoxes(w, s).filter((b) => !b.hidden).map((b) => b.id));
  const start = (left, right, id, text) => { const w = newWork({ left, right }); startMove(w, '+'); assert.deepEqual(open(w), []); pickTerm(w, id); assert.ok(open(w).includes(id) && open(w).some((q) => q[0] !== id[0])); setValue(w, id, text); submitStep(w); return w; };
  assert.deepEqual(open(start([X(3), N(24)], [X(1), N(-6)], 'R0', '-x')), ['L0', 'R0']);
  assert.deepEqual(open(start([X(3), N(24)], [X(1)], 'L1', '-24')), ['L1', 'R1']);
  assert.deepEqual(open(start([X(3), N(24)], [N(0)], 'L1', '-24')), ['L1', 'R0']);
  const w = start([X(3), N(5), N(24)], [X(1), N(-6)], 'R1', '6');
  assert.deepEqual(open(w), ['L1', 'L2', 'R1']);
  setValue(w, 'L2', '6'); // it goes in once
  assert.deepEqual(open(w), ['L2', 'R1']);
  setValue(w, 'L2', ' ');
  assert.deepEqual(open(w), ['L1', 'L2', 'R1']);
});

test('like terms are written together in parentheses, and then as what they make', () => {
  const w = newWork({ left: [N(-5), X(8), X(-3), N(12)], right: [N(22)] });
  startMove(w, 'combine');
  for (const ids of [['L0', 'L3'], ['L1', 'L2']]) { for (const id of ids) assert.equal(pickTerm(w, id), ''); }
  assert.equal(stageOf(w), null); // the lines are written as soon as the groups are found
  // Each group has a box in the next line, in its own color.
  const last = () => boardRows(w).at(-1).l;
  assert.match(last(), /sw-L1".*data-join="L0">\+.*sw-L0"/);
  assert.match(last(), /sw-of-x.*sw-of-n/);
  setValue(w, 'L0', '-7');
  assert.match(last(), /sw-later" data-join="L0"/); // 5x \u22127, not 5x + \u22127
  fill(w, { L0: '7', L1: '5x' });
  assert.equal(lineText(current(w)), '5x + 7 = 22');
  assert.deepEqual(written(w).slice(1), ['(8x\u22123x)+(\u22125+12)=22', '5x+7=22']);
  // A negative one is taken away, and a 0 is written before it is dropped.
  const v = newWork({ left: [X(9), N(-7), X(-7), N(3)], right: [X(4), X(-4), N(2)] });
  startMove(v, 'combine');
  fill(v, { L0: '2x', L1: '-4', R0: '0' });
  assert.deepEqual(written(v).slice(-2), ['2x\u22124=0+2', '2x\u22124=2']);
});

test('parentheses can be multiplied or divided on both sides without opening them', () => {
  for (const [sign, by, eq, what] of [['/', '-2', { left: [G(-2, [X(1), N(3)])], right: [N(10)] }, 'x + 3 = −5'], ['*', '3', { left: [G(2, [X(1), N(3)]), X(1, 3)], right: [N(10)] }, '6(x + 3) + x = 30']]) {
    const w = newWork(eq);
    begin(w, sign);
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
    if (solvedState({ L: line.L, R: line.R }, w.v) === 'gone') { assert.ok(choosing(w)); endWith(w, eq.solution); break; }
    const move = nextMove({ L: line.L, R: line.R }, w.v, 'clear');
    const both = (sign, text) => {
      startMove(w, sign);
      hint(w);
      if (w.hidden) { setValue(w, `h:${w.hidden}`, '1'); submitStep(w); }
      if (needsTap(w)) { tapNumber(w); hint(w); }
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
      startMove(w, '+');
      assert.match(hintsFor(w)[1], /^Tap /);
      hint(w);
      assert.equal(pickTerm(w, from + i), '');
      hint(w);
      const by = termText({ ...t, v: { ...t.v, p: -t.v.p } });
      setValue(w, from + i, by);
      goOn(w);
      hint(w);
      boardRows(w);
      setValue(w, sumBoxes(w, other).find((b) => !b.hidden).id, by);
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
  // Work with nothing wrong in it earns every point, and has a place in the report.
  const { items } = finished(newRecord(eq, 'a'), w, '2026-12-28T15:00:00.000Z');
  assert.ok(items.some((q) => q.side === 'algebra'));
  for (const q of items) {
    assert.equal(q.points, 1, `${eq.text}: ${JSON.stringify(q)}`);
    assert.ok(q.did && q.line && !/undefined|NaN|\[object/.test(JSON.stringify(q)));
    if (q.side === 'number') assert.ok(q.op === 'simplify' || SKILLS[q.op][q.type][q.skill], JSON.stringify(q));
  }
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

test('one-step and two-step equations are solved in the ways that were picked', () => {
  const picks = [
    ...OPERATIONS.one.list.map(({ id }) => ['one-step', { one: [id] }, id]),
    ...OPERATIONS.two.list.map(({ id }) => ['two-step', { two: [id] }, id]),
  ];
  for (const [kind, solveBy, want] of picks) {
    for (const variables of ['one', 'literal']) {
      for (const { id: level } of LEVELS) {
        for (const { id: numbers } of NUMBERS) {
          for (const negatives of ['on', 'off']) {
            let last = '';
            for (let i = 0; i < 4; i++) {
              const eq = makeEquation({ kinds: [kind], solveBy, variables, level, numbers: [numbers], negatives, answers: i % 2 ? 'any' : 'integers' }, Math.random, last);
              const has = solvedBy(eq);
              const about = `${eq.text} (${want}, ${numbers}, ${level})`;
              // Only a fraction times x has a fraction in it and an integer for an answer, and dividing by it works too.
              if (want === 'divide' && numbers === 'fractions' && i % 2 === 0 && variables === 'one') has.times = 'divide';
              assert.equal([has.plus, has.times].filter(Boolean).join('-'), want, about);
              assert.equal(eq.method, want, about);
              assert.equal(eq.solution, 'one', about);
              if (i % 2 === 0 && variables === 'one') assert.ok(Number.isInteger(eq.answer), about);
              if (negatives === 'off' && variables === 'one') assert.ok(!/(^|= )\u2212/.test(eq.text) && eq.answer > 0, about);
              assert.notEqual(eq.text, last);
              last = eq.text;
              solveAll(eq);
            }
          }
        }
      }
    }
  }
});

test('settings saved before the kinds were split up still open', () => {
  const kinds = (list) => readChoices({ kinds: list }).kinds;
  assert.deepEqual(kinds(['one-step']), ['one-step']);
  assert.deepEqual(kinds(['one-step', 'two-step']), ['two-step']);
  assert.deepEqual(kinds(['two-step', 'distribute', 'both-sides']), ['distribute', 'both-sides']);
  assert.deepEqual(kinds(LONGER.map((k) => k.id)), LONGER.map((k) => k.id));
  assert.deepEqual(readChoices(null).kinds, ['two-step']);
  for (const [name, { list }] of Object.entries(OPERATIONS)) {
    assert.deepEqual(readChoices({ type: 'two-step' }).solveBy[name], list.map((i) => i.id));
    assert.deepEqual(readChoices({ solveBy: { [name]: ['nope', list[1].id] } }).solveBy[name], [list[1].id]);
  }
  // The operations were named for what is in the equation, and now for how it is solved.
  assert.deepEqual(readChoices({ ops: { one: ['add'], times: ['multiply'], plus: ['add', 'subtract'] } }).solveBy, { one: ['subtract'], two: ['add-divide', 'subtract-divide'] });
});

test('the page has every part its script looks for', () => {
  const dir = new URL('../site/showing-work-v3/', import.meta.url);
  const html = readFileSync(new URL('index.html', dir), 'utf8');
  for (const [, id] of readFileSync(new URL('js/page.js', dir), 'utf8').matchAll(/\$\('([\w-]+)'\)/g)) assert.ok(html.includes(`id="${id}"`), id);
});

const inMargin = (eq, mode) => { const w = newWork(eq, mode); startMove(w, 'combine'); build(w, () => boardRows(w)); return w; };
/** Types a whole line in the margin. a and b are left out on the last line, where they are written already. */
function typeLine(w, sheet, i, c, a = '', b = '') {
  if (a) typeWork(w, sheet, i, 'a', a);
  if (b) typeWork(w, sheet, i, 'b', b);
  typeWork(w, sheet, i, 'c', c);
}

test('two like terms are added in the margin, and the answer is in its box as it is typed', () => {
  const w = inMargin({ left: [X(9), N(-7), X(-7), N(17)], right: [N(-12)] });
  const [xs, ns] = sheetsOf(w);
  assert.match(plain(boardRows(w)[0].margin), /9x \u2212 7x = .*\u22127 \+ 17 = /);
  submitStep(w);
  assert.match(w.msg, /What does 9x \u2212 7x make/);
  assert.ok(w.slip);
  typeLine(w, xs, 0, '1');
  assert.equal(w.vals.L0, '1');
  typeLine(w, xs, 0, '16x');
  assert.equal(w.vals.L0, '16x');
  // One press checks it all. What is missing is marked too, but what is wrong is said.
  submitStep(w);
  assert.match(w.msg, /^9x \u2212 7x doesn\u2019t make 16x/);
  assert.ok(!w.slip);
  assert.deepEqual([w.offs.map((q) => q.id), w.bad], [['L0', 'L1'], ['L0']]);
  typeLine(w, ns, 0, '24');
  submitStep(w);
  assert.match(w.msg, /doesn\u2019t make 16x.* The other marked answer needs another look too\.$/);
  assert.deepEqual(w.bad, ['L0', 'L1']);
  // The box in the step and the margin ask the same thing, so they always say the same.
  typeAnswer(w, 'L1', '10');
  assert.equal(totalOf(ns, w), '10');
  submitStep(w);
  assert.deepEqual([w.offs.length, w.bad], [1, ['L0']]); // the right one is kept
  typeLine(w, xs, 0, '2');
  submitStep(w);
  assert.match(w.msg, /still made of x terms, so x goes with the 2 too/);
  typeLine(w, xs, 0, '2x');
  stepBack(w); // takes back what was typed last
  assert.deepEqual([w.vals.L0, w.vals.L1], ['', '10']);
  typeLine(w, xs, 0, '2x');
  assert.ok(submitStep(w), w.msg);
  assert.equal(lineText(current(w)), '2x + 10 = \u221212');
  assert.match(plain(boardRows(w)[0].margin), /Your work9x \u2212 7x = 2x\u22127 \+ 17 = 10/);
});

test('each pair is multiplied in the margin, signs and all', () => {
  const w = newWork({ left: [N(2), G(-10, [X(1), N(-24)])], right: [N(5)] });
  startMove(w, 'distribute');
  tapAll(w);
  const [xs, ns] = sheetsOf(w);
  assert.match(inPlay(w), /\(\u221210\)\(\+1x\) = \(\u221210\)\(\u221224\) = $/);
  assert.match(plain(boardRows(w).at(-1).l), /^2\+\+$/); // 2 + [ ] + [ ], right under the pairs
  const says = (sheet, text, re) => { typeLine(w, sheet, 0, text); assert.equal(w.vals[sheet.id], text); submitStep(w); assert.match(w.msg, re); assert.ok(!w.slip); };
  typeLine(w, ns, 0, '240');
  says(xs, '-10', /\(\u221210\)\(\+1x\) doesn\u2019t make \u221210\. The x is multiplied too/);
  says(xs, '10x', /different signs make a negative/);
  typeLine(w, xs, 0, '-10x');
  says(ns, '-240', /the same signs make a positive/);
  says(ns, '34', /Multiply the numbers/);
  typeLine(w, ns, 0, '240');
  assert.ok(submitStep(w), w.msg);
  assert.equal(lineText(current(w)), '2 \u2212 10x + 240 = 5');
  assert.match(plain(boardRows(w)[0].margin), /\(\u221210\)\(\+1x\) = \u221210x\(\u221210\)\(\u221224\) = 240$/);
  // With a fraction, Undo takes back whatever was done last, and keeps the rest.
  const v = newWork({ left: [{ ...G(-2, [X(6), N(9)]), v: { p: -2, q: 3 } }], right: [N(10)] });
  startMove(v, 'distribute');
  tapAll(v);
  const [, nine] = sheetsOf(v);
  typeLine(v, nine, 0, '-6');
  assert.equal(cross(v, 'L0_0t1', 'L0_0b0'), '');
  stepBack(v);
  assert.deepEqual([v.vals.L0_1, stageOf(v).log.length], ['-6', 0]);
  stepBack(v);
  assert.deepEqual([v.vals.L0_1, stageOf(v).kind], ['', 'cut']);
  typeAnswer(v, 'L0_0', '-4x');
  typeAnswer(v, 'L0_1', '-6');
  assert.ok(submitStep(v), v.msg);
  assert.equal(lineText(current(v)), '\u22124x \u2212 6 = 10');
});

test('each term is multiplied or divided in the margin, and parentheses stay closed', () => {
  const w = newWork({ left: [X(1, 4), N(-3)], right: [N(7)] });
  begin(w, '*');
  Object.assign(w.vals, { L0: '4', R0: '4' });
  submitStep(w);
  assert.match(inPlay(w), /denominators: 4/); // what v4 works out beside the step
  Object.assign(stageOf(w).vals, { L0: '4', L1: '4', R0: '4' });
  goOn(w);
  assert.match(inPlay(w), /41 \u00b7 14x = \(\+4\)\(\u22123\) = \(\+4\)\(\+7\) = $/);
  assert.equal(cross(w, 'L0t0', 'L0b1'), '');
  for (const [id, text] of Object.entries({ L0: 'x', L1: '-12', R0: '28' })) typeWork(w, sheetsOf(w).find((q) => q.id === id), 0, 'c', text);
  assert.ok(submitStep(w), w.msg);
  assert.equal(lineText(current(w)), 'x \u2212 12 = 28');
  const v = newWork({ left: [G(6, [X(1), N(3)])], right: [N(45)] });
  startMove(v, '/');
  Object.assign(v.vals, { L0: '6', R0: '6' });
  submitStep(v);
  assert.match(inPlay(v), /^Show your work66 = 66 = 456 = 456 = $/); // 6/6, without the (x + 3)
  assert.match(plain(boardRows(v).at(-1).l), /\(x \+ 3\)/);
  typeAnswer(v, 'L0', '1');
  typeAnswer(v, 'R0', '45');
  submitStep(v);
  assert.match(v.msg, /^45 \u00f7 6 doesn\u2019t make 45\. You can tap a number to split it/);
  typeAnswer(v, 'R0', '15/2');
  assert.ok(submitStep(v), v.msg);
  assert.equal(lineText(current(v)), 'x + 3 = 15/2');
});

test('a whole number that multiplies a fraction is written over 1, and any of the numbers can be split', () => {
  const w = newWork({ left: [N(3, 16)], right: [X(1, 12)] });
  begin(w, '*');
  Object.assign(w.vals, { L0: '12', R0: '12' });
  submitStep(w);
  assert.match(boardRows(w)[0].margin, /data-token="L0t0".*data-token="L0t1".*data-token="L0b1"/);
  assert.match(inPlay(w), /121 \u00b7 316 = /); // 12/1 \u00b7 3/16
  for (const [id, a, b] of [['L0t0', '4', '3'], ['L0b1', '4', '4']]) {
    assert.equal(split(w, id), '');
    Object.assign(stageOf(w).vals, { f0: a, f1: b });
    submitStep(w);
  }
  assert.match(inPlay(w), /4 \u00b7 31 \u00b7 34 \u00b7 4 = /);
  assert.equal(cross(w, 'L0t0', 'L0b1'), '');
  assert.equal(cross(w, 'R0t0', 'R0b1'), '');
  typeAnswer(w, 'L0', '9/4');
  typeAnswer(w, 'R0', 'x');
  assert.ok(submitStep(w), w.msg);
  // With nothing to cancel it is written the same way.
  const v = newWork({ left: [N(5, 7)], right: [X(3)] });
  begin(v, '*');
  Object.assign(v.vals, { L0: '2', R0: '2' });
  submitStep(v);
  submitStep(v); // keeps it, after Delta says that it doesn't leave 1x
  assert.match(inPlay(v), /21 \u00b7 57 = /);
});

test('like terms can be combined beside two sets of parentheses', () => {
  const w = newWork({ left: [N(4), N(2), X(3)], right: [G(-10, [X(1), N(6)]), G(2, [X(1), N(1)])] });
  startMove(w, 'combine');
  build(w, () => boardRows(w));
  assert.ok(fill(w, { L0: '6' }), w.msg);
  assert.equal(boardRows(w)[0].title, 'Combine like terms');
});

test('longer groups are added two at a time in any order, and the next line opens by itself', () => {
  const eq = { left: [X(1), N(13), N(2), X(8), N(-80)], right: [N(7)] };
  const w = inMargin(eq);
  const [pair, sheet, ...more] = sheetsOf(w);
  assert.deepEqual([pair.id, more.length], ['L0', 0]);
  typeLine(w, pair, 0, '9x');
  const says = (a, b, c, key, re) => {
    for (const [k, text] of Object.entries({ a, b, c })) typeWork(w, sheet, 0, k, text);
    submitStep(w);
    assert.deepEqual(w.offs.map((q) => `${q.id}${q.i}${q.key}`).slice(0, 1), [`L10${key}`]);
    assert.match(w.msg, re);
  };
  says('', '', '', 'a', /Pick two numbers/);
  says('13', '', '', 'b', /adding to it/);
  says('13', '2', '', 'c', /What does 13 \+ 2 make/);
  says('13', '13', '26', 'b', /only one 13/);
  says('13', '80', '93', 'b', /that one is \u221280, not 80/);
  says('14', '2', '16', 'a', /14 isn\u2019t one of the numbers left\. You still have 13, 2 and \u221280/);
  says('??', '2', '', 'a', /can\u2019t read/);
  assert.ok(w.slip);
  says('13', '-80', '67', 'c', /13 \+ \(\u221280\) doesn\u2019t make 67\. They have different signs/);
  assert.ok(!w.slip);
  for (const key of ['a', 'b', 'c']) typeWork(w, sheet, 0, key, '');
  tapWork(w, sheet, 0, 2);
  tapWork(w, sheet, 0, 0);
  assert.deepEqual([sheet.lines[0].a, sheet.lines[0].b, openLines(sheet, w)[0].at], ['\u221280', '13', { a: 2, b: 0 }]);
  tapWork(w, sheet, 0, 0); // and back out again
  assert.equal(sheet.lines[0].b, '');
  tapWork(w, sheet, 0, 0);
  // The last line opens at the first digit, right or wrong, and follows the number.
  typeWork(w, sheet, 0, 'c', '-6');
  assert.match(plain(boardRows(w)[0].margin), /\u22126 \+ 2 = /);
  typeWork(w, sheet, 0, 'c', '-66');
  assert.match(plain(boardRows(w)[0].margin), /\u221266 \+ 2 = /);
  assert.ok(!w.vals.L1);
  typeWork(w, sheet, 1, 'c', '-64');
  assert.equal(w.vals.L1, '-64');
  // The early line is what is wrong, and the total is marked with it. Fixing it empties what was worked out from it.
  submitStep(w);
  assert.match(w.msg, /^\u221280 \+ 13 doesn\u2019t make \u221266/);
  assert.deepEqual([w.offs.map((q) => `${q.i}${q.key}`), w.bad], [['0c'], ['L1']]);
  assert.match(hintsFor(w).at(-1), /\u221280 \+ 13 is \u221267/);
  typeWork(w, sheet, 0, 'c', '-67');
  assert.deepEqual([sheet.lines[1].c, w.vals.L1, w.offs], ['', '', []]);
  assert.match(hintsFor(w).at(-1), /\u221267 \+ 2 is \u221265/);
  typeWork(w, sheet, 1, 'c', '-65');
  stepBack(w);
  assert.deepEqual([w.vals.L1, sheet.lines[1].c, sheet.lines[0].c], ['', '', '-67']);
  typeWork(w, sheet, 1, 'c', '-65');
  assert.ok(isFull(sheet, w));
  assert.ok(submitStep(w), w.msg);
  assert.match(plain(boardRows(w)[0].margin), /\u221280 \+ 13 = \u221267\u221267 \+ 2 = \u221265/);
});

test('the margin is optional, and work left unfinished there does not get in the way', () => {
  const eq = { left: [X(1), N(13), N(2), X(8), N(-80)], right: [N(7)] };
  const w = inMargin(eq);
  assert.ok(fill(w, { L0: '9x', L1: '-65' }), w.msg);
  assert.equal(boardRows(w)[0].margin, '');
  const u = inMargin(eq);
  const [, sheet] = sheetsOf(u);
  tapWork(u, sheet, 0, 0);
  typeAnswer(u, 'L0', '9x');
  typeAnswer(u, 'L1', '-65');
  assert.ok(submitStep(u), u.msg);
  assert.doesNotMatch(plain(boardRows(u)[0].margin), /13/);
  // Checked at the end, a wrong line isn't pointed out until then. The work is still there to fix.
  const v = inMargin(eq, 'end');
  const [xs, late] = sheetsOf(v);
  typeLine(v, xs, 0, '9x');
  typeLine(v, late, 0, '16', '13', '2');
  typeLine(v, late, 1, '-64');
  assert.ok(submitStep(v), v.msg);
  startMove(v, '-');
  stepBack(v);
  review(v);
  assert.equal(v.phase, 'review');
  fixStep(v);
  assert.deepEqual([v.vals.L1, v.offs.map((q) => `${q.id}${q.i}${q.key}`)], ['-64', ['L10c']]);
  assert.match(boardRows(v)[0].margin, /data-work="L1:0c" value="16"[^>]*aria-invalid/);
});

test('numbers in a middle line follow the line they came from', () => {
  const w = inMargin({ left: [X(1), N(1), N(2), N(3), N(4)], right: [N(7)] });
  const [sheet] = sheetsOf(w);
  typeLine(w, sheet, 0, '4', '1', '2');
  tapWork(w, sheet, 1, 0); // the 4 that was made, and not the one that was there
  tapWork(w, sheet, 1, 1);
  typeWork(w, sheet, 1, 'c', '7');
  typeWork(w, sheet, 2, 'c', '11');
  typeWork(w, sheet, 0, 'c', '3');
  assert.deepEqual(sheet.lines.map((q) => [q.a, q.b, q.c]).slice(1), [['3', '3', ''], ['', '', '11']]);
  assert.equal(w.vals.L1, ''); // the last line is closed again
  typeWork(w, sheet, 1, 'c', '6');
  assert.equal(sheet.lines[2].c, '');
});

test('x terms and fractions are added in the margin the way they are written on the board', () => {
  const w = inMargin({ left: [X(2), X(4), X(-1), N(1)], right: [N(7)] });
  const [sheet] = sheetsOf(w);
  typeLine(w, sheet, 0, '6', '2x', '4x');
  submitStep(w);
  assert.match(w.msg, /still made of x terms, so x goes with the 6 too/);
  typeLine(w, sheet, 0, '6', '2', '4'); // only the numbers in front
  typeWork(w, sheet, 1, 'c', '5x');
  assert.ok(submitStep(w), w.msg);
  assert.match(plain(boardRows(w)[0].margin), /2x \+ 4x = 6x6x \+ \(\u2212x\) = 6x \u2212 x = 5x/);
  const v = inMargin({ left: [X(2), N(1, 2), N(-1, 3), N(5, 6)], right: [N(10)] });
  const [parts] = sheetsOf(v);
  ['3', '2', '5'].forEach((n, i) => { typeWork(v, parts, 0, `n${i}`, n); typeWork(v, parts, 0, `d${i}`, '6'); });
  assert.deepEqual(openLines(parts, v)[1].pool.map((q) => q.text), ['3/6', '\u22122/6', '5/6']);
  typeLine(v, parts, 1, '8/6', '3/6', '5/6');
  assert.equal(openLines(parts, v)[2].pool[0].text, '8/6');
});

test('both sides are filled in and checked together, and what is right is kept', () => {
  const start = () => { const w = newWork({ left: [X(3), N(24)], right: [X(1), N(-6)] }); startMove(w, '+'); pickTerm(w, 'L1'); return w; };
  const w = start();
  typeAnswer(w, 'L1', '-24');
  askPlace(w);
  assert.equal(w.msg, 'Now do the same to the right side.');
  typeAnswer(w, 'R1', '24');
  askPlace(w);
  assert.equal(w.msg, 'Both sides have it. Press Next.');
  goOn(w);
  assert.ok(w.zero && !w.slip); // \u221224 was right
  assert.deepEqual(w.bad, ['R1']);
  assert.match(w.msg, /right side needs \u221224 too/);
  const v = start();
  for (const id of ['L1', 'R1']) typeAnswer(v, id, '-24');
  goOn(v);
  assert.equal(v.phase, 'result');
  assert.match(v.praise, /opposites add to 0.*You did the same to both sides/);
});

test('the 1 in \u2212x has a box before both sides are divided or multiplied', () => {
  for (const move of ['/', '*']) {
    const w = newWork({ left: [X(-1)], right: [N(2)] });
    startMove(w, move);
    assert.match(w.msg, /hiding in front of x/);
    const row = boardRows(w).at(-1);
    assert.match(row.l, /data-slot="h:L0"/);
    assert.ok(!/data-pick/.test(row.l + row.r));
    setValue(w, 'h:L0', '1');
    submitStep(w);
    assert.equal(pickTerm(w, 'L0'), '', w.msg);
    fill(w, { L0: '-1', R0: '-1' });
    fill(w, { L0: 'x', R0: '-2' });
    assert.equal(w.phase, 'solved', w.msg);
  }
});

test('multiplying that leaves a bigger fraction is explained', () => {
  for (const [by, warns] of [['1/4', true], ['3', true], ['4', false], ['8', false]]) {
    const w = newWork({ left: [X(1, 4)], right: [N(7)] });
    startMove(w, '*');
    pickTerm(w, 'L0d');
    for (const id of ['L0', 'R0']) setValue(w, id, by);
    submitStep(w);
    assert.equal(w.tone === 'err' && /fraction wouldn/.test(w.msg), warns, by);
  }
});

test('subtracting works the same way: the term itself, sign and all, is taken away from both sides', () => {
  const w = newWork({ left: [X(3), N(24)], right: [X(1), N(-6)] });
  startMove(w, '-');
  pickTerm(w, 'L1');
  assert.equal(w.msg, 'What do you subtract from 24 to get 0?');
  assert.match(plain(boardRows(w).at(-1).l), /^\u2212/);
  const says = (text, re) => { setValue(w, 'L1', text); submitStep(w); assert.match(w.msg, re); assert.ok(!w.zero); };
  says('', /what you subtract from 24/);
  says('-24', /^24 \u2212 \(\u221224\) makes 48, not 0\. Watch the sign/);
  says('20', /^24 \u2212 20 makes 4, not 0/);
  says('24x', /not like terms/);
  assert.match(hintsFor(w)[1], /Type 24, with its sign: 24 \u2212 24 = 0/);
  setValue(w, 'L1', '24');
  goOn(w);
  assert.match(w.praise, /taking away what is there leaves 0/);
  assert.match(w.msg, /subtract 24 from the right side/);
  assert.match(inPlay(w), /24 \u2212 24 = 0/);
  submitStep(w);
  assert.match(w.msg, /right side needs \u2212 24 too/);
  setValue(w, 'R1', '-24');
  submitStep(w);
  assert.match(w.msg, /\u2212 24 went on the left side/);
  assert.equal(w.vals.R1, '-24'); // as it was typed
  setValue(w, 'R1', '24');
  goOn(w);
  build(w, () => boardRows(w));
  assert.match(inPlay(w), /24 \u2212 24 = 0.*\u22126 \u2212 24 = $/);
  stepBack(w); // the pair isn't crossed out
  stepBack(w);
  assert.deepEqual([w.phase, w.move, w.vals], ['place', '-', { L1: '24', R1: '24' }]);
  goOn(w);
  assert.ok(fill(w, { R1: '-30' }), w.msg);
  assert.equal(lineText(current(w)), '3x = x \u2212 30');
  assert.equal(boardRows(w)[0].title, 'Subtract 24 from both sides');
  assert.match(boardRows(w)[0].summary, /Taking 24 away from 24 leaves 0/);

  // A negative one is taken away with its sign.
  const v = newWork({ left: [N(-47)], right: [X(9), N(-65)] });
  startMove(v, '-');
  pickTerm(v, 'R1');
  setValue(v, 'R1', '65');
  submitStep(v);
  assert.match(v.msg, /^\u221265 \u2212 65 makes \u2212130, not 0/);
  startMove(v, '-');
  clear(v, 'R1', 'L0', '\u221265', '-');
  assert.match(summaryFor(v.lines[0]), /Subtracting \u221265 is the same as adding 65/);
  build(v, () => boardRows(v));
  assert.match(inPlay(v), /\u221247 \u2212 \(\u221265\) = \u221247 \+ 65 = $/);
  assert.match(inPlay(v), /\u221265 \u2212 \(\u221265\) = \u221265 \+ 65 = 0/);
  assert.ok(fill(v, { L0: '18' }), v.msg);
  assert.equal(lineText(current(v)), '18 = 9x');
  assert.equal(boardRows(v)[0].title, 'Subtract \u221265 from both sides');

  // x terms, with nothing alike on the other side.
  const u = newWork({ left: [N(10)], right: [X(2), N(4)] });
  clear(u, 'R0', 'L1', '2x', '-');
  build(u, () => boardRows(u));
  assert.ok(submitStep(u), u.msg);
  assert.equal(lineText(current(u)), '10 \u2212 2x = 4');
});
