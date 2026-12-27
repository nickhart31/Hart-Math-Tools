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
 * The operations to pick from, named for what the equation has in it: x + 5 = 12 is Add, though it is
 * solved by subtracting. A one-step equation uses one of `one`; a two-step one uses one of `times` and one of `plus`.
 */
export const OPERATIONS = {
  one: { step: 'one-step', legend: 'Operation', list: [
    { id: 'add', label: 'Add', eg: 'x + 5 = 12' },
    { id: 'subtract', label: 'Subtract', eg: `x ${MINUS} 5 = 12` },
    { id: 'multiply', label: 'Multiply', eg: '3x = 12' },
    { id: 'divide', label: 'Divide', eg: 'x/4 = 3' },
  ] },
  times: { step: 'two-step', legend: 'Multiply or divide', list: [
    { id: 'multiply', label: 'Multiply', eg: '3x' },
    { id: 'divide', label: 'Divide', eg: 'x/4' },
  ] },
  plus: { step: 'two-step', legend: 'Add or subtract', list: [
    { id: 'add', label: 'Add', eg: '+ 5' },
    { id: 'subtract', label: 'Subtract', eg: `${MINUS} 5` },
  ] },
};

const some = (saved, list) => list.map((i) => i.id).filter((id) => Array.isArray(saved) && saved.includes(id));

/**
 * Reads saved settings. Any mix of kinds used to be allowed: one with a longer kind in it keeps only the
 * longer kinds, and one-step with two-step is two-step. Operations that were never picked are all on.
 */
export function readChoices(saved) {
  const out = v4.readChoices(saved);
  const longer = some(out.kinds, LONGER);
  out.kinds = longer.length ? longer : [out.kinds.includes('two-step') ? 'two-step' : 'one-step'];
  for (const [name, { list }] of Object.entries(OPERATIONS)) {
    const ids = some(saved?.ops?.[name], list);
    out.ops = { ...out.ops, [name]: ids.length ? ids : list.map((i) => i.id) };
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

/** { left, right, root } with the operations in it: times is multiply, divide or none, and plus is add, subtract or none. */
function build(rng, { times, plus }, type, { level, negatives, answers, ops, kinds }) {
  const size = SIZES[level];
  const dec = type === 'decimals';
  const chance = (p) => rng() < p;
  const whole = (lo, hi) => rat(ri(rng, lo, hi), 1, dec);
  const part = (hi) => partOf(rng, type, size, hi);
  const number = (lo, hi, p) => (type !== 'integers' && chance(p) ? part(hi) : whole(lo, hi));
  const signed = (v, p) => (negatives === 'on' && chance(p) ? neg(v) : v);

  let root = signed(answers === 'any' && chance(0.7) ? part(size.root) : whole(1, size.root), 0.45);
  let coef = rat(1, 1, dec);
  if (times === 'multiply') {
    do coef = number(2, size.coef, 0.55); while (!dec && coef.p === 1); // x/3 is dividing
    coef = signed(coef, level === 'a' ? 0 : 0.35);
  }
  if (times === 'divide') {
    const q = dec ? pick(rng, size.by) : ri(rng, 2, size.coef);
    coef = rat(1, q); // never a decimal, so it is written x/4 and not 0.25x
    // The answer is a multiple of q, unless there are decimals for x/4 to be.
    if (root.q === 1 && !dec) root = mul(root, rat(q));
  }
  const x = makeTerm('x', coef);
  const left = [x];
  let total = mul(coef, root);
  if (plus) {
    const size1 = number(1, size.plain, 0.6);
    const n = makeTerm('n', plus === 'subtract' ? neg(size1) : size1);
    total = add(total, n.v);
    left.push(n);
    // 5 + 2x is adding, but 5 - 2x and -5 + 2x could be called either, so they need both to be picked.
    const either = ops[kinds[0] === 'one-step' ? 'one' : 'plus'];
    const clear = (n.v.p < 0) === (coef.p < 0);
    if (level !== 'a' && chance(0.35) && (clear || ['add', 'subtract'].every((id) => either.includes(id)))) left.reverse();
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
function literalDivide(rng, plus, type, { level }) {
  const size = SIZES[level];
  const v = pick(rng, ['x', 'x', 'y', 'z', 't', 'w', 'k', 'm']);
  const at = ri(rng, 0, OTHERS.length - 3);
  const [a, b, c] = OTHERS.slice(at, at + 3);
  const left = [level !== 'a' && rng() < 0.6 ? makeTerm(`${v}/${a}`, rat(1)) : makeTerm(v, rat(1, ri(rng, 2, size.coef)))];
  if (plus) left.push(makeTerm(b, rat(plus === 'add' ? 1 : -1)));
  return { left, right: [makeTerm(c, type === 'integers' ? rat(1) : partOf(rng, type, size, 3))], solveFor: v };
}

/** The operations in a one-step or two-step equation, as { times, plus }. Each can be 'either' when it could be called both. */
export function operationsIn({ left, right, solveFor: v }) {
  const isX = (t) => lettersIn([t]).includes(v);
  const side = left.some(isX) ? left : right;
  const x = side.find(isX);
  const n = side.find((t) => !isX(t));
  const [top, den = ''] = x.k.split('/');
  const over = Boolean(den) || (x.v.q > 1 && !x.v.d);
  const by = top !== v || (over ? Math.abs(x.v.p) !== 1 : Math.abs(x.v.p) !== x.v.q);
  const minus = n && n.v.p < 0;
  return {
    times: over && by ? 'either' : over ? 'divide' : by ? 'multiply' : '',
    plus: !n ? '' : n === side[0] && minus !== (x.v.p < 0) ? 'either' : minus ? 'subtract' : 'add',
  };
}

function makeSteps(rng, settings, avoid) {
  const { kinds, ops, level } = settings;
  const literal = settings.variables === 'literal';
  const type = pick(rng, settings.numbers);
  const one = kinds[0] === 'one-step' ? pick(rng, ops.one) : '';
  const want = one
    ? { times: ['multiply', 'divide'].includes(one) ? one : '', plus: ['add', 'subtract'].includes(one) ? one : '' }
    : { times: pick(rng, ops.times), plus: pick(rng, ops.plus) };
  for (let tries = 0; tries < 5000; tries++) {
    if (literal && want.times !== 'divide') {
      const eq = v4.makeEquation(settings, rng, avoid);
      const has = operationsIn(eq);
      if (has.times === want.times && has.plus === want.plus) return eq;
      continue;
    }
    const eq = literal ? literalDivide(rng, want.plus, type, settings) : build(rng, want, type, settings);
    if (!literal && !friendly(eq, type, settings)) continue;
    if (level !== 'a' && rng() < 0.3) [eq.left, eq.right] = [eq.right, eq.left];
    const text = equationText(eq);
    if (text === avoid) continue;
    const letters = [...new Set([...lettersIn(eq.left), ...lettersIn(eq.right)])];
    return { left: eq.left, right: eq.right, solveFor: eq.solveFor, letters, kinds, numbers: type, literal, level, text, ...solve(eq) };
  }
  throw new Error('Could not make an equation');
}

/** Makes an equation from the settings, never the same text as `avoid`. It has the shape of v4's makeEquation. */
export function makeEquation(choices = {}, rng = Math.random, avoid = '') {
  const settings = readChoices(choices);
  return settings.kinds[0].endsWith('-step') ? makeSteps(rng, settings, avoid) : v4.makeEquation(settings, rng, avoid);
}
