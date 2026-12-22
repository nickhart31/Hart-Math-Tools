// Equation Steps: solves linear equations line by line, the way a teacher writes the work on the
// board. The equations themselves are made in make.js. No DOM here, so the tests can run it in Node.
//
// A side of an equation is a list of terms (see ../../js/lib/terms.js), in the order they are written.
// An equation is { left, right, solveFor }. Its other letters, if any, stand for numbers.
import {
  MINUS, rat, neg, add, term, isZero, isOne, hasLetter, timesTerm, overTerm, minusTerm, factorOf, topAndBottom,
  collect, expand, lettersIn, htmlStyle, termBody, termText, sideText, overOne,
} from '../../js/lib/terms.js';

export const X = (c, den = 1) => term('x', c, den);
export const N = (c, den = 1) => term('n', c, den);
/** k(items). k is a number, or a term such as 2a. */
export const G = (k, items) => {
  const f = typeof k === 'number' ? N(k) : k;
  return { k: 'g', v: f.v, m: f.k, items };
};

// ---- Writing an expression ----

const HTML = htmlStyle(
  (l) => `<i class="es-var">${l}</i>`,
  (top, den) => `<span class="es-frac"><span>${top}</span><span>${den}</span></span>`,
);

// A piece of a written expression: its sign and the rest of it. kind (the letters of the term)
// marks it on the board, so an operation can be written right under the term it works on.
const piece = (minus, text, html = text, kind = '') =>
  ({ neg: minus, text, html: kind ? `<span class="es-t" data-k="${kind}">${html}</span>` : html });
const termPiece = (t) => piece(t.v.p < 0, termBody(t, undefined, t.one), termBody(t, HTML, t.one));
const kindPiece = (t) => ({ ...termPiece(t), html: `<span class="es-t" data-k="${t.k}">${termBody(t, HTML, t.one)}</span>` });

// Joins pieces into "3x − 4 + 2(x + 1)". A first piece that is negative gets a leading −.
function joinPieces(pieces) {
  let text = '';
  let html = '';
  pieces.forEach((p, i) => {
    const sign = i === 0 ? (p.neg ? MINUS : '') : p.neg ? ` ${MINUS} ` : ' + ';
    text += sign + p.text;
    html += sign + p.html;
  });
  return { text, html };
}

/** Writes a side of an equation as { text, html }. */
export const writeSide = (items) => joinPieces(items.map(kindPiece));

/** Writes a whole equation as plain text, such as "3(x − 4) + 2x = 18". */
export const equationText = (eq) => `${sideText(eq.left)} = ${sideText(eq.right)}`;

const absText = (t) => termBody(t);

// ---- Solving ----

const groups = (items) => items.flatMap((t) => (t.k === 'g' ? [t, ...groups(t.items)] : []));
const repeats = (items) => new Set(items.map((t) => t.k)).size < items.length;
const list = (names) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]);

/** What to call an equation that doesn't have exactly one solution. */
export const VERDICTS = { none: 'No solution', all: 'Infinitely many solutions' };

/**
 * Solves an equation one step at a time. Returns { solution, answer, answerText, answerTerms, steps }.
 * solution is 'one', 'none' or 'all'. answer is a number, or null when the answer has letters in it
 * or there isn't just one (then the last step has a verdict instead of a check). Each step is one line on the board (or,
 * for an operation, the operation row and the line it makes):
 *   { kind: 'start' | 'line' | 'op' | 'check', left, right, note, op?, answer?, done?, verdict? }
 * left, right and op are written out as { text, html }.
 */
export function solve(eq) {
  const v = eq.solveFor ?? 'x';
  const steps = [];
  const line = (kind, L, R, note, extra = {}) =>
    steps.push({ kind, left: writeSide(L), right: writeSide(R), note, ...extra });

  let L = eq.left;
  let R = eq.right;
  line('start', L, R, '');

  const outside = [...groups(L), ...groups(R)];
  if (outside.length) {
    L = expand(L);
    R = expand(R);
    const ks = [...new Set(outside.map((g) => termText(factorOf(g))))];
    const negative = outside.some((g) => g.v.p < 0);
    line('line', L, R, `Distribute ${list(ks.map((k) => `the ${k}`))}${negative ? ' (a negative changes the signs inside)' : ''}`,
      { move: { id: 'distribute', ks, negative } });
  }

  const letters = [...new Set([...lettersIn(eq.left), ...lettersIn(eq.right)])];
  const literal = letters.length > 1;
  if (repeats(L) || repeats(R)) {
    L = collect(L, v);
    R = collect(R, v);
    line('line', L, R, 'Combine like terms', { move: { id: 'combine', literal } });
  }

  const varTerm = (side) => side.find((t) => hasLetter(t.k, v));
  if ([L, R].some((s) => s.filter((t) => hasLetter(t.k, v)).length > 1)) throw new Error('That needs factoring');

  // An operation, then the line it makes written out in full (10x + 0 = 20, or 1x = 2), then
  // the same line tidied up (10x = 20, under a dotted line, or x = 2).
  // Each step also says which move it is (step.move), so Delta can give hints about it.
  let side = 'L';
  const ONE = `1${v} is the same as ${v}`;
  const opStep = (op, note, change) => {
    const before = steps.at(-1);
    const rawL = change(L);
    const rawR = change(R);
    const t = op.term;
    const move = { id: op.kind, side, amount: absText(t), take: t.v.p < 0, from: { left: before.left.text, right: before.right.text } };
    const sign = op.kind === 'mul' ? '×' : op.kind === 'div' ? (move.take ? MINUS : '') : move.take ? MINUS : '+';
    // The × gets its own class, so it can't be read as an x in a handwriting font.
    const signHtml = op.kind === 'mul' ? '<span class="es-times">×</span>' : sign;
    if (op.kind === 'div') move.amount = termText(t);
    line('op', rawL, rawR, note, {
      op: {
        text: sign + absText(t), html: signHtml + termBody(t, HTML),
        under: op.kind.startsWith('add') ? t.k : 'all', style: op.kind === 'div' ? 'den' : 'op',
      },
      move,
    });
    const tidy = (s) => {
      const live = s.filter((q) => !isZero(q)).map(({ one, ...q }) => q);
      return live.length ? live : [N(0)];
    };
    L = tidy(rawL);
    R = tidy(rawR);
    if (steps.at(-1).left.text !== sideText(L) || steps.at(-1).right.text !== sideText(R)) {
      // 1x to x gets no dotted line: the box around the answer sets it apart instead.
      const one = !op.kind.startsWith('add');
      line('line', L, R, one ? ONE : 'Adding 0 changes nothing, so drop the 0', { sep: !one, move: { id: one ? 'one-x' : 'drop-zero' } });
    }
  };
  // Adds a term to both sides, under its like term where there is one.
  const addToBoth = (t, kind) => {
    const what = absText(t);
    opStep({ kind, term: t }, t.v.p < 0 ? `Subtract ${what} from both sides` : `Add ${what} to both sides`, (s) => {
      if (!s.some((q) => q.k === t.k)) return [...s.filter((q) => !isZero(q)), t];
      return s.map((q) => {
        if (q.k !== t.k) return q;
        const sum = { k: q.k, v: add(q.v, t.v) };
        return isZero(sum) ? N(0) : sum;
      });
    });
  };

  // Keep the variable on the side with the bigger coefficient, so it stays positive when it can.
  const [l, r] = [varTerm(L), varTerm(R)];
  if (!l && !r) throw new Error('No variable left in the equation');
  if (l && r) {
    if (l.k !== r.k) throw new Error('That needs factoring');
    const gap = add(l.v, neg(r.v)).p;
    if (gap === 0 && literal) throw new Error('The variable terms cancel');
    side = gap >= 0 ? 'L' : 'R';
    addToBoth(minusTerm(side === 'L' ? r : l), 'add-x');
    if (gap === 0) {
      steps.findLast((s) => s.move?.id === 'add-x').move.cancels = true;
      const solution = sideText(L) === sideText(R) ? 'all' : 'none';
      const left = `${sideText(L)} = ${sideText(R)}`;
      steps.push({
        kind: 'verdict', left: { text: '', html: '' }, right: { text: '', html: '' }, verdict: VERDICTS[solution], answer: true,
        note: solution === 'all' ? `${left} is always true, so every value of ${v} works` : `${left} is never true, so no value of ${v} works`,
        move: { id: 'verdict', solution, left },
      });
      return { solution, answer: null, answerText: VERDICTS[solution], answerTerms: [], steps };
    }
  } else if (!l) side = 'R';

  const own = () => (side === 'L' ? L : R);

  // Move everything else away from the variable's term.
  for (;;) {
    const extra = own().find((t) => !hasLetter(t.k, v) && !isZero(t));
    if (!extra) break;
    addToBoth(minusTerm(extra), 'add');
  }

  // Undo the coefficient: multiply by what is on the bottom, then divide by what is on top.
  const lone = { k: v, v: rat(1) };
  const undo = (kind, by, note) => {
    opStep({ kind, term: by }, note, (s) => s.map((t) => {
      const out = kind === 'mul' ? timesTerm(t, by) : overTerm(t, by);
      return out.k === v && out.v.p === 1 && out.v.q === 1 ? { ...out, one: true } : out;
    }));
  };
  const nonzero = (t) => (t.k === 'n' ? '' : ` (as long as ${list(lettersIn([t]))} ${lettersIn([t]).length > 1 ? 'are' : 'is'} not 0)`);
  const bottom = topAndBottom(overTerm(varTerm(own()), lone))[1];
  if (!isOne(bottom)) undo('mul', bottom, `Multiply both sides by ${termText(bottom)}`);
  const top = overTerm(varTerm(own()), lone);
  if (!isOne(top)) undo('div', top, `Divide both sides by ${termText(top)}${nonzero(top)}`);

  const answer = side === 'L' ? R : L;
  if (side === 'R') {
    line('line', [lone], answer, `Same as ${sideText(answer)} = ${v}, written with ${v} first`, { move: { id: 'flip' } });
  }
  const last = steps.at(-1);
  last.answer = true;
  const other = overOne(answer);
  if (other) last.also = `${v} = ${other}`;

  steps.push(...checkSteps(eq, answer, v));
  const number = answer.length === 1 && answer[0].k === 'n';
  return { solution: 'one', answer: number ? answer[0].v.p / answer[0].v.q : null, answerText: sideText(answer), answerTerms: answer, steps };
}

// ---- The check ----

const coefficient = (t, v) => overTerm(t, { k: v, v: rat(1) });

// A term or group with the answer put in, multiplied out.
function value(t, x, v) {
  if (t.k === 'g') return collect(t.items.flatMap((i) => value(i, x, v)), v).map((i) => timesTerm(factorOf(t), i));
  return hasLetter(t.k, v) ? x.map((a) => timesTerm(coefficient(t, v), a)) : [t];
}

const wrap = (t, inner) => {
  const c = { ...t, v: t.v.p < 0 ? neg(t.v) : t.v };
  const text = isOne(c) ? '' : termBody(c);
  const html = isOne(c) ? '' : termBody(c, HTML);
  return piece(t.v.p < 0, `${text.includes('/') ? `(${text})` : text}(${inner.text})`, `${html}(${inner.html})`);
};

// Each term with the answer put in: 2x → 2(6), x → 6 (or (−6) after another term), x/3 → 15/3.
function substitutePieces(items, x, v) {
  return items.flatMap((t, i) => {
    if (t.k === 'g') return [wrap(factorOf(t), joinPieces(substitutePieces(t.items, x, v)))];
    if (!hasLetter(t.k, v)) return [termPiece(t)];
    const c = coefficient(t, v);
    if (isOne(c) && i === 0) return x.map(termPiece);
    const [top, den] = topAndBottom(c);
    if (!isOne(den) && x.length === 1 && x[0].k === 'n' && x[0].v.q === 1 && c.k === 'n') {
      const bare = Math.abs(top.v.p) === 1;
      const up = bare && !(c.v.p < 0 && x[0].v.p < 0) ? sideText(x) : bare ? `(${sideText(x)})` : `${Math.abs(top.v.p)}(${sideText(x)})`;
      return [piece(c.v.p < 0, `${up}/${termBody(den)}`, HTML.frac(up, termBody(den)))];
    }
    return [wrap(c, joinPieces(x.map(termPiece)))];
  });
}

function checkSteps(eq, x, v) {
  const all = [...eq.left, ...eq.right];
  const fraction = all.some((t) => hasLetter(t.k, v) && !isOne(topAndBottom(t)[1]));
  const times = fraction ? 'Multiply and divide' : 'Multiply';
  const sides = (f) => ({ left: joinPieces(f(eq.left)), right: joinPieces(f(eq.right)) });
  const multiplied = (s) => s.flatMap((t) => value(t, x, v)).filter((t, i, a) => a.length === 1 || !isZero(t));
  const inside = (t) => (t.k === 'g'
    ? [wrap(factorOf(t), joinPieces(collect(t.items.flatMap((i) => value(i, x, v)), v).map(termPiece)))] : value(t, x, v).map(termPiece));
  const xText = sideText(x);
  const lines = [{ ...sides((s) => substitutePieces(s, x, v)), note: `Check: put ${xText} in for ${v}`, move: { id: 'check-in', x: xText } }];
  if (groups(all).length) lines.push({ ...sides((s) => s.flatMap(inside)), note: 'Work inside the parentheses', move: { id: 'check-parens' } });
  lines.push(
    { ...sides((s) => (multiplied(s).length ? multiplied(s) : [N(0)]).map(termPiece)), note: times, move: { id: 'check-times', fraction } },
    { ...sides((s) => sorted(collect(multiplied(s), v)).map(termPiece)), note: 'Add up each side', move: { id: 'check-add' } },
  );
  const out = [];
  for (const ln of lines) {
    const prev = out.at(-1);
    if (prev && prev.left.text === ln.left.text && prev.right.text === ln.right.text) continue;
    out.push({ kind: 'check', ...ln });
  }
  const last = out.at(-1);
  if (last.left.text !== last.right.text) throw new Error('The check does not match');
  last.done = true;
  last.move = { ...last.move, done: true, x: xText };
  last.note = `Both sides match, so ${v} = ${xText} is right`;
  return out;
}
// The same order on both sides, so sides that match look the same.
const sorted = (terms) => [...terms].sort((a, b) => (a.k === 'n') - (b.k === 'n') || (a.k < b.k ? -1 : 1));
