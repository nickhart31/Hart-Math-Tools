// The Meet 3 papers from before 2021, each answer worked out again from its problem.
// Their answer keys have mistakes, so these matter even more.
import { test } from 'node:test';
import {
  sin, cos, acos, ints, gcd, factors, sum, solve, product, choose, nearly, distance, perimeter, cAdd, cTimes,
  conjugate, cDivide, cAt, groups, diagonals, multiply, below, checkPaper, mean, lcm, shoelace, inOrder, near,
  roots, firstInt, orders, zeros, term, addUp, solveFor, factorial, chance, every, to, size, cPower, cZeros,
  cRoots, corners, middle, angleAt, crossings,
} from './math-meet-check.js';

const { sqrt, cbrt, PI, abs, hypot } = Math;
/** What 1 is multiplied by when it goes up or down by these percents in turn. */
const changes = (...list) => product(list.map((n) => 1 + n / 100));
const deck = ints(0, 51).map((n) => ({ suit: n % 4, rank: 1 + (n % 13) }));

test('the 1988 to 1993 Meet 3 answers match the problems', () => {
  checkPaper('1988-12', [
    6 / (1 / 3 + 1 / 2) + (1 - sqrt(2)) ** 2 - 25 ** -0.5 + 64 ** 0.25,
    [3 ** 22, 4 ** 14, 9 ** 10, 8 ** 10].sort((a, b) => a - b),
    (() => { const x = solveFor((n) => (25 * 2 ** (n + 1)) / 16 - (2 * 5 ** (n - 1)) / 5, 0, 10); return [x, (25 * 2 ** (x + 1)) / 16]; })(),

    (() => { const x = solveFor((n) => 3 * n + 6 + 7 * n - 10 + 9 * n - 6 - 180, 0, 100); const all = [3 * x + 6, 7 * x - 10, 9 * x - 6]; return Math.min(...all) / Math.max(...all); })(),
    180 - 25 - ((180 - 40) / 2 - 25), // with 25° for the two equal angles
    (() => { const x = solveFor((n) => (4 * n) / 5 + 12 - (2 * n - 12), 0, 50); return x + 5 + (4 * x) / 5 + 12 + 2 * x - 12; })(),

    [cDivide([6, 3], [2, 4])],
    zeros((k) => cPower([k, 1], 4)[1], 0, 1, -1),
    ({ x }) => (x - 1) * (x * x + 25) * ((x - 1) ** 2 + 1),
  ]);
  checkPaper('1989-02-lines', [
    firstInt((n) => nearly((180 * (n - 2)) / n, (7.5 * 360) / n), 3),
    2 * 180 * 3 - 4 * 180,
    (() => { const p = corners(8, 8); return shoelace([p[0], p[1], p[2], p[5]]); })(),
  ]);
  checkPaper('1989-12', [
    (5 / sqrt(3) + sqrt(3)) / (2 / sqrt(3) + 1),
    solveFor((x) => 4 ** x + 4 ** (x + 1) - 160, 0, 10),
    zeros((t) => t + 2 - sqrt(4 + t * sqrt(8 - t)), 0, -1),

    (() => { const x = solveFor((n) => n / (n + 6) - 5 / 8, 0, 50); return 2 * x + 6 + 13; })(),
    [8, 12, 15].map((n) => (n * (540 - 190)) / 35),
    angleAt([-1, 1], [0, 1], [0.7, 0.4]) + angleAt([0, 1], [0.7, 0.4], [0.2, 0]) + angleAt([0.7, 0.4], [0.2, 0], [-1, 0]),

    [cDivide([1, 0], [3, -4])],
    cRoots([9, -21, -1, 19, -10], [-1, 0], [2, 0], [2 / 3, 1 / 3], [2 / 3, -1 / 3]),
    (() => { const all = ints(0, 21).map((k) => cPower([0, 1], 1 + 3 * k)); return [cDivide(cTimes(...all), cAdd(...all))]; })(),
  ]);
  checkPaper('1990-01-lines', [
    (2 * sin(30)) / (PI / 3),
    firstInt((n) => nearly((180 * (n - 2)) / n, (3 * 360) / n), 3),
    (() => { const angle = (n) => 180 - 360 / n; return ints(3, 60).flatMap((m) => ints(3, 60).filter((n) => ints(2, 9).some((k) => nearly(angle(n), k * angle(m)))).map((n) => [m, n])); })(),
  ]);
  checkPaper('1991-12', [
    chance(inOrder([...'factoring'], 6), (w) => w[0] === 'f' && w[5] === 'a'),
    firstInt((n) => factorial(12) / factorial(12 - n) === 120 * choose(12, n)),
    zeros((x) => addUp((k) => term(5, k, x, -2), 2, 5) - 128, 2),

    (5 - 1) / 125 ** (2 / 3) / ((1 + 3) / hypot(9, 12)),
    sqrt(2 * sqrt(63) + 2 / (8 + 3 * sqrt(7))),
    zeros((x) => sqrt(x + 7) + sqrt(3 * x - 2) - (4 * x + 9) / sqrt(3 * x - 2), 9),

    180 - (360 - 62 - 83) / 2,
    (() => { const k = 60 / 4 / hypot(3, 4); const p = [[4 * k, 0], [0, 3 * k], [-4 * k, 0], [0, -3 * k]]; return perimeter(p.map((q, i) => middle(q, p[(i + 1) % 4]))); })(),
    (() => { const e = solveFor((n) => 10 * n + 2 * n - 180, 0, 90); const acb = 2 * e + e; return acb + e; })(),

    size(cAt([1, 0, -2, -4], [-1, 1])),
    [cDivide(cAdd(cPower([0, 1], 18), cTimes([-3, 0], cPower([0, 1], 11))), cAdd([5, 0], cPower([0, 1], 53)))],
    zeros((k) => cPower([2, k], 3)[1], 2 * sqrt(3))[0],
  ]);
  checkPaper('1992-02-lines', [
    to(distance(...corners(6, 110 / 6).filter((_, i) => i === 0 || i === 2)), 1),
    8 * solveFor((s) => s + 2 * s * sin(45) - 4, 0, 4),
    firstInt((n) => nearly(360 / n - 360 / (n + 4), 3)),
  ]);
  checkPaper('1992-12', [
    (() => { const s = addUp((k) => term(6, k, 3 / 4, 1 / 4), 0, 2); return sum(inOrder(ints(0, 15), 3).find(([a, b, c]) => nearly((3 ** a * 7 ** b) / 2 ** c, s))); })(),
    (() => { const balls = [...'RRRRRBBBBrrrrbbbbb']; const red = groups(balls, 2).filter((g) => g.every((x) => 'Rr'.includes(x))); return chance(red, ([x, y]) => x === y); })(),
    every(ints(0, 4), 3).filter((g) => sum(g) === 4).length,

    sqrt(15 * 30 * 18),
    Math.log2(64 ** (1 / 5) * 32 ** (1 / 4) * 16 ** (1 / 3)),
    zeros((x) => 9 ** (x - 1) - 12 * 3 ** (x - 2) + 3, 1, 2),

    180 - 37 - (180 - (37 + 47) / 2 - (180 - 34) / 2),
    solve([[3, -5], [-7, -5]], [0, -70])[1], // D = (x, y), with A = (0, 0), C = (10, 0) and B = (3, -5)
    (() => { const be = (15 * 3) / 5; return (be * (26 + be)) / 15; })(),

    [conjugate(cDivide([1, 0], [4, 3]))],
    cZeros((z) => cAdd(cTimes(z, z), cTimes([0, -3], z), [-2, 0]), [0, 1], [0, 2]),
    [cAdd(cPower([-1 / 2, sqrt(3) / 2], 7), cPower([-1 / 2, -sqrt(3) / 2], 7))],
  ]);
  checkPaper('1993-02-lines', [
    choose(39, 2) / 39,
    (10 * 2 * (3 + 16 + 6 + 5 + 4)) / 2,
    (() => { const n = firstInt((k) => nearly(360 / k - 360 / (k + 3), 20)); return 180 - 360 / (n + 3); })(),
  ]);
  checkPaper('1993-12-lines', [
    term(5, 2, 3 / 5, 2 / 5),
    (300 * 0.8) / (600 * 0.9 + 300 * 0.8 + 100 * 0.75),
    chance(inOrder([0, 1, 2, 3, 5, 7], 3).filter(([a]) => a), ([a, b, c]) => c % 2 === 0 && 100 * a + 10 * b + c > 300),

    sqrt(8 - 7 / (6 - 5 / (4 - 3 / 2))),
    (54 ** 2 * 10 ** 4) / (15 ** 4 * 6 ** 5), // with n = 3
    zeros((w) => 9 ** w - 28 * 3 ** (w - 1) + 3, -1, 2),

    10 * (180 - 2 * 36),
    ({ x }) => { const p = corners(8, 1); return (x * distance(p[0], p[2])) / distance(p[0], p[4]); },
    (() => { const a = solveFor((n) => n + 2 * (n + n / 2) - 180, 0, 90); return a + a / 2 - a / 2; })(),

    [cDivide([6, -9], [-8, -2])],
    cZeros((z) => cAdd(cPower(z, 3), cTimes([3, -1], z, z), cTimes([2, -3], z), [6, 0]), [-3, 0], [0, 2]),
    cZeros((z) => cAdd(cPower(z, 6), [1, 0]), [0, 1], [0, -1], ...every([1, -1], 2).map(([a, b]) => [(a * sqrt(3)) / 2, b / 2])),
  ]);
});

test('the 1994 to 1998 Meet 3 answers match the problems', () => {
  checkPaper('1994-12', [
    chance(every([0, 1], 3).filter((g) => sum(g)), (g) => sum(g) > 1),
    chance(every([0, 1], 9), (g) => sum(g) >= 6),
    (() => { const [yellow, silver] = [1 - 2 / 3, 1 - 3 / 4]; const n = 42 / (yellow + silver); return [n - 42, n * yellow, n * silver]; })(),

    solveFor((x) => 64 * (2 * x) ** 3 - 8, 0, 5),
    zeros((x) => x - 8 * sqrt(x - 1) + 14, 10, 26),
    5 ** (Math.log(2025) / Math.log(5) / 2 - 1),

    (() => { const p = corners(5, 1); return angleAt(p[2], p[0], p[3]); })(),
    180 - 360 / firstInt((n) => diagonals(n) === 54, 4),
    (() => { const a = acos(2.5 / 10); return 5 - 5 * cos(a); })(),

    cTimes([2, -1], cAdd([6, 0], [-4, 1]))[0],
    [cPower([3, -3], 10)],
    cZeros((z) => cAdd(cTimes(z, z), [5, -12]), [2, 3], [-2, -3]),

    to(8.65 / (0.85 * 1.06), 2),
    Math.ceil((103 / 180) * 1.15 * 207),
    Math.round(100 * (1 - changes(-10, -10, 15, -25))),
  ]);
  checkPaper('1995-12', [
    (() => { const a = [43, 68, 73, 78, 80, 88, 92, 70, 75, 65, 52]; return mean(a.filter((n) => n > mean(a))) - mean(a.filter((n) => n < mean(a))); })(),
    1 - 0.15 * 0.3,
    chance(groups(ints(1, 12), 6), (g) => g[1] === 5),

    sqrt(5000) - 7 / sqrt(2) - sqrt(1 / 8),
    (x) => below(2, x * x - x),
    zeros((y) => ((y - 2) ** -0.5 - (y - 2) ** 0.5) / (3 - y) - 1 / 5, 27)[0],

    360 - 2 * (180 - 130) - 130 - 72,
    firstInt((n) => 180 * (n - 10 - 2) === 360),
    15 * sqrt((864 * sqrt(3)) / shoelace(corners(6, 1))),

    [cDivide([2, 3], cTimes([0, 1], [4, 1]))],
    cZeros((x) => cAdd([2, 0], cTimes([0, 3], x), [-4, -5], cTimes([3, -4], x), [0, 5]), [3 / 5, 1 / 5]),
    cRoots([7, -29, 65, -75], [1, 2], [1, -2], [15 / 7, 0]).slice(1),

    firstInt((n) => mean([75, 86, 82, n]) >= mean([75, 86, 82]) + 2),
    (30 * 120 * (2 / 3) * (5 / 3)) / 250,
    960 / changes(-25, -20, -20),
  ]);
  checkPaper('1996-12', [
    chance(groups([5, 10, 10, 25, 25], 3), (g) => sum(g) === 40),
    (() => { const w = [128, 130, 108, 116, 141, 133, 112, 129, 119, 102, 142, 125, 130, 128, 113, 106, 156, 141, 145, 125, 121, 124, 123, 109, 116]; return to(sqrt(sum(w.map((n) => (n - mean(w)) ** 2)) / 24), 2); })(),
    chance(ints(100, 400), (n) => (n % 3 === 0) !== (n % 5 === 0)),

    ({ b, c }) => Math.log2(2 ** b * 2 ** c * 4 ** b * (2 ** (3 * c)) ** 2),
    (() => { const [a, b, c] = every([2, 3, 5, 7], 3).find(([x, y, z]) => x ** 3 * 2 ** y * z ** 2 === 21600); return (a - b) ** 3 * (c - a) ** 3; })(),
    cbrt((54 * 5 ** 5) / (25 * 3 ** 9 * 2 ** 10)), // with n = 3

    groups(ints(1, 6), 2).length,
    ({ p }) => { const s = corners(5, 20); const d = distance(s[0], s[2]); const inner = 2 * 20 - d; const next = (inner * inner) / 20; return p * p * ((5 * next) / (inner / 2) ** 2); },
    180 - 2 * 60 + 180 - 2 * (180 - 45 - 60), // with 60° for angle A

    [cAdd([3, 5], cTimes([-1, 0], [7, -2], [8, 4]))],
    [cPower([-1, -sqrt(3)], 7)],
    cZeros((z) => cAdd(cTimes(z, z), [-5, -12]), [3, 2], [-3, -2]),

    0.09 + 0.06 / 9 + 0.8 + 53 / 990,
    solveFor((x) => (0.75 * x - 500) * 0.75 * 0.8 - 960, 0, 9999),
    firstInt((n) => n % 7 === 2 && n % 8 === 3 && n % 9 === 4),
  ]);
  checkPaper('1997-12', [
    (4 * 4) / choose(52, 2),
    sqrt(28 / (1 + 2 + 4)),
    (3 * choose(9, 3) * choose(6, 3)) / (choose(12, 3) * choose(9, 3) * choose(6, 3)),

    diagonals(8),
    solveFor((a) => a + 2 * a + 2 * a - 180, 0, 90),
    (() => { const p = corners(6, 6); return (6 * distance(p[0], p[2])) / 3; })(),
  ]);
  checkPaper('1998-12', [
    Math.log(16) / Math.log(8),
    (() => { const b = firstInt((n) => { const a = (6 ** (2 / 3) * 8) ** n; return abs(a - Math.round(a)) < 1e-6; }); return b + Math.round((6 ** (2 / 3) * 8) ** b); })(),
    zeros((x) => sqrt(3 * x - 2) + 5 - 3 * sqrt(x + 3), 1, 6),

    [cDivide(cAdd(cTimes([4, 6], [0, 1]), [0, -2]), [3, 0])],
    [cAdd(cDivide([1, 0], [2, 3]), cDivide([1, 0], [3, -2]))],
    [cDivide([6 * cos(75), 6 * sin(75)], [3 * cos(15), 3 * sin(15)])],

    100 * (1 / 0.8 - 1),
    to(100 * (changes(4, 3.17, 1.75, 1.2) / changes(1.5, 1.2, 1.1) - 1), 3),
    groups(ints(1, 168), 2).filter(([x, y]) => x * y === 3456 && gcd(x, y) + lcm(x, y) === 168),
  ]);
});

test('the 1999 to 2003 Meet 3 answers match the problems', () => {
  checkPaper('1999-12', [
    0.4 * 0.3 * (1 - 0.2),
    (3 * choose(5, 3) * choose(6, 2)) / choose(18, 6),
    chance(every(ints(1, 6), 3), (g) => { const [a, b, c] = g.sort(); return b > a && b - a === c - b; }),

    Math.log(7 * sqrt(7)) / Math.log(343),
    (5 ** 3.5 + 5 ** 3 + 5 ** 2.5 + 25) / (1 + sqrt(5)),
    (() => { const v = { A: sqrt(cbrt(30)), B: sqrt(6 * cbrt(5)), C: sqrt(5 * cbrt(6)), D: cbrt(5 * sqrt(6)), E: cbrt(6 * sqrt(5)) }; return Object.keys(v).sort((a, b) => v[a] - v[b]).join(''); })(),

    angleAt([0, 0], [sqrt(3) / 2, 1 / 2], [sqrt(3) / 2, 0]), // A = (0, 1), B = (0, 0), C = (√3, 0)
    (() => { const a = solveFor((n) => 9 * (180 - 2 * n) - 10 * (180 - 3 * n), 0, 59); return 180 - 3 * a; })(),
    Math.min(...groups([...corners(6, 4), ...crossings(corners(6, 4))], 2).map(([p, q]) => distance(p, q))),

    cZeros((x) => cAdd(cTimes(x, x), cTimes([-2, -2], x), [0, 2]), [1, 1]),
    cTimes([0, 2], [0, -2])[0],
    size([2, sqrt(5)]) / size([2, -sqrt(5)]),

    (() => { const n = firstInt((k) => 115 * k + 125 === 117 * (k + 1)); return (115 * n + 104 + 117) / (n + 2); })(),
    solveFor((m) => 1.2 * 1.2 * m - 1.2 * m - 6, 0, 99),
    (() => { const a = solveFor((n) => 0.05 * (8000 - n) - 0.06 * n - 48, 0, 8000); return 0.06 * (8000 - a) + 0.05 * a - (0.06 * a + 0.05 * (8000 - a)); })(),
  ]);
  checkPaper('2000-12', [
    chance(groups([25, 25, 25, 10, 10, 5], 2), (g) => sum(g) > 30),
    chance(inOrder(ints(1, 7), 3), ([a]) => a < 4),
    mean([2 / 5, 1 / 3, 2 / 6, 1 / 9]),

    2000 + 2 * 2001 - 3 * 1999,
    zeros((x) => (1 / 27) ** (x * x - x) * 9 ** 9 - 1, 3, -2),
    ints(1, 60).reduce((x) => sqrt(1 + x), 1),

    (18 * 540) / sum([7, 8, 9, 10, 11]),
    firstInt((n) => diagonals(n) === 10 * n, 4),
    (() => { const p = corners(6, 1); return 72 * (distance(p[0], p[2]) / 3) ** 2; })(),

    [cDivide(cTimes([2, 3], [2, -3]), [5, 12])],
    solve([[15, -7], [9, 4]], [39, 48]),
    [sqrt(5), -sqrt(5)].map((r) => { const point = [[1, r], [-1, r]]; near(size(cAdd(cTimes(...point), [6, 0])), 0); return point; }),

    100 * (1 - changes(-20, -10, -15)),
    (1640 * 91) / 52,
    solveFor((x) => 0.72 * 60 + x - 0.8 * (60 + x), 0, 99),
  ]);
  checkPaper('2001-12', [
    chance(every(ints(1, 6), 2), (g) => sum(g) === 10),
    chance(groups([...'BBBBRRRRRRRRYYYYYYYYY'], 2), ([a, b]) => a === b),
    500000 * 0.5 ** 4,

    `${5 ** 5 * 2 ** 10}`.length,
    'no solution',
    ints(-50, 50).filter((x) => (x * x - 5 * x + 5) ** (x * x - 9 * x + 20) === 1),

    90 - (180 - 40) / 2,
    hypot(3 + 5, 6),
    (() => { const H = [40 * cos(120), 40 * sin(120)]; return distance(H, [10, (1600 - 10 * H[0]) / H[1]]); })(), // M = (0, 0) and A = (10, 0)

    sum(cTimes([2, 1], [3, 1], [2, 1], [3, 1])),
    -cDivide(cAdd(cTimes([4, 0], [1, 1.5], [1, 1.5]), [13, 0]), [1, 1.5])[0],
    cRoots([1, -2, 7, -10, 10], [1, 1], [1, -1], [0, sqrt(5)], [0, -sqrt(5)]).slice(1),

    100 / 0.8,
    to((100 * 0.65) / 1.75, 2),
    firstInt((n) => n % 100 === 50 && n % 110 === 0 && n / 110 === (n - 50) / 100 - 5),
  ]);
  checkPaper('2002-12', [
    13 / 52 - 12 / 52,
    chance(every([0, 1], 6), (g) => sum(g) !== 3),
    (6 * 6 ** 3) / factorial(9),

    cbrt(81) * 81 ** (1 / 6),
    (() => { const n = firstInt((k) => nearly((11 / 12) * k % 1, 0) && nearly((10 / 12) * k % 1, 0)); return n + n * (2 / 3 + 1 / 4) + n * (1 / 3 + 2 / 4); })(),
    roots((x) => x - 36 - 5 * sqrt(x)).concat(zeros((x) => x - 36 - 5 * sqrt(x), 81)),

    180 - 360 / firstInt((n) => diagonals(n) === 20, 4),
    (() => { const b = solveFor((n) => 180 - 2 * n - 5 * (180 - 4 * n), 30, 45); return 180 - 4 * b + b; })(),
    (() => { const p = corners(6, 1); return (12 * sin(60)) / distance(p[0], p[2]); })(),

    [cDivide([3, -2], [2, -3])],
    [cPower([3, 3], 4)],
    cRoots([1, -10, 42, -82, 65], [2, 1], [2, -1], [3, 2], [3, -2]).slice(1),

    (100 * 2) / 3 / (1 / 6),
    (100 * parseInt('212', 8)) / parseInt('10220', 6),
    100 * (0.9 / 0.8 - 1),
  ]);
  checkPaper('2003-12', [
    7 / (10 + 7),
    1 - 0.75 ** 3,
    addUp((k) => term(4, k, 3 / 5, 2 / 5), 2, 4),

    sqrt(factorial(9) * factorial(8)) / factorial(7),
    11 - addUp((k) => (-1) ** k * 2 ** (4 - k), 0, 8),
    1 / (3 - sqrt(8)) - 1 / (2 * sqrt(2) - sqrt(7)) + 1 / (sqrt(7) - sqrt(6)) - 1 / (sqrt(6) - sqrt(5)) + 1 / (sqrt(5) - 2),

    180 / 2 - 18,
    2 * 4 * sin(60),
    180 * (firstInt((n) => diagonals(n) === 180 - 360 / 8, 4) - 2),

    cTimes([4, 12], [3, -9])[0],
    (() => { const [p, q] = cRoots([1, 3, 4], [-1.5, sqrt(7) / 2], [-1.5, -sqrt(7) / 2]); return [cAdd(p, cTimes([-1, 0], q))]; })(),
    1 + ints(0, 359).filter((d) => nearly(cos(2 * d), cos(-d)) && nearly(sin(2 * d), sin(-d))).length, // 0, and the ones with size 1

    solveFor((b) => 7 - ((2 * 7) / 100) * b, 0, 999), // with A = 7
    changes(-20, 50) * solveFor((m) => changes(-20, 50, -25, 25) * m - m - 5, 0, 99),
    to(4000 * 1.06 ** 5 * 1.05 ** 5 * 1.015 ** 4, 2),
  ]);
});

test('the 2004 to 2008 Meet 3 answers match the problems', () => {
  checkPaper('2004-12', [
    (5 + 6) / 15,
    chance(groups(deck, 3), ([a, b, c]) => a.suit === b.suit && b.suit === c.suit),
    chance(groups([...'RRRWWWWBBBBB'], 4), (g) => !g.includes('R') || !g.includes('W')),

    (4 * 6) / 6,
    (cbrt(9) * 4 ** (1 / 4)) / 27 ** (1 / 6),
    zeros((x) => sqrt(5 * x + 4) - sqrt(3 * x - 11) - sqrt(2 * x - 9), 9),

    180 + 180 + 60 + 90 - 360,
    6 * (6 + 3 * 4 + 3 * (360 / (180 - (360 - 120 - 90)))),
    3 * 6 + 3 * (6 + 2 * 6 * cos(360 - 120 - 90 - 120)),

    cTimes([3, 2], [3, -2])[0] - cTimes([2, -3], [2, 3])[0],
    [cDivide([4, 3], [2, -1])],
    every(ints(-90, 90), 2).filter((z) => nearly(size(cAdd(cTimes(z, cAdd(z, [1, 0])), [19, -77])), 0)),

    (100 * (8 / 0.04)) / (10 / 0.2),
    lcm(21, 25, 27),
    solveFor((x) => 0.72 * x + 0.96 * 21 - 0.81 * (x + 21), 0, 99),
  ]);
  checkPaper('2005-12', [
    chance(groups(ints(1, 8), 2), ([a, b]) => a === 1 && b === 2),
    chance(orders(ints(1, 5)), (g) => g.join('') % 4 === 0),
    firstInt((w) => ints(1, 200).some((b) => nearly(choose(w, 2) / choose(w + b, 2), 1 / 3) && nearly(choose(w, 3) / choose(w + b, 3), 1 / 6))),

    6 * sqrt(1 / 3) - 9 / sqrt(3),
    roots((x) => sqrt(2 * x - 1) - x + 2, 4),
    ints(-50, 50).filter((x) => (x * x - x - 1) ** (x + 2) === 1),

    Math.max(...[4, 6, 9].map((n) => (36 * (4 + 6 + 9)) / n)),
    180 - 360 / firstInt((n) => diagonals(n) === 90, 4),
    (5 * 12) / hypot(5, 12),

    [cDivide([-2, -3], [4, 3])],
    ({ x }) => (x - 2) * (x * x + 9),
    cZeros((z) => cAdd(cTimes([0, 1], cPower(z, 3)), cTimes([-2, 0], z, z), [-1, 0]), [0, -1], [0, (-1 + sqrt(5)) / 2], [0, (-1 - sqrt(5)) / 2]).slice(1),

    firstInt((n) => nearly((98 - n) / (100 - n), 0.92)),
    6 / ((1 - 1 / 2 - 1 / 5) / 2),
    firstInt((n) => 84 * n + 60 * (30 - n) === 80 * 30),
  ]);
  checkPaper('2006-12', [
    chance(groups([...'BBBWWWWGGGGG'], 2), ([a, b]) => a === b),
    term(2, 0, 3 / 4, 1 / 4) * term(2, 1, 2 / 3, 1 / 3) + term(2, 1, 3 / 4, 1 / 4) * term(2, 0, 2 / 3, 1 / 3),
    chance(groups([...'WWWWWWWWBBBBB'], 5), (g) => g.filter((x) => x === 'W').length > 2),

    zeros((x) => sqrt(x * x - 3 * x + 12) - 4, -1, 4),
    roots((x) => 3 * (5 * x * x - 4 * x - 4) - (2 * x ** 3 + 3 * x * x - 2 * x), 2),
    sqrt(17 - 12 * sqrt(2)) + sqrt(17 + 12 * sqrt(2)),

    firstInt((n) => diagonals(n) === 27, 4),
    perimeter([[0, 3], [3, 0], [0, -7], [-3, 0]]),
    6 * sqrt(6) * (1 + 2 * sin(60) + 1 / sin(30) + 2 * sin(60)),

    [cDivide([3, -1], [2, 3])],
    size(cTimes([2, -3], [1, -2])),
    [cPower([1, 1], 18)],

    60 / (1 - 0.4 - 0.35),
    `May ${11 + firstInt((n) => 0.9 ** n < 0.5)}`,
    (0.75 * 500) / (0.25 - 0.1875),
  ]);
  checkPaper('2007-12', [
    chance(groups([5, 5, 10, 10, 10, 25], 2), (g) => sum(g) >= 20),
    chance(every([0, 1], 5), (g) => sum(g) >= 2),
    ({ n }) => { near((choose(6, 2) + choose(3, 2)) / choose(9, 2), 1 / 2); return sqrt(n); }, // 6 and 3 differ by √9

    (144 / 225) ** -0.5,
    sqrt(5 - 2 * sqrt(6)),
    zeros((x) => sqrt(3 * x + sqrt(2 - 2 * x)) - sqrt(1 - x), -1 / 8),

    every(ints(0, 5), 2).filter(([a, b]) => ![0, 1, 5].includes((a - b + 6) % 6)).length,
    180 + 180,
    180 - 70,

    [cTimes([4, 2], [-1, -1])],
    (() => { const [x, y] = solve([[8, -11], [9, 12]], [-23, 96]); return y - x; })(),
    ({ x }) => ((x - 1) ** 2 + 1) * ((x + 1) ** 2 + 1),

    (() => { const y = solveFor((n) => 0.75 * n - 0.5 * (n + 10), 0, 99); return (100 * (y - 5)) / (0.75 * y + 10); })(),
    (100 * (1.4 - 0.8 - 0.2)) / 0.2,
    3.3 * 0.75 * (20 / 12 / 5280) * 640,
  ]);
  checkPaper('2008-12', [
    chance(groups([1, 5, 10, 25], 2), (g) => !g.includes(25)),
    chance(groups([...'BBBBBRRRLL'], 5), (g) => g.join('') === 'BBRRL'),
    chance(groups(ints(1, 26), 3), (g) => g.every((n) => n > 13) || g.every((n) => n < 14)),

    hypot(39, 52),
    64 ** (5 / 6) * 81 ** (1 / 4) * 125 ** (2 / 3),
    zeros((x) => 3 ** (2 * x + 2) - 3 ** (x + 3) - 3 ** x + 3, 1, -2),

    360 / solveFor((e) => 180 - e - 15 * e + 12, 0, 90),
    (() => { const p = corners(6, 18); return perimeter([middle(p[0], p[1]), middle(p[4], p[5]), middle(p[3], p[4])]); })(),
    distance([5, 5], [0, 5 + 5 * sqrt(2)]),

    [cAdd(cTimes([-9, 0], [-1, 1]), cTimes([7, 5], [3, 2]))],
    size(cDivide([4, 3], cTimes([2, 1], [1, 2]))),
    cRoots([6, -31, 42, 101, -78], [3, 2], [3, -2], [2 / 3, 0], [-3 / 2, 0]).slice(1),

    Math.floor(10000 * 1.1 ** 5),
    921.6 / changes(-20, 60, -20),
    Number((27n ** 72n + 36n ** 63n + 59n ** 95n + 38n ** 83n) % 10n),
  ]);
});

test('the 2009 to 2012 Meet 3 answers match the problems', () => {
  checkPaper('2009-12', [
    [0, 2, 3, 4, 5, 6].flatMap((a) => [1, 2, 3, 0, 5, 6].filter((b) => a + b === 7)).length / 36,
    factorial(6) / 6 ** 6,
    chance(every([0, 1], 6), (g) => sum(g) >= 3),

    cbrt(432 / 2),
    sqrt((2 ** -2 * 5 ** 3) / (3 * 5 * 12)),
    (1 + 2 ** 0.25) / (1 - 2 ** 0.25),

    solveFor((b) => b + 2 * b + 2 * b - 180, 0, 90),
    ({ n }) => 360 * n - 180 * (n - 2),
    distance([0, 0], [6 + 3, 4]) ** 2 + distance([6, 0], [3, 4]) ** 2, // with D = (3, 4)

    [cTimes([-1, 0], cAt([1, -6, 0], [0, 1]))],
    cZeros((z) => cAdd(cTimes([3, 1], z), [4, -3]), [-9 / 10, 13 / 10]),
    cZeros((z) => cAdd(cTimes(z, z), [0, -2]), [1, 1], [-1, -1]),

    (12 + 8) / 2,
    firstInt((n) => 1 - 0.75 ** n >= 2 / 3),
    every(ints(0, 9), 2).map(([a, b]) => 10000 * a + 6790 + b).filter((n) => n > 9999 && n % 72 === 0).map((n) => n / 7200),
  ]);
  checkPaper('2010-12', [
    chance(ints(1, 49), (n) => `${n}`.split('2').length === 2),
    chance(groups([...'GGGBBBBWW'], 3), (g) => new Set(g).size === 3),
    chance(every(ints(1, 26), 2), ([a, b]) => a < b),

    cbrt(3672),
    zeros((x) => sqrt(x + 12) / sqrt(x + 4) - sqrt(33 - x) / sqrt(x + 7), -3, 8),
    (() => { const x = solveFor((n) => 4 ** n - 4 ** (n - 1) - 24, 0, 9); return (2 * x) ** x; })(),

    ({ a }) => 180 - 90 - a,
    180 * (firstInt((n) => diagonals(n) === 135, 4) - 2),
    distance([0, 0], middle([8, 0], [4, sqrt(16 ** 2 - 4 ** 2)])),

    [cTimes([3, -2], [4, -1])],
    cRoots([1, 2, 6], [-1, sqrt(5)], [-1, -sqrt(5)]),
    (() => { const [z] = cZeros((w) => cAdd(cTimes(w, w), [16, 30]), [3, -5]); return sum(z) ** 2; })(),

    27 / (1 - 0.625),
    factors(3000),
    56.25 / changes(25, -25, 25, -25),
  ]);
  checkPaper('2011-12', [
    (1 - cbrt(125 / 512)) ** 2,
    addUp((k) => term(5, k, 2 / 5, 3 / 5), 3, 5),
    chance(every(ints(1, 4), 3), (g) => new Set(g).size < 3),

    5 + 10 - 3 - 6 + (-3 - 12 + 8 + 2),
    ((12 ** 3 * 15 ** 3 * 20 ** 6) / 125) ** (1 / 6),
    solveFor((x) => 4 ** (4 * x) - 4 ** (2 * x) - 2, 0, 2),

    crossings(corners(6, 1)).length,
    angleAt([1, 0], [cos(30), sin(30)], [-1, 0]),
    distance(corners(8, 4)[0], corners(8, 4)[4]),

    [cTimes([2, 3], [1, -3], [2, -3])],
    cZeros((x) => cAdd(cTimes(x, x), cTimes([0, 4], x), [-9, 0]), [sqrt(5), -2]),
    product(multiply([13, -6, 1], [-2, 1])),

    58 / 0.29,
    factors(120),
    solveFor((x) => 0.8 * ((x / 2 - 20) / 2 - 18) - 12, 0, 999),
  ]);
  checkPaper('2012-12', [
    1 / groups(ints(1, 5), 2).length,
    (choose(6, 3) * choose(5, 3) * choose(4, 2)) / choose(15, 8),
    (1 / 6 + (5 / 6) * (1 / 6)) ** 3,

    ({ x, y, z }) => cbrt((8 * x ** 15 * y ** 9) / z ** 12),
    sqrt((60 / 7) * (3 / 68) * (17 / 4) * (51 / 19) * (5 / 84)),
    zeros((x) => sqrt(6 * x + 5) - sqrt(9 * x - 2) - 1, 2 / 3),

    (540 / 5 + 2) / 5,
    (180 - (180 - 128) - 73) / 2 + (180 - 128) / 2,
    distance([0, 0], corners(12, 108 / 12)[0]),

    cPower(cTimes([2, 3], [2, -3]), 2)[0],
    [cDivide(cTimes([4, 2], [6, 3]), cTimes([8, -4], [2, -1]))],
    cZeros((x) => cAdd(cTimes(x, x), cTimes([0, -2], x), [15, 0]), [0, 5], [0, -3]),

    (100 * 75) / 60,
    90090 / changes(5, 4, 25, 10),
    sum([...new Set(orders([1, 4, 5, 6, 7, 8]).filter(([a, b, c, d, e, f]) => 100 * a + 10 * b + 9 - (100 * c + 10 * d + e) === 203 + 10 * f).map((g) => g[1]))]),
  ]);
});

test('the 2013 to 2016 Meet 3 answers match the problems', () => {
  checkPaper('2013-12', [
    (8 / 20) ** 2,
    chance(ints(1, 30), (n) => gcd(n, 30) > 1),
    chance(every(ints(1, 7), 4), (g) => new Set(g).size < 4),

    Math.log(9 ** 6 * 27 ** 5 * 81 ** 4) / Math.log(3),
    solveFor((x) => 4 * 8 ** (x - 1) - (1 / 16) ** (x / 2 - 1), 0, 5),
    ints(1, 60).reduce((x) => sqrt(6 + x), 1),

    360 - 100 - 120,
    (3 * sqrt(5) * hypot(3, 1)) / hypot(2, 1),
    distance(corners(8, 6)[0], corners(8, 6)[4]),

    [cAdd(cTimes([3, -4], [4, -3]), cTimes([-1, 0], [3, -4], [3, -4]))],
    [cDivide([-4, 3], [3, 1])],
    [cPower([1, -sqrt(3)], 8)],

    (100 * 3) / 2.5,
    100 * (1 - changes(20, -20)),
    solveFor((x) => 0.7 * 60 + x - 0.75 * (60 + x), 0, 99),
  ]);
  checkPaper('2014-12', [
    chance(every(ints(1, 6), 2), ([a, b]) => a * b === 12),
    4 / choose(12, 3),
    chance(orders([...'ABCDE']), (w) => abs(w.indexOf('A') - w.indexOf('E')) > 1),

    16 ** (6 / 4),
    (() => { const n = lcm(3, 4, 5); return n + (n * 2) / 3 + n / 4 + (n * 7) / 5; })(),
    zeros((x) => sqrt(5 * x + 4) - 2 - sqrt(3 * x - 2), 1, 9),

    solveFor((x) => 180 - x - 2 * (90 - x) - 40, 0, 90),
    diagonals(firstInt((n) => nearly(180 - 360 / n, 162 + 6 / 7), 3)),
    (() => { const [A, B, C, D] = [[-5, 0], [0, -10], [16, 0], [0, 12]]; return perimeter([[0, 0], middle(B, C), middle(A, B), middle(A, D), middle(C, D)]); })(),

    [cTimes([1, 3], [3, 2])],
    [cDivide([-1, 4], cPower([2, -1], 4))],
    cZeros((a) => cAdd(cPower(cTimes(cAdd(a, [0, -1]), cAdd(a, [0, 1])), 2), [-36, 0]), [sqrt(5), 0], [-sqrt(5), 0], [0, sqrt(7)], [0, -sqrt(7)]),

    to((24 * 1.07) / 1.055, 2),
    Number((parseInt('243', 5) + parseInt('314', 5) - parseInt('323', 5)).toString(5)),
    0.25 * 0.25 + (2 / 7) * 0.21875,
  ]);
  checkPaper('2015-12', [
    (1 / 2) * (1 / 7) * (1 / 2),
    chance(groups([...'PROBABILITY'], 3), (g) => new Set(g).size === 2),
    (24 - (11 + 14 - 5 - 2) + 1 + 3 + 2) / 24,

    sqrt(Math.log(256) / Math.log(sqrt(2))),
    ((23 / 6) * Math.log(729)) / ((13 / 10) * Math.log(27)),
    ((100 * 100) / 200) ** 100,

    180 - (1080 - sum([100, 110, 120, 130, 140, 150, 160])),
    Math.max(80 - 60, 180 - 80 - 60),
    (() => { const p = corners(6, 1); const turn = ints(2, 5).map((k) => angleAt(p[1], p[0], p[k])); turn.forEach((d, k) => near(d / 30, k + 1)); return turn.length; })(),

    [cPower([2, -sqrt(3)], 3)],
    [cDivide([3, 7], [7, -3])], // with a = 3 and b = 7
    cZeros((x) => cAdd(cTimes([2, 0], cPower(x, 3)), cTimes([-4, 3], x, x), cTimes([9, -6], x), [-18, 0]), [2, 0], [0, -3], [0, 3 / 2]),

    (0.78125 / 100) * 64,
    solveFor((x) => 1.7 * x + 2.5 * 130 - 2 * (x + 130), 0, 999),
    ({ a }) => 100 * (0.9 / (1 - a / 100) - 1),

    9 * sum(ints(1, 9)),
    cRoots([1, 1, 3], [-1 / 2, sqrt(11) / 2])[0][1],
    1 + firstInt((n) => 0.9 ** n < 0.5),
    cZeros((z) => cAdd(cPower(z, 4), [-4, 0]), [sqrt(2), 0], [-sqrt(2), 0], [0, sqrt(2)], [0, -sqrt(2)]),
    ints(3, 1000).filter((n) => 360 % n === 0).length,
    (() => { const [a, b] = cZeros((z) => cAdd(cPower(z, 3), [0, -8]), [0, -2], [sqrt(3), 1], [-sqrt(3), 1]); return a[1] ** 2 + b[1] ** 2; })(),
    choose(24, 9) / choose(26, 10),
    solveFor((x) => 14 * x + 4 - 3 / 4 + 2 * (21 * x - 1) - 1 / 2 - 3 * (7 * x + 10) + 2 / 3, 0, 5),
    chance(inOrder([1, 2, 4, 5, 7, 8, 0], 4).filter(([a]) => a), (g) => g[3] % 2 === 0),
  ]);
  checkPaper('2016-12', [
    chance(deck, ({ rank }) => rank > 10),
    chance(groups([...'BBGG'], 2).flatMap((a) => groups([...'BBGG'], 2).map((b) => [...a, ...b])), (g) => g.filter((x) => x === 'B').length === 2),
    (0.7 * 0.2) / (0.7 * 0.2 + 0.2 * 0.2 + 0.1 * 0.8),

    54 / 6 + 28 / 7,
    solveFor((x) => (81 / 625) ** (x - 2) - (125 / 27) ** (5 - 2 * x), 0, 9),
    solveFor((x) => 3 * x ** 8 + 5 * x ** 4 - 2, 0, 2),

    84 + 2 * solveFor((x) => 54 + x + 84 + 2 * x - 180, 0, 90),
    solveFor((a) => 90 - (180 - a) - 2 * (90 - a / 2), 90, 180),
    solveFor((s) => s + 2 * s * sin(45) - 8, 0, 8),

    (() => { const [T, B] = cTimes([8, 2], [4, -3]); return T - B; })(),
    size(cDivide(cAt([-6, 4, -2, 3, 1, 0], [0, 1]), [1, 2])),
    (() => { const [a, b] = ints(-9, 9).flatMap((m) => ints(-9, 9).map((n) => [m, n])).find(([m, n]) => nearly(size(cAt([1, m, n, 4], [0, 2])), 0)); return 8 + 4 * a + 2 * b + 4; })(),

    sum(ints(1, 12).map((n) => (10 * n * 10 * n) / 100)),
    solveFor((b) => 0.15 * (8000 - b) + 0.06 * b - 930, 0, 8000),
    Math.max(...ints(1, 200).filter((y) => ints(1, y).some((x) => x * y === x + y + 28))),
  ]);
});
