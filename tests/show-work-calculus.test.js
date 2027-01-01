import test from 'node:test';
import assert from 'node:assert/strict';
import { FUNCTION_TYPES, term, valueAt } from '../site/calculus-steps/js/functions.js';
import { isSame, raise, readNumber, readTerms } from '../site/show-work-calculus/js/read.js';
import { compose, inU } from '../site/show-work-calculus/js/chain.js';
import { TYPES, makeProblem, readChoices } from '../site/show-work-calculus/js/make.js';
import {
  MOVES, calcValue, check, checkSlope, exprText, itemsOf, judge, newWork, nextMove, noteHint, pickLike, pickMove, pickRule, place, ruleOf, rulesFor, scoreOf, stageOf, startOf, tapInside, typeBox, stepOf, sumText, typeCalc, whyNot,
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
const typing = (box) => { const text = box.type === 'sign' ? box.want : box.type === 'num' ? String(box.want) : box.want.length ? raise(sumText(box.want)).text : '0'; return box.v ? inU(text) : text; };

/** Does one thing right. */
function doOne(w, move = nextMove(w.expr)) {
  const stage = stageOf(w);
  if (!stage) return pickMove(w, move);
  if (stage.kind === 'rules') return pickRule(w, ruleOf(stepOf(w).from.terms[stage.at]).id);
  if (stage.kind === 'like') return pickLike(w, stage.groups.find((_, i) => !stage.found.includes(i)).find((i) => !stage.picked.includes(i)));
  if (stage.kind === 'tap') return tapInside(w, 'u');
  if (stage.kind === 'build') return place(w, stage.chain ? ['O', 'U'][stage.slots.length] : ['F', 'g', 'f', 'G', 'g'][stage.slots.length]);
  for (const box of stage.boxes) w.vals[box.id] = typing(box);
  return check(w);
}
function solve(w, each = () => {}) {
  for (let i = 0; i < 80 && w.phase !== 'done'; i++) { each(w); assert.ok(doOne(w), `${w.msg} ${JSON.stringify(w.vals)}`); }
  assert.equal(w.phase, 'done');
  return w;
}
const valueOf = (e, x) => (e.t ? valueAt([e.t], valueAt(e.inner, x)) * (e.lead ? valueAt(e.lead, x) : 1) : e.form === 'sum' ? valueAt(e.terms, x) : valueAt(e.f, x) * (e.form === 'prod' ? valueAt(e.g, x) : 1 / valueAt(e.g, x))) / (e.bottom ? valueAt(e.bottom, x) ** 2 : 1);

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
      // A chain can go up so fast, or so close to where it has no value, that only its own numbers work.
      for (const x of type === 'chain' ? [checkSlope(w).x] : [0.7, 1.9]) {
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
  // x⁰ is one of the algebra boxes. The move, three rules and five boxes; two rules and two boxes were wrong at first. Picking the next move counts too.
  assert.deepEqual(calculus, { points: 6, of: 10 });
  assert.deepEqual(algebra, { points: 3, of: 3 });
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
  assert.equal(readNumber(calcValue(box, w.vals)), -12);
  typeBox(w, box, '12x³');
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

test('the chain rule, one part at a time', () => {
  const p = { ...problem('chain', null), name: 'h', t: term(3, 'x', 5), inner: poly([2, 2], [-1, 0]) };
  const w = newWork(p);
  assert.equal(exprText(w.expr), '3(2x² − 1)⁵');
  assert.equal(pickMove(w, 'terms'), false);
  assert.match(w.msg, /function inside another/);
  for (const m of MOVES) if (m.id !== 'chain') assert.ok(whyNot(w.expr, m.id), m.id);
  pickMove(w, 'chain');
  assert.equal(tapInside(w, 'p'), false);
  assert.match(w.msg, /part of the outside/);
  assert.ok(tapInside(w, 'u'));
  w.vals = { o: '3x^5' };
  assert.equal(check(w), false);
  assert.ok(w.slip, 'x for u is only a slip');
  w.vals.o = 'u^5';
  assert.equal(check(w), false);
  assert.match(w.msg, /in front/);
  w.vals.o = '3u⁵';
  assert.ok(check(w));
  w.vals = { O: '15u^5', U0: '4x', U1: '0' };
  assert.equal(check(w), false);
  assert.doesNotMatch(w.msg, /\bx\b|ˣ/, 'about u, not x');
  w.vals.O = '';
  typeCalc(w, stageOf(w).boxes[0], '15');
  assert.equal(w.vals.O, '', 'the exponent isn’t given away');
  typeCalc(w, stageOf(w).boxes[0], '4', 'p');
  assert.equal(w.vals.O, '15u⁴');
  assert.equal(calcValue(stageOf(w).boxes[0], w.vals), '15');
  assert.ok(check(w));
  assert.equal(place(w, 'u'), false);
  assert.ok(place(w, 'U') && place(w, 'O'), 'either order');
  assert.equal(nextMove(w.expr), 'back');
  solve(w);
  assert.equal(exprText(w.expr), '60x(2x² − 1)⁴');
});

test('a function inside another is written the way it is on paper', () => {
  const text = (t, inner) => exprText(startOf({ type: 'chain', t, inner }));
  assert.equal(text(term(-4, 'sin'), poly([3, 1])), '−4 sin(3x)');
  assert.equal(text(term(1, 'exp', 1, 2), poly([1, 2])), '2^(x²)');
  assert.equal(text(term(5, 'log', 1, 3), poly([1, 2], [1, 0])), '5 log₃(x² + 1)');
  const end = (t, inner) => exprText(solve(newWork({ ...problem('chain', null), name: 'h', t, inner })).expr);
  assert.equal(end(term(1, 'ln'), poly([1, 2], [4, 0])), '(2x)/(x² + 4)');
  assert.equal(end(term(-2, 'log', 1, 3), poly([3, 1], [4, 0])), '(−6)/((3x + 4) ln 3)');
  assert.equal(end(term(1, 'cos'), poly([3, 2], [5, 1])), '(−6x − 5) sin(3x² + 5x)');
  assert.equal(end(term(1, 'x', 3), [term(1, 'sin')]), '(3cos x)(sin x)²'.replace('3cos', '3 cos'));
  assert.equal(end(term(2, 'sec'), poly([5, 1])), '10 sec(5x) tan(5x)');
  assert.equal(end(term(1, 'exp', 1, 2), poly([4, 1])), '4·2^(4x) ln 2');
  assert.equal(raise('e^u').text, 'eᵘ');
  assert.equal(compose(term(1, 'e'), () => ({ text: '3x', html: '3x' })).html, 'e<sup>3x</sup>');
});

test('the side work follows the same rules in every step', () => {
  const sets = [['x'], ['x', 'sin', 'cos'], ['x', 'ln', 'log'], ['x', 'e', 'exp']];
  for (const { id: type } of TYPES) for (const level of ['easy', 'medium', 'hard']) sets.forEach((functions, n) => {
    for (let seed = 1; seed <= 6; seed++) {
      const w = newWork(makeProblem({ types: [type], level, functions }, seeded(seed * 613 + n * 17)));
      solve(w, () => {
        const g = stageOf(w);
        if (g?.kind !== 'boxes') return;
        for (const box of g.boxes) {
          const has = (part) => box.work?.some((q) => q.part === part) ?? false;
          const x = (t) => t.fs.find((fc) => fc.f === 'x')?.p;
          const factors = box.how === '*' ? [box.k, box.term.k] : box.how === 'x' ? [box.a.k, box.b.k] : null;
          // Numbers that are multiplied get a line unless one is 1, and so do powers of x that are multiplied.
          if (factors) assert.equal(has('k'), !factors.includes(1), exprText(stepOf(w).from));
          if (box.how === 'x') assert.equal(has('p'), Boolean(x(box.a) && x(box.b)));
          // The power rule takes 1 off an exponent where everyone can see it, or turns x⁰ into 1.
          if (box.how === 'd' && x(box.term)) assert.equal(has('p'), x(box.term) !== 1);
          for (const { part, want } of box.work ?? []) assert.equal(readNumber(calcValue(box, { [box.id]: typing(box) }, part)), want, `${typing(box)} ${part}`);
          // Typing only in the margin makes the same box.
          if (box.work?.some((q) => q.part === 'k') || box.type === 'num') {
            const by = { vals: {} };
            for (const { part, want } of box.work ?? []) typeCalc(by, box, String(want), part);
            if (box.work?.length) assert.equal(judge(box, by.vals[box.id]), null, by.vals[box.id]);
            if (box.want[0]?.neg) assert.match(by.vals[box.id], /⁻/, 'a negative exponent stays one');
          }
        }
      });
    }
  });
});

test('x⁰ is turned into 1 by the student, and a 0 is slashed before it is dropped', () => {
  const w = newWork(problem('power', poly([3, 2], [-5, 1], [7, 0])));
  for (let i = 0; i < 20 && stageOf(w)?.name !== 'ones'; i++) doOne(w);
  w.vals = { o1: '0' };
  assert.equal(check(w), false);
  assert.match(w.msg, /divided by itself/);
  w.vals = { o1: '1' };
  assert.ok(check(w));
  solve(w);
  const rows = boardRows(w);
  assert.match(rows.find((r) => r.key === '2:start').r, /v4-slash">0/);
  assert.match(rows.find((r) => r.key === '2:ones').r, /\(1\)\(1\)/);
  const q = solve(newWork(problem('quotient', poly([2, 1], [6, 0]), poly([4, 1], [5, 0]))));
  assert.match(boardRows(q).find((r) => r.key.endsWith(':sums')).r, /v4-slash">0/);
  assert.doesNotMatch(boardRows(q).find((r) => r.answer).r, /v4-slash/);
});
