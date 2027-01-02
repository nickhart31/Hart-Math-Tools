// The Meet 4 papers from before 2021, each answer worked out again from its problem.
// Their answer keys have mistakes, so these matter even more.
import { test } from 'node:test';
import {
  sin, cos, tan, acos, asin, atan, ints, gcd, factors, sum, solve, nearly, distance, through, meet, fourth,
  quadratic, groups, below, atMost, checkPaper, mean, plus, minus, factorList, lcm, shoelace, near, roots,
  firstInt, orders, zeros, poly, solveFor, level, along, factorial, to, middle,
} from './math-meet-check.js';

const { sqrt, cbrt, PI, abs, hypot, log, log10 } = Math;
/** The log of n with a base. */
const logb = (base, n) => log(n) / log(base);
/** Whether f has a value at x. */
const defined = (f) => (x) => Number.isFinite(f(x));
const slope = ([a, b], [c, d]) => (d - b) / (c - a);
/** The slope of a line perpendicular to the one through two points. */
const across = (p, q) => -1 / slope(p, q);
/** Two points on the perpendicular bisector of a segment. */
const bisector = (p, q) => along(middle(p, q), across(p, q));
/** Where two lines meet, each from two of its points. */
const join = (a, b) => meet(through(...a), through(...b));
/** How far a point is from the line through two others. */
const off = (p, a, b) => abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / distance(a, b);
const centroid = (list) => [0, 1].map((i) => mean(list.map((p) => p[i])));
/** The point on y = f(x) with each of these x's. */
const plot = (f, ...list) => list.map((x) => [x, f(x)]);
/** A side from two others and the angle between them, and an angle from three sides. */
const side = (a, b, angle) => sqrt(a * a + b * b - 2 * a * b * cos(angle));
const angle = (a, b, across) => acos((a * a + b * b - across * across) / (2 * a * b));
const unbase = (text, base) => parseInt(text, base);
const digits = (n) => sum([...String(n)].map(Number));

test('the 1989 to 1994 Meet 4 answers match the problems', () => {
  checkPaper('1989-02', [
    level((x) => 8 * x + 5 - 27 ** logb(27, 9)),
    solveFor((x) => log10(x * x + 3 * x) + log10(5 * x) - 1 - log10(2 * x), 0.1, 9),
    solveFor((x) => logb(9, 16) * logb(8, 3) + logb(8, x) - logb(8, 3), 0.1, 9),

    through([1, 4], [-3, -8])[0] * -9 + through([1, 4], [-3, -8])[1],
    zeros((k) => 3 * 27 * k - 16 * k ** 3, 9 / 4, -9 / 4),
    zeros((t) => off([1, t], [-1, -2], [3, 1]) - 2, 2, -3),

    (() => { const x2 = -5 / 3; return 9 * x2 ** 2 + 6 * x2 - 2; })(),
    level((a) => ((2 * a - 5) / 4 + 1) / 3 - (4 * (3 * a - 1) + 5) / 2),
    ints(1, 100).reduce((f) => (2 * f + 1) / 2, 2),
  ]);
  checkPaper('1990-01', [
    solveFor((x) => log10(x) - 4 * log10(3) + 2, 0.01, 9),
    (logb(6, 24) - logb(6, 12)) * logb(8, 36),
    ({ a, b }) => level((x) => x * (1 - b) + (1 - x) * (a + b) + b),

    level((k) => k * 1 - 1 * -2),
    distance([3, -3], middle([2, 0], [-3, -5])),
    (() => { // points as far from one line as from the other
      const corner = join(plot((x) => (5 - 12 * x) / 5, 0, 1), plot((x) => (3 * x - 3) / 4, 0, 1));
      const [u, v] = [[-5 / 13, 12 / 13], [4 / 5, 3 / 5]];
      return [[u[0] + v[0], u[1] + v[1]], [u[0] - v[0], u[1] - v[1]]].map(([a, b]) => [corner, [corner[0] + a, corner[1] + b]]).sort((p, q) => abs(slope(...p)) - abs(slope(...q)));
    })(),

    (4 - 2) ** 2 + 3,
    (x) => atMost(0, 4 + 3 * x - x * x) && atMost(0, 9 * x * x - 25),
    zeros((t) => { const x = t * (3 / t ** 2) + t; return t * (t * x + t) + t - 4 * t; }, -1),
  ]);
  checkPaper('1992-02', [
    solveFor((x) => logb(6, x + 2) + logb(6, x - 3) - 1, 3.1, 20),
    to((0.6263 - (3 * 0.4462) / 2) / 3, 4),
    to(logb(13, 462), 4),

    bisector([3, 4], [-2, 1]),
    zeros((k) => abs(k + 1 + 2) + abs(2 - k - 5), -3),
    [9, 2].map((c) => { const m = (3 - c) / -2; near(c - c / m, 6); return along([0, c], m); }),

    (-6 + 4) / (-2 - 3),
    level((k) => 4 * (3 * 7 + k) + 6 - (3 * (4 * 7 + 6) + k)),
    (x) => atMost(1, x),
  ]);
  checkPaper('1993-02', [
    [1, -1].map((sign) => ({ a, b, t }) => sign * solveFor((r) => (a * b) / r - r - r * t, 0.01, 100)),
    firstInt((n) => nearly((20 - n) * 1.8 - 30, 2.4), 0),
    ints(201, 399).filter((n) => n % 6 === 1 && n % 5 === 2 && n % 4 === 3),

    10 ** ((log10(3) + log10(16)) / 2),
    solveFor((x) => logb(3, x + 3) - logb(3, x - 5) - 2, 5.01, 50),
    firstInt((n) => 1.0725 ** n >= 5),

    level((k) => 6 * -5 - 4 * k),
    [[2, -1], middle([-3, 4], [9, -2])],
    along([0, level((b) => b - (b / 0.8 + 4))], -0.8),

    ({ x }) => level((y) => (-2 * y + 3) / 5 - x),
    (9 - 15 + 12) / 2,
    (() => { const a = solveFor((n) => sqrt(13.5 - n) - sqrt(4.5 - n) - 3 + 1e-12, 0, 4.5); near(a / 1e3, 0.0045); return [4.5, 6]; })(),
  ]);
  checkPaper('1994-02', [
    factors(20900) && ints(3, 17).filter((n) => 20900 % n === 0 && 20900 / n >= 1200).map((n) => 209 / n).sort((a, b) => a - b),
    1.13 - (1.13 - 1.04) / (3 / 20),
    '8:00 PM',

    (8 * 6 * 10) / 4,
    to(1992 * (1992 / 1993) ** 1990, 2),
    4 ** (2 * logb(8, 7)),

    [[0, 0], [2, 5]],
    off([0, 13], [0, -37], [1, -35]) / 2,
    [[-22, 1], [8, -13], [10, 7]].map((p) => fourth([[-6, 4], [9, -3], [-7, -6]]).find((q) => nearly(distance(p, q), 0))),

    ({ x }) => x * (180 - x - x),
    zeros((a) => a * (4 * 7 + a) + 3 - (4 * (a * 7 + 3) + a), (1 + sqrt(37)) / 2, (1 - sqrt(37)) / 2),
    ({ x }) => solveFor((y) => log10(y) + x, 1e-30, 1),

    sin(asin(3 / 5) - acos(7 / 25)),
    (400 * sin(30) * sin(45)) / sin(15),
    48 + 180 + angle(120, 109, 45),
  ]);
});

test('the 1995 to 1999 Meet 4 answers match the problems', () => {
  checkPaper('1995-02', [
    15 * 35,
    ({ b }) => zeros((a) => a * a / (2 * a + b) + b, -b)[0],
    zeros((x) => (-2 * x * x + 8 - 3 * x * x + 12) / (2 * x - 4 + 3 * x - 6) - 1, -3),

    (logb(64, 8) - logb(7, 49)) / (logb(3, 1 / 3) + logb(2, 2 ** -4)),
    to(10 ** (8 / 12) - 1, 1),
    [({ y }) => log10(y), ({ y }) => log10(3 * y)],

    join([[3, 3], [-12, -22]], [[0, 7], [1, 7]])[0],
    [21 / 5, 3 * 8 + (21 / 5) * -5],
    along([-1, 5], slope([2, -1], [-5, 2])),

    level((k) => 1 - k + 3 + 2),
    ({ h }) => ((-1 + h) ** 2 - 2 * (-1 + h) - 3) / h,
    defined((x) => 1 / ((x + 2) / 3 - 1)),

    to(10000 * sin(75), 0),
    (100 * sin(30) * sin(60)) / sin(30),
    to(((3000 * sin(72)) / sin(50)) * sin(16), 0),
  ]);
  checkPaper('1996-02', [
    36 - 3 * ((42 - 20) / 2),
    ({ a }) => level((y) => y * (a - 7) + 2 * a * (y / 2 + a) - 16),
    new Set(orders([1, 2, 3, 4, 5, 6]).map((o) => o.map((n) => n % 2).join(''))).size,

    solveFor((x) => logb(x, 1 / 8) + 3 / 4, 1.1, 99),
    to(logb(6, 600), 3),
    solveFor((x) => logb(2, x) + logb(4, x) - logb(8, x) - 7, 1, 999),

    (() => { const a = level((x) => (2 / 3) * x - 6 - x); return [[a, 0], [a, 1]]; })(),
    (() => { const [x, y] = join([[-9, -4], [-1, 8]], [[-4, -3], [-6, 7]]); return (10 + 3 * y) / x; })(),
    join(bisector([-4, -2], [2, 2]), plot((x) => -8 * x - 34, 0, 1)),

    roots((x) => (x - 1) ** 2 - 4 * (x - 1)),
    (() => { const [a, b, c] = solve([[1, 1, 1], [1, -1, 1], [0, 0, 1]], [4, 14, 6]); return [a, b, c]; })(),
    ({ x }) => solveFor((y) => y * y - 2 * y - 1 - x, 1, 100),

    cos(atan(1 / 8)),
    6 * ((7 * PI) / 3) * 30,
    Math.round((6300 / tan(11, 10) - 6300 / tan(15, 40)) / 10) * 10,
  ]);
  checkPaper('1997-02', [
    to((100 * (15 + 3)) / (15 + 20 + 3 + 5), 1),
    Number(47n ** 34n % 10n),
    ({ n }) => { const [plus, minus] = [(10 / 7) * n, 6 * (n - 1)]; return (plus - minus) / 2; },

    ({ k }) => log(8) / (k * log(8)),
    0.2738 * (3 / 2) + 0.2738,
    solveFor((x) => logb(27, x) + logb(3, 1 / x) - 4 / 3, 0.01, 5),

    fourth([[0, 3], [0, -27], [9, 0]])[0],
    along([-1, 4], across([2, 3], [-1, 4])),
    [8, -4].map((m) => { near(-16, m * (2 - m / 2)); return along([2, -16], m); }),

    ({ x }) => 3 * (x + 1) ** 2 - 2 * (x + 1) + 5,
    zeros((h) => abs(4 * h - 6 + 26) + abs(h * h - 3 * h - 40), -5),
    [[[0, 0], [0, 1]], [[3.5, 0], [3.5, 1]], [[0, 0.5], [1, 0.5]]],

    (-13 / 6 + 2 / 5) * 180,
    to(10 * 5 * sin(40), 2),
    to((2400 / 60) * PI * (8 / 12), 1),
  ]);
  checkPaper('1998-02', [
    Number((unbase('43', 5) + unbase('17', 8)).toString(2)),
    ({ b }) => zeros((a) => (2 * a * a - b * b - (a * a - a * b + b * b)) / (a - b), -2 * b)[0],
    ({ a, g, t }) => { const s = sqrt(1 / (0.5 * g * t * t) ** 2 - a * a); return s; },
  ]);
  checkPaper('1999-02', [
    ({ a, b, c, d, y }) => level((x) => a * x + b * y - c * x - d),
    [({ a }) => -2 * a, ({ y }) => 3 * y],
    Math.min(...groups(factorList(391), 3).filter((g) => lcm(...g) === 391 && g.reduce(gcd) === 1).map(sum)),

    logb(9, 3) + logb(2, 8) + logb(16, 8),
    logb(logb(4, 8), 0.75 * sqrt(6)),
    zeros((n) => 2 * n + 2 * n * n - 2 * n * n + sqrt(n * n) - n / (n * n), sqrt(3) / 3, -1),

    bisector([3, 7], [-1, 5]),
    [middle([3, 7], [6, -2]), middle([-1, 5], [6, -2])],
    join(bisector([3, 7], [-1, 5]), bisector([-1, 5], [6, -2])),

    (3 * (3 * 3 + 5) - 2) / ((3 * 3 - 2) ** 2 + 5),
    Math.floor(3 * Math.floor(Math.floor(Math.floor(-2 / 5) / 3) / 2)),
    (() => { const f = (n) => (n % 2 ? n + 3 : n / 2); return digits(firstInt((k) => k % 2 === 1 && f(f(f(k))) === 27)); })(),

    acos(1682 / 1999),
    to(0.25 / (1 / tan(38) - 1 / tan(43)), 1),
    to(atan(((55 * 5280) / 3600) ** 2 / 32000), 1),
  ]);
  // a hole, and not an asymptote, where x + 6 cancels
  near((-6 + 2) * (-6 - 6), 48);
});

test('the 2000 to 2004 Meet 4 answers match the problems', () => {
  checkPaper('2000-02', [
    logb(8, cbrt(16)),
    (log10(9 * 5) - log10(5)) / 2 + log10(1 / 3),
    solveFor((x) => 2 * logb(7, x + 3) - logb(7, x * x - 9) - logb(7, x - 1), 3.1, 50),

    along([17, 19], slope([-2, 3], [15, -1])),
    centroid([[2, 3], [5, 10], [0, 1]]),
    plot((x) => (7 - 5 * x) / 2, 1, 3).map(([x, y]) => [y, x]).map(([x, y]) => [-x, y]).map(([x, y]) => [y, -x]),

    level((h) => 2 * (6 - 4 * h) - 1 - 6),
    (() => { const f = (x) => (x === 1 ? 8 : x - 1); const g = (x) => (x === 8 ? 1 : x + 1); return g(f(f(g(f(g(3)))))); })(),
    defined((x) => 1 / (Math.round(1e9 * (4 / (x * x - x - 6) + 1)) / 1e9) + 1 / (x * x - x - 6)),

    side(6, 6, 120),
    to(angle(8, 6 * sqrt(3), 10), 1),
    to(((210 * sin(65, 30)) / sin(41, 40)) * tan(13, 40) + 5, 1),
  ]);
  checkPaper('2001-02', [
    ({ a, h, c }) => level((b) => (h * (b + c)) / 2 - a),
    ({ b, c }) => level((m) => c * c - m * b - m * c - b * b),
    627.2 / 0.7 / 1.4 / 0.8,

    logb(2, 8) - logb(8, 2) - logb(3, 9) + logb(9, 3),
    ({ a }) => log10(49) * (logb(7, 10) / a),
    zeros((x) => log10(x) ** 2 - 2 - log10(x), 100, 1 / 10),

    slope([-1, 6], middle([-1, 0], [5, 10])),
    join([[5, 0], [0, 6]], [[-9, 0], [0, -8]])[1],
    [5 + (12 * 65) / 13, 2 + (5 * 65) / 13],

    (2 / 27 - 1 / 9 + 1 / 3) / (1 - 3 / 27),
    solveFor((x) => 1 / (2 * x) - (((4 + 4) / 2) + 4) / 2, 0.01, 9),
    quadratic([[1, -7], [2, -13], [5, -91]])(-1),

    to(60 * (tan(68) - tan(34)), 0),
    acos(2400 / 2650),
    to(hypot(6400 / tan(8), 6400 / tan(16)), 0),
  ]);
  checkPaper('2002-02', [
    ({ i, r }) => level((p) => (0.05 * p + p) / r - i),
    ({ a, b, c, e, f }) => c / level((t) => 2 * (a / b + t) - e / f),
    solveFor((x) => hypot(x, 3 * x + 1) - (4 * x - 1), 1, 50),

    logb(5, 5 * sqrt(5)) + logb(5, 10 * sqrt(5)) - logb(5, 2),
    2.1 ** 3 / 0.7 ** 2 / sqrt(1.44),
    zeros((x) => 9 - logb(5, (x * x + 8 * x + 20) ** 3), 7, -15),

    level((k) => 5 * -k - 2 * 3),
    fourth([[-5, 6], [5, -5], [3, 2]])[0],
    join(along([12, 1], across([4, 3], [-2, -3])), along([-2, -3], across([4, 3], [12, 1]))),

    (x) => atMost(2, x),
    level((k) => 3 * (2 * 7 + k) - 5 - (2 * (3 * 7 - 5) + k)),
    ({ x }) => { const u = (3 * x + 8 + 5) / 2; return 4 * u * u - 24 * u + 38; },

    to(7.5 * tan(40), 2),
    to(side(90, 60.5, 45), 1),
    (8 / (1 / 4)) * 10,
  ]);
  checkPaper('2003-02', [
    ({ b }) => level((a) => (a + b) / 2 + 7 * a - b / 4),
    sum(ints(1, 4).flatMap((a) => ints(1, 4).filter((b) => 7 * a + b === 5 * b + a).map((b) => [a, b]))[0]),
    [({ b }) => zeros((a) => 4 * a * a - b * b + 24 * a + 36, -3 + b / 2)[0], ({ b }) => zeros((a) => 4 * a * a - b * b + 24 * a + 36, -3 - b / 2)[0]],

    3 * logb(4, 2) - 3 * logb(2, 4),
    zeros((x) => log10(x) ** 2 - log10(x * x), 1, 100),
    ({ b }) => 2 ** (1 / logb(b, 4)),

    -4 - 3,
    join(bisector([-3, -5], [13, -1]), [[13, -1], [-9, 19]]),
    Math.max(...ints(1, 200).flatMap((x) => ints(1, 40).filter((y) => 15 * x + 55 * y === 2000).map((y) => x + y))),

    10 * 2 * (60 * 1 - 40 * -1) + 3,
    level((a) => a * a + 2 - 1 - ((a - 1) ** 2 + 2)),
    ({ b, c, d }) => { const a = -d; const f = (x) => (a * x + b) / (c * x + d); near(f(f(0.37)), 0.37); return a; },

    (() => { const x = solveFor((n) => (n * 2 * n) / 2 - 9, 0, 9); return hypot(x, 2 * x); })(),
    (0.78 / 0.3) * (180 / PI),
    to(solveFor((x) => side(x, 6, 100) - side(6, 8, 60), 0, 20), 2),
  ]);
  checkPaper('2004-02', [
    level((a) => 2 * (a + 2) - 5 * (3 + a)),
    2 * 12 * 2.5 * 4 * 17,
    lcm(6, 7, 8, 9),

    ({ r }) => r * 0.9 ** 2,
    10 * firstInt((n) => logb(13, 10 * n) < 3 && logb(3, 10 * n) > 7),
    ({ a, b }) => { const three = a * b; return ((8 * a - 5 * three) * (three - a)) / (a - three); },

    along([0, 10], 5 / 2),
    [[5, 2], middle([1, 4], [-2, 9])],
    (() => { const c = 70 / (1 / 3 + 1 / 4); return off([c / 3, 0], [1 / 3, 0], [0, 1 / 4]); })(),

    6,
    ({ x }) => level((y) => y + 5 - x * (y - 10)),
    (x) => atMost(9, x * x) && atMost(x * x - 9, 25),

    to((2.5 * 180) / PI, 3),
    to(6 + 6 * tan(40) + 6 / cos(40), 3),
    (() => { const half = 8 * sin(40); return to(half * (8 * cos(40) + half * tan(30)), 1); })(),
  ]);
});

test('the 2005 to 2009 Meet 4 answers match the problems', () => {
  checkPaper('2005-02', [
    ({ a, p, r }) => level((t) => p * (1 + r * t) - a),
    Number((unbase('27', 8) * unbase('56', 8) - unbase('34', 8)).toString(8)),
    ({ a, p, t }) => { const m = level((n) => a * p + a * n * t - n); return p * m * t - a * p; },

    8 * logb(16, 2) - 6 * logb(16, 4) + 4 * logb(16, 8),
    solveFor((x) => logb(3, 9 * x + 6) - logb(3, 12 * x - 4) - 1, 0.34, 50),
    zeros((x) => 6 * logb(2, x) ** 2 - logb(2, x ** 7) - 3, 2 ** (-1 / 3), 2 ** 1.5),

    -3 - 14 * 1.5,
    join([[6, 0], [0, 4]], along([0, 0], 1.5))[0],
    ({ m }) => tan(atan(m) + 45),

    [1, 5, 9].reduce((f, n, i) => (i ? (n - 2) * f : f), 2),
    ({ h }) => 8 + ((2 - 8) / 12) * h,
    sum(ints(-50, 50).filter((x) => x !== -1 && Number.isInteger(2 / (x + 1)))),

    ({ a, c }) => { const t = Math.asin(a / c); return Number.isNaN(t) ? NaN : 1 / Math.tan(t) / Math.cos(t); },
    Math.max(...ints(1, 44).filter((d) => tan(d) - sin(d) < 1 / 50)),
    to(atan(6000 / ((6000 / tan(3)) * sin(28))), 1),
  ]);
  checkPaper('2006-02', [
    ({ A, B, h }) => level((b) => (h * (B + b)) / 2 - A),
    ({ b, x, y }) => level((a) => (3 * a - 2 * b) * (x + 2 * y) - 3 * a * x + 2 * b * y - a),
    (() => { const counts = ints(100, 999).filter((n) => digits(n) === 26).map((n) => [...String(n * 1001)].filter((d) => d === '9').length); near(Math.min(...counts), Math.max(...counts)); return counts[0]; })(),

    logb(5, 625) + logb(3, 1 / 81),
    solveFor((x) => logb(7, x + 1) + logb(7, x - 5) - 1, 5.01, 50),
    ({ k }) => logb(3, (3 ** k) ** 2),

    across([-7 / 3, 0], [0, 7 / 5]),
    fourth([[-5, 15], [12, 7], [-9, -4]]).find((p) => p[0] > 0 && p[1] > 0),
    [[-6, 2], middle([3, 7], [8, -4])],

    (x) => atMost(9, x),
    solveFor((x) => (x - 3) / (x + 2) + 2, -1.9, 5),
    (() => {
      const M = { 3: 5, 5: 4, 7: -3, 8: 2 };
      const N = { 7: 3, 6: 7, 9: 5, 8: 4 };
      const P = { 5: 9, 8: 3, 4: -3, 6: 5 };
      return P[M[P[6]]] + P[M[N[7]]] - M[N[N[6]]] + M[N[P[5]]];
    })(),

    to(86 * tan(27), 1),
    to(55 + (55 / tan(37)) * tan(63), 1),
    to(side(sqrt(56 ** 2 - 38 ** 2), sqrt(82 ** 2 - 38 ** 2), 110), 2),
  ]);
  checkPaper('2007-02', [
    level((a) => 2 * (a + 3) - a - 7),
    solveFor((x) => ((x - 1 / x) ** 2 - (1 / x + x) ** 2) / x + 2, 0.1, 50),
    solveFor((s) => 270 / (s - 9) - 270 / s - 1, 10, 200),

    logb(5 ** 1.5, sqrt(5)),
    to(0.4771 - (1 - 0.699), 4),
    solveFor((x) => logb(x, x + 1) + logb(x * x, 4) - 2, 1.5, 50),

    along([4, -1], -2 / 3),
    [[4, 4], [0, -6], [-10, 0]].map((p) => fourth([[-3, 2], [-5, -3], [2, -1]]).find((q) => nearly(distance(p, q), 0))),
    (() => { // the far corner, so that the kite's area is 15
      const d = solveFor((n) => shoelace([[4, 0], [4, 3], [1, 3], [4 - n, 3 - n]]) - 15, 2, 50);
      near(Number(distance([4, 3], [4 - d, 3 - d]) > distance([4, 0], [1, 3])), 1);
      return [[4, 3], [4 - d, 3 - d]];
    })(),

    (x) => atMost(-4, x),
    ({ a }) => [1, 2, 3].reduce((x) => 1 / (1 - x), a + 0.5) - 0.5,
    ints(1, 4).reduce((f) => f * (f - 2) + 2, 3),

    to(110 * sin(72), 1),
    to(side(80, 110, 98), 1),
    [to(180 - atan(40 / 520), 1), to(hypot(520, 40), 1)],
  ]);
  checkPaper('2008-01', [
    (23 / 414) * 14,
    solveFor((r) => 2 * r * 7 + 2 * r * r - 396, 0, 50),
    [1, -1].map((sign) => ({ a, m }) => zeros((f) => m * m * f - a * m - f * f * m, (m + sign * sqrt(m * m - 4 * a)) / 2)[0]),

    logb(2, logb(7, 7 ** 4) ** 3),
    ({ w, x, y, z }) => level((b) => w + 10 ** x * b - y + z),
    solveFor((B) => logb(B, 5 / 8) - ((8 / 5) * logb(16, B ** 2.5) - 3) / logb(2, B), 1.5, 50),

    [-3, 2],
    along([4, 0], -4 / 3),
    (() => { // points as far from one line as from the other
      const corner = join(plot((x) => (15 - 3 * x) / 4, 0, 1), plot((x) => (5 * x - 16) / 12, 0, 1));
      const [u, v] = [[4 / 5, -3 / 5], [12 / 13, 5 / 13]];
      return [[u[0] + v[0], u[1] + v[1]], [u[0] - v[0], u[1] - v[1]]].map(([a, b]) => [corner, [corner[0] + a, corner[1] + b]]);
    })(),

    (x) => atMost(x * x, 9),
    level((a) => 2 * (a - 8) + a + 7),
    (x) => atMost(Math.min(...ints(-500, 500).map((n) => poly(1, 2, -11, -12, 36)(n / 100))), x),

    7 * sin(50),
    [2 * cos(144), 2 * sin(144)],
    (() => { const b = side(7.362, 4.781, 63 + 38 / 60); return angle(7.362, b, 4.781); })(),
  ]);
  checkPaper('2009-02', [
    ({ m, r }) => level((t) => m * m + m * t - r * r + r * t),
    ({ b, p, t }) => b - 3 * p * level((m) => m * b + 2 * p - t),
    sum(ints(201, 399).filter((n) => n % 8 === 7 && n % 6 === 5)),

    logb(8, cbrt(16)) - logb(16, sqrt(8)),
    to(1 / 1.43, 2),
    zeros((x) => 2 * logb(4, 3 * x + 5) - logb(4, 13 * x + 11) - 1.5, 9, -7 / 9),

    across([2, 4], [5, 10]),
    ({ m }) => slope([0, 0], [m, 1]),
    ({ m }) => 0 - m * 9,

    (41 - 7) / (-5 + 22),
    -2 * level((x) => 1 - x - 7) - 1,
    ints(-50, 50).filter(defined((x) => sqrt(4 - sqrt(2 - x)))).length,

    [sin, cos, tan, (d) => 1 / tan(d), (d) => 1 / cos(d), (d) => 1 / sin(d)]
      .filter((f) => ints(0, 1799).some((n) => (f(n / 10) - 0.8) * (f((n + 1) / 10) - 0.8) <= 0 && abs(f(n / 10)) < 9)).length,
    sin(solveFor((d) => tan(d) - 2 / tan(d), 1, 89)),
    to(5 + 260 / sqrt(1 / tan(5, 26) ** 2 - 1 / tan(6, 25) ** 2), 1),
  ]);
});

test('the 2010 to 2016 Meet 4 answers match the problems', () => {
  checkPaper('2010-02', [
    ({ a, b, p }) => solveFor((x) => a * x - (a * a * b * x + a * b * p) / (a * x + p), 0.01, 100),
    level((p) => p - (12 / 13) * p - 4),
    (() => { const y = 1.7; const x = 1 / (4 - y); return 1 / x + 4 * x + y - y * x - 1; })(),

    100 ** 0.1,
    solveFor((x) => logb(2, 2 * x + 3) - logb(2, 3 * x + 2) - 1, -0.66, 50),
    solveFor((x) => 2 * logb(5, 12 + x) - logb(5, 3) - logb(5, 15 - 4 * x), -11.9, 3.7),

    (() => { const [m, b] = through([3, 6], [-2, 3]); return 13 * m + b; })(),
    join(bisector([3, -1], [13, -5]), plot((x) => (3 * x - 8) / 4, 0, 1)),
    centroid([[1, 2], [7, 8], [11, -6]]),

    ({ x }) => 2 * (x + 3 - 1) - 3,
    defined((x) => (x - 2) / (x + 3) - (x + 3) / (x - 2)),
    ({ a }) => level((b) => (a - 1) ** 2 - 4 * b),

    to(acos(18 / 23), 0),
    angle(257, 428, 363),
    to(hypot(204 / tan(11, 38), 204 / tan(7, 24)), 0),
  ]);
  checkPaper('2011-02', [
    sum(factorList(108)),
    (() => { const found = ints(1, 9).flatMap((A) => ints(1, 9).filter((B) => nearly(-A * ((A / B) * -4), -B * -4)).map((B) => (A / B) * -4)); near(Math.min(...found), Math.max(...found)); return found[0]; })(),
    level((c) => 3 * (c + 5)),

    2 * 0.21 + 0.09,
    log(Math.E ** 6 / sqrt(Math.E ** 2 * Math.E)),
    solveFor((x) => log10(sqrt(2 * x - 1)) + log10(sqrt(x - 9)) - 1, 9.1, 50),

    along([-2, 5], -2 / 3),
    null, // two letters more than x and y: see below
    zeros((k) => abs(6 - 12 - k) / 5 - 6 / 5, 0, -12),

    (-5 - 3) / 2,
    7 + 7 + 10,
    solve([[1, 1, 0], [0, 1, 1], [1, 0, 1]], [2, -1, 0.5])[0],

    to(180 - asin(24 / 25), 2),
    2 * cos(30) ** 4,
    to(side(30, 25, 80) + side(30, 25, 100), 2),
  ]);
  for (const [x, y] of bisector([2 * 3, 0], [0, 2 * 5])) near(3 * x - 5 * y, 9 - 25);
  checkPaper('2012-01', [
    ({ x, b }) => level((a) => 2 * a + 4 * a * b - 2 - 2 * x),
    zeros((x) => 7 - 18 * (2 * x * x - 1), 5 / 6, -5 / 6),
    ({ a, e, p }) => logb(p, (1 / a - a) / e),

    logb(2, 8) / logb(8, 2),
    logb(7, 8) * logb(6, 7) * logb(5, 6) * logb(4, 5),
    zeros((x) => 8 * logb(4, x) ** 2 + 5 - 7 * logb(4, x * x), 2, 4 * sqrt(2)),

    slope(...[0, 1].map((x) => [x, (3 * x - 2) / 4])),
    sum([3, 8, 6]) * gcd(8, 3),
    (() => { const m = level((n) => 4 - n + 3 - (n + 3) - 2); return [m, 4 - m].map((n) => along([-1, 3], n)); })(),

    ({ x }) => (x + 2) ** 2 - 6 * (x + 2) + 2,
    ({ x }) => 6 * ((3 * x + 2 + 3) / 2) - 14,
    (() => { let n = 2; let f = 512 / 2; while (Number.isFinite(f)) { f = logb(4, f); n += 1; } return n; })(),

    cos(asin(7 / 20)),
    180 - angle(9, 13, 19),
    (() => { const [b, c] = [-1, 1].map((sign) => 20 * cos(30) + sign * sqrt(17 ** 2 - (20 * sin(30)) ** 2)); return to((20 * sin(30) * (c - b)) / 2, 2); })(),
  ]);
  checkPaper('2013-01', [
    ({ l, a, d }) => level((n) => a + (n - 1) * d - l),
    1.2 * 0.7 * 100,
    ({ a, b }) => level((m) => (a + 2) * (m + 1) + (b - 2) * (m - 1) - a + 2 * b - 8),

    solveFor((x) => logb(x, 128) - 7 / 3, 1.5, 50),
    4 ** ((2 / 3) * logb(4, 27) - (3 / 2) * logb(4, 25) + 4 * logb(4, sqrt(15)) - 6 * logb(4, sqrt(6))),
    zeros((x) => logb(5, 2 * x * x - 5) + logb(5, x - 1) - logb(5, 13 * x * x - 42 * x + 35), 2, 5 / 2, 3),

    slope([-4, -7], [0, 10]) - slope([-4, -7], [0, 9]),
    [() => 0, ({ a }) => through(...bisector([a, 2 * a], [5 * a, 4 * a]))[1]],
    (() => { const D = middle([-2, 1], [10, -1]); const [m, b] = through([6, 11], D); const [n, c] = through(...along([8, 8 * m + b], -1 / m)); return -c / n; })(),

    solveFor((x) => x * x - 3 * x + 7 - 11, 0, 50),
    level((x) => 100 - (2 * x + 7) + 65 - 52),
    solve([[1, 2], [2, 1]], [6, 3003])[0],

    to(13 * (1 + sin(67.38) + cos(67.38)), 0),
    to(solveFor((t) => atan((8 * t) / (40 - 10 * t)) - 50, 0, 3.99), 2),
    to(solveFor((h) => side(327, h, 93) - 400, 0, 999) * cos(3), 1),
  ]);
  checkPaper('2014-01', [
    ({ s, l, w }) => level((h) => 2 * l * w + 2 * l * h + 2 * w * h - s),
    ({ a, b, x }) => level((c) => a * x * x + b * x + c),
    firstInt((n) => 10 * n + 1 === 3 * (100000 + n), 10000),

    sum([3, 9, 27, 81, 243].map((b) => logb(b, 27))),
    8 ** logb(2, 5),
    solveFor((x) => 3 * logb(8, 9 * x + 5) - 2 * logb(4, x * x - 1) - 2, 1.1, 50),

    [0, through([-3, 6], [5, 10])[1]],
    (() => { const x = firstInt((n) => (5 * n + 6) % 12 === 0, 7); return [x, (5 * x + 6) / 12]; })(),
    off([0, through(...along([-3, 15], -4 / 3))[1]], [-9, 0], [0, 27 / 4]),

    [7, -2].filter((x) => x * x - 5 * x - 8 === 6),
    level((x) => x - 3 - 2 * (x + 2)),
    (x) => !nearly(4 * x - 3, 0) && !nearly(3 * (5 * x + 2) + 2 * (4 * x - 3), 0),

    to(asin(59 / 74), 1),
    to((8.62 * sin(37, 15)) / tan(41, 45), 2),
    Math.round((2400 / tan(7, 24) - 2400 / tan(16, 42)) / 10) * 10,
  ]);
  checkPaper('2015-02', [
    ({ b, c, p }) => level((a) => a - p - (a * b) / c),
    (342 * 130 * 234) % 7,
    ({ a, h }) => solveFor((r) => 2 * PI * r * r + 2 * PI * r * h - a, 0, 100),

    (6 * logb(5, 5)) / 2,
    solveFor((x) => logb(6, x - 2) + logb(6, x + 3) - 2, 2.1, 50),
    zeros((x) => (2 * x + 1) / (2 * x - 1) - (2 * x - 1) / (2 * x + 1) - 100, (1 + sqrt(2501)) / 100, (1 - sqrt(2501)) / 100),

    bisector([6, 9], [10, 3]),
    (() => { const [m, b] = through([-3, 8], [6, -4]); return hypot(b, b / m); })(),
    join([[4, -2], middle([0, 0], [2, 6])], bisector([2, 6], [4, -2])),

    ({ x }) => (5 * x + 3 - 7 + 2 * x) / (5 * (7 - 2 * x) + 3),
    zeros((x) => 5 * (x * x - 1) + 2 + (5 * x + 2) ** 2 - 1 - 10, 1 / 3, -1),
    solve([[3, 2], [2, 3]], [13, 7])[0],

    to(atan(2 / sqrt(5)), 0),
    to(asin(sin(60) / 2), 0),
    to(60 / (tan(23, 46) + tan(54, 27)), 4),
  ]);
  checkPaper('2016-01', [
    ({ r, s, t }) => r / (1 - s / t),
    firstInt((k) => (11 * k) % 19 === 10),
    to((1.9 * 6 - 1 + 24) / 1.2, 1),

    logb(27, 9 * 27 ** 0.25),
    solveFor((x) => logb(3, 5 * x * x - 8 * x - 4) - logb(3, x * x - 6 * x + 8) - 3, 4.01, 50),
    10 ** -((logb(2, 3) * logb(4, 5) * logb(6, 7)) / (logb(4, 3) * logb(6, 5) * logb(8, 7))),

    through(...along([8, -5], 3 / 5))[1],
    solveFor((a) => (4 - 9) * (a - 9) + (1 - 8) * (-2 - 8), -50, 50),
    (() => { const [x, y] = middle([10, -2], [6, -4]); const k = 10 / distance([10, -2], [6, -4]); return [x + k * (-4 + 2), y + k * 4]; })(),

    (32 - 26 + 37 - 7) / (22 - 20 + 16 - 6),
    defined((x) => 1 / (x + 1) / (x / (x - 1) / (1 - x * x + 3)) + 1 / (4 - x * x) + 1 / (x - 1)),
    (() => { const f = (n) => (n === 2 ? 1 : 2 * f(n - 1) - 3); return f(11) - f(12); })(),

    to(26 * tan(37) + 26 / cos(37), 1),
    to(72 * (tan(13, 26) + tan(11, 33)), 2),
    (() => { const d = side(263, 307, 85); return angle(263, d, 307) + angle(242, d, 207); })(),

    [1, 2],
    tan(90 - asin(sqrt(3) / 3)),
    level((F) => (5 / 9) * (F - 32) - F / 2),
    4 + (2 + 3 + 4),
    through([16, 40], [80, 100])[0] * 64 + through([16, 40], [80, 100])[1],
    ({ a, m, n }) => level((e) => a * e * log(m) + a * e * log(n) - log(m) - e * log(n)),
    distance([7, 5], join(bisector([7, 5], [1, -7]), bisector([1, -7], [9, -1]))),
    to(sum([30, 60].map((d) => 7 - 2 * tan(d))), 4),
    (() => { const n = 5; return 480 / factorial(n) + n; })(),
  ]);
});
