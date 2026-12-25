// Makes the equations for Equation Steps and Showing Work from the settings. No DOM, unit tested.
import { MINUS, rat, add, mul, neg, places, term, makeTerm, isZero, expand, lettersIn, factorOf, sideText } from '../../js/lib/terms.js';
import { G, solve, equationText } from './equations.js';

/** Every equation has all of the kinds that are picked (with both step counts, it has one or the other). */
export const KINDS = [
  { id: 'one-step', label: 'One-step' },
  { id: 'two-step', label: 'Two-step' },
  { id: 'distribute', label: 'Distributing' },
  { id: 'like-terms', label: 'Combine like terms' },
  { id: 'both-sides', label: 'Variables on both sides' },
];
/** Each equation uses one of the number types that are picked. */
export const NUMBERS = [
  { id: 'integers', label: 'Integers' },
  { id: 'fractions', label: 'Fractions' },
  { id: 'decimals', label: 'Decimals' },
];
export const NEGATIVES = [
  { id: 'on', label: 'On' },
  { id: 'off', label: 'Off' },
];
export const VARIABLES = [
  { id: 'one', label: 'One variable' },
  { id: 'literal', label: 'Literal equations' },
];
/** Each equation has one of the picked numbers of solutions. */
export const SOLUTIONS = [
  { id: 'one', label: 'One solution' },
  { id: 'none', label: 'No solution' },
  { id: 'all', label: 'Infinitely many' },
];
export const ANSWERS = [
  { id: 'integers', label: 'Always integers' },
  { id: 'any', label: 'Can be fractions or decimals' },
];
export const LEVELS = [
  {
    id: 'a', label: 'Level A',
    about: 'Small numbers and positive coefficients, with the variable first.',
    literal: 'Letters stand in for the plain numbers, such as 3x + b = c.',
  },
  {
    id: 'b', label: 'Level B',
    about: 'Bigger numbers, negative coefficients, terms in any order, and the variable on either side.',
    literal: 'Letters can multiply the variable too, such as ax + b = c.',
  },
  {
    id: 'c', label: 'Level C',
    about: 'The biggest numbers and longest equations, with coefficients inside parentheses and more terms to combine.',
    literal: 'Numbers and letters together in longer equations, such as 2a(x − b) = 3c.',
  },
];
const ONE_OF = { negatives: NEGATIVES, variables: VARIABLES, answers: ANSWERS, level: LEVELS };
const SOME_OF = { kinds: KINDS, numbers: NUMBERS, solutions: SOLUTIONS };
export const DEFAULTS = {
  kinds: ['two-step'], numbers: ['integers'], negatives: 'on', variables: 'one', solutions: ['one'], answers: 'integers', level: 'a',
};

const OLD_LEVELS = { easy: 'a', medium: 'b', hard: 'c' };
/** Reads saved settings, including ones saved before there were kinds to mix and Levels A to C. */
export function readChoices(saved) {
  const s = { ...(saved && typeof saved === 'object' ? saved : {}) };
  s.kinds ??= [s.type];
  s.level = OLD_LEVELS[s.level] ?? s.level;
  const out = {};
  for (const [name, list] of Object.entries(SOME_OF)) {
    const ids = list.map((i) => i.id).filter((id) => Array.isArray(s[name]) && s[name].includes(id));
    out[name] = ids.length ? ids : [...DEFAULTS[name]];
  }
  for (const [name, list] of Object.entries(ONE_OF)) out[name] = list.some((i) => i.id === s[name]) ? s[name] : DEFAULTS[name];
  return out;
}

/** Whether equations with no solution, or infinitely many, can come up: x has to be on both sides. */
export const canCancel = ({ kinds, variables }) => kinds.includes('both-sides') && variables !== 'literal';

// ---- Picking numbers ----

const ri = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
const chance = (rng, p) => rng() < p;

// coef and plain: how big coefficients and other numbers get. root: how big the answer gets.
// most: the biggest number (or numerator) allowed in any step. dens: denominators to use, and den,
// the biggest one allowed in any step. steps: what decimals are counted in, and places, the most
// decimal places allowed in any step.
const SIZES = {
  a: { coef: 6, plain: 12, root: 10, most: 100, dens: [2, 3, 4], den: 12, steps: [2, 5], places: 2 },
  b: { coef: 9, plain: 20, root: 12, most: 160, dens: [2, 3, 4, 5, 6], den: 30, steps: [2, 5, 10], places: 3 },
  c: { coef: 12, plain: 40, root: 15, most: 300, dens: [2, 3, 4, 5, 6, 8], den: 60, steps: [4, 5, 10, 20], places: 4 },
};

function pickers(rng, type, { level, negatives, answers }) {
  const size = SIZES[level];
  const dec = type === 'decimals';
  const minus = (v, p) => (chance(rng, p) ? neg(v) : v);
  const whole = (lo, hi) => rat(ri(rng, lo, hi), 1, dec);
  // A number that isn't whole.
  const part = (hi) => {
    const q = pick(rng, dec ? size.steps : size.dens);
    for (;;) {
      const p = ri(rng, 1, Math.min(hi, dec ? 8 : 3) * q);
      if (p % q) return rat(p, q, dec);
    }
  };
  const some = (p) => type !== 'integers' && chance(rng, p);
  return {
    coef: (lo = 2) => minus(some(0.55) ? part(size.coef) : whole(lo, size.coef), level === 'a' ? 0 : negatives === 'on' ? 0.35 : 0.2),
    plain: () => minus(some(0.55) ? part(size.plain) : whole(1, size.plain), 0.4),
    root: () => minus(answers === 'any' && chance(rng, 0.7) ? part(size.root) : whole(1, size.root), negatives === 'on' ? 0.45 : 0),
  };
}

// ---- Building an equation ----

/**
 * The parts of an equation with all the kinds in it:
 *   x(v)     v times the variable (with a letter as well, in a literal equation)
 *   plain()  a term without the variable
 *   group()  a group in parentheses, with the variable inside
 */
function build(rng, kinds, level, { coef, x, plain, group }) {
  const [one, two, dist, like, both] = KINDS.map((k) => kinds.includes(k.id));
  if (one && !dist && !like && !both && chance(rng, 0.5)) return { left: [x(null), plain()], right: [] }; // x + 5 = 12
  const left = [dist ? group() : x(coef())];
  const right = [];

  if (like) (both && level === 'c' && chance(rng, 0.35) ? right : left).push(x(coef(1)));
  if (both) right.push(level === 'c' && dist && chance(rng, 0.4) ? group() : x(coef(1)));
  // Two-step puts a number outside the parentheses, and one-step doesn't. Otherwise there may be one.
  const number = two || (!one && chance(rng, dist ? (level === 'a' ? 0 : 0.35) : 0.7));
  if (number) left.splice(like ? 1 : left.length, 0, plain());
  if (like && !one && level !== 'a' && chance(rng, level === 'c' ? 0.7 : 0.35)) left.push(plain(number));
  if (level !== 'a' && chance(rng, 0.35)) left.reverse();
  return { left, right };
}

const justSteps = (kinds) => kinds.length === 1 && kinds[0].endsWith('-step');

function makeNumbers(rng, kinds, type, settings, solution) {
  const { level } = settings;
  const p = pickers(rng, type, settings);
  const x = (v) => makeTerm('x', v ?? rat(1, 1, type === 'decimals'));
  const root = p.root();
  const plain = () => makeTerm('n', p.plain());
  const group = () => {
    const inside = level === 'c' && chance(rng, 0.5) ? ri(rng, 2, 4) : 1;
    return G(makeTerm('n', p.coef()), [x(rat(inside, 1, type === 'decimals')), plain()]);
  };
  const { left, right } = build(rng, kinds, level, { coef: p.coef, x, plain, group });
  // Integers can still be divided: x/3 + 4 = 9.
  if (justSteps(kinds) && type === 'integers' && (level !== 'a' || kinds[0] === 'one-step') && chance(rng, 0.35)) {
    const at = left.findIndex((t) => t.k === 'x');
    const q = ri(rng, 2, 6);
    left[at] = term('x', (level === 'c' ? ri(rng, 1, 5) : 1) * (level !== 'a' && chance(rng, 0.35) ? -1 : 1), q);
    root.p *= q;
  }
  const total = (side, k) => expand(side).filter((t) => t.k === k).reduce((sum, t) => add(sum, t.v), rat(0, 1, type === 'decimals'));
  const gap = (k) => add(total(left, k), neg(total(right, k)));
  if (solution !== 'one') {
    // The same x terms on both sides, so they cancel. Then the numbers match, or they don't.
    const at = right.findIndex((t) => t.k === 'x');
    if (at < 0) return null;
    right[at] = { k: 'x', v: add(right[at].v, gap('x')) };
    const rest = solution === 'all' ? gap('n') : add(gap('n'), p.plain());
    if (rest.p) right.push({ k: 'n', v: rest });
    if (solution === 'none' && !gap('n').p) return null;
    if (sideText(left) === sideText(right)) {
      if (right.length < 2) return null;
      right.reverse();
    }
    return { left, right, solveFor: 'x' };
  }
  // The number that makes the answer come out right.
  const rest = add(mul(gap('x'), root), gap('n'));
  if (rest.p || !right.length) right.push(makeTerm('n', rest));
  return { left, right, solveFor: 'x', root };
}

const TARGETS = ['x', 'x', 'y', 'z', 't', 'w', 'k', 'm'];
const OTHERS = ['a', 'b', 'c', 'd', 'h', 'p', 'r'];

function makeLiteral(rng, kinds, type, settings) {
  const { level } = settings;
  const p = pickers(rng, type, settings);
  const v = pick(rng, TARGETS);
  const at = ri(rng, 0, OTHERS.length - 4);
  const [a, b, c, d] = OTHERS.slice(at, at + 4);
  // From Level B on, a letter can multiply the variable: the same one in every term, so that the
  // terms can be combined without factoring.
  const by = level !== 'a' && chance(rng, level === 'b' ? 0.7 : 0.6) ? a : 'n';
  const withBy = by === 'n' ? v : [by, v].sort().join('');
  const sign = (n) => rat(n.p < 0 ? -1 : 1, 1, n.d);
  const lone = (n) => (by !== 'n' && level === 'b' && chance(rng, 0.6) ? sign(n) : n);
  const letter = (l) => {
    const n = p.plain();
    return makeTerm(l, chance(rng, level === 'c' ? 0.5 : type === 'integers' ? 0 : 0.4) ? n : sign(n));
  };
  const group = () => {
    const inside = level === 'c' && chance(rng, 0.4) ? ri(rng, 2, 4) : 1;
    return G(makeTerm(by, lone(p.coef())), [makeTerm(v, rat(inside, 1, type === 'decimals')), letter(b)]);
  };
  const { left, right } = build(rng, kinds, level, {
    coef: p.coef,
    x: (n) => (n ? makeTerm(withBy, lone(n)) : makeTerm(v, rat(1, 1, type === 'decimals'))),
    plain: () => letter(kinds.includes('distribute') ? c : b),
    group,
  });
  right.push(chance(rng, 0.25) ? makeTerm('n', p.plain()) : letter(d));
  return { left, right, solveFor: v };
}

// Formulas students meet elsewhere. solve: the letters to ask for.
const L = (k, p = 1, q = 1) => term(k, p, q);
const FORMULAS = [
  { kind: 'one-step', type: 'integers', levels: 'bc', left: [L('d')], right: [L('rt')], solve: ['r', 't'] },
  { kind: 'one-step', type: 'integers', levels: 'bc', left: [L('A')], right: [L('bh')], solve: ['b', 'h'] },
  { kind: 'two-step', type: 'integers', levels: 'abc', left: [L('P')], right: [L('L', 2), L('W', 2)], solve: ['L', 'W'] },
  { kind: 'two-step', type: 'integers', levels: 'bc', left: [L('y')], right: [L('mx'), L('b')], solve: ['x', 'm'] },
  { kind: 'two-step', type: 'integers', levels: 'bc', left: [L('Ax'), L('By')], right: [L('C')], solve: ['x', 'y'] },
  { kind: 'two-step', type: 'integers', levels: 'bc', left: [L('v')], right: [L('u'), L('at')], solve: ['t', 'a'] },
  { kind: 'two-step', type: 'integers', levels: 'bc', left: [L('A')], right: [L('bh', 1, 2)], solve: ['b', 'h'] },
  { kind: 'two-step', type: 'fractions', levels: 'abc', left: [L('F')], right: [L('C', 9, 5), L('n', 32)], solve: ['C'] },
  { kind: 'distribute', type: 'integers', levels: 'abc', left: [L('P')], right: [G(2, [L('L'), L('W')])], solve: ['L', 'W'] },
  { kind: 'distribute', type: 'integers', levels: 'bc', left: [L('y')], right: [G(L('m'), [L('x'), L('h', -1)]), L('k')], solve: ['x'] },
  { kind: 'distribute', type: 'fractions', levels: 'abc', left: [L('C')], right: [G(L('n', 5, 9), [L('F'), L('n', -32)])], solve: ['F'] },
];

// ---- Checking what was made ----

const flat = (items) => items.flatMap((t) => (t.k === 'g' ? [factorOf(t), ...flat(t.items)] : [t]));

function acceptable(eq, kinds, type, { level, negatives, answers }, solution) {
  const size = SIZES[level];
  const literal = !eq.root && solution === 'one';
  const all = flat([...eq.left, ...eq.right]);
  if (all.some(isZero)) return null;
  if (literal && new Set([...lettersIn(eq.left), ...lettersIn(eq.right)]).size < 2) return null;
  // No 1(x + 3), and −(x + 3) only at Level C.
  if ([...eq.left, ...eq.right].some((t) => t.k === 'g' && t.m === 'n' && t.v.q === 1 && Math.abs(t.v.p) === 1 && (t.v.p > 0 || level !== 'c'))) return null;
  // The number type has to be there from the start, and integers only have x terms such as x/3.
  const parts = all.filter((t) => t.v.q !== 1);
  if (type === 'integers' ? parts.some((t) => t.k === 'n') || (parts.length && !justSteps(kinds)) : !parts.length) return null;
  let solved;
  try { solved = solve(eq); } catch { return null; }
  if (solved.solution !== solution) return null;
  if (eq.root && solved.answer !== eq.root.p / eq.root.q) return null;
  if (!literal && solution === 'one' && answers === 'integers' && !Number.isInteger(solved.answer)) return null;
  if (solution === 'one' && solved.answerTerms.every(isZero)) return null;

  // Every kind that was picked is needed along the way.
  const moves = solved.steps.map((s) => s.move?.id);
  const has = (...ids) => ids.some((id) => moves.includes(id));
  const count = moves.filter((id) => ['add', 'mul', 'div'].includes(id)).length;
  if (kinds.includes('like-terms') && !has('combine')) return null;
  if (kinds.includes('both-sides') && !has('add-x')) return null;
  if (solution === 'one' && kinds.length === 1) {
    if (kinds[0] === 'one-step' && count !== 1) return null;
    if (kinds[0] === 'two-step' && count < 2) return null;
  }
  if (level === 'a' && has('flip')) return null;

  // Answers with letters in them stay short.
  if (literal && solved.answerTerms.some((t) => t.v.q > 12 && !(type === 'decimals' && places(t.v) >= 0 && places(t.v) <= 2))) return null;
  const most = literal ? 60 : type === 'fractions' ? size.most / 2 : size.most;
  for (const s of solved.steps) {
    for (const text of [s.left.text, s.right.text, s.op?.text ?? '']) {
      // Without negatives there can be subtraction, but no line ever has a negative number.
      if (negatives === 'off' && (text.includes(`(${MINUS}`) || (text === s.op?.text ? s.move.id === 'div' && s.move.take : text.startsWith(MINUS)))) return null;
      // Every number written along the way stays friendly.
      for (const n of text.match(/[\d.]+/g) ?? []) {
        if (Number(n) > most) return null;
        if (type === 'decimals' && (n.split('.')[1] ?? '').length > size.places) return null;
      }
      for (const [, q] of text.matchAll(/\/\(?(\d+)/g)) if (type === 'decimals' || Number(q) > size.den) return null;
    }
  }
  return solved;
}

/**
 * Makes an equation from the settings (see DEFAULTS), never the same text as `avoid`. Returns
 * { left, right, solveFor, letters, kinds, numbers, literal, level, text } and everything solve()
 * gives back.
 */
export function makeEquation(choices = {}, rng = Math.random, avoid = '') {
  const settings = readChoices(choices);
  const { level } = settings;
  const literal = settings.variables === 'literal';
  const type = pick(rng, settings.numbers);
  const solution = canCancel(settings) ? pick(rng, settings.solutions) : 'one';
  // One-step and two-step can't both be true of an equation, so it gets one of them.
  let { kinds } = settings;
  if (kinds.includes('one-step') && kinds.includes('two-step')) {
    const drop = pick(rng, ['one-step', 'two-step']);
    kinds = kinds.filter((k) => k !== drop);
  }
  // When x cancels there are no steps left to count.
  if (solution !== 'one') kinds = kinds.filter((k) => k !== 'one-step');
  const details = (eq, solved) => {
    const letters = [...new Set([...lettersIn(eq.left), ...lettersIn(eq.right)])];
    return { left: eq.left, right: eq.right, solveFor: eq.solveFor, letters, kinds, numbers: type, literal, level, text: equationText(eq), ...solved };
  };

  const formulas = FORMULAS.filter((f) => kinds.length === 1 && f.kind === kinds[0] && f.type === type
    && f.levels.includes(level) && `${sideText(f.left)} = ${sideText(f.right)}` !== avoid);
  if (literal && formulas.length && chance(rng, 0.3)) {
    const f = pick(rng, formulas);
    const eq = { left: f.left, right: f.right, solveFor: pick(rng, f.solve) };
    return details(eq, solve(eq));
  }
  for (let tries = 0; tries < 20000; tries++) {
    const made = literal ? makeLiteral(rng, kinds, type, settings) : makeNumbers(rng, kinds, type, settings, solution);
    if (!made) continue;
    if (level !== 'a' && !literal && chance(rng, 0.3)) [made.left, made.right] = [made.right, made.left];
    const solved = acceptable(made, kinds, type, settings, solution);
    if (solved && equationText(made) !== avoid) return details(made, solved);
  }
  throw new Error('Could not make an equation');
}
