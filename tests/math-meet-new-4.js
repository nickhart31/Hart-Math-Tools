// The answers of the new Meet 4 problems, worked out again a different way. math-meet-new.test.js uses them.
// For a formula, solves(...) puts numbers in for the letters and sees if the answer makes the equation true.
import { ints, sum, near, divisors, gcdOf, only, frac, zero, solve, solves, inequality } from './math-meet-new-kit.js';

const say = (x) => (x < -1e-9 ? `-${frac(-x)}` : frac(Math.abs(x)));
const or = (list) => [...new Set(list.map(say))].join(' or ');
const num = (t) => String(t).split('/').map(Number).reduce((a, b) => a / b);
const place = (p) => `(${p.map(say).join(', ')})`;
const pick = (...lists) => lists.reduce((all, list) => all.flatMap((head) => list.map((x) => [...head, x])), [[]]);
/** c√n/d from its square. */
const rootOf = (squared) => {
  const [n, d] = frac(squared).split('/').map(Number);
  const inside = n * (d ?? 1);
  const out = Math.max(...ints(1, Math.floor(Math.sqrt(inside))).filter((c) => inside % (c * c) === 0));
  const under = inside / (out * out);
  const g = gcdOf(out, d ?? 1);
  const top = `${under > 1 && out === g ? '' : out / g}${under > 1 ? `√${under}` : ''}`;
  return (d ?? 1) === g ? top : `${top}/${d / g}`;
};
const log = (b, x) => Math.log(x) / Math.log(b);
const good = (x) => Number.isFinite(x) && x > 1e-9;
/** Where a function that only goes up (or only down) is 0. */
const find = (f, low, high) => {
  let [a, b] = [low, high];
  const up = f(b) > f(a);
  for (let i = 0; i < 200; i += 1) { const m = (a + b) / 2; if ((f(m) > 0) === up) b = m; else a = m; }
  return (a + b) / 2;
};

// Lines are [a, b, c] for ax + by = c.
const cross = ([a, b, c], [d, e, f]) => solve([[a, b], [d, e]], [c, f]);
const through = ([x, y], [u, v]) => [y - v, u - x, (y - v) * x + (u - x) * y];
/** The line through a point that goes the same way as (u, v). */
const along = ([x, y], [u, v]) => through([x, y], [x + u, y + v]);
const text = (line) => { // whole numbers with no common factor, and a plus in front
  const size = Math.max(...line.slice(0, 2).map(Math.abs));
  const k = ints(1, 5000).find((j) => line.every((n) => Math.abs((n / size) * j - Math.round((n / size) * j)) < 1e-6));
  const sign = (near(line[0], 0) ? line[1] : line[0]) < 0 ? -1 : 1;
  const [a, b, c] = line.map((n) => Math.round((n / size) * k) * sign);
  return `${a}x + ${b}y = ${c}`.replaceAll('+ -', '- ');
};
const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const bisector = (p, q) => [2 * (q[0] - p[0]), 2 * (q[1] - p[1]), q[0] ** 2 + q[1] ** 2 - p[0] ** 2 - p[1] ** 2];
const gap = ([x, y], [a, b, c]) => Math.abs(a * x + b * y - c) / Math.hypot(a, b);

const rad = (d) => (d * Math.PI) / 180;
const turn = (r, d) => [r * Math.cos(rad(d)), r * Math.sin(rad(d))];
const angle = (a, o, b) => { const t = (Math.abs(Math.atan2(a[1] - o[1], a[0] - o[0]) - Math.atan2(b[1] - o[1], b[0] - o[0])) * 180) / Math.PI; return Math.min(t, 360 - t); };
/** Where the line from p at an angle meets the line from q at another one. */
const sight = (p, a, q, b) => cross(along(p, turn(1, a)), along(q, turn(1, b)));

export const CHECKS_4 = {
  'literal/3': [
    ({ kind, k, m }) => solves((v, x) => ({
      trapezoid: [v('a'), (v('h') * (x + m * v('c'))) / k],
      interest: [v('a'), v('p') * (k + m * v('r') * x)],
      sequence: [v('l'), m * v('a') + (x - k) * v('d')],
      box: [v('s'), k * v('l') * v('w') + m * x * (v('l') + v('w'))],
    })[kind]),
    ({ k, letters: [a, , b, c, d], s1, s2 }) => solves((v, x) => [k * v(a) * x + s1 * v(b), v(c) * x + s2 * v(d)]),
    ({ k, n, s, letters: [R, , P, Q] }) => solves((v, x) => [(k * v(R)) / x + (s * v(P)) / v(Q), n]),
    ({ m, n, p }) => solves((v, x) => [(x + v('b')) / m, p * x + v('b') / n]),
    ({ k, j, letters: [m, x] }) => solves((v, t) => [(k * v(m)) ** 2 + k * v(m) * t, (j * v(x)) ** 2 - j * v(x) * t]),
    ({ s, t, u, v }) => say(zero((a) => v * (a + s) - u * (a + t))),
    ({ k, j, n }) => say(zero((a) => k * (a + 7) - j * a - k * 7 - n)),
    ({ N }) => `${sum(divisors(N))}`,
  ],
  'literal/4': [
    ({ k, n, letters: [p, , t, c, m] }) => solves((v, x) => [v(p) + (k * x) / v(t), (v(c) * x - v(m)) / n]),
    ({ p, s, letters: [, a, y] }) => solves((v, x) => [x * x + p * v(a) * x + s * x * v(y) + p * s * v(a) * v(y), 0]),
    ({ k, j, letters: [c, b] }) => solves((v, m) => [(k * v(c)) ** 2 * m - (j * v(b)) ** 2 * m, m * m * (k * v(c) + j * v(b))]),
    ({ k, n, letters: [, b, , p, t] }) => solves((v, a) => { const m = (v(b) - a) / (k * v(p)); return [v(t), m * v(b) + n * v(p)]; }),
    ({ N, h }) => `${only(ints(1, 200), (r) => 2 * r * h + 2 * r * r === N)}`,
    ({ n, k, s }) => solves((v, d) => [1 / n, (v('a') / v('b') + (s * k * v('c')) / d) / (v('e') / v('f'))]),
    ({ m, a, left }) => `${ints(1, 99).find((k) => (a * k - left) % m === 0 && a * k >= left)}`,
    ({ n, cost, more, profit }) => `${only(ints(0, n), (k) => near((n - k) * (cost + more) - n * cost, profit))}`,
  ],
  'literal/5': [
    ({ fast, drop, e, l }) => say(zero((d) => (60 * d) / (fast - drop) - (60 * d) / fast - e - l)),
    ({ m, k, letters: [a, b, c, d] }) => solves((v, y) => { const x = y + m; return [(v(a) - v(b)) * x + m * v(c) - v(d), m * v(a) + k * v(d) - (v(b) - v(c)) * x]; }),
    ({ p, s, j }) => solves((v, a) => [(p * a) ** 2 - (j * v('b')) ** 2 + 2 * p * s * a + s * s, 0]),
    ({ k, p, letters: [, a, m] }) => solves((v, f) => [v(m) ** 2 * f + k * v(a) * v(m), p * f * f * v(m)]),
    ({ k, j }) => solves((v, n) => { const m = (n + j * v('a') * v('p')) / (v('p') * v('t')); return [m, v('a') * v('p') + k * v('a') * m * v('t')]; }),
    ({ list, lefts, low, high }) => ints(low, high).filter((n) => list.every((m, i) => (n - lefts[i]) % m === 0)).join(', '),
    ({ d, f, wait, start }) => { // minute by minute
      let [left, t] = [1 - wait / d, (start + wait) * 60];
      while (left < 1 - 1e-9) { left += 1 / (60 * f) - 1 / (60 * d); t += 1; }
      return `${((Math.floor(t / 60) + 11) % 12) + 1}:${String(t % 60).padStart(2, '0')} ${t < 720 ? 'AM' : 'PM'}`;
    },
    ({ n, p, k, c }) => solves((v, m) => [(v('a') + p) / (m - n) + (v('b') - p) / (m + n), (n * v('a') + k * v('b') + c) / (m * m - n * n)]),
  ],
  'logs/3': [
    ({ parts }) => say(sum(parts.map(([s, b, n]) => s * log(b, n)))),
    ({ list }) => say(list.slice(1).reduce((t, n, i) => t * log(list[i], n), 1)),
    ({ B, out, under, n }) => say(log(B, out * under ** (1 / n))),
    ({ c, p, s }) => `${Math.round((c ** p) ** (s / p))}`,
    ({ A, B, C, D }) => `${Math.round(Math.exp(Math.log(A) + Math.log(B) - Math.log(C) + Math.log(D)))}`,
    ({ a, k, n, s }) => { const x = 10 ** (n - s * k * Math.log10(a)); if (x > 0.01) return say(x); const [top, bottom = 1] = frac(1 / x).split('/'); return `${bottom}/${top}`; },
    ({ a, b, m, n, op }) => { const [A, B] = [10 ** a, 10 ** b]; return Math.log10(op === 'times' ? A ** m * B ** n : A ** m / B ** n).toFixed(2); },
    ({ one, two, ask }) => { const [x, y] = [one, two].map(([a, b, c]) => only(ints(2, 1100), (t) => { const u = log(c, t); const w = log(b, u); return good(u) && good(w) && near(log(a, w), 0); })); return `${ask === 'plus' ? x + y : x - y}`; },
  ],
  'logs/4': [
    ({ b, k, a, c }) => `${only(ints(-60, 300), (x) => x + a > 0 && x + c > 0 && near(log(b, x + a) + log(b, x + c), k))}`,
    ({ b, k, p, t, c, s }) => say(only([1, 2, 3, 4, 5].flatMap((d) => ints(-60 * d, 60 * d).filter((n) => gcdOf(Math.abs(n) || d, d) === 1).map((n) => n / d)), (x) => p * x + t > 1e-9 && c * x + s > 1e-9 && near(log(b, p * x + t) - log(b, c * x + s), k))),
    ({ p, s, M, k }) => { // the powers of each prime, by dividing
      const known = { 2: 0.3010, 3: 0.4771, 5: 0.6990, 7: 0.8451 };
      let n = (M[0] / M[1]) * 10 ** -k;
      let total = k;
      for (const f of [p, s]) {
        const others = [p, s].find((x) => x !== f);
        const e = only(ints(-3, 3), (i) => ints(-3, 3).some((j) => near(n, f ** i * others ** j)));
        total += e * known[f];
        n /= f ** e;
      }
      assertOne(n);
      return total.toFixed(4);
    },
    ({ parts }) => say(parts.reduce((t, [s, m, r, n]) => t * n ** ((s * m) / r), 1)),
    ({ B, L, k, c }) => `${Math.round(B ** (k * log(L, c)))}`,
    ({ b, lo, hi, ends, m }) => `${ints(1, 1001).filter((x) => x % m === 0).filter((x) => { const l = log(b, x); const [low, high] = [near(l, lo), near(l, hi)]; return (low ? ends !== 'none' : l > lo) && (high ? ends === 'both' : l < hi); }).length}`,
    ({ A, B, C, k }) => `${only(ints(2, 50), (a) => near(1 / log(A, a) + 1 / log(B, a) - 1 / log(C, a), k))}`,
    ({ b, c, i, j }) => solves((v, x) => [x * log(b, c), (log(c ** i, b ** j) * log(b, c) ** 2) / v('a')]),
  ],
  'logs/5': [
    ({ b, p, t, c, s }) => or(ints(-90, 90).filter((x) => x + p > 0 && c * x + s > 0 && near(2 * log(b, x + p), log(b, t) + log(b, c * x + s)))),
    ({ B, a, p, last }) => { const r = Math.sqrt(p * p - 4 * a * last); return [p + r, p - r].map((u) => say(B ** (u / (2 * a)))).join(' or '); },
    ({ parts, C }) => { const [x] = [find((l) => sum(parts.map(([s, b]) => (s * l) / Math.log(b))) - C[0] / C[1], -60, 60)]; const v = Math.exp(x); return v > 1 ? `${Math.round(v)}` : `1/${Math.round(1 / v)}`; },
    ({ B, L, n, c }) => `${Math.round((B ** log(L, c)) ** n)}`,
    ({ one, two, ends }) => `${[one, two].reduce((t, [a, b, c], i) => t + Math.round(c ** (b ** (a ** ends[i]))), 0)}`,
    ({ m, n }) => solves((v, x) => [100 ** x - (m + n) * v('y') * 10 ** x + m * n * v('y') ** 2, 0]),
    ({ b, k, a, p, c, t }) => `${only(ints(-60, 200), (x) => a * x + p > 0 && c * x + t > 0 && near(log(b, Math.sqrt(a * x + p)) + log(b, Math.sqrt(c * x + t)), k))}`,
    ({ bases: [a, m, n, z], tops: [u, v, w], c, flip }) => { const s = (log(a, u) * log(m, v) * log(n, w)) / (log(m, u) * log(n, v) * log(z, w)); const big = Math.round(c ** s); return flip === 'yes' ? `1/${big}` : `${big}`; },
  ],
  'coordinate/3': [
    ({ m: [p, t], x, y, kind }) => say(cross(along([x, y], kind === 'parallel' ? [t, p] : [-p, t]), [1, 0, 0])[1]),
    ({ a, b, x, y, kind }) => text(kind === 'parallel' ? [a, b, a * x + b * y] : [b, -a, b * x - a * y]),
    ({ a, b, d, kind }) => say(zero((k) => (kind === 'parallel' ? a * d - b * k : a * k + b * d))),
    ({ A, B, z, ask }) => { const [a, b, c] = through(A, B); return say(ask === 'y' ? (c - a * z) / b : (c - b * z) / a); },
    ({ x1, y1, x2, m: [p, t] }) => say(cross(along([x1, y1], [t, p]), [1, 0, x2])[1]),
    ({ A, B }) => text(bisector(A, B)),
    ({ x, y, one, two }) => { const ends = { x: [[0, 0], [1, 0]], y: [[0, 0], [0, 1]], same: [[0, 0], [1, 1]], opposite: [[0, 0], [1, -1]] }; const flip = (p, [o, d]) => { const t = (2 * (p[0] * d[0] + p[1] * d[1])) / (d[0] ** 2 + d[1] ** 2); return [t * d[0] - p[0], t * d[1] - p[1]]; }; return place(flip(flip([x, y], ends[one]), ends[two])); },
    ({ A, B, C }) => place(cross(along(A, [C[0] - B[0], C[1] - B[1]]), along(C, [A[0] - B[0], A[1] - B[1]]))),
  ],
  'coordinate/4': [
    ({ A, B, C }) => text(through(B, mid(A, C))),
    ({ A, B, C, D, n, c }) => { const [x, y] = cross(through(A, C), through(B, D)); return say((c - n * y) / x); },
    ({ a, b, c, x, y }) => place(cross([a, b, c], along([x, y], [a, b]))),
    ({ A, B, a, b, t }) => place(cross(bisector(A, B), [a, b, t])),
    ({ A, B, z, ask }) => { const l = along(B, [A[1] - B[1], B[0] - A[0]]); return say(ask === 'x' ? (l[2] - l[1] * z) / l[0] : (l[2] - l[0] * z) / l[1]); },
    ({ m, n, k, wall }) => { const wallLine = wall === 'y' ? [0, 1, k] : [1, 0, k]; const [p, r] = [m, n].map((s) => cross([num(s), -1, 0], wallLine)); return say(Math.abs(p[0] * r[1] - p[1] * r[0]) / 2); },
    ({ one, two, three }) => { const [a, b, c] = [one, two, three].map(([n, d]) => n / d); const k = ints(1, 400).find((j) => [a, b, c].every((x) => near(x * j, Math.round(x * j)))); const l = [b, a, c].map((x) => Math.round(x * k)); const g = gcdOf(...l.map(Math.abs)) * Math.sign(l[0]); return `${sum(l) / g}`; },
    ({ m, c, l }) => rootOf((gap([0, c], l) / 2) ** 2),
  ],
  'coordinate/5': [
    ({ a, b, x, y, d: [n, m] }) => ints(-600, 600).filter((k) => near(gap([x, y], [a, b, k]), n / m)).join(' or '),
    ({ A, B, C }) => { const all = pick(ints(-30, 30), ints(-30, 30)); return place(only(all, (p) => near(far(p, A), far(p, B)) && near(far(p, B), far(p, C)))); },
    ({ A, B, C }) => { // the corners add up to the orthocenter and twice the circumcenter
      const O = cross(bisector(A, B), bisector(B, C));
      return place([0, 1].map((i) => A[i] + B[i] + C[i] - 2 * O[i]));
    },
    ({ A, B, C }) => [[A, B, C], [B, C, A], [C, A, B]].map(([p, r, s]) => place(cross(along(p, [s[0] - r[0], s[1] - r[1]]), along(r, [s[0] - p[0], s[1] - p[1]])))).join(' and '),
    ({ x, y, s }) => { const both = ints(-60, 60).filter((p) => p && s - p && near(x / p + y / (s - p), 1)); return both.map((p) => text([s - p, p, p * (s - p)])).join(' and '); },
    ({ one, two }) => { // steps of the same length along each line, from where they cross
      const O = cross(one, two);
      const [u, v] = [one, two].map(([a, b]) => [-b / Math.hypot(a, b), a / Math.hypot(a, b)]);
      return [1, -1].map((s) => text(along(O, [u[0] + s * v[0], u[1] + s * v[1]]))).join(' and ');
    },
    ({ A, B, n }) => { const t = 1 + n / far(A, B); return place([0, 1].map((i) => A[i] + t * (B[i] - A[i]))); },
    ({ a, b, c, x, y }) => { const [, t] = cross(along([x, y], [a, b]), [1, 0, 0]); return say(gap([0, t], [a, b, c])); },
  ],
  'functions/3': [
    ({ a, b, kind, c, n, op }) => { const f = (x) => a * x + b; const g = { line: (x) => c - x, size: (x) => Math.abs(x - c), square: (x) => x ** 2 - c }[kind]; return `${op === 'plus' ? g(f(n)) + f(g(n)) : g(f(n)) - f(g(n))}`; },
    ({ a, b, low, high, n }) => { const f = (x) => (x < low ? a[0] * x + b[0] : x > high ? a[2] * x + b[2] : a[1] * x + b[1]); return say((f(n[0]) + f(n[1])) / (f(n[2]) - f(n[3]))); },
    ({ a, b, c, h }) => solves((v, y) => [y, a * (v('x') + h) ** 2 + b * (v('x') + h) + c]),
    ({ a, b, c }) => inequality((y) => (b * b - 4 * a * (c - y)) >= -1e-9), // the numbers that f(x) = y has an answer for
    ({ k, kind }) => inequality({
      domain: (x) => k * k - x * x >= -1e-9, outside: (x) => x * x - k * k >= -1e-9,
      range: (y) => y >= 0 && y * y - k * k >= -1e-9, top: (y) => y >= 0 && k * k - y * y >= -1e-9,
    }[kind]),
    ({ b, c, n }) => or(ints(-60, 60).filter((x) => x * x + b * x + c === n)),
    ({ m, end }) => say(zero((b) => m * b + b - end)),
    ({ a, b, c }) => solves((v, y) => [v('x'), (a * y + b) / c]),
  ],
  'functions/4': [
    ({ a, b, c }) => say(zero((k) => a * (c * 3 + k) + b - (c * (a * 3 + b) + k))),
    ({ p, t, r, s, u, v: w }) => solves((v, y) => { const x = (u * v('x') + w - t) / p; return [y, r * x + s]; }),
    ({ a, b, c, d }) => solves((v, y) => [v('x'), (a * y + b) / (c * y + d)]),
    ({ order, n, signs }) => { const f = Object.fromEntries(order.map((y, i) => [i + 1, y])); const g = Object.fromEntries(Object.entries(f).map(([x, y]) => [y, x])); return `${signs.reduceRight((x, s) => (s > 0 ? f : g)[x], n)}`; },
    ({ points }) => `(${solve(points.map(([x]) => [x * x, x, 1]), points.map(([, y]) => y)).map(say).join(', ')})`,
    ({ a, b, c, d }) => inequality((x) => Number.isFinite(((x + a) / (x + b)) / ((x + c) / (x + d))) && ![b, d].some((n) => near(x, -n)) && !near(x, -c)),
    ({ a, c, n, v }) => say(zero((A) => a * (A + c * n) + A - v)),
    ({ p, s, h, u, v }) => say(zero((a) => { const f = (x) => (x <= h ? a * x * x + p * x : s - a * x); return f(u) - f(v); })),
  ],
  'functions/5': [
    ({ p, t, list, ask }) => { // f at three numbers, and then the quadratic through them
      const at = (x) => { const y = (x - t) / p; return list[0] * y * y + list[1] * y + list[2]; };
      const [a, b, c] = solve([[0, 0, 1], [1, 1, 1], [1, -1, 1]], [at(0), at(1), at(-1)]).map(Math.round);
      return `${ask === 'product' ? a * b * c : a + b + c}`;
    },
    ({ m, n, v, k }) => say(solve([[1, m], [m, 1]], [n * v, (n * k) / v])[0]),
    ({ m, c, a, N }) => { let f = a; for (let i = 1; i < N; i += 1) f = (m * f + c) / m; return say(f); },
    ({ k, b, c, s }) => inequality((x) => { const d = x * x + b * x + c; return !near(d + 1, 1) && !near(k / d + s + 1, 1); }),
    ({ p, t, c, d, v }) => { const line = solve([[p - t, 0], [t, p + t]], [c, d]); return say(line[0] * v + line[1]); },
    ({ b, c, way }) => solves((v, y) => { if ((y - -b / 2) * (way === 'up' ? 1 : -1) < 0) return [0, 1]; return [v('x'), y * y + b * y + c]; }),
    ({ p, t, kind, ask }) => { const fine = (x) => { const u = kind === 'minus' ? t - x : x + t; return u >= -1e-9 && p - Math.sqrt(Math.max(u, 0)) >= -1e-9; }; return ask === 'count' ? `${ints(-200, 200).filter(fine).length}` : inequality(fine); },
    ({ m, c, s, a, N }) => { let f = a; for (let i = s; i < N; i += 1) f = m * f + c; return `${m * f + c - f}`; },
  ],
  'trig-mechanics/3': [
    ({ kind, s, angle: t }) => { const at = Math.tan(rad(t)); const c = Math.hypot(1, at); return { shadow: (s * at).toFixed(1), rocket: ((s * 100 * at) / c).toFixed(0), kite: (s / c).toFixed(1), cable: ((s * c) / at).toFixed(1) }[kind]; },
    ({ p, t, have, want }) => { const a = { sin: Math.asin, cos: Math.acos, tan: Math.atan }[have](p / t); return rootOf(Math[want](a) ** 2); },
    ({ a, b, ask }) => { const top = [b / 2, Math.sqrt(a * a - (b * b) / 4)]; return (ask === 'base' ? angle(top, [0, 0], [b, 0]) : angle([0, 0], top, [b, 0])).toFixed(0); },
    ({ d, angle: t }) => { const top = sight([0, 0], 90, [d, 0], 180 - t); return (top[1] + far(top, [d, 0])).toFixed(1); },
    ({ a, b, c, d, op }) => `${Math.round((((a * Math.PI) / b + ((op === 'plus' ? 1 : -1) * c * Math.PI) / d) * 360) / (2 * Math.PI))}`,
    ({ d, a, b }) => { const [u, v] = [sight([0, 0], a, [d, 0], 90), sight([d, 0], 180 - b, [0, 0], 90)]; return (v[1] - u[1]).toFixed(0); },
    ({ p, t, area: [n, d] }) => { const leg = find((x) => ((x * x * p) / t) / 2 - n / d, 0, 500); return rootOf(leg ** 2 + ((leg * p) / t) ** 2); },
    ({ opp, adj, want }) => { const A = Math.atan2(opp, adj); const B = Math.PI / 2 - A; return say({ sin90: Math.sin(B), cos90: Math.cos(B), tan90: Math.tan(B), cotsec: 1 / Math.sin(A), tancsc: 1 / Math.cos(A) }[want]); },
  ],
  'trig-mechanics/4': [
    ({ d, a, b }) => sight([0, 0], a, [d, 0], 180 - b)[1].toFixed(1),
    ({ d, a, b }) => sight([0, 0], b, [d, 0], a)[1].toFixed(1),
    ({ a, b, angle: t }) => far([a, 0], turn(b, t)).toFixed(1),
    ({ h, down, above }) => { const [x] = sight([0, h], -down, [0, 0], 0); return sight([0, h], above, [x, 0], 90)[1].toFixed(1); },
    ({ a, b, angle: t }) => { const e = find((x) => far(turn(x, t), [b, 0]) - a, 0, 60); const E = turn(e, t); return angle([0, 0], E, [b, 0]).toFixed(1); },
    ({ R, p, t, time }) => `${frac((R * p * 60) / (t * time))}π`,
    ({ k, kind, ask }) => { const x = find((r) => (kind === 'cot' ? Math.tan(r) - k / Math.tan(r) : Math.sin(r) - k * Math.cos(r)), 0.01, 1.5707); return rootOf(Math[ask](x) ** 2); },
    ({ P, a, angle: t }) => { const top = turn(P / 2 - a, t); return (a * top[1]).toFixed(2); },
  ],
  'trig-mechanics/5': [
    ({ h, a, b, m, n }) => { const [u, v] = [sight([0, h], -(a + m / 60), [0, 0], 0)[0], sight([0, h], -(b + n / 60), [0, 0], 0)[0]]; return far([0, u], [v, 0]).toFixed(0); },
    ({ b, c, angle: t }) => { const A = turn(b, t); const at = (s) => A[0] + s * Math.sqrt(c * c - A[1] ** 2); return (((at(1) - at(-1)) * A[1]) / 2).toFixed(2); },
    ({ a, b, m, n }) => { const x = (b * b - a * a + (m + n) ** 2) / (2 * (m + n)); const C = [x, Math.sqrt(b * b - x * x)]; return rootOf(far(C, [m, 0]) ** 2); },
    ({ h, a, b, m, n }) => { const [u, v] = [[a, m], [b, n]].map(([d, e]) => sight([0, h], -(d + e / 60), [0, 0], 0)[0]); return `${Math.round((v - u) / 10) * 10}`; },
    ({ d, a, b, s }) => { const h = find((x) => { const u = x / Math.tan(rad(a)); return Math.atan2(x, Math.hypot(u, d)) - rad(b); }, 0.001, 2000); return (h + s).toFixed(1); },
    ({ v1, v2, t1, t2, b1, b2 }) => far(turn(v1 * t1, 90 - b1), turn(v2 * t2, 90 - b2)).toFixed(1),
    ({ R, small, d }) => { // walks around the belt in tiny steps
      const t = Math.acos((R - small) / d);
      const arc = (r, from, to) => { let total = 0; const N = 4000; const at = (i) => turn(r, ((from + ((to - from) * i) / N) * 180) / Math.PI); for (let i = 0; i < N; i += 1) total += far(at(i), at(i + 1)); return total; };
      const P = [R * Math.cos(t), R * Math.sin(t)]; const Q = [d + small * Math.cos(t), small * Math.sin(t)];
      return (2 * far(P, Q) + arc(R, t, 2 * Math.PI - t) + arc(small, -t, t)).toFixed(2);
    },
    ({ pole, slope, d }) => { const up = turn(d, slope); return (far([0, pole], up) + far([0, pole], [-up[0], -up[1]])).toFixed(2); },
  ],
};

function assertOne(n) { if (!near(n, 1)) throw new Error(`${n}`); }

export const ANSWERS_4 = {
  'literal/3': [
    () => { let [players, matches] = [24, 0]; while (players > 1) { matches += Math.floor(players / 2); players = Math.ceil(players / 2); } return matches * (25 + 18); },
    () => ((100 * (14 + 6)) / (14 + 18 + 6 + 7)).toFixed(1),
  ],
  'literal/4': [
    () => sum(only(pick(ints(1, 6), ints(1, 6)), ([a, b]) => parseInt(`${a}${b}`, 9) === parseInt(`${b}${a}`, 7))),
    () => ((3 * 8 * 18) / 2) * 5,
  ],
  'literal/5': [
    () => only(ints(10000, 99999), (n) => Number(`${n}2`) === 3 * Number(`2${n}`)),
    () => `(${only(pick(ints(1, 98), ints(1, 98)).map(([t, d]) => [t, d, 100 - t - d]), ([t, d, m]) => m > 0 && m % 4 === 0 && 20 * t + 6 * d + m / 4 === 200).join(', ')})`,
  ],
  'logs/3': [() => `${(1.1 * 1.1).toFixed(2)}s`, () => rootOf(6 * 10)],
  'logs/4': [
    () => { const at = (a, b) => log(a, b ** 3) / log(b, a) + log(1 / a, b) / log(1 / b, a * a); const n = Math.log(at(2, 9) / at(2, 3)) / Math.log(log(2, 9) / log(2, 3)); return frac(at(2, 9) / log(2, 9) ** n + n); },
    () => Math.round(Math.log(Math.exp(4) ** 3 / Math.sqrt(Math.exp(3) * Math.E))),
  ],
  'logs/5': [() => 'b^(1/3)', () => { const x = find((t) => log(t, t + 2) + log(t * t, 9) - 2, 1.5, 50); if (!near(x, (3 + Math.sqrt(33)) / 2)) throw new Error(`${x}`); return '(3 + √33)/2'; }],
  'coordinate/3': [() => say(11 / 6 + 5 / 6 - (7 / 6 + 5 / 6)), () => text(bisector([2, 7], [8, 3]))],
  'coordinate/4': [
    () => place(ints(3, 99).map((x) => [x, (7 * x + 4) / 9]).find(([, y]) => Number.isInteger(y))),
    () => { const y = find((t) => gap([0, t], through([0, 0], [3, 6])) - 2, 0, 50); return `(0, ${rootOf(y * y)})`; },
  ],
  'coordinate/5': [
    () => { const P = { A: [-6, 4], B: [-3, 2], C: [0, 3], D: [2, 0], E: [5, -2], F: [8, -3] }; const all = pick([...'ABCDEF'], [...'ABCDEF'], [...'ABCDEF']).filter(([a, b, c]) => a < b && b < c); return only(all, ([a, b, c]) => near(gap(P[c], through(P[a], P[b])), 0)).join(''); },
    () => { const [x, y] = [5 - Math.sqrt(5), 2 * Math.sqrt(5)]; const [a, b] = [[7, 1], [3, -1]]; if (!near(far([x, y], a), far([x, y], b)) || !near(gap([x, y], through(a, b)), 5)) throw new Error('not isosceles'); return '(5 - √5, 2√5)'; },
  ],
  'functions/3': [() => 'x(240 - 2x)', () => { const f = { 1: 3 }; for (let x = 3; x <= 11; x += 4) f[x + 2] = x * f[x - 2]; return f[13]; }],
  'functions/4': [() => only(ints(-99, 99), (x) => 80 - (3 * x - 4) + 25 === 40), () => { const f = (n) => (n % 2 === 0 ? 5 + f(n / 2) : n % 3 === 0 ? 8 + f(n / 3) : 0); return f(72); }],
  'functions/5': [() => '(a - 1/2)^2', () => `(${only(pick(ints(-20, 11), ints(-20, 20)), ([a, b]) => near(Math.sqrt(27 - a) + b, 9) && near(Math.sqrt(11 - a) + b, 7)).join(', ')})`],
  'trig-mechanics/3': [
    () => [Math.sin, Math.cos, Math.tan, (x) => 1 / Math.sin(x), (x) => 1 / Math.cos(x), (x) => 1 / Math.tan(x)].filter((f) => ints(1, 179999).some((i) => Math.abs(f(rad(i / 1000)) + 0.6) < 1e-4)).length,
    () => (180 - (Math.acos(5 / 13) * 180) / Math.PI).toFixed(2),
  ],
  'trig-mechanics/4': [() => ((360 * 0.9) / (2 * Math.PI * 0.4)).toFixed(1), () => find((t) => 3 * Math.sin(rad(t)) - Math.sin(rad(70)), 0, 90).toFixed(0)],
  'trig-mechanics/5': [() => ((50 * Math.PI * 10) / 12).toFixed(1), () => { const [x, y] = [-35, 480]; const t = (Math.atan2(x, y) * 180) / Math.PI; return `(${(t + 360).toFixed(1)}, ${Math.hypot(x, y).toFixed(1)})`; }],
};
