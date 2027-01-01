// Show Work Calculus: the rules. The student picks a move, does it one part at a time, and every part is checked. No DOM, unit tested.
//
// What is on the board is an expression, and each move turns it into the next one:
//   { d: false, form: 'sum', terms }           f(x), as terms. A term is { k, fs } from Calculus Steps' functions.js, and neg
//                                              says its power of x is written with a negative exponent, 4x⁻² and not 4/x²
//   { d: false, form: 'prod' | 'quot', f, g }  f times g, or f over g
//   { d: true, form: 'raw', terms }            each term's derivative before its numbers are multiplied: { k, of, by }, k times
//                                              the derivative of `of`, which is the term `by`. by is null for a number alone
//   { d: true, form: 'pairs', pairs, bottom }  f′g + fg′, or f′g − fg′ over g². bottom is g, or null
//   { d: true, form: 'minus', a, b, bottom }   a − (b), multiplied out
//   { d: true, form: 'sum', terms, bottom }    the derivative as terms
//
// A move has stages: 'rules' (which rule each term uses), 'boxes' (things to type), 'build' (putting f, f′, g and g′ in the
// rule) and 'like' (tapping like terms). Only data is kept in the work, so it can be copied for Undo.
import { combineTerms, deriveOne, deriveTerms, multiplyOut, negate, times, valueAt, writeTerm } from '../../calculus-steps/js/functions.js';
import { isSame, numberIn, readNumber, readTerms, timesAs } from './read.js';

const MINUS = '−';
const num = (n) => (n < 0 ? MINUS + Math.abs(n) : String(n));
export const onlyX = (fc) => fc?.f === 'x';
/** The power of x in a term that is a number times a power of x: 0 for a number alone, or null for anything else. */
export const powerOf = (t) => (!t.fs.length ? 0 : t.fs.length === 1 && onlyX(t.fs[0]) ? t.fs[0].p : null);
export const isUnder = (t) => t.fs.length === 1 && onlyX(t.fs[0]) && t.fs[0].p < 0;
const kindOf = (t) => JSON.stringify(combineTerms([{ ...t, k: 1 }])[0]?.fs ?? []);

// ---- Plain writing, for what Delta says ----

const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const sup = (n) => String(n).replace(/[-\d]/g, (ch) => SUP[ch]);
/** A term as plain text, such as −4x⁻². */
export function termText(t) {
  if (t.neg) return `${t.k < 0 ? MINUS : ''}${Math.abs(t.k) === 1 ? '' : Math.abs(t.k)}x${sup(t.fs[0].p)}`;
  const w = writeTerm(t);
  return (w.neg ? MINUS : '') + w.text;
}
export const sumText = (terms) => terms.map((t, i) => (i ? (t.k < 0 ? ` ${MINUS} ` : ' + ') + termText({ ...t, k: Math.abs(t.k) }) : termText(t))).join('') || '0';
const signedNum = (n) => `(${n < 0 ? MINUS : '+'}${Math.abs(n)})`;
export function exprText(e) {
  const over = (top) => (e.bottom ? `(${top})/(${sumText(e.bottom)})²` : top);
  switch (e.form) {
    case 'prod': return `(${sumText(e.f)})(${sumText(e.g)})`;
    case 'quot': return `(${sumText(e.f)})/(${sumText(e.g)})`;
    case 'raw': return e.terms.map((t) => `${num(t.k)}(${t.by ? termText(t.by) : 0})`).join(' + ');
    case 'pairs': return over(e.pairs.map((p) => p.map((q) => `(${sumText(q)})`).join('')).join(e.bottom ? ` ${MINUS} ` : ' + '));
    case 'minus': return over(`${sumText(e.a)} ${MINUS} (${sumText(e.b)})`);
    default: return over(sumText(e.terms));
  }
}

// ---- The moves ----

/** The moves, in the order they are offered: first the ones for a function, and then the ones for its derivative. */
export const MOVES = [
  { id: 'terms', label: 'Differentiate each term', badge: '′', d: false },
  { id: 'product', label: 'Product rule', badge: 'fg', d: false },
  { id: 'quotient', label: 'Quotient rule', badge: 'f/g', d: false },
  { id: 'rewrite', label: 'Rewrite with negative exponents', badge: 'x⁻ⁿ', d: false },
  { id: 'expand', label: 'Multiply out the parentheses', badge: '( )', d: null },
  { id: 'numbers', label: 'Multiply the numbers', badge: '·', d: true },
  { id: 'minus', label: 'Distribute the minus sign', badge: `${MINUS}( )`, d: true },
  { id: 'combine', label: 'Combine like terms', badge: '+', d: null },
  { id: 'positive', label: 'Write with positive exponents', badge: '1/xⁿ', d: true },
];
/** The rules a term can use. kinds are the functions in functions.js that it is for. */
export const RULES = [
  { id: 'power', label: 'Power rule', badge: 'xⁿ', kinds: ['x'] },
  { id: 'constant', label: 'Constant rule', badge: 'c', kinds: [] },
  { id: 'exponential', label: 'Exponential rule', badge: 'bˣ', kinds: ['e', 'exp'] },
  { id: 'log', label: 'Logarithm rule', badge: 'ln', kinds: ['ln', 'log'] },
  { id: 'trig', label: 'Trig rule', badge: 'sin', kinds: ['sin', 'cos', 'tan', 'csc', 'sec', 'cot'] },
];
export const ruleOf = (t) => (t.fs.length ? RULES.find((r) => r.kinds.includes(t.fs[0].f)) : RULES[1]);
/** The rules to choose from in a problem: the two for polynomials, and the ones its settings can bring up. */
export const rulesFor = (problem) => RULES.filter((r) => ['power', 'constant'].includes(r.id) || r.kinds.some((k) => problem.functions.includes(k)));

/** Like terms as lists of places, for each kind of term there is more than one of. */
export function likeGroups(terms) {
  const by = new Map();
  terms.forEach((t, i) => by.set(kindOf(t), [...(by.get(kindOf(t)) ?? []), i]));
  return [...by.values()].filter((g) => g.length > 1);
}
const needsNumbers = (t, i) => Math.abs(t.k) !== 1 || t.k < 0 || (t.by.k < 0 && i > 0) || powerAfter(t) === 0 || powerAfter(t) === 1;
const powerAfter = (t) => (onlyX(t.of) ? t.of.p - 1 : null);

/** The move that gets closest to the answer, or '' when it is done. */
export function nextMove(e) {
  if (!e.d) {
    if (e.form === 'prod') return 'product';
    if (e.form === 'quot') return 'quotient';
    return e.terms.some((t) => isUnder(t) && !t.neg) ? 'rewrite' : likeGroups(e.terms).length ? 'combine' : 'terms';
  }
  if (e.form === 'raw') return 'numbers';
  if (e.form === 'pairs') return 'expand';
  if (e.form === 'minus') return 'minus';
  return likeGroups(e.terms).length ? 'combine' : e.terms.some((t) => t.neg) ? 'positive' : '';
}

/** '' if a move can be done, or why not. */
export function whyNot(e, move) {
  const two = e.form === 'prod' ? 'This is two pieces multiplied together' : e.form === 'quot' ? 'This is one piece divided by another' : '';
  switch (move) {
    case 'terms':
      if (two) return `${two}, and the derivative of that isn’t just the two derivatives ${e.form === 'prod' ? 'multiplied' : 'divided'}. It has a rule of its own.`;
      return e.terms.some((t) => isUnder(t) && !t.neg) ? 'There is an x on the bottom of a fraction. The power rule needs a power of x, so how can you write it as one first?' : '';
    case 'product': return e.form === 'prod' ? '' : e.form === 'quot' ? `${two}. Which rule is for a fraction like this?` : 'These terms are added or subtracted. Nothing with an x in it is multiplied by something else with an x. A number in front of a term just stays there.';
    case 'quotient': return e.form === 'quot' ? '' : two ? `${two}. Nothing is divided here.` : 'This isn’t one function over another. It’s terms that are added or subtracted.';
    case 'rewrite': return e.form === 'sum' && e.terms.some((t) => isUnder(t) && !t.neg) ? '' : e.form === 'quot' ? 'The bottom has more than one term, so it can’t be written as a single power of x.' : 'No x is on the bottom of a fraction here, so there is nothing to rewrite.';
    case 'expand':
      if (e.form === 'pairs') return '';
      if (e.form !== 'prod') return 'There are no two sets of parentheses next to each other to multiply.';
      return [...e.f, ...e.g].every((t) => powerOf(t) !== null) ? '' : 'You could multiply, but two functions would still be multiplied together. Which rule is for a product?';
    case 'numbers': return e.form === 'raw' ? '' : e.form === 'pairs' ? 'Each part is two sets of parentheses. What do you do with those?' : 'Every term already has just one number in front.';
    case 'minus': return e.form === 'minus' ? '' : e.form === 'pairs' ? 'Multiply out what is inside first. Then you can see every term the minus changes.' : 'There is no minus in front of parentheses here.';
    case 'combine':
      if (e.form === 'sum') return likeGroups(e.terms).length ? '' : 'No two terms here are alike: like terms have exactly the same letters, powers and functions.';
      return e.form === 'minus' ? 'There is still a minus in front of parentheses. Take care of it first, because it changes signs.'
        : e.form === 'raw' ? 'Multiply the numbers in each term first. Then you can see which terms are alike.' : 'There are still parentheses to take care of first.';
    default: return e.form === 'sum' && e.terms.some((t) => t.neg) ? '' : e.form === 'raw' ? 'Multiply the numbers in each term first.' : 'No exponent here is negative.';
  }
}

// ---- Starting a move: its stages ----

const numBox = (id, want, how, more) => ({ id, type: 'num', want, how, ...more });
const exprBox = (id, want, how, more) => ({ id, type: 'expr', want, how, ...more });
// What is worked out in the margin for a term made from numbers a and b: 3 · 4, when neither is just 1.
const product = (a, b) => (Math.abs(a) !== 1 && Math.abs(b) !== 1 ? { calc: [a, b], sign: '·' } : {});
const boxes = (name, list) => ({ kind: 'boxes', name, boxes: list });

/** The derivative of a term, as one term. null for a number alone. */
const derivative = (t) => (t.fs.length ? deriveTerms([t])[0] : null);
const pieceBoxes = (name, terms) => terms.map((t, i) => exprBox(`${name}${i}`, t.fs.length ? [derivative(t)] : [], 'd', { side: 'calculus', term: t, ...(t.fs.length && onlyX(t.fs[0]) && t.fs[0].p > 1 ? product(t.k, t.fs[0].p) : {}) }));
const pairsOf = (e) => (e.form === 'prod' ? [[e.f, e.g]] : e.pairs);

function stagesFor(e, move) {
  switch (move) {
    case 'rewrite': return [boxes('rewrite', e.terms.flatMap((t, i) => (isUnder(t) && !t.neg ? [numBox(`e${i}`, t.fs[0].p, 'flip', { term: t })] : [])))];
    case 'terms': return [
      { kind: 'rules', done: [], at: 0 },
      boxes('bring', e.terms.flatMap((t, i) => {
        if (!t.fs.length) return [exprBox(`d${i}`, [], 'd', { side: 'calculus', term: t })];
        const [fc] = t.fs;
        if (!onlyX(fc)) return [exprBox(`d${i}`, deriveOne(fc), 'd', { side: 'calculus', term: { k: 1, fs: t.fs } })];
        return [numBox(`m${i}`, fc.p, 'down', { side: 'calculus', term: t }), numBox(`p${i}`, fc.p - 1, 'less', { side: 'calculus', term: t, calc: [fc.p, 1], sign: MINUS })];
      })),
    ];
    case 'product': case 'quotient': return [
      { ...boxes('pieces', [...pieceBoxes('f', e.f), ...pieceBoxes('g', e.g)]) },
      { kind: 'build', quotient: move === 'quotient', slots: [] },
    ];
    case 'numbers': return [boxes('numbers', e.terms.flatMap((t, i) => (t.by && needsNumbers(t, i) ? [exprBox(`n${i}`, [tidied(t)], '*', { term: t.by, k: t.k, ...product(t.k, t.by.k) })] : [])))];
    case 'expand': return [boxes('expand', pairsOf(e).flatMap(([a, b], q) => a.flatMap((s, i) => b.map((t, j) => exprBox(`x${q}_${i}_${j}`, [times(s, t)], 'x', { a: s, b: t, ...product(s.k, t.k) })))))];
    case 'minus': return [boxes('minus', e.b.map((t, i) => exprBox(`b${i}`, negate([t]), 'neg', { term: t })))];
    case 'combine': {
      const groups = likeGroups(e.terms);
      return [{ kind: 'like', groups, picked: [], found: [] },
        boxes('sums', groups.map((g, i) => exprBox(`s${i}`, combineTerms(g.map((q) => e.terms[q])), '+', { terms: g.map((q) => e.terms[q]), calc: g.map((q) => e.terms[q].k), sign: '+' })))];
    }
    default: return [boxes('positive', e.terms.flatMap((t, i) => (t.neg ? [numBox(`t${i}`, Math.abs(t.k), 'top', { term: t }), exprBox(`b${i}`, [{ k: 1, fs: [{ f: 'x', p: -t.fs[0].p }] }], 'under', { term: t })] : [])))];
  }
}

/** The terms after like terms are combined: { t, group } in the order they are written. group is its place in groups, or -1. */
export function combined(terms, groups) {
  const list = terms.flatMap((t, i) => {
    const group = groups.findIndex((g) => g.includes(i));
    if (group >= 0 && groups[group][0] !== i) return [];
    return [{ t: group < 0 ? t : { ...t, k: groups[group].reduce((n, q) => n + terms[q].k, 0) }, group }];
  });
  // A polynomial is written from the highest power down.
  return list.every(({ t }) => powerOf(t) !== null) ? list.sort((a, b) => powerOf(b.t) - powerOf(a.t)) : list;
}
// A derivative with no numbers left to multiply goes straight on as terms, without its zeros.
function raw(terms) {
  if (terms.some((t, i) => t.by && needsNumbers(t, i))) return { d: true, form: 'raw', terms };
  return { d: true, form: 'sum', terms: terms.filter((t) => t.by).map(tidied), bottom: null };
}
/** What a term of a 'raw' expression comes to. Powers of x keep a negative exponent until the student rewrites them. */
export function tidied({ k, of, by }) {
  const t = { k: k * by.k, fs: by.fs };
  return onlyX(of) && isUnder(t) ? { ...t, neg: true } : t;
}

/** The expression a finished step leaves. */
function after({ from: e, move, stages }) {
  switch (move) {
    case 'rewrite': return { ...e, terms: e.terms.map((t) => (isUnder(t) ? { ...t, neg: true } : t)) };
    case 'terms': return raw(e.terms.map((t) => ({ k: t.k, of: t.fs[0] ?? null, by: t.fs.length ? deriveOne(t.fs[0])[0] : null })));
    case 'product': case 'quotient': {
      const all = piecesOf(e);
      const [a, b, c, d] = stages[1].slots.map((q) => all[q]);
      return { d: true, form: 'pairs', pairs: [[a, b], [c, d]], bottom: move === 'quotient' ? e.g : null };
    }
    case 'numbers': {
      const typed = (i) => stages[0].boxes.find((b) => b.id === `n${i}`)?.want[0];
      return { d: true, form: 'sum', terms: e.terms.flatMap((t, i) => (t.by ? [typed(i) ?? tidied(t)] : [])), bottom: null };
    }
    case 'expand': {
      const [a, b] = pairsOf(e).map(([p, q]) => multiplyOut(p, q));
      if (!e.d) return { d: false, form: 'sum', terms: a };
      if (!e.bottom) return { d: true, form: 'sum', terms: [...a, ...b], bottom: null };
      // One positive term needs no parentheses: a − (3x) is a − 3x.
      return b.length === 1 && b[0].k > 0 ? { d: true, form: 'sum', terms: [...a, ...negate(b)], bottom: e.bottom } : { d: true, form: 'minus', a, b, bottom: e.bottom };
    }
    case 'minus': return { d: true, form: 'sum', terms: [...e.a, ...negate(e.b)], bottom: e.bottom };
    case 'combine': {
      const terms = combined(e.terms, stages[0].groups).map(({ t }) => t).filter((t) => t.k);
      return { ...e, terms };
    }
    default: return { ...e, terms: e.terms.map(({ neg, ...t }) => t) };
  }
}
/** f, g and their derivatives, for the product and quotient rules. F and G are f′ and g′. */
export const piecesOf = (e) => ({ f: e.f, F: deriveTerms(e.f), g: e.g, G: deriveTerms(e.g) });
export const PIECE = { f: 'f', F: 'f′', g: 'g', G: 'g′' };

// ---- The work ----

/** problem is from make.js. */
export const startOf = ({ type, f, g }) => (type === 'product' ? { d: false, form: 'prod', f, g } : type === 'quotient' ? { d: false, form: 'quot', f, g } : { d: false, form: 'sum', terms: f });
/** marks has what was wrong or needed a hint. It stays when a step is undone, so doing it again doesn't earn its points. */
export const newWork = (problem) => ({ problem, expr: startOf(problem), steps: [], phase: 'pick', vals: {}, bad: [], msg: '', slip: false, marks: {}, tries: 0, hinted: false });
export const stepOf = (w) => (w.phase === 'work' ? w.steps.at(-1) : null);
/** What the student is doing now, or null while they pick a move. */
export const stageOf = (w) => { const s = stepOf(w); return s ? s.stages[s.at] : null; };
export const isDone = (w) => w.phase === 'done';

const keyOf = (e, id) => `${exprText(e)}|${id}`;
function mark(w, e, id, how = 'miss') { w.marks[keyOf(e, id)] ??= how; }
function wrong(w, id, msg) {
  const step = stepOf(w);
  mark(w, step?.from ?? w.expr, id);
  if (step) step.tries++; else w.tries++;
  Object.assign(w, { msg, slip: false });
  return false;
}
function slip(w, msg, bad = []) { Object.assign(w, { msg, slip: true, bad }); return false; }

/** Picks a move. Returns whether it can be done; w.msg says why not. */
export function pickMove(w, move) {
  const why = whyNot(w.expr, move);
  w.bad = [];
  if (why) return wrong(w, 'pick', why);
  w.steps.push({ move, from: w.expr, stages: stagesFor(w.expr, move), at: 0, tries: w.tries, hinted: w.hinted });
  Object.assign(w, { phase: 'work', vals: {}, msg: '', slip: false, tries: 0, hinted: false });
  return true;
}
function nextStage(w) {
  const step = stepOf(w);
  Object.assign(w, { bad: [], msg: '', slip: false });
  step.at++;
  if (step.at < step.stages.length) { w.vals = {}; return true; }
  step.to = after(step);
  Object.assign(w, { expr: step.to, vals: {}, phase: nextMove(step.to) ? 'pick' : 'done' });
  return true;
}

/** Turns to another term that has no rule yet. */
export function turnTo(w, i) {
  const stage = stageOf(w);
  if (stage?.kind === 'rules' && !stage.done.includes(i)) stage.at = i;
}
/** Picks the rule for the term the student is on. */
export function pickRule(w, id) {
  const stage = stageOf(w);
  const { terms } = stepOf(w).from;
  const t = terms[stage.at];
  const right = ruleOf(t);
  if (id !== right.id) return wrong(w, `rule${stage.at}`, whyNotRule(t, id));
  stage.done.push(stage.at);
  Object.assign(w, { msg: '', slip: false });
  if (stage.done.length === terms.length) return nextStage(w);
  const open = terms.map((_, i) => i).filter((i) => !stage.done.includes(i));
  stage.at = open.find((i) => i > stage.at) ?? open[0];
  return true;
}
function whyNotRule(t, id) {
  const text = termText(t);
  if (!t.fs.length) return `${text} is a number alone. There is no x in it, so it never changes.`;
  const [{ f }] = t.fs;
  if (id === 'constant') return `The number in front of ${text} is a constant, but the whole term has an x in it, so it changes when x does.`;
  if (id === 'power' && (f === 'e' || f === 'exp')) return `The x in ${text} is the exponent. The power rule is for when x is on the bottom, like x³.`;
  if (f === 'x') return `${text} is a number times a power of x. ${t.fs[0].p === 1 ? 'x by itself is x¹. ' : ''}Which rule is for that?`;
  return `Look at what is happening to the x in ${text}. Which kind of function is that?`;
}

/** Taps a term to put it with the like terms that are picked, or lets go of it. */
export function pickLike(w, i) {
  const stage = stageOf(w);
  const { terms } = stepOf(w).from;
  const { picked, found, groups } = stage;
  if (found.some((g) => groups[g].includes(i))) return true;
  if (picked.includes(i)) { picked.splice(picked.indexOf(i), 1); return true; }
  if (picked.length && kindOf(terms[picked[0]]) !== kindOf(terms[i])) {
    const [a, b] = [terms[picked[0]], terms[i]];
    const powers = powerOf(a) && powerOf(b);
    return wrong(w, 'like', `${termText(a)} and ${termText(b)} are not like terms. ${powers ? 'Their powers of x are different.' : 'What is after the number has to match exactly.'}`);
  }
  const g = groups.findIndex((q) => q.includes(i));
  if (g < 0) return wrong(w, 'like', `Nothing else here is like ${termText(terms[i])}, so it stays as it is.`);
  picked.push(i);
  Object.assign(w, { msg: '', slip: false });
  if (picked.length < groups[g].length) return true;
  found.push(g);
  stage.picked = [];
  return found.length === groups.length ? nextStage(w) : true;
}

const PARTNER = { F: 'g', g: 'F', f: 'G', G: 'f' };
/** Puts f, f′, g or g′ in the next empty place of the product or quotient rule. */
export function place(w, piece) {
  const stage = stageOf(w);
  const { slots, quotient } = stage;
  const n = slots.length;
  const say = (msg) => wrong(w, 'build', msg);
  if (n === 4) {
    if (piece !== 'g') return say('The bottom is the bottom you started with, squared. Which piece was on the bottom?');
  } else if (n % 2) {
    const last = slots[n - 1];
    if (PARTNER[last] !== piece) return say(`In each part, one piece is differentiated and the other one stays the same. So what goes with ${PIECE[last]}?`);
  } else if (n === 2 && slots.slice(0, 2).includes(piece)) return say(`You have ${PIECE[slots[0]]} times ${PIECE[slots[1]]} already. In the other part, the other piece is differentiated.`);
  else if (n === 0 && quotient && !['F', 'g'].includes(piece)) return say('The order matters here because of the minus. Start with the part where the top is differentiated: f′ times g.');
  slots.push(piece);
  Object.assign(w, { msg: '', slip: false });
  return slots.length === (quotient ? 5 : 4) ? nextStage(w) : true;
}

// ---- Checking what is typed ----

/** What is wrong with what was typed in a box: { msg, slip }, or null if it is right. A slip doesn't cost anything. */
export function judge(box, text) {
  const typed = String(text ?? '').trim();
  if (!typed) return { msg: 'Fill in every box.', slip: true };
  const unread = { msg: `I can’t read “${typed}”. ${box.type === 'num' ? 'Type a whole number.' : 'Type it like 12x^3, 5cos x or 1/(x ln 2).'}`, slip: true };
  if (box.type === 'num') {
    const n = readNumber(typed);
    if (n === null) return unread;
    // The sign is in front of the fraction already.
    return n === box.want ? null : { msg: whyNumber(box, n) };
  }
  const got = readTerms(typed);
  if (!got) return unread;
  const same = isSame(got.terms, box.want);
  if (!same) return { msg: whyTerm(box, got.terms) };
  const text2 = typed.replace(/−/g, '-');
  if (box.how === 'under' && (got.terms.length > 1 || /⁻|\//.test(text2))) return { msg: 'That’s the same, but it still has a negative exponent or a fraction in it.', slip: true };
  if (got.terms.length > 1) return { msg: `${typed} is right so far. Now write it as one term.`, slip: true };
  if (got.parts > 1) return { msg: `${typed} is right so far. Now multiply the numbers.`, slip: true };
  return null;
}
function whyNumber({ how, term, want }, n) {
  const p = term.fs[0].p;
  const text = termText(term);
  if (how === 'flip') return n === -want ? `x${want === -1 ? '' : sup(-want)} is on the bottom. What kind of exponent says that?` : `Keep the size of the exponent: on the bottom, x has the power ${-want}.`;
  if (how === 'down') return n === p - 1 ? `${num(n)} is the new exponent. What comes down in front is the old one.` : `What is the exponent of x in ${text}? That number comes down in front.`;
  if (how === 'top') return `The negative exponent only belongs to the x, so the number stays on top. Which number is that?`;
  if (n === p) return `The exponent changes too: take 1 off ${num(p)}.`;
  if (n === p + 1) return p < 0 ? `${num(p)} + 1 is ${num(n)}. Taking 1 off goes the other way, further below 0.` : `That adds 1. A derivative takes 1 off the exponent.`;
  return `The new exponent is 1 less than the old one. What is ${num(p)} ${MINUS} 1?`;
}
const signRule = (a, b) => (a < 0 === b < 0 ? 'The signs are the same, so the answer is positive.' : 'The signs are different, so the answer is negative.');
function whyTerm(box, got) {
  const { how, want, term, a, b, calc } = box;
  const k = want.length ? timesAs(got, want) : NaN;
  const sign = Math.abs(k + 1) < 1e-7;
  switch (how) {
    case 'd': {
      const text = termText(term);
      if (!term.fs.length) return `${text} is a number alone, so it never changes. How fast is it changing?`;
      const [{ f, p, b: base }] = term.fs;
      if (f === 'x') {
        if (sign) return `Right size, wrong sign. ${signRule(term.k, p)}`;
        if (isSame(got, [term])) return `That’s ${text} again. Its derivative is how fast it changes.`;
        if (p === 1) return `${text} goes up by the same amount every time x goes up by 1. What amount?`;
        if (!Number.isNaN(k)) return `The power of x is right. Check the number in front: ${num(term.k)} times the exponent, ${p}.`;
        return `Bring the exponent ${p} down in front to multiply, then take 1 off the exponent.`;
      }
      if (sign) return ['cos', 'csc', 'cot'].includes(f) ? 'Right function, wrong sign. The functions that start with “co” have a minus in their derivatives.' : 'Right function, wrong sign. Only the functions that start with “co” have a minus in their derivatives.';
      if (!Number.isNaN(k) && f !== 'exp' && f !== 'log') return `Right function, but check the number in front.${Math.abs(term.k) === 1 ? ' There isn’t one.' : ` It stays ${num(term.k)}.`}`;
      if (f === 'e') return 'The power rule doesn’t work when x is the exponent. eˣ is the one function that is its own derivative.';
      if (f === 'exp') return isSame(got, [term]) ? `Only eˣ is exactly its own derivative. ${base}ˣ also gets multiplied by something that comes from its base, ${base}.` : `An exponential stays the same, and is multiplied by the natural log of its base, ${base}.`;
      if (f === 'ln') return 'The slope of ln x gets smaller as x gets bigger. It is 1 over something.';
      if (f === 'log') return `Start from the derivative of ln x, and then divide by the natural log of the base, ${base}. Put parentheses around the whole bottom.`;
      return `That isn’t the derivative of ${f} x. Derivative rules has the whole list.`;
    }
    case '*':
      if (sign) return `Right size, wrong sign. ${signRule(box.k, term.k)}`;
      return Number.isNaN(k) ? 'Only the numbers are multiplied. What is after them stays the same.' : `What is after the number is right. Check the multiplying: ${signedNum(box.k)}${signedNum(term.k)}.`;
    case 'x':
      if (sign) return `Right size, wrong sign. ${signRule(a.k, b.k)}`;
      if (!Number.isNaN(k)) return `What is after the number is right. Check the multiplying: ${signedNum(a.k)}${signedNum(b.k)}.`;
      return powerOf(a) && powerOf(b) ? `Multiply the numbers, and add the exponents: x${sup(powerOf(a))} times x${sup(powerOf(b))} has ${powerOf(a) + powerOf(b)} x’s multiplied together.` : `That box is ${termText(a)} times ${termText(b)}. Multiply the numbers, and then write what is left next to them.`;
    case 'neg': return isSame(got, [term]) ? `The minus in front of the parentheses changes the sign of every term inside, ${termText(term)} too.` : `Only the sign of ${termText(term)} changes.`;
    case '+': {
      const n = numberIn(got);
      return !want.length || !Number.isNaN(k) ? `What is after the number stays the same. Add only the numbers: ${calc.map((q, i) => (i ? signedNum(q) : num(q))).join(' + ')}.` : `Like terms keep their powers when they are added${n === null ? '' : ', and only the numbers change'}. What kind of term is ${termText(box.terms[0])}?`;
    }
    default: return `x${sup(term.fs[0].p)} is 1 over a power of x. Which power?`;
  }
}

const NEGATIVE_POWER = /⁻|\^\s*\(?\s*[-−]/;
/** Checks the boxes that are open. Returns whether they are all right. */
export function check(w) {
  const stage = stageOf(w);
  if (stage?.kind !== 'boxes') return slip(w, '');
  const found = stage.boxes.map((box) => ({ box, off: judge(box, w.vals[box.id]) })).filter((q) => q.off);
  const real = found.filter((q) => !q.off.slip);
  // Boxes that are only empty wait until what is wrong is fixed.
  const shown = real.length ? real : found;
  if (!shown.length) {
    stage.vals = { ...w.vals };
    // A term typed as a fraction, like 8/x^2, has its positive exponent already, so the board keeps it that way.
    for (const { id, type, want } of stage.boxes) if (type === 'expr' && want[0]?.neg && !NEGATIVE_POWER.test(w.vals[id])) delete want[0].neg;
    return nextStage(w);
  }
  if (!real.length) return slip(w, shown[0].off.msg, shown.map((q) => q.box.id));
  for (const { box } of real) mark(w, stepOf(w).from, box.id);
  stepOf(w).tries++;
  Object.assign(w, { msg: shown[0].off.msg, slip: false, bad: shown.map((q) => q.box.id) });
  return false;
}

/** What the margin shows for a box: the number in front of what was typed, as text. */
export function calcValue(box, vals) {
  const text = String(vals[box.id] ?? '');
  if (box.type === 'num') return text;
  const got = readTerms(text);
  const n = got && got.parts < 2 && got.terms.length === 1 ? numberIn(got.terms) : null;
  return n === null ? '' : num(n);
}
/** Types a number in the margin, and puts it in the step with what goes after it. */
export function typeCalc(w, box, text) {
  const n = readNumber(text);
  if (box.type === 'num') w.vals[box.id] = text;
  else if (n === null) w.vals[box.id] = '';
  else w.vals[box.id] = n ? termText({ k: n, fs: restOf(box) }) : '0';
}
const restOf = (box) => box.want[0]?.fs ?? box.terms[0].fs;

/** Marks that a hint was used for what the student is on. box is the id of the box it was about. */
export function noteHint(w, box = '') {
  const step = stepOf(w);
  const stage = stageOf(w);
  const id = !stage ? 'pick' : stage.kind === 'rules' ? `rule${stage.at}` : stage.kind === 'boxes' ? box : stage.kind;
  mark(w, step?.from ?? w.expr, id, 'hint');
  if (step) step.hinted = true; else w.hinted = true;
}

// ---- The score ----

/** What a finished step is scored on: calculus is picking the move, the rules and the derivatives, and algebra is the rest. */
export function itemsOf(step) {
  const out = [{ side: 'calculus', id: 'pick' }];
  for (const stage of step.stages) {
    if (stage.kind === 'rules') out.push(...step.from.terms.map((_, i) => ({ side: 'calculus', id: `rule${i}` })));
    else if (stage.kind === 'boxes') out.push(...stage.boxes.map((b) => ({ side: b.side ?? 'algebra', id: b.id })));
    else out.push({ side: stage.kind === 'build' ? 'calculus' : 'algebra', id: stage.kind });
  }
  return out;
}
/** The points of some finished steps: { calculus: { points, of }, algebra: { points, of } }. Each is worth 1 the first time without a hint. */
export function scoreOf(w, steps = w.steps.filter((s) => s.to)) {
  const total = { calculus: { points: 0, of: 0 }, algebra: { points: 0, of: 0 } };
  for (const step of steps) {
    for (const { side, id } of itemsOf(step)) {
      total[side].of++;
      if (!w.marks[keyOf(step.from, id)]) total[side].points++;
    }
  }
  return total;
}

// ---- The check at the end ----

const valueOf = (e, x) => {
  const top = e.form === 'sum' ? valueAt(e.terms, x) : valueAt(e.f, x) * (e.form === 'prod' ? valueAt(e.g, x) : 1 / valueAt(e.g, x));
  return e.bottom ? top / valueAt(e.bottom, x) ** 2 : top;
};
const WIDE = 0.001;
/** Checks the answer against the original function at a number: { x, up, slope, answer }, or null if no number works well. */
export function checkSlope(w) {
  const start = startOf(w.problem);
  for (const x of [2, 1, 3, 4, 5]) {
    const up = valueOf(start, x + WIDE) - valueOf(start, x - WIDE);
    const slope = up / (2 * WIDE);
    const answer = valueOf(w.expr, x);
    if ([up, slope, answer].every(Number.isFinite) && Math.abs(answer) < 5000 && Math.abs(answer) >= 0.05 && slope.toFixed(2) === answer.toFixed(2)) return { x, up, slope, answer };
  }
  return null;
}
