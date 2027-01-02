// The Math Meet papers of Meets 2 to 5 from before 2021, each answer worked out again from its problem.
// Their answer keys have mistakes, so these matter even more.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  sin, cos, atan, ints, gcd, primes, sum, times, solve, product, choose, nearly, through, cAt, groups, zero,
  multiply, below, atMost, checkPaper, factorList, shoelace, inOrder, near, roots, firstInt, orders,
} from './math-meet-check.js';

const { sqrt, cbrt, PI, abs, hypot, atan: arctan } = Math;
/** The numbers in the order of the answer, once each one is seen to make f zero. */
const zeros = (f, ...list) => { for (const n of list) near(f(n) / 1e3, 0); return list; };
/** The term of (a + b)^n with b used k times, as a number. */
const term = (n, k, a, b) => choose(n, k) * a ** (n - k) * b ** k;
/** The first k where the power of x in a term is right: in (x^p + x^q)^n. */
const which = (n, p, q, power) => ints(0, n).find((k) => p * (n - k) + q * k === power);
const arithmetic = (first, step) => (n) => first + step * (n - 1);
const addUp = (f, from, to) => sum(ints(from, to).map(f));
/** An endless sum, added until the rest is too small to matter. */
const endless = (f) => addUp(f, 0, 3000);
const heron = (a, b, c) => { const s = (a + b + c) / 2; return sqrt(s * (s - a) * (s - b) * (s - c)); };
const ball = (r) => (4 / 3) * PI * r ** 3;
const cone = (r, h) => (PI * r * r * h) / 3;
/** The sum of the coefficients of a polynomial in x is its value at 1. */
const poly = (...list) => (x) => list.reduce((total, n) => total * x + n, 0);
/** What is left when one polynomial (highest power first) is divided by another, and the quotient. */
const divide = (top, bottom) => {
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
const solveFor = (f, low, high) => zero(f, low, high);

test('the 1988 to 1992 Meet 2 answers match the problems', () => {
  checkPaper('1988-11', [
    firstInt((n) => arithmetic(4, 7)(n) === 1124),
    zeros((a) => a + a * (1 - a / 6) - 4.5, 3, 9),
    firstInt((n) => { const b = (-10 + sqrt(100 + 4 * n * n)) / 2; return nearly(b + 5, n + 1) && n > 1; }) * 13,

    (() => { const six = ints(1, 6).flatMap((a) => ints(1, 6).map((b) => [a, b])).filter((d) => sum(d) === 6); return six.filter((d) => d.includes(2)).length / six.length; })(),
    term(8, which(8, 3, 0, 9), 4, -1 / 2),
    new Set(orders([...'THEATRE']).filter((w) => 'EA'.includes(w[0]) && 'EA'.includes(w[6])).map((w) => w.join(''))).size,

    (k) => atMost(0, 49 + 12 * k),
    -3 * 2, // T√2 + 6√2 = 0
    (() => { const m = multiply([1, 3, 9, 3], [1, 1]); return (m[2] / 6 + m[3] / 4) * m[4]; })(),

    solveFor((r) => PI * 9 - 2 * PI * r * r, 0, 3),
    ({ b, h, m }) => b - (b * h) / (2 * (h + m)),
    solveFor((e) => sqrt(3) * e - e - 4, 0, 50) ** 3,
  ]);
  checkPaper('1989-11', [
    sum(ints(51, 349).filter((n) => n % 10 === 1)),
    -7 + (3 * 36) / 8,
    firstInt((n) => n % 4 === 10 % 4 && n % 5 === 47 % 5 && n % 7 === 23 % 7, 700),

    ints(1, 449).filter((n) => /^[124578]+$/.test(n) && new Set(`${n}`).size === `${n}`.length).length,
    firstInt((n) => term(n, 2, 1, 4) === 576, 3),
    (() => { const all = groups(ints(1, 20), 3); return all.filter((g) => g.filter((n) => primes.includes(n)).length > 1).length / all.length; })(),

    ({ x }) => { const [P, Q] = solve([[2, 1], [-1, 1]], [17 - 12, -10 - 3]); return 3 * x * x + P * x + Q; },
    -3 - 1 - 3,
    [4, 30].flatMap((k) => roots((x) => 8 * x ** 3 + 14 * x * x - 17 * k * x + k * k, 8)).filter((x) => x > 0 && x !== 2),
  ]);
  checkPaper('1991-11', [
    5 + 2 / (3 - 5 / (2 - 3 / (5 - 2 / 3))),
    [57, 56, 55].reduce((total, n) => (total + ints(1, 100).reduce((a) => (a * n) % 10, 1)) % 10, 0),
    (() => { const ok = (x) => [9 / 20, 15 / 28, 21 / 32].every((f) => nearly(f * x, Math.round(f * x))); return firstInt((n) => ok(n / 3)) / 3; })(),

    firstInt((n) => 3 * sum(ints(1, n)) === 165),
    endless((n) => 88 * 0.75 ** n),
    addUp(arithmetic(36 + 12, -6), 1, 10),

    zeros(poly(12, -1, -24, -12), (3 + sqrt(105)) / 8, (3 - sqrt(105)) / 8),
    multiply([1, -1, 2], [1, -3])[1],
    (() => { const list = [[0, 2], [-3 / 2, 0], [2, 0]]; for (const z of list) near(hypot(...cAt([2, -1, 2, -4, -24], z)), 0); return list; })(),

    18 / (shoelace([[0, 0], [2, 0], [5, 2], [1, 2]]) / shoelace([[0, 0], [4, 0], [5, 2], [1, 2]])),
    (2 * 24) / 6,
    cbrt(375 / 1536) ** 2,
  ]);
  checkPaper('1992-11', [
    firstInt((h) => 36 * h === 32 * (h + 1)),
    ((3 / 2) / (9 / 16) + (1 / 2 - 1 / 3 + 2 + 5 / 6)) / ((1 / 3 + 1 / 4) / 7),
    (() => { // five coins for each person, and $4.37 in all
      const sets = (coins, left) => (left ? coins.flatMap((c, i) => sets(coins.slice(i), left - 1).map((s) => [c, ...s])) : [[]]);
      return sets([1, 5, 10, 25, 50], 5).filter((s) => 437 % sum(s) === 0).map((s) => (437 / sum(s)) * s.filter((c) => c === 1).length);
    })()[0],

    Math.round(200 * 1.04 ** 3 * 1.02),
    (() => { const x = firstInt((n) => 2 * (5 * n + 1) === 3 * n + 2 + 6 * n + 3); return arithmetic(3 * x + 2, 2 * x - 1)(20); })(),
    (() => { const r = 84 / 21; const a = 21 / (r - 1); return [a, a * r, a * r * r]; })(),

    -9 / 24,
    zeros((x) => (3 * x - 8 / x) ** 2 - 7 * (3 * x - 8 / x) + 10, 2, -4 / 3, 8 / 3, -1),
    zeros((k) => (2 + k) ** 4 - 5 * (2 + k) ** 2 + 4, 0, -4, -3, -1),

    285 / 19,
    (sqrt((32 * 4)) * 3) / 4 * sqrt(2),
    cone(6, 8) / ball(48 / 16),
  ]);
});

test('the 1993 to 1996 Meet 2 answers match the problems', () => {
  checkPaper('1993-11', [
    (59 + 5) / 24,
    zeros((k) => 2 * (k * k - k + 3) - (2 * k * k - 5 * k + 2) - (3 * k * k - 3 * k - 5), 3, -1),
    ints(1, 200).flatMap((a) => ints(-200, 200).filter((d) => d && abs(d) !== a && (a - d + 2) * (a + d) === a * a && (a - d) * (a + d + 4) === a * a).map(() => a)),

    7 * 6 + 6 * 7 + 7 * 7,
    product([4, 3, 3, 3].map((n) => orders(ints(1, n)).length)),
    8 * 7 * 4 - 3 * 4,

    ({ x }) => 2 * (x + 1) * (x + 1.5),
    zeros((x) => x ** 3 - 2 * x - 1, -1, (1 + sqrt(5)) / 2, (1 - sqrt(5)) / 2),
    solve([[-1, 1], [2, 1]], [-3, -36]),

    7 * 9 - 4 * 6,
    ints(1, 48).filter((h) => 48 % h === 0 && 48 / h > h).length,
    solveFor((r) => cone(10, 10) - cone(r, r) - cone(10, 10) / 2, 0, 10),
  ]);
  checkPaper('1994-11', [
    Math.round((100 * 33.94) / 1.195) / 100,
    (() => { const a = -18; const b = 5; for (const c of [1, 2, 7]) near((2 * a + 3 * b - 3 * c) / (a - 2 * b - 4 * c), 3 / 4); return a / b; })(),
    (((105 / 7) * 10) / 3) * 5 * (16 / 25),

    firstInt((n) => arithmetic(85, -3)(n) === -200),
    9 / 4 + 25 / 16,
    (() => { let h = 6; let total = 6; for (let i = 1; i <= 5; i += 1) { h *= 2 / 3; total += i === 5 ? h : 2 * h; } return total; })(),

    ints(-9, 9).filter((c) => term(7, 3, 2, c) === -15120),
    2 ** 8,
    firstInt((n) => n * (n - 1) + choose(n - 2, 2) === 71, 2),

    (() => { const { left } = divide([1, -6, 7, 6, -4], [1, -3, -1]); near(left[0], 0); return left[1]; })(),
    (c) => below((c - 2) ** 2, 16),
    ({ x }) => ((x + 3) * (x + 1) * (x - 10)) / 15,

    PI * 144 - 3 * 0.5 * 144 * sin(120),
    (32 * sqrt(64 - 16)) / 3,
    solveFor((h) => h * h + (6 / h) ** 2 - 16, 3, 4),
  ]);
  checkPaper('1995-11', [
    '2 ft 8 in',
    factorList(84).filter((n) => 84 % (3 * n) === 0).length,
    ((750 / 250) * (8 / 9)) / 4,

    [1, 2, 3].map((n) => 8 * (1152 / 8) ** (n / 4)),
    endless((n) => 4 / 2 ** n),
    (() => { const t = (x) => { const s = [x + 4, x, x - 4]; while (s.length < 9) s.push(s.at(-1) + s.at(-2)); return s; }; return t(firstInt((x) => t(x)[4] === 340))[8]; })(),

    ({ x, y }) => term(6, 3, 2 * x, -y / 2),
    choose(12, 4) * choose(8, 4),
    3 * 3 * 5 * (2 * 3 * 3 + 2 * 2),

    3 * 4 * -1 * 6,
    multiply([1, -5, 6], [1, 4])[1],
    ({ x }) => poly(1, 9, 26, 23)(x - 4),

    6 * 8 - 12 * PI,
    8 * 0.75 * 12 * 0.75,
    (24 * 18 * sqrt(25 ** 2 - (hypot(24, 18) / 2) ** 2)) / 3,
  ]);
  checkPaper('1996-11', [
    [12, -12],
    (() => { const stop = (cents) => (cents % 2 ? cents : stop(cents / 2)); return stop(896) - stop(1024); })(),
    (() => { const parts = [1, 4 / 3, (4 / 3) * (5 / 3), (4 / 3) * (5 / 3) * (6 / 5)]; return 130 / sum(parts); })(),

    [1, 2, 3].map((n) => 11 + (9 * n) / 4),
    sum([1, 3, 9, 2, 7, 9, 4, 11, 9, 8, 15, 9]),
    119 - (14 * (47 - 119)) / 8,

    18 + Math.floor((17 * 12 * 6) / 365.25),
    sum(ints(0, 11).map((k) => choose(11, k))),
    (() => { const paths = (east, south) => (east && south ? paths(east - 1, south) + paths(east, south - 1) : 1); return paths(3, 4); })(),

    zeros(poly(6, 1, -12), -3 / 2, 4 / 3),
    ints(1, 30).filter((c) => nearly(sqrt(121 - 4 * c), 3)),
    roots(poly(1, -4, 1, 6)).filter((x) => poly(1, -3, -4, 12)(x) === 0),

    ball(5) - ball(4),
    shoelace([[0, 0], [10, 0], [5, 5], [2.5, 2.5], [0, 5]]),
    PI * 9 * 4 - cone(3, 4),
  ]);
});

test('the 1997 to 1999 Meet 2 answers match the problems', () => {
  checkPaper('1997-11', [
    36 / sum([1, 1, 2, 3, 5]),
    firstInt((n) => arithmetic(280, -11)(n) === -292),
    (() => { const r = sqrt(3) / 2; const a = 8 - 4 * sqrt(3); near(a / (1 - r), 8); near(a + a * r, 2); return [r, a]; })(),
  ]);
  checkPaper('1998-11', [
    ((40 / 8) * 10 + (40 / 4) * 25) / 5 * 13,
    (1 / 3) / ((1 / 12) * (1 / 2)),
    (() => {
      const sets = (coins, left) => (left ? coins.flatMap((c, i) => sets(coins.slice(i), left - 1).map((s) => [c, ...s])) : [[]]);
      return [...new Set(sets([1, 5, 10, 25], 10).map(sum).filter((c) => 391 % c === 0))].map((c) => 391 / c);
    })(),

    firstInt((n) => arithmetic(29, -5)(n) === -101),
    firstInt((n) => nearly(1 - ((n - 1) * 27) / 64 / 81, 0)),
    endless((n) => 1386 * 0.99 ** n),

    groups(ints(1, 7), 2).length,
    inOrder([...'ABCDEF'], 3).filter(([a, b, c]) => 'BCDF'.includes(a) && 'AE'.includes(b) && 'BCDF'.includes(c)).length,
    ({ x, y }) => term(6, 3, x * x, -(y - 2)),

    roots(poly(1, -2, -323)),
    roots((x) => x ** 3 - 2 * x * x + 10 * x - 4 * (-x * x / 4 + 3 * x + 3), 12),
    ({ x }) => poly(1, -3, -7, 27, -18)(x),

    2 * solveFor((r) => ball(r) - 4 * PI * r * r, 1, 9),
    PI / (cone(1, 1) / 8),
    (() => { // thin strips of the triangle with sides of 2, outside a circle of radius 1 at the middle of its base
      const n = 200000; let total = 0;
      for (let i = 0; i < n; i += 1) { const x = (i + 0.5) / n; total += Math.max(0, sqrt(3) * (1 - x) - sqrt(1 - x * x)); }
      const area = (2 * total) / n; near(Math.round((area - (sqrt(3) / 2 - PI / 6)) * 1e5), 0);
      return sqrt(3) / 2 - PI / 6;
    })(),

    firstInt((n) => 54 * 54 - 36 * n === 0),
    choose(10, 2) * choose(12, 3),
    100 * (cbrt(1.728) - 1),
    shoelace([[0, 3], [4, 3], [4, 0]]) + heron(2.5, 2.5, 3) + heron(2.5, 2.5, 4),
    addUp((n) => 1 / n - 1 / (n + 1), 1, 100),
    ints(1, 60).map((n) => product(ints(n, n + 4))).reduce(gcd),
    (() => { const m = multiply([1, -1, -1], [1, -1]); near(m[2], 0); return 7 * m[1] - 8 * m[0]; })(),
    50 / 25,
    endless((n) => (4 - PI) / 2 ** n),
  ]);
  checkPaper('1999-11', [
    ((8 * 19) / 19) * 8 / (8 + 19 - 19 + 8),
    ((105 * 7) / 9) * (3 / 5),
    (15 * 6 * 2) / 9,

    5 * 0.6 ** 9,
    (() => { const [d, a] = through([19, -8], [85, 1114]); return d * 65 + a; })(),
    (() => { const x = firstInt((n) => (2 * n - 1) ** 2 === (n - 8) * (10 * n - 5), 9); return (10 * x - 5) ** 2 / (2 * x - 1); })(),

    firstInt((n) => choose(n, 3) === 10, 3),
    new Set(orders(['a', 'b', 'c']).map((w) => w.join(''))).size,
    8 ** 3,

    3 * 4 * 6 * 0,
    zeros(poly(12, 16, -27, -36), 3 / 2, -3 / 2, -4 / 3),
    zeros(poly(1, 4, -1, -8, 4), 1, -2, (-3 + sqrt(17)) / 2, (-3 - sqrt(17)) / 2),

    (144 * 24) / 3,
    heron(8, 12, 16),
    PI * 1.5 ** 2 - 7 * ball(1 / 2),
  ]);
});

test('the 2000 to 2003 Meet 2 answers match the problems', () => {
  checkPaper('2000-11', [
    1 / 3 + (4 / 5) * (3 / 4 - 1 / 3),
    (() => { const k = firstInt((n) => 2 * (7 * n - 3) === 5 * (4 * n - 12) && n > 3); return 11 * k - 15; })(),
    11 + 1.5 / (6 / 4 - 1 / 4),

    firstInt((n) => arithmetic(7, 13)(n) === 241),
    firstInt((c) => (60 + c) ** 2 === (30 + c) * (100 + c)),
    (() => { const [a, r] = [3, -1 / 2]; near(a / (1 - r), 2); near(a ** 3 / (1 - r ** 3), 24); return a; })(),

    1e5 / 8e6,
    choose(7, which(7, 2, -1, -1)),
    groups(ints(1, 7), 2).concat(...[3, 4, 5].map((k) => groups(ints(1, 7), k))).filter((g) => g.filter((n) => n < 5).length > 1 && g.filter((n) => n > 4).length < 2).length,

    ({ x }) => { const { left } = divide([6, -1, -35, 40, -17, 33], [3, -5, 2, -3]); near(left[0], 0); return left[1] * x + left[2]; },
    zeros(poly(2, -5, -9, 18), 3, -2, 3 / 2),
    (() => { const f = (k) => poly(1, -3, k, -5); return f(firstInt((k) => f(k)(2) === f(k)(-1) + 12))(3); })(),

    shoelace([[2, 2], [1, 1], [2, 0], [3, 1]]) / 16,
    (4 * 24 * hypot(9, 12)) / 2,
    cone(1, 2) / 8,
  ]);
  checkPaper('2001-11', [
    2 * (Math.ceil(31 / 3) + Math.ceil(41 / 3)),
    [1 / 2, 1 / 3, 1 / 4].map((n) => (195 * n) / (13 / 12)),
    ((200 * 6) / (2 * 16)) * ((4 * 36) / 15),

    1.75 - (5.5 - 1.75) / 3,
    addUp(arithmetic(62 - 45, 15), 1, 15),
    endless((n) => 81 * (2 / 3) ** n + 64 * 0.75 ** n),

    groups([...'bcdfghjklmnpqrstvwxyz'], 3).length,
    term(8, which(8, 1, -3, 0), 1 / 6, -8),
    (() => { const play = (a, n) => (a === 4 || n === 4 ? 1 : play(a + 1, n) + play(a, n + 1)); return play(0, 0); })(),

    poly(1, 5, 7, 8)(-3),
    ints(-50, 50).filter((a) => poly(1, -2, a, -1, -1)(-2) === 5),
    ints(-20, 20).filter((p) => { const r = roots(poly(1, 2 * p, -p, 10)); return r.length === 3 && r[0] + r[2] === 2 * r[1]; }),

    shoelace([[3, 12], [0, 12], [0, 4], [9, 4]]),
    38.5 / 1.1,
    76 / (1 - 0.9 ** 2),
  ]);
  checkPaper('2002-11', [
    (40 * 50) / 25,
    8 + 4 + 2,
    zeros((t) => t * t + 3 - 21 * (1 - 3 * t * t), (3 * sqrt(2)) / 8, (-3 * sqrt(2)) / 8),

    (arithmetic(1, 2)(4) + 3 ** 3) / 2,
    (() => { const [d, a] = through([9, 20], [28, 153]); return d + a; })(),
    (() => { const c = firstInt((n) => (80 + n) ** 2 === (60 + n) * (104 + n)); return (104 + c) / (1 - (80 + c) / (104 + c)); })(),

    orders([...'MAINE']).filter((w) => 'MN'.includes(w[1]) && 'MN'.includes(w[3])).length,
    term(9, which(9, 2, -3, 3), 2, -1 / 4),
    2 * product(ints(1, 8)),

    poly(1, 0, 3, -1)(1) * poly(2, 0, -5, 3, 2)(1),
    ints(-50, 50).filter((n) => poly(1, n, 21, -18)(3) === 0),
    ({ x }) => poly(1, -7, 19, -25, 16, -4)(x),

    'A',
    (1728 - cone(6, 12)) / 144,
    Math.round(10 * sqrt((100 / 640) * 5280 ** 2)) / 10,
  ]);
  checkPaper('2003-11', [
    2 * (8 + 3 * (((8 * 6) / 4) * 12)),
    '32 ft 1 in',
    (720 * 24 * 8) / (18 * 6),

    35 + (84 - 35) / 7,
    addUp(arithmetic(5, 1), 1, 52),
    ints(1, 200).flatMap((a) => ints(1, 200).filter((b) => a + b < 124 && a * b * (124 - a - b) === 8000 && b * b === a * (124 - a - b)).map((b) => [a, b, 124 - a - b])),

    inOrder(ints(1, 10), 3).length,
    term(9, which(9, 2, -1, 0), 4, 1 / 2),
    new Set(ints(0, 511).map((n) => [n % 8, Math.floor(n / 8) % 8, Math.floor(n / 64)].sort().join())).size,

    poly(3, -2, 0, -3, 4)(2),
    (() => { const { left } = divide([3, -10, 12, -26, 0, 0], [1, -3, 2, -5]); return [-left[1], -left[2]]; })(),
    (() => { const r = [3, 2, -1, -2]; return zeros(poly(1, -7, 3, 43, -28, -60), ...r); })(),

    (12 * 3) / 2,
    4 * PI * cbrt((3 * sqrt(3)) / 8) ** 2,
    (() => { const r = 1 / cos(30); return shoelace([[0, 0], [6, 0], [4, sqrt(12)], [2, sqrt(12)]]) + (PI * r * r) / 3 - (r * r * sin(120)) / 2; })(),
  ]);
});

test('the 2004 to 2006 Meet 2 answers match the problems', () => {
  checkPaper('2004-11', [
    (30 * 3) / 4,
    2 ** 2 * 0.5 ** 3,
    2 / (1 / 60 + 1 / 90),

    ints(1, 5).reduce((n) => 2 * n + 1, 5),
    addUp((n) => 2 * n - 1, 1, 10),
    81 + 2 * endless((n) => 54 * (2 / 3) ** n),

    ({ r }) => term(15, 5, r * r, -1),
    ints(0, 4).flatMap((a) => ints(0, 3).flatMap((b) => ints(0, 4).map((c) => a + b + c))).filter((n) => n).length,
    (() => { const play = (a, n) => (a === 4 ? 1 : n === 4 ? 0 : play(a + 1, n) + play(a, n + 1)); return play(0, 0); })(),

    ({ a }) => (a ** 5 - 32) / (a - 2),
    40 / 2,
    [-2, 1].map((r) => { near(r + r * r, 2); return r ** 3; }),

    2 * (2 + 8),
    48 * 48 * 24 - 4 * ball(12),
    (() => { const s = sqrt((81 * sqrt(3) * 4) / sqrt(3)); return (s * s * sqrt(s * s - s * s / 2)) / 3; })(),
  ]);
  checkPaper('2005-11', [
    (2 / 3) / (1 / 2),
    (1 / (1 / 3 + 3 / 4) - (1 + 5 / 6)) ** 2,
    [1, -1].flatMap((sign) => ints(1, 60).flatMap((a) => ints(1, 60).filter((b) => 16 * (a / b) === a * b && a + b === 2 * (a - b)).map((b) => [sign * a, sign * b]))),

    zeros((R) => 15 * R * R - 27 / 5, 3 / 5, -3 / 5),
    90 * (1 - 90 / 135) ** 5,
    (() => { const r = solveFor((n) => 2 / (1 - n) - 4 / (1 - 0.75 * n), 0.1, 0.99); return 2 / (1 - r); })(),

    groups(ints(1, 9), 4).length,
    solveFor((x) => term(7, 4, x, 1 / 2) + 20 / 49, -5, 5),
    inOrder(ints(1, 6), 5).filter((seats) => seats[0] === 1 || seats[1] === 1).length, // where each teenager sits

    firstInt((k) => 100 - 4 * (2 * k - 3) === 0),
    ({ x }) => (x - 1) * (x - 2) * (x - 3) * (2 * x - 1) - 2 * x ** 4 - 6,
    ints(-99, 99).filter((b) => poly(4, 0, 2, b, -21)(-2) === poly(4, 0, 2, b, -21)(3)),

    shoelace([[0, 3], [3, 2], [3, 0]]) / 9,
    ((6 + 3) * sqrt(9 - 1.5 ** 2)) / 2,
    6 * 8 * 0.5 * (1 / sin(22.5)) ** 2 * sin(45),
  ]);
  checkPaper('2006-11', [
    ints(0, 9).filter((A) => 23 * (100 * A + 53) === 10319 + 1000 * A),
    (() => { const [x, y] = [20, 21]; near((3 * x + 2 * y) / (11 * x - 4 * y), 3 / 4); return x / y; })(),
    ((1800 * 8) / (6 * 16)) * ((3 * 64) / 15),

    addUp((n) => 7 * n, 1, 10),
    addUp(arithmetic(40000, 600), 1, 20),
    firstInt((n) => nearly(4 * 1.5 ** (n - 1), (60 * 4 + 3) / 8)),

    orders(ints(1, 5)).filter((o) => o[0] !== 1).length,
    firstInt((n) => choose(n, 2) >= 180, 2),
    sum(ints(0, 3).map((a) => (120 / (product(ints(1, a)) * product(ints(1, 3 - a)) * 2)))),

    Math.max(...roots(poly(1, -48, -1, 48))),
    zeros(poly(-144, 0, 145, 0, -36), 3 / 4, -3 / 4, 2 / 3, -2 / 3),
    product(solve([[1, -1, 1], [1, 1, 1], [9, 3, 1]], [-1, 1, 3].map(poly(2, -11 / 2, -1, 13 / 2)))),

    sqrt(18.75 / 3),
    36 + 9 * sqrt(3) + (9 * PI) / 2,
    (((6 * sqrt(2)) / 2) ** 2 * 3) / 3,
  ]);
});

test('the 2007 to 2009 Meet 2 answers match the problems', () => {
  checkPaper('2007-11', [
    (5 * 3) / 10,
    solveFor((x) => 17 * (8.7 - x) - 15 * (5.7 + x), 0, 5),
    cbrt((54 * 24 ** 2) / ((45 * 20 ** 2) / 125)),

    257 + (257 - 241) / 2,
    324 / cbrt(96 / 324),
    ints(2, 77).reduce((n, i) => n + [8, 9, 4][(i - 1) % 3], 7),

    ({ x, y }) => term(6, 3, x / 3, 9 * y),
    product(ints(1, 8)),
    sum([1, 2, 3, 4, 5].map((k) => inOrder(ints(1, 5), k).length)),

    multiply([3, -7, 5], [4, 8, -6])[2],
    ({ x }) => (15 * x * x + 5 * x - 13 - (4 * x - 7)) / (5 * x - 3),
    zeros(poly(6, -11, -84, -61, 30), 1 / 3, -3 / 2),

    (() => { const all = groups([0, 2, 4].flatMap((x) => [0, 2, 5].map((y) => [x, y])), 3).map(shoelace).filter((a) => a > 0); return Math.max(...all) - Math.min(...all); })(),
    Math.round(4000 * cbrt(1 / 2)),
    (() => { const ratio = (s) => (s * s * sqrt(3)) / 4 / (3 * s); const s = firstInt((n) => nearly(ratio(n + 1), 1.1 * ratio(n))); return (s * s) / 4; })(),
  ]);
  checkPaper('2008-11', [
    ints(1, 50).filter((k) => 3 * (5 * k + 10) === 5 * (2 * k + 10)).map((k) => [5 * k, 2 * k])[0],
    'D',
    (10 * 600) / 5,

    firstInt((n) => arithmetic(23, 5)(n) === 243),
    ints(-60, 60).flatMap((a) => ints(1, 60).map((d) => [a, a + d, a + 2 * d])).filter((g) => primes.includes(product(g))),
    ({ r }) => { const t = r / 30; near(endless((n) => t ** (2 * n + 1)) / endless((n) => t ** n), t / (1 + t)); return r / (1 + r); },

    inOrder(ints(1, 5), 3).length,
    term(12, which(12, 2, -1, 0), 1, 2),
    choose(6, 2) * choose(5, 2) * 4 * choose(4, 2) * 3 * choose(3, 2),

    [1, -1, 2, -2, 1 / 3, -1 / 3, 2 / 3, -2 / 3],
    ({ x }) => poly(1, -4, 14, -4, 13)(x),
    Math.max(...ints(0, 6000).map((t) => 30 * (t / 1000) - 5 * (t / 1000) ** 2)),

    (() => { const w = firstInt((n) => 2 * (n + 2 * n + 10) === 110); return w * (2 * w + 10); })(),
    cone(7, sqrt(25 ** 2 - 49)),
    12 * 30 + 30 * hypot(8, 6) + 12 * hypot(8, 15),
  ]);
  const count = (n, d) => Math.floor(n / d);
  checkPaper('2009-11', [
    28 / 7,
    50 - count(50, 2) - count(50, 3) - count(50, 5) + count(50, 6) + count(50, 10) + count(50, 15) - count(50, 30),
    0.9 * 3020 + 0.3 * 29000,

    arithmetic(-3, -1.5)(17),
    0.75 ** 4,
    (() => { const s = ints(0, 6).flatMap((n) => [2 ** n, 3 ** n, 2 + 3 * n]); assert.deepEqual(s.slice(0, 10), [1, 1, 2, 2, 3, 5, 4, 9, 8, 8]); return s[16]; })(),

    product(ints(1, 8)) / (6 * 2),
    ({ x, y }) => term(7, 4, 2 * x, y / 4),
    13 * choose(4, 3) * 12 * choose(4, 2),

    ({ x }) => (x ** 3 + 4 * x * x - 1) * (x * x + 5 * x - 6),
    poly(1, 3, -1, 0, 0, 1)(-1),
    (() => { const cross = ints(-5, 5).filter((n) => poly(1, 0, 0, 0, 0, -5, -1)(n) * poly(1, 0, 0, 0, 0, -5, -1)(n + 1) < 0); return [cross[0], cross.at(-1) + 1]; })(),

    24 * 24 * sin(120),
    9 * 12 * (5 / 15) ** 2,
    sqrt(PI),
  ]);
});

test('the 2010 to 2012 Meet 2 answers match the problems', () => {
  checkPaper('2010-11', [
    669825 / 975,
    (() => { const k = firstInt((n) => 16 * (2 * n - 5) === 9 * (3 * n + 5)); return 3 * k + 5; })(),
    (() => { const a = 1; const [b, c, d] = [9 / 8, 15 / 4, 3 / 2]; return (b * d) / (a * c); })(),

    addUp((n) => 693 - 7 * n, 0, 199),
    firstInt((n) => n % 2 === 1 && addUp((k) => 2 * k - 1, 1, (n + 1) / 2) === 121),
    (() => { const [a, b, c] = ints(1, 9).flatMap((s) => ints(1, 9).map((d) => [s, s + d, s + 2 * d, s + 3 * d])).find((g) => g[1] ** 2 === g[0] * g[3]); assert.ok(a); return b / c; })(),

    choose(7, which(7, 1, -1, 1)),
    choose(7, 4) * choose(5, 3),
    (2 * inOrder(ints(1, 5), 4).length),

    multiply([1, -1], [1, -2], [1, -3], [1, -4])[1],
    (() => { const [a, b] = zeros(poly(1, -13 / 6, -28 / 6), 3.5, -4 / 3); return a - b; })(),
    (() => { const r = roots(poly(1, -1, -25, -11, 144, 180)); return Math.min(...r) * Math.max(...r); })(),

    shoelace([[0, 2], [0, 0], [3, 0], [3, 1], [5, 1], [5, 3], [2, 3], [2, 2]]),
    4 * PI * (576 + 49),
    (5 * (24 + 54 + sqrt(24 * 54))) / 3,
  ]);
  checkPaper('2011-11', [
    (72 / 3) * 5,
    ints(0, 136).filter((d) => 10 * d + 25 * (136 - d) === 2440).map((d) => d / 10),
    sqrt((16 * 4 ** 3) / ((4 * 16 ** 3) / 64)),

    arithmetic(13, 7)(11),
    0.05 * sum(ints(1, 40)),
    sum(ints(200, 300).filter((n) => n % 6 === 0 && n % 9)),

    new Set(orders([...'MAML']).map((w) => w.join(''))).size,
    groups(ints(1, 10), 3).length,
    term(5, 5, 3, -5) + term(5, 4, 3, -5),

    ({ x, y }) => (x + 2 * y) * (2 * x - y) * (x + y),
    zeros(poly(3, 1, -62, 40), -5, 4, 2 / 3),
    (() => { const { left } = divide([21, -50, 90, -43, 0, 0], [7, -5, 3, 4]); near(left[0], 0); return [-left[1], -left[2]]; })(),

    4 ** 3,
    42 * cbrt(375 / 648),
    52 + 185 * arctan(4 / 13),
  ]);
  checkPaper('2012-11', [
    (15 / (5 / 8)) / 4,
    (4 / 7 + 1) * (14 / 3),
    100 - (38 + 46 + 55 - 22 - 16 - 9 + 4),

    addUp((n) => -300 + 3 * n, 0, 203),
    (() => { const s = [8, 24 / 2 - 8]; while (s.length < 5) s.push(2 * (s.at(-1) + s.at(-2))); assert.equal(s[2], 24); return s[4]; })(),
    (() => { const [w, x, y, z] = [7, 7 + 2012, 7 + 4024, 7 + 6036]; return (z * z - w * w) / (y * y - x * x); })(),

    ints(100000, 999999).length,
    term(8, which(8, 2, -3, 1), 4, -1 / 2),
    ints(0, 215).filter((n) => n % 6 + Math.floor(n / 6) % 6 + Math.floor(n / 36) === 7).length,

    zeros(poly(2, 3, -5), 1, -5 / 2),
    sum(zeros((k) => 8 * k + 8 * k * k + k ** 3, 0, -4 + sqrt(8), -4 - sqrt(8))),
    zeros(poly(3, 1, -62, 40), -5, 4, 2 / 3),

    (32 * 3) / 3,
    ((36 / (12 / 16) ** 2) * 16) / 3,
    cone(20, 20 * sqrt(3)),
  ]);
});

test('the 2013 to 2016 Meet 2 answers match the problems', () => {
  const A = ({ x, y }) => 3 * x * x * y - x * y * y - 4 * x ** 3 * y + 2 * x * x * y * y;
  const B = ({ x, y }) => x * x * y * y - x * y * y - x * x * y + x ** 3 * y;
  checkPaper('2013-11', [
    product([1 / 2, 2 / 3, 3 / 4, 4 / 5]),
    1 / (1 + 2 / 3),
    0.819 + 0.004 / 9,

    arithmetic(1 / 2, 3 / 4)(9),
    0.75 ** 4,
    (() => { const [d, a] = through([9, 16], [42, 214]); return addUp((n) => d * n + a, 1, 50); })(),

    choose(13, 3),
    ({ x }) => term(5, 2, (2 * x) ** 3, -1 / (x * x)),
    sum(groups(ints(1, 21), 3).map((g) => (g.filter((n) => n <= 11).length > 1 ? 1 : -1))),

    (v) => 2 * (A(v) + B(v)) - 3 * (A(v) - B(v)),
    roots((x) => x ** 3 + 19 * x - 8 * x * x - 12),
    ints(-20, 20).flatMap((a) => ints(-20, 20).filter((b) => poly(1, a - 2, b, a + b, 4)(2) === 0 && poly(4, 3 * (a - 2), 2 * b, a + b)(2) === 0).map((b) => [a, b])),

    shoelace([[0, 0], [sqrt(2), 0], [sqrt(2), sqrt(0.5)], [sqrt(0.5), sqrt(2)], [0, sqrt(0.5)]]),
    cone(1, 1) / (ball(1) / 2),
    ({ c }) => PI * (c / 2) ** 2,
  ]);
  const possible = new Set([1, 2, 3, 4, 6, 12].flatMap((p) => [1, 2, 3, 6].flatMap((q) => [p / q, -p / q])).map((n) => n.toFixed(6)));
  checkPaper('2014-11', [
    sum(ints(1, 13)) / 13,
    sqrt(1 / 2),
    (() => { const set = [25 / 18, 80 / 27, 5 / 12]; const k = firstInt((n) => set.every((f) => nearly((f * n) / 5, Math.round((f * n) / 5)))) / 5; return sum(set) * k; })(),

    arithmetic(-47, 11)(47),
    40 * (1 - 40 / 100) ** 4,
    [3, -3].map((r) => { near(567 * r ** 4, 45927); return 567 / r + 567 / r ** 2 + 567 / r ** 3; }),

    inOrder(ints(1, 10), 4).length,
    16 * choose(15, 7),
    term(9, 4, 2, 3) + term(9, 5, 2, 3),

    zeros(poly(1, -12, 20), 10, 2),
    poly(...ints(1, 10))(-2),
    possible.size,

    6 ** 3 + 3 ** 3,
    6 * 8 + 8 * hypot(4, 3) + 6 * hypot(4, 4),
    (288 - (4 / 3) * 27) / 18,
  ]);
  const track = 5280 / ((8 * PI) / 3 + 4 * sqrt(3));
  checkPaper('2015-11', [
    (156 * 4) / 12,
    7 * firstInt((k) => 5 * (3 * k - 6) === 3 * (4 * k + 2)),
    ((15 * 4) / 8) * (12 / 9),

    arithmetic(2015, -3)(24),
    3 / (2 / 3) ** 3 / (1 - 2 / 3),
    sum(ints(1, 60).filter((n) => addUp(arithmetic(76, -4), 1, n) === 448)),

    choose(10, 3) * choose(5, 2),
    term(7, 5, 2, -3) / term(7, 4, 2, -3),
    ints(1, 9999).filter((n) => new Set(`${n}`).size === `${n}`.length).length,

    ({ x }) => x ** 3 - 2 + 5 * x ** 3 - 2 * x * x + 3 * x,
    product([1, 2, 4, 8, 1 / 2].flatMap((n) => [n, -n])),
    (() => { near(hypot(...cAt([1, -5, -22, 230, -204], [5, 3])), 0); return [[0, -3]]; })(),

    6 * 8 + 2 * 6 * 12 + 2 * 8 * 12,
    270e6 * cbrt(8 / 27) ** 2,
    100 * Math.round(((27 * 20 * 20 * sin(60)) / 2) * (80 / 3) / 100),

    16 + 22 + 29,
    (2 - 3 + 5) ** 2,
    sum(roots(poly(1, -6, 11, -6, 0)).filter((x) => x > 0)),
    sum(ints(1, 999).filter((n) => n % 13 === 0)),
    term(8, which(8, 1, -3, 0), 1, -1),
    3 * 7 * product(ints(2, 7)),
    17 * firstInt((n) => 17 * sum(ints(1, n)) > 1e6),
    100 * Math.round((((4 * PI) / 3 + 2 * sqrt(3)) * track ** 2) / 100),
    sqrt(2 * poly(1, -4, 5, -1.9)(2)),
  ]);
  const row = ints(1, 20).map((n) => ints((n - 1) ** 2 + 1, n * n).map((v, i) => [v, i - n])); // each number and its column
  const at = row.findIndex((r) => r.some(([v]) => v === 122));
  checkPaper('2016-11', [
    8000 * 0.9 * 1.1,
    (50 - 40) / (40 - 35),
    firstInt((n) => product(ints(1, n)) === product(ints(1, 6)) * product(ints(1, 7))),

    addUp((n) => 2 * n - 1, 1, 100),
    firstInt((k) => k % 2 === 1 && sum(ints(17, k).filter((n) => n % 2)) === 1700 + k, 17),
    row[at + 1].find(([, c]) => c === row[at].find(([v]) => v === 122)[1])[0],

    choose(12, 5),
    2 ** 4,
    ({ x, y }) => term(13, 4, x, y) / term(13, 7, x, y),

    zeros((a) => 2 * (a * a - 7 * a) - 5 * (a - 8) + 2, 6, 7 / 2),
    multiply([1, 5, -8], [1, 2, -7])[3],
    ints(-20, 20).filter((p) => { const r = roots(poly(1, 3 * p, 2 * p, 24)); return r.length === 3 && r[0] + r[2] === 2 * r[1]; }),

    4 - PI,
    (48 * sqrt(3) * 3) / (6 * 4 * sqrt(3)),
    (12 / sqrt(3)) ** 3,
  ]);
});
