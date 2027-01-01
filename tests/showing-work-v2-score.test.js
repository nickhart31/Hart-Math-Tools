import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { X, N, G } from '../site/equation-steps-v4/js/equations.js';
import { solveSteps } from '../site/equation-steps-v4/js/steps.js';
import { makeEquation } from '../site/showing-work-v2/js/make.js';
import { rat } from '../site/js/lib/terms.js';
import { SIDES, conclude, current, newWork, resultCells, setValue } from '../site/showing-work/js/work.js';
import { cross, fixStep, needsTap, pickTerm, review, sheetsOf, split, startMove, submitStep, typeAnswer, typeWork } from '../site/showing-work-v2/js/steps.js';
import { stageOf } from '../site/showing-work-v2/js/build.js';
import { finished, hasNegative, look, newRecord, noteHint, noteMove, notePick, noteReview, noteVerdict, noteWrong, scoreNow } from '../site/showing-work-v2/js/record.js';
import { SKILLS, counts, mistakeIn, percent, pointsFor, pointsText, rateMove, scoreOf, simplifyMistake, sortCalc } from '../site/showing-work-v2/js/score.js';
import { algebraTable, countText, dayGraph, daysOf, mathHtml, noFilters, numberTable, pickWork, scoresOf, workHtml } from '../site/showing-work-v2/js/report.js';
import { MOST_BOARDS, cleanName, loadBoard, problemsOf, saveBoard, saveProblem } from '../site/showing-work-v2/js/store.js';
import { boardOf, checkOf, lookAt } from '../site/showing-work-v2/js/look.js';
import { boardRows } from '../site/showing-work-v2/js/view.js';

const line = (L, R) => ({ L, R });

test('a move is rated by whether it gets closer, and whether it brings in fractions', () => {
  const a = line([X(3), N(5)], [N(20)]);
  assert.equal(rateMove(a, line([X(3)], [N(15)])), 'good');
  assert.equal(rateMove(a, line([X(1), N(5, 3)], [N(20, 3)])), 'early');
  assert.equal(rateMove(a, line([X(3), N(10)], [N(25)])), 'detour');
  assert.equal(rateMove(a, line([X(9), N(15)], [N(60)])), 'detour');
  const g = line([G(3, [X(1), N(2)])], [N(15)]);
  assert.equal(rateMove(g, line([X(1), N(2)], [N(5)])), 'good');
  assert.equal(rateMove(g, line([X(3), N(6)], [N(15)])), 'good');
  // The variable can go on either side, and either term can go first.
  const b = line([X(2), N(8)], [X(1), N(10)]);
  for (const next of [line([X(1), N(8)], [N(10)]), line([X(2)], [X(1), N(2)]), line([N(8)], [X(-1), N(10)])]) assert.equal(rateMove(b, next), 'good');
  assert.equal(rateMove(line([X(-1)], [N(5)]), line([X(1)], [N(-5)])), 'good');
  assert.equal(rateMove(line([X(1, 2), N(1, 3)], [N(5, 6)]), line([X(3), N(2)], [N(5)])), 'good');
});

test('every step the solver takes is a good move', () => {
  let seed = 7;
  const rng = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  for (const kinds of [['one-step'], ['two-step'], ['distribute'], ['both-sides'], ['distribute', 'like-terms', 'both-sides']]) {
    for (const numbers of [['integers'], ['fractions'], ['decimals']]) {
      for (const path of ['keep', 'clear']) {
        for (let i = 0; i < 12; i++) {
          const eq = makeEquation({ kinds, numbers, negatives: 'on', variables: 'one', solutions: ['one'], answers: 'any', level: 'abc'[i % 3] }, rng, '');
          let st = { L: eq.left, R: eq.right };
          for (const step of solveSteps(eq, path)) {
            if (step.check || step.id === 'flip') continue;
            assert.equal(rateMove(st, step.after), 'good', `${eq.text}: ${step.title}`);
            st = step.after;
          }
        }
      }
    }
  }
});

test('a wrong answer is matched to the mistake that makes it', () => {
  const why = (a, how, b, got) => mistakeIn(rat(...[a].flat()), how, rat(...[b].flat()), rat(...[got].flat()));
  assert.equal(why(-12, '+', 5, -7), '');
  assert.equal(why(-12, '+', 5, -17), 'Added when the signs are different');
  assert.equal(why(-6, '+', -24, 18), 'Subtracted when the signs are the same');
  assert.equal(why(5, '-', -11, -6), 'Subtracted a negative as if it were positive');
  assert.equal(why(-8, '/', 4, 2), 'Right number, wrong sign');
  assert.equal(why(7, '*', 8, 54), 'Calculation mistake');
  assert.equal(why([1, 2], '+', [1, 3], [2, 5]), 'Added the numerators and the denominators');
  assert.equal(why([5, 6], '/', [2, 3], [5, 9]), 'Multiplied by the divisor, not by its reciprocal');
  assert.equal(mistakeIn(rat(1, 2, true), '*', rat(3, 1, true), rat(15, 1, true)), 'Decimal point in the wrong place');
  const f = (n, d) => ({ minus: n < 0, n: Math.abs(n), d });
  assert.equal(simplifyMistake(f(20, 30), f(10, 20)), 'Subtracted the same number from the numerator and denominator');
  assert.equal(simplifyMistake(f(15, 30), f(1, 30)), 'Divided only the numerator or only the denominator');
  assert.equal(simplifyMistake(f(-12, 8), f(3, 2)), 'Lost or added a negative sign');
  const sort = (...calc) => { const { op, type, skill, neg } = sortCalc(...calc); assert.ok(SKILLS[op][type][skill], skill); return `${op} ${type} ${skill}${neg ? ' neg' : ''}`; };
  assert.deepEqual([
    sort(rat(5), '-', rat(9)), sort(rat(5), '+', rat(9)), sort(rat(5), '-', rat(-9)), sort(rat(-6), '*', rat(-4)), sort(rat(7), '/', rat(2)),
    sort(rat(1, 2), '*', rat(-4)), sort(rat(1, 6), '+', rat(5, 6)), sort(rat(5), '-', rat(1, 2)), sort(rat(3, 2, true), '*', rat(4, 1, true)), sort(rat(3, 1, true), '+', rat(4, 1, true)),
  ], [
    'subtract integers positive neg', 'add integers same', 'subtract integers negative neg', 'multiply integers same neg', 'divide fractions quotient',
    'multiply fractions one neg', 'add fractions same', 'subtract fractions different', 'multiply decimals point', 'add integers same',
  ]);
  // The easy ones count too, and can be left out.
  for (const calc of [[rat(4), '*', rat(1)], [rat(4), '/', rat(4)], [rat(4), '-', rat(0)]]) assert.ok(counts(...calc) && !counts(...calc, false));
  assert.ok(counts(rat(4), '+', rat(1), false));
  assert.deepEqual([pointsFor(0, 0, 'good'), pointsFor(0, 0, 'early'), pointsFor(1, 0, 'good'), pointsFor(0, 1, 'good')], [1, 0.5, 0, 0]);
});

/** A student at the board, with everything noted the way page.js does it. */
function sit(left, right, mode = 'step') {
  const w = newWork({ left, right }, mode);
  const rec = newRecord({ left, right, text: 'the problem', kinds: ['two-step'] }, 'p1');
  const next = () => { const was = look(w); const done = submitStep(w); if (w.tone === 'err') noteWrong(rec, w, was); return done; };
  return {
    w, rec, next,
    move(id) { startMove(w, id); if (w.tone === 'err') noteMove(rec, w, id); },
    type(vals) { for (const [id, v] of Object.entries(vals)) if (w.phase === 'result') typeAnswer(w, id, v); else setValue(w, id, v); return next(); },
    tap(...ids) { for (const id of ids) assert.equal(pickTerm(w, id), ''); },
    // Crosses out what cancels, the way it is tapped.
    cut() { while (stageOf(w)?.pairs) { const p = stageOf(w).pairs.find((q) => !q.cut); assert.equal(cross(w, p.a, p.b), ''); } },
    items: (side) => scoreNow(rec, w).items.filter((q) => q.side === side),
  };
}
const brief = (items) => items.map((q) => [q.ask ?? q.did, q.misses.map((m) => m.type), q.points]);

test('a problem is scored in two parts: 3 of 4 in algebra and 4 of 6 in numbers', () => {
  const s = sit([G(4, [X(1), N(-3)]), N(5)], [N(-15)]);
  s.move('distribute');
  s.tap('L0f', 'L0_0', 'L0_1');
  assert.ok(s.type({ L0_0: '4x', L0_1: '-12' }), s.w.msg);
  s.move('combine');
  s.tap('L1', 'L2');
  s.type({ L1: '-17' });
  s.next(); // the same answer again isn't another mistake
  assert.ok(s.type({ L1: '-7' }), s.w.msg);
  s.move('+');
  s.tap('L1');
  s.type({ L1: '-7' });
  s.type({ L1: '7' });
  s.type({ R0: '7' });
  s.cut();
  s.type({ R0: '-22' });
  assert.ok(s.type({ R0: '-8' }), s.w.msg);
  s.move('/');
  if (needsTap(s.w)) s.tap('L0');
  s.type({ L0: '4', R0: '4' });
  s.type({ L0: 'x', R0: '-2' });
  assert.equal(s.w.phase, 'solved', s.w.msg);
  assert.deepEqual(brief(s.items('algebra')), [['Distribute', [], 1], ['Combine like terms', [], 1], ['Add 7', ['Wrong amount to make 0'], 0], ['Divide by 4', [], 1]]);
  const sizes = 'Added when the signs are different';
  assert.deepEqual(brief(s.items('number')), [['4 \u00d7 1', [], 1], ['4 \u00d7 (\u22123)', [], 1], ['\u221212 + 5', [sizes], 0], ['\u221215 + 7', [sizes], 0], ['4 \u00f7 4', [], 1], ['\u22128 \u00f7 4', [], 1]]);
  const now = scoreNow(s.rec, s.w);
  assert.deepEqual([now.algebra, now.number, now.all], [{ points: 3, of: 4 }, { points: 4, of: 6 }, { points: 7, of: 10 }]);
});

test('times 1 counts: 2(x + 1) is two calculations', () => {
  const s = sit([G(2, [X(1), N(1)])], [N(10)]);
  s.move('distribute');
  s.tap('L0f', 'L0_0', 'L0_1');
  assert.ok(s.type({ L0_0: '2x', L0_1: '2' }), s.w.msg);
  assert.deepEqual(brief(s.items('number')), [['2 \u00d7 1', [], 1], ['2 \u00d7 1', [], 1]]);
});

test('moves that can\u2019t be done, uneven sides and unlike terms are algebra', () => {
  const s = sit([X(3), N(5)], [N(20)]);
  s.move('combine');
  s.move('-');
  s.tap('L1');
  s.type({ L1: '5' });
  s.type({ R0: '-5' });
  assert.deepEqual(s.rec.marks.map((m) => [m.side, m.type]), [['algebra', 'A move that can\u2019t be done here'], ['algebra', 'Different on the two sides']]);
  // A step isn't scored until it is finished, and a problem isn't saved until it is solved.
  assert.deepEqual([s.items('algebra'), finished(s.rec, s.w, 'now')], [[], null]);
  const t = sit([X(3), N(5), X(2)], [N(20)]);
  t.move('combine');
  t.tap('L0');
  const was = look(t.w);
  assert.match(pickTerm(t.w, 'L1'), /not like terms/);
  notePick(t.rec, t.w, was, 'L1');
  assert.deepEqual(t.rec.marks.map((m) => [m.type, m.did]), [['Combined unlike terms', '3x with 5']]);
});

test('a hint costs the point on its own side only', () => {
  const s = sit([X(1), N(5)], [N(12)]);
  s.move('-');
  s.tap('L1');
  s.type({ L1: '5' });
  s.type({ R0: '5' });
  s.cut();
  noteHint(s.rec, s.w);
  assert.ok(s.type({ R0: '7' }), s.w.msg);
  assert.deepEqual([s.items('algebra')[0].points, s.items('number')[0].points, s.items('number')[0].hints], [1, 0, 1]);
});

test('three numbers are scored two at a time, and a wrong total counts once', () => {
  const s = sit([X(1), N(4), N(-9), N(2)], [N(6)]);
  s.move('combine');
  s.tap('L1', 'L2', 'L3');
  s.next();
  s.type({ L1: '3' });
  const [sheet] = sheetsOf(s.w);
  assert.deepEqual(s.rec.marks.map((m) => m.type), ['Calculation mistake']);
  typeWork(s.w, sheet, 0, 'a', '4');
  typeWork(s.w, sheet, 0, 'b', '-9');
  typeWork(s.w, sheet, 0, 'c', '-13');
  typeWork(s.w, sheet, 1, 'c', '-11');
  s.next();
  assert.ok(s.rec.marks.some((m) => m.type === 'Added when the signs are different'));
});

test('work checked at the end is scored once it has been checked', () => {
  const s = sit([X(1), N(5)], [N(12)], 'end');
  s.move('-');
  s.tap('L1');
  s.type({ L1: '5' });
  s.type({ R0: '5' });
  s.cut();
  const zero = SIDES.flatMap((q) => resultCells(current(s.w), q)).find((c) => c.id === 'L1');
  s.type({ ...(zero?.ask && { L1: '0' }), R0: '17' });
  assert.equal(s.items('number').length, 0);
  review(s.w);
  assert.equal(s.w.phase, 'review', s.w.msg);
  noteReview(s.rec, s.w);
  assert.deepEqual(s.rec.marks.map((m) => [m.side, m.did]), [['number', '17']]);
  fixStep(s.w);
  s.cut();
  s.type({ R0: '7' });
  review(s.w);
  assert.equal(s.w.phase, 'solved', s.w.msg);
  // 5 − 5 was right, and 12 − 5 was wrong when it was checked.
  assert.deepEqual(brief(s.items('number')).map((q) => q[2]), [1, 0]);
});

test('saying how many solutions there are is an algebra step', () => {
  const s = sit([N(8)], [N(10)]);
  conclude(s.w, 'all');
  noteVerdict(s.rec, s.w, 'all');
  conclude(s.w, 'none');
  assert.equal(s.w.phase, 'solved');
  assert.deepEqual(s.items('algebra').map((q) => [q.misses[0].type, q.points]), [['How many solutions', 0]]);
});

/** x + 1/6 = 5/6 with the subtraction written as 4/6, and simplified the ways that are passed in. */
function simplify(...tries) {
  const s = sit([X(1), N(1, 6)], [N(5, 6)]);
  s.move('-');
  s.tap('L1');
  s.type({ L1: '1/6' });
  s.type({ R0: '1/6' });
  s.cut();
  const [sheet] = sheetsOf(s.w).filter((q) => q.id === 'R0');
  typeWork(s.w, sheet, 0, 'c', '4/6');
  for (const text of tries) { typeWork(s.w, sheet, 0, 'r', text); s.next(); }
  while (s.w.phase !== 'solved') s.next();
  return s.items('number');
}
test('simplifying is scored by itself: half for a common factor and half for simplest form', () => {
  assert.deepEqual(brief(simplify('2/3')), [['5/6 \u2212 1/6', [], 1], ['4/6', [], 1]]);
  assert.deepEqual(brief(simplify('2/6', '2/3')), [['5/6 \u2212 1/6', [], 1], ['4/6', ['Divided only the numerator or only the denominator'], 0]]);
  // Left as it is, it is right, but nothing was simplified.
  assert.deepEqual(simplify().map((q) => [q.op, q.points, q.factor]), [['subtract', 1, undefined], ['simplify', 0, false]]);
});

test('an equation is negative if a negative is written in it, or is its answer', () => {
  const eq = (left, right, answer) => hasNegative({ left, right, answer });
  assert.ok(!eq([X(3), N(-5)], [N(7)], 4) && !eq([N(10), X(-2)], [N(4)], 3));
  assert.ok(eq([X(3), N(5)], [N(-7)], -4) && eq([X(1), N(5)], [N(2)], -3) && eq([G(2, [X(-1), N(9)])], [N(8)], 5) && eq([X(-2)], [X(1), N(-6)], 2));
});

test('only the first way of solving it counts', () => {
  const s = sit([X(1)], [N(5)]);
  s.w.phase = 'solved';
  s.rec.done = null;
  const first = finished(s.rec, s.w, '2026-12-28T15:00:00.000Z');
  s.move('+');
  assert.equal(finished(s.rec, s.w, 'later'), first);
  assert.deepEqual([first.problem, first.at, first.mode, first.answer], ['the problem', '2026-12-28T15:00:00.000Z', 'step', 'x = 5']);
});

test('work is saved under a username, and anything odd in the browser is left out', () => {
  const all = {};
  const storage = { getItem: (k) => all[k] ?? null, setItem: (k, v) => { all[k] = v; } };
  const problem = (id) => ({ id, at: '2026-12-28T15:00:00.000Z', problem: 'x + 3 = 7', items: [{ side: 'algebra', step: 1, points: 1, misses: [] }, { side: 'other' }] });
  assert.equal(cleanName('  Maple<b> 12  '), 'Mapleb 12');
  assert.ok(saveProblem('Maple12', problem('a'), storage) && saveProblem('maple12', problem('a'), storage) && saveProblem('maple12', problem('b'), storage));
  saveProblem('__proto__', problem('c'), storage);
  saveProblem('otter', { ...problem('d'), at: 'never' }, storage);
  assert.deepEqual(['MAPLE12', '__proto__', 'otter', 'nobody'].map((name) => problemsOf(name, storage).length), [2, 1, 0, 0]);
  const [{ items }] = problemsOf('maple12', storage);
  assert.deepEqual(items.map((q) => [q.side, q.points]), [['algebra', 1]]);
  storage.setItem = () => { throw new Error('full'); };
  assert.equal(saveProblem('maple12', problem('e'), storage), false);
  assert.deepEqual([pointsText(2.5), pointsText(0.5), pointsText(3), percent({ points: 0, of: 0 }), scoreOf([]).all.of], ['2\u00bd', '\u00bd', '3', null, 0]);
});

const step = (over) => ({ side: 'algebra', step: 1, line: 'x + 5 = 12', did: 'Subtract 5', op: 'subtract', rate: 'good', points: 1, hints: 0, misses: [], ...over });
const calc = (over) => ({ side: 'number', step: 1, line: 'x + 5 = 12', ask: '12 \u2212 5', did: '7', op: 'subtract', type: 'integers', skill: 'positive', neg: false, points: 1, hints: 0, misses: [], ...over });
const done = (id, day, over) => ({ id, at: new Date(2026, 11, day, 9).toISOString(), problem: 'x + 5 = 12', answer: 'x = 7', mode: 'step', kinds: ['one-step'], method: 'subtract', numbers: 'integers', level: 'a', solution: 'one', neg: false, items: [step(), calc()], ...over });
const SAVED = [
  done('a', 1),
  done('b', 4, { neg: true, items: [step({ points: 0, misses: [{ type: 'Wrong', did: '<img src=x>' }] }), calc({ neg: true })] }),
  done('c', 4, { kinds: ['distribute', 'like-terms'], method: '', problem: '<b>"', items: [step(), calc({ op: 'simplify', type: 'fractions', skill: '', ask: '24/8', did: '6/2', factor: true, full: false, points: 0.5 })] }),
  done('d', 5, { mode: 'end' }),
];
const rowOf = (html, name) => html.match(new RegExp(`<button type="button" class="rp-row[^>]*><span class="rp-name">${name}</span>.*?</button>`))?.[0].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

test('the report sorts equations by how they are solved, and calculations by their own numbers', () => {
  const state = { open: new Set(['a:one', 'a:one.subtract', 'a:multi', 'a:multi.mix', 'n:subtract', 'n:simplify']), filters: noFilters() };
  const all = pickWork(SAVED);
  assert.deepEqual([all.problems.length, all.calcs.length, pickWork(SAVED, { mode: 'end' }).problems.length], [3, 3, 1]);
  assert.deepEqual(scoresOf(all), { algebra: { points: 2, of: 3 }, number: { points: 2.5, of: 3 } });
  const algebra = algebraTable(state, all.problems);
  assert.equal(rowOf(algebra, 'Subtract from both sides'), 'Subtract from both sides 2 1 1 of 2 50%');
  assert.equal(rowOf(algebra, 'Distributing \\+ combine like terms'), 'Distributing + combine like terms 1 1 1 of 1 100%');
  const number = numberTable(state, all.calcs);
  assert.equal(rowOf(number, 'Simplify fractions'), 'Simplify fractions 1 0 \u00bd of 1 50%');
  assert.equal(rowOf(number, 'Finding a common factor'), 'Finding a common factor 1 1 \u00bd of \u00bd 100%');
  assert.equal(rowOf(number, 'Reaching simplest form'), 'Reaching simplest form 1 0 0 of \u00bd 0%');
  // The choice at the top is for both sections, and each filter is for its own.
  const below = pickWork(SAVED, { sign: 'neg' });
  assert.deepEqual([below.problems.map((p) => p.id), below.calcs.length], [['b'], 1]);
  assert.equal(pickWork(SAVED, { sign: 'pos' }).problems.length, 2);
  state.filters.algebra.only = ['missed'];
  assert.equal(countText('algebra', state, all.problems), 'Showing 1 of 3 equations');
  assert.equal(countText('number', state, all.calcs), '3 calculations');
});

test('every row opens, even with nothing in it yet', () => {
  const state = { open: new Set(), filters: noFilters() };
  // Opening every row that is shown, until there are no more.
  for (const table of [() => algebraTable(state, []), () => numberTable(state, [])]) {
    let size = -1;
    while (size !== state.open.size) {
      size = state.open.size;
      for (const [, id] of table().matchAll(/data-open="([^"]+)"/g)) state.open.add(id);
    }
    assert.ok(!/disabled|aria-expanded="false"|NaN|undefined/.test(table()));
  }
  assert.equal(rowOf(algebraTable(state, []), 'Two step'), 'Two step 0 \u2013 \u2013 None yet');
  assert.ok(algebraTable(state, []).includes('No equations here yet.') && numberTable(state, []).includes('No calculations here yet.'));
});

test('nothing saved in the browser can put its own HTML in the report', () => {
  const state = { open: new Set(['a:one', 'a:one.subtract', 'a:one.subtract.integers', 'p:b', 'a:multi', 'a:multi.mix', 'a:multi.mix.Distributing + combine like terms', 'a:multi.mix.Distributing + combine like terms.integers', 'p:c']), filters: noFilters() };
  const html = algebraTable(state, pickWork(SAVED).problems) + workHtml(SAVED[2]);
  assert.ok(!/<img|<b>"/.test(html) && html.includes('src=<i>x</i>&#62;'));
  assert.equal(mathHtml('\u22125x/3'), '\u2212<span class="rp-frac"><span>5<i>x</i></span><span>3</span></span>');
});

test('the line graph has every day, with 0 for the ones with nothing solved', () => {
  const days = daysOf(SAVED);
  assert.deepEqual(days.map((d) => d.count), [1, 0, 0, 2, 1]);
  assert.equal(dayGraph(days, 600).match(/data-day/g).length, 5);
  for (const list of [days.slice(0, 1), days]) assert.ok(!/NaN|undefined|Infinity/.test(dayGraph(list, 300)));
  assert.deepEqual(daysOf([]), []);
});

test('the report page has every part its script looks for', () => {
  const dir = new URL('../site/showing-work-v2/', import.meta.url);
  const html = readFileSync(new URL('report.html', dir), 'utf8');
  for (const [, id] of readFileSync(new URL('js/report-page.js', dir), 'utf8').matchAll(/\$\('([\w-]+)'\)/g)) assert.ok(html.includes(`id="${id}"`), id);
});

test('simplifying to 5/1 counts as simplest form, and crossing out in the margin keeps the points', () => {
  const s = sit([X(1), N(-11, 6)], [N(19, 6)]);
  s.move('-');
  s.tap('L1');
  s.type({ L1: '-11/6' });
  s.type({ R0: '-11/6' });
  s.cut();
  const [sheet] = sheetsOf(s.w).filter((q) => q.id === 'R0');
  typeWork(s.w, sheet, 0, 'c', '30/6');
  typeWork(s.w, sheet, 0, 'r', '5/1');
  while (s.w.phase !== 'solved') s.next();
  assert.deepEqual(brief(s.items('number')).at(-1), ['30/6', [], 1]);
  // 24/3 is split and crossed out in the margin, and it is one calculation.
  const d = sit([X(3)], [N(24)]);
  d.move('/');
  d.tap('L0');
  d.type({ L0: '3', R0: '3' });
  split(d.w, 'R0t0');
  Object.assign(stageOf(d.w).vals, { f0: '8', f1: '3' });
  d.next();
  assert.equal(cross(d.w, 'R0t1', 'R0b0'), '');
  typeAnswer(d.w, 'L0', 'x');
  typeAnswer(d.w, 'R0', '8');
  d.next();
  assert.equal(d.w.phase, 'solved', d.w.msg);
  assert.deepEqual(brief(d.items('number')).at(-1), ['24 \u00f7 3', [], 1]);
});

/** A browser's storage in memory, with room for so many characters. */
function memory(room = Infinity) {
  const all = new Map();
  const size = () => [...all].reduce((n, [k, v]) => n + k.length + v.length, 0);
  return {
    all, getItem: (k) => all.get(k) ?? null, removeItem: (k) => all.delete(k), key: (i) => [...all.keys()][i] ?? null, get length() { return all.size; },
    setItem(k, v) { const was = all.get(k); all.set(k, v); if (size() > room) { if (was === undefined) all.delete(k); else all.set(k, was); throw new Error('full'); } },
  };
}
const minute = (n) => new Date(Date.UTC(2026, 11, 1, 0, n)).toISOString();

test('a finished board is saved, and shows the same rows again', () => {
  const eq = { left: [X(1), N(5)], right: [N(12)], solveFor: 'x', text: 'x + 5 = 12', kinds: ['one-step'] };
  const w = newWork(eq);
  startMove(w, '-');
  pickTerm(w, 'L1');
  setValue(w, 'L1', '5');
  submitStep(w);
  setValue(w, 'R0', '5');
  submitStep(w);
  cross(w, 'L1t', 'L1u');
  for (const { id } of sheetsOf(w)) typeAnswer(w, id, '7');
  submitStep(w);
  assert.equal(w.phase, 'solved');
  const problem = finished(newRecord(eq, 'a'), w, minute(1));
  const storage = memory();
  assert.ok(saveBoard(problem, boardOf(eq, w), storage));
  const seen = lookAt(problem, loadBoard(problem, storage));
  assert.ok(seen.whole);
  assert.deepEqual(seen.rows, boardRows(w, checkOf(eq, w)));
  // One that was changed to have HTML in it, or is broken, isn't drawn. Its steps come from the scores.
  const bad = boardOf(eq, w);
  for (const board of [null, { eq }, { ...bad, work: { ...bad.work, v: '<img src=x>' } }]) {
    const old = lookAt(problem, board);
    assert.equal(old.whole, false);
    assert.deepEqual(old.rows.map((r) => r.kind), ['head', 'eq', 'head', 'eq']);
    assert.match(old.rows[0].margin, /12 \u2212 5 = 7/);
    assert.match(old.rows.at(-1).r, /7/);
    assert.doesNotMatch(JSON.stringify(old.rows), /<img/);
  }
});

test('the oldest boards make room, and scores are never dropped for them', () => {
  const problem = (n) => ({ id: `p${n}`, at: minute(n), problem: 'x + 3 = 7', items: [] });
  const board = { work: 'y'.repeat(300) };
  const kept = (storage, n) => Array.from({ length: n }, (_, i) => i).filter((i) => loadBoard(problem(i), storage));
  const small = memory(9000);
  for (let i = 0; i < 60; i++) { assert.ok(saveProblem('maple', problem(i), small)); saveBoard(problem(i), board, small); }
  assert.equal(problemsOf('maple', small).length, 60);
  const left = kept(small, 60);
  assert.ok(left.length > 0 && left.length < 30 && left.at(-1) === 59 && left[0] === 60 - left.length);
  const big = memory();
  for (let i = 0; i < MOST_BOARDS + 3; i++) saveBoard(problem(i), {}, big);
  assert.deepEqual([kept(big, MOST_BOARDS + 3).length, kept(big, 4)], [MOST_BOARDS, [3]]);
});
