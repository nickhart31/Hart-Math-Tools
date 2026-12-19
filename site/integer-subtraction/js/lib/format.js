// How numbers are written in the app: a true minus sign, and parentheses by a setting.

/** A number with a true minus sign: −5. */
export const show = (n) => (n < 0 ? `−${-n}` : String(n));

/**
 * A number as it appears in a problem: in parentheses when it is negative ('negatives'),
 * always ('all'), or never ('none').
 */
export const term = (n, parens = 'negatives') =>
  (parens === 'all' || (parens === 'negatives' && n < 0) ? `(${show(n)})` : show(n));

/**
 * A typed answer as a whole number, or null when it isn't one. Accepts −, – or - for a negative
 * and a leading + on a positive.
 */
export function parseAnswer(text) {
  const raw = String(text).trim().replace(/^[−–]/, '-').replace(/^\+/, '');
  return /^-?\d+$/.test(raw) ? Number(raw) : null;
}
