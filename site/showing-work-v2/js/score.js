// The two scores of Showing Work v2: algebra (picking the steps and setting them up) and numbers (the arithmetic along
// the way). No DOM, unit tested. record.js finds what there is to score, page.js shows it on the board, and report.js in the report.
import { add, div, mul, neg, rat, same } from '../../js/lib/terms.js';
import { solveSteps, solvedState } from '../../equation-steps-v4/js/steps.js';

/** What a move is worth when it is right the first time. early: works, but out of order. detour: no closer to solved. */
export const WORTH = { good: 1, early: 0.5, detour: 0.5 };
/** Points for one step or one calculation. Later tries and hints earn 0, and are kept in the record. */
export const pointsFor = (misses, hints, rate = 'good') => (misses || hints ? 0 : WORTH[rate]);

// ---- Algebra: is a move that keeps the sides equal a good next move? ----

const parts = (t) => (t.k === 'g' ? [t.v, ...t.items.map((q) => q.v)] : [t.v]);
const broken = (st) => [...st.L, ...st.R].flatMap(parts).filter((v) => v.q > 1).length; // fractions and decimals
/** How many steps are left. Dividing by −1 is free, so either side is a fine place for the variable. */
function stepsLeft(start, v, path) {
  if (solvedState(start, v)) return 0;
  let st = start;
  let count = 0;
  for (const step of solveSteps({ left: st.L, right: st.R, solveFor: v }, path)) {
    if (step.check || step.id === 'flip') continue;
    const alone = step.id === 'div' && [st.L, st.R].some((ts) => ts.length === 1 && ts[0].k === v && ts[0].v.p === -1 && ts[0].v.q === 1);
    if (!alone) count++;
    st = step.after;
  }
  return count;
}
const fewest = (st, v) => Math.min(stepsLeft(st, v, 'keep'), stepsLeft(st, v, 'clear'));
/** 'good', 'early' or 'detour' for a move that turned one line { L, R } into the next. */
export function rateMove(before, after, v = 'x') {
  try {
    if (solvedState(after, v)) return 'good';
    if (broken(before) && !broken(after)) return 'good'; // cleared the fractions
    if (fewest(after, v) >= fewest(before, v)) return 'detour';
    return !broken(before) && broken(after) ? 'early' : 'good';
  } catch { return 'good'; } // a line the solver can't finish isn't held against the student
}

// ---- Numbers: what kind of calculation is it, and what went wrong? ----

export const OPERATIONS = [
  { id: 'add', label: 'Add' }, { id: 'subtract', label: 'Subtract' }, { id: 'multiply', label: 'Multiply' }, { id: 'divide', label: 'Divide' },
];
/** The skills of each operation, by the type of number in the calculation. */
export const SKILLS = {
  add: {
    integers: { same: 'Same signs', different: 'Different signs' },
    fractions: { same: 'Same denominators', different: 'Different denominators' },
    decimals: { point: 'Lining up place value' },
  },
  subtract: {
    integers: { positive: 'Subtracting a positive', negative: 'Subtracting a negative' },
    fractions: { same: 'Same denominators', different: 'Different denominators' },
    decimals: { point: 'Lining up place value' },
  },
  multiply: {
    integers: { same: 'Same signs', different: 'Different signs' },
    fractions: { both: 'Fraction \u00d7 fraction', one: 'Integer \u00d7 fraction' },
    decimals: { point: 'Placing the decimal point' },
  },
  divide: {
    integers: { same: 'Same signs', different: 'Different signs' },
    fractions: { both: 'Fraction \u00f7 fraction', one: 'Fraction with an integer', quotient: 'Quotient is a fraction' },
    decimals: { point: 'Placing the decimal point' },
  },
};
const OP = { '+': 'add', '-': 'subtract', '*': 'multiply', '/': 'divide' };
const isSum = (how) => how === '+' || how === '-';
const below = (v) => v.p < 0;
/** a and b are numbers, and how is + - * or /. */
export const answerOf = (a, how, b) => ({ '+': add, '-': (p, q) => add(p, neg(q)), '*': mul, '/': div })[how](a, b);
/** Where a calculation goes in the report: { op, type, skill, neg }. It is about its own numbers, whatever the equation has in it. */
export function sortCalc(a, how, b) {
  const all = [a, b, answerOf(a, how, b)];
  const op = OP[how];
  const out = (type, skill) => ({ op, type, skill, neg: all.some(below) });
  if (all.some((v) => v.d && v.q > 1)) return out('decimals', 'point');
  if (all.some((v) => v.q > 1)) {
    if (isSum(how)) return out('fractions', a.q === b.q ? 'same' : 'different');
    return out('fractions', a.q > 1 && b.q > 1 ? 'both' : a.q > 1 || b.q > 1 ? 'one' : 'quotient');
  }
  return out('integers', how === '-' ? (below(b) ? 'negative' : 'positive') : below(a) === below(b) ? 'same' : 'different');
}
const size = (v) => (below(v) ? neg(v) : v);
const isOne = (v) => same(size(v), rat(1));
/** Whether times 1, a number divided by itself, and anything with 0 are worth a point too. Set to false to leave them out. */
export const COUNT_EASY = true;
const isHard = (a, how, b) => (isSum(how) ? a.p !== 0 && b.p !== 0 : a.p !== 0 && !isOne(a) && !isOne(b) && !(how === '/' && same(size(a), size(b))));
/** Whether a calculation is worth a point. easy is for the tests. */
export const counts = (a, how, b, easy = COUNT_EASY) => easy || isHard(a, how, b);
/** The mistake that would make this wrong answer, or '' if it is right. */
export function mistakeIn(a, how, b, got) {
  const want = answerOf(a, how, b);
  if (same(got, want)) return '';
  if (same(got, neg(want))) return 'Right number, wrong sign';
  const { type } = sortCalc(a, how, b);
  const is = (v) => same(size(got), size(v));
  if (isSum(how)) {
    const by = how === '-' ? neg(b) : b;
    if (how === '-' && below(b) && same(got, add(a, b))) return 'Subtracted a negative as if it were positive';
    const [x, y] = [size(a), size(by)];
    if (below(a) !== below(by) && is(add(x, y))) return 'Added when the signs are different';
    if (below(a) === below(by) && is(add(x, neg(y)))) return 'Subtracted when the signs are the same';
    if (type === 'fractions' && is(rat(a.p + by.p, a.q + b.q))) return 'Added the numerators and the denominators';
  } else if (type === 'fractions' && how === '/' && is(mul(a, b))) return 'Multiplied by the divisor, not by its reciprocal';
  if (type === 'decimals' && want.p && got.p) {
    for (let k = 1; k <= 3; k++) if (is(mul(want, rat(10 ** k))) || is(mul(want, rat(1, 10 ** k)))) return 'Decimal point in the wrong place';
  }
  return 'Calculation mistake';
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const text = ({ minus, n, d }) => `${minus ? '\u2212' : ''}${n}/${d}`;
/** The mistake in simplifying one fraction to another: { minus, n, d } each. */
export function simplifyMistake(from, to) {
  if (from.n * to.d === to.n * from.d) return 'Lost or added a negative sign';
  if (from.n - to.n === from.d - to.d) return 'Subtracted the same number from the numerator and denominator';
  if (from.n === to.n || from.d === to.d) return 'Divided only the numerator or only the denominator';
  if (from.n % to.n === 0 && from.d % to.d === 0) return 'Divided the numerator and denominator by different numbers';
  return 'Calculation mistake';
}
/** How far a fraction was simplified: { factor, full, ask }. to is what it was simplified to, or the same one if it was left. */
export const simplified = (from, to) => ({ factor: to.d < from.d, full: gcd(to.n, to.d) === 1, ask: text(from) });

// ---- Adding it up ----

const total = (items) => ({ points: items.reduce((n, q) => n + q.points, 0), of: items.length });
export const percent = ({ points, of }) => (of ? Math.round((100 * points) / of) : null);
/** 2.5 is written 2\u00bd. */
export const pointsText = (n) => (n % 1 ? `${Math.floor(n) || ''}\u00bd` : String(n));
/** The scores for the items of a problem, or of many: { algebra, number, all }, with { points, of } in each. */
export const scoreOf = (items) => ({ algebra: total(items.filter((q) => q.side === 'algebra')), number: total(items.filter((q) => q.side === 'number')), all: total(items) });
