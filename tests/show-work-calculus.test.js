import test from 'node:test';
import assert from 'node:assert/strict';
import { FUNCTION_TYPES, term, valueAt } from '../site/calculus-steps/js/functions.js';
import { isSame, raise, readNumber, readTerms } from '../site/show-work-calculus/js/read.js';
import { TYPES, makeProblem, readChoices } from '../site/show-work-calculus/js/make.js';
import {
  MOVES, calcValue, check, checkSlope, exprText, itemsOf, judge, newWork, nextMove, noteHint, pickLike, pickMove, pickRule, place, ruleOf, rulesFor, scoreOf, stageOf, startOf, stepOf, sumText, typeCalc, whyNot,
} from '../site/show-work-calculus/js/work.js';
import { boardRows, sameRows } from '../site/show-work-calculus/js/view.js';
import { hintBox, hintsFor, noteFor, promptFor, titleOf } from '../site/show-work-calculus/js/coach.js';

function seeded(seed) {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}
const problem = (type, f, g = null, functions = ['x']) => ({ type, level: 'easy', functions, name: g ? 'h' : 'f', text: '', f, g });
const poly = (...pairs) => pairs.map(([k, p]) => term(k, 'x', p));
/** What a student would type in a box. */
const typing = (box) => (box.type === 'num' ? String(box.want) : box.want.length ? raise(sumText(box.want)).text : '0');

/** Does one thing right. */
function doOne(w, move = nextMove(w.expr)) {
  const stage = stageOf(w);
  if (!stage) return pickMove(w, move);
  if (stage.kind === 'rules') return pickRule(w, ruleOf(stepOf(w).from.terms[stage.at]).id);
  if (stage.kind === 'like') return pickLike(w, stage.groups.find((_, i) => !stage.found.includes(i)).find((i) => !stage.picked.includes(i)));
  if (stage.kind === 'build') return place(w, ['F', 'g', 'f', 'G', 'g'][stage.slots.length]);
  for (const box of stage.boxes) w.vals[box.id] = typing(box);
  return check(w);
}
function solve(w, each = () => {}) {
  for (let i = 0; i < 80 && w.phase !== 'done'; i++) { each(w); assert.ok(doOne(w), `${w.msg} ${JSON.stringify(w.vals)}`); }
  assert.equal(w.phase, 'done');
  return w;
}
const valueOf = (e, x) => (e.form === 'sum' ? valueAt(e.terms, x) : valueAt(e.f, x) * (e.form === 'prod' ? valueAt(e.g, x) : 1 / valueAt(e.g, x))) / (e.bottom ? valueAt(e.bottom, x) ** 2 : 1);

test('terms are read the way students type them', () => {
  const same = (text, want) => assert.ok(isSame(readTerms(text)?.terms ?? [], want), text);
  same('12x^3', poly([12, 3]));
  same('12x³', poly([12, 3]));
  same('−4x⁻²', poly([-4, -2]));
  same('-4/x^2', poly([-4, -2]));
  same('5cosx', [term(5, 'cos')]);
  same('5 cos(x)', [term(5, 'cos')]);
  same('sec²x', [term(1, 'sec', 2)]);
  same('sec^2 x', [term(1, 'sec', 2)]);
  same('secx tanx', [{ k: 1, fs: [{ f: 'sec', p: 1 }, { f: 'tan', p: 1 }] }]);
  same('e^x', [term(1, 'e')]);
  same('e²ˣ', [term(1, 'e', 2)]);
  same('2ˣ ln 2', [{ k: 1, fs: [{ f: 'exp', p: 1, b: 2 }, { f: 'lnb', p: 1, b: 2 }] }]);
  same('1/(x ln 3)', [{ k: 1, fs: [{ f: 'x', p: -1 }, { f: 'lnb', p: -1, b: 3 }] }]);
  same('log₃ x', [term(1, 'log', 1, 3)]);
  same('log_3 x', [term(1, 'log', 1, 3)]);
  same('2(ln x)²', [term(2, 'ln', 2)]);
  same('sinx/cosx', [term(1, 'tan')]);
  for (const bad of ['', 'y', '3x^', '(2x', '2x)', 'sin', 'x^x', '+', '5/0', 'e']) assert.equal(readTerms(bad), null, bad);
  assert.equal(readNumber(' −7'), -7);
  assert.equal(readNumber('2x'), null);
});

test('exponents are raised as they are typed', () => {
  const type = (text) => [...text].reduce((t, ch) => raise(t + ch).text, '');
  assert.equal(type('12x^12'), '12x¹²');
  assert.equal(type('x^-3'), 'x⁻³');
  assert.equal(type('3x^2+5x'), '3x²+5x');
  assert.equal(type('e^2x'), 'e²ˣ');
  assert.equal(type('2^x ln 2'), '2ˣ ln 2');
  assert.equal(type('sec^2x'), 'sec²x');
  assert.equal(type('x^2sinx'), 'x²sinx');
  assert.deepEqual(raise('x^3+1', 3), { text: 'x³+1', at: 2 });
});

test('every kind of problem can be solved, with a right answer, rows and hints at every point', () => {
  const sets = [['x'], FUNCTION_TYPES.map((t) => t.id), ...FUNCTION_TYPES.map((t) => [t.id]), ['x', 'e'], ['x', 'ln', 'log'], ['x', 'sin', 'cos']];
  const used = new Set();
  let checked = 0;
  let count = 0;
  for (const { id: type } of TYPES) for (const level of ['easy', 'medium', 'hard']) sets.forEach((functions, n) => {
    for (let seed = 1; seed <= 12; seed++) {
      const p = makeProblem({ types: [type], level, functions }, seeded(seed * 977 + n * 31));
      const w = newWork(p);
      let rows = [];
      const look = () => {
        const next = boardRows(w);
        const html = next.map((r) => [r.title, r.note, r.margin, r.l, r.r, r.html].filter((q) => q !== undefined).join(' ')).join(' ');
        assert.doesNotMatch(html, /undefined|NaN|\[object/, p.text);
        assert.equal(new Set(next.map((r) => r.key)).size, next.length);
        assert.ok(sameRows(rows, next) >= rows.length - 1, 'what is on the board stays there');
        rows = next;
        assert.ok(promptFor(w));
        if (w.phase !== 'done') { const hints = hintsFor(w); assert.ok(hints.length > 1); for (const h of hints) assert.doesNotMatch(h, /undefined|NaN|\[object/); }
        if (stageOf(w)?.kind === 'boxes') assert.ok(hintBox(w));
      };
      solve(w, look);
      look();
      for (const s of w.steps) { used.add(s.move); assert.ok(titleOf(s)); assert.doesNotMatch(noteFor(s), /undefined|NaN/); }
      for (const x of [0.7, 1.9]) {
        const h = 1e-5;
        const slope = (valueOf(startOf(p), x + h) - valueOf(startOf(p), x - h)) / (2 * h);
        assert.ok(Math.abs(slope - valueOf(w.expr, x)) < 1e-3 * Math.max(1, Math.abs(slope)), `${p.text}: ${exprText(w.expr)}`);
      }
      const { calculus, algebra } = scoreOf(w);
      assert.equal(calculus.points, calculus.of);
      assert.equal(algebra.points, algebra.of);
      count++;
      if (checkSlope(w)) checked++;
    }
  });
  assert.equal(used.size, MOVES.length);
  assert.ok(checked / count > 0.95, `${checked} of ${count} have a check at the end`);
});

test('a product of polynomials can be multiplied out first', () => {
  const f = poly([2, 1], [3, 0]);
  const g = poly([1, 1], [-5, 0]);
  const w = newWork(problem('product', f, g));
  assert.ok(doOne(w, 'expand'));
  solve(w);
  assert.equal(exprText(w.expr), '4x − 7');
  const w2 = solve(newWork(problem('product', f, g)));
  assert.equal(exprText(w2.expr), '4x − 7');
  assert.match(whyNot(startOf(problem('product', f, [term(1, 'sin')])), 'expand'), /still be multiplied/);
});

test('a move that doesn’t fit is explained and costs its point', () => {
  const w = newWork(problem('product', poly([2, 1]), [term(1, 'sin')], ['x', 'sin']));
  assert.equal(pickMove(w, 'terms'), false);
  assert.match(w.msg, /isn’t just the two derivatives multiplied/);
  assert.equal(w.steps.length, 0);
  pickMove(w, 'product');
  assert.equal(stepOf(w).tries, 1);
  for (const e of [startOf(problem('power', poly([3, 2], [1, 0]))), startOf(problem('quotient', poly([1, 1]), poly([1, 1], [1, 0])))]) {
    for (const m of MOVES.filter((q) => q.d !== true)) if (m.id !== nextMove(e)) assert.ok(whyNot(e, m.id), m.id);
  }
});

test('the power rule, one box at a time', () => {
  const w = newWork(problem('power', poly([3, 4], [-5, 1], [7, 0])));
  pickMove(w, 'terms');
  assert.equal(pickRule(w, 'constant'), false);
  assert.match(w.msg, /changes when x does/);
  assert.ok(pickRule(w, 'power') && pickRule(w, 'power'));
  assert.equal(pickRule(w, 'power'), false);
  assert.match(w.msg, /number alone/);
  pickRule(w, 'constant');
  Object.assign(w.vals, { m0: '3', p0: '4' });
  assert.equal(check(w), false);
  assert.deepEqual(w.bad, ['m0', 'p0']);
  assert.match(w.msg, /new exponent/);
  Object.assign(w.vals, { m0: '4', p0: '3', m1: '1' });
  const { tries } = stepOf(w);
  assert.equal(check(w), false);
  assert.ok(w.slip, 'empty boxes are only a slip');
  assert.equal(stepOf(w).tries, tries);
  Object.assign(w.vals, { p1: '0', d2: '0' });
  assert.ok(check(w));
  solve(w);
  assert.equal(exprText(w.expr), '12x³ − 5');
  const { calculus, algebra } = scoreOf(w);
  // The move, three rules and five boxes; two rules and two boxes were wrong at first. Picking the next move counts too.
  assert.deepEqual(calculus, { points: 6, of: 10 });
  assert.deepEqual(algebra, { points: 2, of: 2 });
});

test('wrong answers say what went wrong', () => {
  const why = (box, text) => judge(box, text)?.msg ?? '';
  const d = (t, want) => ({ id: 'd', type: 'expr', how: 'd', term: t, want });
  assert.match(why(d(term(1, 'cos'), [term(-1, 'sin')]), 'sin x'), /wrong sign/);
  assert.match(why(d(term(1, 'e'), [term(1, 'e')]), 'x/e^x'), /own derivative/);
  assert.match(why(d(term(1, 'exp', 1, 2), [{ k: 1, fs: [{ f: 'exp', p: 1, b: 2 }, { f: 'lnb', p: 1, b: 2 }] }]), '2^x'), /Only eˣ/);
  assert.match(why(d(term(3, 'x', 2), poly([6, 1])), '3x'), /number in front/);
  assert.match(why(d(term(9, 'const'), []), '9'), /never changes/);
  const x = { id: 'x', type: 'expr', how: 'x', a: term(-2, 'x', 2), b: term(3, 'x'), want: poly([-6, 3]) };
  assert.match(why(x, '6x^3'), /wrong sign/);
  assert.match(why(x, '-5x^3'), /multiplying/);
  assert.match(why(x, '-6x^2'), /add the exponents/);
  assert.equal(judge(x, '-6x^3'), null);
  assert.ok(judge(x, '-2*3x^3').slip, 'not multiplied yet');
  assert.ok(judge(x, 'huh').slip);
});

test('like terms and the quotient rule are checked as they are tapped', () => {
  const w = newWork(problem('quotient', poly([2, 1], [1, 0]), poly([1, 1], [3, 0])));
  pickMove(w, 'quotient');
  doOne(w);
  assert.equal(place(w, 'f'), false);
  assert.ok(place(w, 'g') && place(w, 'F'), 'low d-high is fine too');
  assert.equal(place(w, 'F'), false);
  assert.ok(place(w, 'f'));
  assert.equal(place(w, 'g'), false);
  assert.ok(place(w, 'G'));
  assert.equal(place(w, 'f'), false);
  assert.ok(place(w, 'g'));
  for (let i = 0; i < 20 && stageOf(w)?.kind !== 'like'; i++) doOne(w);
  assert.equal(exprText(w.expr), '(2x + 6 − 2x − 1)/(x + 3)²');
  pickLike(w, 0);
  assert.equal(pickLike(w, 1), false);
  assert.match(w.msg, /not like terms/);
  solve(w);
  assert.equal(exprText(w.expr), '(5)/(x + 3)²');
});

test('the margin and the step say the same thing', () => {
  const w = newWork(problem('power', poly([-3, 4], [2, 2])));
  for (let i = 0; i < 20 && stageOf(w)?.name !== 'numbers'; i++) doOne(w);
  const [box] = stageOf(w).boxes;
  typeCalc(w, box, '-12');
  assert.equal(w.vals.n0, '−12x³');
  assert.equal(calcValue(box, w.vals), '−12');
  w.vals.n0 = '12x³';
  assert.equal(calcValue(box, w.vals), '12');
});

test('a hint costs only the point for what it was about', () => {
  const w = newWork(problem('power', poly([3, 2], [4, 1])));
  for (let i = 0; i < 3; i++) doOne(w);
  noteHint(w, hintBox(w).id);
  solve(w);
  const { calculus } = scoreOf(w);
  assert.equal(calculus.of - calculus.points, 1);
  assert.ok(w.steps[0].hinted);
  assert.ok(itemsOf(w.steps[0]).length > 4);
});

test('what was typed is escaped, and settings that don’t belong are left out', () => {
  const w = newWork(problem('power', poly([3, 2], [4, 1])));
  for (let i = 0; i < 3; i++) doOne(w);
  w.vals.m0 = '"><img src=x>';
  assert.doesNotMatch(JSON.stringify(boardRows(w)), /<img/);
  assert.deepEqual(readChoices({ types: ['nope'], level: 9, functions: 'x' }), { types: ['power'], level: 'easy', functions: ['x'] });
  assert.deepEqual(readChoices({ types: ['quotient', 'power'] }).types, ['power', 'quotient']);
  assert.deepEqual(rulesFor({ functions: ['x', 'sin'] }).map((r) => r.id), ['power', 'constant', 'trig']);
});

test('a term typed as a fraction stays one, and has no positive exponents step after it', () => {
  const x = (k, p) => ({ k, fs: [{ f: 'x', p }] });
  const solve = (typed) => {
    const w = newWork({ type: 'power', name: 'f', functions: ['x'], f: [x(4, -2)], g: null });
    pickMove(w, 'rewrite'); w.vals = { e0: '-2' }; check(w);
    pickMove(w, 'terms'); pickRule(w, 'power'); w.vals = { m0: '-2', p0: '-3' }; check(w);
    pickMove(w, 'numbers'); w.vals = { n0: typed };
    assert.ok(check(w), w.msg);
    return w;
  };
  assert.equal(solve('-8/x^3').phase, 'done');
  assert.equal(nextMove(solve('-8x^-3').expr), 'positive');
  assert.match(boardRows(solve('-8x^-3')).find((r) => r.key.endsWith(':numbers')).r, /<sup>−3<\/sup>/);
});
