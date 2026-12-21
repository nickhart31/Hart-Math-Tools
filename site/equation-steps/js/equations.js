// Equation Steps: makes linear equations and solves them line by line, the way a teacher writes
// the work on the board. No DOM here, so the tests can run it in Node.
//
// A side of an equation is a list of items, in the order they are written:
//   X(c, den)  a variable term, c·x/den (den is 1 unless the term is written as x/den)
//   N(c)       a number
//   G(k, items) k(…), a number times a group in parentheses

export const TYPES = [
  { id: 'two-step', label: 'Two-step' },
  { id: 'distribute', label: 'Distributing' },
  { id: 'like-terms', label: 'Combine like terms' },
  { id: 'both-sides', label: 'Variables on both sides' },
  { id: 'mixed', label: 'Mixed' },
];

export const LEVELS = [
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
];

export const X = (c, den = 1, one = false) => ({ t: 'x', c, den, one });
export const N = (c) => ({ t: 'n', c });
export const G = (k, items) => ({ t: 'g', k, items });

const MINUS = '\u2212';

// ---- Fractions, for the x coefficient of a term such as x/3 ----

const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
function rat(p, q = 1) {
  if (q < 0) { p = -p; q = -q; }
  const g = gcd(p, q);
  return { p: p / g + 0, q: q / g };
}
const radd = (a, b) => rat(a.p * b.q + b.p * a.q, a.q * b.q);
const rsub = (a, b) => rat(a.p * b.q - b.p * a.q, a.q * b.q);
const rmul = (a, b) => rat(a.p * b.p, a.q * b.q);
const rzero = (a) => a.p === 0;
const rgt = (a, b) => a.p * b.q > b.p * a.q;

// ---- Writing an expression ----

const num = (n) => (n < 0 ? MINUS + Math.abs(n) : String(n));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const VAR_HTML = '<i class="es-var">x</i>';

function frac(topText, topHtml, den) {
  return {
    text: `${topText}/${den}`,
    html: `<span class="es-frac"><span>${topHtml}</span><span>${den}</span></span>`,
  };
}

// A piece of a written expression: its sign and the rest of it. kind ('x', 'n' or 'g') marks the
// term on the board, so an operation can be written right under the term it works on.
const piece = (neg, text, html = esc(text), kind = '') =>
  ({ neg, text, html: kind ? `<span class="es-t" data-k="${kind}">${html}</span>` : html });

// Joins pieces into "3x − 4 + 2(x + 1)". A first piece that is negative gets a leading −.
function joinPieces(pieces) {
  if (!pieces.length) return { text: '0', html: '0' };
  let text = '';
  let html = '';
  pieces.forEach((p, i) => {
    if (i === 0) {
      if (p.neg) { text += MINUS; html += MINUS; }
    } else {
      text += p.neg ? ` ${MINUS} ` : ' + ';
      html += p.neg ? ` ${MINUS} ` : ' + ';
    }
    text += p.text;
    html += p.html;
  });
  return { text, html };
}

function xBody(absC, den, one = false) {
  const coef = absC === 1 && !one ? '' : String(absC);
  if (den === 1) return { text: coef + 'x', html: esc(coef) + VAR_HTML };
  return frac(coef + 'x', esc(coef) + VAR_HTML, den);
}

function itemPiece(item) {
  if (item.t === 'n') return piece(item.c < 0, String(Math.abs(item.c)), undefined, 'n');
  if (item.t === 'x') {
    const b = xBody(Math.abs(item.c), item.den, item.one);
    return piece(item.c < 0, b.text, b.html, 'x');
  }
  const inner = joinPieces(item.items.map(itemPiece));
  const k = Math.abs(item.k) === 1 ? '' : String(Math.abs(item.k));
  return piece(item.k < 0, `${k}(${inner.text})`, `${esc(k)}(${inner.html})`, 'g');
}

/** Writes a side of an equation as { text, html }. */
export function writeSide(items) {
  return joinPieces(items.map(itemPiece));
}

/** Writes a whole equation as plain text, such as "3(x − 4) + 2x = 18". */
export function equationText(eq) {
  return `${writeSide(eq.left).text} = ${writeSide(eq.right).text}`;
}

// The operation written under both sides: "+12", "−2x", "×4", or for a division the number
// written under a fraction bar: "5", "−3".
function writeOp(op) {
  if (op.kind === 'add-x') {
    const b = xBody(Math.abs(op.a.p), op.a.q);
    const s = op.a.p < 0 ? MINUS : '+';
    return { text: s + b.text, html: s + b.html };
  }
  if (op.kind === 'add') {
    const s = op.n < 0 ? MINUS : '+';
    return { text: s + Math.abs(op.n), html: s + Math.abs(op.n) };
  }
  if (op.kind === 'div') return { text: num(op.n), html: num(op.n) };
  // 'mul'. The × gets its own class, so it can't be read as an x in a handwriting font.
  return { text: '×' + op.n, html: '<span class="es-times">×</span>' + op.n };
}

// ---- Working with sides ----

const hasGroup = (items) => items.some((i) => i.t === 'g');

/** Multiplies each group out: 3(x − 4) becomes 3x − 12. */
export function distribute(items) {
  const out = [];
  for (const it of items) {
    if (it.t !== 'g') { out.push(it); continue; }
    for (const inner of distribute(it.items)) {
      out.push(inner.t === 'x' ? X(inner.c * it.k, inner.den) : N(inner.c * it.k));
    }
  }
  return out;
}

/** Adds up a side: { a: the x coefficient (a fraction), b: the number }. */
export function collect(items) {
  let a = rat(0);
  let b = 0;
  for (const it of distribute(items)) {
    if (it.t === 'x') a = radd(a, rat(it.c, it.den));
    else b += it.c;
  }
  return { a, b };
}

// The tidy form of a side: the x term first, then the number.
function tidy({ a, b }) {
  const out = [];
  if (!rzero(a)) out.push(X(a.p, a.q));
  if (b !== 0 || rzero(a)) out.push(N(b));
  return out;
}

function needsCombining(items) {
  const xs = items.filter((i) => i.t === 'x').length;
  const ns = items.filter((i) => i.t === 'n').length;
  return xs > 1 || ns > 1;
}

function groupFactors(items, out = []) {
  for (const it of items) if (it.t === 'g') { out.push(it.k); groupFactors(it.items, out); }
  return out;
}

function distributeNote(eq) {
  const ks = [...new Set([...groupFactors(eq.left), ...groupFactors(eq.right)])];
  const names = ks.map((k) => `the ${num(k)}`);
  const list = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names.at(-1) : names[0];
  const negative = ks.some((k) => k < 0);
  return `Distribute ${list}` + (negative ? ' (a negative changes the signs inside)' : '');
}


// ---- Solving ----

/**
 * Solves an equation one step at a time. Returns { answer, steps }, where each step is one line
 * on the board (or, for an operation, the operation row and the line it makes):
 *   { kind: 'start' | 'line' | 'op' | 'check', left, right, note, op?, answer?, done? }
 * left, right and op are written out as { text, html }.
 */
export function solve(eq) {
  const steps = [];
  const line = (kind, L, R, note, extra = {}) =>
    steps.push({ kind, left: writeSide(L), right: writeSide(R), note, ...extra });

  let L = eq.left;
  let R = eq.right;
  line('start', L, R, '');

  if (hasGroup(L) || hasGroup(R)) {
    const note = distributeNote(eq);
    L = distribute(L);
    R = distribute(R);
    const ks = [...new Set([...groupFactors(eq.left), ...groupFactors(eq.right)])];
    line('line', L, R, note, { move: { id: 'distribute', ks } });
  }

  if (needsCombining(L) || needsCombining(R)) {
    L = tidy(collect(L));
    R = tidy(collect(R));
    line('line', L, R, 'Combine like terms', { move: { id: 'combine' } });
  }

  let l = collect(L);
  let r = collect(R);
  if (rzero(l.a) && rzero(r.a)) throw new Error('No x left in the equation');
  if (!rzero(l.a) && !rzero(r.a) && l.a.p * r.a.q === r.a.p * l.a.q) throw new Error('The x terms cancel');

  // An operation, then the line it makes written out in full (10x + 0 = 20, or 1x = 2), then
  // the same line tidied up (10x = 20, under a dotted line, or x = 2).
  // Each step also says which move it is (step.move), so Delta can give hints about it.
  const opStep = (op, note, rawL, rawR, tidyNote) => {
    const w = writeOp(op);
    const under = op.kind === 'add-x' ? 'x' : op.kind === 'add' ? 'n' : 'all';
    const style = op.kind === 'div' ? 'den' : 'op';
    const before = steps.at(-1);
    const move = { id: op.kind, op: w.text, side, from: { left: before.left.text, right: before.right.text } };
    if (op.kind === 'add-x') { move.amount = xBody(Math.abs(op.a.p), op.a.q).text; move.take = op.a.p < 0; }
    if (op.kind !== 'add-x') move.n = op.n;
    line('op', rawL, rawR, note, { op: { ...w, under, style }, move });
    L = tidy(l);
    R = tidy(r);
    const last = steps.at(-1);
    if (last.left.text !== writeSide(L).text || last.right.text !== writeSide(R).text) {
      // 1x to x gets no dotted line: the box around the answer sets it apart instead.
      line('line', L, R, tidyNote, { sep: tidyNote !== ONE_X, move: { id: tidyNote === ONE_X ? 'one-x' : 'drop-zero' } });
    }
  };
  // The full form of a side: its x term (or 0 when the x was just taken away) and its number
  // (or 0 when the number was just taken away).
  const full = (s, { zeroX = false, zeroN = false, one = false } = {}) => {
    const out = [];
    if (zeroX) out.push(N(0));
    else if (!rzero(s.a)) out.push(X(s.a.p, s.a.q, one));
    if (zeroN) out.push(N(0));
    else if (s.b !== 0 || out.length === 0) out.push(N(s.b));
    return out;
  };
  const DROP_ZERO = 'Adding 0 changes nothing, so drop the 0';
  const ONE_X = '1x is the same as x';

  // Keep x on the side with the bigger x coefficient, so it stays positive when it can.
  let side = 'L';
  if (!rzero(l.a) && !rzero(r.a)) {
    if (rgt(r.a, l.a)) side = 'R';
    const move = side === 'L' ? r.a : l.a; // take this many x away from both sides
    l = { a: rsub(l.a, move), b: l.b };
    r = { a: rsub(r.a, move), b: r.b };
    const xs = xBody(Math.abs(move.p), move.q).text;
    opStep({ kind: 'add-x', a: rat(-move.p, move.q) },
      move.p > 0 ? `Subtract ${xs} from both sides` : `Add ${xs} to both sides`,
      full(l, { zeroX: side === 'R' }), full(r, { zeroX: side === 'L' }), DROP_ZERO);
  } else if (rzero(l.a)) {
    side = 'R';
  }

  const xSide = () => (side === 'L' ? l : r);
  const other = () => (side === 'L' ? r : l);

  // Move the number away from the x term.
  if (xSide().b !== 0) {
    const n = -xSide().b;
    l = { a: l.a, b: l.b + n };
    r = { a: r.a, b: r.b + n };
    opStep({ kind: 'add', n }, n < 0 ? `Subtract ${Math.abs(n)} from both sides` : `Add ${n} to both sides`,
      full(l, { zeroN: side === 'L' }), full(r, { zeroN: side === 'R' }), DROP_ZERO);
  }

  // Undo the x coefficient.
  const a = xSide().a;
  const setX = (value) => {
    if (side === 'L') { l = { a: rat(1), b: 0 }; r = { a: rat(0), b: value }; }
    else { r = { a: rat(1), b: 0 }; l = { a: rat(0), b: value }; }
  };
  if (a.q !== 1) {
    // x/3 = 5: multiply by 3. (2x/3 would then need a division as well.)
    const v = other().b * a.q;
    if (side === 'L') { l = { a: rat(a.p), b: 0 }; r = { a: rat(0), b: v }; }
    else { r = { a: rat(a.p), b: 0 }; l = { a: rat(0), b: v }; }
    opStep({ kind: 'mul', n: a.q }, `Multiply both sides by ${a.q}`,
      full(l, { one: true }), full(r, { one: true }), ONE_X);
  }
  const p = xSide().a.p;
  if (p !== 1) {
    const v = other().b / p;
    if (!Number.isInteger(v)) throw new Error('The answer is not a whole number');
    setX(v);
    opStep({ kind: 'div', n: p }, `Divide both sides by ${num(p)}`,
      full(l, { one: true }), full(r, { one: true }), ONE_X);
  }

  const answer = other().b;
  if (side === 'R') {
    line('line', [X(1)], [N(answer)], `Same as ${num(answer)} = x, written with x first`, { move: { id: 'flip' } });
  }
  steps.at(-1).answer = true;

  steps.push(...checkSteps(eq, answer));
  return { answer, steps };
}

// ---- The check ----

function sumPieces(values) {
  return values.map((v) => piece(v < 0, String(Math.abs(v))));
}

function value(it, x) {
  if (it.t === 'n') return it.c;
  if (it.t === 'x') return (it.c * x) / it.den;
  return it.k * it.items.reduce((s, i) => s + value(i, x), 0);
}

// Each item with x put in: 2x → 2(6), x → 6 (or (−6) after another term), x/3 → 15/3.
function substitutePieces(items, x) {
  return items.map((it, i) => {
    if (it.t === 'n') return piece(it.c < 0, String(Math.abs(it.c)));
    if (it.t === 'g') {
      const inner = joinPieces(substitutePieces(it.items, x));
      const k = Math.abs(it.k) === 1 ? '' : String(Math.abs(it.k));
      return piece(it.k < 0, `${k}(${inner.text})`, `${esc(k)}(${inner.html})`);
    }
    const c = Math.abs(it.c);
    if (it.den !== 1) {
      const top = c === 1 ? num(x) : `${c}(${num(x)})`;
      const f = frac(top, esc(top), it.den);
      return piece(it.c < 0, f.text, f.html);
    }
    if (c === 1) {
      if (it.c > 0 && i === 0) return piece(x < 0, String(Math.abs(x)));
      return piece(it.c < 0, `(${num(x)})`);
    }
    return piece(it.c < 0, `${c}(${num(x)})`);
  });
}

// Parentheses worked out: 3(6 − 4) → 3(2), and each x term → its value.
function insidePieces(items, x) {
  return items.map((it) => {
    if (it.t !== 'g') return piece(value(it, x) < 0, String(Math.abs(value(it, x))));
    const inner = it.items.reduce((s, i) => s + value(i, x), 0);
    const k = Math.abs(it.k) === 1 ? '' : String(Math.abs(it.k));
    return piece(it.k < 0, `${k}(${num(inner)})`);
  });
}

function checkSteps(eq, x) {
  const hasFraction = [...eq.left, ...eq.right].some((i) => i.t === 'x' && i.den !== 1);
  const times = hasFraction ? 'Divide' : 'Multiply';
  const sides = (f) => ({ left: joinPieces(f(eq.left)), right: joinPieces(f(eq.right)) });
  const lines = [
    { ...sides((s) => substitutePieces(s, x)), note: `Check: put ${num(x)} in for x`, move: { id: 'check-in', x } },
    hasGroup(eq.left) || hasGroup(eq.right)
      ? { ...sides((s) => insidePieces(s, x)), note: 'Work inside the parentheses', move: { id: 'check-parens' } }
      : { ...sides((s) => insidePieces(s, x)), note: times, move: { id: 'check-times', fraction: hasFraction } },
    { ...sides((s) => sumPieces(s.map((i) => value(i, x)))), note: times, move: { id: 'check-times', fraction: hasFraction } },
    { ...sides((s) => sumPieces([s.reduce((t, i) => t + value(i, x), 0)])), note: 'Add up each side', move: { id: 'check-add' } },
  ];
  const out = [];
  for (const ln of lines) {
    const prev = out.at(-1);
    if (prev && prev.left.text === ln.left.text && prev.right.text === ln.right.text) continue;
    out.push({ kind: 'check', ...ln });
  }
  const last = out.at(-1);
  if (last.left.text !== last.right.text) throw new Error('The check does not match');
  last.done = true;
  last.move = { ...last.move, done: true, x };
  last.note = `Both sides match, so x = ${num(x)} is right`;
  return out;
}

// ---- Making equations ----

const ri = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
function nz(rng, lo, hi) {
  for (;;) { const n = ri(rng, lo, hi); if (n !== 0) return n; }
}
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
const chance = (rng, p) => rng() < p;

// Each maker picks the answer first and builds an equation around it.
const MAKERS = {
  'two-step': {
    easy(rng) {
      const a = ri(rng, 2, 9), x = ri(rng, 1, 10), b = ri(rng, 1, 15);
      return { x, left: [X(a), N(b)], right: [N(a * x + b)] };
    },
    medium(rng) {
      const a = ri(rng, 2, 9), x = nz(rng, -10, 10), b = nz(rng, -15, 15);
      const left = [X(a), N(b)];
      const right = [N(a * x + b)];
      return chance(rng, 0.25) ? { x, left: right, right: left } : { x, left, right };
    },
    hard(rng) {
      const x = nz(rng, -10, 10), b = nz(rng, -20, 20);
      return pick(rng, [
        () => { const a = -ri(rng, 2, 9); return { x, left: [X(a), N(b)], right: [N(a * x + b)] }; },
        () => { const a = ri(rng, 2, 9); return { x, left: [N(b), X(-a)], right: [N(b - a * x)] }; },
        () => {
          const d = ri(rng, 2, 6), q = nz(rng, -8, 8);
          return { x: d * q, left: [X(1, d), N(b)], right: [N(q + b)] };
        },
      ])();
    },
  },

  distribute: {
    easy(rng) {
      const a = ri(rng, 2, 6), b = ri(rng, 1, 9), x = ri(rng, 1, 10);
      return { x, left: [G(a, [X(1), N(b)])], right: [N(a * (x + b))] };
    },
    medium(rng) {
      const a = ri(rng, 2, 7), b = nz(rng, -9, 9), x = nz(rng, -10, 10);
      if (chance(rng, 0.5)) return { x, left: [G(a, [X(1), N(b)])], right: [N(a * (x + b))] };
      const d = nz(rng, -15, 15);
      return { x, left: [G(a, [X(1), N(b)]), N(d)], right: [N(a * (x + b) + d)] };
    },
    hard(rng) {
      const x = nz(rng, -10, 10), b = nz(rng, -9, 9);
      return pick(rng, [
        () => {
          const a = -ri(rng, 1, 6), d = nz(rng, -15, 15);
          return { x, left: [G(a, [X(1), N(b)]), N(d)], right: [N(a * (x + b) + d)] };
        },
        () => {
          const a = ri(rng, 2, 5), m = ri(rng, 2, 4);
          return { x, left: [G(a, [X(m), N(b)])], right: [N(a * (m * x + b))] };
        },
        () => {
          const a = ri(rng, 2, 6), d = ri(rng, 5, 30);
          return { x, left: [N(d), G(-a, [X(1), N(b)])], right: [N(d - a * (x + b))] };
        },
      ])();
    },
  },

  'like-terms': {
    easy(rng) {
      const a = ri(rng, 1, 7), c = ri(rng, 1, 6), b = ri(rng, 1, 15), x = ri(rng, 1, 10);
      return { x, left: [X(a), N(b), X(c)], right: [N((a + c) * x + b)] };
    },
    medium(rng) {
      const x = nz(rng, -10, 10), b = nz(rng, -15, 15);
      if (chance(rng, 0.5)) {
        const c = ri(rng, 1, 6), a = c + ri(rng, 1, 6);
        return { x, left: [X(a), N(b), X(-c)], right: [N((a - c) * x + b)] };
      }
      const a = ri(rng, 1, 6), c = ri(rng, 1, 6), e = nz(rng, -15, 15);
      return { x, left: [X(a), N(b), X(c), N(e)], right: [N((a + c) * x + b + e)] };
    },
    hard(rng) {
      const x = nz(rng, -10, 10);
      return pick(rng, [
        () => {
          const a = nz(rng, -8, 8), c = nz(rng, -8, 8), b = nz(rng, -15, 15), e = nz(rng, -15, 15);
          return { x, left: [X(a), N(b), X(c), N(e)], right: [N((a + c) * x + b + e)] };
        },
        () => {
          // The board example: 3(x − 4) + 2x = 18
          const a = ri(rng, 2, 6), b = nz(rng, -9, 9), c = nz(rng, -5, 5);
          return { x, left: [G(a, [X(1), N(b)]), X(c)], right: [N(a * (x + b) + c * x)] };
        },
        () => {
          const a = ri(rng, 2, 9), c = ri(rng, 1, 9), b = nz(rng, -20, 20), e = nz(rng, -20, 20);
          return { x, left: [N(b), X(a), N(e), X(-c)], right: [N((a - c) * x + b + e)] };
        },
      ])();
    },
  },

  'both-sides': {
    easy(rng) {
      const c = ri(rng, 1, 6), a = c + ri(rng, 1, 5), b = ri(rng, 1, 15), x = ri(rng, 1, 10);
      return { x, left: [X(a), N(b)], right: [X(c), N(a * x + b - c * x)] };
    },
    medium(rng) {
      const x = nz(rng, -10, 10), b = nz(rng, -15, 15);
      let a = ri(rng, 1, 9), c = ri(rng, 1, 9);
      while (c === a) c = ri(rng, 1, 9);
      const d = a * x + b - c * x;
      if (chance(rng, 0.3)) return { x, left: [X(a)], right: [X(c), N(a * x - c * x)] };
      return { x, left: [X(a), N(b)], right: [X(c), N(d)] };
    },
    hard(rng) {
      const x = nz(rng, -10, 10), b = nz(rng, -9, 9);
      return pick(rng, [
        () => {
          const a = ri(rng, 2, 6), c = nz(rng, -9, 9);
          return { x, left: [G(a, [X(1), N(b)])], right: [X(c), N(a * (x + b) - c * x)] };
        },
        () => {
          const a = ri(rng, 2, 6), c = ri(rng, 2, 6), e = nz(rng, -9, 9);
          return { x, left: [G(a, [X(1), N(b)])], right: [G(c, [X(1), N(e)]), N(a * (x + b) - c * (x + e))] };
        },
        () => {
          const a = nz(rng, -9, 9), c = nz(rng, -9, 9), e = nz(rng, -9, 9);
          return { x, left: [X(a), N(b), X(e)], right: [X(c), N((a + e) * x + b - c * x)] };
        },
      ])();
    },
  },
};

// Every number written in a step stays within this size, so the arithmetic stays friendly.
const LIMIT = { easy: 120, medium: 150, hard: 200 };

function numbersIn(items, out = []) {
  for (const it of items) {
    if (it.t === 'g') { out.push(it.k); numbersIn(it.items, out); } else out.push(it.c);
  }
  return out;
}

function acceptable(made, level) {
  const { left, right, x } = made;
  const all = [...numbersIn(left), ...numbersIn(right)];
  if (all.some((n) => n === 0)) return null;
  if (all.some((n) => Math.abs(n) > LIMIT[level])) return null;
  let solved;
  try { solved = solve({ left, right }); } catch { return null; }
  if (solved.answer !== x) return null;
  const written = solved.steps.map((s) => `${s.left.text} ${s.right.text}`).join(' ');
  const big = (written.match(/\d+/g) || []).some((d) => Number(d) > LIMIT[level] * 2);
  if (big) return null;
  return solved;
}

/**
 * Makes an equation of a type and level, never the same text as `avoid`.
 * Returns { left, right, type, level, text, answer, steps }.
 */
export function makeEquation(type = 'mixed', level = 'easy', rng = Math.random, avoid = '') {
  if (!LEVELS.some((l) => l.id === level)) level = 'easy';
  for (let tries = 0; tries < 500; tries++) {
    const t = type === 'mixed' || !MAKERS[type] ? pick(rng, Object.keys(MAKERS)) : type;
    const made = MAKERS[t][level](rng);
    const solved = acceptable(made, level);
    if (!solved) continue;
    const eq = { left: made.left, right: made.right };
    const text = equationText(eq);
    if (text === avoid) continue;
    return { ...eq, type: t, level, text, answer: solved.answer, steps: solved.steps };
  }
  throw new Error('Could not make an equation');
}

export const _test = { rat, collect, tidy };
