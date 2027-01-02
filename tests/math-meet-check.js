// How the Math Meet tests work an answer out again and compare it, and the math they share. No tests are here.
import assert from 'node:assert/strict';
import { checkAnswer, parseExpression, parseSet } from '../site/math-meet/js/lib/answers.js';
import { paperById, paperQuestions } from '../site/math-meet/js/lib/library.js';

// From here on, each paper's answers are worked out in one list, in the order of the paper's questions.
export const ints = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
export const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export const factors = (n) => ints(1, n).filter((d) => n % d === 0).length;
export const primes = ints(2, 200).filter((n) => factors(n) === 2);
export const sum = (list) => list.reduce((a, b) => a + b, 0);
export const det = (M) => (M.length === 1 ? M[0][0]
  : sum(M[0].map((v, j) => (-1) ** j * v * det(M.slice(1).map((row) => row.filter((_, k) => k !== j))))));
export const times = (A, B) => A.map((row) => B[0].map((_, j) => sum(row.map((v, k) => v * B[k][j]))));
/** Solves a system with Cramer's rule. */
export const solve = (M, right) => M.map((_, k) => det(M.map((row, i) => row.map((v, j) => (j === k ? right[i] : v)))) / det(M));

export const product = (list) => list.reduce((a, b) => a * b, 1);
export const choose = (n, k) => (k < 0 || k > n ? 0 : product(ints(1, k).map((i) => (n - k + i) / i)));
export const nearly = (a, b) => Math.abs(a - b) < 1e-7;
export const degrees = Math.PI / 180;
export const [sin, cos, tan] = [Math.sin, Math.cos, Math.tan].map((f) => (d, minutes = 0) => f((d + minutes / 60) * degrees));
/** An angle in degrees from its cosine, sine or tangent. */
export const [acos, asin, atan] = [Math.acos, Math.asin, Math.atan].map((f) => (n) => f(n) / degrees);
export const distance = ([a, b], [c, d]) => Math.hypot(a - c, b - d);
/** The line through two points as [slope, y-intercept]. */
export const through = ([a, b], [c, d]) => [(d - b) / (c - a), b - (a * (d - b)) / (c - a)];
/** Where two lines [slope, y-intercept] meet. */
export const meet = ([m, b], [n, c]) => [(c - b) / (m - n), (m * (c - b)) / (m - n) + b];
export const perimeter = (points) => sum(points.map((p, i) => distance(p, points[(i + 1) % points.length])));
/** The three points that finish a parallelogram. */
export const fourth = ([p, q, r]) => [[p, q, r], [p, r, q], [q, r, p]].map(([u, v, w]) => [u[0] + v[0] - w[0], u[1] + v[1] - w[1]]);
/** The value at x of the quadratic through three points. */
export const quadratic = (points) => {
  const [a, b, c] = solve(points.map(([x]) => [x * x, x, 1]), points.map((p) => p[1]));
  return (x) => a * x * x + b * x + c;
};
export const primesTo = (n) => primes.filter((p) => p <= n);
/** Complex numbers as [re, im]. */
export const cAdd = (...all) => all.reduce((a, b) => [a[0] + b[0], a[1] + b[1]]);
export const cTimes = (...all) => all.reduce(([a, b], [c, d]) => [a * c - b * d, a * d + b * c]);
export const conjugate = ([a, b]) => [a, -b];
export const cDivide = (a, b) => cTimes(a, conjugate(b)).map((n) => n / (b[0] ** 2 + b[1] ** 2));
/** A polynomial, highest power first, at a complex number. */
export const cAt = (list, x) => list.reduce((total, n) => cAdd(cTimes(total, x), [n, 0]), [0, 0]);
/** Every group of k things from a list. */
export const groups = (list, k) => (k ? list.flatMap((x, i) => groups(list.slice(i + 1), k - 1).map((g) => [x, ...g])) : [[]]);
export const diagonals = (n) => (n * (n - 3)) / 2;
/** Where f changes sign between two places, by halving. */
export function zero(f, low, high) {
  for (let i = 0; i < 100; i += 1) {
    const middle = (low + high) / 2;
    if (Math.sign(f(middle)) === Math.sign(f(low))) low = middle; else high = middle;
  }
  return low;
}
/** Multiplies polynomials written as lists of coefficients, x⁰ first. */
export const multiply = (...all) => all.reduce((p, q) => {
  const out = Array(p.length + q.length - 1).fill(0);
  p.forEach((a, i) => q.forEach((b, j) => { out[i + j] += a * b; }));
  return out;
});
export const below = (a, b) => a < b - 1e-9;
export const atMost = (a, b) => a <= b + 1e-9;

/**
 * `worked` has each answer found another way: a number, a list of numbers, a function of the letters in an
 * expression, a date, letters in order, a list of complex numbers [re, im], or for an inequality a test of whether x fits (with below and atMost, so its ends are exact).
 */
export const checkPaper = (id, worked) => checkAnswers(paperQuestions(paperById(id)), worked);
export function checkAnswers(questions, worked) {
  assert.equal(questions.length, worked.length);
  questions.forEach(({ id: name, answer }, i) => {
    const want = worked[i];
    const near = (text, expected, letters = {}) => {
      const value = parseExpression(text, answer.cased, answer.trig, /log/.test(text)).at(letters);
      assert.ok(Math.abs(value - expected) < 1e-9 * Math.max(1, Math.abs(expected)), `${name}: ${text} should be ${expected}`);
    };
    if (answer.letters) return; // such as m² + n² = p², a rule and not a number
    if (['date', 'order', 'letter', 'word', 'minutes', 'phrase'].includes(answer.type)) assert.equal(answer.value, want);
    else if (answer.type === 'complex') {
      const typed = want.map(([re, im]) => `${re.toFixed(9)} + ${im.toFixed(9)}i`.replace('+ -', '- '));
      assert.equal(checkAnswer(answer, typed.join(' or ')), 'right', `${name}: ${typed}`);
      const signs = answer.values.reduce((n, text) => n + (text.includes('±') ? 2 : 1), 0);
      assert.equal(signs, want.length, name);
    }
    else if (answer.type === 'points' && Array.isArray(want[0][0])) { // points of complex numbers
      const typed = want.map((point) => `(${point.map(([re, im]) => `${re.toFixed(9)} + ${im.toFixed(9)}i`.replace('+ -', '- ')).join(', ')})`);
      assert.equal(checkAnswer(answer, typed.join(', ')), 'right', `${name}: ${typed}`);
    }
    else if (['equation', 'equations'].includes(answer.type)) { // `want` is enough points to fix the graph, or a list of these for each one
      const equations = answer.values || [answer.value];
      const graphs = answer.values ? want : [want];
      assert.equal(equations.length, graphs.length, name);
      equations.forEach((text, k) => {
        const [left, right] = text.split('=').map((side) => parseExpression(side));
        for (const [x, y] of graphs[k]) assert.ok(Math.abs(left.at({ x, y }) - right.at({ x, y })) < 1e-9, `${name}: (${x}, ${y})`);
        assert.ok(Math.abs(left.at({ x: 0.3, y: 0.7 }) - right.at({ x: 0.3, y: 0.7 })) > 1e-3, name);
      });
    } else if (['digits', 'time', 'length'].includes(answer.type)) assert.equal(checkAnswer(answer, want), 'right', name);
    else if (answer.type === 'matrix') {
      const typed = want.map((row) => row.map((n) => (typeof n === 'number' ? n.toFixed(10) : n)).join(', ')).join('; ');
      assert.equal(checkAnswer(answer, typed), 'right', `${name}: ${typed}`);
    } else if (answer.type === 'interval') {
      const pieces = parseSet(answer.value);
      const end = ({ value }) => Number(value.n) / Number(value.d);
      const inside = (x) => pieces.some(({ low, high }) => (!low || (low.closed ? atMost : below)(end(low), x))
        && (!high || (high.closed ? atMost : below)(x, end(high))));
      for (const x of [...ints(-84 * 12, 84 * 50).map((k) => k / 84), ...ints(51, 400)]) assert.equal(inside(x), want(x), `${name}: x = ${x}`);
    } else if (typeof want === 'function') {
      let tried = 0;
      for (const [start, size] of [[0, 1], [5, 4], [4, 20]]) { // the last is small, for a root like √(9 - 4x²)
        const letters = 'abcdefghijklmnopqrstuvwxyzABEPR';
        const v = Object.fromEntries([...letters].map((x, k) => [x, (size > 4 ? 0 : 1) + ((k * 7 + start) % 27) / size]));
        if (size > 4 && tried) break;
        if (!Number.isFinite(want(v))) continue;
        near(answer.value, want(v), v);
        tried += 1;
      }
      assert.ok(tried, name);
    } else {
      const texts = [answer.values || answer.value].flat(2);
      const wanted = [want].flat(2);
      assert.equal(texts.length, wanted.length, name);
      const v = { a: 2, b: 3, c: 5, d: 11, m: 9, t: 4, y: 7 }; // for a list of functions of these letters
      texts.forEach((text, k) => (typeof wanted[k] === 'function' ? near(text, wanted[k](v), v) : near(text.replace(':', '/'), wanted[k])));
    }
  });
}

export const median = (list) => {
  const sorted = [...list].sort((a, b) => a - b);
  const k = (sorted.length - 1) / 2;
  return (sorted[Math.floor(k)] + sorted[Math.ceil(k)]) / 2;
};
export const mean = (list) => sum(list) / list.length;
export const mode = (list) => [...new Set(list)].sort((a, b) => list.filter((n) => n === b).length - list.filter((n) => n === a).length)[0];
export const range = (list) => Math.max(...list) - Math.min(...list);
/** Quartiles 1 and 3: the medians of the numbers below and above the middle. */
export const quartiles = (list) => {
  const sorted = [...list].sort((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);
  return [median(sorted.slice(0, half)), median(sorted.slice(-half))];
};
/** Ax² + Cy² + Dx + Ey + F = 0 as its center and what its squares equal. */
export const conic = (A, C, D, E, F) => {
  const [h, k] = [-D / (2 * A), -E / (2 * C)];
  return { h, k, equals: A * h * h + C * k * k - F };
};
/** The angles in degrees, from `low` up to but not including `high`, where f is 0. Angles go by half degrees. */
export const turns = (f, low, high) => ints(low * 2, high * 2 - 1).map((n) => n / 2).filter((d) => Math.abs(f(d)) < 1e-9);
/** The sum of all the coefficients of the top and bottom is their values at 1, added. */
export const atOne = (...polys) => sum(polys.map((p) => sum(p)));
export const plus = (...polys) => polys.reduce((p, q) => ints(0, Math.max(p.length, q.length) - 1).map((i) => (p[i] || 0) + (q[i] || 0)));
export const minus = (p) => p.map((n) => -n);

export const transpose = (A) => A[0].map((_, j) => A.map((row) => row[j]));
export const combine = (A, x, B, y) => A.map((row, i) => row.map((v, j) => x * v + y * B[i][j]));
export const factorList = (n) => ints(1, n).filter((d) => n % d === 0);
export const lcm = (...list) => list.reduce((a, b) => (a * b) / gcd(a, b));
/** The area inside points listed in order. */
export const shoelace = (p) => Math.abs(sum(p.map(([x, y], i) => x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y))) / 2;
/** Whole numbers, and all the thirds and so on between -50 and 50, where f is 0. */
export const inOrder = (list, k) => (k ? list.flatMap((x) => inOrder(list.filter((y) => y !== x), k - 1).map((g) => [x, ...g])) : [[]]);
export const near = (a, b) => assert.ok(nearly(a, b), `${a} should be ${b}`);
export const roots = (f, parts = 1) => ints(-50 * parts, 50 * parts).map((k) => k / parts).filter((x) => Math.abs(f(x)) < 1e-9);
export const firstInt = (fits, from = 1) => { let n = from; while (!fits(n)) n += 1; return n; };
/** Every order of a list. */
export const orders = (list) => (list.length ? list.flatMap((x, i) => orders(list.filter((_, j) => j !== i)).map((rest) => [x, ...rest])) : [[]]);

/** The numbers in the order of the answer, once each one is seen to make f zero. */
export const zeros = (f, ...list) => { for (const n of list) near(f(n) / 1e3, 0); return list; };
/** The term of (a + b)^n with b used k times, as a number. */
export const term = (n, k, a, b) => choose(n, k) * a ** (n - k) * b ** k;
/** The first k where the power of x in a term is right: in (x^p + x^q)^n. */
export const which = (n, p, q, power) => ints(0, n).find((k) => p * (n - k) + q * k === power);
export const arithmetic = (first, step) => (n) => first + step * (n - 1);
export const addUp = (f, from, to) => sum(ints(from, to).map(f));
/** An endless sum, added until the rest is too small to matter. */
export const endless = (f) => addUp(f, 0, 3000);
export const heron = (a, b, c) => { const s = (a + b + c) / 2; return Math.sqrt(s * (s - a) * (s - b) * (s - c)); };
export const ball = (r) => (4 / 3) * Math.PI * r ** 3;
export const cone = (r, h) => (Math.PI * r * r * h) / 3;
/** The sum of the coefficients of a polynomial in x is its value at 1. */
export const poly = (...list) => (x) => list.reduce((total, n) => total * x + n, 0);
/** What is left when one polynomial (highest power first) is divided by another, and the quotient. */
export const divide = (top, bottom) => {
  const left = [...top];
  const quotient = [];
  while (left.length >= bottom.length) {
    const n = left[0] / bottom[0];
    quotient.push(n);
    bottom.forEach((b, i) => { left[i] -= n * b; });
    near(left.shift(), 0);
  }
  return { quotient, left };
};
/** A value that f takes at a number, found by halving, for an equation with one answer. */
export const solveFor = (f, low, high) => zero(f, low, high);
/** The one place where a straight line f is 0. */
export const level = (f) => -f(0) / (f(1) - f(0));
/** Two points on the line through a point with a slope. */
export const along = ([x, y], m) => [[x, y], [x + 1, y + m]];
export const factorial = (n) => product(ints(1, n));
/** The part of a list that fits, as a fraction. */
export const chance = (list, fits) => list.filter(fits).length / list.length;
/** Every way to fill k places from a list, using a thing as often as you like: every roll of k dice, and so on. */
export const every = (list, k) => (k ? list.flatMap((x) => every(list, k - 1).map((rest) => [x, ...rest])) : [[]]);
export const to = (n, places) => Math.round(n * 10 ** places) / 10 ** places;
export const size = ([a, b]) => Math.hypot(a, b);
export const cPower = (z, n) => ints(1, n).reduce((total) => cTimes(total, z), [1, 0]);
/** The complex numbers, once each one is seen to make f zero. */
export const cZeros = (f, ...list) => { for (const z of list) near(size(f(z)) / 1e2, 0); return list; };
/** The same for a polynomial, from its coefficients, highest power first. */
export const cRoots = (coefficients, ...list) => cZeros((z) => cAt(coefficients, z), ...list);
/** The corners of a regular polygon. */
export const corners = (n, side) => ints(0, n - 1).map((k) => [cos, sin].map((f) => (f((360 * k) / n) * side) / (2 * sin(180 / n))));
export const middle = ([a, b], [c, d]) => [(a + c) / 2, (b + d) / 2];
/** The angle at v between p and q, in degrees. */
export const angleAt = (p, v, q) => {
  const [[a, b], [c, d]] = [p, q].map(([x, y]) => [x - v[0], y - v[1]]);
  return acos((a * c + b * d) / Math.hypot(a, b) / Math.hypot(c, d));
};
/** Where segments between the points cross inside, each place once. */
export const crossings = (points) => {
  const found = [];
  const lines = groups(points, 2);
  for (const [[p, q], [r, s]] of groups(lines, 2)) {
    const M = [[q[0] - p[0], r[0] - s[0]], [q[1] - p[1], r[1] - s[1]]];
    if (Math.abs(det(M)) < 1e-9) continue;
    const [t, u] = solve(M, [r[0] - p[0], r[1] - p[1]]);
    if ([t, u].some((n) => n < 1e-9 || n > 1 - 1e-9)) continue;
    const place = [p[0] + t * M[0][0], p[1] + t * M[1][0]];
    if (!found.some((other) => distance(other, place) < 1e-7)) found.push(place);
  }
  return found;
};
