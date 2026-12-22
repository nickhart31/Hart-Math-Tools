// Reading and checking typed answers. No DOM. Numbers are exact fractions (BigInt), so
// -11/5, -2 1/5 and -2.2 are the same answer.

function gcd(a, b) {
  while (b) [a, b] = [b, a % b];
  return a < 0n ? -a : a;
}

function fraction(n, d) {
  if (d < 0n) { n = -n; d = -d; }
  const g = gcd(n, d) || 1n;
  return { n: n / g, d: d / g };
}

const same = (a, b) => a.n === b.n && a.d === b.d;

function tidy(text) {
  return String(text).normalize('NFKC')
    .replace(/[\u2212\u2012-\u2015]/g, '-') // minus signs and dashes
    .replace(/\u2044/g, '/') // the slash in ½
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Reads a number: 12, 2,520, -2.2, 3/4, -2 1/5. Returns null when it isn't one, or
 * { value, places, digits, open }: for a decimal, how many places and significant digits were
 * typed, and whether it trailed off with "..." (places is null for whole numbers and fractions).
 */
export function parseNumber(text, units = []) {
  // ½ becomes "1/2", so 9½ needs its space put back before that happens.
  let s = tidy(String(text).replace(/(\d)([¼-¾⅐-⅞])/g, '$1 $2')).toLowerCase();
  if (s.length > 40) return null;
  s = s.replace(/^[a-z][a-z+/ ]*=\s*/, ''); // "x = 4", "a + b + c = 4"
  for (const unit of units) {
    if (s.endsWith(unit) && /[\d. ]$/.test(s.slice(0, -unit.length))) {
      s = s.slice(0, -unit.length).trim();
      break;
    }
  }
  s = s.replace(/^([+-]) /, '$1');
  if (/^[+-]?\d{1,3}(,\d{3})+(?!\d)/.test(s)) s = s.replace(/,(?=\d{3})/g, '');

  let m = /^([+-]?)(\d*)(?:\.(\d*?))?(\.{3})?$/.exec(s);
  if (m && (m[2] || m[3])) {
    const [, sign, whole, decimals = '', dots] = m;
    const n = BigInt(whole + decimals);
    return {
      value: fraction(sign === '-' ? -n : n, 10n ** BigInt(decimals.length)),
      places: decimals.length || null,
      digits: (whole + decimals).replace(/^0+/, '').length,
      open: Boolean(dots),
    };
  }
  m = /^([+-]?)(?:(\d+) )?(\d+) ?\/ ?(-?\d+)$/.exec(s);
  if (m) {
    const [, sign, whole = '0', top, bottom] = m;
    const d = BigInt(bottom);
    if (d === 0n || (d < 0n && whole !== '0')) return null;
    const n = BigInt(whole) * d + BigInt(top);
    return { value: fraction(sign === '-' ? -n : n, d), places: null, digits: null, open: false };
  }
  return null;
}

/** The exact value cut to `places` decimals, as a whole number of 10^-places. */
function cutTo(value, places, round) {
  const scale = 10n ** BigInt(places);
  const size = value.n < 0n ? -value.n : value.n;
  const units = round
    ? (2n * size * scale + value.d) / (2n * value.d)
    : (size * scale) / value.d;
  return fraction(value.n < 0n ? -units : units, scale);
}

const terminates = ({ d }) => {
  for (const p of [2n, 5n]) while (d % p === 0n) d /= p;
  return d === 1n;
};

/**
 * Checks a typed answer against a problem's `answer`:
 *   { type: 'number', value: '-11/5', units: ['grams'] } or { type: 'letter', value: 'W' }.
 * Returns 'empty', 'unreadable', 'right', 'close' (a decimal rounded too much) or 'wrong'.
 *
 * A decimal that can't be exact may be rounded, to at least 2 places and 3 significant digits.
 */
export function checkAnswer(answer, text) {
  if (!tidy(text)) return 'empty';
  if (answer.type === 'letter') {
    const typed = tidy(text).toUpperCase().replace(/^(THE )?(LETTER )?/, '').replace(/[."']/g, '');
    if (!/^[A-Z]$/.test(typed)) return 'unreadable';
    return typed === answer.value ? 'right' : 'wrong';
  }
  const typed = parseNumber(text, answer.units);
  if (!typed) return 'unreadable';
  const exact = parseNumber(answer.value).value;
  if (typed.places === null) return !typed.open && same(typed.value, exact) ? 'right' : 'wrong';
  if (!typed.open && same(typed.value, exact)) return 'right';

  const rounded = same(typed.value, cutTo(exact, typed.places, true));
  const chopped = same(typed.value, cutTo(exact, typed.places, false));
  if (!rounded && !chopped) return 'wrong';
  const enough = typed.places >= 2 && typed.digits >= 3;
  // Long exact decimals (74.462890625) may be rounded like the ones that never end; 9.1 may not.
  const mayRound = !terminates(exact) || !same(exact, cutTo(exact, 4, true));
  if (mayRound && enough && (rounded || typed.open)) return 'right';
  return mayRound ? 'close' : 'wrong';
}
