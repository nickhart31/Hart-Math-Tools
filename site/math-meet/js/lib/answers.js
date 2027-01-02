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
    .replace(/([⁰¹²³⁴-⁹]+)/g, '^$1') // x² is x^2, not x2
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
  s = s.replace(/^([+-]?) ?\$ ?/, '$1').replace(/^([+-]) /, '$1');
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
 * The parts of an ordered pair or triple as text: (2, -1), "2, -1" or "x = 2, y = -1" in either order, with
 * any letters. A triple may have words, "2 cats, 3 dogs, 4 birds". Null when there aren't `count` parts.
 */
function parseGroup(text, count) {
  let s = tidy(text).toLowerCase().replace(/^[({](.*)[)}]$/, '$1');
  const named = count === 2 && /^([a-z]) ?= ?([^,;=]+?) ?(?:,|;| and | (?=[a-z] ?=)) ?([a-z]) ?= ?([^,;=]+)$/.exec(s);
  if (named) {
    if (named[1] === named[3]) return null;
    s = named[1] < named[3] ? `${named[2]},${named[4]}` : `${named[4]},${named[2]}`;
  }
  if (count > 2) s = s.replace(/[a-z:=]+/g, ' ');
  else s = s.replace(/ and /, s.includes(',') ? ' ' : ',').replace(/(\d) (?!sqrt|pi\b)[a-z]{3,}/g, '$1'); // 3 notebooks, 25 pens
  const parts = s.split(',').map((part) => part.trim());
  return parts.length === count ? parts : null;
}

const FLIP = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
const SIGNED = /^([^<>≤≥≠x]*)([<>≤≥])([^<>≤≥≠x]*)$/;

/** Less than 0 when a < b. An end of null has no number: it runs on forever. */
const compare = (a, b) => {
  const gap = a.value.n * b.value.d - b.value.n * a.value.d;
  return gap < 0n ? -1 : Number(gap > 0n);
};
/** The later of two low ends, or (with sign -1) the earlier of two high ends. */
function tighter(a, b, sign) {
  if (!a || !b) return a || b;
  const gap = compare(a, b) * sign;
  if (gap) return gap > 0 ? a : b;
  return a.closed ? b : a;
}
const overlap = (a, b) => {
  const both = { low: tighter(a.low, b.low, 1), high: tighter(a.high, b.high, -1) };
  if (!both.low || !both.high) return both;
  const gap = compare(both.low, both.high);
  return gap < 0 || (!gap && both.low.closed && both.high.closed) ? both : null;
};

/** Pieces joined where they touch or overlap, from left to right. */
function joined(pieces) {
  const sorted = [...pieces].sort((a, b) => {
    if (!a.low || !b.low) return Number(Boolean(a.low)) - Number(Boolean(b.low));
    return compare(a.low, b.low) || Number(b.low.closed) - Number(a.low.closed);
  });
  const out = [];
  for (const piece of sorted) {
    const last = out.at(-1);
    const gap = last && last.high && piece.low ? compare(last.high, piece.low) : 1;
    if (last && (gap > 0 || (!gap && (last.high.closed || piece.low.closed)))) {
      if (last.high && (!piece.high || compare(piece.high, last.high) > 0
        || (!compare(piece.high, last.high) && piece.high.closed))) last.high = piece.high;
    } else out.push({ ...piece });
  }
  return out;
}

/** An end like -3 + √14, as a number to 10 places. Null when it isn't one. */
function parseRoot(text) {
  const typed = /√|sqrt/.test(text) && parseExpression(text);
  if (!typed || typed.letters.size) return null;
  const value = Math.round(typed.at({}) * 1e10);
  return Number.isSafeInteger(value) ? { value: fraction(BigInt(value), 10n ** 10n), places: null, digits: null, open: false } : null;
}

/** One condition on x: "x > 3", "3 < x ≤ 5" or (3, 5]. Null when it isn't one. */
function parsePiece(text) {
  const end = (number, closed) => {
    if (/^[+-]? ?∞$/.test(number)) return closed ? undefined : null;
    const read = parseNumber(number) ?? parseRoot(number);
    return read ? { ...read, closed } : undefined;
  };
  const piece = (low, high) => (low === undefined || high === undefined ? null : { low, high });
  let m = /^([([])([^,]+),([^,]+)([)\]])$/.exec(text);
  if (m) {
    if (/^\+? ?∞/.test(m[2].trim()) || /^- ?∞/.test(m[3].trim())) return null;
    return piece(end(m[2].trim(), m[1] === '['), end(m[3].trim(), m[4] === ']'));
  }
  const sides = text.split('x').map((side) => side.trim());
  if (sides.length !== 2) return null;
  const bounds = []; // each is [sign, number], read as "x sign number"
  if (sides[0]) {
    m = SIGNED.exec(sides[0]);
    if (!m || m[3]) return null;
    bounds.push([FLIP[m[2]], m[1].trim()]);
  }
  if (sides[1]) {
    m = SIGNED.exec(sides[1]);
    if (!m || m[1]) return null;
    bounds.push([m[2], m[3].trim()]);
  }
  const lows = bounds.filter(([sign]) => '>≥'.includes(sign));
  if (!bounds.length || lows.length > 1 || bounds.length - lows.length > 1) return null;
  const highs = bounds.filter(([sign]) => '<≤'.includes(sign));
  const [low, high] = [lows, highs].map(([bound]) => (bound ? end(bound[1], '≤≥'.includes(bound[0])) : null));
  return piece(low, high);
}

/**
 * Part of the number line: "0 < x < 10", "x > 0 and x < 10", (0, 10), "x < 1 or x >= 5",
 * "x < 5, x != 2". Any one letter can stand for x. Returns its pieces { low, high } from left to right,
 * [] when nothing fits, or null when it can't be read. An end is a parsed number with `closed`, or null.
 */
export function parseSet(text) {
  let s = tidy(text).toLowerCase()
    .replace(/<=|=</g, '≤').replace(/>=|=>/g, '≥').replace(/!=|=\/=|<>/g, '≠')
    .replace(/\binfinity\b|\binf\b|\boo\b/g, '∞')
    .replace(/([)\]]) ?(?:∪|u|,|;)? ?(?=[([])/g, '$1 or ')
    .replace(/sqrt/g, '√').replace(/\+\/?-/g, '±')
    .replace(/(?<![a-z])[a-z](?![a-z])/g, 'x');
  // "all reals", "all real numbers" and "any real number" are the whole line.
  s = s.replace(/^(?:x ?= ?)?(?:(?:all|any|every) )?(?:the )?(?:reals?|real (?:numbers?|values?))$/, '-∞ < x < ∞');
  // "all reals except 1, 2 and 1 ± √2" and "x ≠ 1, 2, 3" both mean every number but those.
  s = s.replace(/^(?:all )?(?:the )?(?:real numbers|reals?|numbers)(?: numbers)?,? (?:except|but|other than|not|where|such that)(?: for)? *(?:x ?= ?|x ?(?=≠))?/, 'x ≠ ').replace(/^x ≠ ≠/, 'x ≠');
  if (/^x ?≠/.test(s) && !/[<>≤≥∞[]/.test(s)) {
    s = s.split(/,|;| and | or /).map((part) => part.replace(/^(?: |x|≠|and |or )+/, '').trim())
      .flatMap((part) => (part.includes('±') ? [part.replace('±', '+'), part.replace('±', '-')] : [part]))
      .filter(Boolean).map((part) => `x ≠ ${part}`).join(', ');
  }
  const holes = [];
  s = s.replace(/(?:,|;|\band\b|\bbut\b|\bwith\b| )*x ?≠ ?([^,;≠<>≤≥a-z]+)/g, (_, number) => {
    holes.push(parseNumber(number.trim()) ?? parseRoot(number.trim()));
    return ' ';
  }).replace(/^[ ,;]+|[ ,;]+$/g, '').replace(/^and /, '');
  if (!holes.every(Boolean)) return null;

  let pieces = [];
  if (!s && holes.length) pieces.push({ low: null, high: null });
  else for (const part of s.split(/ or |∪/).map((p) => p.trim())) {
    const isInterval = /^[([]/.test(part);
    const list = isInterval ? [part] : part.split(/,|;/);
    const conditions = list.map((item) => {
      const all = (isInterval ? [item] : item.split(/\band\b|&/)).map((p) => parsePiece(p.trim()));
      return all.every(Boolean) ? { piece: all.reduce((a, b) => a && overlap(a, b)) } : null;
    });
    if (!conditions.every(Boolean)) return null;
    // "x > 0, x < 10" means both, and "x < 1, x > 5" can only mean either.
    const both = conditions.map((c) => c.piece).reduce((a, b) => a && b && overlap(a, b));
    pieces.push(...(both ? [both] : conditions.map((c) => c.piece).filter(Boolean)));
  }
  pieces = joined(pieces);
  for (const hole of holes) {
    const at = { ...hole, closed: false };
    pieces = pieces.flatMap((p) => [overlap(p, { low: null, high: at }), overlap(p, { low: at, high: null })].filter(Boolean));
  }
  return pieces;
}

/** Compares typed pieces with the right ones: 'right', 'close' (an end rounded too much) or 'wrong'. */
function checkSet(typed, exact) {
  if (typed.length !== exact.length) return 'wrong';
  const ends = typed.flatMap((piece, i) => ['low', 'high'].map((side) => {
    const [a, b] = [piece[side], exact[i][side]];
    if (!a || !b) return a === b ? 'right' : 'wrong';
    return a.closed === b.closed ? checkNumber(a, b.value) : 'wrong';
  }));
  return ['wrong', 'close'].find((result) => ends.includes(result)) ?? 'right';
}

const TRIG = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, sec: (x) => 1 / Math.cos(x), csc: (x) => 1 / Math.sin(x), cot: (x) => 1 / Math.tan(x),
};
const isTrig = (token) => token?.length === 3 && token.toLowerCase() in TRIG;
const isLog = (token) => token?.toLowerCase() === 'log';

/**
 * Reads an expression: 36√5, 8sqrt(10) + 30, 125(2 + √35)π/648, b^2 - b^3 + ab^2. Two things side by side
 * are multiplied, and √ covers the one number, letter or parenthesis after it. Returns null, or
 * { at(values), letters, roots, brackets }: its value for some letters, the letters in it, and for the
 * form checks, its tokens, every number under a root and whether it has parentheses around a sum.
 * With `trig`, it also reads sin x, tan^2 x and sec(2x) (in radians). With `log`, it reads log(3y), log 3y and log_2(x),
 * where a log covers everything up to the next +, -, *, / or log.
 */
export function parseExpression(text, cased = false, trig = false, log = false) {
  const s = (cased ? tidy(text) : tidy(text).toLowerCase()).replace(/^[a-z][a-z+ ]*=/i, '').replace(/(\d+)!/g, (typed, n) => (n <= 15 ? Array.from({ length: n }, (_, i) => i + 1).reduce((a, k) => a * k, 1) : typed))
    .replace(/(?:∛|cbrt|cube root of ?) ?\(?(\d+)\)?/gi, '($1^(1/3))')
    .replace(/(?:∜|(?:4th|fourth) root of ?) ?\(?(\d+)\)?/gi, '($1^(1/4))').replace(/sqrt|square root of/gi, '√')
    .replace(/\bpi\b|pi(?![a-z])/gi, 'π').replace(/[×·⋅]/g, '*').replace(/÷/g, '/').replace(/\[/g, '(').replace(/\]/g, ')')
    .replace(/(\d),(?=\d{3}(?!\d))/g, '$1');
  const reader = log ? /log|\d+\.?\d*|\.\d+|[a-zA-Zπ√_()+\-*/^]|./gi : trig ? /sin|cos|tan|sec|csc|cot|\d+\.?\d*|\.\d+|[a-zA-Zπ√()+\-*/^]|./gi : /\d+\.?\d*|\.\d+|[a-zA-Zπ√()+\-*/^]|./g;
  // log_2 8 is not log_28
  const tokens = (log ? s.replace(/log_ ?(\w+) ?/gi, 'log_($1)') : s).replace(/ /g, '').match(reader) || [];
  if (!tokens.length || tokens.length > 80 || tokens.some((t) => !isTrig(t) && !(log && (isLog(t) || t === '_')) && !/^(\d+\.?\d*|\.\d+|[a-zA-Zπ√()+\-*/^])$/.test(t))) return null;
  const letters = new Set();
  const roots = [];
  let brackets = false;
  let i = 0;
  const fail = () => { throw new SyntaxError('not an expression'); };

  function atom() {
    const t = tokens[i];
    i += 1;
    if (t === '(') {
      const from = i;
      const inside = sum();
      if (tokens[i] !== ')') fail();
      if (tokens.slice(from + 1, i).some((x) => '+-'.includes(x))) brackets = true;
      i += 1;
      return inside;
    }
    if (t === 'π') return () => Math.PI;
    if (t === '√') {
      const from = i;
      const inside = atom();
      roots.push(tokens.slice(from, i).join('').replace(/^\((.*)\)$/, '$1'));
      return (v) => Math.sqrt(inside(v));
    }
    if (isTrig(t)) { // tan x, tan^2 x or tan(x + y)
      let exponent = 1;
      if (tokens[i] === '^') {
        exponent = Number(tokens[i + 1]);
        i += 2;
        if (!Number.isInteger(exponent)) fail();
      }
      const inside = atom();
      return (v) => TRIG[t.toLowerCase()](inside(v)) ** exponent;
    }
    if (isLog(t)) {
      let base = () => 10;
      if (tokens[i] === '_') { i += 1; base = atom(); }
      let inside = power();
      if (tokens[i - 1] !== ')') while (i < tokens.length && /^[\dπ√a-z.]+$/i.test(tokens[i]) && !isLog(tokens[i])) { const [a, b] = [inside, power()]; inside = (v) => a(v) * b(v); }
      return (v) => Math.log(inside(v)) / Math.log(base(v));
    }
    if (/^[a-z]$/i.test(t)) { letters.add(t); return (v) => v[t]; }
    if (/\d/.test(t)) return () => Number(t);
    return fail();
  }
  function power() {
    const base = atom();
    if (tokens[i] !== '^') return base;
    i += 1;
    const minus = tokens[i] === '-';
    if (minus) i += 1;
    const exponent = power();
    return (v) => base(v) ** (minus ? -exponent(v) : exponent(v));
  }
  function product() {
    if (tokens[i] === '-' || tokens[i] === '+') {
      const minus = tokens[i] === '-';
      i += 1;
      const rest = product();
      return minus ? (v) => -rest(v) : rest;
    }
    let left = power();
    while (i < tokens.length && !'+-)'.includes(tokens[i])) {
      const divide = tokens[i] === '/';
      if (divide || tokens[i] === '*') i += 1;
      const minus = tokens[i] === '-';
      if (minus) i += 1;
      const [a, b] = [left, power()];
      left = (v) => (divide ? a(v) / b(v) : a(v) * b(v)) * (minus ? -1 : 1);
    }
    return left;
  }
  function sum() {
    let left = product();
    while (tokens[i] === '+' || tokens[i] === '-') {
      const minus = tokens[i] === '-';
      i += 1;
      const [a, b] = [left, product()];
      left = (v) => (minus ? a(v) - b(v) : a(v) + b(v));
    }
    return left;
  }
  try {
    const at = sum();
    return i === tokens.length ? { at, letters, roots, brackets, tokens, decimals: tokens.some((t) => t.includes('.')) } : null;
  } catch (error) {
    if (error instanceof SyntaxError) return null;
    throw error;
  }
}

const squareFree = (text) => {
  const n = Number(text);
  if (!Number.isInteger(n) || n < 2) return false;
  for (let k = 2; k * k <= n; k += 1) if (n % (k * k) === 0) return false;
  return true;
};
/** Whether the whole expression is a product of two or more parentheses with letters in them. */
function isFactored({ tokens }) {
  let depth = 0;
  let groups = 0;
  for (const t of tokens) {
    if (t === '(') { depth += 1; if (depth === 1) groups += 1; } else if (t === ')') depth -= 1;
    else if (!depth && '+-'.includes(t)) return false;
  }
  return groups > 1 && !tokens.join('').includes('(1)');
}
/** Whether it is one term: no + or - outside parentheses, other than a - in front. */
function isOneTerm({ tokens }) {
  let depth = 0;
  return tokens.every((t, i) => {
    depth += Number(t === '(') - Number(t === ')');
    return depth || !i || !'+-'.includes(t);
  });
}
const isFraction = (typed) => isOneTerm(typed) && typed.tokens.filter((t) => t === '/').length === 1;
const functions = ({ tokens }) => tokens.filter(isTrig);
const FORMS = {
  polynomial: (typed) => !typed.tokens.includes('/'),
  fraction: isFraction,
  // (x + 1)/(x^2 + 2x), with nothing multiplied by its parentheses
  'unfactored fraction': (typed) => isFraction(typed) && !/[^-+/(]\(|\)[^-+/)]/.test(typed.tokens.join('')),
  'one trig function': (typed) => isOneTerm(typed) && functions(typed).length === 1,
  'trig without fractions': (typed) => isOneTerm(typed) && functions(typed).length === 1 && !typed.tokens.includes('/'),
  'fraction of tangents': (typed) => isFraction(typed) && functions(typed).every((t) => t.toLowerCase() === 'tan'),
  factored: isFactored,
  'factored completely': (typed) => isFactored(typed) && !/(?<!\))\^[3-9]/.test(typed.tokens.join('')),
  'prime powers': ({ tokens }) => tokens.join('').split('*').every((part) => /^[2357](\^\d+)?$/.test(part)), // 2^3 * 7^5
  simplest: (typed) => typed.roots.every(squareFree),
  expanded: (typed) => !typed.brackets,
};
// Two expressions that agree for all of these letters are the same one.
// The small ones are for a root like √(9 - 4x²), which has no value when x is large.
const SAMPLES = [1, 0.3].flatMap((size) => [0, 1, 2].map((k) => Object.fromEntries([...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ']
  .map((letter, i) => [letter, size * (0.7 + k * 0.9 + ((i * 7 + k * 3) % 11) * 0.31)]))));

function checkExpression(answer, text) {
  let s = (answer.cased ? tidy(text) : tidy(text).toLowerCase()).replace(/^f\(x\) ?= ?/i, '');
  const unit = (answer.units || []).find((u) => s.endsWith(u));
  if (unit) s = s.slice(0, -unit.length).trim();
  const log = /log/.test(answer.value);
  const exact = parseExpression(answer.value, answer.cased, answer.trig, log);
  const number = parseNumber(s);
  if (number && !exact.letters.size) {
    if (number.places === null) {
      if (Number(number.value.n) / Number(number.value.d) !== exact.at({})) return 'wrong';
      return answer.form ? 'form' : 'right';
    }
    const off = Math.abs(Number(number.value.n) / Number(number.value.d) - exact.at({})) * 10 ** number.places;
    if (off >= (number.open ? 1 : 0.5) + 1e-9) return off < 1 ? 'close' : 'wrong';
    if (answer.form) return 'form';
    return number.places >= 2 && number.digits >= 3 ? 'right' : 'close';
  }
  const typed = parseExpression(s, answer.cased, answer.trig, log);
  if (!typed || [...typed.letters].some((letter) => !exact.letters.has(letter))) return 'unreadable';
  const gap = Math.max(...SAMPLES.filter((v) => Number.isFinite(exact.at(v))).map((v) => {
    const [a, b] = [typed.at(v), exact.at(v)];
    return Number.isFinite(a) ? Math.abs(a - b) / Math.max(Math.abs(b), 1e-9) : 1;
  }));
  if (typed.decimals && gap > 1e-9) { // such as 0.866s
    if (gap < 1e-4 && !answer.form) return 'right';
    return gap < 2e-3 ? 'close' : 'wrong';
  }
  if (gap > 1e-9) return 'wrong';
  return !answer.form || FORMS[answer.form](typed) ? 'right' : 'form';
}

/**
 * Complex numbers: "3 + 4i", "5i or -i", "(-7 ± √11 i)/2". Returns [{ re, im, decimals }], or null when one
 * can't be read as a + bi, such as 1/i.
 */
function parseComplex(text) {
  const read = parseValues(text).map((part) => {
    const typed = parseExpression(part);
    if (!typed || [...typed.letters].some((letter) => letter !== 'i')) return null;
    const [re, one, two] = [0, 1, 2].map((i) => typed.at({ i })); // a + bi goes up by b each time
    return Math.abs(two - 2 * one + re) < 1e-9 ? { re, im: one - re, decimals: typed.decimals } : null;
  });
  return read.every(Boolean) ? read : null;
}

function checkComplex(answer, text) {
  const typed = parseComplex(text);
  if (!typed) return 'unreadable';
  const exact = answer.values.flatMap(parseComplex);
  const found = typed.map((t) => {
    const gaps = exact.map((e) => Math.max(Math.abs(e.re - t.re), Math.abs(e.im - t.im)));
    const gap = Math.min(...gaps);
    if (gap < 1e-9 || (t.decimals && gap < 5.1e-4)) return gaps.indexOf(gap);
    return t.decimals && gap < 6e-3 ? 'close' : 'wrong';
  });
  const bad = ['wrong', 'close'].find((result) => found.includes(result));
  return bad ?? (exact.every((_, i) => found.includes(i)) ? 'right' : 'partial');
}

/** A list of values as text: "2 or 2/5", "2 and 2/5", "±3" for 3 and -3. */
const parseValues = (text) => tidy(text).toLowerCase().replace(/\+\/-|\+-/g, '±').split(/,| or | and |;/)
  .flatMap((part) => (part.includes('±') ? ['+', '-'].map((sign) => part.replaceAll('±', sign)) : [part]))
  .map((part) => part.trim());

/** The first of these results that is in the list. */
const worst = (results, order = ['unreadable', 'wrong', 'close', 'form']) => order.find((r) => results.includes(r)) ?? 'right';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
/** A month and day, "Dec 17", "December 17th" or 12/17, as 12/17. Null when it isn't one. */
function parseDate(text) {
  const s = tidy(text).toLowerCase().replace(/[.,]/g, '').replace(/ ?\/? ?\b(19|20)\d\d$/, '');
  const numbers = /^(\d{1,2})\/(\d{1,2})$/.exec(s);
  if (numbers) return `${Number(numbers[1])}/${Number(numbers[2])}`;
  const words = /^([a-z]{3,}) (\d{1,2})(?:st|nd|rd|th)?$/.exec(s);
  const month = words ? MONTHS.indexOf(words[1].slice(0, 3)) + 1 : 0;
  return month ? `${month}/${Number(words[2])}` : null;
}

/**
 * Checks a parsed number against the exact value. A decimal that can't be exact may be rounded,
 * to at least 2 places and 3 significant digits.
 */
function checkNumber(typed, exact) {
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

/** Checks one part of a pair or a list, where the right value is a number or an expression. */
function checkPart(value, typedText) {
  const text = typedText.replace(/ ?(°|degrees)$/, '');
  const [exact, typed] = [parseNumber(value), parseNumber(text)];
  return exact && typed ? checkNumber(typed, exact.value) : checkExpression({ value }, text);
}

/** Checks degrees typed as a decimal, or as degrees and minutes: 37°57', 37 degrees 57 minutes, or 37°57'12". */
function checkAngle(answer, text) {
  const exact = parseNumber(answer.value).value;
  const m = /^(?:[^=]*= ?)?(\d+) ?(?:°|o|deg|degrees?) ?(\d+) ?(?:'|′|’|m|min|minutes?)? ?(?:(\d+) ?(?:"|''|″|′′|”|s|sec|seconds?)?)?\.?$/.exec(tidy(text).toLowerCase());
  if (m?.[3]) {
    const seconds = Math.round((3600 * Number(exact.n)) / Number(exact.d));
    return Number(m[2]) < 60 && Number(m[3]) < 60 && seconds === 3600 * Number(m[1]) + 60 * Number(m[2]) + Number(m[3]) ? 'right' : 'wrong';
  }
  if (m) {
    const minutes = (60 * Number(exact.n)) / Number(exact.d);
    return Number(m[2]) < 60 && Math.round(minutes) === 60 * Number(m[1]) + Number(m[2]) ? (answer.seconds ? 'close' : 'right') : 'wrong';
  }
  const typed = parseNumber(text, ['degrees', '°']);
  if (!typed) return 'unreadable';
  const result = checkNumber(typed, exact);
  return (answer.minutes || answer.seconds) && result === 'right' ? 'form' : result;
}

/** An equation (in x and y, or other letters) as its two sides, and the gap between them at a point. Null when it isn't one. */
function parseEquation(text, letters = 'xy') {
  const sides = tidy(text).replace(/(\d+) (\d+ ?\/ ?\d+)/g, '($1 + $2)').split('=') // 1 3/4 is 1 + 3/4
    .map((side) => parseExpression(side));
  if (sides.length !== 2 || !sides.every((side) => side && [...side.letters].every((letter) => letters.includes(letter)))) return null;
  const [left, right] = sides;
  return { left, right, gap: (v) => left.at(v) - right.at(v) };
}
const EQUATION_FORMS = {
  'equals 1': ({ right }) => !right.letters.size && Math.abs(right.at({}) - 1) < 1e-9,
  // Ax + By = C, where A is positive
  standard: ({ left, right }) => !right.letters.size && left.at({ x: 0, y: 0 }) === 0 && left.at({ x: 1, y: 0 }) > 0,
};
/** Two equations are the same one when the gaps between their sides are always in the same ratio. */
function checkEquation(answer, text) {
  const typed = parseEquation(text, answer.letters);
  if (!typed) return 'unreadable';
  const exact = parseEquation(answer.value, answer.letters);
  const ratios = SAMPLES.map((v) => typed.gap(v) / exact.gap(v));
  const [first] = ratios;
  if (!Number.isFinite(first) || Math.abs(first) < 1e-9 || ratios.some((r) => !(Math.abs(r / first - 1) < 1e-9))) return 'wrong';
  return !answer.form || EQUATION_FORMS[answer.form](typed) ? 'right' : 'form';
}

/**
 * The rows of a matrix: "1, 2; 3, 4", "[1 2] [3 4]" or [[1, 2], [3, 4]]. Entries have commas or spaces between
 * them (with spaces, an entry can't be a mixed number). Null when its rows aren't the same length.
 */
function parseMatrix(text) {
  const rows = tidy(text).replace(/[\])] ?,? ?[[(]/g, ';').replace(/[[\]()]/g, '').split(';')
    .map((row) => row.trim()).filter(Boolean)
    .map((row) => row.split(row.includes(',') ? ',' : ' ').map((entry) => entry.trim()));
  return rows.length && rows.every((row) => row.length === rows[0].length) ? rows : null;
}

function checkMatrix(answer, text) {
  const [exact, typed] = [parseMatrix(answer.value), parseMatrix(text)];
  if (!typed) return 'unreadable';
  if (typed.length !== exact.length || typed[0].length !== exact[0].length) return typed.length > 1 ? 'wrong' : 'unreadable';
  return worst(typed.flatMap((row, i) => row.map((entry, j) => checkPart(exact[i][j], entry))));
}

/** Any expression with the right value that uses exactly these digits, such as 22/2 + 2 for four 2s. */
function checkDigits(answer, text) {
  const typed = parseExpression(text);
  if (!typed || typed.letters.size || typed.tokens.includes('π')) return 'unreadable';
  if (Math.abs(typed.at({}) - Number(answer.value)) > 1e-9) return 'wrong';
  return typed.tokens.join('').replace(/\D/g, '').split('').sort().join('') === answer.digits ? 'right' : 'form';
}

/** A clock time as minutes: 9:07 PM, or 9:07. Without AM or PM, it is the afternoon or evening one. */
function parseTime(text) {
  const m = /^(\d{1,2})(?::(\d{2}))? ?(?:([ap])\.? ?m?\.?)?$/.exec(tidy(text).toLowerCase());
  const minutes = Number(m?.[2] ?? 0);
  if (!m || !(m[2] || m[3]) || Number(m[1]) < 1 || Number(m[1]) > 12 || minutes > 59) return null;
  return (Number(m[1]) % 12 + (m[3] === 'a' ? 0 : 12)) * 60 + minutes;
}

/** A length as inches: 4'8", 4 ft 8 in, 4 feet 8 inches or 56 inches. Null when it isn't one. */
function parseLength(text) {
  const s = tidy(text).toLowerCase().replace(/[′’]/g, "'").replace(/[″”]|''/g, '"').replace(/,|\band\b/g, ' ').replace(/ +/g, ' ');
  const m = /^(?:(\d+) ?(?:'|ft\.?|feet|foot))? ?(?:(\d+) ?(?:"|in\.?|inch|inches)?)?$/.exec(s);
  return m && (m[1] || /[a-z"]$|\.$/.test(s)) ? 12 * Number(m[1] || 0) + Number(m[2] || 0) : null;
}

/** The points in "(1, 2) and (3, 4)" or "(5 ± 2√5, -7)", as the text of each one. */
const parsePoints = (text) => (tidy(text).replace(/\+\/-|\+-/g, '±').match(/\((?:[^()]|\([^()]*\))*\)/g) || [])
  .flatMap((point) => (point.includes('±') ? ['+', '-'].map((sign) => point.replaceAll('±', sign)) : [point]));

const checkPoint = (value, text) => {
  const parts = parseGroup(text, value.length);
  return parts ? worst(parts.map((part, i) => checkPart(value[i], part))) : 'unreadable';
};

/** Checks a list in any order: each typed part against every value. */
function checkList(values, parts, check, some) {
  if (!parts.length) return 'unreadable';
  const grid = parts.map((part) => values.map((value) => check(value, part)));
  const result = worst(grid.map((row) => worst(row, ['right', 'close', 'form', 'wrong', 'unreadable'])));
  if (result !== 'right') return result;
  return some || values.every((_, i) => grid.some((row) => row[i] === 'right')) ? 'right' : 'partial';
}

/**
 * Checks a typed answer against a problem's `answer`:
 *   { type: 'number', value: '-11/5', units: ['grams'], also: ['3'] } (`also`: other answers that count),
 *   { type: 'letter', value: 'W' }, { type: 'pair', value: ['2', '-1'] } for (2, -1), with two parts or more,
 *   { type: 'angle', value: '41.4096221' } for degrees, or degrees and minutes (with `minutes`, only
 *   those, and with `seconds`, degrees, minutes and seconds),
 *   { type: 'angles', values: ['135', '21.8014095'] } for more than one, where the decimals want minutes,
 *   { type: 'values', values: ['2', '2/5'] } for 2 or 2/5 (with `some`, one of them is enough),
 *   { type: 'ratio', value: '2:5' } for 2:5, 2 to 5 or 2/5, { type: 'date', value: 'December 17' },
 *   { type: 'order', value: 'BDECA' } for letters in order,
 *   { type: 'complex', values: ['5i', '-i'] } for one or more numbers a + bi (± may be used),
 *   { type: 'interval', value: 'x < 1 or 3 ≤ x < 10' }, or
 *   { type: 'expression', value: '8√10 + 30' } for roots, π and letters. With form 'simplest' its roots must
 *   be simplified, with 'expanded' it can't have parentheses, and with 'factored' it is a product of parentheses
 *   ('factored completely' has none that still need it, such as x³ - 1).
 *   With `cased`, B and b are two letters. With `trig` it can have sin, cos and so on. When
 *   its value has a log in it, such as 'log(3y)', logs can be typed. FORMS has the other forms.
 *   { type: 'points', values: [['1', '2'], ['3', '4']] } for (1, 2) and (3, 4), in either order,
 *   { type: 'equation', value: 'x - 2y = -1' } for any equation in x and y with the same graph. With form
 *   'standard' it is Ax + By = C, and with 'equals 1' the right side is 1.
 *   { type: 'equations', values: ['x = 0', 'y = 2x + 1'] } for more than one equation, in any order,
 *   { type: 'matrix', value: '1, 2; 3, 4' } for a matrix by its rows,
 *   { type: 'digits', value: '13', digits: '2222' } for anything worth 13 that uses four 2s,
 *   { type: 'word', value: 'CAT' }, { type: 'phrase', value: 'subtract 5', also: ['-5'] } for one of a few phrases,
 *   { type: 'minutes', value: '28:20' } for minutes and seconds,
 *   { type: 'time', value: '9:07 PM' }, or { type: 'length', value: '4 ft 8 in' }.
 * An interval can be for more than a letter: with `of: 'y^2+4x'`, 16 < y^2 + 4x < 69 is read too.
 * An equation can have other letters: { type: 'equation', value: 'm^2 + n^2 = p^2', letters: 'mnp' }.
 * The parts of a pair and a list may be expressions too. Any answer can have `show`, the way to write it for a
 * student, and `help`, the line under its answer box.
 * Returns 'empty', 'unreadable', 'right', 'close' (a decimal rounded too much), 'form' (equal, but not in
 * the form asked for), 'partial' (some of the values, nothing wrong) or 'wrong'.
 */
export function checkAnswer(answer, text) {
  if (!tidy(text)) return 'empty';
  if (answer.type === 'letter') {
    const typed = tidy(text).toUpperCase().replace(/^(THE )?(LETTER )?/, '').replace(/[."']/g, '');
    if (!/^[A-Z]$/.test(typed)) return 'unreadable';
    return typed === answer.value ? 'right' : 'wrong';
  }
  if (answer.type === 'pair') return checkPoint(answer.value, text);
  if (answer.type === 'values') return checkList(answer.values, parseValues(text), checkPart, answer.some);
  if (answer.type === 'points') return checkList(answer.values, parsePoints(text), checkPoint);
  if (answer.type === 'equation') return checkEquation(answer, text);
  if (answer.type === 'equations') {
    const parts = tidy(text).split(/,| or | and |;/i).map((part) => part.trim()).filter(Boolean);
    return checkList(answer.values, parts, (value, part) => checkEquation({ value }, part));
  }
  if (answer.type === 'matrix') return checkMatrix(answer, text);
  if (answer.type === 'digits') return checkDigits(answer, text);
  if (answer.type === 'time' || answer.type === 'length') {
    const read = answer.type === 'time' ? parseTime : parseLength;
    const typed = read(text);
    return typed === null ? 'unreadable' : typed === read(answer.value) ? 'right' : 'wrong';
  }
  if (answer.type === 'angle') return checkAngle(answer, text);
  if (answer.type === 'angles') {
    return checkList(answer.values, parseValues(text), (value, part) => checkAngle({ value, minutes: /\./.test(value) }, part));
  }
  if (answer.type === 'ratio') {
    const typed = parseNumber(tidy(text).toLowerCase().replace(/ ?(?::| to ) ?/, '/'));
    if (!typed) return 'unreadable';
    return checkNumber(typed, parseNumber(answer.value.replace(':', '/')).value);
  }
  if (answer.type === 'date') {
    const typed = parseDate(text);
    return typed ? (typed === parseDate(answer.value) ? 'right' : 'wrong') : 'unreadable';
  }
  if (answer.type === 'order') {
    const typed = tidy(text).toUpperCase().replace(/[^A-Z]/g, '');
    if ([...typed].sort().join('') !== [...answer.value].sort().join('')) return 'unreadable';
    return typed === answer.value ? 'right' : 'wrong';
  }
  if (answer.type === 'word') {
    const typed = tidy(text).toUpperCase().replace(/[^A-Z]/g, '');
    return typed ? (typed === answer.value ? 'right' : 'wrong') : 'unreadable';
  }
  if (answer.type === 'phrase') {
    const plain = (t) => tidy(t).toLowerCase().replace(/[^a-z0-9+-]+/g, ' ').trim();
    return [answer.value, ...(answer.also || [])].some((t) => plain(t) === plain(text)) ? 'right' : 'wrong';
  }
  if (answer.type === 'minutes') {
    const [typed, value] = [text, answer.value].map((t) => /^0?(\d+):([0-5]\d)$/.exec(tidy(t))?.slice(1).join(':'));
    return typed ? (typed === value ? 'right' : 'wrong') : 'unreadable';
  }
  if (answer.type === 'complex') return checkComplex(answer, text);
  if (answer.type === 'interval') {
    const typed = parseSet(answer.of ? tidy(text).toLowerCase().replace(/ (?=[^ ])/g, '').replace(answer.of, 'x') : text);
    return typed ? checkSet(typed, parseSet(answer.value)) : 'unreadable';
  }
  if (answer.type === 'expression') {
    if (answer.trig) text = text.replace(/θ|theta/gi, 'x');
    const results = [answer.value, ...(answer.also || [])].map((value) => checkExpression({ ...answer, value }, text));
    return ['right', 'form', 'close', 'wrong'].find((result) => results.includes(result)) ?? 'unreadable';
  }
  const typed = parseNumber(text, answer.units);
  if (!typed) return 'unreadable';
  const results = [answer.value, ...(answer.also || [])].map((v) => checkNumber(typed, parseNumber(v).value));
  return ['right', 'close'].find((result) => results.includes(result)) ?? 'wrong';
}

/** The right answer, written out for a student. */
export function answerText({ type, value, values, show }) {
  const text = show ?? { pair: () => `(${value.join(', ')})`, values: () => values.join(' or '), equations: () => values.join(' and '), complex: () => values.join(' or '), points: () => values.map((p) => `(${p.join(', ')})`).join(' and '), order: () => [...value].join(', ') }[type]?.() ?? value;
  return text.replace(/-/g, '−');
}
