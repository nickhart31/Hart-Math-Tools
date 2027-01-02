// The answers of the new Meet 5 problems, worked out again a different way. math-meet-new.test.js uses them.
// Many of these read the problem's own words: tex(...) turns an equation or a fraction in the problem into a function.
import assert from 'node:assert/strict';
import { parseExpression } from '../site/math-meet/js/lib/answers.js';
import { ints, sum, divisors, gcdOf, only, frac, zero, solve, solves } from './math-meet-new-kit.js';

const close = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
const num = (t) => String(t).split('/').map(Number).reduce((a, b) => a / b);
const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
const read = (text) => parseExpression(String(text)).at({});

// What an answer is compared with.
const sameList = (found, right, id) => {
  const [a, b] = [found, right].map((l) => l.toSorted((x, y) => x - y));
  assert.ok(a.length === b.length && a.every((x, i) => close(x, b[i])), `${id}: ${found}, not ${right}`);
};
/** One number, which can have roots and π in it. */
const value = (x) => ({ fits: (answer, id) => sameList([read(answer.value)], [x], id) });
/** All the numbers of an answer, in any order. */
const list = (...right) => ({ fits: (answer, id) => sameList((answer.values ?? [answer.value]).map(read), right, id) });
const inOrder = (...right) => ({ fits: (answer, id) => answer.value.forEach((x, i) => assert.ok(close(read(x), right[i]), `${id}: ${answer.value}`)) });
const spots = (...right) => ({
  fits: (answer, id) => {
    assert.equal(answer.values.length, right.length, id);
    for (const p of right) assert.ok(answer.values.some((v) => v.every((x, i) => close(read(x), p[i]))), `${id}: ${p}`);
  },
});
/** An equation of a curve that goes through these points, and not through the ones a little to the side. */
const curve = (points) => ({
  fits: (answer, id) => {
    const [left, right] = answer.value.split('=').map((t) => parseExpression(t));
    const off = ([x, y]) => left.at({ x, y }) - right.at({ x, y });
    const size = ([x, y]) => Math.abs(left.at({ x, y })) + Math.abs(right.at({ x, y })) + 1;
    assert.ok(points.length > 5);
    for (const p of points) {
      assert.ok(Math.abs(off(p)) < 1e-6 * size(p), `${id}: ${answer.value} at ${p}`);
      assert.ok(Math.abs(off([p[0] + 0.31, p[1] + 0.17])) > 1e-6, id);
    }
  },
});

// Reading the math in a problem.
const parts = (text) => text.match(/\$\$[^$]+\$\$|\$[^$]+\$/g).map((t) => t.replaceAll('$', ''));
const NAMES = 'sin|cos|tan|sec|csc|cot';
const plain = (tex) => {
  let t = tex.replace(/\\(begin|end)\{aligned\}|&|\\\\|\\ /g, ' ').replace(/\\left|\\right/g, '').replaceAll('[', '(').replaceAll(']', ')');
  for (let i = 0; i < 6; i += 1) t = t.replace(/\\sqrt\{([^{}]*)\}/g, '√($1)').replace(/\\[td]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\^\{([^{}]*)\}/g, '^$1');
  return t.replaceAll('\\theta', ' t').replaceAll('\\cdot', '*').replaceAll('\\div', '/').replace(/([\d.]+)°/g, '($1*π/180)').replace(new RegExp(`\\\\(${NAMES})`, 'g'), ' $1').replaceAll('\\', '')
    .replace(new RegExp(`(${NAMES})(\\^\\d)? *(\\d* *[a-z])(?![a-z])`, 'g'), '$1($3)$2').trim();
};
/** A piece of TeX as a function of the letters in it. */
const tex = (t) => { const f = parseExpression(plain(t), false, new RegExp(NAMES).test(t)); assert.ok(f, `${t}: ${plain(t)}`); return f; };
/** The problem's expression: an answer with letters has to be worth the same. */
const sameAs = (which = /frac|\^/) => (given, text) => {
  const f = tex(parts(text).filter((t) => which.test(t) && !t.includes('=')).join(' '));
  return solves((v, x) => [f.at(Object.fromEntries([...f.letters].map((l) => [l, v(l)]))), x]);
};
const equationIn = (text, which) => { const [l, r] = parts(text).find((t) => t.includes('=') && which.test(t)).split('=').map(tex); return (v) => l.at(v) - r.at(v); };
/** Every angle that makes the problem's equation true: it looks at each quarter of a degree, and for a change of sign between. */
const anglesIn = (text, top = 360) => {
  const f = equationIn(text, new RegExp(NAMES));
  const g = (d) => f(new Proxy({}, { get: () => rad(d), has: () => true }));
  const found = ints(0, 4 * top - 1).map((i) => i / 4).filter((d) => Math.abs(g(d)) < 1e-9);
  const grid = ints(0, 20 * top).map((i) => i / 20 + 0.013);
  for (let i = 1; i < grid.length; i += 1) {
    const [a, b] = [g(grid[i - 1]), g(grid[i])];
    if (a * b < 0 && Math.abs(a) < 50 && Math.abs(b) < 50 && Math.abs(a - b) < 5) assert.ok(found.some((d) => d > grid[i - 1] && d < grid[i]) || close(grid[i], top + 0.013), `${text}: ${grid[i]}`);
  }
  return found;
};
const trigList = (given, text) => list(...anglesIn(text, text.includes('180°$') ? 180 : 360));
/** Both roots of a quadratic function, from three of its values. */
const quad = (f) => {
  const c = f(0);
  const a = (f(1) + f(-1) - 2 * c) / 2;
  const b = (f(1) - f(-1)) / 2;
  if (close(a, 0)) return [-c / b];
  const d = b * b - 4 * a * c;
  return Math.abs(d) < 1e-9 ? [-b / (2 * a)] : d < 0 ? [] : [1, -1].map((s) => (-b + s * Math.sqrt(d)) / (2 * a));
};
/** The roots that don't make a bottom 0. */
const roots = (f, ...not) => list(...quad(f).filter((x) => !not.some((n) => close(x, n))));
const back = ([k, r]) => num(k) * Math.sqrt(r);
const TRIG = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sec: (x) => 1 / Math.cos(x), csc: (x) => 1 / Math.sin(x), cot: (x) => 1 / Math.tan(x) };
const ARC = { sin: Math.asin, cos: Math.acos, tan: Math.atan, sec: (x) => Math.acos(1 / x), csc: (x) => Math.asin(1 / x), cot: (x) => Math.atan(1 / x) };
/** Where a function that goes from one sign to the other is 0. */
const find = (f, low, high) => {
  let [a, b] = [low, high];
  const up = f(b) > f(a);
  for (let i = 0; i < 200; i += 1) { const m = (a + b) / 2; if ((f(m) > 0) === up) b = m; else a = m; }
  return (a + b) / 2;
};

// Points.
const turn = (r, d) => [r * Math.cos(rad(d)), r * Math.sin(rad(d))];
const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const through = ([x, y], [u, v]) => [y - v, u - x, (y - v) * x + (u - x) * y];
const cross = ([a, b, c], [d, e, f]) => solve([[a, b], [d, e]], [c, f]);
const angle = (a, o, b) => deg(Math.acos(((a[0] - o[0]) * (b[0] - o[0]) + (a[1] - o[1]) * (b[1] - o[1])) / far(a, o) / far(b, o)));
const center = (...p) => { const [a, b, c] = solve(p.map(([x, y]) => [2 * x, 2 * y, 1]), p.map(([x, y]) => x * x + y * y)); return { at: [a, b], r: Math.sqrt(c + a * a + b * b) }; };
/** Two arcs across from each other: A and B are the ends of the left one, and C and D of the right one. */
const arcs = (one, other) => [180 - one / 2, 180 + one / 2, -other / 2, other / 2].map((d) => turn(1, d));
const inside = (one, other) => { const [A, B, C, D] = arcs(one, other); return angle(A, cross(through(A, C), through(B, D)), B); };
const outside = (one, other) => { const [A, B, C, D] = arcs(one, other); return angle(A, cross(through(A, D), through(B, C)), B); };
const around = ints(0, 11).map((i) => 30 * i + 7);
const circle = ([h, k], r) => curve(around.map((d) => { const [x, y] = turn(r, d); return [h + x, k + y]; }));

// Conics.
/** All points whose distances from two points add up to 2a, or are 2a apart when a is less than half the gap. */
const foci = (F, G, a) => {
  const c = far(F, G) / 2;
  const way = deg(Math.atan2(G[1] - F[1], G[0] - F[0]));
  const points = around.map((d) => { const r = (a * a - c * c) / (a - c * Math.cos(rad(d))); const [x, y] = turn(r, d + way); return [F[0] + x, F[1] + y]; });
  for (const p of points) assert.ok(close(a > c ? far(p, F) + far(p, G) : Math.abs(far(p, F) - far(p, G)), 2 * a));
  return curve(points);
};
const move = (way, [h, k], n) => (way === 'x' ? [h + n, k] : [h, k + n]);
/** The second degree equation in a problem: its numbers, its center, and what is under each square. */
const conic = (text) => {
  const f = equationIn(text, /\^2/);
  const at = (x, y) => f({ x, y });
  const E = at(0, 0);
  const [A, C] = [(at(1, 0) + at(-1, 0)) / 2 - E, (at(1, 0) - at(-1, 0)) / 2];
  const [B, D] = [(at(0, 1) + at(0, -1)) / 2 - E, (at(0, 1) - at(0, -1)) / 2];
  const [h, k] = [-C / (2 * A), -D / (2 * B)];
  const right = A * h * h + B * k * k - E;
  const [P, Q] = [right / A, right / B];
  const way = P * Q > 0 ? (P > Q ? 'x' : 'y') : P > 0 ? 'x' : 'y';
  const [big, small] = way === 'x' ? [P, Q] : [Q, P];
  return { A, B, C, D, E, h, k, way, a: Math.sqrt(big), b: Math.sqrt(Math.abs(small)), c: Math.sqrt(big - small), ends: (n) => [1, -1].map((s) => move(way, [h, k], s * n)) };
};
/** The line as an answer to type, with whole numbers. */
const lineText = (l) => {
  const size = Math.max(Math.abs(l[0]), Math.abs(l[1]));
  const k = ints(1, 500).find((j) => l.every((n) => Math.abs((n / size) * j - Math.round((n / size) * j)) < 1e-6));
  const s = (close(l[0], 0) ? l[1] : l[0]) < 0 ? -1 : 1;
  const [a, b, c] = l.map((n) => Math.round((n / size) * k) * s);
  return `${a}x + ${b}y = ${c}`.replaceAll('+ -', '- ').replace(/\b1(?=[xy])/g, '');
};
const gap = ([x, y], [a, b, c]) => Math.abs(a * x + b * y - c) / Math.hypot(a, b);

// Statistics.
const sorted = (l) => [...l].sort((a, b) => a - b);
const mean = (l) => sum(l) / l.length;
const median = (l) => { const s = sorted(l); return (s[Math.floor((s.length - 1) / 2)] + s[Math.ceil((s.length - 1) / 2)]) / 2; };
const mode = (l) => { const counts = l.map((x) => l.filter((y) => y === x).length); const top = Math.max(...counts); const all = new Set(l.filter((_, i) => counts[i] === top)); assert.equal(all.size, 1); return [...all][0]; };
const spread = (l) => Math.max(...l) - Math.min(...l);

export const CHECKS_5 = {
  'algebraic-fractions/3': [
    sameAs(), sameAs(), sameAs(), sameAs(), sameAs(),
    ({ A, B, a, b, C }) => roots((x) => A * (x + b) + B * (x + a) - C, -a, -b),
    ({ p, s, r, m, n }) => { const f = (x) => (x - p) / (x - m) + (x - s) / (x - n) + (x + r) / ((x - m) * (x - n)); return value(f(1) * (1 - m) * (1 - n)); },
    ({ a, b, c }) => roots((x) => (x + a) * x - b * c, 0),
  ],
  'algebraic-fractions/4': [
    ({ A, B, p, s, C }) => roots((x) => -A * (x + s) + B * (x - p) - C, p, -s),
    ({ p, s, top, ask }) => {
      const f = (x) => (top[0] * x + top[1]) / ((x - p) * (x + s));
      const [C, D] = solve([0.5, 20].map((x) => [1 / (x - p), 1 / (x + s)]), [0.5, 20].map(f));
      return { pair: inOrder(C, D), product: value(C * D), difference: value(C - D) }[ask];
    },
    ({ d, h, m }) => value(only(ints(d + 1, 400), (x) => close(1 / (1 / x + 1 / (x - d)), h + m / 60))),
    ({ fill, drain, full }) => value(find((t) => num(full) + t / fill - t / drain - 1, 0, 1e5)),
    sameAs(),
    ({ p, b, c, m, n, a }) => {
      for (const x of [0.3, 1.7, 2.9]) {
        const one = (p * p - x * x) / (b * x * x + (c - b * p) * x - p * c);
        const other = (m * x * x + (m * p + n) * x + n * p) / (m * x * x + (n - m * a) * x - n * a);
        assert.ok(close(one / other, (a - x) / (b * x + c)));
      }
      return value(a + b + c);
    },
    sameAs(), sameAs(),
  ],
  'algebraic-fractions/5': [
    ({ a, b, p, s, right: [u, v, w] }) => roots((x) => (x + a) * (x + s) + (x + b) * (x + p) - (u * x * x + v * x + w), -p, -s),
    ({ a, b, k: [n, d] }) => roots((x) => d * ((x + a) ** 2 - (x - b) ** 2) - n * (x - b) * (x + a), b, -a),
    ({ p, s, top: [u, v, w] }) => inOrder(...solve([0.4, 1.3, 9].map((x) => [1 / (x - p), 1 / (x + p), 1 / (x + s)]), [0.4, 1.3, 9].map((x) => (u * x * x + v * x + w) / ((x * x - p * p) * (x + s))))),
    ({ D, d, total: [n, b] }) => value(D / only(quad((r) => D * (r - d) + D * r - (n / b) * r * (r - d)), (r) => r > d)),
    ({ W, d, more }) => value(only(quad((r) => W * r - W * (r - d) - more * r * (r - d)), (r) => r > d)),
    ({ a, k: [n, d] }) => { const x = quad((t) => a - t * t - (n / d) * t); for (const t of x) assert.ok(close((a * a / t / t - t * t) / (a / t + t), n / d)); return list(...x); },
    ({ k, m, n }) => { const all = ints(1, 400).flatMap((D) => (D === n ? [] : ints(1, D + 40).filter((N) => (N + k) * (D - n) === (N - m) * (D + k) && gcdOf(N, D) === 1).map((N) => N / D))); return value(Math.min(...all)); },
    ({ p, a, b, c }) => roots((x) => 2 * (x - a) * (x - p) - 2 * (x - b) * (x + p) - (x - c) * (x - p), p, -p),
  ],
  'trig-identities/3': [
    trigList,
    ({ have, given: [n, d], want }) => value(TRIG[want](ARC[have](n / d))),
    ({ a, b, N }) => { const x = Math.atan2(a, b); return value(N * Math.sin(x) * Math.cos(x)); },
    (given, text) => value(tex(parts(text)[0]).at({})),
    sameAs(/sin|cos|tan|sec|csc|cot/),
    (given, text) => { const f = tex(parts(text)[0]); assert.ok(close(f.at({ t: 0.7 }), f.at({ t: 2.2 }))); return value(f.at({ t: 0.7 })); },
    (given, text) => { const f = equationIn(text, /cos|sin/); let n = 0; for (let i = 0; i < 7200; i += 1) { const [a, b, c] = [-1, 0, 1].map((j) => f(new Proxy({}, { get: () => rad((i + 0.5 * j) / 20), has: () => true }))); if (a * c < 0 || (Math.abs(b) < 1e-9 && a * c > 0)) n += 1; } return value(n); },
    (given, text) => value(tex(parts(text)[0]).at({})),
  ],
  'trig-identities/4': [
    ({ x, y, kind }) => { const t = Math.atan2(...x) + (kind.endsWith('+') ? 1 : -1) * Math.atan2(...y); return value(TRIG[kind.slice(0, 3)](t)); },
    ({ a, b, c, d, op }) => value(Math.tan(Math.atan(a / b) + (op === 'plus' ? 1 : -1) * Math.atan(c / d))),
    ({ a, b, want }) => value(TRIG[want](2 * Math.atan2(a, b))),
    trigList, trigList,
    sameAs(/sin|cos|tan|sec|csc|cot/),
    trigList,
    ({ out, op, one, two }) => value(TRIG[out](ARC[one[0]](one[1] / one[2]) + (op === 'plus' ? 1 : -1) * ARC[two[0]](two[1] / two[2]))),
  ],
  'trig-identities/5': [
    trigList, trigList, trigList, trigList,
    (given, text) => { const all = anglesIn(text); const ends = equationIn(text, /sin|cos|tan/); const zero$ = Math.abs(ends({ x: rad(360) })) < 1e-9; return value(sum(all) + (zero$ ? 360 : 0)); },
    trigList, trigList,
    sameAs(/sin|cos/),
  ],
  'circles/3': [
    ({ ask, given: [one, x] }) => value(ask === 'angle' ? inside(one, x) : only(ints(1, 300), (other) => close(inside(one, other), x))),
    ({ ask, known: [x, y] }) => value(ask === 'angle' ? outside(x, y) : only(ints(1, 300), (n) => (ask === 'near' ? n < y && close(outside(n, y), x) : n > y && close(outside(y, n), x)))),
    ({ a, b, c, ask }) => { const x = 360 / (a + b + c); const [A, B, C] = [0, c * x, (c + a) * x].map((d) => turn(1, d)); return value({ A: angle(B, A, C), B: angle(A, B, C), C: angle(A, C, B) }[ask]); },
    ({ a, b, d }) => value(2 * find((x) => x * (x + d) - a * b, 0, 500) + d),
    ({ inside: one, out }) => { const c = [out + one / 2, 5]; return value(Math.sqrt(far([0, 0], c) ** 2 - far([out, 0], c) ** 2)); },
    ({ angle: a, r }) => value(rad(a) * r),
    ({ small, big, kind }) => { const k = kind === 'radii' ? 1 : 2; return value(2 * find((x) => Math.hypot(x, small / k) - big / k, 0, 900)); },
    ({ r, d }) => value(find((y) => Math.hypot(d / 2, y) - r, 0, 900)),
  ],
  'circles/4': [
    ({ p, t }) => value(find((r) => r + p - Math.hypot(r, t), 0, 1e4)),
    ({ a, b, c, d }) => { const o = center([-a, 0], [b, 0], [0, c]); assert.ok(close(far(o.at, [0, -d]), o.r)); return value(Math.PI * o.r ** 2); },
    ({ chord, away, other, ask }) => { const r = far([chord / 2, away], [0, 0]); return value(ask === 'distance' ? find((y) => far([other / 2, y], [0, 0]) - r, 0, 900) : 2 * find((x) => far([x, other], [0, 0]) - r, 0, 900)); },
    ({ m, n }) => value(only(ints(m + 1, 900), (x) => x * x === (x - m) * (x + n)) * 2 - m + n),
    ({ R, r, gap: g }) => value(find((x) => far([0, R], [x, r]) - R - r - g, 0, 900)),
    ({ r, chord: [k, n] }) => value(2 * Math.asin((num(k) * Math.sqrt(n)) / (2 * r)) * r),
    ({ angle: a, R, r }) => value((rad(a) * (R * R - r * r)) / 2),
    ({ out, given }) => value(only(ints(1, 359).filter((x) => 2 * (180 - given) - x > 0 && 2 * (180 - given) - x < x), (x) => close(outside(2 * (180 - given) - x, x), out) && close(180 - inside(2 * (180 - given) - x, x), given))),
  ],
  'circles/5': [
    ({ x, y, z }) => { const A = Math.acos((x * x + z * z - y * y) / (2 * x * z)); return value(((x + z - y) / 2) * Math.tan(A / 2)); },
    ({ R, r, angle: a }) => { const half = rad(a / 2); return value(2 * (R / Math.tan(half) - r / Math.tan(half)) + R * (Math.PI + 2 * half) + r * (Math.PI - 2 * half)); },
    ({ AP, PB, CD }) => { const k = find((t) => (AP + PB) * Math.cos(t) - CD, 0, Math.PI / 2); return value(Math.sqrt((AP + PB) ** 2 - ((AP - PB) * Math.sin(k)) ** 2)); },
    ({ d, tangent, ask }) => { const t = Math.acos(tangent / d); return value(tangent * (ask === 'radius' ? Math.sin(t) : Math.cos(t))); },
    ({ a, b, h }) => { const R = center([-a, 0], [a, 0], [0, h]).r; return value(R - h - Math.sqrt(R * R - b * b)); },
    ({ r, ask }) => { const c = [0, 120, 240].map((t) => turn(1, t)); const k = (2 * r) / far(c[0], c[1]); return value(r + find((z) => Math.hypot(k, z) - 2 * r, 0, 900) + (ask === 'top' ? r : 0)); },
    ({ AD, AC, AB }) => { const R = find((x) => x + AD - Math.hypot(x, AC), 0, 1e4); return value(find((x) => Math.hypot(x, AB) - R - AD, 0, 1e4)); },
    ({ a, b }) => value(find((r) => far([a, b], [r, r]) - r, 1e5, b)),
  ],
  'conics/3': [
    (given, text) => { const { h, k, a } = conic(text); return inOrder(h, k, a); },
    ({ h, m, r }) => value(zero((k) => far([h, m], [0, 0]) ** 2 - k - r * r)),
    (given, text) => { const { h, k, a } = conic(text); return value(Math.min(...ints(0, 3600).map((i) => far([h + a * Math.cos(Math.atan2(-k, -h) + rad(i / 10)), k + a * Math.sin(Math.atan2(-k, -h) + rad(i / 10))], [0, 0])))); },
    (given, text) => { const c = conic(text); return spots(...c.ends(c.c)); },
    (given, text) => value(2 * conic(text).c),
    (given, text) => { const c = conic(text); return spots(...c.ends(c.a)); },
    (given, text) => { const c = conic(text); return spots(...c.ends(c.c)); },
    (given, text) => { // the focus is where the curve is twice as wide as it is far from the vertex
      const { A, B, C, D, E } = conic(text);
      if (A) { const h = -C / (2 * A); const k = (A * h * h - E) / D; return spots([h, k - D / (4 * A)]); }
      const k = -D / (2 * B);
      return spots([(B * k * k - E) / C - C / (4 * B), k]);
    },
  ],
  'conics/4': [
    ({ ask }, text) => { const c = conic(text); return value(ask === 'axes' ? 2 * (c.a + c.b) : c.c / c.a); },
    ({ h, k, c, axis, long, way }) => foci(move(way, [h, k], -c), move(way, [h, k], c), axis === 'major' ? long / 2 : Math.hypot(long / 2, c)),
    ({ h, k, a, e, way }) => foci(move(way, [h, k], -a * read(e)), move(way, [h, k], a * read(e)), a),
    ({ h, k, a, c, way }) => foci(move(way, [h, k], -c), move(way, [h, k], c), a),
    (given, text) => { const { h, k, way, a, b } = conic(text); const m = way === 'x' ? b / a : a / b; return [m, -m].map((s) => { const c = k - s * h; return `y = ${frac(Math.abs(s)).replace(/^/, s < 0 ? '-' : '')} x ${c < 0 ? '-' : '+'} ${frac(Math.abs(c))}`; }).join(' and '); },
    ({ h, k, x, n, way }) => curve(around.map((d) => { const t = (d - 180) / 90; return way === 'y' ? [h + x * t, k + n * t * t] : [h + n * t * t, k + x * t]; })),
    ({ a, b, d, way }) => { // equally far from the point and the line
      const points = around.map((i) => { const t = (i - 180) / 20; const v = find((z) => { const p = way === 'y' ? [a + t, z] : [z, b + t]; return far(p, [a, b]) ** 2 - (z - d) ** 2; }, -1e4, 1e4); return way === 'y' ? [a + t, v] : [v, b + t]; });
      return curve(points);
    },
    ({ h, k }) => curve(around.map((d) => [h + h * Math.cos(rad(d)), k + k * Math.sin(rad(d))])),
  ],
  'conics/5': [
    ({ h, k, a, c, way }) => foci(move(way, [h, k], -c), move(way, [h, k], c), a),
    ({ know }, text) => {
      const lines = parts(text).slice(0, 2).map((t) => { const [l, r] = t.split('=').map((s) => parseExpression(s)); const f = (x, y) => l.at({ x, y }) - r.at({ x, y }); return [f(1, 0) - f(0, 0), f(0, 1) - f(0, 0), -f(0, 0)]; });
      const point = parts(text)[2].slice(1, -1).split(',').map((t) => read(t));
      const o = cross(...lines);
      const c = far(o, point);
      const t = Math.acos(Math.abs((point[0] - o[0]) * lines[0][1] - (point[1] - o[1]) * lines[0][0]) / c / Math.hypot(lines[0][0], lines[0][1]));
      const C = know === 'focus' ? c : c / Math.cos(t);
      const to = [(point[0] - o[0]) / c, (point[1] - o[1]) / c];
      return foci([o[0] - C * to[0], o[1] - C * to[1]], [o[0] + C * to[0], o[1] + C * to[1]], C * Math.cos(t));
    },
    ({ h, k, c, a, way }) => foci(move(way, [h, k], -c), move(way, [h, k], c), a),
    ({ p, d, e, way }) => curve(around.map((i) => { const r = (num(e) * (p - d)) / (1 - num(e) * Math.cos(rad(i))); const [x, y] = turn(r, i); return way === 'x' ? [p + x, y] : [y, p + x]; })),
    ({ h, k, u, v }, text) => { const c = conic(text); const at = [h + u, k + v]; assert.ok(close(far([c.h, c.k], at), c.a)); return lineText([at[0] - c.h, at[1] - c.k, (at[0] - c.h) * at[0] + (at[1] - c.k) * at[1]]); },
    ({ h, k, l }) => circle([h, k], gap([h, k], l)),
    ({ lines: [l, m], third }) => { const [p, q] = [cross(l, third), cross(m, third)]; const o = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; assert.ok(close(gap(o, l), gap(o, m))); return circle(o, gap(o, l)); },
    ({ ends }, text) => { const c = conic(text); return circle([c.h, c.k], ends === 'foci' ? c.c : c.a); },
  ],
  'statistics/3': [
    ({ set, ask }) => { const [a, b, c] = [mean(set), median(set), mode(set)]; return value(ask === 'sum' ? a + b + c : a * b * c); },
    ({ list: l, goal }) => value(find((x) => mean([...l, x, x]) - goal, 0, 500)),
    ({ set }) => value(Math.abs(median(set) - mean(set))),
    ({ set }) => value(median(set.slice((set.length + 1) / 2)) - median(set.slice(0, (set.length - 1) / 2))),
    ({ n, mean: m, high, low }) => value(Math.round(((n * m - high - low) / (n - 2) - m) * 10) / 10),
    ({ n, mean: m, t, z }) => value(ints(1, 60).filter((x) => mean([...Array(n).fill(m), ...Array(x).fill(z)]) >= t - 1e-9).length),
    ({ hits: [a, b, c, d], tries: [e, f, g, h] }) => value(Math.abs((a + b) / (e + f) - (c + d) / (g + h))),
    ({ list: l }) => value(gcdOf(...l)),
  ],
  'statistics/4': [
    ({ spot, k }) => value(only(ints(Math.max(...spot.filter(Number)) + 1, 900), (N) => { const l = spot.map((x) => (x === 'N' ? N : x)); return close(mean(l), median(l) + k); })),
    ({ f, low }) => { const l = f.flatMap((n, i) => Array(n).fill(low + i)); return value(mean(l) + median(l) + mode(l) + spread(l)); },
    ({ list: l }) => list(...ints(-2000, 2000).map((n) => n / 20).filter((x) => close(mean([...l, x]), median([...l, x])))),
    ({ m, n, a, b }) => value(Math.round(mean([...Array(m).fill(a), ...Array(n).fill(b)]) * 10) / 10),
    ({ low, high, mean: m }) => { const [x, y] = only(ints(1, 12).flatMap((a) => ints(1, 12).map((b) => [a, b])).filter(([a, b]) => gcdOf(a, b) === 1), ([a, b]) => close((a * low + b * high) / (a + b), m)); return `${x}:${y}`; },
    ({ n, mean: m, median: d }) => value(Math.max(...ints(d, n * m).filter((top) => { const h = (n - 1) / 2; return h + h * d + top <= n * m && h * d + d + h * top >= n * m; }))),
    ({ list: l }) => value(mean(l.map((x) => (x - mean(l)) ** 2))),
    ({ mean: m, median: d, mode: o, range: r }) => value(only(ints(1, 400), (x) => { const l = [o - r, x, d, o, o]; return close(mean(l), m) && median(l) === d && x > o - r && x < d; })),
  ],
  'statistics/5': [
    ({ A, B, u, d }) => value(only(ints(1, 60).flatMap((n) => { const m = A - u * (n + 1); return m >= 0 && close((n * m + A + B) / (n + 2), m + u - d) ? [n + 2] : []; }), () => true)),
    ({ list: l }) => value(sum(ints(-600, 600).filter((x) => close(mean([...l, x]), median([...l, x]))))),
    ({ hits, now, goal }) => { const bats = only(ints(hits, 2000), (b) => Math.round((1000 * hits) / b) === now); return value(ints(1, 400).find((x) => Math.round((1000 * (hits + x)) / (bats + x)) >= goal)); },
    ({ sums, ask }) => { const ages = sums.map((s) => sum(sums) / 4 - s); return value(ask === 'youngest' ? Math.min(...ages) : Math.max(...ages)); },
    ({ set }) => value(mean(set) - median(set) + mode(set) - spread(set)),
    ({ weight, p, after }) => value(find((w) => (w - weight * (1 - p / 100)) / w - after / 100, 1e-3, 1e4)),
    ({ a, b, c, n, m, goal }) => value(ints(1, 400).find((x) => (a * n + b * x + c * m) / (n + x + m) >= goal - 1e-9)),
    ({ u, v, i, j, k, l }) => value(sum(only(ints(1, 80).flatMap((a) => ints(1, 60).map((b) => [a, b])), ([a, b]) => b !== j && close((a + i) / (b - j), u.n / u.d) && close((a - k) / (b + l), v.n / v.d)))),
  ],
};

const groups = (n) => divisors(n).flatMap((a) => divisors(n).filter((b) => b > a && n / a / b > b && Number.isInteger(n / a / b)).map((b) => [a, b, n / a / b]));
const primes = (n) => divisors(n).length === 2;

export const ANSWERS_5 = {
  'algebraic-fractions/3': [
    () => only(ints(1, 99), (n) => close(3 / n + 1 / (2 * n), 1 / 2)),
    () => { const top = (k) => Math.max(...k); return `${ints(1, 999).find((n) => [10, 15, 4].every((d) => n % d === 0))}x^${top([2, 6, 3])}y^${top([5, 3, 1])}z^${top([0, 2, 8])}`; },
  ],
  'algebraic-fractions/4': [
    () => { const n = only(ints(1, 99), (x) => close((x + 7) / (2 * x + 1 + 7), 5 / 8)); return `${n}/${2 * n + 1}`; },
    () => frac([2, 2, 2, 2].reduce((x, n) => n + 1 / x, 3)),
  ],
  'algebraic-fractions/5': [
    () => { const [r2, r3, r5] = [2, 3, 5].map(Math.sqrt); assert.ok(close(12 / (r2 + r3 + r5), 3 * r2 + 2 * r3 - Math.sqrt(30))); return '3√2 + 2√3 - √30'; },
    () => ints(5, 900).filter((x) => { const u = Math.sqrt(x - 5); return u !== 2 && u !== 5 && Math.abs(5 / (u - 2) + 6 / (u - 5) + 15 / (u + 2) + 9 / (u + 5)) < 1e-9; }).join(' or '),
  ],
  'trig-identities/3': [
    () => { assert.ok(close(50 * Math.sin(rad(45)), 25 * Math.sqrt(2))); return '25√2'; },
    () => ints(0, 359).filter((x) => close(Math.cos(rad(25)), Math.sin(rad(x)))).join(' and '),
  ],
  'trig-identities/4': [
    () => frac(sum(ints(1, 9).map((k) => Math.sin(rad(10 * k)) ** 2))),
    () => { const R = 180 - deg(Math.asin((12 * Math.sqrt(2) * Math.sin(rad(30))) / 12)); return frac(180 - 30 - R, 1); },
  ],
  'trig-identities/5': [
    () => { assert.ok(close(sum(ints(1, 1995).map((k) => Math.sin((k * Math.PI) / 6))), (3 + Math.sqrt(3)) / 2)); return '(3 + √3)/2'; },
    () => sum(ints(0, 359).filter((x) => x % 180 && Math.abs((Math.cos(rad(x)) * Math.cos(rad(x))) / Math.sin(rad(x)) + Math.cos(rad(x)) / Math.sin(rad(x)) - Math.cos(rad(x)) - 1) < 1e-9)),
  ],
  'circles/3': [
    () => `${2 * 33 - 2 * 30}π`,
    () => { const p = [[0, 0], [12, 0], turn(12, 60)]; const big = center(...p); assert.ok(close(big.r - big.at[1], 2 * Math.sqrt(3))); return '2√3'; },
  ],
  'circles/4': [
    () => { assert.ok(close(12 - find((y) => Math.hypot(8, y) - 12, 0, 50), 12 - 4 * Math.sqrt(5))); return '12 - 4√5'; },
    () => `${frac((180 / 12 - 180 / 20) / 2)}/π`,
  ],
  'circles/5': [
    () => { const r = find((x) => deg(Math.atan(x / 12)) - 30, 0, 90); assert.ok(close(Math.hypot(12, r) - r, 4 * Math.sqrt(3))); return '4√3'; },
    () => (2 * Math.PI * (Math.hypot(1.5, 1.5) + 1.5)).toFixed(1),
  ],
  'conics/3': [
    () => `x^2 + y^2 = ${Math.max(...[[3, 8], [-7, 5], [6, -6]].map(([x, y]) => x * x + y * y))}`,
    () => { const [h, k] = [-2 - 3, 5 - 2]; assert.ok(close(far([-2, 5], [0, 0]) ** 2 - 20, 9)); assert.ok(close(h * h + k * k - 9, 25)); return -2 * h - 2 * k; },
  ],
  'conics/4': [
    () => sum(ints(1, 49).filter((r) => Number.isInteger(Math.sqrt(2500 - r * r)))),
    () => { const r = Math.sqrt(64 + 16 + 1); return 2 * ((r * r) / 3 / r); },
  ],
  'conics/5': [
    () => '(y-5)^2 = 12(x+5) and (y-5)^2 = -12(x-1)',
    () => `x^2/${18 / 2} - (y-9)^2/${9 ** 2} = 1`,
  ],
  'statistics/3': [
    () => (parseInt('324', 5) * parseInt('23', 5)).toString(5),
    () => { const all = groups(36); assert.equal(all.length, 4); const l = all.flat(); return frac(mean(l) + median(l) + mode(l)); },
  ],
  'statistics/4': [
    () => { const a = ints(1, 93).filter((x) => primes(x) && primes(188 - x)).at(-1); return `(${a}, ${188 - a})`; },
    () => ints(1, 99).filter((n) => 100 / gcdOf(n, 100) === 20).length,
  ],
  'statistics/5': [
    () => ints(1, 999).filter((n) => n.toString(6).length === 3 && n.toString(9).length === 3).length,
    () => '2n + 2m',
  ],
};
