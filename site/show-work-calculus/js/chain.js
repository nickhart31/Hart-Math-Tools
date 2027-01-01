// The chain rule: making a function inside another one, and writing it. No DOM, unit tested.
//
// A function of a function is { t, inner }: t is a term of Calculus Steps' functions.js whose x stands for the inside, u, and
// inner is the inside as terms. So 3(2x + 1)⁵ is t = 3x⁵ with inner = 2x + 1.
import { TRIG, term } from '../../calculus-steps/js/functions.js';

const MINUS = '−';
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const lift = (n, digits) => [...String(n)].map((d) => digits[d]).join('');

/** Text or HTML about x, with u instead: 15x⁴ is 15u⁴, and eˣ is eᵘ. */
export const inU = (s) => s.replace(/(?<![a-zA-Z])x(?![a-zA-Z])/g, 'u').replace(/ˣ/g, 'ᵘ');
/** What is typed with u, as if it was typed with x. */
export const fromU = (s) => s.replace(/u/gi, 'x').replace(/ᵘ/g, 'ˣ');

const FRAC = (top, bottom) => `<span class="es-frac es-bigfrac"><span>${top}</span><span>${bottom}</span></span>`;
const isWord = (f) => ['ln', 'log', 'lnb', ...TRIG].includes(f);

/**
 * Writes t with something in place of u, as { text, html }. inside(i) is what goes in the i-th place, as { text, html, raised }
 * (raised is for an exponent, when it isn't a plain sup). lead is what is in front, as { text, html }, instead of the number in t.
 * mark(part, html) can wrap the function's name ('f') or the exponent ('p').
 */
export function compose(t, inside, lead = null, mark = (part, html) => html) {
  let place = 0;
  const one = (fc, alone) => {
    if (fc.f === 'lnb') return { text: `ln ${fc.b}`, html: `ln ${fc.b}` };
    const u = inside(place++);
    const p = Math.abs(fc.p);
    const both = (make) => ({ text: make(u.text, p === 1 ? '' : lift(p, SUP), 'text'), html: make(u.html, p === 1 ? '' : `<sup>${fc.f === 'x' ? mark('p', p) : p}</sup>`, 'html') });
    if (fc.f === 'x') return both((q, e) => (alone ? q : `(${q})${e}`));
    if (fc.f === 'e' || fc.f === 'exp') {
      const base = fc.f === 'e' ? 'e' : fc.b;
      return { text: `${base}^(${u.text})`, html: mark('f', base) + (u.raised ?? `<sup>${u.html}</sup>`) };
    }
    if (fc.f === 'log') return both((q, e, as) => `${as === 'text' ? `log${lift(fc.b, SUB)}` : mark('f', `log<sub>${fc.b}</sub>`)}(${q})`);
    return both((q, e, as) => `${as === 'text' ? fc.f : mark('f', fc.f)}${e}(${q})`);
  };
  const size = Math.abs(t.k);
  const top = t.fs.filter((fc) => fc.p > 0);
  const bottom = t.fs.filter((fc) => fc.p < 0);
  const front = lead ?? { text: (t.k < 0 ? MINUS : '') + (size === 1 && top.length ? '' : size), html: (t.k < 0 ? MINUS : '') + (size === 1 && top.length ? '' : size) };
  const put = (list, start, alone = false) => list.reduce((out, fc) => {
    const w = one(fc, alone);
    const bare = ['', MINUS].includes(out.text);
    const gap = bare ? '' : isWord(fc.f) ? ' ' : fc.f === 'exp' ? '·' : '';
    return { text: out.text + gap + w.text, html: out.html + gap + w.html };
  }, start);
  const over = put(top, front);
  if (!bottom.length) return over;
  const under = put(bottom, { text: '', html: '' }, bottom.length === 1);
  // A minus from the number goes in front of the whole fraction.
  const neg = !lead && t.k < 0 ? MINUS : '';
  return { text: `${neg}(${over.text.slice(neg.length)})/(${under.text})`, html: neg + FRAC(over.html.slice(neg.length), under.html) };
}

// ---- Making one ----

const ri = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
const pick = (rng, list) => list[Math.floor(rng() * list.length)];
const sign = (rng) => (rng() < 0.5 ? -1 : 1);
const BASES = [2, 3, 5, 10];
const plain = (rng, kind, k) => term(k, kind, 1, kind === 'exp' || kind === 'log' ? pick(rng, BASES) : undefined);
const GROWS = ['e', 'exp'];
const LOGS = ['ln', 'log'];

/** A function inside another one, { t, inner }. functions are the kinds to use. x is for a power of the inside. */
export function makeChain(level, functions, rng) {
  const outside = pick(rng, functions);
  const k = level === 'easy' ? 1 : ri(rng, 2, 5) * sign(rng);
  const t = outside === 'x' ? term(k, 'x', ri(rng, 3, 5)) : plain(rng, outside, k);
  // The inside of a log stays above 0.
  const s = () => (LOGS.includes(outside) ? 1 : sign(rng));
  // sin(3x) is fine, but (3x)⁴ isn't a chain rule problem, and ln(3x) has an easier way.
  const two = outside === 'x' || LOGS.includes(outside) || rng() < 0.5;
  const end = () => (two ? [term(ri(rng, 1, 9) * s(), 'const')] : []);
  if (level === 'easy') return { t, inner: [term(ri(rng, 2, 6), 'x', 1), ...end()] };
  if (level === 'medium') return { t, inner: [term(ri(rng, 1, 4), 'x', ri(rng, 2, 3)), ...end()] };
  // (eˣ)³ is just e³ˣ, and a power of sec x would multiply with the sec x in its own derivative.
  const fits = functions.filter((f) => f !== 'x' && f !== outside && !(outside === 'x' && [...GROWS, 'sec', 'csc'].includes(f)) && !(GROWS.includes(outside) && GROWS.includes(f)) && !(LOGS.includes(outside) && !GROWS.includes(f)) && !(LOGS.includes(f) && GROWS.includes(outside)));
  if (fits.length && rng() < 0.6) {
    const f = pick(rng, fits);
    return { t, inner: [plain(rng, f, 1), ...(LOGS.includes(outside) ? [term(ri(rng, 1, 9), 'const')] : [])] };
  }
  return { t, inner: [term(ri(rng, 1, 3), 'x', 2), term(ri(rng, 2, 7) * s(), 'x', 1)] };
}
