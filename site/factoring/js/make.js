// Makes quadratics that factor with whole numbers. No DOM, unit tested.
import { factors, gcd, multiply } from './factor.js';

/** The kinds of problem, as the settings list them. */
export const KINDS = {
  one: 'x² has no number in front', common: 'A common factor, then no number in front',
  lead: 'A number in front that stays', both: 'A common factor, and a number in front that stays',
};
export const SIGNS = { plus: 'All positive', mixed: 'Positive and negative' };

/** Settings read from storage, with anything missing or odd put right. */
export function readChoices(s = {}) {
  const kinds = Object.keys(KINDS).filter((k) => s.kinds?.includes?.(k));
  return { kinds: kinds.length ? kinds : ['one', 'common', 'lead'], signs: SIGNS[s.signs] ? s.signs : 'mixed' };
}

const MOST = 72; // the biggest number to find factor pairs of
/** A quadratic of one of the chosen kinds. not: the last one, so it doesn't come twice in a row. */
export function makeQuadratic({ kinds, signs }, random = Math.random, not = null) {
  const int = (from, to) => from + Math.floor(random() * (to - from + 1));
  const kind = kinds[int(0, kinds.length - 1)];
  const lead = kind === 'lead' || kind === 'both';
  for (;;) {
    const [m, n] = lead ? [int(2, 4), int(1, 3)] : [1, 1];
    const [p, q] = [0, 0].map(() => int(1, lead ? 6 : 10) * (signs === 'mixed' && random() < 0.5 ? -1 : 1));
    const poly = multiply({ x: m, n: p }, { x: n, n: q });
    const size = Math.abs(poly.a * poly.c);
    if (gcd(m, p) > 1 || gcd(n, q) > 1 || size < 4 || size > MOST) continue;
    const g = kind === 'common' || kind === 'both' ? int(2, 6) : 1;
    const out = { a: poly.a * g, b: poly.b * g, c: poly.c * g };
    if (!not || out.a !== not.a || out.b !== not.b || out.c !== not.c) return out;
  }
}

/** A quadratic from the address, as in ?q=2,7,3 for 2x² + 7x + 3. Null if it can't be used here. */
export function fromAddress(search) {
  const [a, b, c, ...more] = (new URLSearchParams(search).get('q') ?? '').split(',').map((n) => (/^\s*-?\d{1,4}\s*$/.test(n) ? Number(n) : NaN));
  const poly = { a, b, c };
  return !more.length && [a, b, c].every(Number.isInteger) && a > 0 && factors(poly) ? poly : null;
}
