// The answers of the new Meet 3 problems, worked out again a different way. math-meet-new.test.js uses them.
import { ints, sum, near, divisors, prime, gcdOf, only, frac, zero, solve } from './math-meet-new-kit.js';

const pick = (...lists) => lists.reduce((all, list) => all.flatMap((head) => list.map((x) => [...head, x])), [[]]);
const groups = (list, k) => (k === 0 ? [[]] : list.flatMap((x, i) => groups(list.slice(i + 1), k - 1).map((rest) => [x, ...rest])));
const num = (t) => String(t).split('/').map(Number).reduce((a, b) => a / b);
const say = (x) => (x < -1e-9 ? `-${frac(-x)}` : frac(Math.abs(x)));
const or = (list) => list.map(say).join(' or ');
const part = (list, works) => frac(list.filter(works).length / list.length);
const close = (a, b) => Math.abs(a - b) < 1e-9;
const SUITS = ints(0, 51).map((n) => [n % 4, Math.floor(n / 4)]); // [suit, value]
/** Draws k things one at a time without putting any back: the chance that the numbers of each kind pass. */
const drawing = (counts, k, works, got = counts.map(() => 0)) => {
  if (k === 0) return Number(works(got));
  const left = counts.map((c, i) => c - got[i]);
  return sum(left.map((c, i) => (c ? (c / sum(left)) * drawing(counts, k - 1, works, got.map((g, j) => g + (i === j))) : 0)));
};
/** The chance of at least k in n tries. */
const atLeast = (p, n, k) => (k <= 0 ? 1 : n === 0 ? 0 : p * atLeast(p, n - 1, k - 1) + (1 - p) * atLeast(p, n - 1, k));
/** The chance to get a wins before the other side gets b. */
const race = (p, a, b) => (a === 0 ? 1 : b === 0 ? 0 : p * race(p, a - 1, b) + (1 - p) * race(p, a, b - 1));
/** c√n with the squares taken out, from its square. */
const rootOf = (squared) => {
  const [n, d] = frac(squared).split('/').map(Number);
  const inside = n * (d ?? 1);
  const out = Math.max(...ints(1, Math.floor(Math.sqrt(inside))).filter((c) => inside % (c * c) === 0));
  const rest = inside / (out * out);
  const [top, bottom] = [...frac(out / (d ?? 1)).split('/'), ''];
  return rest === 1 ? frac(out / (d ?? 1)) : `${top}√${rest}${bottom ? `/${bottom}` : ''}`;
};

// Geometry with coordinates.
const rad = (d) => (d * Math.PI) / 180;
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const angle = (a, o, b) => { const t = Math.abs(Math.atan2(a[1] - o[1], a[0] - o[0]) - Math.atan2(b[1] - o[1], b[0] - o[0])) * (180 / Math.PI); return Math.min(t, 360 - t); };
const meet = (a, b, c, d) => { // where two lines cross
  const [t] = solve([[b[0] - a[0], c[0] - d[0]], [b[1] - a[1], c[1] - d[1]]], [c[0] - a[0], c[1] - a[1]]);
  return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
};
const around = (n, r = 1) => ints(0, n - 1).map((i) => [r * Math.cos((2 * Math.PI * i) / n), r * Math.sin((2 * Math.PI * i) / n)]);
const perimeter = (p) => sum(p.map((a, i) => far(a, p[(i + 1) % p.length])));
const area = (p) => Math.abs(sum(p.map((a, i) => { const b = p[(i + 1) % p.length]; return a[0] * b[1] - a[1] * b[0]; }))) / 2;
const inside = (n) => ((n - 2) * 180) / n;
/** Joins every pair of corners, and takes out the sides. */
const diagonals = (n) => groups(ints(1, n), 2).filter(([a, b]) => b - a > 1 && b - a < n - 1).length;
const sidesOf = (count) => only(ints(4, 80), (n) => (n * n - 3 * n) / 2 === count);

// Complex numbers as [real, i part], with decimals.
const C = (a, b = 0) => [a, b];
const plus = (...l) => l.reduce(([a, b], [c, d]) => [a + c, b + d]);
const times = (...l) => l.reduce(([a, b], [c, d]) => [a * c - b * d, a * d + b * c]);
const scale = (k, [a, b]) => [k * a, k * b];
const over = (x, [c, d]) => scale(1 / (c * c + d * d), times(x, [c, -d]));
const size = ([a, b]) => Math.hypot(a, b);
const power = (x, n) => ints(1, n).reduce((z) => times(z, x), C(1));
const sqrt = (z) => { const [r, t] = [Math.sqrt(size(z)), Math.atan2(z[1], z[0]) / 2]; return [r * Math.cos(t), r * Math.sin(t)]; };
const cx = ([a, b]) => (Math.abs(b) < 1e-7 ? say(a) : `${say(a)} ${b < 0 ? '-' : '+'} ${frac(Math.abs(b))}i`);
const cxs = (list) => list.map(cx).join(', ');
const quadratic = (b, c) => { const r = sqrt(plus(times(b, b), scale(-4, c))); return [1, -1].map((s) => scale(0.5, plus(scale(-1, b), scale(s, r)))); };
const at = (list, x) => list.reduce((total, c) => plus(times(total, x), C(c)), C(0));
/** Every root of a polynomial, closing in on all of them at once. */
const rootsOf = (list) => {
  const n = list.length - 1;
  let z = ints(1, n).map((i) => power([0.4, 0.9], i));
  for (let round = 0; round < 400; round += 1) z = z.map((x, i) => plus(x, scale(-1, over(at(list, x), z.reduce((p, y, j) => (i === j ? p : times(p, plus(x, scale(-1, y)))), C(list[0]))))));
  return z.map(([a, b]) => [Math.round(a * 1e8) / 1e8, Math.round(b * 1e8) / 1e8]);
};
const expand = (...list) => list.reduce((a, b) => { const out = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { out[i + j] += x * y; })); return out; });
const fromRoots = (...roots) => roots.reduce((list, r) => [...list, C(0)].map((c, i) => plus(c, i ? scale(-1, times(list[i - 1], r)) : C(0))), [C(1)]).map(([a]) => a);

export const CHECKS_3 = {
  'probability/3': [
    ({ red, white, blue, order }) => { const box = [...Array(red).fill('red'), ...Array(white).fill('white'), ...Array(blue).fill('blue')]; let [all, ok] = [0, 0]; box.forEach((a, i) => box.forEach((b, j) => box.forEach((c, k) => { if (i !== j && j !== k && i !== k) { all += 1; ok += [a, b, c].join() === order.join(); } }))); return frac(ok / all); },
    ({ n, k, kind }) => part(pick(...Array(n).fill([0, 1])), (f) => (kind === 'exactly' ? sum(f) === k : sum(f) >= k)),
    ({ n, m, kind }) => part(ints(1, n), (x) => ({ prime: prime(x), multiple: Number.isInteger(x / m), digit: x % 10 === m || Math.floor(x / 10) === m })[kind]),
    ({ nickels, dimes, quarters, least }) => part(groups([...Array(nickels).fill(5), ...Array(dimes).fill(10), ...Array(quarters).fill(25)], 2), (p) => sum(p) >= least),
    ({ kind, v }) => part(ints(0, 35).map((i) => [1 + (i % 6), 1 + Math.floor(i / 6)]), ([a, b]) => ({ sum: a + b === v, least: a + b >= v, product: a * b === v, apart: a === b + v || b === a + v })[kind]),
    ({ a, b, c }) => `${pick(ints(1, 10), ints(1, 10), ints(1, 10)).filter(([x, y, z]) => 10 * x <= a && 10 * y <= b && 10 * z > c).length / 1000}`,
    ({ n, w, k }) => frac(drawing([w, n - w], k, ([x]) => x === k)),
    ({ g1, b1, g2, b2, who, room }) => part([...Array(g1).fill('girl1'), ...Array(b1).fill('boy1'), ...Array(g2).fill('girl2'), ...Array(b2).fill('boy2')].filter((x) => x.startsWith(who)), (x) => x.endsWith(room)),
  ],
  'probability/4': [
    ({ a, b, c, x, y, z }) => frac(drawing([a, b, c], x + y + z, (g) => g.join() === [x, y, z].join())),
    ({ p, n, k }) => frac(atLeast(num(p), n, k)),
    ({ green, blue, red, yellow }) => frac(drawing([green, blue, red, yellow], 2, (g) => g.includes(2))),
    ({ list, ask, h }) => part(pick(list, list, list).filter((d) => new Set(d).size === 3).map(([a, b, c]) => 100 * a + 10 * b + c), (n) => ({ even: n % 2 === 0, odd: n % 2 === 1, more: n > h * 100, less: n < h * 100 })[ask]),
    ({ bought, percents, ask, which }) => { const chance = bought.map((n, i) => (n / sum(bought)) * (ask === 'bad' ? percents[i] : 100 - percents[i])); return frac(chance[which] / sum(chance)); },
    ({ n, m }) => part(ints(1, n), (x) => gcdOf(x, m) > 1),
    ({ x, y, ask }) => frac(ask === 'ahead' ? race(0.5, x, y) : race(0.5, y, x)),
    ({ word, k }) => part(groups([...word], k), (g) => new Set(g).size === k - 1),
  ],
  'probability/5': [
    ({ t, loaded, s }) => { const die = ints(1, 6).flatMap((f) => Array(loaded.includes(f) ? t : 1).fill(f)); return part(pick(die, die), ([a, b]) => a + b === s); },
    ({ n, k, m, end }) => part(groups(ints(1, n), k), (g) => (end === 'smallest' ? g[1] : g.at(-2)) === m),
    ({ rows }) => frac(sum(rows.map(([g, o]) => g / (g + o))) / rows.length),
    ({ n, m }) => { const go = (left, used) => (left === 0 ? 0 : used / m + ((m - used) / m) * go(left - 1, used + 1)); return frac(go(n, 0)); },
    ({ best, ahead, p, ask }) => { const need = Math.ceil(best / 2); return frac(ask === 'ahead' ? race(1 - num(p), need - ahead, need) : race(num(p), need, need - ahead)); },
    ({ a, b, k }) => frac(drawing([a, b], k, ([x, y]) => x > y)),
    ({ low, high, x, y }) => part(ints(low, high), (n) => (n % x === 0) !== (n % y === 0)),
    ({ one, two, both }) => { const n = only(ints(1, 900), (t) => near(t * (1 - num(one)) + t * (1 - num(two)), both)); return `(${n - both}, ${Math.round(n - n * num(one))}, ${Math.round(n - n * num(two))})`; },
  ],
  'exponents/3': [
    ({ b, a, k, c, d }) => say(zero((x) => Math.log(b) * (x + a) - Math.log(b ** k) * (c * x + d))),
    ({ a, b, c, d, k }) => { const f = (x, y) => Math.log2(((x ** a * y ** b) / (x ** -c * y ** d)) ** k); return `${Math.round(f(2, 1) + f(1, 2))}`; },
    ({ big, p, k, small, sign }) => { const v = (Math.sqrt(big) + (sign * p) / Math.sqrt(k) - Math.sqrt(1 / small)) / Math.sqrt(k); const [n, d] = say(v).split('/'); return `${n}√${k}${d ? `/${d}` : ''}`; },
    ({ b, i, j, k, l, m, n }) => `${only(ints(1, 99), (x) => BigInt(b) ** BigInt(x) * BigInt(b ** k) ** BigInt(n) === BigInt(b ** i) ** BigInt(l) * BigInt(b ** j) ** BigInt(m))}`,
    ({ top, bottom, m, n, sign }) => frac((top / bottom) ** ((sign * m) / n)),
    ({ bases, k }) => `${only(ints(2, 400), (A) => BigInt(A) ** BigInt(2 * k) === bases.reduce((t, x) => t * BigInt(x) ** BigInt(k), 1n))}`,
    ({ big, n, m }) => `${only(ints(1, 200), (x) => x ** n * m === big)}`,
    ({ a, b, k }) => { const r = Math.sqrt(k); const v = (a / r + r) / (b / r + 1); const c = only(ints(-200, 200), (x) => close(v - x * r, Math.round(v - x * r))); return `${Math.round(v - c * r)} ${c < 0 ? '-' : '+'} ${Math.abs(c)}√${k}`; },
  ],
  'exponents/4': [
    ({ bases, es }) => { const P = bases.map((x, i) => BigInt(x) ** BigInt(es[i])); let n = (P[0] * P[1] * P[2]) / P[3]; let count = 0; for (const f of [2n, 3n]) while (n % f === 0n) { n /= f; count += 1; } return n === 1n ? `${count}` : ''; },
    ({ b, ns, ms }) => frac(sum(ms.map((m, i) => Math.log((b ** m) ** (1 / ns[i])) / Math.log(b)))),
    ({ a, b, c }) => `${only(ints(b, 400), (x) => near(Math.sqrt(x + a) + Math.sqrt(x - b), c))}`,
    ({ a, b, c }) => `${only(ints(-200, 200), (x) => a * x + b >= 0 && near(Math.sqrt(a * x + b), x - c))}`,
    ({ b, i, j, p, m }) => or(ints(-30, 30).filter((x) => near(Math.log(1 / b ** i) * (x * x + p * x), m * Math.log(1 / b ** j)))),
    ({ parts }) => `${Math.round(parts.reduce((t, [x, m, n]) => t * x ** (m / n), 1))}`,
    ({ A, B, kind }) => { const s = kind === 'plus' ? 1 : -1; const v = Math.sqrt(A + s * Math.sqrt(4 * B)); const [x, y] = only(pick(ints(1, 30), ints(1, 30)).filter(([a, b]) => a > b), ([a, b]) => close(Math.sqrt(a) + s * Math.sqrt(b), v)); return `√${x} ${s > 0 ? '+' : '-'} √${y}`; },
    ({ p, s, i, j, k, l }) => { const isInt = (x) => close(x, Math.round(x)); const n = ints(1, 60).find((t) => isInt((t * i) / p + (t * k) / s) && isInt((t * j) / p + (t * l) / s)); return `${Math.round(n + (n * (i + j)) / p + (n * (k + l)) / s)}`; },
  ],
  'exponents/5': [
    ({ b, t, mid, last }) => or(ints(-8, 8).filter((x) => Math.abs(b ** (2 * x + t) - mid * b ** x + last) < 1e-9)),
    ({ a, b, c, d, e }) => or(ints(-80, 80).filter((x) => a * x + b >= 0 && c * x + d >= 0 && close(Math.sqrt(a * x + b) - Math.sqrt(c * x + d), e))),
    ({ n, k, kind }) => { let x = Math.sqrt(n); for (let i = 0; i < 4000; i += 1) x = Math.sqrt(kind === 'plus' ? n + k * x : n - k * x); return `${Math.round(x)}`; },
    ({ n, quad: [a, b, c] }) => or([...new Set(pick([1, 2, 3], ints(-15, 15)).filter(([t, p]) => p).map(([t, p]) => p / t))].filter((u) => close(a * u * u + b * u + c, 0)).map((u) => ints(1, n).reduce((v) => v * u, 1))),
    ({ base, up }) => or(ints(-30, 30).filter((x) => { const [u, v] = [base, up].map((l) => l.reduce((t, c) => t * x + c, 0)); return u !== 0 && u ** v === 1; })),
    ({ powers }) => [...'ABCDE'].map((l, i) => [l, BigInt(powers[i][0]) ** BigInt(powers[i][1])]).sort((x, y) => (x[1] < y[1] ? -1 : 1)).map(([l]) => l).join(''),
    ({ b, c, N, part: p }) => `${Math.round(b ** (Math.log(N) / Math.log(b) / p - c))}`,
    ({ low, high, s }) => { let total = 0; for (let n = low; n < high; n += s) total += 1 / (Math.sqrt(n) + Math.sqrt(n + s)); return frac(total); },
  ],
  'angles/3': [
    ({ kind, count, k }) => `${only(ints(4, 40), (n) => diagonals(n) === (kind === 'count' ? count : num(k) * n))}`,
    ({ m, c }) => `${only(ints(3, 400), (n) => near(inside(n), (m * 360) / n + c))}`,
    ({ sides, list }) => say((sum(ints(1, sides - 2).map(() => 180)) * (Math.min(...list) + Math.max(...list))) / sum(list)),
    ({ k, c }) => `${only(ints(1, 89), (x) => 180 - x === k * (90 - x) + c)}`,
    ({ list }) => `${360 - sum(list.map((a) => 180 - a))}`,
    ({ a, b, ask }) => { const [A, B] = [[0, 2], [1 / Math.tan(rad(a)), 1]]; const bottom = [B[0] - 1 / Math.tan(rad(b)), 0]; return `${Math.round(ask === 'bottom' ? angle(B, bottom, [99, 0]) : angle(A, B, bottom))}`; },
    ({ a, b }) => { const [CC, D] = [95, 265 - a - b]; return frac(180 - CC / 2 - D / 2); },
    ({ B, ask }) => { const [c, a] = [[0, 0], [1, 0]]; const top = [0, Math.tan(rad(B))]; const t = 1 / far(a, top); const d = [1 - t, t * top[1]]; return `${Math.round(ask === 'ACD' ? angle(top, c, d) : angle(a, d, c))}`; },
  ],
  'angles/4': [
    ({ n, side }) => `${side * only(ints(3, 200), (k) => near(inside(k), inside(n)))}`,
    ({ n, ask }) => (ask === 'angle' ? `${inside(sidesOf(diagonals(n)))}` : ask === 'sum' ? `${180 * sidesOf(diagonals(n)) - 360}` : `${diagonals(n)}`),
    ({ a, b, list }) => { const one = only(ints(1, 200), (x) => a + b + sum(list.map((p) => p * x)) === 540); return `${Math.max(...list) * one}`; },
    ({ A, ask }) => { const base = (180 - A) / 2; const t = base / 3; const [B, CC] = [[0, 0], [1, 0]]; const O = meet(B, [1, Math.tan(rad(t))], CC, [0, Math.tan(rad(base - t))]); return `${ask === 'BOC' ? Math.round(angle(B, O, CC)) : A}`; },
    ({ s, ask }) => { const o = around(8); const wide = Math.max(...o.map(([x, y]) => x * Math.cos(Math.PI / 8) + y * Math.sin(Math.PI / 8))) * 2; const v = (ask === 'side' ? far(o[0], o[1]) : perimeter(o)) * (s / wide); const k = only(ints(1, 900), (n) => close(n * Math.SQRT2 - n, v)); return `${k}√2 - ${k}`; },
    ({ AD, DB, known, ask }) => `${only(ints(1, 400), (x) => (ask === 'BC' ? AD * x === known * (AD + DB) : AD * known === x * (AD + DB)))}`,
    ({ p, s, perimeter: all }) => { const k = all / 4 / Math.hypot(p, s); const c = [[p * k, 0], [0, s * k], [-p * k, 0], [0, -s * k]]; return `${Math.round(perimeter(c.map((a, i) => { const b = c[(i + 1) % 4]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; })))}`; },
    ({ r, list }) => { let turn = 0; const corners = list.map((t, i) => { turn += Math.atan(t / r) + (i ? Math.atan(list[i - 1] / r) : 0); const d = Math.hypot(t, r); return [d * Math.cos(turn), d * Math.sin(turn)]; }); return frac(Math.round(area(corners) * 1e6) / 1e6); },
  ],
  'angles/5': [
    ({ k, rise, ask }) => { const n = only(ints(3, 400), (t) => near(inside(t + k) - inside(t), rise)); return ask === 'sides' ? `${n}` : frac(inside(n + k)); },
    ({ n, m }) => `${diagonals(only(ints(3, 200), (k) => near(inside(k), inside(n))) + m)}`,
    ({ m, gap, ask }) => { const [a, b] = only(pick(ints(3, 400), ints(3, 400)), ([x, y]) => y === m * x && near(inside(y) - inside(x), gap)); return `${ask === 'more' ? b : a}`; },
    ({ count, ask }) => { const n = sidesOf(count); const [i, e] = [inside(n), 180 - inside(n)]; return frac(ask === 'difference' ? i - e : i / e); },
    ({ a, b }) => { const [A, B, CC, D] = [[0, 0], [(b - a) / 2, 7], [(b + a) / 2, 7], [b, 0]]; const P = meet(A, CC, B, D); const level = [P[0] + 1, P[1]]; return frac(far(meet(A, B, P, level), meet(CC, D, P, level))); },
    ({ x, y }) => { const [a, b] = [x / 2, y / 2]; const t = (a * a) / (a * a + b * b); return frac(Math.hypot(a - a * t, b * t)); },
    ({ P, t }) => { let h = around(6, P / 6); for (let i = 0; i < t; i += 1) h = h.map((_, j) => meet(h[j], h[(j + 2) % 6], h[(j + 1) % 6], h[(j + 3) % 6])); return rootOf(perimeter(h) ** 2); },
    ({ s, ask }) => { const o = around(8, s / 2 / Math.sin(Math.PI / 8)); const d = far(o[0], o[{ shortest: 2, middle: 3, longest: 4 }[ask]]); return only([[`${s}√(2 + √2)`, s * Math.sqrt(2 + Math.SQRT2)], [`${s} + ${s}√2`, s + s * Math.SQRT2], [`${s}√(4 + 2√2)`, s * Math.sqrt(4 + 2 * Math.SQRT2)]], ([, v]) => close(v, d))[0]; },
  ],
  'complex/3': [
    ({ a, b, c, d, ask }) => { const [A, B] = times([a, b], [c, d]); return `${ask === 'sum' ? A + B : A - B}`; },
    ({ a, b, c, d }) => { const [x, y] = solve([[c, -d], [d, c]], [a, b]); return cx([x, y]); },
    ({ a, b, c, d, e, f }) => cx(plus([a, b], times([-c, -d], [e, f]))),
    ({ p, s, a, b, c, d }) => { const [u, v] = times([a, b], [c, d]); return cx([zero((x) => p * x - u), zero((y) => p * y + s - v)]); },
    ({ a, b, c, d, sign }) => `${Math.round(size([a, b]) ** 2 + sign * size([c, d]) ** 2)}`,
    ({ a, b, p, s }) => cx(at([1, 0, p, s], [a, b])),
    ({ a, b, ask }) => { const [x, y] = solve([[a, -b], [b, a]], [1, 0]); return cx([x, ask === 'reciprocal' ? y : -y]); },
    ({ a, b, c, d, sign }) => cx(plus(times([a, b], [a, b]), scale(sign, times([a, b], [c, d])))),
  ],
  'complex/4': [
    ({ a, b, c, d, e, f }) => `(${solve([[a, c], [b, d]], [e, f]).map(Math.round).join(', ')})`,
    ({ a, b, c, d, e }) => cx(solve([[a, -b], [b, a]], [-c, e - d])),
    ({ a, b, c, d, m, n, p, s }) => { const I = (k) => power([0, 1], k); return cx(over(plus(scale(a, I(m)), scale(b, I(n))), plus(scale(c, I(p)), scale(d, I(s))))); },
    ({ b, c }) => cxs(quadratic([0, -b], [c, 0])),
    ({ a, sign, lead, n }) => cx(power([a * lead, a * sign], n)),
    ({ nums, kind }) => rootOf(size({ product: () => times(nums[0], nums[1]), quotient: () => over(nums[0], nums[1]), both: () => over(times(nums[0], nums[1]), nums[2]) }[kind]()) ** 2),
    ({ a, b, c, d, e, f, g, h, sign }) => cx(over(plus(times([a, b], [g, h]), scale(sign, times([e, f], [c, d]))), times([c, d], [g, h]))),
    ({ r, a, b }) => { const P = fromRoots([r, 0], [a, b], [a, -b]); return `x^3${[2, 1, 0].map((e, i) => (P[i + 1] ? ` ${P[i + 1] < 0 ? '-' : '+'} ${Math.abs(P[i + 1]) === 1 && e ? '' : Math.abs(P[i + 1])}${['', 'x', 'x^2'][e]}` : '')).join('')}`; },
  ],
  'complex/5': [
    ({ P }) => cxs(rootsOf(P).filter(([, b]) => Math.abs(b) > 1e-6)),
    ({ P, a, b }) => cxs(rootsOf(P).filter(([x, y]) => Math.hypot(x - a, y - b) > 1e-5)),
    ({ A, B }) => { const r = sqrt([A, B]).map((x) => Math.round(x * 1e8) / 1e8); return cxs([r, scale(-1, r)]); },
    ({ k, c0, m }) => { const a = c0 / (k * k); return `${m ** 3 + a * m ** 2 + k * k * m + c0}`; },
    ({ base, n }) => { const z = power([base[0], base[1] * Math.sqrt(3)], n); const [x, y] = [Math.round(z[0]), Math.round(z[1] / Math.sqrt(3))]; return y ? `${x} ${y < 0 ? '-' : '+'} ${Math.abs(y)}√3i` : `${x}`; },
    ({ first, step, count, kind }) => { const all = ints(0, count - 1).map((i) => power([0, 1], first + step * i)); return cx(kind === 'sum' ? plus(...all) : times(...all)); },
    ({ k, A, B }) => cxs(quadratic([k, 0], [-A, -B]).map((z) => z.map((x) => Math.round(x * 1e6) / 1e6))),
    ({ r, t, a, b, ask }) => { const P = fromRoots([r / t, 0], [a, b], [a, -b]); const m = ints(1, 12).find((k) => P.every((x) => close(x * k, Math.round(x * k)))); const all = P.map((x) => Math.round(x * m)); return `${ask === 'sum' ? sum(all) : all.reduce((x, y) => x * y, 1)}`; },
  ],
  'percent/3': [
    ({ price, rise, down }) => (price + (price * rise) / 100 - ((price + (price * rise) / 100) * down) / 100).toFixed(2),
    ({ x, p, y, s }) => { const N = only(ints(1, 9999), (n) => p * n === 100 * x); const M = only(ints(1, 9999), (n) => s * n === 100 * y); return frac((N / M) * 100); },
    ({ paid, off, tax }) => `${only(ints(1, 200), (p) => near((p - (p * off) / 100) * (100 + tax), paid * 100))}`,
    ({ list, rise }) => `${only(ints(0, 100), (x) => near((sum(list) + x) / (list.length + 1), sum(list) / list.length + rise))}`,
    ({ a, b, c }) => { let price = 1000; for (const x of [a, b, c]) price -= (price * x) / 100; return `${Number(((1000 - price) / 10).toFixed(5))}`; },
    ({ boys, girls, p }) => `${only(ints(0, girls), (x) => near((girls - x) / (girls - x + boys), p / 100))}`,
    ({ one, two }) => frac((num(one) / num(two)) * 100),
    ({ p, s, walk }) => `${only(ints(1, 2000), (n) => near((n * p) / 100 + (n * s) / 100 + walk, n))}`,
  ],
  'percent/4': [
    ({ a, cut, b, end }) => `${only(ints(1, 100).map((n) => n * 100), (p) => { const x = p - (p * a) / 100 - cut; return near(x - (x * b) / 100, end); })}`,
    ({ total, p, s, g, ask }) => { const sophs = total * (1 - p / 100) * (s / 100); return `${Math.round(ask === 'do' ? sophs * (g / 100) : sophs - sophs * (g / 100))}`; },
    ({ a, c }) => { const B = 700; return (((B - (B * a) / 100) / (B + (B * c) / 100)) * 100).toFixed(2); },
    ({ b, texts }) => { const value = (t) => [...t].reduce((n, d) => n * b + Number(d), 0); const n = value(texts[0]) + value(texts[1]) - value(texts[2]); return only(pick(ints(1, b - 1), ints(0, b - 1), ints(0, b - 1)), (d) => value(d.join('')) === n).join(''); },
    ({ N, d }) => `${only(ints(Math.max(...d) + 1, 60), (x) => d.reduce((n, k) => n * x + k, 0) === N)}`,
    ({ N }) => `${divisors(N).length}`,
    ({ total, low, high, earned }) => `${only(ints(0, total / 500).map((n) => n * 500), (x) => near(x * low + (total - x) * high, earned * 100))}`,
    ({ p, goal }) => { let [left, n] = [100, 0]; while (100 - left <= goal) { left -= (left * p) / 100; n += 1; } return `${n}`; },
  ],
  'percent/5': [
    ({ amount, from, to, strong }) => `${only(ints(1, 500), (x) => near((amount * from + x * strong) / (amount + x), to))}`,
    ({ p, s }) => { const A = 640; const [B, c] = [A - (A * p) / 100, A - (A * s) / 100]; return `${Number(((c / B - 1) * 100).toFixed(4))}`; },
    ({ list, short }) => `${ints(1, 99999).find((n) => list.every((m) => n % m === m - short))}`,
    ({ list }) => `${list.reduce((t, [x, e]) => t + BigInt(x) ** BigInt(e), 0n) % 10n}`,
    ({ n, pass, fail, mean }) => `${only(ints(0, n), (p) => p * pass + (n - p) * fail === mean * n)}`,
    ({ p, s }) => divisors(p).filter((x) => x * x < p).map((x) => [x, p / x]).filter(([x, y]) => gcdOf(x, y) + p / gcdOf(x, y) === s).map((t) => `(${t.join(', ')})`).join(', '),
    ({ p, one, s, two, end }) => `${only(ints(1, 700), (n) => { const left = n - (n * p) / 100 - one; return near(left - (left * s) / 100 - two, end); })}`,
    ({ money, r1, y1, r2, y2 }) => { let m = money; for (let i = 0; i < y1; i += 1) m += (m * r1) / 100; for (let i = 0; i < y2; i += 1) m += (m * r2) / 100; return m.toFixed(2); },
  ],
};

export const ANSWERS_3 = {
  'probability/3': [
    () => part(groups(SUITS, 2), (g) => g.some(([, v]) => v === 0) && g.some(([, v]) => v >= 10)),
    () => { const A = [12, 15, 21, 30, 34, 38]; const mean = (l) => sum(l) / l.length; return mean(A.filter((x) => x > mean(A))) - mean(A.filter((x) => x < mean(A))); },
  ],
  'probability/4': [() => part(groups(SUITS, 3), (g) => new Set(g.map(([s]) => s % 2)).size === 1), () => only(ints(1, 12), (r) => r * r * (1 + 3 + 5) === 144)],
  'probability/5': [
    () => part(pick(...Array(4).fill([0, 1, 2, 3])), (g) => [0, 1, 2, 3].some((s) => g.filter((x) => x === s).length === 3)),
    () => part(pick(...Array(5).fill(ints(1, 6))), ([a, b, c, d, e]) => a < 5 && b % 2 && c < 5 && d % 2 && e > 4),
  ],
  'exponents/3': [() => String(2n ** 12n * 5n ** 9n).length, () => Math.round(Math.sqrt(12 - 6 / (5 - 4 / (3 - 5 / 3))))],
  'exponents/4': [() => frac(only(ints(-20, 40).map((n) => n / 12), (x) => near(9 ** x + 9 ** (x + 1), 270))), () => Math.round((2 ** 4.5 + 16 + 2 ** 3.5 + 8) / (1 + Math.SQRT2))],
  'exponents/5': [() => rootOf((Math.sqrt(9 - 4 * Math.sqrt(5)) + Math.sqrt(9 + 4 * Math.sqrt(5))) ** 2), () => only(ints(1, 400), (x) => near(Math.sqrt(x + 5) + Math.sqrt(2 * x - 1), (3 * x + 4) / Math.sqrt(2 * x - 1)))],
  'angles/3': [() => Math.max(...[4, 7, 10].map((s) => (28 / s) * 21)), () => groups(ints(1, 31), 2).length / 31],
  'angles/4': [() => perimeter([[-6, 0], [0, 8], [15, 0], [0, -8]]), () => Math.max(...pick([110, 70], [65, 115]).map(([a, b]) => Math.min(Math.abs(a - b), 180 - Math.abs(a - b))))],
  'angles/5': [
    () => only(ints(1, 29), (x) => { // walks out along the two rays
      const up = (r) => [r * Math.cos(rad(x)), r * Math.sin(rad(x))];
      const AC = 2 * Math.cos(rad(x)); const AD = 2 * AC * Math.cos(rad(x)) - 1; const AE = 2 * AD * Math.cos(rad(x)) - AC;
      return Math.abs(angle([AE, 0], up(AD), up(AD + 1)) - 84) < 1e-6;
    }),
    () => { const x = zero((t) => 0.75 * t + 10 - (2 * t - 15)); return x + 3 + 2 * (2 * x - 15); },
  ],
  'complex/3': [() => { const r = quadratic([-4, -6], [-5, 12]); return near(r[0][0], r[1][0]) && near(r[0][1], r[1][1]) ? cx(r[0]) : ''; }, () => '√5i, -√5i'],
  'complex/4': [() => { const [a, b] = [[1 / 3, 1], [1 / 3, -1]]; return Math.round(times(a, b)[0] * 9) === 10 ? say(-9 * plus(a, b)[0]) : ''; }, () => or(ints(-90, 90).map((n) => n / 9).filter((k) => Math.abs(power([k, 2], 4)[1]) < 1e-9))],
  'complex/5': [() => cxs(rootsOf([1, 0, 0, 0, 4])), () => rootsOf([1, -4, 13]).map((x) => `(${cx(x)}, ${cx(plus([4, 0], scale(-1, x)))})`).join(', ')],
  'percent/3': [() => frac(1 / 10 + 6 / 90 + 45 / 99), () => only(ints(1, 400).map((n) => n / 2), (p) => near((160 * p) / 100, 100))],
  'percent/4': [() => Math.floor((1.5 * 40 * 30) / 240), () => ints(1, 200).filter((n) => Number.isInteger(90 / n)).length],
  'percent/5': [() => Math.max(...only(pick(ints(2, 60), ints(2, 60)).filter(([a, b]) => a <= b), ([a, b]) => a * b === a + b + 16)), () => (1.5 * 2 * 5280 * 11) / 43560],
};
