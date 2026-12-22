// Terms: exact numbers and the terms built from them, shared by Equation Steps and Showing Work.
// No DOM, unit tested.
//
// A number is a fraction { p, q, d }. d means "write it as a decimal": it passes from the numbers in
// a problem to everything worked out from them, so 0.5 · 3 is written 1.5 and 1/2 · 3 is written 3/2.
//
// A term is { k, v }: the number v times the letters k. k is 'n' for a plain number, or letters in
// order, with any the term is divided by after a slash: 'x', 'ab', 'c/a', '/a'. Two terms are like
// terms when their k is the same. (So n and g can't be used as variables.)
// A group is { k: 'g', v, m, items }: v times the letters m, times (items).

export const MINUS = '\u2212';

// ---- Numbers ----

const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
export const lcm = (a, b) => (a / gcd(a, b)) * b;
export function rat(p, q = 1, d = false) {
  if (q < 0) { p = -p; q = -q; }
  const g = gcd(p, q);
  return { p: p / g + 0, q: q / g, d };
}
const either = (a, b) => Boolean(a.d || b.d);
export const add = (a, b) => rat(a.p * b.q + b.p * a.q, a.q * b.q, either(a, b));
export const mul = (a, b) => rat(a.p * b.p, a.q * b.q, either(a, b));
export const div = (a, b) => rat(a.p * b.q, a.q * b.p, either(a, b));
export const neg = (a) => rat(-a.p, a.q, a.d);
export const same = (a, b) => a.p === b.p && a.q === b.q;

/** How many decimal places a number needs, or -1 if it goes on forever (or past 6 places). */
export function places({ q }) {
  for (let k = 0; k <= 6; k++) if (10 ** k % q === 0) return k;
  return -1;
}
// A number without its sign, as { top, den }. den is 1 for whole numbers and decimals.
function split(v) {
  const p = Math.abs(v.p);
  const k = v.d ? places(v) : -1;
  return k >= 0 ? { top: ((p * 10 ** k) / v.q / 10 ** k).toFixed(k), den: 1 } : { top: String(p), den: v.q };
}
export function numberText(v) {
  const { top, den } = split(v);
  return (v.p < 0 ? MINUS : '') + (den === 1 ? top : `${top}/${den}`);
}

// ---- Letters ----

function powers(k) {
  const out = {};
  if (k === 'n') return out;
  k.split('/').forEach((part, i) => {
    for (const [, letter, e] of part.matchAll(/([a-z])(?:\^(\d+))?/gi)) out[letter] = (i ? -1 : 1) * Number(e ?? 1);
  });
  return out;
}
function lettersOf(pow) {
  const part = (sign) => Object.keys(pow).filter((l) => pow[l] * sign > 0).sort()
    .map((l) => (Math.abs(pow[l]) > 1 ? `${l}^${Math.abs(pow[l])}` : l)).join('');
  const den = part(-1);
  return part(1) + (den ? `/${den}` : '') || 'n';
}
function joinLetters(a, b, sign) {
  const pow = powers(a);
  for (const [l, e] of Object.entries(powers(b))) pow[l] = (pow[l] ?? 0) + sign * e;
  return lettersOf(pow);
}
export const hasLetter = (k, letter) => k !== 'g' && letter in powers(k);

// ---- Terms ----

// 0x and 0 are both written 0.
export const makeTerm = (k, v) => (v.p === 0 ? { k: 'n', v } : { k, v });
export const term = (k, p, q = 1) => ({ k, v: rat(p, q) });
export const isZero = (t) => t.v.p === 0;
export const sameTerm = (a, b) => a.k === b.k && same(a.v, b.v);
export const timesTerm = (a, b) => makeTerm(joinLetters(a.k, b.k, 1), mul(a.v, b.v));
export const overTerm = (a, b) => makeTerm(joinLetters(a.k, b.k, -1), div(a.v, b.v));
export const minusTerm = (t) => ({ ...t, v: neg(t.v) });
/** The number and letters in front of a group, as a term. */
export const factorOf = (g) => ({ k: g.m ?? 'n', v: g.v });
/** A group with a different factor. */
export const withFactor = (g, f) => ({ ...g, v: f.v, m: f.k });
export const isOne = (t) => t.k === 'n' && t.v.p === 1 && t.v.q === 1;

/** The top and the bottom of a term, each a term with nothing divided. */
export function topAndBottom(t) {
  const [top, den = ''] = t.k === 'n' ? ['n'] : t.k.split('/');
  const whole = t.v.d && places(t.v) >= 0;
  return [
    { k: top || 'n', v: whole ? t.v : rat(t.v.p, 1, t.v.d) },
    { k: den || 'n', v: rat(whole ? 1 : t.v.q, 1, t.v.d) },
  ];
}

/** Adds up like terms: the ones with `first` in them come first, then the rest in order. */
export function collect(terms, first) {
  const out = [];
  for (const t of terms) {
    const at = out.findIndex((o) => o.k === t.k);
    if (at < 0) out.push(t);
    else out[at] = { k: t.k, v: add(out[at].v, t.v) };
  }
  const live = out.filter((t) => !isZero(t));
  if (!live.length) return [{ k: 'n', v: rat(0) }];
  return [...live.filter((t) => hasLetter(t.k, first)), ...live.filter((t) => !hasLetter(t.k, first))];
}

/** Multiplies every group out. */
export function expand(items) {
  return items.flatMap((t) => (t.k === 'g' ? expand(t.items).map((inner) => timesTerm(factorOf(t), inner)) : [t]));
}

/** Every letter in a list of terms, in the order they come. */
export function lettersIn(items) {
  const all = items.flatMap((t) => (t.k === 'g' ? [...lettersIn([factorOf(t)]), ...lettersIn(t.items)] : Object.keys(powers(t.k))));
  return [...new Set(all)];
}

// ---- Writing ----

const SUP = '\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079';
const plain = {
  letter: (l) => l,
  frac: (top, den) => `${top}/${/^(\d+|[a-z])$/i.test(den) ? den : `(${den})`}`,
  parens: true, // a fraction in front of a group goes in parentheses: (1/2)(x + 6)
};
/** Writes in HTML. letter(l) and frac(top, den) are the page's own ways to write those. */
export const htmlStyle = (letter, frac) => ({ letter, frac, parens: false });

function writeLetters(k, style) {
  return [...k.matchAll(/([a-z])(?:\^(\d+))?/gi)]
    .map(([, l, e]) => style.letter(l) + (e ? [...e].map((n) => SUP[n]).join('') : '')).join('');
}

/** Writes a term without its sign. one: write 1x instead of x. */
export function termBody(t, style = plain, one = false) {
  if (t.k === 'g') {
    const f = factorOf(t);
    const coef = isOne({ ...f, v: rat(Math.abs(f.v.p), f.v.q) }) ? '' : termBody(f, style);
    const wrap = style.parens && coef.includes('/');
    return `${wrap ? `(${coef})` : coef}(${sideText(t.items, style)})`;
  }
  const [topKey, denKey = ''] = t.k === 'n' ? [''] : t.k.split('/');
  const { top, den } = split(t.v);
  const up = (top === '1' && topKey && !one ? '' : top) + writeLetters(topKey, style);
  const down = (den === 1 && denKey ? '' : String(den)) + writeLetters(denKey, style);
  return down === '1' ? up : style.frac(up, down);
}
export function termText(t, first = true, style = plain) {
  const body = termBody(t, style, t.one);
  if (first) return (t.v.p < 0 ? MINUS : '') + body;
  return (t.v.p < 0 ? `${MINUS} ` : '+ ') + body;
}
export const sideText = (terms, style = plain) => terms.map((t, i) => termText(t, i === 0, style)).join(' ');

/** An answer such as c/a − b/a written over one denominator, (c − b)/a, or '' if that is no help. */
export function overOne(terms) {
  if (terms.length < 2 || terms.some((t) => t.v.d)) return '';
  const pow = {};
  let q = 1;
  for (const t of terms) {
    q = lcm(q, t.v.q);
    for (const [l, e] of Object.entries(powers(t.k))) if (e < 0) pow[l] = Math.max(pow[l] ?? 0, -e);
  }
  const den = { k: lettersOf(pow), v: rat(q) };
  if (isOne(den)) return '';
  return plain.frac(`(${sideText(terms.map((t) => timesTerm(t, den)))})`, termBody(den));
}

// ---- Reading what was typed ----

export const clean = (s) => String(s ?? '').replace(/[\u2212\u2013\u2014]/g, '-').replace(/\s/g, '').replace(/\u00b2/g, '^2').replace(/\u00b3/g, '^3');

// 12, 0.5, x, 3ab or 2a^2, or null.
function readPart(s, vars) {
  const m = /^(\d{0,7})(\.\d{0,4})?((?:[a-z](?:\^\d)?)*)$/i.exec(s);
  if (!m || s === '' || m[2] === '.' && !m[1]) return null;
  const pow = {};
  for (const [, typed, e] of m[3].matchAll(/([a-z])(?:\^(\d))?/gi)) {
    const letter = vars.find((v) => v.toLowerCase() === typed.toLowerCase());
    if (!letter || letter in pow || e === '0') return null;
    pow[letter] = Number(e ?? 1);
  }
  const after = (m[2] ?? '').slice(1);
  const v = m[1] || after ? rat(Number(m[1] + after), 10 ** after.length, Boolean(m[2])) : rat(1);
  return { k: lettersOf(pow), v };
}

/**
 * Reads one typed term, such as −11x, 0.5x, 2x/3, (2/3)x or c/(3a), as a list of what it could mean:
 * none if it isn't a term, and two for something like 5/3a, which can be (5/3)a or 5/(3a).
 */
export function readings(text, vars = ['x'], target = vars[0]) {
  const [, sign, body] = /^([+-]?)(.*)$/.exec(clean(text));
  const signed = (list) => list.filter(Boolean).map((t) => makeTerm(t.k, sign === '-' ? neg(t.v) : t.v));
  const over = (a, b) => (a && b && !isZero(b) ? overTerm(a, b) : null);

  const front = /^\(([^()/]+)\/([^()/]+)\)([a-z^\d]*)$/i.exec(body); // (2/3)x
  if (front) {
    const coef = over(readPart(front[1], vars), readPart(front[2], vars));
    const rest = front[3] ? /^\d/.test(front[3]) ? null : readPart(front[3], vars) : { k: 'n', v: rat(1) };
    return signed([coef && rest && timesTerm(coef, rest)]);
  }
  const m = /^([^()/]+)(?:\/(?:([^()/]+)|\(([^()/]+)\)))?$/.exec(body);
  if (!m) return [];
  const top = readPart(m[1], vars);
  if (!top || (m[2] ?? m[3]) === undefined) return signed([top]);
  const den = readPart(m[2] ?? m[3], vars);
  const whole = over(top, den);
  if (!whole || m[3] || !/^[\d.]+[a-z]/i.test(m[2])) return signed([whole]);
  const front2 = timesTerm(over(top, { k: 'n', v: den.v }), { k: den.k, v: rat(1) });
  if (hasLetter(den.k, target)) return signed([front2]);
  return signed(top.k === 'n' ? [front2, whole] : [whole, front2]);
}
/** The likeliest reading of a typed term, or null. */
export const parseTerm = (text, vars, target) => readings(text, vars, target)[0] ?? null;
