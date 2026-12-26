import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { X, N, G } from '../site/equation-steps-v4/js/equations.js';
import { KINDS, LEVELS, NUMBERS, makeEquation } from '../site/equation-steps-v4/js/make.js';
import { solveSteps, nextMove, solvedState } from '../site/equation-steps-v4/js/steps.js';
import { termText } from '../site/js/lib/terms.js';
import { chooseMove, columns, conclude, current, lineText, newWork, resultCells, setValue, togglePick, SIDES } from '../site/showing-work/js/work.js';
import { canRetype, canceled, isSlip, review, stepBack, submitStep, tally } from '../site/showing-work-v2/js/steps.js';
import { boardRows, sameRows } from '../site/showing-work-v2/js/view.js';
import { answerRight, answerWrong, hintsFor, summaryFor } from '../site/showing-work-v2/js/coach.js';

const fill = (w, vals) => { for (const [id, v] of Object.entries(vals)) setValue(w, id, v); return submitStep(w); };
const plain = (html) => html.replace(/<[^>]+>/g, '');
const written = (w) => boardRows(w).filter((r) => r.kind === 'eq' && !r.live).map((r) => `${plain(r.l)}=${plain(r.r)}`.replace(/\s/g, ''));

test('a 0 left in a right line is written, then dropped', () => {
  const w = newWork({ left: [X(2), N(8)], right: [X(1), N(10)] });
  chooseMove(w, '-');
  fill(w, { L0: 'x', R0: 'x' });
  assert.equal(w.phase, 'result');
  assert.ok(fill(w, { L0: 'x', R0: '0' }));
  assert.equal(lineText(current(w)), 'x + 8 = 10');
  assert.deepEqual(written(w), ['2x+8=x+10', 'x+8=0+10', 'x+8=10']);
  chooseMove(w, '-');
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
  chooseMove(w, '-');
  fill(w, { L1: '8', R0: '8' });
  assert.ok(!JSON.stringify(boardRows(w)).includes('v4-slash'));
  assert.deepEqual(canceled(current(w)), [{ side: 'L', i: 1 }]);
  fill(w, { L1: '0', R0: '2' });
  assert.equal(JSON.stringify(boardRows(w)).match(/v4-slash/g).length, 2);
});

test('going back from what is left opens the boxes under both sides again', () => {
  const w = newWork({ left: [X(2), N(8)], right: [N(10)] });
  chooseMove(w, '-');
  fill(w, { L1: '8', R0: '8' });
  assert.ok(canRetype(w));
  stepBack(w);
  assert.equal(w.phase, 'place');
  assert.deepEqual(w.vals, { L1: '8', R0: '8' });
  stepBack(w);
  assert.equal(w.phase, 'pick');
  assert.equal(w.lines.length, 1);
});

test('typed text is never written as HTML', () => {
  const w = newWork({ left: [X(2), N(8)], right: [N(10)] });
  chooseMove(w, '-');
  setValue(w, 'L1', '"><b>');
  assert.ok(!JSON.stringify(boardRows(w)).includes('<b>'));
});

test('only the rows that changed are written again', () => {
  const w = newWork({ left: [X(2), N(8)], right: [N(10)] });
  chooseMove(w, '-');
  const placing = boardRows(w);
  fill(w, { L1: '8', R0: '8' });
  assert.equal(sameRows(placing, boardRows(w)), 2); // the heading and the line it starts from
});

test('checking at the end points at the wrong step', () => {
  const w = newWork({ left: [X(2), N(8)], right: [N(10)] }, 'end');
  chooseMove(w, '-');
  fill(w, { L1: '8', R0: '8' });
  fill(w, { L1: '0', R0: '3' });
  chooseMove(w, '/');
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
  chooseMove(w, '-');
  fill(w, { L0: '2x', R0: '2x' });
  fill(w, { L0: '0', R0: '0' });
  assert.match(hintsFor(w)[0], /8 = 10/);
  conclude(w, 'none');
  assert.equal(w.phase, 'solved');
  assert.match(boardRows(w).at(-2).summary, /never true/);
});

test('an empty box or a typing slip is not a wrong try', () => {
  const w = newWork({ left: [X(2), N(8)], right: [N(10)] });
  chooseMove(w, '-');
  submitStep(w);
  assert.ok(isSlip(w.msg));
  fill(w, { L1: '??' });
  assert.ok(isSlip(w.msg));
  fill(w, { L1: '8' });
  assert.ok(!isSlip(w.msg));
  assert.match(answerWrong(w.msg, 1), /only did it to the left/);
  assert.match(answerWrong(w.msg, 2), /press Hint/i);
});

test('praise and the words beside a step name what was done', () => {
  const w = newWork({ left: [G(-2, [X(1), N(-4)])], right: [N(10)] });
  chooseMove(w, 'distribute');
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
    const both = (id, text) => { chooseMove(w, id); hint(w); fill(w, { L0: text, R0: text }); };
    if (move.id === 'distribute') chooseMove(w, 'distribute');
    else if (move.id === 'combine') {
      chooseMove(w, 'combine');
      hint(w);
      for (const s of SIDES) line[s].forEach((t, i) => { if (t.v.p && line[s].some((q, j) => j !== i && q.k === t.k)) togglePick(w, s + i); });
      submitStep(w);
    } else if (move.id === 'clear') {
      both('*', String([...line.L, ...line.R].reduce((a, t) => { let m = a; while (m % t.v.q) m += a; return m; }, 1)));
    } else if (move.id === 'div') {
      const t = [...line.L, ...line.R].find((q) => q.k.split('/')[0].includes(w.v));
      both('/', termText({ k: t.k.replace(w.v, '') || 'n', v: t.v }));
    } else {
      const from = move.id === 'add-x' ? move.from : move.side;
      const other = from === 'L' ? 'R' : 'L';
      const i = line[from].findIndex((t) => t.v.p && (move.id === 'add-x') === t.k.includes(w.v));
      const t = line[from][i];
      chooseMove(w, t.v.p > 0 ? '-' : '+');
      hint(w);
      const text = termText({ ...t, v: { ...t.v, p: Math.abs(t.v.p) } });
      const cols = columns(line[other], line.literal);
      const j = cols.findIndex((q) => q && q.k === t.k);
      fill(w, { [from + i]: text, [other + (j < 0 ? cols.indexOf(null) : j)]: text });
    }
    assert.equal(w.phase, 'result', `${eq.text}: ${move.id}: ${w.msg}`);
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
