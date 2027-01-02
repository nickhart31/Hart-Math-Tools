// What the problem makers share: random numbers from a seed, exact fractions, and writing numbers as TeX. No DOM.
import { raw, steps } from '../meets/helpers.js';

/** The same seed always gives the same numbers, so a problem's link opens the same problem again. */
export function randomFrom(seed) {
  let state = seed >>> 0;
  const next = () => { // mulberry32
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (low, high) => low + Math.floor(next() * (high - low + 1));
  const pick = (list) => list[int(0, list.length - 1)];
  const nonzero = (top) => int(1, top) * pick([1, -1]);
  const shuffle = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = int(0, i);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  /** `count` different whole numbers from low to high, in a random order. */
  const distinct = (count, low, high) => shuffle(range(low, high)).slice(0, count);
  return { int, pick, nonzero, shuffle, distinct };
}

export const range = (low, high) => Array.from({ length: Math.max(0, high - low + 1) }, (_, i) => low + i);
export const sum = (list) => list.reduce((a, b) => a + b, 0);
export const product = (list) => list.reduce((a, b) => a * b, 1);
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
export const isPrime = (n) => n > 1 && range(2, Math.floor(Math.sqrt(n))).every((d) => n % d);
export const factorial = (n) => product(range(1, n));
export const choose = (n, k) => Math.round(product(range(n - k + 1, n)) / factorial(k));
export const byNumber = (a, b) => a - b;

// Exact fractions, { n, d } in lowest terms with d > 0. These all take whole numbers too.
export const q = (n, d = 1) => {
  const g = gcd(n, d) * Math.sign(d) || 1;
  return { n: n / g || 0, d: d / g };
};
const fr = (x) => (typeof x === 'number' ? q(x) : x);
export const add = (...list) => list.map(fr).reduce((a, b) => q(a.n * b.d + b.n * a.d, a.d * b.d));
export const mul = (...list) => list.map(fr).reduce((a, b) => q(a.n * b.n, a.d * b.d));
export const sub = (a, b) => add(a, mul(-1, b));
export const div = (a, b) => mul(a, q(fr(b).d, fr(b).n));
export const pow = (a, k) => (k < 0 ? pow(div(1, a), -k) : q(fr(a).n ** k, fr(a).d ** k));
export const size = (x) => fr(x).n / fr(x).d;
export const same = (a, b) => size(sub(a, b)) === 0;
export const among = (x, list) => list.some((y) => same(x, y));

/** As an answer to type: "-7/3". */
export const S = (x) => (fr(x).d === 1 ? `${fr(x).n}` : `${fr(x).n}/${fr(x).d}`);
/** As TeX. */
export const T = (x) => {
  const { n, d } = fr(x);
  return d === 1 ? `${n}` : `${n < 0 ? '-' : ''}\\tfrac{${Math.abs(n)}}{${d}}`;
};
/** As a mixed number in TeX: 178 2/7. */
export const mixed = (x) => {
  const { n, d } = fr(x);
  return d === 1 || n < d ? T(x) : `${Math.floor(n / d)}${T(q(n % d, d))}`;
};

/** (-3) when it is negative, and 3 when it isn't. */
export const par = (x) => (size(x) < 0 ? `(${T(x)})` : T(x));
/** " + 3" or " - 3", to go after something. */
export const plus = (x) => (size(x) < 0 ? ` - ${T(mul(-1, x))}` : ` + ${T(x)}`);
/** 3x, x, -x. */
export const times = (c, letters) => (same(c, 1) ? letters : same(c, -1) ? `-${letters}` : `${T(c)}${letters}`);

/** A sum from [number, letters] parts, without the ones that are 0: [[2, 'x'], [-1, 'y'], [3, '']] is 2x - y + 3. */
export const terms = (...parts) => {
  const kept = parts.filter(([c]) => size(c));
  const one = (c, letters) => (letters ? times(c, letters) : T(c));
  return kept.map(([c, letters], i) => {
    if (!i) return one(c, letters);
    return size(c) < 0 ? ` - ${one(mul(-1, c), letters)}` : ` + ${one(c, letters)}`;
  }).join('') || '0';
};
/** poly([2, 0, -3]) is 2x^2 - 3. */
export const poly = (list, x = 'x') => terms(...list.map((c, i) => {
  const power = list.length - 1 - i;
  return [c, power > 1 ? `${x}^${power > 9 ? `{${power}}` : power}` : power ? x : ''];
}));
/** The factor that is 0 at a root: (x - 3), (2x + 1), or x. */
export const factor = (root, x = 'x') => {
  const { n, d } = fr(root);
  return n ? `(${poly([d, -n], x)})` : x;
};
export const evaluate = (list, x) => list.reduce((total, c) => total * x + c, 0);
/** Multiplies polynomials, each a list of numbers from the highest power down. */
export const expand = (...list) => list.reduce((a, b) => {
  const out = Array(a.length + b.length - 1).fill(0);
  a.forEach((s, i) => b.forEach((t, j) => { out[i + j] += s * t; }));
  return out;
});

/** c√n with every square taken out: { tex, text, out, inside }. `text` is the answer to type. */
export function root(n, c = 1) {
  let [out, inside] = [1, n];
  for (let k = Math.floor(Math.sqrt(n)); k > 1; k -= 1) if (inside % (k * k) === 0) { inside /= k * k; out *= k; }
  const whole = mul(out, c);
  if (inside === 1) return { tex: T(whole), text: S(whole), out: whole, inside };
  const top = Math.abs(whole.n) === 1 ? '' : Math.abs(whole.n);
  const sign = whole.n < 0 ? '-' : '';
  return {
    tex: whole.d > 1 ? `${sign}\\tfrac{${top}\\sqrt{${inside}}}{${whole.d}}` : `${sign}${top}\\sqrt{${inside}}`,
    text: `${sign}${top}√${inside}${whole.d > 1 ? `/${whole.d}` : ''}`,
    out: whole,
    inside,
  };
}

/** The sides of right triangles with whole numbers: two legs, then the hypotenuse. */
export const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]];

/** Money in words (not in math): \$12.50, or \$12. */
export const usd = (n) => `\\$${n.toLocaleString('en-US', Number.isInteger(n) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const commas = (n) => n.toLocaleString('en-US');
export const nth = (n) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
/** "3, 5 and 7" */
export const listed = (list, word = 'and') => (list.length > 1 ? `${list.slice(0, -1).join(', ')} ${word} ${list.at(-1)}` : `${list[0]}`);
export const NAMES = ['Maya', 'Leo', 'Priya', 'Sam', 'Nora', 'Eli', 'Zoe', 'Omar', 'Ruby', 'Theo', 'Ana', 'Jack'];

/** Is a number far enough from halfway that rounding it can't go wrong? */
export const safeToRound = (x, places = 0) => Math.abs(((x * 10 ** places) % 1) - 0.5) > 0.03;

// Writing the work.
/** What a maker returns: the numbers in the problem, its words, its answer, then a title and a body for each step. */
export const made = (given, text, answer, ...solution) => ({ given, text, answer, steps: steps(...solution) });
export const whole = (...list) => list.every(Number.isInteger);
export const ratio = (a, b) => { const g = gcd(a, b); return [a / g, b / g]; };
/** A rule's number or fraction, such as 3 or '-3/2'. */
export const frac = (x) => (typeof x === 'number' ? q(x) : q(...x.split('/').map(Number)));
export const cents = (x) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-7;
export const tidy = (x, places = 4) => Number(x.toFixed(places));

/** x^3, x or nothing. */
export const up = (x, k) => (k === 0 ? '' : k === 1 ? x : `${x}^${String(k).length > 1 ? `{${k}}` : k}`);
/** One term as an answer to type: -20x^3y^3, or 35x^3/32. */
export const mono = (c, letters) => {
  const { n, d } = mul(c, 1);
  const front = letters && Math.abs(n) === 1 ? (n < 0 ? '-' : '') : n;
  return `${front}${letters.replace(/[{}]/g, '')}${d > 1 ? `/${d}` : ''}`;
};
/** n(n - 1)..., k numbers multiplied. */
export const falling = (n, k) => range(0, k - 1).map((i) => n - i);
export const perm = (n, k) => product(falling(n, k));
export const dots = (list) => list.join(raw` \cdot `);
/** The work for "n choose k", with the smaller k: \frac{10 \cdot 9}{2 \cdot 1} = 45. */
export const chosen = (n, k) => {
  const less = Math.min(k, n - k);
  if (!less) return '1';
  if (less === 1) return `${n}`;
  return raw`\frac{${dots(falling(n, less))}}{${dots(falling(less, less))}} = ${choose(n, k)}`;
};
/** Says why the smaller k is used. */
export const swap = (n, k) => (n - k < k ? raw` Choosing ${k} of ${n} is the same as choosing the ${n - k} to leave out.` : '');
/** A power of a number in parentheses when it needs them: 3^4, (-2)^3, (1/2)^5. */
export const raised = (x, k) => {
  const base = size(x) < 0 || mul(x, 1).d > 1 ? raw`\left(${T(x)}\right)` : T(x);
  return k === 1 ? base : `${base}^${String(k).length > 1 ? `{${k}}` : k}`;
};
export const tally = (word) => {
  const counts = {};
  for (const letter of word) counts[letter] = (counts[letter] ?? 0) + 1;
  return counts;
};
export const repeats = (word) => Object.entries(tally(word)).filter(([, k]) => k > 1);
export const sayRepeats = (word) => listed(repeats(word).map(([letter, k]) => `${['', '', 'two', 'three', 'four', 'five'][k]} ${letter}’s`));

/** Synthetic division: the rows, as TeX, and the numbers it ends with (the last one is the remainder). */
export const synthetic = (list, root) => {
  const low = [];
  for (const c of list) low.push(add(c, low.length ? mul(low.at(-1), root) : 0));
  const middle = low.slice(0, -1).map((c) => mul(c, root));
  return {
    low,
    tex: raw`$$\begin{array}{r|${'r'.repeat(list.length)}} ${T(root)} & ${list.map(T).join(' & ')} \\ & & ${middle.map(T).join(' & ')} \\ \hline & ${low.map(T).join(' & ')} \end{array}$$`,
  };
};
/** Every step of dividing polynomials: each part of the answer, and what is left after it. */
export const longDivision = (top, by) => {
  let left = [...top];
  const parts = [];
  while (left.length >= by.length) {
    const c = left[0] / by[0];
    const degree = left.length - by.length;
    const taken = by.map((b) => b * c);
    const next = left.map((x, i) => x - (taken[i] ?? 0)).slice(1);
    parts.push({ c, degree, taken: [...taken, ...Array(degree).fill(0)], next });
    left = next;
  }
  return { parts, left };
};
export const divisionSteps = (top, by) => longDivision(top, by).parts.filter(({ c }) => c).map(({ c, degree, taken, next }) =>
  raw`Use $${poly([c, ...Array(degree).fill(0)])}$. Multiply it by $${poly(by)}$ and subtract: $$-(${poly(taken)})$$ $$\text{leaves } ${poly(next)}$$`).join('\n\n');
