// The kind of equation in Showing Work v2, and the one-step and two-step equations for it. The other
// settings, and the longer equations, are v4 Equation Steps' own (../../equation-steps-v4/js/make.js).
// No DOM, unit tested.
import { MINUS, rat, add, mul, neg, makeTerm, lettersIn } from '../../js/lib/terms.js';
import { equationText, solve } from '../../equation-steps-v4/js/equations.js';
import * as v4 from '../../equation-steps-v4/js/make.js';

/** Picked by itself. */
export const STEPS = [
  { id: 'one-step', label: 'One-step' },
  { id: 'two-step', label: 'Two-step' },
];
/** Any mix of these. Every equation has all of the ones that are picked. */
export const LONGER = [
  { id: 'distribute', label: 'Distributing', eg: '2(x + 3) = 14' },
  { id: 'like-terms', label: 'Combine like terms', eg: '3x + 5 + 2x = 20' },
  { id: 'both-sides', label: 'Variables on both sides', eg: '5x + 2 = 3x + 10' },
];
/**
 * The operations to pick from, named for how the equation is solved: x + 5 = 12 is Subtract. A two-step equation is
 * named for both, in the order they are done. The report (report.js) sorts equations the same way.
 */
export const OPERATIONS = {
  one: { step: 'one-step', list: [
    { id: 'add', label: 'Add', eg: `x ${MINUS} 5 = 12` },
    { id: 'subtract', label: 'Subtract', eg: 'x + 5 = 12' },
    { id: 'multiply', label: 'Multiply', eg: 'x/4 = 3' },
    { id: 'divide', label: 'Divide', eg: '3x = 12' },
  ] },
  two: { step: 'two-step', list: [
    { id: 'add-multiply', label: 'Add, then multiply', eg: `x/4 ${MINUS} 5 = 1` },
    { id: 'add-divide', label: 'Add, then divide', eg: `3x ${MINUS} 5 = 7` },
    { id: 'subtract-multiply', label: 'Subtract, then multiply', eg: 'x/4 + 5 = 8' },
    { id: 'subtract-divide', label: 'Subtract, then divide', eg: '3x + 5 = 17' },
  ] },
};

const some = (saved, list) => list.map((i) => i.id).filter((id) => Array.isArray(saved) && saved.includes(id));

// Settings saved before the operations were named for how an equation is solved had ops, named for what is in it.
const UNDO = { add: 'subtract', subtract: 'add', multiply: 'divide', divide: 'multiply' };
function solveByFrom(ops) {
  const undo = (ids) => (Array.isArray(ids) ? ids : []).map((id) => UNDO[id]);
  const [plus, times] = [ops?.plus, ops?.times].map(undo);
  return { one: undo(ops?.one), two: plus.flatMap((p) => times.map((t) => `${p}-${t}`)) };
}

/**
 * Reads saved settings. Any mix of kinds used to be allowed: one with a longer kind in it keeps only the
 * longer kinds, and one-step with two-step is two-step. Operations that were never picked are all on.
 */
export function readChoices(saved) {
  const out = v4.readChoices(saved);
  const longer = some(out.kinds, LONGER);
  out.kinds = longer.length ? longer : [out.kinds.includes('two-step') ? 'two-step' : 'one-step'];
  const solveBy = saved?.solveBy ?? solveByFrom(saved?.ops);
  for (const [name, { list }] of Object.entries(OPERATIONS)) {
    const ids = some(solveBy?.[name], list);
    out.solveBy = { ...out.solveBy, [name]: ids.length ? ids : list.map((i) => i.id) };
  }
  return out;
}

// ---- One-step and two-step equations ----

const ri = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];

// How big the coefficient, the number added or subtracted, and the answer get, and the biggest number
// in any step. dens: what fractions are over, and den, the biggest bottom in any step. parts: what
// decimals are counted in, and places, the most decimal places in any step. by: what x is divided by in a decimal equation.
const SIZES = {
  a: { coef: 6, plain: 12, root: 10, most: 100, dens: [2, 3, 4], den: 12, parts: [2, 5], places: 2, by: [2, 4, 5] },
  b: { coef: 9, plain: 20, root: 12, most: 160, dens: [2, 3, 4, 5, 6], den: 30, parts: [2, 5, 10], places: 3, by: [2, 4, 5, 8] },
  c: { coef: 12, plain: 40, root: 15, most: 300, dens: [2, 3, 4, 5, 6, 8], den: 60, parts: [4, 5, 10, 20], places: 4, by: [2, 4, 5, 8, 10] },
};

/** A fraction, or a decimal, up to about hi. */
function partOf(rng, type, { parts, dens }, hi) {
  const dec = type === 'decimals';
  const q = pick(rng, dec ? parts : dens);
  for (;;) {
    const p = ri(rng, 1, Math.min(hi, dec ? 8 : 3) * q);
    if (p % q) return rat(p, q, dec);
  }
}

/** { left, right, root } solved by plus, which is add, subtract or none, and then by times, which is multiply, divide or none. */
function build(rng, { times, plus }, type, { level, negatives, answers }) {
  const size = SIZES[level];
  const dec = type === 'decimals';
  const chance = (p) => rng() < p;
  const whole = (lo, hi) => rat(ri(rng, lo, hi), 1, dec);
  const part = (hi) => partOf(rng, type, size, hi);
  const number = (lo, hi, p) => (type !== 'integers' && chance(p) ? part(hi) : whole(lo, hi));
  const signed = (v, p) => (negatives === 'on' && chance(p) ? neg(v) : v);

  let root = signed(answers === 'any' && chance(0.7) ? part(size.root) : whole(1, size.root), 0.45);
  let coef = rat(1, 1, dec);
  if (times === 'divide') {
    // Without a number added, only a fraction times x has a fraction in it and an integer for an answer. Dividing by it undoes it.
    const needed = type === 'fractions' && !plus && answers === 'integers';
    do coef = needed ? part(size.coef) : dec ? number(2, size.coef, 0.55) : whole(2, size.coef); while (needed && coef.p === 1);
    if (needed) root = mul(root, rat(coef.q));
    coef = signed(coef, level === 'a' ? 0 : 0.35);
  }
  if (times === 'multiply') {
    // x/4, or a fraction times x, which its reciprocal undoes. Never a decimal, so it is written x/4 and not 0.25x.
    coef = type === 'fractions' && chance(0.55) ? signed(part(size.coef), level === 'a' ? 0 : 0.35) : rat(1, dec ? pick(rng, size.by) : ri(rng, 2, size.coef));
    // The answer is a multiple of the denominator, unless there are decimals for x/4 to be.
    if (root.q === 1 && !dec) root = mul(root, rat(coef.q));
  }
  const x = makeTerm('x', coef);
  const left = [x];
  let total = mul(coef, root);
  if (plus) {
    const size1 = number(1, size.plain, 0.6);
    const n = makeTerm('n', plus === 'add' ? neg(size1) : size1);
    total = add(total, n.v);
    left.push(n);
    if (level !== 'a' && chance(0.35)) left.reverse();
  }
  return { left, right: [makeTerm('n', total)], solveFor: 'x', root };
}

/** Whether the equation has the type of number that was picked, and every number along the way is friendly. */
function friendly(eq, type, { level, negatives, answers }) {
  const size = SIZES[level];
  const all = [...eq.left, ...eq.right];
  if (all.some((t) => !t.v.p)) return false;
  const broken = all.some((t) => t.v.q !== 1 && (type !== 'decimals' || t.v.d));
  if (type === 'integers' ? all.some((t) => t.k === 'n' && t.v.q !== 1) : !broken) return false;
  const solved = solve(eq);
  if (solved.answer !== eq.root.p / eq.root.q || (answers === 'integers' && !Number.isInteger(solved.answer))) return false;
  // Without negatives there can be subtraction, but nothing is a negative number: not x - 5 = -2.
  if (negatives === 'off' && [eq.left[0], ...eq.right, { v: eq.root }].some((t) => t.v.p < 0)) return false;
  for (const step of solved.steps) {
    for (const text of [step.left.text, step.right.text, step.op?.text ?? '']) {
      for (const n of text.match(/[\d.]+/g) ?? []) {
        if (Number(n) > (type === 'fractions' ? size.most / 2 : size.most)) return false;
        if ((n.split('.')[1] ?? '').length > size.places) return false;
      }
      for (const [, q] of text.matchAll(/\/\(?(\d+)/g)) if (Number(q) > size.den) return false;
    }
  }
  return true;
}

// ---- Literal equations ----

const OTHERS = ['a', 'b', 'c', 'd', 'h', 'p', 'r'];

/** x/4 + b = c, or from Level B on, x/a + b = c. */
function literalOver(rng, plus, type, { level }) {
  const size = SIZES[level];
  const v = pick(rng, ['x', 'x', 'y', 'z', 't', 'w', 'k', 'm']);
  const at = ri(rng, 0, OTHERS.length - 3);
  const [a, b, c] = OTHERS.slice(at, at + 3);
  const left = [level !== 'a' && rng() < 0.6 ? makeTerm(`${v}/${a}`, rat(1)) : makeTerm(v, rat(1, ri(rng, 2, size.coef)))];
  if (plus) left.push(makeTerm(b, rat(plus === 'subtract' ? 1 : -1)));
  return { left, right: [makeTerm(c, type === 'integers' ? rat(1) : partOf(rng, type, size, 3))], solveFor: v };
}

/** How a one-step or two-step equation is solved, as { plus, times }. times is 'both' when a letter and a fraction are on the variable. */
export function solvedBy({ left, right, solveFor: v }) {
  const isX = (t) => lettersIn([t]).includes(v);
  const side = left.some(isX) ? left : right;
  const x = side.find(isX);
  const n = side.find((t) => !isX(t));
  const [top, den = ''] = x.k.split('/');
  const over = Boolean(den) || (x.v.q > 1 && !x.v.d);
  const by = top !== v || Math.abs(x.v.p) !== x.v.q;
  return { plus: !n ? '' : n.v.p < 0 ? 'add' : 'subtract', times: over ? (top === v ? 'multiply' : 'both') : by ? 'divide' : '' };
}

function makeSteps(rng, settings, avoid) {
  const { kinds, solveBy, level } = settings;
  const literal = settings.variables === 'literal';
  const type = pick(rng, settings.numbers);
  const method = pick(rng, solveBy[kinds[0] === 'one-step' ? 'one' : 'two']);
  const is = (ids) => method.split('-').find((id) => ids.includes(id)) ?? '';
  const want = { plus: is(['add', 'subtract']), times: is(['multiply', 'divide']) };
  for (let tries = 0; tries < 5000; tries++) {
    if (literal && want.times !== 'multiply') {
      const eq = v4.makeEquation(settings, rng, avoid);
      const has = solvedBy(eq);
      if (has.times === want.times && has.plus === want.plus) return { ...eq, method };
      continue;
    }
    const eq = literal ? literalOver(rng, want.plus, type, settings) : build(rng, want, type, settings);
    if (!literal && !friendly(eq, type, settings)) continue;
    if (level !== 'a' && rng() < 0.3) [eq.left, eq.right] = [eq.right, eq.left];
    const text = equationText(eq);
    if (text === avoid) continue;
    const letters = [...new Set([...lettersIn(eq.left), ...lettersIn(eq.right)])];
    return { left: eq.left, right: eq.right, solveFor: eq.solveFor, letters, kinds, numbers: type, literal, level, text, method, ...solve(eq) };
  }
  throw new Error('Could not make an equation');
}

/** Makes an equation from the settings, never the same text as `avoid`. It has the shape of v4's makeEquation, and method is how a one-step or two-step one is solved, as in OPERATIONS. */
export function makeEquation(choices = {}, rng = Math.random, avoid = '') {
  const settings = readChoices(choices);
  return settings.kinds[0].endsWith('-step') ? makeSteps(rng, settings, avoid) : v4.makeEquation(settings, rng, avoid);
}
