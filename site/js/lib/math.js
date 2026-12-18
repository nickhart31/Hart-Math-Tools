// Pure math helpers shared by the tools. No DOM code here, so they can be unit tested with Node.

/** Greatest common divisor of two integers. */
export function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a;
}

/** Least common multiple of two integers (0 if either is 0). */
export function lcm(a, b) {
  if (a === 0 || b === 0) return 0;
  return Math.abs(a / gcd(a, b) * b);
}

/** GCD and LCM of a list of integers. */
export function gcdList(nums) {
  return nums.reduce((acc, n) => gcd(acc, n));
}

export function lcmList(nums) {
  return nums.reduce((acc, n) => lcm(acc, n));
}

/** Prime factorization of an integer >= 2, as [[prime, exponent], ...]. */
export function primeFactors(n) {
  if (!Number.isSafeInteger(n) || n < 2) {
    throw new RangeError('Enter a whole number of 2 or more.');
  }
  const factors = [];
  for (let p = 2; p * p <= n; p += p === 2 ? 1 : 2) {
    let exp = 0;
    while (n % p === 0) {
      n /= p;
      exp++;
    }
    if (exp > 0) factors.push([p, exp]);
  }
  if (n > 1) factors.push([n, 1]);
  return factors;
}

export function isPrime(n) {
  if (!Number.isSafeInteger(n) || n < 2) return false;
  const f = primeFactors(n);
  return f.length === 1 && f[0][1] === 1;
}

/**
 * Real or complex roots of ax^2 + bx + c = 0.
 * Returns { discriminant, roots: [{ re, im }, ...] }.
 */
export function solveQuadratic(a, b, c) {
  if (a === 0) {
    if (b === 0) throw new RangeError('a and b cannot both be 0.');
    return { discriminant: null, roots: [{ re: -c / b, im: 0 }] };
  }
  const d = b * b - 4 * a * c;
  const twoA = 2 * a;
  if (d > 0) {
    const s = Math.sqrt(d);
    return { discriminant: d, roots: [{ re: (-b + s) / twoA, im: 0 }, { re: (-b - s) / twoA, im: 0 }] };
  }
  if (d === 0) {
    return { discriminant: d, roots: [{ re: -b / twoA, im: 0 }] };
  }
  const s = Math.sqrt(-d);
  return {
    discriminant: d,
    roots: [
      { re: -b / twoA, im: s / Math.abs(twoA) },
      { re: -b / twoA, im: -s / Math.abs(twoA) },
    ],
  };
}

/** Reduce a fraction; returns [numerator, denominator] with a positive denominator. */
export function simplifyFraction(num, den) {
  if (den === 0) throw new RangeError('The denominator cannot be 0.');
  const g = gcd(num, den) || 1;
  const sign = den < 0 ? -1 : 1;
  return [(sign * num) / g, (sign * den) / g];
}

/** Round to a sensible number of decimals for display. */
export function fmt(x, digits = 6) {
  if (Number.isInteger(x)) return String(x);
  return String(Number(x.toFixed(digits)));
}

/** Random whole number from min to max inclusive. `rng` returns a value in [0, 1). */
export function randomInt(min, max, rng = Math.random) {
  return min + Math.floor(rng() * (max - min + 1));
}

/** Two addends, each a whole number from 0 to `max`. */
export function additionProblem(max = 20, rng = Math.random) {
  const a = randomInt(0, max, rng);
  const b = randomInt(0, max, rng);
  return { a, b, sum: a + b };
}

/** Split `n` dots into rows of at most `perRow`, like a ten frame: 13 -> [5, 5, 3]. */
export function dotRows(n, perRow = 5) {
  if (!Number.isSafeInteger(n) || n < 0) throw new RangeError('Count must be a whole number 0 or more.');
  const rows = [];
  for (let left = n; left > 0; left -= perRow) rows.push(Math.min(perRow, left));
  return rows;
}

/** A subtraction fact a - b with 0 <= b <= a <= `max`, so the answer is never negative. */
export function subtractionProblem(max = 20, rng = Math.random) {
  const a = randomInt(0, max, rng);
  const b = randomInt(0, a, rng);
  return { a, b, difference: a - b };
}

/** The four sign set-ups for integer subtraction, as [sign of a, sign of b]. */
export const SUBTRACTION_TYPES = {
  'positive-positive': [1, 1],
  'negative-positive': [-1, 1],
  'positive-negative': [1, -1],
  'negative-negative': [-1, -1],
};

/**
 * Pick a set-up at random from `allowed` (all four by default), never the same one as `previous`
 * unless it is the only one allowed.
 */
export function nextSubtractionType(previous, rng = Math.random, allowed = Object.keys(SUBTRACTION_TYPES)) {
  const known = allowed.filter((type) => type in SUBTRACTION_TYPES);
  const pool = known.length ? known : Object.keys(SUBTRACTION_TYPES);
  const choices = pool.length > 1 ? pool.filter((type) => type !== previous) : pool;
  return choices[randomInt(0, choices.length - 1, rng)];
}

/**
 * An integer subtraction a - b of the given set-up. a and b are nonzero and between -max and max,
 * and so is the answer, so all three can be found on a number line from -max to max.
 */
export function integerSubtractionProblem(type, max = 20, rng = Math.random) {
  const signs = SUBTRACTION_TYPES[type];
  if (!signs) throw new RangeError(`Unknown subtraction type: ${type}`);
  for (;;) {
    const a = signs[0] * randomInt(1, max, rng);
    const b = signs[1] * randomInt(1, max, rng);
    if (Math.abs(a - b) <= max) return { type, a, b, difference: a - b };
  }
}

/**
 * The stretch of number line to show for a - b: `pad` past the smaller and larger number.
 * By default the pad is 3, but only 1 when the numbers are 0 or 1 apart and 2 when they are
 * 2 or 3 apart, so a short bar is still wide enough to see and to drag the slider in.
 */
export function numberLineRange(a, b, pad) {
  const gap = Math.abs(a - b);
  const p = pad ?? (gap <= 1 ? 1 : gap <= 3 ? 2 : 3);
  return { lo: Math.min(a, b) - p, hi: Math.max(a, b) + p };
}

/**
 * Which numbers from lo to hi get a label, when neighbouring ticks are `spacing` pixels apart and
 * a label needs `labelWidth` pixels. Labels every number if they fit, else every 2nd, else every
 * 5th (or 10th). 0 (when on the line) and both ends are always labelled; a regular label too close
 * to one of those is dropped, and an end too close to 0 gives way to 0.
 */
export function numberLineLabels(lo, hi, spacing, labelWidth) {
  const step = [1, 2, 5, 10].find((s) => s * spacing >= labelWidth) ?? 10;
  const fits = (n, m) => Math.abs(n - m) * spacing >= labelWidth;
  const forced = [];
  for (const n of [0, lo, hi]) {
    if (n >= lo && n <= hi && !forced.includes(n) && forced.every((m) => fits(n, m))) forced.push(n);
  }
  const labels = new Set(forced);
  for (let n = lo; n <= hi; n++) {
    if (n % step === 0 && forced.every((m) => m === n || fits(n, m))) labels.add(n);
  }
  return { step, labels: [...labels].sort((p, q) => p - q) };
}

/** How a compares with b: '<', '=' or '>'. */
export function compareSymbol(a, b) {
  return a < b ? '<' : a > b ? '>' : '=';
}

/** Whether a - b is 'positive', 'negative' or 'zero': a > b, a < b or a = b. */
export function differenceSign(a, b) {
  return a > b ? 'positive' : a < b ? 'negative' : 'zero';
}

/**
 * Pick the stretch of number line for a - b on a line `length` pixels long, when every number can
 * be labelled only if neighbouring ticks are at least `minSpacing` pixels apart (a number, or a
 * function of (lo, hi) for labels whose widths depend on the range). Starts from the
 * usual padding (numberLineRange) and trims it to 2, then 1, until every number fits. If even a
 * padding of 1 is too tight, it keeps 1 and `everyNumber` is false (labels must thin out).
 */
export function fitNumberLine(a, b, length, minSpacing) {
  const start = numberLineRange(a, b);
  const usual = Math.min(a, b) - start.lo;
  for (let pad = usual; pad >= 1; pad--) {
    const range = numberLineRange(a, b, pad);
    const need = typeof minSpacing === 'function' ? minSpacing(range.lo, range.hi) : minSpacing;
    if (length / (range.hi - range.lo) >= need) return { ...range, pad, everyNumber: true };
  }
  return { ...numberLineRange(a, b, 1), pad: 1, everyNumber: false };
}

/** Points for a right answer on the given try: 1, then 1/2, 1/3, 1/4, ... */
export function pointsForTry(tryNumber) {
  if (!Number.isSafeInteger(tryNumber) || tryNumber < 1) throw new RangeError('Tries start at 1.');
  return 1 / tryNumber;
}

/** A score for display: at most 2 decimal places, without trailing zeros (2, 2.5, 2.83). */
export function formatScore(score) {
  return String(Math.round(score * 100) / 100);
}

/** Points earned out of problems answered, as a whole percent, or '' before any are answered. */
export function scorePercent(points, answered) {
  if (!answered) return '';
  return `${Math.round((100 * points) / answered)}%`;
}

/**
 * Totals for a list of answered problems, in the order they were done. Each record is
 * { difference, answers, compareRight, signRight }: answers holds every whole number the student
 * checked (the last one is the right answer if they got it), compareRight whether their first
 * Part 1 pick was right, and signRight whether their Part 2 pick was (null when that step wasn't shown).
 */
export function summarizeProblems(records) {
  let points = 0, firstTry = 0, streak = 0, bestStreak = 0, tries = 0;
  let compareRight = 0, signRight = 0, compareAsked = 0, signAsked = 0;
  const missed = [];
  for (const record of records) {
    const { answers, difference } = record;
    tries += answers.length;
    const solvedOn = answers.indexOf(difference) + 1; // 0 when never right
    if (solvedOn) points += pointsForTry(solvedOn);
    if (solvedOn === 1) {
      firstTry += 1;
      streak += 1;
      bestStreak = Math.max(bestStreak, streak);
    } else {
      streak = 0;
      missed.push(record);
    }
    // null means the step wasn't shown for that problem, so it isn't counted either way.
    if (record.compareRight !== null && record.compareRight !== undefined) compareAsked += 1;
    if (record.signRight !== null && record.signRight !== undefined) signAsked += 1;
    if (record.compareRight) compareRight += 1;
    if (record.signRight) signRight += 1;
  }
  const answered = records.length;
  return {
    answered, points, firstTry, bestStreak, streak, compareRight, signRight, compareAsked, signAsked, missed,
    percent: answered ? Math.round((100 * points) / answered) : null,
    averageTries: answered ? tries / answered : null,
  };
}

/**
 * The set-up to practice: the one with the lowest score, given { type: summary }. Only flagged
 * when at least two set-ups were tried and they don't all score the same.
 */
export function weakestType(summaries) {
  const tried = Object.entries(summaries).filter(([, s]) => s.answered > 0);
  if (tried.length < 2) return null;
  const rate = ([, s]) => s.points / s.answered;
  const lowest = tried.reduce((low, entry) => (rate(entry) < rate(low) ? entry : low));
  return tried.some((entry) => rate(entry) > rate(lowest)) ? lowest[0] : null;
}

/** A length of time in ms as "12 min 5 s", "45 s" or "1 h 3 min". */
export function formatDuration(ms) {
  const seconds = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(seconds / 3600), m = Math.floor((seconds % 3600) / 60), s = seconds % 60;
  if (h) return `${h} h ${m} min`;
  if (m) return `${m} min ${s} s`;
  return `${s} s`;
}
