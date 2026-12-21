// Calculus Steps: the kinds of function a calculus problem can use (powers of x, logarithms,
// exponentials and the six trig functions), with the algebra to multiply, combine, differentiate,
// evaluate and write them. No DOM here, so the tests can run it in Node. Derivatives use it now;
// integrals can use the same list and the same writing.
//
// A term is { k, fs }: an integer k times a product of factors. A factor is { f, p, b? }:
//   x    x^p            e    (eˣ)^p, written e^(px)      exp  (bˣ)^p, base b
//   ln   (ln x)^p       log  (log_b x)^p                 sin, cos, tan, csc, sec, cot: (sin x)^p
//   lnb  (ln b)^p, a constant (as in the derivative of bˣ)
// A negative p puts the factor in the bottom of a fraction: x^-1 is 1/x.
// An expression is a list of terms, added up, in the order they are written.

/** The kinds of function, in the order they are offered. */
export const FUNCTION_TYPES = [
  { id: 'x', label: 'Powers of x', sample: 'xⁿ' },
  { id: 'ln', label: 'Natural log', sample: 'ln x' },
  { id: 'log', label: 'Logarithms', sample: 'log_b x' },
  { id: 'e', label: 'e to the x', sample: 'eˣ' },
  { id: 'exp', label: 'Exponentials', sample: 'bˣ' },
  { id: 'sin', label: 'Sine', sample: 'sin x' },
  { id: 'cos', label: 'Cosine', sample: 'cos x' },
  { id: 'tan', label: 'Tangent', sample: 'tan x' },
  { id: 'csc', label: 'Cosecant', sample: 'csc x' },
  { id: 'sec', label: 'Secant', sample: 'sec x' },
  { id: 'cot', label: 'Cotangent', sample: 'cot x' },
];
export const TRIG = ['sin', 'cos', 'tan', 'csc', 'sec', 'cot'];

const MINUS = '\u2212';
const PRIME = '\u2032';
const VAR = '<i class="es-var">x</i>';
const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', x: 'ˣ' };
const SUB = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
const num = (n) => (n < 0 ? MINUS + Math.abs(n) : String(n));
const supText = (s) => String(s).split('').map((ch) => SUP[ch] ?? ch).join('');
const subText = (s) => String(s).split('').map((ch) => SUB[ch] ?? ch).join('');
const supHtml = (s) => `<sup>${String(s).replace(/-/g, MINUS).replace(/x/g, VAR)}</sup>`;

// ---- Making terms ----

const F = (f, p = 1, b) => (b === undefined ? { f, p } : { f, p, b });
/** k times one function: term(3, 'sin'), term(2, 'x', 4) for 2x⁴, term(5, 'exp', 1, 2) for 5·2ˣ. */
export function term(k, f, p = 1, b) {
  if (f === 'x' && p === 0) return { k, fs: [] };
  if (f === 'const') return { k, fs: [] };
  return { k, fs: [F(f, p, b)] };
}
/** A polynomial written as [c, e] pairs, as terms. */
export const fromPoly = (terms) => terms.map(([c, e]) => term(c, 'x', e));

// ---- Algebra ----

// sec x tan x and csc x cot x, the way they are usually written.
const ORDER = ['x', 'e', 'exp', 'ln', 'log', 'sin', 'cos', 'sec', 'csc', 'tan', 'cot', 'lnb'];
const keyOf = (fc) => fc.f + (fc.b ?? '');
const sortFs = (fs) => fs.slice().sort((a, b) => ORDER.indexOf(a.f) - ORDER.indexOf(b.f) || (a.b ?? 0) - (b.b ?? 0));
const sig = (t) => sortFs(t.fs).map((fc) => `${keyOf(fc)}^${fc.p}`).join('*');

/** One term times another: like factors add their powers. */
export function times(a, b) {
  const by = new Map();
  for (const fc of [...a.fs, ...b.fs]) {
    const k = keyOf(fc);
    const had = by.get(k);
    by.set(k, had ? { ...had, p: had.p + fc.p } : { ...fc });
  }
  return { k: a.k * b.k, fs: sortFs([...by.values()].filter((fc) => fc.p !== 0)) };
}
/** Every term of a times every term of b, in order, before like terms are combined. */
export function multiplyOut(a, b) {
  const out = [];
  for (const s of a) for (const t of b) out.push(times(s, t));
  return out;
}
/** Adds up like terms and drops zeros, keeping the order each kind first shows up in. */
export function combineTerms(terms) {
  const by = new Map();
  for (const t of terms) {
    const s = sig(t);
    const had = by.get(s);
    by.set(s, had ? { ...had, k: had.k + t.k } : { k: t.k, fs: sortFs(t.fs) });
  }
  const out = [...by.values()].filter((t) => t.k !== 0);
  // A polynomial is written from the highest power down.
  const pow = (t) => (t.fs.length === 0 ? 0 : t.fs.length === 1 && t.fs[0].f === 'x' ? t.fs[0].p : null);
  if (out.every((t) => pow(t) !== null)) out.sort((a, b) => pow(b) - pow(a));
  return out;
}
export const negate = (terms) => terms.map((t) => ({ ...t, k: -t.k }));

/** The value of one factor at x. */
function factorValue(fc, x) {
  const v = {
    x: () => x, e: () => Math.E ** x, exp: () => fc.b ** x, ln: () => Math.log(x), log: () => Math.log(x) / Math.log(fc.b),
    sin: () => Math.sin(x), cos: () => Math.cos(x), tan: () => Math.tan(x),
    csc: () => 1 / Math.sin(x), sec: () => 1 / Math.cos(x), cot: () => 1 / Math.tan(x), lnb: () => Math.log(fc.b),
  }[fc.f]();
  return v ** fc.p;
}
/** The value of an expression at x. */
export function valueAt(terms, x) {
  return terms.reduce((s, t) => s + t.fs.reduce((v, fc) => v * factorValue(fc, x), t.k), 0);
}

// The derivative of each function (p = 1, or any power of x), as terms with k = 1.
const D = {
  e: () => [term(1, 'e')],
  exp: (b) => [{ k: 1, fs: [F('exp', 1, b), F('lnb', 1, b)] }],
  ln: () => [term(1, 'x', -1)],
  log: (b) => [{ k: 1, fs: [F('x', -1), F('lnb', -1, b)] }],
  sin: () => [term(1, 'cos')],
  cos: () => [term(-1, 'sin')],
  tan: () => [term(1, 'sec', 2)],
  cot: () => [term(-1, 'csc', 2)],
  sec: () => [{ k: 1, fs: [F('sec'), F('tan')] }],
  csc: () => [{ k: -1, fs: [F('csc'), F('cot')] }],
};
/** The derivative of one plain function (no coefficient): (sin x)′ = cos x, (x⁴)′ = 4x³. */
export function deriveOne(fc) {
  if (fc.f === 'x') return fc.p === 0 ? [] : [term(fc.p, 'x', fc.p - 1)];
  if (fc.p !== 1 || !D[fc.f]) throw new Error(`No rule for ${fc.f}^${fc.p}`);
  return D[fc.f](fc.b);
}
/** The derivative of an expression whose terms are each k times one function. */
export function deriveTerms(terms) {
  const out = [];
  for (const t of terms) {
    if (t.fs.length === 0) continue; // a number alone
    if (t.fs.length !== 1) throw new Error('Only one function per term');
    for (const d of deriveOne(t.fs[0])) out.push({ k: t.k * d.k, fs: d.fs });
  }
  return combineTerms(out);
}

// ---- Writing ----

const isWord = (f) => ['ln', 'log', 'lnb', ...TRIG].includes(f);
// One factor with its power taken as positive: x², sin²x, eˣ, 2ˣ, log₃ x, ln 2.
function writeFactor(fc, p = Math.abs(fc.p)) {
  switch (fc.f) {
    case 'x': return p === 1 ? { text: 'x', html: VAR } : { text: 'x' + supText(p), html: VAR + supHtml(p) };
    case 'e': return { text: 'e' + supText(p === 1 ? 'x' : `${p}x`), html: 'e' + supHtml(p === 1 ? 'x' : `${p}x`) };
    case 'exp': return { text: fc.b + supText(p === 1 ? 'x' : `${p}x`), html: fc.b + supHtml(p === 1 ? 'x' : `${p}x`) };
    case 'ln': return p === 1 ? { text: 'ln x', html: `ln ${VAR}` } : { text: `(ln x)${supText(p)}`, html: `(ln ${VAR})${supHtml(p)}` };
    case 'log': {
      const w = { text: `log${subText(fc.b)} x`, html: `log<sub>${fc.b}</sub> ${VAR}` };
      return p === 1 ? w : { text: `(${w.text})${supText(p)}`, html: `(${w.html})${supHtml(p)}` };
    }
    case 'lnb': return p === 1 ? { text: `ln ${fc.b}`, html: `ln ${fc.b}` } : { text: `(ln ${fc.b})${supText(p)}`, html: `(ln ${fc.b})${supHtml(p)}` };
    default: // trig
      return p === 1 ? { text: `${fc.f} x`, html: `${fc.f} ${VAR}` } : { text: `${fc.f}${supText(p)}x`, html: `${fc.f}${supHtml(p)} ${VAR}` };
  }
}
// Factors side by side: 3x² sin x, 2ˣ ln 2. A word (sin, ln, log) gets a space before it.
function writeFactors(fs, lead = '') {
  let text = lead;
  let html = lead;
  let lastWord = false;
  for (const fc of sortFs(fs)) {
    const w = writeFactor(fc);
    // 5·2ˣ and x·2ˣ, so the base 2 doesn't run into what is before it.
    const gap = text && (isWord(fc.f) || lastWord) ? ' ' : text && fc.f === 'exp' ? '·' : '';
    text += gap + w.text;
    html += gap + w.html;
    lastWord = isWord(fc.f);
  }
  return { text, html };
}
function frac(top, bottom, big = false) {
  return `<span class="es-frac${big ? ' es-bigfrac' : ''}"><span>${top}</span><span>${bottom}</span></span>`;
}
/** One term, without its sign: { neg, text, html }. Factors with a negative power go on the bottom. */
export function writeTerm(t) {
  const a = Math.abs(t.k);
  const top = t.fs.filter((fc) => fc.p > 0);
  const bottom = t.fs.filter((fc) => fc.p < 0);
  const lead = a === 1 && top.length ? '' : String(a);
  const n = writeFactors(top, lead);
  if (!bottom.length) return { neg: t.k < 0, ...n };
  const d = writeFactors(bottom);
  const many = bottom.length > 1;
  return { neg: t.k < 0, text: `${n.text}/${many ? `(${d.text})` : d.text}`, html: frac(n.html, d.html) };
}
/** An expression, such as "3x² + 2 sin x − 4/x". */
export function writeTerms(terms) {
  if (!terms.length) return { text: '0', html: '0' };
  let text = '';
  let html = '';
  terms.forEach((t, i) => {
    const w = writeTerm(t);
    const sign = i === 0 ? (w.neg ? MINUS : '') : w.neg ? ` ${MINUS} ` : ' + ';
    text += sign + w.text;
    html += sign + w.html;
  });
  return { text, html };
}

/** The rule for the derivative of one kind of function, written as a line: (sin x)′ = cos x. */
export function derivativeRule(f, b = 2) {
  if (f === 'x') return null; // the power rule line is written by derivatives.js
  const fc = F(f, 1, f === 'exp' || f === 'log' ? 'b' : undefined);
  const base = writeFactor(fc);
  const ruleTerms = {
    exp: { text: 'bˣ ln b', html: `<i>b</i>${supHtml('x')} ln <i>b</i>` },
    log: { text: '1/(x ln b)', html: frac('1', `${VAR} ln <i>b</i>`) },
  }[f] || writeTerms(D[f](b));
  const left = f === 'exp'
    ? { text: `(bˣ)${PRIME}`, html: `(<i>b</i>${supHtml('x')})${PRIME}` }
    : f === 'log'
      ? { text: `(log_b x)${PRIME}`, html: `(log<sub><i>b</i></sub> ${VAR})${PRIME}` }
      : { text: `(${base.text})${PRIME}`, html: `(${base.html})${PRIME}` };
  return { left, right: ruleTerms };
}

/** Words for a function, for Delta's hints. */
export const FUNCTION_WORDS = {
  x: 'a power of x', ln: 'ln x', log: 'a logarithm', e: 'eˣ', exp: 'an exponential',
  sin: 'sin x', cos: 'cos x', tan: 'tan x', csc: 'csc x', sec: 'sec x', cot: 'cot x',
};
export { num as writeNumber };
