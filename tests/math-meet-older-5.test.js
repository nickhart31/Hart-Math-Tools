// The Meet 5 papers from before 2021, each answer worked out again from its problem.
// Their answer keys have mistakes, so these matter even more.
import { test } from 'node:test';
import {
  sin, cos, tan, acos, asin, atan, ints, gcd, primes, sum, times, solve, nearly, degrees, distance, quadratic,
  cAdd, below, atMost, checkPaper, median, mean, mode, range, conic, turns, lcm, near, roots, firstInt, zeros,
  addUp, heron, divide, solveFor, level, along, every, to, cPower, cZeros, middle,
} from './math-meet-check.js';

const { sqrt, cbrt, PI, abs, hypot, cosh, sinh } = Math;
/** sin, cos and tan of an angle in radians. The ones without a capital take degrees. */
const [S, C, T] = [Math.sin, Math.cos, Math.tan];
const sq = (n) => n * n;
/** Enough points on a curve to fix it: an ellipse with half-width a and half-height b, a circle, and hyperbolas that open sideways and up and down. */
const some = [0.3, 1.1, 2, -0.7, -1.6];
const oval = (h, k, a, b) => some.map((t) => [h + a * C(t), k + b * S(t)]);
const ring = (h, k, r) => oval(h, k, r, r);
const sideways = (h, k, a, b) => some.map((t) => [h + Math.sign(t) * a * cosh(t), k + b * sinh(t)]);
const upright = (h, k, a, b) => sideways(k, h, a, b).map(([y, x]) => [x, y]);
const plot = (f) => some.map((x) => [x, f(x)]);
/** Every sorted list of this many whole numbers, each at least `from`, that adds up to a total. */
const splits = (total, parts, from = 1) => (parts === 1 ? [[total]].filter(([n]) => n >= from)
  : ints(from, Math.floor(total / parts)).flatMap((n) => splits(total - n, parts - 1, n).map((rest) => [n, ...rest])));
const count = (list, n) => list.filter((m) => m === n).length;
/** The values that a list has most often. */
const modes = (list) => [...new Set(list)].filter((n) => count(list, n) === Math.max(...list.map((m) => count(list, m))));
const only = (list, n) => modes(list).length === 1 && modes(list)[0] === n;
const spread = (list) => mean(list.map((n) => sq(n - mean(list))));
const often = (pairs) => pairs.flatMap(([n, times]) => Array(times).fill(n));
/** Every sorted list of k whole numbers from low to high. */
const sorted = (k, low, high) => (k ? ints(low, high).flatMap((n) => sorted(k - 1, n, high).map((rest) => [n, ...rest])) : [[]]);

test('the 1989 to 1993 Meet 5 answers match the problems', () => {
  checkPaper('1989-03', [
    ({ x }) => 1 / (x * x + x) - 4 / (x * x - 1) + 1 / (x * x - x),
    solveFor((x) => (3 * x + 2) * (x + 1) + 2 * x * (x - 1) - 7 * x - 3, -0.9, 0.9),
    (() => { const [n, d] = ints(1, 60).flatMap((n) => ints(9, 200).map((d) => [n, d])).filter(([n, d]) => gcd(n, d) === 1 && (n + 7) * (d - 8) === (n - 2) * (d + 7)).sort((p, q) => p[0] / p[1] - q[0] / q[1])[0]; return n / d; })(),

    cos(75),
    (4 * sin(50) * sin(10) - 1) / sq(sin(20)),
    zeros((a) => T(a) + 1 / C(a) + 1, PI)[0],

    (360 - 40 - 2 * 85) / 2,
    40 - sqrt(40 ** 2 - 30 ** 2),
    (2 * heron(36, 15, 39)) / (36 + 15 + 39),

    [along([-3, 0], 2), along([-3, 0], -2)],
    ring(0, 0, sqrt((3 - 2) / 2)),
    roots((x) => distance([x, (3 * x - 24) / 2], [2, 0]) - abs((3 * x - 24) / 2 + 6)).reverse().map((x) => [x, (3 * x - 24) / 2]),
  ]);
  checkPaper('1990-03', [
    ({ w }) => (1 / (w * w - w) + (w + 1) / w) / ((w - 1) / w - 1 / (w * w - w)),
    (x) => { // every x that leaves no 0 below a line
      const inner = 1 - 1 / x;
      const next = 3 - 2 / inner;
      if ([x, inner, next, x - 3].some((n) => !(abs(n) > 1e-9))) return false;
      return abs(5 - 4 / next - 1 + 8 / (x - 3)) < 1e-6;
    },
    [5, ({ b, d }) => -(b + d) - 5],

    ({ x }) => (T(x) - 1 / T(x)) / (T(x) + 1 / T(x)),
    zeros((x) => Math.asin(x) + Math.acos(1 - x), 0)[0],
    zeros((x) => S(x) - sqrt(3) * C(x) - 1, PI / 2, (7 * PI) / 6),

    (180 - (2 * 70 - 40)) / 2,
    (PI * sum([6, 8, 12, 4].map(sq))) / 4,
    sqrt(12 ** 2 - (12 ** 2 / 16) ** 2),

    2 * sqrt(49 - 9),
    upright(3, 2, 5, sqrt(6 ** 2 / (13 ** 2 / 5 ** 2 - 1))),
    ring(2, -3, sqrt(4 + 9 - 43 / 4) + 2.5),
  ]);
  checkPaper('1992-03', [
    ({ x }) => (((x * x + x - 6) / (x * x - 4 * x - 5)) / ((x + 1) / (x - 5))) * ((x * x + x) / (x * x - 7 * x + 10)),
    solveFor((a) => (a + 5) * (a - 3) - (a + 6) * (a + 3) - a * a + 6 * a + 39, 0, 2.9),
    zeros((x) => x + (2 + (3 + 1 / x) / x) / (x + 1) - 4, 1, (3 + sqrt(13)) / 2, (3 - sqrt(13)) / 2),

    30 * sin(60),
    zeros((x) => x + 4 - 3 * x * x - 2, 1, -2 / 3),
    zeros((x) => S(2 * x) - sqrt(2) * C(x), PI / 4, (3 * PI) / 4, PI / 2, (3 * PI) / 2),

    90 - 70 / 2,
    140 - 2 * (140 - 90),
    hypot(5 / sqrt(2), 5 / 2),

    sqrt(4 + 9 - 9),
    [along([-1, 5], 2 / 3), along([-1, 5], -2 / 3)],
    oval(7, -5, sqrt(17 ** 2 - 8 ** 2), 17),
  ]);
  checkPaper('1993-03', [
    ({ x }) => (x + 1) / (x * x - x - 6) - (x + 4) / (x * x - 4 * x + 3) + (x + 3) / (x * x + x - 2),
    0.5 / (1 / 12 - 1 / 15),
    [1 / (4 * 3), -7 / (-4 * -1), -5 / (-3 * 1)],

    (tan(210) - cos(300)) / (1 / sin(120) - 1 / tan(150)),
    180 - asin((21 * sqrt(6) * sin(45)) / 42),
    zeros((x) => tan(x) * (1 - tan(x)) - 4 * tan(x) + 3, ...[0, 180].flatMap((turn) => [atan((sqrt(21) - 3) / 2) + turn, atan((-3 - sqrt(21)) / 2) + 180 + turn])),

    2 * sqrt(35 ** 2 - 21 ** 2),
    hypot(10, 5) - 5,
    solve([[1, 1], [1, -1]], [180 - 2 * (180 - 128), 2 * 20])[1],

    (() => { const { equals } = conic(4, -9, 16, 54, -101); return 2 * sqrt(equals / 4 + equals / 9); })(),
    [oval(-4 - 3, 1, 3, 2), oval(-4 + 3, 1, 3, 2)],
    [[4, -3], [-2, -1]],
  ]);
});

test('the 1994 to 1998 Meet 5 answers match the problems', () => {
  checkPaper('1994-03', [
    zeros((x) => x + 5 - 1 / (x + 1) + 3 * x - 1, -1 / 2, -3 / 2),
    1 + 1 / (1 + 1 / (1 + 1 / 1.5)),
    zeros((x) => 14 * x - 3 / (x * x - 4) - (6 * x) / (x + 2) + 9 / (x - 2), 3 / 7, sqrt(10) / 2, -sqrt(10) / 2),

    zeros((x) => sqrt(3) / S(x) + 2, (4 * PI) / 3, (5 * PI) / 3),
    turns((x) => 2 * sin(x) * cos(x) + cos(2 * x) - 1, 0, 180.5),
    (x) => x > 0 && x < 360 && x % 180 !== 90 && atMost(sin(2 * x), tan(x)),

    2 * 6 * cos(60),
    to(2 * 8 * tan(60) + (240 / 360) * 2 * PI * 8, 2),
    (() => { const r = (17 * 8) / 15; return hypot(17, r) - r; })(),

    5 ** 2 - 3 ** 2 - 3 ** 2 - 3 ** 2 * (5 ** 2 - 3 ** 2),
    [[-2, 3], [-0.5, 0], [-0.5, 6]],
    (() => { const x = cbrt(1 / 2); return ring(0, 0, sqrt(to(x ** 2 + x ** 4, 3))); })(),
  ]);
  checkPaper('1995-03', [
    solve([0, 1, 2].map((x) => [x * x, x, 1]), [0, 1, 2].map((x) => 2 * (x * x - 2 * x + 3) - (x - 1) * (x + 1))),
    solveFor((p) => 6.8 / (p - 5) + 4.8 / p - 1, 5.1, 60),
    ({ x }) => (3 * x + 7) / (x + 2) - (x * x - 7) / (x * x + x - 2) + (4 * x - 1) / (1 - x),

    zeros((x) => 1 / sq(S(x)) - 2, PI / 4, (3 * PI) / 4, (5 * PI) / 4, (7 * PI) / 4),
    ({ x }) => C(Math.atan(1) + Math.acos(x)),
    ({ y }) => S(y) ** 3 / (1 - C(y)) + C(y) ** 3 / (1 + S(y)),

    sqrt(13 ** 2 - 12 ** 2),
    (() => { const across = 24 ** 2 / 18 - 18; return solveFor((e) => e * (across - e) - 8 * 5, 0, across / 2); })(),
    12 - (2 * 2 * heron(6.5, 6.5, 5)) / (6.5 + 6.5 + 5),

    sqrt(12 ** 2 - 6 ** 2),
    distance([-6 / 4, 0], [0, 4]),
    sideways(0, 8, sqrt(8), 8),
  ]);
  checkPaper('1996-03', [
    ({ x }) => (1 + 1 / x) / (x - 1 / x),
    zeros((x) => 1 / (x * x + 5 * x + 6) + 2 / (x + 3) - (5 * x + 5) / (3 * x + 6), 0, -14 / 5),
    solve([1, 2, 4].map((x) => [x * (x - 3), -(x + 3), x * x - 9]), [1, 2, 4].map((x) => 11 * x * x - 15 * x - 72)),

    turns((x) => sin(70) - cos(x), 0, 360),
    ({ x }) => T(x) / (1 + 1 / C(x)) + (1 + 1 / C(x)) / T(x),
    zeros((x) => 2 / sq(sin(x)) - 3 / tan(x) - 7, atan(2 / 5), 135, atan(2 / 5) + 180, 315),

    (2 * (360 / 6)) / 2,
    hypot(4, 4 ** 2 / sqrt(5 ** 2 - 4 ** 2)) - 4,
    sqrt((15 + 12) ** 2 - (15 - 12) ** 2),

    (() => { const { h, k, equals } = conic(4, -1, -24, -12, -16); const a = sqrt(equals / 4); return [[h + a, k], [h - a, k]]; })(),
    [[3, -1], [9, -4], [-3, -4]],
    oval(1 + 0.8 * 5, -3, 3 / sqrt(1 - 0.8 ** 2), 3),
  ]);
  checkPaper('1997-03', [
    (-2 * ((4 + 7) / 2) * 4) / 3,
    zeros((y) => (2 * y - 1) / (y + 3) + 1 / (y * y + y - 6) - (y - 4) / (2 - y), 3, -1),
    12 / solveFor((v) => 12 / v + 12 / (v - 2) - 3.5, 2.1, 60),

    ({ x }) => (1 / S(x) + 1 / C(x)) / (1 + 1 / T(x)),
    sum(turns((x) => 2 * tan(x) - 4 * sin(x) * cos(x), 0, 360)),
    cZeros((z) => cAdd(cPower(z, 3), [0, 27]), [0, 3], [1.5 * sqrt(3), -1.5], [-1.5 * sqrt(3), -1.5]),

    360 - 7 * ((2 * 51) / (5 - 2)),
    (120 / 360) * PI * (25 ** 2 - 15 ** 2),
    2 * sqrt((6 + 18) ** 2 - (18 - 6) ** 2) + (240 / 360) * 2 * PI * 18 + (120 / 360) * 2 * PI * 6,

    2 * sqrt(conic(-9, 16, -54, -64, -161).equals / 16),
    [0, Math.min(...[1 / (1 - 1.5), 1 / (1 + 1.5)])],
    [[[3, 1], [-1, -1], [7, -1]], [[3, -3], [-1, -1], [7, -1]]],

    to(100 / (1 + 2.75), 0),
    (() => { const a = Math.max(...primes.filter((p) => p < 80 && primes.includes(160 - p))); return [a, 160 - a]; })(),
    (60 * 512) / 150,
  ]);
  checkPaper('1998-03', [
    ({ a, b }) => (20 * b * b) / (a * a - 4 * b * b) - (2 * a + b) / (a - 2 * b) + (3 * a - b) / (a + 2 * b),
    ({ a, x, y }) => x * x * a * a - 4 * a * a * y * y - 9 * x * x + 36 * y * y,
    solveFor((b) => 1 / b + 1 / (b - 4) - 1 / 4.8, 4.1, 60),

    turns((x) => sin(2 * x) - cos(x), 0, 360),
    ({ x }) => S(x) / (1 / S(x) - 1) + S(x) / (1 / S(x) + 1),
    turns((x) => 2 * cos(x) - 2 * sin(x) + 4 * sin(x) * cos(x) - 1, 0, 360),

    3 * 8 + 2 * (8 / (2 * sin(30))),
    8 + (8 + 6) + (6 * (6 + 16)) / 7,
    hypot(9 + 15, 4),

    [[0, sqrt(256 / 16 + 256 / 4)], [0, -sqrt(256 / 16 + 256 / 4)]],
    [4 - 8 / 4, (4 ** 2 - 8 * 4) / 8],
    (() => { const off = (3 * 15 + 4 * 18 - 17) / 5; return ring(15 - (off / 2) * 0.6, 18 - (off / 2) * 0.8, off / 2); })(),
  ]);
});

test('the 1999 to 2003 Meet 5 answers match the problems', () => {
  checkPaper('1999-03', [
    0 / 4 - (5 - 7) / (4 * 5 - 12),
    (() => { const n = level((n) => 10 * (n + 7) - 7 * (2 * n + 6)); return n / (2 * n - 1); })(),
    zeros((r) => (r + 2) / (2 * r + 1) - r / 3 - 3 / (4 * r + 2), 3 / 2)[0],

    ({ x }) => C(x) * (T(x) + 1 / T(x)),
    sin(2 * asin((3 * sqrt(10)) / 10)),
    turns((x) => cos(2 * x) ** 4 - sin(2 * x) ** 4 - 1, 0, 360),

    ((180 - 80) / 180) * PI * 3,
    10 - sqrt(10 ** 2 - 8 ** 2),
    1 / cos(30) - 1,

    [3, (3 ** 2 - 6 * 3 + 1) / 4 + 4 / 4],
    oval(4, 2, 5, sqrt(5 ** 2 - 4 ** 2)),
    [3, 4, 5, -4].map((x) => [x, sqrt(4 * sq(x - 1) - sq(x - 4))]),

    (30 + 14) / (40 + 24) - (38 + 42) / (50 + 70),
    7 * 8 - 1 - 1 - 1 - 11 - 11 - 11 - 1,
    75 + 83 - (100 - 10),
  ]);
  checkPaper('2000-03', [
    ({ x }) => (12 * x * x - x - 20) / (12 * x ** 4 - 25 * x ** 3 + 12 * x * x),
    ({ x }) => 1 / (x * x - 3 * x + 2) + 1 / (x * x - 5 * x + 6) + 1 / (x ** 3 - x * x - 4 * x + 4),
    zeros((x) => (1 / (x - 3) + 1 / (x - 2)) / (1 - (2 * x - 9) / (x * x - 5 * x + 6)) - 7 / 9, 6, 25 / 7),

    sin(acos(4 / 5)) + 1 / 3 - 2 / 3,
    ({ x, y }) => (S(x) / S(y) + C(x) / C(y)) / (S(x) / S(y) - C(x) / C(y)),
    zeros((x) => C(x) ** 4 - 6 * sq(C(x) * S(x)) + S(x) ** 4, ...[1, 3, 5, 7].map((n) => (n * PI) / 8)),

    ((180 - 2 * 15 + 90) / 360) * PI * 6,
    (44 + 36) / 2,
    (() => { const [cp, pd] = [28 * 25 / 35, 28 * 10 / 35]; return sqrt(35 ** 2 - (sqrt(25 ** 2 - cp ** 2) - sqrt(10 ** 2 - pd ** 2)) ** 2); })(),

    [4 / 2, 1 / 2],
    oval(4, 6, 6 / sqrt(1 - 3 / 4), 6),
    (() => { const [h, k] = solve([[1, -2], [1, 2]], [11, -1]); return sideways(h, k, 2 * (k + 5), k + 5); })(),

    Number((parseInt('413', 5) * parseInt('32', 5)).toString(5)),
    firstInt((a) => nearly(mean([1, 1, 3, a, 1, 0, -4]), median([1, 1, 3, a, 1, 0, -4]))),
    (() => { const list = [sqrt(2), cbrt(2), PI / 3, 3 ** 0.25, 4 ** 0.25, 5 ** 0.2]; near(list[0], list[4]); return to(mean(list) + median(list) + sqrt(2), 2); })(),
  ]);
  checkPaper('2001-03', [
    ({ x }) => ((x * x + 6 * x + 9) / (x * x + 5 * x + 6)) * ((x * x - 2 * x - 8) / (x * x - 5 * x + 4)) * (1 - x),
    ({ x, y, z }) => 128 * x * z - 72 * y * z - 48 * x * x + 27 * x * y,
    zeros((x) => (x - 3) / (x - 2) + (x - 5) / (4 - x) - (x * x - 6 * x - 5) / (x * x - 6 * x + 8), 7, -1),

    zeros((x) => 5 * sq(sin(x)) + sin(x) - 4, asin(4 / 5), 180 - asin(4 / 5), 270).length,
    ({ x }) => ((1 / C(x) + T(x)) / S(x)) * (1 - S(x)),
    sum(solve([20, 50].map((x) => [sin(x) * cos(x), sin(x) ** 3 * cos(x)]), [sin(80), sin(200)])),

    (2 * 80 - 110) / 2,
    (60 * 2) / (3 / 8),
    (() => { const r = level((r) => r * r - sq(r - 8) - 12 ** 2); return sqrt((r + 6) ** 2 - r * r); })(),

    [[0, sqrt(16 - 4)], [0, -sqrt(16 - 4)]],
    sideways(-3, 5, 8, sqrt(17 ** 2 - 8 ** 2)),
    (() => { // where the tangents from (10, 7) touch the circle with center (-3, 7)
      const r = sqrt(9 + 49 - 33);
      const turn = Math.acos(r / 13);
      return [turn, -turn].map((t) => [-3 + r * C(t), 7 + r * S(t)]);
    })(),

    (() => { const list = [2, 5, 4, 7, 3, 5, 9]; return mean(list) * median(list) * mode(list); })(),
    spread([1, 5, 7, 8, 4]),
    ints(1, 600).filter((n) => n.toString(5).length === 3 && n.toString(8).length === 3).length,
  ]);
  checkPaper('2002-03', [
    (2 / 4 + 4 / 2) / (3 / 2 - 1 / 4),
    zeros((x) => 1 / (3 - x) + 5 / (x + 1) - 8 / (x * x - 2 * x - 3), 6)[0],
    zeros((x) => (x - 3) / (x - 1) - (x + 1) / (x + 2) - (x - 5) / (x - 2), 0, -1, 4),

    ({ x }) => 1 + sq(T(x)) + 1 / sq(C(x)),
    turns((x) => sq(cos(x)) - sin(x) * cos(x), 0, 360),
    zeros((x) => 1 / sq(C(x)) + 3 / sq(S(x)) - 8, ...[1, 2, 4, 5].map((n) => (n * PI) / 3), ...[1, 3, 5, 7].map((n) => (n * PI) / 4)),

    sqrt(9 * (9 + 7)),
    sqrt((12 + 8 + 5) ** 2 - (12 - 5) ** 2),
    (25 - 15) ** 2 / 20,

    (() => { const { h, k, equals } = conic(1, 4, -16, -24, 84); return [[h + sqrt(equals), k], [h - sqrt(equals), k]]; })(),
    upright(0, 0, 4, sqrt(52 - 16)),
    ring(12, 5, abs(7 * 12 - 24 * 5 - 89) / 25),

    (() => { const list = [12, 2, 2, 32, 2, 16, 28]; return mean([...list, mode(list), median(list)]); })(),
    (50 - 40) / (40 - 35),
    (() => { const n = firstInt((n) => { const old = 98 - 1 - n; return nearly((n * old + 98 + 70) / (n + 2), old + 1 - 2); }); return n + 2; })(),
  ]);
  checkPaper('2003-03', [
    ({ x }) => addUp((n) => x ** n, 1, 7) / addUp((n) => x ** n, 3, 9),
    (10 * 2 + 13 - 3 * (2 - 5)) / (2 + 4),
    zeros((x) => { const s = sqrt(x - 8); return 6 / (s - 9) + 1 / (s - 4) + 7 / (s + 4) + 12 / (s + 9); }, 17, 44),

    zeros((x) => sin(x) * cos(x) * tan(x) * (1 / cos(x)) * (1 / sin(x)) - 1, 45)[0],
    cos(75) * cos(15) + sin(75) * sin(15),
    turns((x) => sin(x) + cos(x) - sqrt(2) / 2, 0, 360.5),

    ((360 - 68) / 2 - 68) / 2,
    sqrt((9 + 4) ** 2 - (9 - 4) ** 2),
    (() => { const pb = solveFor((p) => p * (32 - p) - 12 * 16, 0, 16); const qb = (pb * 12) / 16; return (qb * (24 - qb)) / 12; })(),

    2 * sqrt(625 - 225),
    hypot(8, 5) / 8,
    oval((-4 + 8) / 2, 3, (8 + 4) / 2, sqrt(2 * 2 + 8)),

    to(abs((200 + 8) / (600 + 8) - (199 + 11) / (600 + 13)), 5),
    to(sqrt(spread(often([[45, 2], [55, 4], [65, 7], [75, 6], [85, 3], [95, 2]]))), 2),
    (100 * 0.01) / 0.02,
  ]);
});

test('the 2004 to 2008 Meet 5 answers match the problems', () => {
  checkPaper('2004-03', [
    ({ x }) => x / (x * x + 5 * x + 6) + 4 / (x * x + 2 * x),
    solveFor((t) => 1 / t + 1 / (t - 3) - 3 / 20, 3.1, 60),
    zeros((x) => 1 / (x - x ** 3) - 1 / x - 2 / (x - 1), -2 / 3)[0],

    zeros((x) => cos(x) - 1 / 2, 60, -60, 300, -300),
    cos(22.5) * sin(22.5),
    turns((x) => 2 * cos(2 * x) * cos(x) - 8 * sin(x) * cos(x / 2) * cos(x) * sin(x / 2) + 1, 0, 180.5),

    (2 * PI * 3) / 6,
    level((r) => (r + 3) ** 2 - r * r - 12 ** 2),
    2 * (5 / sin(45)) * sin(60),

    [4 / 2, 6 / 2],
    plot((x) => -2 - sq(x + 3) / 20),
    (() => { const { h, k, equals } = conic(-9, 7, -54, -28, -116); return ring(h, k, sqrt(equals / 7 + equals / 9)); })(),

    ints(0, 9).find((a) => (215702 + 10 * a) % 36 === 0),
    firstInt((n) => { const list = [5, 2, 3, 3, 4, n, 4, 4, 3]; return nearly(mean(list), median(list) + 1); }),
    (() => {
      const list = [32, 56, 44, 49, 39, 33, 58, 63, 55, 42, 38, 53, 43, 60];
      return to(spread([...list, firstInt((n) => nearly(mean([...list, n]), median([...list, n])))]), 3);
    })(),
  ]);
  checkPaper('2005-03', [
    ({ x }) => ((x + 2) * (2 * x + 1)) / ((x - 1) * (2 * x + 1)) + ((x + 3) * (x - 1)) / ((2 * x + 1) * (x - 1)) - (x * x + 4 * x + 4) / ((2 * x + 1) * (x - 1)),
    ((5 ** 2 - 9) / (5 ** 2 + 25 + 6)) * ((5 ** 2 - 4) / (5 ** 2 - 25 + 6)),
    zeros((x) => (x - 1) / ((2 * x - 3) * (x - 2)) - (2 * x - 6) / ((2 * x - 3) * (x - 1)) - (3 * x - 11) / ((x - 2) * (x - 1)), 4, 11 / 7),

    turns((x) => cos(x) - sin(x), 0, 360.5),
    turns((x) => 2 * sq(cos(x)) + 3 * cos(x) + 1, -360, 360.5).length,
    ({ x }) => (C(2 * x) * (sq(T(x)) + 1) * S(2 * x) + 2 * T(x)) / C(x),

    2 * PI * 4001 - 2 * PI * 4000,
    5 + 3 + (3 * (3 + 5.4)) / 4.2 + 3 + (5 * (5 + 3)) / 4,
    (() => { const [cd, db] = solve([[1, 1], [1, -1]], [360 - 150, 2 * 50]); return (cd - 30 + db + 150 - db) / 2; })(),

    3 ** 2 + 4 ** 2 - 8 ** 2,
    [[0, 0], ...[1, -1].map((s) => [s * 2 * sqrt(1 + 3 ** 2 / 9), -3])],
    1 + 2 + 1 + 1 / 2,

    Math.max(...ints(1, 40).filter((n) => 1000 / (10 + n) >= 60)),
    (() => {
      const [a, b, c, d] = [[78, 85, 80], [83, 81, 82, 74], [80, 62, 75, 72, 76], [66, 73, 70, 80]];
      return (mean(a) > mean(b)) * 1 + (mean(c) > mean(d)) * 1 + (mean([...a, ...c]) > mean([...b, ...d])) * 3;
    })(),
    (() => {
      const list = [50, 81, 75, 63, 65, 48, 72];
      const found = ints(49, 80).filter((x) => (sum(list) + x) % 8 === 0 && modes([...list, x]).length === 1);
      near(found.length, 1);
      return found[0];
    })(),
  ]);
  checkPaper('2006-03', [
    (((6 * 5 - 18) / (5 * 5 - 10)) / ((2 * 5 + 4) / (3 * 5 - 6))) * ((7 * 5 + 14) / (9 * 5 - 27)),
    solveFor((a) => 1 / a + 1 / (a - 3) - 1 / 3.6, 3.1, 60),
    zeros((x) => (-5 * x) / (1 - x) - 2 / (x + 3) - 8 / (x * x + 2 * x - 3), 2 / 5)[0],

    zeros((x) => sqrt(3) / cos(x) - 2, 30, -30),
    ({ x }) => T(x) / (T(x) + 1 / T(x)),
    zeros((x) => 2 * sin(x) - 2 * cos(x) - 1 + 2 * sin(2 * x), 30, 150, 120, -120),

    2 * level((x) => 2 * (x + 1) - (x + 5)) + 5,
    hypot(8 + sqrt((8 + 5) ** 2 - 5 ** 2), 5),
    hypot(sqrt(18 ** 2 - 12 ** 2) - sqrt(12 ** 2 - 6 ** 2), 12 - 6),

    [[sqrt(16), 0], [-sqrt(16), 0]],
    oval(-2, 5, 2, 5),
    some.map((y) => [4 + sq(y - 5) / 20, y]),

    (() => { const list = [23 / 31, 35 / 49, 47 / 63, 51 / 69, 63 / 89]; return [Math.max(...list), Math.min(...list)]; })(),
    (() => { const list = [9, 12, 14, 11, 60 - 9 - 12 - 14 - 11]; return (mode(list) + median(list)) / 2; })(),
    (() => { const list = often([[8, 12], [12, 15], [20, 16], [15, 9]]); return to(mean(list), 0) + median(list) + mode(list); })(),
  ]);
  checkPaper('2007-03', [
    zeros((y) => 3 / (y - 3) - 6 / (y * y - 9), -1)[0],
    [(6 * 2) / (2 + 1), (6 * -1) / (-1 - 2)],
    ({ x, y }) => ((x ** 3 + 5 * x * x + 6 * x) / (4 - y - 4 * x)) * ((16 * x * x + 8 * y - y * y - 16) / ((x + 2) * (x * x - x - 12))),

    ({ x }) => C(x) * (T(x) + 1 / T(x)),
    turns((x) => cos(2 * x) ** 4 - sq(sin(2 * x)) - 1, 0, 360),
    tan(105),

    1 / sin(60) - tan(30),
    ({ e }) => hypot(e / 2, e / 2, e / 2),
    to(2 * PI * (1 + 1 / cos(30)), 1),

    [2, -5, sqrt(7 + 4 + 25)],
    sum(ints(1, 24).filter((r) => Number.isInteger(sqrt(625 - r * r)))),
    oval(5, 2, 6, sqrt(36 - 4)),

    (() => { const list = often([[37, 6], [42, 5], [53, 4], [49, 3]]); return to(mean(list), 0) + median(list) + mode(list); })(),
    (() => {
      const found = sorted(4, 14, 24).map((list) => [14, ...list, 24]).filter((list) => mean(list) === 19 && median(list) === 20 && only(list, 21));
      near(found.length, 1);
      return found[0];
    })(),
    ({ n, m }) => (n * n - m * m) / (n - m),
  ]);
  checkPaper('2008-03', [
    zeros((x) => 1 / x + 3 / x - x, 2, -2),
    zeros((x) => (x - 20) / x + x / 72 - 3 / 2, -24, 60),
    zeros((x) => x / (x * x - 3 * x + 2) - (x - 1) / (x + 1) - (x * x - 5 * x + 5) / (x * x - 1), 4)[0],

    zeros((x) => 3 * S(x) + 1.5, (7 * PI) / 6, (11 * PI) / 6),
    cos(2 * acos(0.8)) + sin(2 * acos(0.8)),
    turns((x) => sin(x / 2) - cos(x), 0, 360),

    (2 * 25 + 50) / 2,
    (() => { const c = level((c) => (c + 3) ** 2 - c * (c + 7)); return 2 * c + 7; })(),
    2 * sqrt(1 - 1 / 4),

    ring(0, 0, 5),
    sideways(-8, -4, 2 / 2, sqrt(2 ** 2 - 1)),
    (() => { const center = solve([[4, -3], [4, 3]], [0, 24]); return ring(...center, distance(center, [0, 8])); })(),

    gcd(120, gcd(255, 405)),
    firstInt((x) => { const list = [x, 5, 6, 3, 7, 5, 4]; return nearly(mean(list) - median(list), 15); }),
    firstInt((n) => { const list = often([[3.1, 4], [3.2, 3], [3.3, 7], [3.4, 6], [3.5, 7], [3.6, n], [3.7, 2]]); return nearly(mean(list), median(list)); }, 0),
  ]);
});

test('the 2009 to 2012 Meet 5 answers match the problems', () => {
  checkPaper('2009-03', [
    zeros((x) => (x + 3) / (x - 1) + (x + 5) / (x + 1) - (x * x + 3 * x - 8) / (x * x - 1), -2, -3),
    divide([1, ...Array(52).fill(0), 1], [1, 1]).quotient[52 - 29],
    ({ x }) => (4 * x ** 4 - 17 * x * x + 4) / (2 * x * x + 3 * x - 2) + 2,

    sin(2 * 20) - sq(sin(20) + cos(20)),
    ({ a }) => T(Math.acos(a)),
    ({ n }) => 1 / S(PI / n),

    (400 * (400 + 400)) / 500 - 500,
    180 - 75 + 43,
    (() => { const half = asin((20 * sqrt(2)) / 2 / 20); return 20 / cos(half) - 20 * tan(half); })(),

    ring(0, 0, Math.min(...[[3, 10], [5, 8], [6, 7], [4, 9]].map((p) => hypot(...p)))),
    (() => { const { h, k, equals } = conic(9, 25, -90, 150, 225); const b = sqrt(equals / 25); return [[h, k - b], [h, k + b]]; })(),
    (() => { const [h, k] = solve([[5, -4], [5, 4]], [-59, -11]); return sideways(h, k, 13 - h, (5 / 4) * (13 - h)); })(),

    (() => { const a = firstInt((a) => (a % 6 === 5 && (a + 4) % 7 === 3) || (a % 7 === 3 && (a + 4) % 6 === 5)); return [a, a + 4]; })(),
    (() => { const list = [27, 15, 6, 19, 0, 31, 23, 15]; near(mean(list), median(list)); return mean(list); })(),
    firstInt((n) => (164 * 58 + 199 * n + 166 * 61) / (58 + n + 61) >= (174 * 56 + 208 * 51 + 171 * 64) / (56 + 51 + 64) - 7 - 1e-9),
  ]);
  checkPaper('2010-03', [
    ({ x }) => 1 / (x + 1 / (2 + 1 / (x + 2))),
    ({ x }) => (x + 2) / (x - 3) - (3 * x - 5) / (2 * x + 1) + (3 * x * x + 2 * x + 23) / (2 * x * x - 5 * x - 3),
    zeros((x) => (x + 1) / (x - 2) - (x - 2) / (x + 1) - 5 / 6, 1 / 5, 8),

    ({ x }) => S(x) + T(x) - T(x) * C(x),
    turns((x) => 2 / sq(sin(x)) - 3 / sin(x) - 2, 0, 360),
    zeros((x) => tan(2 * x) ** 3 - tan(2 * x), 0, 90, 180, 22.5, 67.5, 112.5, 157.5),

    360 - 2 * 152 - 35,
    (20 ** 2 / 10 - 10) / 2,
    (sqrt(17 ** 2 - 15 ** 2) * 15) / 17,

    [[sqrt(10000 / 16), 0], [-sqrt(10000 / 16), 0]],
    upright(-3, 5, 4, sqrt((4 * 4 * 5) / 4 - 16)),
    ring(...solve([[5, 12], [2, 3]], [(83 - 21) / 2, 7]), (83 + 21) / 13 / 2),

    to((20 * 42.3 - 96 - 11) / 18 - 42.3, 1),
    Number((parseInt('321', 4) * parseInt('123', 4)).toString(4)),
    zeros((x) => mean([x, 2, 9, -7, 1, -6]) - median([x, 2, 9, -7, 1, -6]), 10, -14, -2),
  ]);
  checkPaper('2011-03', [
    (2 + 1 / 2) * 2,
    ({ x, y, n }) => (x ** (2 * n) - 2 * x ** n * y ** n + y ** (2 * n)) / (x ** (2 * n) + 3 * x ** n * y ** n - 4 * y ** (2 * n)),
    zeros((x) => (1 / (x * x) - x * x) / (1 / x + x) - 3 / 2, -2, 1 / 2),

    cos(45 - 15),
    tan(atan(-8 / 15) + atan(3 / 4)),
    ({ x }) => (2 * T(x / 2)) / (1 + sq(T(x / 2))),

    (360 - 40 - 120) / 2,
    2 * Math.asin((12 * sqrt(3)) / 24) * 12,
    solveFor((r) => sq(r - 2) + sq(r - 9) - r * r, 9, 60),

    oval(0, 0, hypot(8, 6), 6),
    plot((x) => -1 / 4 + sq(x - 1 / 2)),
    (() => { const p = [sqrt(5), 3]; const a = (distance(p, [0, -4]) - distance(p, [0, 4])) / 2; return upright(0, 0, a, sqrt(16 - a * a)); })(),

    '6, 12, 12, 12, 18',
    to((50 * 75 + 40 * 80) / 90, 1),
    (() => {
      const list = (x) => [x + 5, x, x - 1, x / 2, 2 * x, x * x, x * x + 1];
      return median(list(solveFor((x) => mean(list(x)) - 1 - 5 / 28, 0, 9)));
    })(),
  ]);
  checkPaper('2012-03', [
    ({ x, y, z }) => lcm(6, 4, 8) * x ** 8 * y ** 7 * z ** 7,
    ({ x }) => (2 * x * x + 5 * x + 2) / (2 * x * x - 5 * x - 3) + (15 * x * x + 19 * x + 6) / (3 * x * x - 7 * x - 6) - (12 * x * x + 7 * x - 12) / (4 * x * x - 15 * x + 9),
    zeros((x) => x / 3 - (x - 3) / x - (x - 3) / (x + 3) - (x + 3) / (2 * x), 3, -3 / 2),

    Math.asin(1.5 / 3),
    sin(atan(3 / 4) - atan(7 / 24)),
    turns((x) => sin(2 * x) - sin(x), 0, 360),

    20 + (100 + 2 * 20) / 2,
    (() => { const x = level((x) => 4 * x - (x + 2 + x + 6)); return (2 * (x + 6)) / 3; })(),
    8 + 16 * sqrt(1 - 1 / 3) + 8,

    [[-12 / 4, 12 / 2], [-12 / 4, -12 / 2]],
    (() => { const a = solveFor((a) => (a - 1) / a - sqrt(1 - 0.36), 1, 60); return oval(...solve([[5, -1], [1, 2]], [2, 7]), a - 1, a); })(),
    (() => { const b = (3 * sqrt(5)) / hypot(2, 1); return upright(8 / 2, -8, 2 * b, b); })(),

    (() => { const list = [21, 42, 25, 55, 5 * 37 - 21 - 42 - 25 - 55]; return mean(list) + median(list) + mode(list) + range(list); })(),
    5 * 89 - 103 - 105 - 105 - (105 - 70),
    Number((242n ** 81n * 363n ** 72n * 454n ** 97n) % 10n),
  ]);
});

test('the 2013 to 2016 Meet 5 answers match the problems', () => {
  checkPaper('2013-03', [
    ({ x }) => (x ** 4 + 2 * x ** 3 + x * x) / 4 / ((2 * x ** 3 + 3 * x * x + x) / 6),
    ({ x }) => (8 * x ** 4 - 24 * x ** 3 - 32 * x * x + 96 * x) / (8 * x - 32 / x),
    zeros((x) => (x - 2) / (2 * x - 3) + (2 * x - 7) / (1 - x) - (x * x - 3 * x - 3) / (2 * x * x - 5 * x + 3), 4)[0],

    turns((x) => sin(x) / 5 - sin(x) / 3 - sqrt(3) / 15, 0, 360),
    [1 / cos(atan(1 / 2)), 1 / cos(atan(1 / 2) + 180)],
    zeros((x) => 4 * sq(S(x)) + 6 * C(x) - 8 * sq(S(x)) * C(x) - 3, PI / 3, (2 * PI) / 3),

    (180 - (90 - 34)) / 2,
    120 / 10 / (2 * PI) - 120 / 12 / (2 * PI),
    (() => { // P at the origin and D, C, B along the x-axis, so the center is above the middle of DB
      const b = 6 ** 2 / 3;
      const x = (6 ** 2 + 7 ** 2 - 13) / (2 * 7);
      const y = sqrt(36 - x * x);
      const center = (3 + b) / 2;
      return abs((sq(center - x) + y * y - sq(b - center)) / (2 * y));
    })(),

    hypot(-8 / 2, 6 / 2),
    4 ** 2 - 4 ** 2 - 16 * 16 ** 2,
    sideways(-3, 5, 4, 4 / 2),

    93 / 3 + 8 / 2,
    (() => { const list = often([[70, 2], [75, 5], [80, 8], [85, 11], [90, 19], [95, 16], [100, 18]]); return (90 * (list.length + 2) - sum(list)) / 2; })(),
    Math.min(...[[1, 2, 9], [1, 2, 3, 12], [1, 17, 24], [1, 19, 19, 21], [1, 2, 14, 15, 23]].map((list) => abs(median(list) - mean(list)) / range(list))),
  ]);
  checkPaper('2014-03', [
    ({ x }) => 3 / (x + 3) + 2 / (2 * x + 1) - (6 * x + 8) / (2 * x * x + 7 * x + 3),
    (7 * (24 * -1.5 + 6)) / (2 * -1.5 - 3) - (3 * (24 * 1.5 + 6)) / (2 * 1.5 + 3),
    zeros((x) => (x - 4) / (x + 3) - (x - 10) / (x - 3) - (x - 8) / (2 * x + 6), 15, -4),

    sin(90 - atan(15 / 8)),
    tan(157, 30),
    turns((x) => sqrt(3) / sq(cos(x)) - tan(x) - sqrt(3) * tan(x) - sqrt(3) + 1, 0, 360),

    360 - 2 * 70,
    (() => { const s = solveFor((s) => s * (s + 2) - 8 * (8 + 7), 0, 60); return zeros((m) => m * (7 - m) - s * 1, 2, 5); })(),
    ((9 + 8) ** 2 - 8 ** 2) / (9 + 8),

    ring(0, 0, Math.min(...[[4, 7], [-3, 8], [5, -6]].map((p) => hypot(...p)))),
    sqrt(1 - 1 / 16),
    (() => { const { h, k, equals } = conic(-9, 16, 72, 160, 832); const c = sqrt(-equals / 9 - equals / 16); return [[h + c, k], [h - c, k]]; })(),

    mean([5, 6, 7].map((n) => lcm(5, 6, 7) / n)),
    Number((parseInt('344', 5) + parseInt('233', 4) + parseInt('122', 3)).toString(6)),
    (() => { const most = splits(64, 8).filter((list) => median(list) === 9 && only(list, 10)).map((list) => list[7]); return Math.max(...most) + Math.min(...most); })(),
  ]);
  checkPaper('2015-03', [
    zeros((x) => (x + 1) / 6 - 2 / x, -4, 3),
    1 / (60 / 24 - 2 - 1 / 1.5 + 1 / 4.5),
    solveFor((w) => 800 / (w - 5) - 800 / w - 8, 5.1, 90),

    zeros((x) => tan(x) + 1 / sqrt(3), 150, 330),
    to(cos(acos(3 / 5) + asin(3 / 5)), 12),
    addUp((n) => cos(30 * n), 1, 2017),

    (6 * (6 + 22)) / 8 - 8,
    [80, 60, 40].map((angle) => 90 - angle / 2),
    (() => { const r = (20 ** 2 / 10 - 10) / 2; return sqrt((r + 10) ** 2 - 24 ** 2); })(),

    [-1 / 2, 3 / 2, sqrt(1 / 4 + 9 / 4 + 3 / 2)],
    upright(-5, 3, 12, sqrt(15 ** 2 - 12 ** 2)),
    (() => { const p = [3, sqrt(15)]; const a = (distance(p, [-4, 0]) + distance(p, [4, 0])) / 2; return oval(0, 0, a, sqrt(a * a - 16)); })(),

    (() => { const found = splits(20, 5).filter((list) => range(list) === 6 && only(list, 1) && median(list) === 5); near(found.length, 1); return found[0]; })(),
    zeros((x) => median([x, 4, 6, 1, 9]) - mean([x, 4, 6, 1, 9]), 0, 5, 10),
    sum([124, 128, 130, 136, 142]) / 4 - 142,
  ]);
  checkPaper('2016-03', [
    ({ x }) => 1 / (x - 1) - 1 / (x + 1) + (2 * x) / (x * x - 1),
    ({ a, b, c, x, y, z }) => a * b * c - a * b * z + a * c * y - a * y * z - b * c * x + b * x * z - c * x * y + x * y * z,
    zeros((x) => (x + 1) / (x * x) - 1 / x ** 3 - (x + 3) / (4 * x), 1, 2, -2),

    turns((x) => tan(x) - 1, 0, 360),
    ({ x }) => (S(x) - 1) / C(x) - C(x) / (S(x) + 1),
    turns((x) => sqrt(3) / sq(cos(x)) + 2 * tan(x) - 2 * sqrt(3), 0, 360),

    (150 / 360) * 2 * PI * 42,
    1 / (1 - (1 / 2) ** 2),
    (() => {
      const x = solveFor((x) => (2 * x + 1) * (5 * x - 12) - (x + 2) * (4 * x - 4), 2.5, 60);
      return sqrt((3 * x - 6) * (3 * x - 6 + x + 2 + 4 * x - 4));
    })(),

    [-6 / 2, 6 / 2, sqrt(9 + 9 - 14)],
    plot((x) => sq(x + 2) / 12 - 1),
    oval(-3, 5, 4, 4 * sqrt(1 - 3 / 4)),

    (() => { const list = [4, 0, -1, 7, 6, 3]; return abs(median(list) - mean(list)); })(),
    (() => { const list = often([[1, 5], [2, 15], [3, 5], [4, 10], [5, 5]]); return mean(list) + median(list) + mode(list) + range(list); })(),
    sum(sorted(7, 0, 9).filter((list) => {
      const most = modes(list);
      return range(list) === 5 && most.length === 2 && count(list, most[0]) === 2 && abs(most[0] - most[1]) === 2
        && most.includes(median(list)) && list.filter((n) => primes.includes(n)).length === 6;
    }).flat()),

    (() => { const list = [45, 60, 60, 30, 45, 60].map((n) => sin(n)); return mean(list) - median(list); })(),
    ({ x, y }) => 1 / (-1 / x) + 1 / (1 / x - 1 / y),
    sin(45) + sin(45) + sin(90),
    (() => { const [big, small] = [9, 75 / 4].map((n) => sqrt(16 + 9 - n)); return [(big - small) / 2, (big + small) / 2]; })(),
    sqrt(25 ** 2 - (9 + 6) ** 2),
    25 - sqrt(25 ** 2 - (20 ** 2 + 10 ** 2 - 100)),
    (() => { const f = quadratic([[1, 1], [4, -1], [8, 3]]); return level((x) => f(x + 1) - f(x - 1)); })(),
    ({ x }) => (S(2 * x) / (S(x) * C(x)) + (1 - sq(S(x))) * (1 + sq(T(x)))) / ((1 / sq(C(x)) - sq(T(x))) * S(x)),
    (() => { const a = sqrt(conic(16, 25, -64, -250, 289).equals / 25); const b = sqrt((1.25 * a) ** 2 - a * a); return 2 * a * sqrt(1 + sq(4 - 2) / (b * b)); })(),
  ]);
});
