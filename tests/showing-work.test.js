import { test } from 'node:test';
import assert from 'node:assert/strict';
import { X, N, G } from '../site/equation-steps/js/equations.js';
import { KINDS, NUMBERS, LEVELS, makeEquation } from '../site/equation-steps/js/make.js';
import { term, parseTerm, sameTerm, termText } from '../site/js/lib/terms.js';
import {
  newWork, chooseMove, togglePick, setValue, submit, review, fix, undo, setMode, current, lineText,
  resultCells, columns, SIDES, isolated, conclude,
} from '../site/showing-work/js/work.js';
import { boardLines } from '../site/showing-work/js/view.js';
import { lineHtml } from '../site/js/lib/work-board.js';

const fill = (w, vals) => { for (const [id, v] of Object.entries(vals)) setValue(w, id, v); submit(w); };
const step = (w, move, place, result) => { chooseMove(w, move); fill(w, place); fill(w, result); };
const combine = (w, ids, result) => { chooseMove(w, 'combine'); ids.forEach((i) => togglePick(w, i)); submit(w); fill(w, result); };
const board = { left: [X(-8), N(2), X(-3)], right: [X(-1), N(102)] };
const lines = (w) => w.lines.map(lineText);

test('reads one typed term', () => {
  const t = (s) => { const q = parseTerm(s); return q && termText(q); };
  assert.equal(t('-11x'), '−11x');
  assert.equal(t(' + 102'), '102');
  assert.equal(t('−x'), '−x');
  assert.equal(t('1X'), 'x');
  assert.equal(t('0x'), '0');
  assert.equal(t('x/3'), 'x/3');
  assert.equal(t('10/4'), '5/2');
  for (const bad of ['', '-', '2+3', 'y', '5/0', '3xx', '<b>']) assert.equal(parseTerm(bad), null, bad);
});

test('the chalkboard example, solved the way Hart wrote it', () => {
  const w = newWork(board);
  combine(w, ['L0', 'L2'], { L0: '-11x' });
  step(w, '+', { L0: '11x', R0: '11x' }, { L0: '0', R0: '10x' });
  step(w, '-', { L1: '102', R1: '102' }, { L1: '-100', R1: '0' });
  step(w, '/', { L0: '10', R0: '10' }, { L0: '-10', R0: 'x' });
  assert.equal(w.phase, 'solved');
  assert.deepEqual(lines(w), ['−8x + 2 − 3x = −x + 102', '−11x + 2 = −x + 102', '0 + 2 = 10x + 102', '−100 = 10x + 0', '−10 = x', 'x = −10']);
  const html = boardLines(w).map((l) => lineHtml(l)).join('');
  for (const note of ['Combine like terms', 'Add 11x to both sides', 'Subtract 102 from both sides', 'Divide both sides by 10']) assert.ok(html.includes(note), note);
  assert.ok(!html.includes('<input'));
});

test('a wrong step stops with a reason when each step is checked', () => {
  const w = newWork({ left: [X(5), N(-4)], right: [X(2), N(11)] });
  chooseMove(w, '-');
  submit(w);
  assert.match(w.msg, /Type what/);
  fill(w, { L0: '2x' });
  assert.match(w.msg, /only did it to the left/);
  fill(w, { R1: '2x' });
  assert.match(w.msg, /not like terms.*x term/);
  assert.deepEqual(w.bad, ['R1']);
  fill(w, { R1: '', R0: '3x' });
  assert.match(w.msg, /don’t match/);
  fill(w, { R0: '2x' });
  assert.equal(w.phase, 'result');
  fill(w, { L0: '7x', R0: '0' });
  assert.deepEqual(w.bad, ['L0']);
  fill(w, { L0: '3x' });
  assert.equal(lineText(current(w)), '3x − 4 = 0 + 11');
});

test('a sign typed again after the one shown is not a second sign', () => {
  const w = newWork({ left: [X(3), N(5)], right: [N(20)] });
  step(w, '-', { L1: '-5', R0: '5' }, { L1: '0', R0: '15' });
  assert.equal(lineText(current(w)), '3x + 0 = 15');
});

test('a side with no like term gets an empty column', () => {
  const w = newWork({ left: [X(5)], right: [X(2), N(9)] });
  assert.equal(columns([X(5)]).length, 2);
  step(w, '-', { L1: '9', R1: '9' }, { L1: '-9', R1: '0' });
  assert.equal(lineText(current(w)), '5x − 9 = 2x + 0');
});

test('unlike terms cannot be combined, and both kinds can be combined at once', () => {
  const w = newWork({ left: [X(3), N(4), X(2), N(-9)], right: [N(20)] });
  chooseMove(w, 'combine');
  togglePick(w, 'L0'); togglePick(w, 'L1'); submit(w);
  assert.match(w.msg, /not all like terms/);
  togglePick(w, 'L2'); togglePick(w, 'L3'); submit(w);
  fill(w, { L0: '5x', L1: '-5' });
  assert.equal(lineText(current(w)), '5x − 5 = 20');
  chooseMove(w, 'combine');
  assert.equal(w.phase, 'pick');
});

test('distributing, or dividing the parentheses away', () => {
  const eq = { left: [G(-3, [X(1), N(-4)])], right: [N(18)] };
  const w = newWork(eq);
  chooseMove(w, 'distribute');
  fill(w, { L0_0: '-3x', L0_1: '-12' });
  assert.deepEqual(w.bad, ['L0_1']);
  fill(w, { L0_1: '12' });
  assert.equal(lineText(current(w)), '−3x + 12 = 18');
  const v = newWork(eq);
  step(v, '/', { L0: '-3', R0: '-3' }, { L0: '1', R0: '-6' });
  assert.equal(lineText(current(v)), 'x − 4 = −6');
});

test('fractions are allowed along the way', () => {
  const w = newWork({ left: [X(3), N(5)], right: [N(20)] });
  step(w, '/', { L0: '3', R0: '3' }, { L0: 'x', L1: '5/3', R0: '20/3' });
  step(w, '-', { L1: '5/3', R0: '5/3' }, { L1: '0', R0: '5' });
  assert.equal(w.phase, 'solved');
  assert.equal(lineText(current(w)), 'x = 5');
});

test('checking at the end marks the first wrong step and goes back to it', () => {
  const w = newWork({ left: [X(3), N(5)], right: [N(20)] }, 'end');
  step(w, '-', { L1: '5', R0: '5' }, { L1: '0', R0: '16' });
  assert.equal(w.tone, '');
  step(w, '/', { L0: '3', R0: '3' }, { L0: 'x', R0: '16/3' });
  assert.equal(w.phase, 'pick');
  assert.ok(isolated(current(w)));
  review(w);
  assert.equal(w.phase, 'review');
  assert.deepEqual(boardLines(w).map((l) => l.bad), [true, true, false]);
  fix(w);
  assert.equal(w.phase, 'result');
  assert.equal(w.vals.R0, '16');
  assert.deepEqual(w.bad, ['R0']);
  fill(w, { R0: '15' });
  step(w, '/', { L0: '3', R0: '3' }, { L0: 'x', R0: '5' });
  review(w);
  assert.equal(w.phase, 'solved');
});

test('at the end, one-sided work is let through and then marked', () => {
  const w = newWork({ left: [X(3), N(5)], right: [N(20)] }, 'end');
  step(w, '-', { L1: '5' }, { L1: '0' });
  assert.equal(lineText(current(w)), '3x + 0 = 20');
  review(w);
  assert.match(w.msg, /only did it to the left/);
  fix(w);
  assert.equal(w.phase, 'place');
  assert.equal(w.vals.L1, '5');
});

test('switching to checking each step checks what is there', () => {
  const w = newWork({ left: [X(3), N(5)], right: [N(20)] }, 'end');
  step(w, '-', { L1: '5', R0: '5' }, { L1: '0', R0: '16' });
  chooseMove(w, '/');
  setMode(w, 'step');
  assert.equal(w.phase, 'review');
});

test('undo cancels a move, then takes back lines, down to the problem', () => {
  const w = newWork(board);
  combine(w, ['L0', 'L2'], { L0: '-11x' });
  chooseMove(w, '+');
  undo(w);
  assert.equal(w.lines.length, 2);
  undo(w); undo(w);
  assert.deepEqual(lines(w), ['−8x + 2 − 3x = −x + 102']);
  assert.equal(current(w).op, undefined);
});

test('typed text is escaped on the board', () => {
  const w = newWork(board);
  chooseMove(w, '+');
  setValue(w, 'L0', '"><img>');
  assert.ok(!boardLines(w).map((l) => lineHtml(l)).join('').includes('<img>'));
});

// Solves by the usual order of moves, typing the right thing in each box.
function autosolve(w) {
  const answers = () => Object.fromEntries(SIDES.flatMap((s) => resultCells(current(w), s)).filter((c) => c.ask).map((c) => [c.id, termText(c.term)]));
  const place = (move, k, amount) => {
    const vals = {};
    for (const s of SIDES) {
      const cols = columns(current(w)[s], w.literal);
      let i = cols.findIndex((t) => t && t.k === k && t.v.p !== 0);
      if (i < 0) i = cols.findIndex((t) => !t || t.v.p === 0);
      vals[s + i] = amount;
    }
    chooseMove(w, move);
    fill(w, vals);
    fill(w, answers());
  };
  for (let n = 0; n < 16 && !isolated(current(w), w.v); n++) {
    const line = current(w);
    const live = (s, k) => line[s].filter((t) => t.k === k && t.v.p !== 0);
    if (SIDES.some((s) => live(s, 'g').length)) { chooseMove(w, 'distribute'); fill(w, answers()); continue; }
    const ids = SIDES.flatMap((s) => [...new Set(line[s].map((t) => t.k))].filter((k) => k !== 'g').flatMap((k) => (live(s, k).length > 1 ? line[s].flatMap((t, i) => (t.k === k && t.v.p ? [s + i] : [])) : [])));
    if (ids.length) { chooseMove(w, 'combine'); ids.forEach((i) => togglePick(w, i)); submit(w); fill(w, answers()); continue; }
    const opposite = (t) => [t.v.p > 0 ? '-' : '+', t.k, termText({ ...t, v: { ...t.v, p: Math.abs(t.v.p) } })];
    const own = (s) => line[s].find((t) => t.k.includes(w.v) && t.v.p !== 0);
    if (own('L') && own('R')) { place(...opposite(own('R'))); continue; }
    if (!own('L') && !own('R')) return; // it canceled out
    const s = own('L') ? 'L' : 'R';
    const extra = line[s].find((t) => t !== own(s) && t.v.p !== 0);
    if (extra) { place(...opposite(extra)); continue; }
    // Divide by everything in front of the variable at once, fractions too.
    const t = own(s);
    const k = t.k.replace(w.v, '') || 'n';
    const by = termText({ k, v: t.v });
    chooseMove(w, '/');
    fill(w, { L0: by, R0: by });
    fill(w, answers());
  }
}

test('every kind, number type and level can be solved, checked either way', () => {
  const sets = [...KINDS.map((k) => [k.id]), KINDS.slice(1).map((k) => k.id)];
  for (const kinds of sets) {
    for (const { id: number } of NUMBERS) {
      for (const { id: level } of LEVELS) {
        for (let i = 0; i < 16; i++) {
          const eq = makeEquation({
            kinds, numbers: [number], level, variables: i % 4 === 3 ? 'literal' : 'one', answers: i % 3 ? 'integers' : 'any', solutions: ['one', 'none', 'all'],
          });
          const w = newWork(eq, i % 2 ? 'end' : 'step');
          assert.equal(lineText(w.lines[0]), eq.text);
          for (const line of boardLines(w)) lineHtml(line);
          autosolve(w);
          if (eq.solution !== 'one') conclude(w, eq.solution);
          review(w);
          assert.equal(w.phase, 'solved', `${eq.text}: ${w.msg} ${lines(w)}`);
          if (eq.solution === 'one') {
            const { L, R } = current(w);
            assert.equal(termText(L[0]), eq.solveFor);
            // The same terms, in any order.
            assert.equal(R.length, eq.answerTerms.length, eq.text);
            for (const t of R) assert.ok(eq.answerTerms.some((a) => sameTerm(a, t)), `${eq.text}: ${lineText(current(w))}`);
          }
        }
      }
    }
  }
});

test('a literal equation: unlike terms go in their own column', () => {
  const w = newWork({ left: [term('ax', 1), term('b', 1)], right: [term('c', 1)], solveFor: 'x' });
  chooseMove(w, '-');
  fill(w, { L1: 'b', R0: 'b' });
  assert.match(w.msg, /b and c are not like terms/);
  fill(w, { R0: '', R1: 'b' });
  fill(w, { L1: '0', R1: '-b' });
  assert.equal(lineText(current(w)), 'ax + 0 = c − b');
  chooseMove(w, '/');
  fill(w, { L0: 'x', R0: 'x' });
  assert.match(w.msg, /something without x/);
  fill(w, { L0: 'a', R0: 'a' });
  fill(w, { L0: 'x', R0: 'c/a', R1: '-b/a' });
  assert.equal(w.phase, 'solved');
  assert.match(w.msg, /x = \(c − b\)\/a/);
});

test('a group with letters in front, and 5/3a read as 5/(3a)', () => {
  const w = newWork({ left: [G(term('a', 3), [X(1), term('b', 1)])], right: [N(5)], solveFor: 'x' });
  step(w, '/', { L0: '3a', R0: '3a' }, { L0: '1', R0: '5/3a' });
  assert.equal(lineText(current(w)), 'x + b = 5/(3a)');
});

test('no solution and infinitely many solutions', () => {
  const eq = { left: [X(3), N(5)], right: [X(3), N(9)] };
  const w = newWork(eq);
  conclude(w, 'none');
  assert.match(w.msg, /still x/);
  step(w, '-', { L0: '3x', R0: '3x' }, { L0: '0', R0: '0' });
  assert.match(w.msg, /Is 5 = 9 true/);
  conclude(w, 'all');
  assert.equal(w.phase, 'pick');
  assert.match(w.msg, /Could any value/);
  conclude(w, 'none');
  assert.equal(w.phase, 'solved');
  assert.ok(boardLines(w).map((l) => lineHtml(l)).join('').includes('No solution'));
  undo(w);
  assert.equal(w.phase, 'pick');
  assert.equal(w.lines.length, 2);

  const end = newWork(eq, 'end');
  step(end, '-', { L0: '3x', R0: '3x' }, { L0: '0', R0: '0' });
  conclude(end, 'all');
  assert.equal(end.phase, 'pick');
  review(end);
  assert.equal(end.phase, 'review');
  fix(end);
  conclude(end, 'none');
  review(end);
  assert.equal(end.phase, 'solved');
  // The same thing on both sides is always true, with no steps needed.
  const all = newWork({ left: [X(2), N(1)], right: [X(2), N(1)] });
  conclude(all, 'all');
  assert.equal(all.phase, 'solved');
});
