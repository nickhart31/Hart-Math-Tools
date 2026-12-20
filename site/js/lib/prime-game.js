// Prime Factor game: the numbers, the checks, the points and the saved scores. No DOM, so it can
// be unit tested. The student builds the factor tree; nothing here factors a number for them on
// screen except the answer shown after a missed problem.
import { primeFactors, isPrime } from './math.js';

export { isPrime };

export const LEVELS = Object.freeze({
  easy: { label: 'Easy', note: 'up to 100', min: 4, max: 100, minFactors: 2, maxPrime: 47, base: 10 },
  medium: { label: 'Medium', note: 'up to 500', min: 40, max: 500, minFactors: 3, maxPrime: 19, base: 15 },
  hard: { label: 'Hard', note: 'up to 1,000, larger primes', min: 150, max: 1000, minFactors: 3, maxPrime: 31, minLargest: 7, base: 20 },
});
export const LEVEL_IDS = Object.keys(LEVELS);

/** Timer choices in seconds; 0 is no timer. */
export const TIMERS = [0, 60, 120, 180];

export const POINTS = Object.freeze({ mistake: 2, hint: 3, exponents: 3, order: 2 });

/** How many prime factors n has, counting repeats (84 = 2 × 2 × 3 × 7 has 4). */
export function factorCount(n) {
  return primeFactors(n).reduce((sum, [, e]) => sum + e, 0);
}

/** Every number a level can ask for. */
export function levelNumbers(level) {
  const L = LEVELS[level];
  const out = [];
  for (let n = L.min; n <= L.max; n++) {
    const f = primeFactors(n);
    const count = f.reduce((s, [, e]) => s + e, 0);
    const largest = f[f.length - 1][0];
    if (count < L.minFactors || largest > L.maxPrime) continue;
    if (L.minLargest && largest < L.minLargest) continue;
    out.push(n);
  }
  return out;
}

/** A number for this level, not one of the `recent` ones when that can be helped. */
export function makeNumber(level, rng = Math.random, recent = []) {
  const all = levelNumbers(level);
  const fresh = all.filter((n) => !recent.includes(n));
  const pool = fresh.length ? fresh : all;
  return pool[Math.floor(rng() * pool.length)];
}

/** Read a whole number from a box; null when it isn't one. */
export function readWhole(raw) {
  const s = String(raw ?? '').trim();
  return /^\d+$/.test(s) ? Number(s) : null;
}

/**
 * Check a split of n into a × b.
 * { ok: true } or { ok: false, mistake: boolean, message }.
 * `mistake` is false for a slip that costs nothing, such as an empty box.
 */
export function checkSplit(n, a, b) {
  if (a === null || b === null) {
    return { ok: false, mistake: false, message: 'Type a whole number in both boxes.' };
  }
  if (a * b !== n) {
    return { ok: false, mistake: true, message: `${a} × ${b} = ${a * b}, not ${n}. Try two other factors.` };
  }
  if (isPrime(n)) {
    return {
      ok: false, mistake: true,
      message: `${n} is prime: its only factors are 1 and ${n}, so it can't be split. Mark it as prime.`,
    };
  }
  if (a === 1 || b === 1) {
    return {
      ok: false, mistake: false,
      message: `Splitting with 1 doesn't break ${n} down. Use two factors that are both bigger than 1.`,
    };
  }
  return { ok: true };
}

/** Check a "this is prime" mark on n. */
export function checkPrimeMark(n) {
  if (isPrime(n)) return { ok: true };
  return { ok: false, mistake: true, message: `${n} isn't prime: it can still be split into two factors.` };
}

/** A hint for the number the student is on; it costs points. */
export function hintFor(n) {
  if (isPrime(n)) return `${n} has no factors other than 1 and ${n}. Mark it as prime.`;
  const p = primeFactors(n)[0][0];
  if (p === 2) return `${n} is even, so try dividing it by 2.`;
  if (p === 3) return `The digits of ${n} add up to a multiple of 3, so try dividing it by 3.`;
  if (p === 5) return `${n} ends in ${n % 10}, so try dividing it by 5.`;
  return `${n} isn't divisible by 2, 3 or 5. Try dividing it by ${p}.`;
}

export const FINAL_HINT =
  'Write each circled prime, joined with ×. A prime that shows up more than once can use an exponent: 2 × 2 × 2 is 2³ (type 2^3).';

const SUPERSCRIPTS = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };

const TO_SUPERSCRIPT = Object.fromEntries(Object.entries(SUPERSCRIPTS).map(([sup, d]) => [d, sup]));

/**
 * Tidy the answer box as the student types: "^" and the digits after it become a superscript
 * exponent (2^3 → 2³), and x or * becomes ×. Returns the new text and where the cursor goes.
 */
export function liveFormat(value, caret = value.length) {
  let out = '';
  let newCaret = null;
  for (let i = 0; i < value.length; i++) {
    if (i === caret) newCaret = out.length;
    const c = value[i];
    if (c === '^' && /\d/.test(value[i + 1] ?? '')) {
      let j = i + 1;
      while (j < value.length && /\d/.test(value[j])) {
        if (j === caret) newCaret = out.length;
        out += TO_SUPERSCRIPT[value[j]];
        j++;
      }
      i = j - 1;
    } else {
      out += /[xX*]/.test(c) ? '×' : c;
    }
  }
  return { value: out, caret: newCaret ?? out.length };
}

/**
 * Read a typed factorization such as "2^2 × 3 × 7", "2²·3·7" or "2*2*3*7".
 * Returns { terms: [{ base, exp, usedExp }] } or { error }.
 */
export function parseAnswer(raw) {
  let s = String(raw ?? '').trim();
  if (!s) return { error: 'Type the prime factorization first.' };
  if (/[⁰¹²³⁴⁵⁶⁷⁸⁹]\s*\d/.test(s)) return { error: 'Put a × between each prime and the next.' };
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => '^' + [...m].map((c) => SUPERSCRIPTS[c]).join(''));
  s = s.replace(/\s+/g, '').replace(/[×xX*·•⋅]/g, '*').replace(/\*\*/g, '^');
  const parts = s.split('*');
  const terms = [];
  for (const part of parts) {
    const m = /^(\d+)(?:\^(\d+))?$/.exec(part);
    if (!m) {
      return { error: 'Write it like 2² × 3 × 7: primes joined with ×, and ^ before an exponent.' };
    }
    terms.push({ base: Number(m[1]), exp: m[2] === undefined ? 1 : Number(m[2]), usedExp: m[2] !== undefined });
  }
  return { terms };
}

/**
 * Check a parsed answer for n. Returns { correct, message, exponents, order } where exponents and
 * order say whether the bonuses were earned (only when they apply to this number).
 */
export function checkAnswer(n, terms) {
  const notPrime = terms.find((t) => !isPrime(t.base));
  const product = terms.reduce((p, t) => p * t.base ** t.exp, 1);
  if (notPrime) {
    const why = notPrime.base < 2 ? `${notPrime.base} isn't prime` : `${notPrime.base} isn't prime, so it can be split further`;
    return { correct: false, message: `${why}.`, exponents: false, order: false };
  }
  if (terms.some((t) => t.exp < 1)) {
    return { correct: false, message: 'An exponent has to be 1 or more.', exponents: false, order: false };
  }
  if (product !== n) {
    return { correct: false, message: `Those primes multiply to ${product}, not ${n}.`, exponents: false, order: false };
  }
  const expected = primeFactors(n);
  const repeated = expected.some(([, e]) => e > 1);
  const bases = terms.map((t) => t.base);
  const sameBaseTwice = new Set(bases).size !== bases.length;
  const exponents = repeated && !sameBaseTwice && terms.every((t) => t.exp === 1 || t.usedExp);
  const order = expected.length > 1 && bases.every((b, i) => i === 0 || b >= bases[i - 1]);
  return { correct: true, message: '', exponents, order };
}

/**
 * Points for one problem. A missed problem scores 0. Mistakes and hints come off the level's
 * points (not below 0); the bonuses are added after that.
 */
export function scoreProblem({ level, correct, mistakes = 0, hints = 0, exponents = false, order = false }) {
  if (!correct) return { points: 0, base: 0, bonus: 0 };
  const base = Math.max(0, LEVELS[level].base - mistakes * POINTS.mistake - hints * POINTS.hint);
  const bonus = (exponents ? POINTS.exponents : 0) + (order ? POINTS.order : 0);
  return { points: base + bonus, base, bonus };
}

/** n's prime factorization as text: [[2, 2], [3, 1]] → "2^2 × 3". */
export function factorText(n) {
  return primeFactors(n).map(([p, e]) => (e > 1 ? `${p}^${e}` : `${p}`)).join(' × ');
}

// ---- Saved settings and scores (localStorage keys apart from the other tools') ----

export const SETTINGS_KEY = 'pf-settings';
export const SCORES_KEY = 'pf-scores';

export const DEFAULTS = Object.freeze({ level: 'easy', timer: 0, autoPrime: false });

export function cleanSettings(saved) {
  const s = saved && typeof saved === 'object' ? saved : {};
  return {
    level: LEVEL_IDS.includes(s.level) ? s.level : DEFAULTS.level,
    timer: TIMERS.includes(s.timer) ? s.timer : DEFAULTS.timer,
    autoPrime: s.autoPrime === true,
  };
}

const count = (v) => (Number.isInteger(v) && v > 0 ? v : 0);

/** { easy: { problems, correct, points, best: { 60: points, ... } }, ... } */
export function cleanScores(saved) {
  const s = saved && typeof saved === 'object' ? saved : {};
  return Object.fromEntries(LEVEL_IDS.map((id) => {
    const l = s[id] ?? {};
    const problems = count(l.problems);
    const best = Object.fromEntries(TIMERS.filter((t) => t > 0 && count(l.best?.[t]) > 0).map((t) => [t, count(l.best[t])]));
    return [id, { problems, correct: Math.min(count(l.correct), problems), points: count(l.points), best }];
  }));
}

function read(key, storage) {
  try {
    return JSON.parse(storage.getItem(key));
  } catch {
    return null;
  }
}

export const loadSettings = (storage = globalThis.localStorage) => cleanSettings(read(SETTINGS_KEY, storage));

export function saveSettings(settings, storage = globalThis.localStorage) {
  const clean = cleanSettings(settings);
  storage.setItem(SETTINGS_KEY, JSON.stringify(clean));
  return clean;
}

export const loadScores = (storage = globalThis.localStorage) => cleanScores(read(SCORES_KEY, storage));

/** Count one finished problem and save. */
export function recordProblem(level, correct, points, storage = globalThis.localStorage) {
  const scores = loadScores(storage);
  scores[level].problems += 1;
  if (correct) scores[level].correct += 1;
  scores[level].points += points;
  storage.setItem(SCORES_KEY, JSON.stringify(scores));
  return scores;
}

/** Save a timed round's points if they beat the best. Returns { scores, isBest }. */
export function recordRound(level, seconds, points, storage = globalThis.localStorage) {
  const scores = loadScores(storage);
  const isBest = points > 0 && points > (scores[level].best[seconds] ?? 0);
  if (isBest) scores[level].best[seconds] = points;
  storage.setItem(SCORES_KEY, JSON.stringify(scores));
  return { scores, isBest };
}

export function resetScores(storage = globalThis.localStorage) {
  storage.removeItem(SCORES_KEY);
  return loadScores(storage);
}

/** Accuracy as a whole percent, or null before any problem. */
export const accuracy = ({ problems, correct }) => (problems ? Math.round((100 * correct) / problems) : null);
