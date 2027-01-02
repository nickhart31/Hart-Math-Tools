// The answers of the new Meet 2 problems, worked out again a different way. math-meet-new.test.js uses them.
import assert from 'node:assert/strict';
import { poly } from '../site/math-meet/js/generate/kit.js';
import { ints, sum, near, divisors, prime, gcdOf, only, frac, zero, solve, inequality } from './math-meet-new-kit.js';

/** Every list with one thing from each of the lists. */
const pick = (...lists) => lists.reduce((all, list) => all.flatMap((head) => list.map((x) => [...head, x])), [[]]);
/** Every group of k from a list. */
const groups = (list, k) => (k === 0 ? [[]] : list.flatMap((x, i) => groups(list.slice(i + 1), k - 1).map((rest) => [x, ...rest])));
/** How many ways to choose, from Pascal's triangle. */
const pascal = (n, k) => { let row = [1]; for (let i = 0; i < n; i += 1) row = [1, ...row.slice(1).map((x, j) => x + row[j]), 1]; return row[k] ?? 0; };
/** Every order of some letters, without repeats. */
const orders = (letters) => (letters.length < 2 ? [letters] : [...new Set(letters)].flatMap((x) => { const at = letters.indexOf(x); return orders(letters.slice(0, at) + letters.slice(at + 1)).map((rest) => x + rest); }));
/** How many orders, a letter at a time, without listing them. */
const countOrders = (counts, memo = new Map()) => {
  const key = [...counts].sort().join();
  if (!memo.has(key)) memo.set(key, sum(counts) === 0 ? 1 : sum(counts.map((c, i) => (c ? countOrders(counts.map((x, j) => x - (i === j)), memo) : 0))));
  return memo.get(key);
};
const countsOf = (word) => [...new Set(word)].map((x) => [...word].filter((y) => y === x).length);

/** (one + other)^n, multiplied out one factor at a time. A part is [number, power of x, power of y]. */
const power = (one, other, n) => {
  let all = [[1, 0, 0]];
  for (let i = 0; i < n; i += 1) {
    const next = {};
    for (const [c, x, y] of all) for (const [d, u, v] of [one, other]) { const key = `${x + u},${y + v}`; next[key] = [(next[key]?.[0] ?? 0) + c * d, x + u, y + v]; }
    all = Object.values(next);
  }
  return all;
};
const words = ([c, x, y]) => `${frac(c)}${x ? `x^${x}` : ''}${y ? `y^${y}` : ''}`;
const at = (list, x) => list.reduce((total, c) => total * x + c, 0);
/** The fractions n/d where a polynomial is 0. */
const rootsOf = (list, top = 40, bottom = 12) => {
  const found = new Map();
  for (let d = 1; d <= bottom; d += 1) for (let n = -top * d; n <= top * d; n += 1) if (Math.abs(at(list, n / d)) < 1e-7) found.set((n / d).toFixed(9), n / d);
  return [...found.values()].sort((a, b) => a - b);
};
/** '-7/3' as a number. */
const num = (t) => String(t).split('/').map(Number).reduce((a, b) => a / b);
const say = (x) => (x < 0 ? `-${frac(-x)}` : frac(x));
/** Division of polynomials: [quotient, remainder]. */
const divide = (list, by) => { const left = [...list]; const out = []; while (left.length >= by.length) { const c = left[0] / by[0]; out.push(c); by.forEach((b, i) => { left[i] -= c * b; }); left.shift(); } return [out, left]; };
const pi = (x) => `${frac(x)}π`;
/** The sum of a * (size of each thin slice). */
const slices = (f, low, high, n = 2000) => { const w = (high - low) / n; return sum(ints(0, n - 1).map((i) => (w / 6) * (f(low + i * w) + 4 * f(low + (i + 0.5) * w) + f(low + (i + 1) * w)))); };
const heron = (a, b, c) => { const x = (a * a - b * b + c * c) / (2 * c); return (c * Math.sqrt(a * a - x * x)) / 2; };
const whole = (x) => `${Math.round(x)}`;
const simpleRoot = (squared) => { // √squared as c√n
  const c = Math.max(...ints(1, Math.floor(Math.sqrt(squared))).filter((k) => squared % (k * k) === 0));
  return `${c}√${squared / (c * c)}`;
};

export const CHECKS_2 = {
  'ratio/3': [
    ({ a, b, c, total }) => { const k = only(ints(1, 200), (x) => a * x + b * x + c * x === total); return `${c * k - b * k}`; },
    ({ one, two, three }) => { const [a, b, c] = [one, two, three].map((t) => t.split('/').reduce((x, y) => x / y)); return frac(zero((x) => a * c - b * x)); },
    ({ bill, tax, tip }) => `${only(ints(1, 200).map((n) => n / 2), (m) => near(m + (m * tax) / 100 + (m * tip) / 100, bill))}`,
    ({ a, b, c, d, e, f, g }) => `${a * (b + c * (((d * e) / f) * g))}`,
    ({ x, y, w, kind }) => `${only(ints(1, 4000), (v) => (kind === 'inversely' ? v * w === x * y : v * x === w * y))}`,
    ({ p, s, t, u }) => { const mid = s * u; const [one, two] = [(mid / s) * p, (mid / u) * t]; const g = gcdOf(one, two); return `${two / g}:${one / g}`; },
  ],
  'ratio/4': [
    ({ a, b, c, d, total }) => { const has = (total / (a + b)) * a; return `${only(ints(1, total), (x) => (has - x) * d === (total - has + x) * c)}`; },
    ({ a, b, c, d, p }) => { const k = only(ints(1, 400), (n) => (a * n + p) * d === (b * n + p) * c); return `${a * k + b * k}`; },
    ({ a, b, c, d, p, s }) => frac(zero((x) => s * (a * x + b) - p * (c * x - d))),
    ({ a, b, c, d }) => { const z = b * d; const y = (c / d) * z; return frac(((a / b) * y + y) / z); },
    ({ count, worth, p, h }) => `${(only(ints(0, count), (n) => n * p + (count - n) * h === worth) * p) / 100}`,
    ({ low, high, mean }) => { const [d, l] = pick(ints(1, 50), ints(1, 50)).find(([m, n]) => m * low + n * high === mean * (m + n)); return `${d}:${l}`; },
    ({ m, n, p, s }) => { const y = (x, z) => 7 * x ** m * z ** n; return frac(y(5 * p, 12 / s) / y(5, 12)); },
  ],
  'ratio/5': [
    ({ b1, c1, d1, b2, c2, d2, one, u, v }) => whole(one * (b2 / b1) ** u * (c1 / c2) ** v * (d1 / d2)),
    ({ men, hours, feet, crew, time, more, ask }) => (ask === 'feet' ? whole(feet * (crew / men) * (time / hours)) : `${only(ints(1, 60), (n) => near(feet * (n / men) * (time / hours), more))}`),
    ({ up, less }) => `${only(ints(1, 200), (x) => near((100 + less) * (1 + x / 100), 100 + up))}`,
    ({ a, b, c, d, total }) => `${only(ints(1, 400), (g) => near(g + (g * b) / a + (((g * b) / a) * d) / c, total))}`,
    ({ out, back, time }) => `${only(ints(1, 2000), (d) => near(d / out + d / back, time))}`,
    ({ list }) => { // the smallest n/d, by trying
      const f = list.map((t) => t.split('/').map(Number));
      let best = Infinity;
      for (let d = 1; d <= 80; d += 1) for (let n = 1; n <= 1000; n += 1) if (n / d < best && f.every(([a, b]) => (a * n) % (b * d) === 0)) best = n / d;
      return frac(best);
    },
    ({ start, digit }) => frac(Number(`0.${String(start).padStart(2, '0')}${String(digit).repeat(14)}`), 1000),
  ],
  'sequences/3': [
    ({ list, last }) => { let [n, x] = [1, list[0]]; while (x !== last) { x += list[1] - list[0]; n += 1; assert.ok(n < 5000); } return `${n}`; },
    ({ list, n }) => { let x = num(list[0]); const d = num(list[1]) - x; for (let i = 1; i < n; i += 1) x += d; return say(x); },
    ({ a, end, means }) => `(${ints(1, means).map((i) => say(a + ((end - a) * i) / (means + 1))).join(', ')})`,
    ({ k, n }) => `${sum(ints(1, k * n).filter((x) => x % k === 0))}`,
    ({ a, m, c, n }) => { let x = a; for (let i = 1; i < n; i += 1) x = x * m + c; return `${x}`; },
  ],
  'sequences/4': [
    ({ one, two, first, second, ask }) => whole(first + ((second - first) * (ask - one)) / (two - one)),
    ({ first, total, n }) => { const r = 1 - first / total; let [x, all] = [first, 0]; const list = []; for (let i = 0; i < 400; i += 1) { list.push(x); all += x; x *= r; } assert.ok(near(all, total)); return frac(list[n - 1]); },
    ({ one, two, first, second, n }) => { const d = (second - first) / (two - one); return whole(sum(ints(1, n).map((i) => first + d * (i - one)))); },
    ({ one, two, first, second }) => whole(first / Math.exp(Math.log(second / first) * ((one - 1) / (two - one)))),
    ({ u, v, w }) => `${only(ints(-4, 200), (c) => (v + c) ** 2 === (u + c) * (w + c))}`,
    ({ k, n }) => { let left = k ** n; for (let i = 0; i < n; i += 1) left -= left / k; return frac(left / k ** n); },
  ],
  'sequences/5': [
    ({ h, top, low }) => { let [far, x] = [0, h]; while (x > 1e-13) { far += x; x = (x * top) / low; far += x; } return whole(far); },
    ({ one, two, first, second }) => ints(-9, 9).filter((r) => r && first * r ** (two - one) === second).map((r) => { const a = first / r ** (one - 1); return a + a * r + a * r * r; }).join(' or '),
    ({ a, d, total }) => { let x = 0; const found = []; for (let n = 1; n < 400; n += 1) { x += a - (n - 1) * d; if (x === total) found.push(n); } assert.equal(found.length, 2); return `${sum(found)}`; },
    ({ three, five }) => { const [m, n] = [num(three), num(five)]; const r = Math.sqrt(n / m); return [r, -r].map((s) => whole(sum(ints(0, 900).map((i) => (m / (s * s)) * s ** i)))).join(' or '); },
    ({ m, p, low, high }) => `${sum(ints(low, high).filter((x) => x % m === 0 && x % p))}`,
    ({ a, b }) => { const x = zero((t) => (t + a) ** 2 - t * (t + b)); return frac((x + b) ** 2 / (x + a)); },
  ],
  'counting/3': [
    ({ n, jobs }) => `${pick(...Array(jobs).fill(ints(1, n))).filter((l) => new Set(l).size === jobs).length}`,
    ({ n, k }) => `${pascal(n, k)}`,
    ({ word }) => `${countOrders(countsOf(word))}`,
    ({ a, b, n, k }) => words(power([a, 1, 0], [b, 0, 1], n).sort((s, t) => t[1] - s[1])[k - 1]),
    ({ n, rule }) => `${orders('ABCDEFGH'.slice(0, n)).filter((l) => { const i = l.indexOf('A'); return { first: i > 0, last: i < n - 1, ends: i === 0 || i === n - 1, inside: i > 0 && i < n - 1 }[rule]; }).length}`,
    ({ a, b, c }) => `${pascal(a + b + c, 2) - pascal(a, 2) - pascal(b, 2) - pascal(c, 2)}`,
    ({ girls, boys, g, b }) => `${pascal(girls, g) * pascal(boys, b)}`,
  ],
  'counting/4': [
    ({ a, u, b, v, n, power: p }) => `${power([a, u, 0], [b, -v, 0], n).find((t) => t[1] === p)[0]}`,
    ({ a, u, b, v, n }) => say(power([a, u, 0], [num(b), -v, 0], n).find((t) => t[1] === 0)[0]),
    ({ a, b, n, p }) => `${sum(power([a, 1, 0], [b, 0, 1], n).filter((t) => t[1] === p || t[1] === p + 1).map((t) => t[0]))}`,
    ({ a, c }) => `${only(ints(2, 30), (n) => power([1, 1, 0], [a, 0, 1], n).find((t) => t[2] === 2)[0] === c)}`,
    ({ a, b, c }) => `${pick(ints(0, a), ints(0, b), ints(0, c)).filter((l) => sum(l)).length}`,
    ({ groups: g, each }) => `${countOrders(Array(g).fill(each))}`, // a place for each person
    ({ days }) => { let [n, pairs] = [1, 0]; while (pairs < days) { pairs += n; n += 1; } return `${n}`; },
    ({ letters, long }) => { const v = (x) => 'AEIOU'.includes(x); return `${pick(...Array(long).fill([...letters])).filter((l) => new Set(l).size === long && l.every((x, i) => v(x) === (i > 0 && i < long - 1))).length}`; },
  ],
  'counting/5': [
    ({ n, j, k, a }) => { const all = power([1, 1, 0], [a, 0, 1], n).sort((s, t) => t[1] - s[1]); const [c, d] = frac(all[j - 1][0] / all[k - 1][0]).split('/'); return `${c}x^${k - j}${d ? `/${d}` : ''}`; },
    ({ w, who }) => { const go = (a, b) => (a === w ? 1 : b === w ? (who === 'either' ? 1 : 0) : go(a + 1, b) + go(a, b + 1)); return `${go(0, 0)}`; },
    ({ seats, people, drivers }) => { const go = (seat, left) => (seat > seats ? Number(left.length === 0) : sum(left.map((x) => (seat === 1 && x > drivers ? 0 : go(seat + 1, left.filter((y) => y !== x))))) + (seat === 1 ? 0 : go(seat + 1, left))); return `${go(1, ints(1, people))}`; },
    ({ n, rule }) => { // where the three stand, and then the others
      const good = pick(ints(1, n), ints(1, n), ints(1, n)).filter((l) => new Set(l).size === 3 && Math.max(...l) - Math.min(...l) === 2 && (rule === 'any' || (l[2] !== Math.max(...l) && l[2] !== Math.min(...l)))).length;
      return `${good * ints(1, n - 3).reduce((a, b) => a * b, 1)}`;
    },
    ({ s, j, k, low }) => `${groups(ints(1, s + j), k).filter((l) => l.filter((x) => x <= s).length >= low).length}`,
    ({ faces, total }) => `${pick(ints(1, faces), ints(1, faces), ints(1, faces)).filter((l) => sum(l) === total).length}`,
    ({ word }) => { const v = (x) => 'aeiou'.includes(x); const all = [...new Set(word)]; return `${sum(pick(all.filter(v), all.filter(v)).map(([a, b]) => { const rest = [...word]; for (const x of [a, b]) { const i = rest.indexOf(x); if (i < 0) return 0; rest.splice(i, 1); } return countOrders(countsOf(rest.join(''))); }))}`; },
    ({ s, j, o, pairs }) => `${pick(ints(1, s), ints(1, j), ints(1, o)).filter(([a, b]) => !(a === b && a <= pairs)).length}`,
  ],
  'polynomials/3': [
    ({ list, root }) => `${divide(list, [1, -root])[1][0]}`,
    ({ a, b }) => { const out = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { out[i + j] += x * y; })); return `${sum(out)}`; },
    ({ a, b, m, c }) => { const low = (k) => m * k + c - (b * b) / (4 * a); return say(zero(low)); }, // the lowest point is on the axis
    ({ list }) => { const r = rootsOf(list, 60, 1); assert.equal(r.length, 3); return `${r[0] + r[2] ** 2}`; },
    ({ a, b, power: p }) => { const out = Array(5).fill(0); a.forEach((x, i) => b.forEach((y, j) => { out[i + j] += x * y; })); return `${out[4 - p]}`; },
    ({ list, by }) => { const [quotient, rest] = divide(list, by); assert.ok(near(at(quotient, 7) * at(by, 7) + at(rest, 7), at(list, 7))); return poly(rest); },
    ({ a, u, v, fu, fv }) => { const [P, Q] = solve([[u, 1], [v, 1]], [fu - a * u * u, fv - a * v * v]); return poly([a, Math.round(P), Math.round(Q)]); },
  ],
  'polynomials/4': [
    ({ lead, second, last, root }) => `${only(ints(-400, 400), (k) => divide([lead, second, k, last], [1, -root])[1][0] === 0)}`,
    ({ b, gap }) => `${((b + gap) / 2) * ((b - gap) / 2)}`,
    ({ a, b, m, kind }) => inequality((c) => (kind === 'end' ? b * b - 4 * a * c < 0 : (c - b) ** 2 - 4 * a * m < 0)),
    ({ m, sign }) => `${ints(-200, 200).filter((k) => { const c = sign === 'minus' ? -m : m; const d = k * k - 4 * c; return d > 0 && Number.isInteger(Math.sqrt(d)) && (k + Math.sqrt(d)) % 2 === 0; }).length}`,
    ({ list }) => { const r = rootsOf(list, 10, 6); assert.equal(r.length, 3); return r.map(say).join(', '); },
    ({ one, two, b, ask }) => { const [K, Q] = solve([[one, 1], [two, 1]], [-(one ** 3) - b * one * one, -(two ** 3) - b * two * two]).map(Math.round); return `${ask === 'K' ? K : ask === 'Q' ? Q : -Q / (one * two)}`; },
    ({ list }) => { const r = rootsOf(list, 8, 6); assert.equal(r.length, 4); return r.map(say).join(', '); },
    ({ b, c, where, known, last }) => `${only(ints(-200, 200), (k) => divide(where === 'square' ? [1, k, known, last] : [1, known, k, last], [1, b, c])[1].every((x) => x === 0))}`,
  ],
  'polynomials/5': [
    ({ lead, c3, c2, one, two }) => { const f = (x) => at([lead, c3, c2, 0, 0], x); return `(${solve([[one, 1], [two, 1]], [-f(one), -f(two)]).map(Math.round).join(', ')})`; },
    ({ given, from, to }) => { const f = (x) => at(given, x + to - from); const c = solve([1, 2, 3].map((x) => [x * x, x, 1]), [1, 2, 3].map((x) => f(x) - x ** 3)).map(Math.round); return poly([1, ...c]); },
    ({ list }) => { const r = rootsOf(list, 8, 6); assert.equal(r.length, 4); const f = r.filter((x) => !Number.isInteger(x)); assert.equal(f.length, 2); return f.map(say).join(' or '); },
    ({ cubic, at: xs, want }) => { const [a, b, c] = solve(xs.map((x) => [x * x, x, 1]), xs.map((x) => at(cubic, x))).map(Math.round); return `${want === 'product' ? a * b * c : 2 * a + 3 * b + 4 * c}`; },
    ({ list }) => { const r = rootsOf(list, 12, 1); let left = list; const out = []; for (const x of r) while (left.length > 1 && at(left, x) === 0) { out.push(x); [left] = divide(left, [1, -x]); } assert.equal(out.length, 4); return out.map((x) => `(x${x < 0 ? ` + ${-x}` : ` - ${x}`})`).join(''); },
    ({ lead, c3, c2, one, two }) => `${only(ints(-3000, 3000), (b) => at([lead, c3, c2, b, 0], one) === at([lead, c3, c2, b, 0], two))}`,
    ({ list, k }) => { const [rest, left] = divide(list, [1, 0, k * k]); assert.ok(left.every((x) => x === 0)); const r = rootsOf(rest, 8, 2); assert.equal(r.length, 2); return [`${k}i`, ...r.map(say)].join(', '); },
    ({ a, b }) => ints(-5000, 5000).filter((n) => { const d = b * b - 4 * n; if (d < 0) return false; const r = Math.sqrt(d); const [x, y] = [(b + r) / 2, (b - r) / 2]; return near(x, y * y) || near(y, x * x); }).map((n) => n * a).join(' or '),
  ],
  'areas/3': [
    ({ total, gap }) => `${((total + gap) * (total - gap)) / 8}`,
    ({ base, side }) => whole(heron(side, side, base)),
    ({ diagonal, edge }) => { const h = Math.sqrt(edge ** 2 - (diagonal / 2) ** 2); return whole(slices((z) => ((diagonal * z) / h) ** 2 / 2, 0, h)); },
    ({ small, big }) => pi(slices((r) => 4 * r * r, small, big)),
    ({ long, wide, w }) => `${2 * long * w + 2 * wide * w + 4 * w * w}`,
    ({ a, b, c }) => `${2 * (a * b + b * c + a * c) - a * b}`,
    ({ a, b, area }) => `${only(ints(1, 100), (h) => a * h + ((b - a) * h) / 2 === area)}`,
    ({ r, count }) => `${count * 4 * r * r} - ${count * r * r}π`,
  ],
  'areas/4': [
    ({ a, b, c }) => frac(sum([a, b, c].map((side) => (2 * heron(...[a, b, c].filter((x) => x !== side), side)) / side))),
    ({ R, H, r, h, full }) => whole((R * R * H * full * 25) / 100 / slices((z) => ((r * z) / h) ** 2, 0, h)),
    ({ a, b, h, from }) => whole((a - (a * from) / h) * (b - (b * from) / h)),
    ({ away, area, ask }) => { const r = Math.sqrt(away ** 2 + area); return ask === 'surface' ? pi(4 * r * r) : pi(slices((z) => r * r - z * z, -r, r)); },
    ({ big, small, tall }) => whole(tall * Math.cbrt(small / big)),
    ({ A, B, C }) => simpleRoot(Math.round(heron(A, B, C) ** 2)),
    ({ a, b, c, d, e, f, h }) => { const x = zero((t) => (a * t + b + c * t + d) / 2 - (e * t + f)); return whole(((a * x + b + c * x + d) * h) / 2); },
    ({ x, y, A }) => whole(A * 1e6 * (x / y) ** 2),
  ],
  'areas/5': [
    ({ a, b, c }) => { const foot = (a * a) / c; const high = (a * b) / c; return pi(slices((z) => ((high * z) / foot) ** 2, 0, foot) + slices((z) => ((high * z) / (c - foot)) ** 2, 0, c - foot)); },
    ({ a, b, h }) => { const edge = Math.sqrt((a / 2) ** 2 + (b / 2) ** 2 + h * h); return whole(a * b + 2 * heron(edge, edge, a) + 2 * heron(edge, edge, b)); },
    ({ parts, k, ask }) => { const area = (n) => k * n * n; return `${ask === 'whole' ? area(parts) : area(parts) - area(parts - 1)}`; },
    ({ d, v }) => { const r = d / 2; const h = (3 * v) / (r * r); return `${Math.round(r * r + r * Math.sqrt(r * r + h * h))}π`; },
    ({ v, rate }) => { const t = only(ints(1, 2000), (n) => { const left = v - rate * n; if (left <= 0) return false; const r = Math.cbrt((3 * left) / 4); return near(4 * r * r, left); }); return `${t}`; },
    ({ r, ask }) => { const side = (2 * r) / Math.sqrt(3); if (ask === 'surface') return whole(6 * side ** 2); return `${frac(side ** 3 / Math.sqrt(3))}√3`; },
    ({ squares, first, last, which }) => { const [s, t] = [Math.sqrt(first), Math.sqrt(last)]; const side = (i) => s + ((t - s) * (i - 1)) / (squares - 1); return (side(2 * which - 1) ** 2 - side(2 * which - 2) ** 2).toFixed(2); },
    ({ r, h }) => { // the ball's center is as far from the slanted side as from the base
      const R = zero((t) => h - t - (t * Math.sqrt(r * r + h * h)) / r);
      const [m, n = 1] = frac((r * r * h) / (4 * R ** 3)).split('/');
      return `${m}:${n}`;
    },
  ],
};

export const ANSWERS_2 = {
  'ratio/3': [() => only(ints(1, 999), (n) => near(n * 0.75 ** 3, 81)), () => zero((h) => 42 * h - 35 * (h + 1.5))],
  'ratio/4': [() => ints(1, 60).filter((n) => n % 2 && n % 3 && n % 7).length, () => String((43n ** 51n + 44n ** 51n + 45n ** 51n) % 10n)],
  'ratio/5': [
    () => 120 - ((48 - 20 - 18 + 9) + (52 - 20 - 24 + 9) + (60 - 18 - 24 + 9) + (20 - 9) + (18 - 9) + (24 - 9) + 9),
    () => only(divisors(551), (n) => pick(ints(0, 8), ints(0, 8), ints(0, 8)).some(([a, b, c]) => a + b + c <= 8 && a + 5 * b + 10 * c + 25 * (8 - a - b - c) === 551 / n)),
  ],
  'sequences/3': [() => 2 * 3 ** 4 - (2 + 4 * 4), () => [0.75, -0.75].filter((r) => near(12 * r * r, 27 / 4)).map(say).join(' or ')],
  'sequences/4': [() => sum(ints(1, 15).map((i) => { const g = Math.ceil(i / 3); return [10, 2 * g, 3 * g + 2][i % 3]; })), () => { const x = zero((t) => 2 * (4 * t + 1) - (2 * t + 3) - (5 * t + 6)); return 2 * x + 3 + 14 * (2 * x - 2); }],
  'sequences/5': [() => only(ints(600, 800), (n) => n % 5 === 2 && n % 6 === 5 && n % 7 === 3), () => { let next = 1; let row = []; for (let i = 1; i <= 20; i += 1) { row = ints(next, next + i - 1); next += i; } return sum(row); }],
  'counting/3': [
    () => new Set(pick(ints(1, 8), ints(1, 8), ints(1, 8), ints(1, 8)).map(sum)).size,
    () => ints(1, 599).filter((n) => { const d = [...String(n)]; return d.every((x) => '134679'.includes(x)) && new Set(d).size === d.length; }).length,
  ],
  'counting/4': [
    () => { const last = new Date(Date.UTC(2027, 2, pick(ints(1, 6), ints(1, 3), ints(1, 2)).length)); return `${['January', 'February', 'March', 'April'][last.getUTCMonth()]} ${last.getUTCDate()}`; },
    () => say(only(ints(-60, 60).map((n) => n / 30), (x) => near(pascal(6, 3) * x ** 3 * 0.5 ** 3, -20 / 27))),
  ],
  'counting/5': [
    () => { const go = (x, y, met) => { const now = met || (x === 2 && y === 1); if (x === 5 && y === 3) return Number(now); return (x < 5 ? go(x + 1, y, now) : 0) + (y < 3 ? go(x, y + 1, now) : 0); }; return go(0, 0, false); },
    () => { const all = groups(ints(1, 12), 3); return frac(all.filter((l) => l.filter(prime).length >= 2).length / all.length); },
  ],
  'polynomials/3': [() => new Set(pick(divisors(6), divisors(3), [1, -1]).map(([a, b, s]) => (s * a) / b)).size, () => poly(divide([1, 0, 0, 0, -81], [1, 3])[0], 'a')],
  'polynomials/4': [
    () => Math.max(...only(ints(1, 9).map((a) => [a, 18 - a]), ([a, b]) => (a + b) ** 2 === a * a + b * b + 130)),
    () => { const [rest, left] = divide([1, -6, 14, -24, 40], [1, 0, 4]); assert.deepEqual(left, [0, 0]); assert.ok(rest[1] ** 2 < 4 * rest[2]); return `(x^2 + 4)(${poly(rest)})`; },
  ],
  'polynomials/5': [() => Math.max(...ints(0, 600).map((n) => 60 + 20 * (n / 100) - 5 * (n / 100) ** 2)), () => { const r = rootsOf([1, -8, 22, -24, 9], 10, 4); assert.ok(ints(-100, 900).every((n) => at([1, -8, 22, -24, 9], n / 100) > -1e-7)); return r.length; }],
  'areas/3': [() => { const w = only(ints(1, 20), (x) => 9 * x * x === 36); return 20 * w; }, () => (12 * 9 * 15) / 27],
  'areas/4': [() => pi(4 * 12 - 3 * slices((z) => 4 - z * z, -2, 2)), () => only(ints(1, 100), (r) => near(30, (5 * r) / 2))],
  'areas/5': [() => { const r = 5; const R = Math.hypot(r, 8); return `${Math.round(R * R - r * r)}π`; }, () => { const s = zero((x) => x * Math.sqrt(3) - x - 2); assert.ok(near(s ** 3, 10 + 6 * Math.sqrt(3))); return '10 + 6√3'; }],
};
