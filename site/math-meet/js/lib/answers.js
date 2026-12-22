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
  return String(text)
    .replace(/([\u2080-\u2089]+)/g, '_$1') // 1015₆ is 1015_6, not 10156
    .normalize('NFKC')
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

/** Two numbers: (2, -1), "2, -1" or "x = 2, y = -1" in either order. Null when it isn't that. */
function parsePair(text) {
  let s = tidy(text).toLowerCase().replace(/^\((.*)\)$/, '$1');
  const named = /^([xy]) ?= ?([^,;=]+?) ?(?:,|;| and | (?=[xy])) ?([xy]) ?= ?([^,;=]+)$/.exec(s);
  if (named) {
    if (named[1] === named[3]) return null;
    s = named[1] === 'x' ? `${named[2]},${named[4]}` : `${named[4]},${named[2]}`;
  }
  const parts = s.split(',');
  const values = parts.map((part) => parseNumber(part));
  return parts.length === 2 && values.every(Boolean) ? values.map((v) => v.value) : null;
}

/**
 * A stretch of the number line: 0 < x < 10, 10 > x > 0, "x > 0 and x < 10" or (0, 10).
 * Returns { low, high, open } (open: neither end is included), or null.
 */
function parseInterval(text) {
  const s = tidy(text).toLowerCase().replace(/<=|=</g, '≤').replace(/>=|=>/g, '≥').replace(/ /g, '');
  const ends = (low, high, open) => {
    const [a, b] = [parseNumber(low), parseNumber(high)];
    return a && b ? { low: a.value, high: b.value, open } : null;
  };
  let m = /^([([])([^,]+),([^,]+)([)\]])$/.exec(s);
  if (m) return ends(m[2], m[3], m[1] === '(' && m[4] === ')');

  m = /^([^<>≤≥x]+)([<>≤≥])x([<>≤≥])([^<>≤≥x]+)$/.exec(s);
  const flip = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
  let bounds; // each is [sign, number], read as "x sign number"
  if (m) bounds = [[flip[m[2]], m[1]], [m[3], m[4]]];
  else {
    bounds = s.split(/and|,|&/).map((part) => {
      const right = /^x([<>≤≥])([^<>≤≥x]+)$/.exec(part);
      if (right) return [right[1], right[2]];
      const left = /^([^<>≤≥x]+)([<>≤≥])x$/.exec(part);
      return left && [flip[left[2]], left[1]];
    });
    if (bounds.length !== 2 || !bounds.every(Boolean)) return null;
  }
  const above = bounds.find(([sign]) => '>≥'.includes(sign));
  const below = bounds.find(([sign]) => '<≤'.includes(sign));
  if (!above || !below) return null;
  return ends(above[1], below[1], above[0] === '>' && below[0] === '<');
}

/** A list of values: "2 or 2/5", "a = 2, a = 2/5", "2 and 2/5". Null when it isn't one. */
function parseValues(text) {
  const values = tidy(text).toLowerCase().split(/,| or | and |;/).map((part) => parseNumber(part.trim()));
  return values.every(Boolean) ? values.map((v) => v.value) : null;
}

/**
 * Checks a typed answer against a problem's `answer`:
 *   { type: 'number', value: '-11/5', units: ['grams'] }, { type: 'letter', value: 'W' },
 *   { type: 'pair', value: ['2', '-1'] } for (2, -1), { type: 'values', values: ['2', '2/5'] } for 2 or 2/5, or
 *   { type: 'interval', low: '0', high: '10' } for 0 < x < 10.
 * Returns 'empty', 'unreadable', 'right', 'close' (a decimal rounded too much),
 * 'partial' (some of the values, nothing wrong) or 'wrong'.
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
  if (answer.type === 'pair') {
    const pair = parsePair(text);
    if (!pair) return 'unreadable';
    return pair.every((v, i) => same(v, parseNumber(answer.value[i]).value)) ? 'right' : 'wrong';
  }
  if (answer.type === 'values') {
    const typed = parseValues(text);
    if (!typed) return 'unreadable';
    const exact = answer.values.map((v) => parseNumber(v).value);
    if (!typed.every((t) => exact.some((e) => same(t, e)))) return 'wrong';
    return exact.every((e) => typed.some((t) => same(t, e))) ? 'right' : 'partial';
  }
  if (answer.type === 'interval') {
    const typed = parseInterval(text);
    if (!typed) return 'unreadable';
    const right = typed.open && same(typed.low, parseNumber(answer.low).value)
      && same(typed.high, parseNumber(answer.high).value);
    return right ? 'right' : 'wrong';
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

/** The right answer, written out for a student. */
export function answerText({ type, value, values, low, high }) {
  const text = {
    pair: () => `(${value.join(', ')})`,
    values: () => values.join(' or '),
    interval: () => `${low} < x < ${high}`,
  }[type]?.() ?? value;
  return text.replace(/-/g, '−');
}
