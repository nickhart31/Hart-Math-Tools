// Fact Fluency: the operations, the practice modes, and the problems. No DOM, unit tested.

export const OPS = {
  add: { symbol: '+', name: 'Addition' },
  sub: { symbol: '−', name: 'Subtraction' },
  mul: { symbol: '×', name: 'Multiplication' },
  div: { symbol: '÷', name: 'Division' },
};
export const OP_IDS = Object.keys(OPS);

// The practice modes, in the order a class works through them.
export const MODES = [
  { id: 'add', ops: ['add'], name: 'Addition', group: 'One operation' },
  { id: 'sub', ops: ['sub'], name: 'Subtraction', group: 'One operation' },
  { id: 'mul', ops: ['mul'], name: 'Multiplication', group: 'One operation' },
  { id: 'div', ops: ['div'], name: 'Division', group: 'One operation' },
  { id: 'add-sub', ops: ['add', 'sub'], name: 'Addition and subtraction', group: 'Two operations' },
  { id: 'mul-div', ops: ['mul', 'div'], name: 'Multiplication and division', group: 'Two operations' },
  { id: 'all', ops: [...OP_IDS], name: 'All four operations', group: 'All four' },
];
export const modeById = (id) => MODES.find((m) => m.id === id) ?? MODES[0];

// Addition and subtraction use numbers whose absolute value is under 50.
export const ADD_SUB_MAX = 49;

const randomInt = (min, max, rng) => min + Math.floor(rng() * (max - min + 1));
const maybeNegative = (n, negatives, rng) => (negatives && rng() < 0.5 ? -n : n);

/** a op b. Division is only asked when it comes out whole. */
export function solve(op, a, b) {
  if (op === 'add') return a + b;
  if (op === 'sub') return a - b;
  if (op === 'mul') return a * b;
  return a / b;
}

/**
 * The two numbers of a fact, before any number is hidden.
 * settings: { negatives, factorMax }.
 * - + and −: both numbers 1 to 49 in size. With positives only, a subtraction never goes below 0.
 * - × and ÷: factors 1 to factorMax. A division is a product split back up, so it is always whole.
 * With negatives, each number is negative half the time, on its own, so either, both or neither
 * can be negative.
 */
export function factNumbers(op, { negatives = false, factorMax = 12 } = {}, rng = Math.random) {
  if (op === 'add' || op === 'sub') {
    let a = randomInt(1, ADD_SUB_MAX, rng);
    let b = randomInt(1, ADD_SUB_MAX, rng);
    if (op === 'sub' && !negatives && b > a) [a, b] = [b, a];
    return [maybeNegative(a, negatives, rng), maybeNegative(b, negatives, rng)];
  }
  const x = maybeNegative(randomInt(1, factorMax, rng), negatives, rng);
  const y = maybeNegative(randomInt(1, factorMax, rng), negatives, rng);
  return op === 'mul' ? [x, y] : [x * y, y];
}

/** Which number is hidden: 'off' never hides a or b, 'some' about half the time, 'all' always. */
export function pickMissing(missing, rng = Math.random) {
  if (missing === 'off' || (missing === 'some' && rng() < 0.5)) return 'result';
  return rng() < 0.5 ? 'first' : 'second';
}

/**
 * One problem: { op, a, b, c, missing, answer } for a op b = c, where `missing` ('first',
 * 'second' or 'result') is the number the student finds and `answer` its value.
 * `previous` is skipped so the same fact never comes twice in a row.
 */
export function makeProblem(op, settings = {}, rng = Math.random, previous = null) {
  for (let tries = 0; ; tries += 1) {
    const [a, b] = factNumbers(op, settings, rng);
    const c = solve(op, a, b);
    const missing = pickMissing(settings.missing ?? 'off', rng);
    const answer = missing === 'first' ? a : missing === 'second' ? b : c;
    const same = previous && previous.op === op && previous.a === a && previous.b === b;
    if (!same || tries > 20) return { op, a, b, c, missing, answer };
  }
}

/** The next operation in a mode: any of its operations at random. */
export const pickOp = (ops, rng = Math.random) => ops[Math.floor(rng() * ops.length)];

/** A number with a true minus sign: −5. */
export const show = (n) => (n < 0 ? `−${-n}` : String(n));
/** A number inside a problem: negatives in parentheses, so 6 − (−4). */
export const term = (n) => (n < 0 ? `(${show(n)})` : show(n));

/** The three parts of the equation, with '☐' for the hidden one: ['☐', '×', '7', '56']. */
export function equationParts({ op, a, b, c, missing }) {
  return [
    missing === 'first' ? '☐' : term(a),
    OPS[op].symbol,
    missing === 'second' ? '☐' : term(b),
    missing === 'result' ? '☐' : show(c),
  ];
}

/** The whole fact written out: 7 × 8 = 56. */
export const factText = ({ op, a, b, c }) => `${term(a)} ${OPS[op].symbol} ${term(b)} = ${show(c)}`;

/**
 * A typed answer as a whole number, or null when it isn't one. Accepts −, – or - for a negative
 * and a leading + on a positive.
 */
export function parseAnswer(text) {
  const raw = String(text).trim().replace(/^[−–]/, '-').replace(/^\+/, '');
  return /^-?\d+$/.test(raw) ? Number(raw) : null;
}
