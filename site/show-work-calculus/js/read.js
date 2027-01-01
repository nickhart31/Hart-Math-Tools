// Reading what a student types, such as 12x³, −4 sin x or 1/(x ln 2), as the terms of ../../calculus-steps/js/functions.js.
// No DOM, unit tested.
import { TRIG, combineTerms, multiplyOut, negate, valueAt } from '../../calculus-steps/js/functions.js';

const UP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻', '−': '⁻', x: 'ˣ', u: 'ᵘ' };
const DOWN = { ...Object.fromEntries(Object.entries(UP).map(([a, b]) => [b, a])), '⁻': '-' };
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const RAISED = /[⁰¹²³⁴⁵⁶⁷⁸⁹⁻ˣᵘ]/;

/**
 * What is typed, with its exponents raised as they are typed: x^3 is x³, and e^x is eˣ. A digit right after a raised one
 * is raised too, so x^12 is x¹². at is where the cursor is. Returns { text, at }.
 */
export function raise(text, at = text.length) {
  let out = '';
  let to = at;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const last = out.at(-1) ?? '';
    const next = text[i + 1] ?? '';
    if (ch === '^' && /[\d\-−xXuU]/.test(next)) {
      out += UP[next.toLowerCase()];
      if (i < at) to--;
      i++;
      continue;
    }
    // After e² or 2² an x is part of the exponent, and after x² or sec² it isn't.
    const base = out.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻ˣᵘ]+$/, '').at(-1) ?? '';
    const more = RAISED.test(last) && !'ˣᵘ'.includes(last) && (/\d/.test(ch) || (/[xu]/i.test(ch) && /[e\d]/.test(base)));
    out += more ? UP[ch.toLowerCase()] : ch;
  }
  return { text: out, at: Math.max(0, to) };
}

/** A whole number, or null. */
export function readNumber(text) {
  const t = String(text ?? '').replace(/\s/g, '').replace(/−/g, '-');
  return /^[-+]?\d{1,6}$/.test(t) ? Number(t) + 0 : null;
}

const WORDS = [...TRIG, 'ln', 'log'];
function tokens(text) {
  const plain = String(text ?? '').toLowerCase().replace(/−/g, '-').replace(/[·×]/g, '*')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻ˣ]+/g, (s) => `^(${[...s].map((ch) => DOWN[ch]).join('')})`)
    .replace(/[₀-₉]/g, (ch) => SUB.indexOf(ch));
  const out = [];
  for (let rest = plain.trim(); rest; rest = rest.trim()) {
    const m = /^(\d{1,6}|sin|cos|tan|csc|sec|cot|ln|log_?\d{0,2}|[xe()^*/+-])/.exec(rest);
    if (!m) return null;
    out.push(m[0]);
    rest = rest.slice(m[0].length);
  }
  return out;
}
const isNumber = (t) => /^\d+$/.test(t ?? '');
const isWord = (t) => WORDS.some((w) => t?.startsWith(w));

class Unreadable extends Error {}
const fail = () => { throw new Unreadable(); };
const power = (terms, n) => {
  if (terms.length === 1) return [{ k: terms[0].k ** n, fs: n ? terms[0].fs.map((fc) => ({ ...fc, p: fc.p * n })) : [] }];
  if (n < 1 || n > 4) fail();
  let out = terms;
  for (let i = 1; i < n; i++) out = multiplyOut(out, terms);
  return out;
};

/**
 * An expression as { terms, parts }: its terms as they were written, before like terms are combined, and the most numbers that
 * are multiplied in one term, so 3 · 4x³ isn't taken for 12x³. null if it can't be read.
 */
export function readTerms(text) {
  const all = tokens(text);
  if (!all?.length) return null;
  let i = 0;
  let parts = 0;
  const peek = () => all[i];
  const take = (t) => (peek() === t ? Boolean(++i) : false);
  const need = (t) => { if (!take(t)) fail(); };
  // An exponent: a whole number, x, or a number times x.
  function exponent() {
    const paren = take('(');
    const minus = take('-');
    const number = isNumber(peek());
    const n = number ? Number(all[i++]) : 1;
    const x = (paren || !number) && take('x');
    if (!number && !x) fail();
    if (paren) need(')');
    return { n: minus ? -n : n, x };
  }
  function argument() {
    const paren = take('(');
    const t = all[i++];
    if (t !== 'x' && !isNumber(t)) fail();
    if (paren) need(')');
    return t;
  }
  function factor() {
    const t = all[i++];
    if (t === '(') {
      const inner = sum();
      need(')');
      if (!take('^')) return inner;
      const e = exponent();
      if (e.x) fail();
      return power(inner, e.n);
    }
    if (isNumber(t)) {
      if (!take('^')) { count++; return [{ k: Number(t), fs: [] }]; }
      const e = exponent();
      if (e.x) return [{ k: 1, fs: [{ f: 'exp', p: e.n, b: Number(t) }] }];
      count++;
      return [{ k: Number(t) ** e.n, fs: [] }];
    }
    if (t === 'x') {
      if (!take('^')) return [{ k: 1, fs: [{ f: 'x', p: 1 }] }];
      const e = exponent();
      if (e.x) fail();
      return [{ k: 1, fs: e.n ? [{ f: 'x', p: e.n }] : [] }];
    }
    if (t === 'e') {
      need('^');
      const e = exponent();
      if (!e.x) fail();
      return [{ k: 1, fs: [{ f: 'e', p: e.n }] }];
    }
    if (isWord(t)) {
      const log = t.startsWith('log');
      let p = 1;
      if (take('^')) { const e = exponent(); if (e.x) fail(); p = e.n; }
      let b = log ? t.replace(/log_?/, '') : undefined;
      if (log && !b) {
        if (!isNumber(peek())) b = '10'; else b = all[i++];
      }
      const arg = argument();
      if (arg !== 'x') {
        if (t !== 'ln') fail();
        return [{ k: 1, fs: [{ f: 'lnb', p, b: Number(arg) }] }];
      }
      return [{ k: 1, fs: [log ? { f: 'log', p, b: Number(b) } : { f: t, p }] }];
    }
    return fail();
  }
  let count = 0;
  function product() {
    const was = count;
    count = 0;
    let out = factor();
    for (;;) {
      if (take('/')) {
        const by = factor();
        if (by.length !== 1 || !by[0].k) fail();
        out = multiplyOut(out, power(by, -1));
      } else if (take('*') || (peek() && !['+', '-', ')', '^'].includes(peek()))) out = multiplyOut(out, factor());
      else break;
    }
    parts = Math.max(parts, count);
    count = was;
    return out;
  }
  function sum() {
    const first = take('-') ? negate(product()) : (take('+'), product());
    const out = [...first];
    for (;;) {
      if (take('+')) out.push(...(take('-') ? negate(product()) : product()));
      else if (take('-')) out.push(...(take('-') ? product() : negate(product())));
      else return out;
    }
  }
  try {
    const terms = sum();
    return i === all.length ? { terms, parts } : null;
  } catch (e) {
    if (e instanceof Unreadable) return null;
    throw e;
  }
}

const AT = [0.37, 0.81, 1.23, 2.05, 2.9];
/** What a typed expression is compared to another one: the number k when it is always k times it, or NaN. */
export function timesAs(got, want) {
  const all = AT.map((x) => [valueAt(got, x), valueAt(want, x)]);
  if (all.every(([a, b]) => Math.abs(b) < 1e-9 && Math.abs(a) < 1e-9)) return 1;
  const ks = all.map(([a, b]) => a / b);
  return ks.every((k) => Math.abs(k - ks[0]) < 1e-6 * Math.max(1, Math.abs(ks[0]))) ? ks[0] : NaN;
}
/** Whether two expressions are always equal, however they are written: sin x/cos x is tan x. */
export const isSame = (a, b) => Math.abs(timesAs(a, b) - 1) < 1e-7;
/** The number in front when an expression is a single term, or null. */
export function numberIn(terms) {
  const all = combineTerms(terms);
  return !all.length ? 0 : all.length === 1 && Number.isInteger(all[0].k) ? all[0].k : null;
}
