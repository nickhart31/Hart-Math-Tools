// The problem makers for Meet 5's topics. See index.js for what a maker is; its recipe is in ../recipes/.
import {
  number, degrees, expression, pair, trig, equation, equations, points, values, all, raw,
} from '../meets/helpers.js';
import {
  range, sum, product, gcd, lcm, q, add, mul, sub, div, pow, size, same, S, T, mixed, par, plus, times, terms, poly,
  factor, expand, root, TRIPLES, usd, nth, listed, NAMES, safeToRound, made, ratio, frac, tidy, dots,
} from './kit.js';
import {
  line, dot, between, sketch, measure, ticks, on, round, polar, crossing,
} from '../draw.js';

/** Is it a whole number, give or take a rounding error in a decimal? */
const isWhole = (x) => Math.abs(x - Math.round(x)) < 1e-9;
/** The fraction for a decimal, or null when it has a bottom over `top`. */
const near$ = (x, top = 60) => { const d = range(1, top).find((b) => isWhole(x * b)); return d ? q(Math.round(x * d), d) : null; };
/** TeX without fractions, as an answer to type. */
const typed = (tex) => tex.replaceAll('\\pi', 'π').replace(/\\sqrt\{([^{}]*)\}/g, '√($1)').replace(/[{}]/g, '');
/** A fraction of letters, as TeX and as an answer to type. */
const over = (top, bottom) => ({
  tex: raw`\frac{${top}}{${bottom}}`,
  text: `${/ /.test(top) ? `(${typed(top)})` : typed(top)}/${/^[a-z0-9]$/i.test(bottom) ? bottom : `(${typed(bottom)})`}`,
});
const abc = (...letters) => [...letters.join('')].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())).join('');
const people = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const lowest = (n, d) => raw`\tfrac{${n}}{${d}}${gcd(n, d) > 1 ? ` = ${T(q(n, d))}` : ''}`;
/** A number in parentheses, to show that it is multiplied. */
const pr = (x) => `(${T(x)})`;

// Lines and points. A line is [a, b, c] for ax + by = c.
const pt = (p) => `(${p.map(T).join(', ')})`;
const middle = (a, b) => [q(a[0] + b[0], 2), q(a[1] + b[1], 2)];
const straight = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) === (b[1] - a[1]) * (c[0] - a[0]);
/** The same line with no common factor and a positive number in front. */
const neat = (list) => {
  const bottom = list.map((x) => mul(x, 1).d).reduce(lcm);
  const whole$ = list.map((x) => size(mul(x, bottom)));
  const g = whole$.reduce(gcd) * (Math.sign(whole$[0]) || Math.sign(whole$[1]));
  return whole$.map((x) => x / g || 0);
};
const side = ([a, b]) => terms([a, 'x'], [b, 'y']);
const lineT = (l) => `${side(l)} = ${T(l[2])}`;
const standard = (l) => equation(lineT(l), 'standard');
/** y = mx + b as TeX, and as an answer. */
const slopeT = (m, b) => `y = ${terms([m, 'x'], [b, ''])}`;
const slopeS = (m, b) => {
  const [n, d] = [mul(m, 1).n, mul(m, 1).d];
  const x = d === 1 ? times(n, 'x') : `${n}/${d} x`;
  const c = mul(b, 1);
  return equation(`y = ${n ? x : ''}${n && c.n ? (c.n < 0 ? ' - ' : ' + ') : ''}${c.n || !n ? S(n ? { n: Math.abs(c.n), d: c.d } : c) : ''}`);
};
const rise = (a, b) => q(b[1] - a[1], b[0] - a[0]);
/** The work for a slope: \frac{5 - (-3)}{2 - 1} = 8. */
const riseT = (a, b) => raw`\frac{${b[1]} - ${par(a[1])}}{${b[0]} - ${par(a[0])}} = ${T(rise(a, b))}`;
/** Solves two equations together: the work, and the point. */
const together = (one, two) => {
  const [[a, b, c], [d, e, f]] = [one, two];
  const det = a * e - b * d;
  const [x, y] = [q(c * e - b * f, det), q(a * f - c * d, det)];
  let work;
  const from = (l, letter, value) => {
    const [other, mine, k] = letter === 'x' ? [l[0], l[1], 'y'] : [l[1], l[0], 'x'];
    return raw`Put $${letter} = ${T(value)}$ into $${lineT(l)}$: $$${times(mine, k)} = ${T(sub(l[2], mul(other, value)))}$$ $$${k} = ${T(k === 'y' ? y : x)}$$`;
  };
  const zero = [one, two].find((l) => !l[0] || !l[1]);
  if (zero) {
    const letter = zero[0] ? 'x' : 'y';
    const value = letter === 'x' ? x : y;
    work = raw`${Math.abs(letter === 'x' ? zero[0] : zero[1]) === 1 && lineT(zero) === `${letter} = ${T(value)}` ? raw`One line is $${letter} = ${T(value)}$ already.` : raw`$${lineT(zero)}$ gives $${letter} = ${T(value)}$.`} ${from(zero === one ? two : one, letter, letter === 'x' ? x : y)}`;
  } else {
    const g = gcd(b, e);
    const [k, m] = [Math.abs(e / g), Math.abs(b / g)];
    const sign = b * e < 0 ? 1 : -1;
    const [u, v] = [one.map((n) => n * k), two.map((n) => n * m)];
    const lines = [[k, one, u], [m, two, v]].filter(([n]) => n > 1).map(([n, l, t]) => raw`Multiply $${lineT(l)}$ by ${n}: $$${lineT(t)}$$`).join(' ');
    work = raw`Get rid of $y$. ${lines} ${sign > 0 ? 'Add' : 'Subtract'} the two equations: $$${times(u[0] + sign * v[0], 'x')} = ${u[2] + sign * v[2]}$$ $$x = ${T(x)}$$ ${from(one, 'x', x)}`;
  }
  return { x, y, work };
};
/** 3^2, or (-3)^2. */
const sq = (x) => `${par(x)}^2`;
/** A number times a point's number: 4(-2), or -2 when the number in front is 1. */
const co = (a, x) => (a === 1 ? T(x) : a === -1 && size(x) >= 0 ? `-${T(x)}` : `${a === -1 ? '-' : a}${pr(x)}`);
const plusCo = (a, x) => `${a < 0 ? ' - ' : ' + '}${Math.abs(a) === 1 ? par(x) : `${Math.abs(a)}${pr(x)}`}`;
/** m(x - 3), or x - 3 when m is 1. */
const away = (m, x) => (size(x) ? (same(m, 1) ? terms([1, 'x'], [mul(-1, x), '']) : times(m, `(${terms([1, 'x'], [mul(-1, x), ''])})`)) : times(m, 'x'));
/** The same as made, without a line that says the same thing twice in a row. */
const problem = (given, text, answer, ...solution) =>
  made(given, text, answer, ...solution.map((t) => t.replace(/(\$\$[^$]+\$\$) \1/g, '$1')));

// Trigonometry with a calculator. Every angle is in degrees.
const rad = (d) => (d * Math.PI) / 180;
const sin = (d) => Math.sin(rad(d));
const cos = (d) => Math.cos(rad(d));
const tan = (d) => Math.tan(rad(d));
const deg = (r) => (r * 180) / Math.PI;
/** An answer that is rounded: to the nearest whole number, tenth and so on. */
const rounded = (x, places, units) => number(x.toFixed(places), units ? { units } : {});
/** √n/d or c√n/d as an answer, and a plain number when there is no root left. */
const exact = (n, c = 1) => {
  const v = root(n, c);
  return { tex: v.tex, answer: v.inside === 1 ? number(v.text) : expression(v.text, { form: 'simplest' }) };
};

/** A belt around two pulleys: the radii to where it leaves each of them, and the line between the centers. */
const pulleys = (R, r, d, say = true) => {
  const up$ = deg(Math.acos((R - r) / d));
  const scale = 250 / (R + r + d);
  return sketch({
    scale,
    alt: `Two pulleys with a belt around them. The big one has a radius of ${R}, the small one has a radius of ${r}, ${say ? `and their centers are ${d} apart` : 'and the line of centers is drawn'}.`,
    points: { A: [0, 0], B: [d, 0], P: polar(R, up$), Q: [d + polar(r, up$)[0], polar(r, up$)[1]], U: [-R, R], V: [d + r, -R] },
    draw: (at) => [
      round(at, scale, [0, 0], R), round(at, scale, [d, 0], r),
      ...[1, -1].map((s) => line(at([polar(R, up$)[0], s * polar(R, up$)[1]]), at([d + polar(r, up$)[0], s * polar(r, up$)[1]]))),
      line(at('A'), at('B'), 'mm-thin'), line(at('A'), at([-R, 0]), 'mm-thin'), line(at('B'), at([d + r, 0]), 'mm-thin'),
      dot(at('A')), dot(at('B')),
      ...(say ? [measure(`${d}`, at([d / 2, 0]), 0, -8)] : []), measure(`${R}`, at([-R / 2, 0]), 0, -8), measure(`${r}`, at([d + r / 2, 0]), 0, -8),
    ],
  });
};
// Fractions with x in them.
const X = (a) => poly([1, a]);
const P = (a) => `(${X(a)})`;
const fr$ = (top, bottom) => raw`\frac{${top}}{${bottom}}`;
const dfr = (top, bottom) => raw`\dfrac{${top}}{${bottom}}`;
const QUAD = (a, b) => poly(expand([1, a], [1, b]));
/** Two polynomials added, and one taken times a number. */
const addP = (...list) => {
  const long = Math.max(...list.map((l) => l.length));
  return range(0, long - 1).map((i) => sum(list.map((l) => l[i - long + l.length] ?? 0)));
};
const timesP = (k, list) => list.map((c) => k * c);
/** Two answers, from small to large. */
const two$ = (a, b) => values(...[a, b].sort((u, v) => size(u) - size(v)).map(S));
/** "x = 3 or x = -2" in TeX. */
const orT = (...list) => list.map((x) => `x = ${T(x)}`).join(raw` \text{ or } `);
/** 2(x + 3), or x + 3 when the number is 1, to go in the middle of a sum. */
const group = (k, inside) => (k === 1 ? `(${inside})` : `${k === -1 ? '-' : k}(${inside})`);
const fraction = (top, bottom) => { const o = over(top, bottom); return { tex: o.tex, answer: expression(o.text, { form: 'fraction' }) }; };
/** A number in words, with a real minus sign. */
const minus = (x) => S(x).replace('-', '−');
/** Puts an easy number into a sum of two fractions and its answer: `f` gives the two parts and the answer. */
const checkWith = (f, not) => {
  const x = [1, 2, 3, 4, 5, 6, 7, 8].find((n) => !not.includes(n) && f(n).every((v) => near$(v, 400)));
  const [a, b, c] = f(x).map((v) => near$(v, 400));
  return raw`Put in $x = ${x}$. The problem is $$${T(a)}${plus(b)} = ${T(c)}$$ and the answer gives $${T(c)}$ too.`;
};
// Trigonometry with exact values. A value is root(r, c), which is c√r.
const num = (v) => size(v.out) * Math.sqrt(v.inside);
const HALVES = [[1, 2, 30], [2, 2, 45], [3, 2, 60], [1, 1, 90]].map(([n, d, ref]) => ({ v: root(n, q(1, d)), ref }));
const TANS = [[3, 3, 30], [1, 1, 45], [3, 1, 60]].map(([n, d, ref]) => ({ v: root(n, q(1, d)), ref }));
const negative = (v) => root(v.inside, mul(-1, v.out));
/** ±1, ±√3 and ±√3/3, the tangents to know. */
const TAN6 = [[1, 1], [1, 3], [3, 3]].flatMap(([d, r]) => [1, -1].map((s) => root(r, q(s, d))));
/** 1, -1, √2, -√2, √3, -√3 */
const SURDS = [1, 2, 3].flatMap((r) => [1, -1].map((s) => root(r, s)));
const WAVE = { sin, cos, tan, sec: (x) => 1 / cos(x), csc: (x) => 1 / sin(x), cot: (x) => cos(x) / sin(x) };
/** The TeX name of a function: \sin. */
const tr = (fn) => `\\${fn}`;
const NAMED = { sin: 'Sine', cos: 'Cosine', tan: 'Tangent', sec: 'Secant', csc: 'Cosecant', cot: 'Cotangent' };
const FLIP = { sec: 'cos', csc: 'sin', cot: 'tan' };
/** Every angle from 0° up to 360° where sin, cos or tan is this number, and the words that say why. */
const where = (fn, v, x = raw`\theta`) => {
  const n = num(v);
  const list = range(0, 23).map((i) => 15 * i).filter((a) => (fn !== 'tan' || a % 180 !== 90) && Math.abs(WAVE[fn](a) - n) < 1e-9);
  const is = raw`$${tr(fn)} ${x} = ${v.tex}$`;
  if (fn === 'tan' && !list.length) throw new Error(`${v.text} isn't a tangent to know`);
  if (!list.length) return { list, text: raw`${is} has no answers, because ${NAMED[fn].toLowerCase()} is always from $-1$ to 1.` };
  if (Math.abs(n) < 1e-9 || (fn !== 'tan' && Math.abs(Math.abs(n) - 1) < 1e-9)) return { list, text: raw`${is} at ${listed(list.map((a) => `${a}°`))}${list.length === 1 ? ' only' : ''}.` };
  const { ref, v: base } = (fn === 'tan' ? TANS : HALVES.map((h) => (fn === 'cos' ? { v: h.v, ref: 90 - h.ref } : h))).find((h) => Math.abs(num(h.v) - Math.abs(n)) < 1e-9);
  const quads = { sin: [['I', 'II'], ['III', 'IV']], cos: [['I', 'IV'], ['II', 'III']], tan: [['I', 'III'], ['II', 'IV']] }[fn][n > 0 ? 0 : 1];
  const work = { I: `${ref}`, II: `180 - ${ref} = ${180 - ref}`, III: `180 + ${ref} = ${180 + ref}`, IV: `360 - ${ref} = ${360 - ref}` };
  return { list, text: raw`For ${is}, start with $${tr(fn)} ${ref}° = ${base.tex}$. ${NAMED[fn]} is ${n > 0 ? 'positive' : 'negative'} in quadrants ${quads.join(' and ')}. So the angles are $${work[quads[0]].split('= ').at(-1)}°$ and $${work[quads[1]].split('= ').at(-1)}°$.` };
};
const sorted = (...lists) => [...new Set(lists.flat())].sort((a, b) => a - b);
const degreesT = (list) => listed(list.map((a) => `${a}°`));
/** The answer for a list of angles. */
const angleAnswer = (list) => (list.length === 1 ? degrees(`${list[0]}`) : all(...list.map(String)));
const ROUND = raw`$0° \le \theta < 360°$`;
const ROUNDX = raw`$0° \le x < 360°$`;
/** A number with a square root in front of a function: 2√3 sin x, sin x, -sin x. */
const surd = (v, letters) => (v.inside === 1 ? times(v.out, letters) : `${v.tex}${letters}`);
/** A sum of terms with square roots: [[value, letters], ...]. */
const surds = (...parts) => parts.filter(([v]) => num(v)).map(([v, letters], i) => {
  const minus$ = num(v) < 0;
  const body = letters ? surd(minus$ && i ? negative(v) : v, letters) : (minus$ && i ? negative(v) : v).tex;
  return i ? `${minus$ ? ' - ' : ' + '}${body}` : body;
}).join('');
/** Two roots multiplied. */
const byRoot = (u, v) => root(u.inside * v.inside, mul(u.out, v.out));
const scaled = (v, k) => root(v.inside, mul(k, v.out));
const exactAnswer = (v) => (v.inside === 1 ? number(v.text) : expression(v.text, { form: 'simplest' }));
const legs = (i, flip) => { const [a, b, c] = TRIPLES[i]; return flip ? [b, a, c] : [a, b, c]; };
/** Each function of an angle in a right triangle, from its opposite side, adjacent side and hypotenuse. */
const sixth = (fn, [o, a, h]) => ({ sin: q(o, h), cos: q(a, h), tan: q(o, a), sec: q(h, a), csc: q(h, o), cot: q(a, o) })[fn];
const PARTS = { sin: 'opposite over hypotenuse', cos: 'adjacent over hypotenuse', tan: 'opposite over adjacent', sec: 'hypotenuse over adjacent', csc: 'hypotenuse over opposite', cot: 'adjacent over opposite' };
/** a + b√3 as TeX, with parentheses when it has two parts. */
const mixT = (a, b) => [size(a) ? T(a) : '', size(b) ? root(3, b).tex : ''].filter(Boolean).join(' + ').replace('+ -', '- ') || '0';
const wrapT = (a, b) => (size(a) && size(b) ? `(${mixT(a, b)})` : same(b, 0) && same(a, 1) ? '' : mixT(a, b));
/** The exact sine or cosine of an angle such as 150°. */
const valueAt = (fn, a) => {
  const n = WAVE[fn](a);
  if (Math.abs(n) < 1e-9) return root(1, 0);
  const { v } = HALVES.find((h) => Math.abs(num(h.v) - Math.abs(n)) < 1e-9);
  return n < 0 ? negative(v) : v;
};
// Circles and their diagrams.
/** The circle through three points: { c, r }. */
const around = ([a, b], [c, d], [e, f]) => {
  const D = 2 * (a * (d - f) + c * (f - b) + e * (b - d));
  const [u, v, w] = [a * a + b * b, c * c + d * d, e * e + f * f];
  const x = (u * (d - f) + v * (f - b) + w * (b - d)) / D;
  const y = (u * (e - c) + v * (a - e) + w * (c - a)) / D;
  return { c: [x, y], r: Math.hypot(a - x, b - y) };
};
/**
 * A circle with points, lines, lengths and arcs. `pts` are { A: [x, y] }, `marks` are ['AB', '12', side] for a number
 * beside a line, and `arcs` are [degrees, text] around the outside.
 */
const disk = ({ alt, c = [0, 0], r, pts, lines, marks = [], arcs = [], more = () => [], wide = 300 }) => {
  const box = [[c[0] - r, c[1] - r], [c[0] + r, c[1] + r], ...Object.values(pts)];
  const width = Math.max(...box.map((p) => p[0])) - Math.min(...box.map((p) => p[0]));
  const scale = Math.min(90 / r, (wide - (arcs.length ? 30 : 0)) / width);
  const points$ = Object.fromEntries(Object.entries(pts).map(([name, [x, y, dx, dy]]) => {
    const far = Math.hypot(x - c[0], y - c[1]) || 1;
    return [name, dx === undefined ? [x, y, (15 * (x - c[0])) / far, 6 - (15 * (y - c[1])) / far] : [x, y, dx, dy]];
  }));
  return sketch({
    alt,
    scale,
    points: { ...points$, '·': box[0], '··': [box[1][0] + (arcs.length ? 30 / scale : 0), box[1][1]] },
    draw: (at, to) => [
      round(at, scale, c, r), ...to(...lines), ...more(at, scale),
      ...marks.map(([[a, b], text, out = 1]) => {
        const [p, s] = [at(a), at(b)];
        const long = Math.hypot(s[0] - p[0], s[1] - p[1]);
        return measure(text, between(p, s, 0.5), (out * 13 * (s[1] - p[1])) / long, 5 - (out * 13 * (s[0] - p[0])) / long);
      }),
      ...arcs.map(([angle, text]) => { const [x, y] = at([c[0] + polar(r, angle)[0], c[1] + polar(r, angle)[1]]); return measure(text, [x, y], 22 * cos(angle), 5 - 16 * sin(angle)); }),
    ],
  });
};
/** Two chords that cross at Q, from their four pieces: AQ, QB, CQ and QD. */
const crossed = ([a, b, c, d], turn = 68) => {
  const pts = { A: [-a, 0], B: [b, 0], C: polar(c, turn), D: polar(d, turn + 180) };
  return { pts, ...around(pts.A, pts.B, pts.C) };
};
/** Two lines from P through a circle: the near points A and B, and the far points C and D. */
const secants = (near, far) => {
  const [A, B, C, D] = [180 - near / 2, 180 + near / 2, far / 2, -far / 2].map((a) => polar(1, a));
  return { A, B, C, D, P: crossing(A, C, B, D) };
};
/** A number times π, as TeX and as an answer. */
const piT = (x) => { const { n, d } = mul(x, 1); return d === 1 ? `${n === 1 ? '' : n}\\pi` : `\\tfrac{${n === 1 ? '' : n}\\pi}{${d}}`; };
const piS = (x) => { const { n, d } = mul(x, 1); return `${n === 1 ? '' : n}π${d > 1 ? `/${d}` : ''}`; };
const CM = ['cm', 'centimeters'];
const exactUnits = (v, units) => (v.inside === 1 ? number(v.text, { units }) : expression(v.text, { form: 'simplest', units }));
/** √48 = 4√3, or √49 = 7. */
const rootT = (n) => { const v = root(n); return raw`\sqrt{${n}}${v.tex === raw`\sqrt{${n}}` ? '' : ` = ${v.tex}`}`; };
/** Triangles with whole number areas: three sides and the area. */
const HERON = [[3, 4, 5, 6], [5, 12, 13, 30], [8, 15, 17, 60], [7, 24, 25, 84], [20, 21, 29, 210], [13, 14, 15, 84], [5, 5, 6, 12], [5, 5, 8, 12], [13, 13, 10, 60], [13, 13, 24, 60], [10, 17, 21, 84], [9, 10, 17, 36], [13, 20, 21, 126], [17, 17, 16, 120], [12, 17, 25, 90], [25, 25, 14, 168]];
// Conics. A square is [letter, number, bottom] for (x - h)^2 over a bottom.
/** (x - 3)^2, or x^2. */
const sqr = (letter, v) => (size(v) ? `(${terms([1, letter], [mul(-1, v), ''])})^2` : `${letter}^2`);
/** (x - 3)^2/16 + y^2/9 = 1, as TeX and as an answer. */
const conicEq = (one, two, sign) => ({
  tex: [one, two].map(([l, v, b]) => (b === 1 ? sqr(l, v) : raw`\frac{${sqr(l, v)}}{${b}}`)).join(` ${sign} `) + ' = 1',
  answer: equation(`${[one, two].map(([l, v, b]) => `${sqr(l, v)}${b === 1 ? '' : `/${b}`}`).join(` ${sign} `)} = 1`),
});
/** An ellipse from its center and the bottoms under x and y, with the bigger one first. */
const ellipse$ = (h, k, A, B) => (A > B ? conicEq(['x', h, A], ['y', k, B], '+') : conicEq(['y', k, B], ['x', h, A], '+'));
/** A hyperbola that opens along x or y: a² goes under that letter. */
const hyperbola$ = (way, h, k, A, B) => (way === 'x' ? conicEq(['x', h, A], ['y', k, B], '-') : conicEq(['y', k, A], ['x', h, B], '-'));
const circle$ = (h, k, n) => ({ tex: `${sqr('x', h)} + ${sqr('y', k)} = ${T(n)}`, answer: equation(`${sqr('x', h)} + ${sqr('y', k)} = ${S(n)}`) });
const circleT = (h, k, n) => terms([1, 'x^2'], [1, 'y^2'], [-2 * h, 'x'], [-2 * k, 'y'], [h * h + k * k - n, '']);
/** A point that is `far` from (h, k) in the direction of x or y. */
const go = (way, [h, k], far) => (way === 'x' ? [add(h, far), k] : [h, add(k, far)]);
const P2 = (...list) => points(list.map((p) => p.map(S)));
/** A(x - h)^2 + B(y - k)^2 = R multiplied out, and the steps that get it back. The letter that goes first can be y. */
const opened = (A, B, h, k, R) => {
  const E = A * h * h + B * k * k - R;
  const list = [['x', A, h], ['y', B, k]];
  if (A < 0) list.reverse();
  const front = (c, i) => (i ? (c < 0 ? ' - ' : ' + ') : c < 0 ? '-' : '') + (Math.abs(c) === 1 ? '' : Math.abs(c));
  const sumOf = (inside) => list.map(([l, c, v], i) => front(c, i) + (Math.abs(c) === 1 && !i ? inside(l, v) : `(${inside(l, v)})`)).join('');
  const sq$ = (c, l, v, i) => front(c, i) + sqr(l, v);
  const grown = list.filter(([, , v]) => v).map(([, c, v]) => (c === 1 ? `${v * v}` : raw`${c} \cdot ${v * v} = ${c * v * v}`));
  const left = list.map(([l, c, v], i) => sq$(c, l, v, i)).join('');
  return {
    tex: `${terms(...list.map(([l, c]) => [c, `${l}^2`]), [-2 * A * h, 'x'], [-2 * B * k, 'y'], [E, ''])} = 0`,
    left,
    work: [
      'Put each letter’s terms together', raw`${E ? 'Move the plain number to the other side.' : 'There is no plain number to move.'}${list.some(([, c]) => Math.abs(c) !== 1) ? ' Take out the number in front of each square:' : list.some(([, c]) => c < 0) ? ' Take out the minus sign in front of the second square:' : ''} $$${sumOf((l, v) => terms([1, `${l}^2`], [-2 * v, l]))} = ${-E || 0}$$`,
      'Complete the squares', raw`${list.filter(([, , v]) => v).map(([l, , v]) => `For $${l}$, half of $${-2 * v}$ is $${-v}$, and $${par(-v)}^2 = ${v * v}$.`).join(' ')} Add these inside the parentheses. On the right side, add what that really adds: $${grown.join('$ and $')}$. $$${left} = ${R}$$`,
    ],
  };
};
/** The same work for a circle, x^2 + y^2 with nothing in front. */
const center$ = (h, k, n) => [
  'Complete the squares', raw`${[['x', h], ['y', k]].map(([l, v]) => `For $${l}$, half of $${-2 * v}$ is $${-v}$, and $${par(-v)}^2 = ${v * v}$.`).join(' ')} Move the plain number over, and add ${h * h} and ${k * k} to both sides: $$${sqr('x', h)} + ${sqr('y', k)}$$ $$= ${[n - h * h - k * k, h * h, k * k].filter((x, i) => i || x).join(' + ')} = ${n}$$`,
];
const ACROSS = { x: 'sideways', y: 'up and down' };
/** √5/2 as a square, 5/4, and as TeX. */
const eTeX = (e) => (`${e}`.includes('√') ? e.replace(/√(\d+)(?:\/(\d+))?/, (_, n, d) => (d ? raw`\tfrac{\sqrt{${n}}}{${d}}` : raw`\sqrt{${n}}`)) : T(frac(e)));
const eSquared = (e) => { const [, r, n, d = '1'] = `${e}`.match(/(√?)(\d+)(?:\/(\d+))?/); return q(r ? +n : n * n, d * d); };
// Statistics.
const inOrder = (list) => [...list].sort((a, b) => a - b);
/** A list of numbers in words: 4, 0, −1, 7. */
const sayList = (list) => list.map(minus).join(', ');
const meanOf = (list) => q(sum(list), list.length);
/** The median of a list that is in order, and how to find it. */
const medianOf = (list) => { const h = list.length / 2; return isWhole(h) ? q(list[h - 1] + list[h], 2) : list[Math.floor(h)]; };
const medianT = (list) => {
  const h = Math.floor(list.length / 2);
  return list.length % 2
    ? `There are ${list.length} numbers, so the median is the ${nth(h + 1)} one, ${minus(list[h])}.`
    : raw`There are ${list.length} numbers, so the median is halfway between the ${nth(h)} and the ${nth(h + 1)}: $$(${list[h - 1]} + ${par(list[h])}) \div 2 = ${T(medianOf(list))}$$`;
};
/** The number that comes up the most, or null when two tie. */
const modeOf = (list) => {
  const times$ = [...new Set(list)].map((x) => [list.filter((y) => y === x).length, x]).sort((a, b) => b[0] - a[0]);
  return times$[0][0] > (times$[1]?.[0] ?? 0) ? times$[0][1] : null;
};
/** 4 + (-3) + 7 */
const sumT = (list) => list.map((x, i) => (i ? par(x) : T(x))).join(' + ');
/** A fraction as a decimal when it ends, in TeX. */
const decimalT = (x) => `${tidy(size(x), 6)}`;
/** .312 as people say it in baseball, 312. */
const batting = (hits, bats) => Math.round((1000 * hits) / bats);
/** 43/5, or 42/8 = 21/4. */
const lowestT = (n, d) => (gcd(n, d) > 1 ? `\\tfrac{${n}}{${d}} = ${T(q(n, d))}` : T(q(n, d)));

export default {
  'algebraic-fractions': {
    '3a'({ P: A, Q: B, R, a, b }) {
      const [r, s] = [A + B - R, A * b + B * a - R * b];
      if (a === b || !r || !s || gcd(r, s) > 1 || s === r * a || s === r * b) return null;
      const last = terms([r, 'x'], [s, '']);
      const ans = fraction(`${R}`, X(a));
      const both = A + B;
      return problem({ A, B, a, b, r, s },
        raw`Simplify: $$${fr$(A, X(a))} + ${fr$(B, X(b))} - ${fr$(last, QUAD(a, b))}$$`,
        ans.answer,
        'Find the common bottom', raw`Factor the last bottom: $$${QUAD(a, b)} = ${P(a)}${P(b)}$$ That is the common bottom.`,
        'Write the tops over it', raw`Multiply the first top by $${P(b)}$ and the second one by $${P(a)}$: $$${group(A, X(b))} + ${group(B, X(a))} - (${last})$$`,
        'Combine the tops', raw`The minus sign changes both signs in the last top: $$${terms([A, 'x'], [A * b, ''], [B, 'x'], [B * a, ''], [-r, 'x'], [-s, ''])}$$ $$= ${terms([both - r, 'x'], [R * b, ''])}$$`,
        'Factor and cancel', raw`$$${fr$(`${group(R, X(b))}`, `${P(a)}${P(b)}`)} = ${ans.tex}$$`);
    },
    '3b'({ a, b, k }) {
      if (a === b || a * a - k * a + k * b === 0) return null;
      const top = poly([1, k, k * b]);
      const ans = fraction(top, `x${P(a)}${P(b)}`);
      return problem({ a, b, k },
        raw`Simplify: $$${fr$('x', QUAD(a, b))} + ${fr$(k, poly([1, a, 0]))}$$`,
        ans.answer,
        'Factor the bottoms', raw`$$${QUAD(a, b)} = ${P(a)}${P(b)}$$ $$${poly([1, a, 0])} = x${P(a)}$$ Both of them have $${P(a)}$, so the common bottom is $x${P(a)}${P(b)}$.`,
        'Write the tops over it', raw`The first bottom is missing $x$, and the second one is missing $${P(b)}$: $$${fr$(raw`x \cdot x + ${group(k, X(b))}`, `x${P(a)}${P(b)}`)}$$`,
        'Combine the tops', raw`$$${ans.tex}$$ None of the bottom's factors goes into the top, so nothing cancels.`,
        'Check with a number', checkWith((x) => [x / ((x + a) * (x + b)), k / (x * (x + a)), (x * x + k * x + k * b) / (x * (x + a) * (x + b))], [-a, -b, 0]));
    },
    '3c'({ roots: [a, b, c, d, e] }) {
      const ans = fraction(X(a), X(c));
      return problem({ roots: [a, b, c, d, e] },
        raw`Perform the indicated operations and simplify: $$${fr$(QUAD(a, b), QUAD(c, d))} \div ${fr$(QUAD(b, c), QUAD(d, e))} \cdot ${fr$(QUAD(c, d), QUAD(d, e))}$$`,
        ans.answer,
        'Factor every top and bottom', raw`$$${fr$(P(a) + P(b), P(c) + P(d))} \div ${fr$(P(b) + P(c), P(d) + P(e))} \cdot ${fr$(P(c) + P(d), P(d) + P(e))}$$`,
        'Turn over the second fraction', raw`To divide by a fraction, multiply by its flip. Only the fraction after the $\div$ turns over: $$${fr$(P(a) + P(b), P(c) + P(d))} \cdot ${fr$(P(d) + P(e), P(b) + P(c))} \cdot ${fr$(P(c) + P(d), P(d) + P(e))}$$`,
        'Cancel', raw`One top and one bottom have each of these: $${P(b)}$ and $${P(e)}$. $${P(d)}$ cancels twice. $${P(c)}$ is on the bottom twice and on top once, so one of them is left: $$${ans.tex}$$`);
    },
    '3d'({ r, t }) {
      if (Math.abs(r) === Math.abs(t)) return null;
      const out = poly([-1, -t]);
      return problem({ r, t },
        raw`Simplify: $$${fr$(QUAD(-r, t), terms([r, ''], [-1, 'x']))}$$`,
        expression(out, { form: 'polynomial', help: 'Type an expression like 3x + 2.' }),
        'Factor the top', raw`Find two numbers that multiply to ${minus(-r * t)} and add to ${minus(t - r)}. They are ${minus(-r)} and ${minus(t)}: $$${QUAD(-r, t)} = ${P(-r)}${P(t)}$$`,
        'Turn the bottom around', raw`The bottom is $${P(-r)}$ with the signs changed: $$${terms([r, ''], [-1, 'x'])} = -${P(-r)}$$`,
        'Cancel', raw`$$${fr$(P(-r) + P(t), `-${P(-r)}`)} = -${P(t)}$$ $$= ${out}$$`);
    },
    '3e'({ a, b }) {
      if (a === b) return null;
      const small = (n, under) => (n ? `${n < 0 ? ' - ' : ' + '}${dfr(Math.abs(n), under)}` : '');
      const ans = fraction('x', X(b));
      return problem({ a, b },
        raw`Simplify: $$\frac{1${small(a, 'x')}}{1${small(a + b, 'x')}${small(a * b, 'x^2')}}$$`,
        ans.answer,
        'Clear the small fractions', raw`The small bottoms are $x$ and $x^2$. Multiply the big top and the big bottom by $x^2$: $$${fr$(poly([1, a, 0]), QUAD(a, b))}$$`,
        'Factor', raw`$$${fr$(`x${P(a)}`, P(a) + P(b))}$$`,
        'Cancel', raw`$$${ans.tex}$$`);
    },
    '3f'({ A, B, a, b, x }) {
      const C = A * (x + b) + B * (x + a);
      if (a === b || x === -a || x === -b || !C || Math.abs(C) > 99) return null;
      const right = C < 0 ? raw`-${fr$(-C, QUAD(a, b))}` : fr$(C, QUAD(a, b));
      return problem({ A, B, a, b, C },
        raw`Find all values of $x$, such that $$${fr$(A, X(a))} + ${fr$(B, X(b))} = ${right}$$`,
        number(`${x}`),
        'Factor the last bottom', raw`$$${QUAD(a, b)} = ${P(a)}${P(b)}$$ So $x$ can't be $${-a}$ or $${-b}$, because those make a bottom 0.`,
        'Multiply by the common bottom', raw`Multiply every term by $${P(a)}${P(b)}$: $$${group(A, X(b))} + ${group(B, X(a))} = ${C}$$`,
        'Solve', raw`$$${terms([A + B, 'x'], [A * b + B * a, ''])} = ${C}$$ $$${A + B}x = ${C - A * b - B * a}$$ $$x = ${x}$$`,
        'Check', raw`Put in $x = ${x}$. The left side is $$${T(q(A, x + a))}${plus(q(B, x + b))} = ${T(add(q(A, x + a), q(B, x + b)))}$$ The right side is $$${C} \div ${par((x + a) * (x + b))} = ${T(q(C, (x + a) * (x + b)))}$$`);
    },
    '3g'({ p, q: s, r, m, n }) {
      if (m === n || p === m || s === n) return null;
      const list = addP(expand([1, -p], [1, -n]), expand([1, -s], [1, -m]), [0, 1, r]);
      const [a, b, c] = list;
      const bottom = QUAD(-m, -n);
      if (!c || b === 0) return null;
      return problem({ p, s, r, m, n },
        raw`If $$${fr$(X(-p), X(-m))} + ${fr$(X(-s), X(-n))} + ${fr$(X(r), bottom)}$$ $$= ${fr$('ax^2 + bx + c', bottom)}$$ find the value of $a + b + c$.`,
        number(`${a + b + c}`),
        'Use the common bottom', raw`$$${bottom} = ${P(-m)}${P(-n)}$$ Multiply each top by what its bottom is missing: $$${P(-p)}${P(-n)} + ${P(-s)}${P(-m)} + ${P(r)}$$`,
        'Multiply out and add', raw`$$(${QUAD(-p, -n)}) + (${QUAD(-s, -m)}) + ${P(r)}$$ $$= ${poly(list)}$$`,
        'Add the three numbers', raw`$$${a}${plus(b)}${plus(c)} = ${a + b + c}$$`,
        'Check with x = 1', raw`When $x = 1$, $ax^2 + bx + c$ is $a + b + c$. So put $x = 1$ into the tops: $$${pr(1 - p)}${pr(1 - n)} + ${pr(1 - s)}${pr(1 - m)} + ${pr(1 + r)} = ${a + b + c}$$`);
    },
    '3h'({ r, t, b }) {
      const [a, c] = [-(r + t), (-r * t) / b];
      if (!a || !Number.isInteger(c)) return null;
      return problem({ a, b, c },
        raw`Solve for $x$: $$${fr$(X(a), b)} = ${fr$(c, 'x')}$$`,
        two$(r, t),
        'Cross multiply', raw`$$x${P(a)} = ${b} \cdot ${c}$$ $$${poly([1, a, 0])} = ${b * c}$$`,
        'Get 0 on one side and factor', raw`$$${poly([1, a, -b * c])} = 0$$ $$${factor(r)}${factor(t)} = 0$$`,
        'Write both answers', raw`$$${orT(r, t)}$$ Neither one makes a bottom 0.`,
        'Check', raw`$$${[r, t].map((x) => raw`${fr$(`${x}${plus(a)}`, b)} = ${T(q(x + a, b))} \text{ and } ${c} \div ${par(x)} = ${T(q(c, x))}`).join('$$ $$')}$$`);
    },
    '4a'({ A, B, p, q: s, x }) {
      const C = -A * (x + s) + B * (x - p);
      if (A === B || x === p || x === -s || C < 1 || C > 99) return null;
      const bottom = QUAD(-p, s);
      return problem({ A, B, p, s, C },
        raw`Find all values of $x$ such that $$${fr$(A, `${p} - x`)} + ${fr$(B, X(s))} = ${fr$(C, bottom)}$$`,
        number(`${x}`),
        'Turn the first bottom around', raw`$${p} - x$ is $-1$ times $${P(-p)}$. So the first fraction is $$-${fr$(A, X(-p))}$$`,
        'Factor the last bottom', raw`$$${bottom} = ${P(-p)}${P(s)}$$ So $x$ can't be ${p} or $${-s}$.`,
        'Multiply by the common bottom', raw`$$-${group(A, X(s))} + ${group(B, X(-p))} = ${C}$$ $$${terms([-A, 'x'], [-A * s, ''], [B, 'x'], [-B * p, ''])} = ${C}$$`,
        'Solve', raw`$$${times(B - A, 'x')} = ${C + A * s + B * p}$$ $$x = ${x}$$`,
        'Check', raw`The left side is $$${T(q(A, p - x))}${plus(q(B, x + s))} = ${T(add(q(A, p - x), q(B, x + s)))}$$ The right side is $$${C} \div ${par((x - p) * (x + s))} = ${T(q(C, (x - p) * (x + s)))}$$`);
    },
    '4b'({ C, D, p, q: s, ask }) {
      const top = [C + D, C * s - D * p];
      if (C === D || !top[1] && !top[0]) return null;
      const say = {
        pair: ['Find the values of $C$ and $D$. Write your answer as $(C, D)$.', pair(`${C}`, `${D}`), raw`$$(C, D) = (${C}, ${D})$$`],
        product: ['Find the value of $CD$.', number(`${C * D}`), raw`$$CD = ${pr(C)}${pr(D)} = ${C * D}$$`],
        difference: ['Find the value of $C - D$.', number(`${C - D}`), raw`$$C - D = ${C} - ${par(D)} = ${C - D}$$`],
      }[ask];
      const at = (x) => top[0] * x + top[1];
      return problem({ p, s, top, ask },
        raw`The equation $$${fr$('C', X(-p))} + ${fr$('D', X(s))} = ${fr$(terms([top[0], 'x'], [top[1], '']), QUAD(-p, s))}$$ is true for every $x$ that doesn't make a bottom 0. ${say[0]}`,
        say[1],
        'Multiply by the common bottom', raw`$$${QUAD(-p, s)} = ${P(-p)}${P(s)}$$ $$C${P(s)} + D${P(-p)} = ${terms([top[0], 'x'], [top[1], ''])}$$ This is true for every $x$, so pick easy numbers.`,
        'Make one letter drop out', raw`Put in $x = ${p}$, so that $D$ is times 0: $$${p + s}C = ${at(p)}$$ $$C = ${C}$$`,
        'Make the other one drop out', raw`Put in $x = ${-s}$, so that $C$ is times 0: $$${-s - p}D = ${at(-s)}$$ $$D = ${D}$$`,
        'Write the answer', say[2]);
    },
    '4c'({ slow, d }, r) {
      const fast = slow - d;
      if (fast < 2 || d * 3 < slow / 4) return null;
      const t = q(slow * fast, slow + fast);
      if (60 % t.d || size(t) < 1) return null;
      const other = div(mul(d, t), slow);
      const [one, two] = r.distinct(2, 0, NAMES.length - 1).map((i) => NAMES[i]);
      const job = r.pick(['paint a fence', 'clean the gym', 'rake the field', 'wash all the buses', 'set up the stage']);
      const [h, m] = [Math.floor(size(t)), Math.round((size(t) % 1) * 60)];
      const quad = [t.d, -(d * t.d + 2 * t.n), d * t.n];
      return problem({ d, h, m },
        raw`${one} can ${job} in ${people(d, 'hour', 'hours')} less than ${two} can. If they work together, it takes them ${people(h, 'hour', 'hours')}${m ? ` and ${people(m, 'minute', 'minutes')}` : ''}. How many hours does it take ${two} to do the job alone?`,
        number(`${slow}`, { units: ['hours'] }),
        'Say how much gets done in one hour', raw`Let $x$ be the hours for ${two}. Then ${one} takes $x - ${d}$ hours. In one hour, they do $\frac{1}{x}$ and $\frac{1}{x - ${d}}$ of the job. Together they take ${m ? raw`$${mixed(t)}$ hours` : people(h, 'hour', 'hours')}: $$\frac{1}{x} + \frac{1}{x - ${d}} = ${T(div(1, t))}$$`,
        'Clear the fractions', raw`Multiply by $${t.n}x(x - ${d})$: $$${t.n}(x - ${d}) + ${t.n}x = ${t.d === 1 ? '' : t.d}x(x - ${d})$$ $$${poly(quad)} = 0$$`,
        'Factor', raw`$$${factor(slow)}${factor(other)} = 0$$ $$${orT(slow, other)}$$`,
        'Throw one out', raw`$x = ${T(other)}$ would make $x - ${d}$ negative. So ${two} takes ${slow} hours, and ${one} takes ${fast} hours.`,
        'Check', raw`$$\tfrac{1}{${slow}} + \tfrac{1}{${fast}} = ${T(add(q(1, slow), q(1, fast)))}$$`);
    },
    '4d'({ fill, drain, full }, r) {
      const part = frac(full);
      const left = sub(1, part);
      const time = div(mul(left, fill * drain), drain - fill);
      if (drain <= fill || time.d > 1 || time.n > 90) return null;
      const thing = r.pick(['A water tank', 'An oil tank', 'A swimming pool', 'A fish tank at the zoo']);
      const rate = q(drain - fill, fill * drain);
      return problem({ fill, drain, full },
        raw`${thing} can be filled in ${fill} hours and drained in ${drain} hours. How many hours will it take to fill it if it is $${T(part)}$ full and both the pipe and the drain are open?`,
        number(S(time), { units: ['hours'] }),
        'Find what happens in one hour', raw`The pipe fills $\tfrac{1}{${fill}}$ of it, and the drain empties $\tfrac{1}{${drain}}$ of it: $$\tfrac{1}{${fill}} - \tfrac{1}{${drain}} = ${T(rate)}$$`,
        'Find how much is empty', raw`$$1 - ${T(part)} = ${T(left)}$$`,
        'Divide', raw`$$${T(left)} \div ${T(rate)} = ${T(time)}$$ It takes ${T(time)} hours.`,
        'Check', raw`In ${T(time)} hours the pipe brings in $${T(q(time.n, fill))}$ of a tank, and the drain takes out $${T(q(time.n, drain))}$: $$${T(part)} + ${T(q(time.n, fill))} - ${T(q(time.n, drain))} = 1$$`);
    },
    '4e'({ a, b, c, d }) {
      if (new Set([a, b, -b, -c, -d]).size < 5) return null;
      const cubic = expand([1, -a], [1, 0, -b * b]);
      return problem({ a, b, c, d },
        raw`Express in simplest terms: $$${fr$(poly(cubic), QUAD(-b, c))}$$ $$\cdot\ ${fr$(QUAD(c, d), QUAD(b, d))}$$`,
        expression(X(-a), { form: 'polynomial', help: 'Type an expression like 3x + 2.' }),
        'Factor the cubic by grouping', raw`$$x^2${P(-a)}${-b * b < 0 ? ' - ' : ' + '}${b * b}${P(-a)}$$ $$= ${P(-a)}(x^2 - ${b * b})$$ $$= ${P(-a)}${P(-b)}${P(b)}$$`,
        'Factor the quadratics', raw`$$${QUAD(-b, c)} = ${P(-b)}${P(c)}$$ $$${QUAD(c, d)} = ${P(c)}${P(d)}$$ $$${QUAD(b, d)} = ${P(b)}${P(d)}$$`,
        'Cancel', raw`$$${fr$(P(-a) + P(-b) + P(b), P(-b) + P(c))} \cdot ${fr$(P(c) + P(d), P(b) + P(d))}$$ Every factor cancels but one: $$${X(-a)}$$`);
    },
    '4f'({ p, b, c, m, n, a }) {
      if (a === p || gcd(b, c) > 1 || gcd(m, n) > 1 || (b === m && c === n)) return null;
      const L = (u, v) => `(${terms([u, 'x'], [v, ''])})`;
      const quad = (u, v, w) => poly(expand([u, v], [1, w]));
      return problem({ p, b, c, m, n, a },
        raw`$$${fr$(`${p * p} - x^2`, quad(b, c, -p))}$$ divided by $$${fr$(quad(m, n, p), quad(m, n, -a))}$$ gives a result of $\frac{a - x}{bx + c}$ in simplest form. Find the value of $a + b + c$.`,
        number(`${a + b + c}`),
        'Factor everything', raw`$$${p * p} - x^2 = (${p} - x)(${p} + x)$$ $$${quad(b, c, -p)} = ${L(b, c)}${P(-p)}$$ $$${quad(m, n, p)} = ${L(m, n)}${P(p)}$$ $$${quad(m, n, -a)} = ${L(m, n)}${P(-a)}$$`,
        'Turn over the second fraction and multiply', raw`$$${fr$(`(${p} - x)(${p} + x)`, `${L(b, c)}${P(-p)}`)} \cdot ${fr$(`${L(m, n)}${P(-a)}`, `${L(m, n)}${P(p)}`)}$$`,
        'Cancel', raw`$${L(m, n)}$ and $${P(p)}$ cancel. $(${p} - x)$ is $-1$ times $${P(-p)}$, so those leave $-1$: $$${fr$(`-${P(-a)}`, terms([b, 'x'], [c, '']))} = ${fr$(`${a} - x`, terms([b, 'x'], [c, '']))}$$`,
        'Add', raw`$$a + b + c = ${a} + ${b} + ${c} = ${a + b + c}$$`);
    },
    '4g'({ b, c, letters }) {
      const [x, a, y] = [...letters];
      if (b === c) return null;
      const sqs = (...l) => abc(...l).replace(/[a-z]/g, '$&^2');
      return problem({ b, c, letters: [x, a, y] },
        raw`Factor completely: $$${sqs(a, x)} - ${b * b}${sqs(a, y)} - ${c * c}${sqs(x)} + ${b * b * c * c}${sqs(y)}$$`,
        expression(`(${x} - ${b}${y})(${x} + ${b}${y})(${a} - ${c})(${a} + ${c})`, { form: 'factored completely' }),
        'Group the terms', raw`Take $${a}^2$ out of the first two terms, and $-${c * c}$ out of the last two: $$${a}^2(${x}^2 - ${b * b}${y}^2) - ${c * c}(${x}^2 - ${b * b}${y}^2)$$`,
        'Take out the same part', raw`$$(${x}^2 - ${b * b}${y}^2)(${a}^2 - ${c * c})$$`,
        'Factor each difference of squares', raw`$$(${x} - ${b}${y})(${x} + ${b}${y})(${a} - ${c})(${a} + ${c})$$`);
    },
    '4h'({ p, tops: f, ends: e, fronts: n, backs: k }) {
      const L = (u, v) => poly([u, v]);
      if (range(0, 2).some((i) => gcd(n[i], k[i]) > 1 || (k[i] === -p * n[i]) || (e[i] === -p * f[i]) || (f[i] === n[i] && e[i] === k[i]) || gcd(f[i], e[i]) > 1)) return null;
      const top = [f[0] + f[1] - f[2], e[0] + e[1] - e[2]];
      if (!top[0] || !top[1] || gcd(...top) > 1 || top[0] < 0 || (top[1] === -p * top[0])) return null;
      const one = (i) => fr$(poly(expand([n[i], k[i]], [f[i], e[i]])), poly(expand([n[i], k[i]], [1, -p])));
      const ans = fraction(L(...top), X(-p));
      return problem({ p, f, e, n, k },
        raw`Simplify: $$\begin{aligned} ${one(0)} &+ ${one(1)} \\ &- ${one(2)} \end{aligned}$$`,
        ans.answer,
        'Factor each fraction and cancel', raw`${range(0, 2).map((i) => raw`$$${fr$(`(${L(n[i], k[i])})(${L(f[i], e[i])})`, `(${L(n[i], k[i])})${P(-p)}`)} = ${fr$(L(f[i], e[i]), X(-p))}$$`).join(' ')}`,
        'Combine the tops', raw`All three bottoms are $${X(-p)}$ now. Change both signs in the last top: $$${terms([f[0], 'x'], [e[0], ''], [f[1], 'x'], [e[1], ''], [-f[2], 'x'], [-e[2], ''])} = ${L(...top)}$$`,
        'Write the answer', raw`$$${ans.tex}$$`);
    },
    '5a'({ a, b, p, q: s, x }) {
      if (p === s || a === p || b === s || x === -p || x === -s || !x) return null;
      const left = addP(expand([1, a], [1, s]), expand([1, b], [1, p]));
      const gone = expand([1, -x], [1, p]);
      const right = addP(left, timesP(-1, gone));
      const factors = [expand([1, p], [1, 0]), 0];
      if (!right[2] || right[2] === right[1] * p - p * p || Math.abs(right[2]) > 99 || !factors) return null;
      return problem({ a, b, p, s, right },
        raw`Solve for $x$: $$${fr$(X(a), X(p))} + ${fr$(X(b), X(s))} = ${fr$(poly(right), QUAD(p, s))}$$`,
        number(`${x}`),
        'Find the common bottom', raw`$$${QUAD(p, s)} = ${P(p)}${P(s)}$$ So $x$ can't be $${-p}$ or $${-s}$.`,
        'Multiply by it', raw`$$${P(a)}${P(s)} + ${P(b)}${P(p)} = ${poly(right)}$$ $$${poly(left)} = ${poly(right)}$$`,
        'Get 0 on one side and factor', raw`$$${poly(gone)} = 0$$ $$${factor(x)}${factor(-p)} = 0$$ $$${orT(x, -p)}$$`,
        'Throw out the false answer', raw`$x = ${-p}$ makes the first bottom 0. So the only answer is $x = ${x}$.`,
        'Check', raw`The left side is $$${T(q(x + a, x + p))}${plus(q(x + b, x + s))} = ${T(add(q(x + a, x + p), q(x + b, x + s)))}$$ The right side is $$${par(right[0] * x * x + right[1] * x + right[2])} \div ${par((x + p) * (x + s))} = ${T(q(right[0] * x * x + right[1] * x + right[2], (x + p) * (x + s)))}$$`);
    },
    '5b'({ a, b, p, t }) {
      if (p <= t || gcd(p, t) > 1) return null;
      const k = q(p * p - t * t, p * t);
      const [one, two] = [q(p * b + t * a, p - t), q(t * b - p * a, p + t)];
      if (one.d > 7 || two.d > 9 || !two.n) return null;
      const u = raw`\frac{x + ${a}}{x - ${b}}`;
      const quad = [p * t, -(p * p - t * t), -p * t];
      return problem({ a, b, k: [k.n, k.d] },
        raw`Find all value(s) of $x$ such that $$${u} - \frac{x - ${b}}{x + ${a}} = ${k.d === 1 ? k.n : raw`\frac{${k.n}}{${k.d}}`}$$`,
        two$(one, two),
        'Use one letter', raw`The second fraction is the first one turned over. Let $u = ${u}$: $$u - \frac{1}{u} = ${T(k)}$$`,
        'Solve for u', raw`Multiply by $${k.d === 1 ? '' : k.d}u$: $$${poly(quad, 'u')} = 0$$ $$${factor(q(p, t), 'u')}${factor(q(-t, p), 'u')} = 0$$ $$u = ${T(q(p, t))} \text{ or } u = ${T(q(-t, p))}$$`,
        'Go back to x with the first one', raw`$$${u} = ${T(q(p, t))}$$ $$${group(t, `x + ${a}`)} = ${group(p, `x - ${b}`)}$$ $$${t * a + p * b} = ${times(p - t, 'x')}$$ $$x = ${T(one)}$$`,
        'Go back to x with the second one', raw`$$${u} = ${T(q(-t, p))}$$ $$${group(p, `x + ${a}`)} = ${group(-t, `x - ${b}`)}$$ $$${p + t}x = ${t * b - p * a}$$ $$x = ${T(two)}$$ Neither answer makes a bottom 0.`);
    },
    '5c'({ A, B, C, p, q: s }) {
      if (Math.abs(s) === p || !s) return null;
      const top = addP(timesP(A, expand([1, p], [1, s])), timesP(B, expand([1, -p], [1, s])), timesP(C, [1, 0, -p * p]));
      if (!top[0] || Math.abs(top[2]) > 150) return null;
      const at = (x) => top[0] * x * x + top[1] * x + top[2];
      const step = (x, letter, n, value) => raw`Put in $x = ${x}$: $$${at(x)} = ${par(n[0])} \cdot ${par(n[1])} \cdot ${letter}$$ $$${letter} = ${at(x)} \div ${par(n[0] * n[1])} = ${value}$$`;
      return problem({ p, s, top },
        raw`If the following equation is an identity, find the values of $A$, $B$ and $C$: $$${fr$(poly(top), `(x^2 - ${p * p})${P(s)}`)} = ${fr$('A', X(-p))} + ${fr$('B', X(p))} + ${fr$('C', X(s))}$$ Write your answer as $(A, B, C)$.`,
        pair(`${A}`, `${B}`, `${C}`),
        'Multiply by the common bottom', raw`$x^2 - ${p * p} = ${P(-p)}${P(p)}$, so: $$\begin{aligned} ${poly(top)} &= A${P(p)}${P(s)} \\ &\quad + B${P(-p)}${P(s)} \\ &\quad + C${P(-p)}${P(p)} \end{aligned}$$ It is true for every $x$. Pick the numbers that make two of the parts 0.`,
        'Find A', step(p, 'A', [2 * p, p + s], A),
        'Find B', step(-p, 'B', [-2 * p, s - p], B),
        'Find C', step(-s, 'C', [-s - p, p - s], C),
        'Check', raw`The $x^2$ terms have to match: $$${A}${plus(B)}${plus(C)} = ${top[0]}$$`);
    },
    '5d'({ fast, slow, half }, r) {
      const t = q(half, 2);
      const D = size(mul(fast, t));
      const t2 = q(D, slow);
      const d = fast - slow;
      if (d < 1 || !Number.isInteger(D) || t2.d > 2 || D > 90) return null;
      const all$ = add(t, t2);
      const k = all$.d;
      const quad = [all$.n, -(all$.n * d + 2 * D * k), D * k * d];
      const g = quad.map(Math.abs).reduce(gcd);
      const other = q(D * k * d, all$.n * fast);
      const name = r.pick(NAMES);
      return problem({ D, d, total: [all$.n, all$.d] },
        raw`${name} rode a bike along the same ${D}-mile trail twice. The average speed for the second trip was ${people(d, 'mile', 'miles')} per hour less than for the first trip. The total time for the two trips was $${mixed(all$)}$ hours. How many hours did the first trip take?`,
        number(S(t), { units: ['hours'] }),
        'Write the two times', raw`Let $x$ be the first speed. Time is distance over speed: $$\frac{${D}}{x} + \frac{${D}}{x - ${d}} = ${T(all$)}$$`,
        'Clear the fractions', raw`Multiply by $${k === 1 ? '' : k}x(x - ${d})$: $$${D * k}(x - ${d}) + ${D * k}x = ${times(all$.n, `x(x - ${d})`)}$$ $$${poly(quad.map((n) => n / g))} = 0$$`,
        'Solve', raw`This factors, or you can use the quadratic formula: $$${orT(fast, other)}$$ $x = ${T(other)}$ would make the second speed negative or 0. So the first speed is ${fast} miles per hour.`,
        'Find the time', raw`$$${D} \div ${fast} = ${T(t)}$$ The first trip took $${mixed(t)}$ hours.`,
        'Check', raw`The second trip took $${D} \div ${slow} = ${T(t2)}$ hours: $$${T(t)} + ${T(t2)} = ${T(all$)}$$`);
    },
    '5e'({ hours, more, pay }, r) {
      const d = (pay * more) / (hours + more);
      const W = pay * hours;
      if (!Number.isInteger(d) || d > pay / 2 || d < 1 || W > 1500) return null;
      const [pro, helper] = r.pick([['plumber', 'An apprentice'], ['electrician', 'A helper'], ['painter', 'A new painter'], ['carpenter', 'A trainee']]);
      return problem({ W, d, more },
        raw`An experienced ${pro} made ${usd(W)} for working on a certain job. ${helper}, who makes ${usd(d)} less per hour, also made ${usd(W)}, but worked ${people(more, 'hour', 'hours')} more. How many dollars does the experienced ${pro} make per hour?`,
        number(`${pay}`, { units: ['dollars', 'dollars per hour'] }),
        'Write the two times', raw`Let $x$ be the pay per hour. Hours are the total divided by the pay per hour, and the two times are ${more} apart: $$\frac{${W}}{x - ${d}} - \frac{${W}}{x} = ${more}$$`,
        'Clear the fractions', raw`Multiply by $x(x - ${d})$: $$${W}x - ${W}(x - ${d}) = ${times(more, `x(x - ${d})`)}$$ $$${W * d} = ${times(more, `x(x - ${d})`)}$$${more > 1 ? raw` Divide by ${more}: $$${(W * d) / more} = x(x - ${d})$$` : ''}`,
        'Solve', raw`$$${poly([1, -d, -pay * (pay - d)])} = 0$$ $$${factor(pay)}${factor(d - pay)} = 0$$ Pay can't be negative, so $x = ${pay}$.`,
        'Check', raw`$$${W} \div ${pay} = ${hours}$$ $$${W} \div ${pay - d} = ${hours + more}$$ Those are ${more} apart.`);
    },
    '5f'({ r: root$, t }) {
      const x1 = frac(root$);
      const a = mul(x1, t);
      const k = sub(t, x1);
      if (a.d > 1 || !k.n) return null;
      const A = a.n;
      const quad = [k.d, k.n, -A * k.d];
      return problem({ a: A, k: [k.n, k.d] },
        raw`Find all real values of $x$ such that $$\frac{${dfr(A * A, 'x^2')} - x^2}{${dfr(A, 'x')} + x} = ${k.d === 1 ? k.n : raw`${k.n < 0 ? '-' : ''}\frac{${Math.abs(k.n)}}{${k.d}}`}$$`,
        two$(x1, -t),
        'Factor the big top', raw`It is a difference of squares: $$\frac{${A * A}}{x^2} - x^2 = \left(\frac{${A}}{x} - x\right)\left(\frac{${A}}{x} + x\right)$$`,
        'Cancel', raw`The bottom is one of those parts: $$\frac{${A}}{x} - x = ${T(k)}$$`,
        'Clear the fraction', raw`Multiply by $${k.d === 1 ? '' : k.d}x$ and get 0 on one side: $$${poly(quad)} = 0$$`,
        'Factor', raw`$$${factor(x1)}${factor(-t)} = 0$$ $$${orT(x1, -t)}$$`,
        'Check', raw`$$${[x1, mul(-1, t)].map((x) => `${A} \\div ${par(x)} - ${par(x)} = ${T(sub(div(A, x), x))}`).join('$$ $$')}$$`);
    },
    '5g'({ k, m, n }) {
      if (n <= m) return null;
      const g = gcd(gcd(k + m, k + n), k * (n - m));
      const [u, v, w] = [(k + m) / g, (k + n) / g, (k * (n - m)) / g]; // ub = va + w
      const found = range(1, 60).filter((a) => (v * a + w) % u === 0).map((a) => [a, (v * a + w) / u]);
      const best = found.findIndex(([a, b]) => gcd(a, b) === 1 && b !== n);
      if (best < 0 || best > 3 || u === 1) return null;
      const [a, b] = found[best];
      if (b > 99) return null;
      return problem({ k, m, n },
        raw`Find the smallest positive common fraction, in lowest terms, for which adding ${k} to both the numerator and the denominator has the same effect as subtracting ${m} from the numerator and ${n} from the denominator.`,
        number(`${a}/${b}`),
        'Write an equation', raw`Let the fraction be $\frac ab$: $$\frac{a + ${k}}{b + ${k}} = \frac{a - ${m}}{b - ${n}}$$`,
        'Cross multiply', raw`$$(a + ${k})(b - ${n}) = (a - ${m})(b + ${k})$$ The $ab$ terms cancel. Put the $b$ terms on one side: $$${k + m}b = ${k + n}a + ${k * (n - m)}$$${g > 1 ? raw` $$${times(u, 'b')} = ${times(v, 'a')} + ${w}$$` : ''}`,
        'Try small numbers for a', raw`$${times(v, 'a')} + ${w}$ has to be a multiple of ${u}. The first ${best ? `numbers that work are ${listed(found.slice(0, best + 1).map(([i, j]) => `$a = ${i}$ with $b = ${j}$`))}. ${found.slice(0, best).map(([i, j]) => (gcd(i, j) > 1 ? raw`$\frac{${i}}{${j}}$ is not in lowest terms` : raw`$\frac{${i}}{${j}}$ makes the new denominator 0`)).join(', and ')}` : `number that works is $a = ${a}$, with $b = ${b}$`}.`,
        'Check', raw`$$\frac{${a} + ${k}}{${b} + ${k}} = ${T(q(a + k, b + k))} \text{ and } \frac{${a} - ${m}}{${b} - ${n}} = ${T(q(a - m, b - n))}$$ The fraction is $\frac{${a}}{${b}}$.`);
    },
    '5h'({ p, a, b, c }) {
      const list = addP(timesP(2, expand([1, -a], [1, -p])), timesP(-2, expand([1, -b], [1, p])), timesP(-1, expand([1, -c], [1, -p])));
      const [A, B, C] = timesP(-1, list);
      const s = Math.sqrt(B * B - 4 * A * C);
      if (!Number.isInteger(s) || !s || (B + s) % 2 || a === b || b === p || c === a) return null;
      const [x1, x2] = [(-B + s) / 2, (-B - s) / 2];
      if ([x1, x2].some((x) => Math.abs(x) === p)) return null;
      const side$ = addP(timesP(2, expand([1, -a], [1, -p])), timesP(-2, expand([1, -b], [1, p])));
      const other = expand([1, -c], [1, -p]);
      return problem({ p, a, b, c },
        raw`Find all $x$ such that $$${fr$(X(-a), X(p))} - ${fr$(X(-b), X(-p))} = ${fr$(X(-c), terms([2, 'x'], [2 * p, '']))}$$`,
        two$(x1, x2),
        'Find the common bottom', raw`$2x + ${2 * p}$ is $2${P(p)}$, so the common bottom is $2${P(p)}${P(-p)}$. $x$ can't be $${-p}$ or ${p}.`,
        'Multiply by it', raw`$$2${P(-a)}${P(-p)} - 2${P(-b)}${P(p)}$$ $$= ${P(-c)}${P(-p)}$$`,
        'Multiply out', raw`The left side is $$${poly(side$)}$$ and the right side is $$${poly(other)}$$`,
        'Get 0 on one side and factor', raw`$$${poly([A, B, C])} = 0$$ $$${factor(x1)}${factor(x2)} = 0$$ $$${orT(x1, x2)}$$`,
        'Check', raw`${[x1, x2].map((x) => raw`For $x = ${x}$, both sides are $${T(q(x - c, 2 * x + 2 * p))}$: $$${T(q(x - a, x + p))} - ${par(q(x - b, x - p))} = ${T(sub(q(x - a, x + p), q(x - b, x - p)))}$$`).join(' ')}`);
    },
  },
  'trig-identities': {
    '3a'({ fn, i, m }) {
      const base = fn === 'sin' || fn === 'cos'
        ? [root(1, q(1, 2)), root(2, q(1, 2)), root(3, q(1, 2)), root(1)]
        : fn === 'sec' || fn === 'csc' ? [root(1, 2), root(2), root(3, q(2, 3)), root(1)] : [root(1), root(3), root(3, q(1, 3))];
      const size$ = base[i >> 1];
      if (!size$) return null;
      const v = i % 2 ? negative(size$) : size$;
      const front = fn === 'sec' || fn === 'csc' ? (size$.inside === 3 ? root(3, m) : root(1, m)) : root(1, size$.out.d * m);
      const back = byRoot(front, v);
      const turned = { '2': root(1, q(1, 2)), '√2': root(2, q(1, 2)), '2√3/3': root(3, q(1, 2)), '1': root(1), '√3': root(3, q(1, 3)), '√3/3': root(3) }[size$.text];
      const plain = FLIP[fn] ? (i % 2 ? negative(turned) : turned) : v;
      const found = where(FLIP[fn] ?? fn, plain);
      const f$ = raw`${tr(fn)}\theta`;
      return problem({ fn, front: [S(front.out), front.inside], back: [S(back.out), back.inside] },
        raw`Find all values of $\theta$, where ${ROUND} and $$${surds([front, f$], [negative(back), ''])} = 0$$`,
        angleAnswer(found.list),
        'Get the function alone', raw`$$${surd(front, f$)} = ${back.tex}$$ $$${f$} = ${v.tex}$$`,
        ...(FLIP[fn] ? ['Turn it over', raw`${NAMED[fn]} is 1 over ${NAMED[FLIP[fn]].toLowerCase()}: $$${tr(FLIP[fn])}\theta = ${plain.tex}$$`] : []),
        'Find every angle', found.text,
        'Write the answer', raw`$\theta$ is ${degreesT(found.list)}.`);
    },
    '3b'({ t, flip, have, want }) {
      if (have === want || FLIP[want] === have) return null;
      const sides = legs(t, flip);
      const [o, a, h] = sides;
      const [given, ans] = [sixth(have, sides), sixth(want, sides)];
      const missing = { sin: [a, `${h}^2 - ${o}^2`, 'adjacent side'], cos: [o, `${h}^2 - ${a}^2`, 'opposite side'], tan: [h, `${o}^2 + ${a}^2`, 'hypotenuse'] }[have];
      return problem({ have, given: [given.n, given.d], want },
        raw`$${tr(have)}\theta = ${T(given)}$. Find $${tr(want)}\theta$, if $0° < \theta < 90°$.`,
        number(S(ans)),
        'Draw a right triangle', raw`${NAMED[have]} is ${PARTS[have]}. So two of the sides are ${given.n} and ${given.d}.`,
        'Find the missing side', raw`Use the Pythagorean Theorem to find the ${missing[2]}: $$\sqrt{${missing[1]}} = ${missing[0]}$$`,
        'Write the other function', raw`${NAMED[want]} is ${PARTS[want]}: $$${tr(want)}\theta = ${T(ans)}$$`);
    },
    '3c'({ a, b, k }) {
      if (gcd(a, b) > 1 || a === b) return null;
      const n = a * a + b * b;
      if (k * n > 300) return null;
      return problem({ a, b, N: k * n },
        raw`If $\tan x = ${T(q(a, b))}$, find the value of $${k * n}\sin x\cos x$.`,
        number(`${k * a * b}`),
        'Draw a right triangle', raw`Tangent is opposite over adjacent. So the opposite side is ${a} and the adjacent side is ${b}. The hypotenuse is $$\sqrt{${a}^2 + ${b}^2} = \sqrt{${n}}$$`,
        'Multiply sine and cosine', raw`$$\sin x\cos x = \frac{${a}}{\sqrt{${n}}} \cdot \frac{${b}}{\sqrt{${n}}} = ${lowest(a * b, n)}$$ The root is gone. (In quadrant III both signs change, so the product is the same.)`,
        'Multiply by the number in front', raw`$$${k * n} \cdot ${T(q(a * b, n))} = ${k * a * b}$$`);
    },
    '3d'({ a, i, kind }) {
      const R = [30, 45, 60, 90, 120, 135, 150, 180][i];
      const minus$ = kind.endsWith('-');
      const [A, B] = minus$ ? [R + a, a] : [a, R - a];
      if (B <= 0 || A >= 180 || A === B || [A, B].some((n) => [30, 45, 60, 90, 120, 135, 150].includes(n))) return null;
      const fn = kind.slice(0, 3);
      const text = fn === 'cos'
        ? raw`\cos ${A}°\cos ${B}° ${minus$ ? '+' : '-'} \sin ${A}°\sin ${B}°`
        : raw`\sin ${A}°\cos ${B}° ${minus$ ? '-' : '+'} \cos ${A}°\sin ${B}°`;
      const v = valueAt(fn, R);
      const rule = fn === 'cos'
        ? raw`\cos(A ${minus$ ? '-' : '+'} B) = \cos A\cos B ${minus$ ? '+' : '-'} \sin A\sin B`
        : raw`\sin(A ${minus$ ? '-' : '+'} B) = \sin A\cos B ${minus$ ? '-' : '+'} \cos A\sin B`;
      return problem({ A, B, kind },
        raw`Find the exact value of: $$${text}$$`,
        exactAnswer(v),
        'See the formula', raw`This is the right side of $$${rule}$$${fn === 'cos' ? ' For cosine, the sign in the middle is the opposite one.' : ''}`,
        'Put the angles together', raw`$$${tr(fn)}(${A}° ${minus$ ? '-' : '+'} ${B}°) = ${tr(fn)} ${R}°$$`,
        'Write the exact value', raw`$$${tr(fn)} ${R}° = ${v.tex}$$`);
    },
    '3e'({ kind, k }) {
      const [text, ans, tex, work] = [
        [raw`\frac{${k}}{\sec x}(\tan x + \cot x)`, 'csc(x)', raw`\csc x`, [raw`\frac{1}{\sec x}$ is $\cos x`, raw`$$${k}\cos x\left(\frac{\sin x}{\cos x} + \frac{\cos x}{\sin x}\right)$$`, raw`$$${k}\cos x \cdot \frac{\sin^2 x + \cos^2 x}{\sin x\cos x} = \frac{${k}}{\sin x}$$`]],
        [raw`\frac{${k}\sin^2 x}{\cos^2 x} + ${k}(\sin x)(\csc x)`, 'sec(x)^2', raw`\sec^2 x`, [raw`\csc x$ is $\frac{1}{\sin x}`, raw`$$${k}\tan^2 x + ${k} \cdot 1$$`, raw`$$${k}(\tan^2 x + 1) = ${k}\sec^2 x$$`]],
        [raw`${k}\sin^2 x + ${k}\cos^2 x + ${k}\tan^2 x + ${k}\sec^2 x`, 'sec(x)^2', raw`\sec^2 x`, [raw`\sin^2 x + \cos^2 x$ is $1`, raw`$$${k} + ${k}\tan^2 x + ${k}\sec^2 x$$`, raw`$1 + \tan^2 x$ is $\sec^2 x$: $$${k}\sec^2 x + ${k}\sec^2 x = ${2 * k}\sec^2 x$$`], 2],
        [raw`\frac{${k}\csc x + ${k}\sec x}{1 + \cot x}`, 'sec(x)', raw`\sec x`, [raw`\cot x$ is $\frac{\cos x}{\sin x}`, raw`$$${k}\left(\frac{1}{\sin x} + \frac{1}{\cos x}\right) = \frac{${k}(\cos x + \sin x)}{\sin x\cos x}$$ $$1 + \cot x = \frac{\sin x + \cos x}{\sin x}$$`, raw`Turn over the bottom and multiply. $\sin x + \cos x$ and $\sin x$ cancel: $$\frac{${k}}{\cos x}$$`]],
        [raw`${k}\sin x + ${k}\tan x - ${k}\tan x\cos x`, 'tan(x)', raw`\tan x`, [raw`\tan x$ is $\frac{\sin x}{\cos x}`, raw`$$${k}\tan x\cos x = ${k} \cdot \frac{\sin x}{\cos x} \cdot \cos x = ${k}\sin x$$`, raw`$$${k}\sin x + ${k}\tan x - ${k}\sin x = ${k}\tan x$$`]],
        [raw`\frac{${k}}{\csc x}(\tan x + \cot x)`, 'sec(x)', raw`\sec x`, [raw`\frac{1}{\csc x}$ is $\sin x`, raw`$$${k}\sin x\left(\frac{\sin x}{\cos x} + \frac{\cos x}{\sin x}\right)$$`, raw`$$${k}\sin x \cdot \frac{\sin^2 x + \cos^2 x}{\sin x\cos x} = \frac{${k}}{\cos x}$$`]],
        [raw`\frac{${k}\cos^2 x}{\sin^2 x} + ${k}(\cos x)(\sec x)`, 'csc(x)^2', raw`\csc^2 x`, [raw`\sec x$ is $\frac{1}{\cos x}`, raw`$$${k}\cot^2 x + ${k} \cdot 1$$`, raw`$$${k}(\cot^2 x + 1) = ${k}\csc^2 x$$`]],
        [raw`\frac{${k}\sec x + ${k}\csc x}{1 + \tan x}`, 'csc(x)', raw`\csc x`, [raw`\tan x$ is $\frac{\sin x}{\cos x}`, raw`$$${k}\left(\frac{1}{\cos x} + \frac{1}{\sin x}\right) = \frac{${k}(\sin x + \cos x)}{\sin x\cos x}$$ $$1 + \tan x = \frac{\cos x + \sin x}{\cos x}$$`, raw`Turn over the bottom and multiply. $\sin x + \cos x$ and $\cos x$ cancel: $$\frac{${k}}{\sin x}$$`]],
      ][kind].map((x) => x);
      const c = kind === 2 ? 2 * k : k;
      return problem({ kind, k },
        raw`Simplify completely to an expression involving exactly one trigonometric function: $$${text}$$`,
        trig(`${c}${ans}`, 'one trig function'),
        'Use what you know', raw`$${work[0]}$. ${work[1]}`,
        'Simplify', work[2],
        'Write it with one function', raw`$$${c}${tex}$$`);
    },
    '3f'({ kind, a, b }) {
      const n = a === 1 ? '' : a;
      const end = b < 0 ? ` - ${-b}` : ` + ${b}`;
      const [text, one, two, value] = [
        [raw`${n}\sin 2\theta - ${n}(\sin\theta + \cos\theta)^2${end}`, raw`$$(\sin\theta + \cos\theta)^2 = \sin^2\theta + 2\sin\theta\cos\theta + \cos^2\theta$$ $\sin^2\theta + \cos^2\theta$ is 1, and $2\sin\theta\cos\theta$ is $\sin 2\theta$: $$(\sin\theta + \cos\theta)^2 = 1 + \sin 2\theta$$`, raw`$$${n}\sin 2\theta - ${a} - ${n}\sin 2\theta${end}$$`, b - a],
        [raw`${n}(\sin\theta - \cos\theta)^2 + ${n}\sin 2\theta${end}`, raw`$$(\sin\theta - \cos\theta)^2 = \sin^2\theta - 2\sin\theta\cos\theta + \cos^2\theta$$ $\sin^2\theta + \cos^2\theta$ is 1, and $2\sin\theta\cos\theta$ is $\sin 2\theta$: $$(\sin\theta - \cos\theta)^2 = 1 - \sin 2\theta$$`, raw`$$${a} - ${n}\sin 2\theta + ${n}\sin 2\theta${end}$$`, a + b],
        [raw`${n}\cos 2\theta + ${2 * a}\sin^2\theta${end}`, raw`There are three ways to write $\cos 2\theta$. Use the one that has only sine: $$\cos 2\theta = 1 - 2\sin^2\theta$$`, raw`$$${a} - ${2 * a}\sin^2\theta + ${2 * a}\sin^2\theta${end}$$`, a + b],
        [raw`${2 * a}\cos^2\theta - ${n}\cos 2\theta${end}`, raw`There are three ways to write $\cos 2\theta$. Use the one that has only cosine: $$\cos 2\theta = 2\cos^2\theta - 1$$`, raw`$$${2 * a}\cos^2\theta - ${2 * a}\cos^2\theta + ${a}${end}$$`, a + b],
      ][kind];
      return problem({ kind, a, b },
        raw`Simplify: $$${text}$$`,
        number(`${value}`),
        'Rewrite one of the parts', one,
        'Put it in', two,
        'Cancel', raw`The parts with $\theta$ add up to 0. What is left is a number: $$${value}$$`,
        'Check with an angle', raw`Try $\theta = 0°$: $$${[raw`0 - ${n}(0 + 1)^2${end}`, raw`${n}(0 - 1)^2 + 0${end}`, raw`${a} + 0${end}`, raw`${2 * a} - ${a}${end}`][kind]} = ${value}$$`);
    },
    '3g'({ fn, p, q: s, r, s: t }) {
      const [u, v] = [q(s, p), q(t, r)];
      if (same(u, v) || gcd(p, s) > 1 || gcd(r, t) > 1 || (!s && !t)) return null;
      const quad = expand([p, -s], [r, -t]);
      if (quad.map(Math.abs).reduce(gcd) > 1) return null;
      const f$ = raw`${tr(fn)}\theta`;
      const count = (x) => (Math.abs(size(x)) > 1 ? 0 : Math.abs(size(x)) === 1 ? 1 : 2);
      const say = (x) => raw`$${f$} = ${T(x)}$: ${count(x) === 0 ? `no angles, because ${NAMED[fn].toLowerCase()} is never ${size(x) > 0 ? 'more than 1' : 'less than −1'}` : count(x) === 1 ? `1 angle, because this is the ${size(x) > 0 ? 'highest' : 'lowest'} point of the wave` : '2 angles in one turn'}.`;
      return problem({ fn, quad },
        raw`If ${ROUND}, for how many values of $\theta$ is the equation $$${terms([quad[0], raw`${tr(fn)}^2\theta`], [quad[1], f$], [quad[2], ''])} = 0$$ true?`,
        number(`${count(u) + count(v)}`),
        'Factor', raw`Treat $${f$}$ like a letter $y$: $$${poly(quad, 'y')} = 0$$ $$${factor(u, 'y')}${factor(v, 'y')} = 0$$ $$y = ${T(u)} \text{ or } y = ${T(v)}$$`,
        'Count the angles for each one', raw`${say(u)}

${say(v)}`,
        'Add', raw`$$${count(u)} + ${count(v)} = ${count(u) + count(v)}$$`);
    },
    '3h'({ fns, turns, c }) {
      const list = fns.map((f, i) => {
        const [fn, places] = [['sin', [150, 210, 330]], ['cos', [120, 240, 300]], ['tan', [135, 225, 315]], ['sec', [120, 240, 300]]][f];
        return [fn, places[turns[i] % 3], c[i]];
      });
      if (new Set(fns).size < 2 || new Set(list.map(([f, a]) => f + a)).size < 3) return null;
      const v = list.map(([fn, a]) => near$(WAVE[fn](a)));
      const quad = (a) => ['I', 'II', 'III', 'IV'][Math.floor(a / 90)];
      const total = add(...v.map((x, i) => mul(x, c[i])));
      return problem({ list },
        raw`Find the exact value of: $$${terms(...list.map(([fn, a, n]) => [n, raw`${tr(fn)} ${a}°`]))}$$`,
        number(S(total)),
        'Find each value', list.map(([fn, a], i) => {
          const ref = a < 180 ? 180 - a : a < 270 ? a - 180 : 360 - a;
          return raw`${a}° is in quadrant ${quad(a)}, and it is ${ref}° from the $x$-axis. ${NAMED[fn]} is ${size(v[i]) > 0 ? 'positive' : 'negative'} there: $$${tr(fn)} ${a}° = ${T(v[i])}$$`;
        }).join('\n\n'),
        'Put them in', raw`$$${v.map((x, i) => `${i ? (c[i] < 0 ? ' - ' : ' + ') : c[i] < 0 ? '-' : ''}${Math.abs(c[i])}${pr(x)}`).join('')}$$`,
        'Add', raw`$$${T(mul(v[0], c[0]))}${plus(mul(v[1], c[1]))}${plus(mul(v[2], c[2]))} = ${T(total)}$$`);
    },
    '4a'({ one, two, flips, kind }) {
      if (one === two) return null;
      const [X$, Y] = [legs(one, flips[0]), legs(two, flips[1])];
      const fn = kind.slice(0, 3);
      const plus$ = kind.endsWith('+');
      const [sx, cx, sy, cy] = [sixth('sin', X$), sixth('cos', X$), sixth('sin', Y), sixth('cos', Y)];
      const parts = fn === 'sin' ? [mul(sx, cy), mul(cx, sy)] : [mul(cx, cy), mul(sx, sy)];
      const adds = fn === 'sin' ? plus$ : !plus$;
      const ans = adds ? add(...parts) : sub(...parts);
      if (!ans.n) return null;
      const [o1, a1, h1] = X$;
      const [o2, a2, h2] = Y;
      const sign = adds ? '+' : '-';
      const nums = fn === 'sin' ? [o1 * a2, a1 * o2] : [a1 * a2, o1 * o2];
      return problem({ x: [o1, a1], y: [o2, a2], kind },
        raw`If $\tan x = ${T(q(o1, a1))}$ and $\tan y = ${T(q(o2, a2))}$, and $x$ and $y$ are first quadrant angles, find $${tr(fn)}(x ${plus$ ? '+' : '-'} y)$.`,
        number(S(ans)),
        'Draw two right triangles', raw`Tangent is opposite over adjacent. The hypotenuses are $$\sqrt{${o1}^2 + ${a1}^2} = ${h1}$$ $$\sqrt{${o2}^2 + ${a2}^2} = ${h2}$$`,
        'Write each sine and cosine', raw`$$\sin x = \tfrac{${o1}}{${h1}} \text{ and } \cos x = \tfrac{${a1}}{${h1}}$$ $$\sin y = \tfrac{${o2}}{${h2}} \text{ and } \cos y = \tfrac{${a2}}{${h2}}$$`,
        'Use the formula', fn === 'sin'
          ? raw`$$\sin(x ${sign} y) = \sin x\cos y ${sign} \cos x\sin y$$`
          : raw`The sign in the middle changes for cosine: $$\cos(x ${plus$ ? '+' : '-'} y) = \cos x\cos y ${sign} \sin x\sin y$$`,
        'Put in the numbers', raw`$$\tfrac{${nums[0]}}{${h1 * h2}} ${sign} \tfrac{${nums[1]}}{${h1 * h2}} = ${T(ans)}$$`);
    },
    '4b'({ a, b, c, d, op }) {
      if (gcd(a, b) > 1 || gcd(c, d) > 1) return null;
      const [u, v] = [q(a, b), q(c, d)];
      const s = op === 'plus' ? 1 : -1;
      const top = add(u, mul(s, v));
      const bottom = sub(1, mul(s, u, v));
      if (!top.n || !bottom.n) return null;
      const ans = div(top, bottom);
      const [p, m] = s > 0 ? ['+', '-'] : ['-', '+'];
      return problem({ a, b, c, d, op },
        raw`If $\tan\alpha = ${T(u)}$ and $\tan\beta = ${T(v)}$, find the value of $\tan(\alpha ${p} \beta)$.`,
        number(S(ans)),
        'Write the formula', raw`The sign on the bottom is the opposite one: $$\tan(\alpha ${p} \beta) = \frac{\tan\alpha ${p} \tan\beta}{1 ${m} \tan\alpha\tan\beta}$$`,
        'Find the top', raw`$$${T(u)} ${p} ${par(v)} = ${T(top)}$$`,
        'Find the bottom', raw`$$1 ${m} ${pr(u)}${pr(v)} = ${T(bottom)}$$`,
        'Divide', raw`$$${T(top)} \div ${par(bottom)} = ${T(ans)}$$`);
    },
    '4c'({ a, b, have, want }) {
      if (gcd(a, b) > 1 || a === b) return null;
      const n = a * a + b * b;
      const [sx, cx] = [root(n, q(a, n)), root(n, q(b, n))];
      const h = root(n).inside === 1 ? root(n).tex : raw`\sqrt{${n}}`;
      const given = { sin: sx.tex, cos: cx.tex, tan: T(q(a, b)) }[have];
      const ans = { sin: q(2 * a * b, n), cos: q(b * b - a * a, n), tan: q(2 * a * b, b * b - a * a) }[want];
      return problem({ a, b, have, want },
        raw`If $${tr(have)} x = ${given}$, where $0° < x < 90°$, find the value of $${tr(want)} 2x$.`,
        number(S(ans)),
        'Draw a right triangle', raw`${have === 'tan' ? raw`The opposite side is ${a} and the adjacent side is ${b}.` : raw`${root(n).inside === 1 ? 'The' : raw`$${given}$ is the same as $\frac{${have === 'sin' ? a : b}}{${h}}$, so the`} ${have === 'sin' ? 'opposite' : 'adjacent'} side is ${have === 'sin' ? a : b} and the hypotenuse is $${h}$.`} The other side is $${have === 'tan' ? raw`\sqrt{${a}^2 + ${b}^2} = ${h}` : raw`\sqrt{${n} - ${have === 'sin' ? a : b}^2} = ${have === 'sin' ? b : a}`}$.`,
        'Write the double angle formula', { sin: raw`$$\sin 2x = 2\sin x\cos x$$`, cos: raw`$$\cos 2x = \cos^2 x - \sin^2 x$$`, tan: raw`$$\tan 2x = \frac{2\tan x}{1 - \tan^2 x}$$` }[want],
        'Put in the numbers', {
          sin: raw`$$2 \cdot \frac{${a}}{${h}} \cdot \frac{${b}}{${h}} = ${lowest(2 * a * b, n)}$$`,
          cos: raw`$$\tfrac{${b * b}}{${n}} - \tfrac{${a * a}}{${n}} = ${T(ans)}$$`,
          tan: raw`$$2 \cdot ${T(q(a, b))} = ${T(q(2 * a, b))}$$ $$1 - ${T(q(a * a, b * b))} = ${T(q(b * b - a * a, b * b))}$$ $$${T(q(2 * a, b))} \div ${par(q(b * b - a * a, b * b))} = ${T(ans)}$$`,
        }[want]);
    },
    '4d'({ fn, u: one, v: two }) {
      const [u, v] = [frac(one), frac(two)];
      if (same(u, v)) return null;
      const quad = expand([u.d, -u.n], [v.d, -v.n]);
      const f$ = raw`${tr(fn)} x`;
      const found = [u, v].map((x) => where(fn, root(1, x), 'x'));
      const list = sorted(...found.map((f) => f.list));
      return problem({ fn, quad },
        raw`Solve the following for $x$, where ${ROUNDX}: $$${terms([quad[0], raw`${tr(fn)}^2 x`], [quad[1], f$], [quad[2], ''])} = 0$$`,
        angleAnswer(list),
        'Factor', raw`Treat $${f$}$ like a letter $y$: $$${poly(quad, 'y')} = 0$$ $$${factor(u, 'y')}${factor(v, 'y')} = 0$$ $$${f$} = ${T(u)} \text{ or } ${f$} = ${T(v)}$$`,
        'Find the angles for the first one', found[0].text,
        'Find the angles for the second one', found[1].text,
        'Write the answer', raw`$x$ is ${degreesT(list)}.`);
    },
    '4e'({ lead, t, m }) {
      const tau = TAN6[t];
      const k = tau.out.d * m;
      const both = raw`\sin\theta\cos\theta`;
      const [front, back] = lead === 'cos' ? [scaled(tau, k), root(1, k)] : [root(1, k), scaled(tau, k)];
      const text = surds([front, raw`${tr(lead)}^2\theta`], [negative(back), both]);
      const [one, two] = [where(lead, root(1, 0)), where('tan', tau)];
      const list = sorted(one.list, two.list);
      return problem({ lead, front: [S(front.out), front.inside], back: [S(back.out), back.inside] },
        raw`Find all values of $\theta$ for which $$${text} = 0$$ if ${ROUND}.`,
        angleAnswer(list),
        'Factor', raw`Don't divide by $${tr(lead)}\theta$, because it can be 0. Take it out as a factor: $$${tr(lead)}\theta\left(${lead === 'cos' ? surds([front, raw`\cos\theta`], [negative(back), raw`\sin\theta`]) : surds([front, raw`\sin\theta`], [negative(back), raw`\cos\theta`])}\right) = 0$$`,
        'Set the first factor to 0', one.text,
        'Set the second factor to 0', raw`Divide by $\cos\theta$. It can't be 0 here, because then sine would be 0 too: $$\tan\theta = ${tau.tex}$$ ${two.text}`,
        'Write the answer', raw`$\theta$ is ${degreesT(list)}.`);
    },
    '4f'({ kind, k }) {
      const c = k === 1 ? '' : k;
      const [text, ans, tex, one, two] = [
        [raw`\frac{${c}\tan x}{1 + \sec x} + \frac{${c}(1 + \sec x)}{\tan x}`, 'csc(x)', raw`\csc x`, raw`$$\frac{${c}[\tan^2 x + (1 + \sec x)^2]}{(1 + \sec x)\tan x}$$`, raw`$\tan^2 x = \sec^2 x - 1$, so $\tan^2 x + (1 + \sec x)^2$ is $$\sec^2 x - 1 + 1 + 2\sec x + \sec^2 x$$ $$= 2\sec x(\sec x + 1)$$ Cancel $(1 + \sec x)$: $$\frac{${2 * k}\sec x}{\tan x} = \frac{${2 * k}}{\cos x} \cdot \frac{\cos x}{\sin x} = \frac{${2 * k}}{\sin x}$$`],
        [raw`\frac{${c}\sin x}{\csc x - 1} + \frac{${c}\sin x}{\csc x + 1}`, 'tan(x)^2', raw`\tan^2 x`, raw`$$\frac{${c}\sin x(\csc x + 1 + \csc x - 1)}{\csc^2 x - 1}$$`, raw`The top is $${c}\sin x \cdot 2\csc x = ${2 * k}$, and $\csc^2 x - 1 = \cot^2 x$: $$\frac{${2 * k}}{\cot^2 x}$$`],
        [raw`\frac{${c}\sin x}{1 + \cos x} + \frac{${c}(1 + \cos x)}{\sin x}`, 'csc(x)', raw`\csc x`, raw`$$\frac{${c}[\sin^2 x + (1 + \cos x)^2]}{(1 + \cos x)\sin x}$$`, raw`The top has $$\sin^2 x + 1 + 2\cos x + \cos^2 x$$ $$= 2 + 2\cos x = 2(1 + \cos x)$$ Cancel $(1 + \cos x)$: $$\frac{${2 * k}}{\sin x}$$`],
        [raw`\frac{${c}\cos x}{1 + \sin x} + \frac{${c}(1 + \sin x)}{\cos x}`, 'sec(x)', raw`\sec x`, raw`$$\frac{${c}[\cos^2 x + (1 + \sin x)^2]}{(1 + \sin x)\cos x}$$`, raw`The top has $$\cos^2 x + 1 + 2\sin x + \sin^2 x$$ $$= 2 + 2\sin x = 2(1 + \sin x)$$ Cancel $(1 + \sin x)$: $$\frac{${2 * k}}{\cos x}$$`],
        [raw`\frac{${k}}{1 - \sin x} + \frac{${k}}{1 + \sin x}`, 'sec(x)^2', raw`\sec^2 x`, raw`$$\frac{${c}(1 + \sin x) + ${c}(1 - \sin x)}{1 - \sin^2 x}$$`, raw`The top is ${2 * k}, and $1 - \sin^2 x = \cos^2 x$: $$\frac{${2 * k}}{\cos^2 x}$$`],
        [raw`\frac{${k}}{\sec x - 1} - \frac{${k}}{\sec x + 1}`, 'cot(x)^2', raw`\cot^2 x`, raw`$$\frac{${c}(\sec x + 1) - ${c}(\sec x - 1)}{\sec^2 x - 1}$$`, raw`The top is ${2 * k}, and $\sec^2 x - 1 = \tan^2 x$: $$\frac{${2 * k}}{\tan^2 x}$$`],
      ][kind];
      const clean = (t) => (k === 1 ? t.replace(/\{\((1 \+ \\\w+ x)\)\}/g, '{$1}').replace(/\{\[(.*?)\]\}/g, '{$1}') : t);
      return problem({ kind, k },
        raw`Express as a single trigonometric function in simplest form: $$${clean(text)}$$`,
        trig(`${2 * k}${ans}`, 'one trig function'),
        'Use a common bottom', raw`Multiply the two bottoms: ${clean(one)}`,
        'Simplify', two,
        'Write it with one function', raw`$$${2 * k}${tex}$$`);
    },
    '4g'({ kind, n }) {
      if (n === 45) return null;
      const fn = kind === 'product' ? 'sin' : 'cos';
      const two = fn === 'sin' ? 180 - 2 * n : 360 - 2 * n;
      const left = { fourth: raw`\cos^4(${n}°) - \sin^4(${n}°)`, square: raw`1 - 2\sin^2(${n}°)`, product: raw`2\sin(${n}°)\cos(${n}°)` }[kind];
      const list = sorted([2 * n, two]);
      return problem({ kind, n },
        raw`Find the degree measure of angle $A$, if $$${left} = ${tr(fn)} A$$ and $0° \le A < 360°$.`,
        values(...list.map(String)),
        ...(kind === 'fourth' ? ['Factor', raw`It is a difference of squares: $$(\cos^2 ${n}° + \sin^2 ${n}°)(\cos^2 ${n}° - \sin^2 ${n}°)$$ The first part is 1.`] : []),
        'Use a double angle formula', { fourth: raw`$$\cos^2 ${n}° - \sin^2 ${n}° = \cos(2 \cdot ${n}°) = \cos ${2 * n}°$$`, square: raw`$1 - 2\sin^2 x$ is $\cos 2x$: $$\cos(2 \cdot ${n}°) = \cos ${2 * n}°$$`, product: raw`$2\sin x\cos x$ is $\sin 2x$: $$\sin(2 \cdot ${n}°) = \sin ${2 * n}°$$` }[kind],
        'Find both angles', fn === 'sin' ? raw`$A$ can be ${2 * n}°. Sine is the same for an angle and 180° minus it: $$180 - ${2 * n} = ${two}$$` : raw`$A$ can be ${2 * n}°. Cosine is the same for an angle and 360° minus it: $$360 - ${2 * n} = ${two}$$`,
        'Write the answer', raw`$A$ is ${listed(list.map((a) => `${a}°`), 'or')}.`);
    },
    '4h'({ out, op, one, two, flips, fns }) {
      const [U, V] = [legs(one, flips[0]), legs(two, flips[1])];
      const name = (i) => ['cos', 'sin'][fns[i]];
      const given = (i) => sixth(name(i), i ? V : U);
      const [sx, cx, sy, cy] = [sixth('sin', U), sixth('cos', U), sixth('sin', V), sixth('cos', V)];
      const parts = out === 'sin' ? [mul(sx, cy), mul(cx, sy)] : [mul(cx, cy), mul(sx, sy)];
      const adds = (out === 'sin') === (op === 'plus');
      const ans = adds ? add(...parts) : sub(...parts);
      if (!ans.n || same(ans, 1) || (one === two && flips[0] === flips[1])) return null;
      const arc = (i) => raw`\text{Arc${name(i)} } ${T(given(i))}`;
      const s = op === 'plus' ? '+' : '-';
      const mid = adds ? '+' : '-';
      return problem({ out, op, one: [name(0), given(0).n, given(0).d], two: [name(1), given(1).n, given(1).d] },
        raw`Compute the value of the following: $$${tr(out)}\left(${arc(0)} ${s} ${arc(1)}\right)$$`,
        number(S(ans)),
        'Name the two angles', raw`Let $A = ${arc(0)}$ and $B = ${arc(1)}$. They are angles in right triangles: $$${tr(name(0))} A = ${T(given(0))} \text{ and } ${tr(name(1))} B = ${T(given(1))}$$`,
        'Find the other functions', raw`Find the missing side of each triangle: $$\sin A = ${T(sx)} \text{ and } \cos A = ${T(cx)}$$ $$\sin B = ${T(sy)} \text{ and } \cos B = ${T(cy)}$$`,
        'Use the formula', out === 'sin' ? raw`$$\sin(A ${s} B) = \sin A\cos B ${mid} \cos A\sin B$$` : raw`$$\cos(A ${s} B) = \cos A\cos B ${mid} \sin A\sin B$$`,
        'Put in the numbers', raw`$$${T(parts[0])} ${mid} ${T(parts[1])} = ${T(ans)}$$`);
    },
    '5a'({ u, v, lead }) {
      const [U, V] = [SURDS[u], SURDS[v]];
      const [one, two] = [where('sin', scaled(U, q(1, 2)), 'x'), where('cos', scaled(V, q(1, 2)), 'x')];
      const list = sorted(one.list, two.list);
      const text = surds([root(1, 2 * lead), raw`\sin 2x`], [scaled(V, -2 * lead), raw`\sin x`], [scaled(U, -2 * lead), raw`\cos x`], [scaled(byRoot(U, V), lead), '']);
      const full = surds([root(1, 4), raw`\sin x\cos x`], [scaled(V, -2), raw`\sin x`], [scaled(U, -2), raw`\cos x`], [byRoot(U, V), '']);
      const [A, B] = [surds([root(1, 2), raw`\sin x`], [negative(U), '']), surds([root(1, 2), raw`\cos x`], [negative(V), ''])];
      return problem({ U: [S(U.out), U.inside], V: [S(V.out), V.inside], lead },
        raw`Solve for $x$, where ${ROUNDX}: $$${text} = 0$$`,
        angleAnswer(list),
        'Use the double angle formula', raw`${lead > 1 ? raw`Divide every term by ${lead}. ` : ''}$\sin 2x$ is $2\sin x\cos x$: $$${full} = 0$$`,
        'Factor by grouping', raw`Take $2\sin x$ out of the first two terms: $$2\sin x(${B})${num(U) > 0 ? ' - ' : ' + '}${num(U) > 0 ? surd(U, `(${B})`) : surd(negative(U), `(${B})`)} = 0$$ $$(${A})(${B}) = 0$$`,
        'Set the first factor to 0', raw`$$\sin x = ${scaled(U, q(1, 2)).tex}$$ ${one.text}`,
        'Set the second factor to 0', raw`$$\cos x = ${scaled(V, q(1, 2)).tex}$$ ${two.text}`,
        'Write the answer', raw`$x$ is ${degreesT(list)}.`);
    },
    '5b'({ u, v, m }) {
      if (u >= v) return null;
      const [U, V] = [TAN6[u], TAN6[v]];
      const k = m * lcm(U.out.d, V.out.d);
      const part = (x) => (x.inside === 3 ? [q(0), x.out] : [x.out, q(0)]);
      const [[a, b], [c, d]] = [part(U), part(V)];
      const total = [mul(k, add(a, c)), mul(k, add(b, d))];
      const prod = byRoot(U, V);
      const last = part(scaled(prod, k));
      const tanPart = (s) => { // -(a + b√3) tan θ
        if (!size(total[0]) && !size(total[1])) return '';
        const neg = s * (size(total[0]) ? size(total[0]) : size(total[1])) < 0;
        const w = total.map((x) => mul(neg === (s < 0) ? 1 : -1, x));
        return `${neg ? ' - ' : ' + '}${wrapT(...w)}${raw`\tan\theta`}`;
      };
      const end = (x, y) => { const t = mixT(x, y); return t === '0' ? '' : t.startsWith('-') ? ` - ${t.slice(1)}` : ` + ${t}`; };
      const front = k === 1 ? '' : k;
      const [one, two] = [where('tan', U), where('tan', V)];
      const list = sorted(one.list, two.list);
      const same$ = [[a, b], [c, d]].map(([x, y]) => raw`(\tan\theta${end(mul(-1, x), mul(-1, y))})`).join('');
      return problem({ u: [S(U.out), U.inside], v: [S(V.out), V.inside], k },
        raw`Find all $\theta$, where ${ROUND}, for which $$${front}\sec^2\theta${tanPart(-1)}${end(sub(last[0], k), last[1])} = 0$$`,
        angleAnswer(list),
        'Write it with tangent', raw`$\sec^2\theta$ is $1 + \tan^2\theta$: $$${front}\tan^2\theta${tanPart(-1)}${end(...last)} = 0$$`,
        'Factor', raw`${k > 1 ? `Divide by ${k} first. ` : ''}Find two numbers that multiply to $${prod.tex}$ and add to $${mixT(add(a, c), add(b, d))}$. They are $${U.tex}$ and $${V.tex}$: $$${same$} = 0$$`,
        'Find the angles for the first one', one.text,
        'Find the angles for the second one', two.text,
        'Write the answer', raw`$\theta$ is ${degreesT(list)}.`);
    },
    '5c'({ kind, pair: i, flip, k }) {
      const [a, b, c, s1, s2] = (kind === 'sec'
        ? [[3, 1, 8, q(1, 2), q(1, 4)], [1, 3, 8, q(1, 2), q(3, 4)], [3, 3, 16, q(1, 4), q(3, 4)]]
        : [[3, 1, 4, q(1), q(1, 3)], [1, 3, 4, q(1), q(3)], [3, 3, 10, q(3), q(1, 3)]])[i];
      const [f, g] = kind === 'sec' ? ['sec', 'csc'] : ['tan', 'cot'];
      const fn = kind === 'sec' ? 'sin' : 'tan';
      const pieces = [[a * k, raw`${tr(f)}^2 x`], [b * k, raw`${tr(g)}^2 x`]];
      const roots = [s1, s2].map((s) => { const v = root(s.n * s.d, q(1, s.d)); return [v, where(fn, v, 'x').list, where(fn, negative(v), 'x').list]; });
      const list = sorted(...roots.flatMap(([, x, y]) => [x, y]));
      const quad = kind === 'sec' ? [c, -(c - a + b), b] : [a, -c, b];
      const g$ = quad.map(Math.abs).reduce(gcd);
      return problem({ f, g, a: a * k, b: b * k, c: c * k },
        raw`Find all value(s) of $x$ in degrees such that $${terms(...(flip ? pieces.reverse() : pieces))} = ${c * k}$, where ${ROUNDX}.`,
        angleAnswer(list),
        'Use one letter', kind === 'sec'
          ? raw`Let $s = \sin^2 x$. Then $\csc^2 x = \frac{1}{s}$, and $\sec^2 x = \frac{1}{1 - s}$${k > 1 ? raw`. Divide by ${k} too` : ''}: $$\frac{${a}}{1 - s} + \frac{${b}}{s} = ${c}$$`
          : raw`Let $t = \tan^2 x$. Then $\cot^2 x = \frac{1}{t}$${k > 1 ? raw`. Divide by ${k} too` : ''}: $$${times(a, 't')} + \frac{${b}}{t} = ${c}$$`,
        'Clear the fractions', kind === 'sec'
          ? raw`$$${times(a, 's')} + ${group(b, '1 - s')} = ${c}s(1 - s)$$ $$${poly(quad.map((x) => x / g$), 's')} = 0$$`
          : raw`$$${poly(quad.map((x) => x / g$), 't')} = 0$$`,
        'Factor', raw`$$${factor(s1, kind === 'sec' ? 's' : 't')}${factor(s2, kind === 'sec' ? 's' : 't')} = 0$$ $$${tr(fn)}^2 x = ${T(s1)} \text{ or } ${tr(fn)}^2 x = ${T(s2)}$$`,
        'Find the angles', roots.map(([v, x, y]) => raw`$${tr(fn)} x = \pm ${v.tex}$ at ${degreesT(sorted(x, y))}.`).join('\n\n'),
        'Write the answer', raw`$x$ is ${degreesT(list)}.`);
    },
    '5d'({ other, t, m }) {
      const sigma = SURDS[t];
      const mine = other === 'cos' ? 'sin' : 'cos';
      const c = scaled(sigma, m);
      const half = scaled(sigma, q(1, 2));
      const [one, two] = [where(other, root(1, 0), 'x'), where(mine, half, 'x')];
      const list = sorted(one.list, two.list);
      return problem({ other, m, c: [S(c.out), c.inside] },
        raw`For what values of $x$, where ${ROUNDX}, is $${times(m, raw`\sin 2x`)} = ${surd(c, raw`${tr(other)} x`)}$?`,
        angleAnswer(list),
        'Use the double angle formula', raw`$$${2 * m}\sin x\cos x = ${surd(c, raw`${tr(other)} x`)}$$`,
        'Move everything over and factor', raw`Don't divide by $${tr(other)} x$, because it can be 0: $$${tr(other)} x\left(${surds([root(1, 2 * m), raw`${tr(mine)} x`], [negative(c), ''])}\right) = 0$$`,
        'Set the first factor to 0', one.text,
        'Set the second factor to 0', raw`$$${tr(mine)} x = ${half.tex}$$ ${two.text}`,
        'Write the answer', raw`$x$ is ${degreesT(list)}.`);
    },
    '5e'({ form, times: n, i, k }) {
      const v = i % 2 ? negative(HALVES[i >> 1].v) : HALVES[i >> 1].v;
      const c = scaled(v, q(k, n));
      const f$ = [raw`\sin x\cos x`, raw`\cot x\sin^2 x`, raw`\tan x\cos^2 x`][form] + (n === 4 ? raw`\cos 2x` : '');
      const first = where('sin', v, `${n}x`).list;
      const turns = range(0, n - 1).map((j) => first.map((a) => a + 360 * j));
      const list = sorted(...turns).map((a) => a / n);
      const total = sum(list);
      return problem({ form, n, k, c: [S(c.out), c.inside] },
        raw`Find the sum of all values of $x$ from 0° to 360° which satisfy the following equation: $$${times(k, f$)} = ${c.tex}$$`,
        degrees(`${total}`),
        ...(form ? ['Simplify the product', form === 1 ? raw`$\cot x$ is $\frac{\cos x}{\sin x}$, so $\cot x\sin^2 x$ is $\sin x\cos x$.` : raw`$\tan x$ is $\frac{\sin x}{\cos x}$, so $\tan x\cos^2 x$ is $\sin x\cos x$.`] : []),
        'Use the double angle formula', raw`$\sin x\cos x$ is half of $\sin 2x$${n === 4 ? raw`, and $\sin 2x\cos 2x$ is half of $\sin 4x$` : ''}: $$${times(q(k, n), raw`\sin ${n}x`)} = ${c.tex}$$ $$\sin ${n}x = ${v.tex}$$`,
        `Find ${n}x`, raw`In the first turn, $${n}x$ is ${degreesT(first)}. When $x$ goes from 0° to 360°, $${n}x$ makes ${n} turns. So add 360° again and again: ${degreesT(sorted(...turns))}.`,
        'Divide and add', raw`Divide each one by ${n}: $$${list.slice(0, 4).join(' + ')}${n === 4 ? raw`$$ $$+ ${list.slice(4).join(' + ')}` : ''}$$ The sum is ${total}°.`);
    },
    '5f'({ kind, sign, i, m }) {
      const [a, b, R, phi] = [[root(1), root(1), root(2), 45], [root(3), root(1), root(1, 2), 30], [root(1), root(3), root(1, 2), 60]][kind];
      const v = i < 4 ? HALVES[i].v : negative(HALVES[i - 4].v);
      const c = byRoot(R, v);
      const shifted = where('sin', v, 'y').list;
      const list = sorted(shifted.map((y) => (y - sign * phi + 720) % 360));
      const s = sign > 0 ? '+' : '-';
      return problem({ a: [S(a.out), a.inside], b: [S(b.out), b.inside], sign, c: [S(c.out), c.inside], m },
        raw`Find all values of $x$, where ${ROUNDX}, if $$${surds([scaled(a, m), raw`\sin x`], [scaled(b, sign * m), raw`\cos x`])} = ${scaled(c, m).tex}$$`,
        angleAnswer(list),
        'Divide', raw`${m > 1 ? raw`Divide by ${m} first. ` : ''}The numbers in front are $${a.tex}$ and $${b.tex}$, and $$\sqrt{${a.inside} + ${b.inside}} = ${R.tex}$$ Divide every term by $${R.tex}$: $$${surds([byRoot(a, root(R.inside, q(1, size(mul(R.out, R.out, R.inside)) / size(R.out)))), raw`\sin x`], [scaled(byRoot(b, root(R.inside, q(1, size(mul(R.out, R.out, R.inside)) / size(R.out)))), sign), raw`\cos x`])} = ${v.tex}$$`,
        'Write one sine', raw`Those numbers are $\cos ${phi}°$ and $\sin ${phi}°$. So the left side is a sum formula: $$\sin x\cos ${phi}° ${s} \cos x\sin ${phi}° = \sin(x ${s} ${phi}°)$$ $$\sin(x ${s} ${phi}°) = ${v.tex}$$`,
        'Find the shifted angles', raw`Let $y = x ${s} ${phi}°$. ${where('sin', v, 'y').text}`,
        'Go back to x', raw`${shifted.map((y) => { const x = y - sign * phi; return `$$${y} ${sign > 0 ? '-' : '+'} ${phi} = ${x}$$${x < 0 ? ` Add 360° to get ${x + 360}°.` : x >= 360 ? ` Subtract 360° to get ${x - 360}°.` : ''}`; }).join(' ')} $x$ is ${degreesT(list)}.`);
    },
    '5g'({ fn, i, k, m }) {
      const sq$ = fn === 'tan' ? [q(1, 3), q(1), q(3)][i] : [q(1, 4), q(1, 2), q(3, 4)][i];
      const v = root(sq$.n * sq$.d, q(1, sq$.d));
      const x = k === 1 ? 'x' : '2x';
      const top = 360 / k;
      const parts = [root(1, 0), v, negative(v)].map((w) => where(fn, w, x).list);
      const list = sorted(...parts).map((a) => a / k);
      const f$ = raw`${tr(fn)} ${x}`;
      const cube = times(sq$.d * m, raw`${tr(fn)}^3 ${x}`);
      return problem({ fn, k, d: sq$.d * m, n: sq$.n * m },
        raw`Find all values of $x$, where $0° \le x < ${top}°$: $$${cube} = ${times(sq$.n * m, f$)}$$`,
        angleAnswer(list),
        'Move everything over and factor', raw`Don't divide by $${f$}$, because it can be 0: $$${times(m, raw`${f$}\left(${times(sq$.d, raw`${tr(fn)}^2 ${x}`)} - ${sq$.n}\right)`)} = 0$$`,
        'Set the first factor to 0', raw`$${f$} = 0$ when $${x}$ is ${degreesT(parts[0])}.`,
        'Set the second factor to 0', raw`$$${tr(fn)}^2 ${x} = ${T(sq$)}$$ $$${f$} = \pm ${v.tex}$$ So $${x}$ is ${degreesT(sorted(parts[1], parts[2]))}.`,
        k === 1 ? 'Write the answer' : 'Divide by 2', raw`${k === 2 ? raw`$x$ goes up to 180°, so $2x$ goes up to 360°, and we have all of them. ` : ''}$x$ is ${degreesT(list)}.`);
    },
    '5h'({ top, bottom, over: up$, letters, k }) {
      const [A, B] = [...letters];
      const sines = raw`\sin(${A} + ${B}) ${top === 'plus' ? '+' : '-'} \sin(${A} - ${B})`;
      const cosines = raw`\cos(${A} + ${B}) ${bottom === 'plus' ? '+' : '-'} \cos(${A} - ${B})`;
      const [one, two] = [top === 'plus' ? raw`2\sin ${A}\cos ${B}` : raw`2\cos ${A}\sin ${B}`, bottom === 'plus' ? raw`2\cos ${A}\cos ${B}` : raw`-2\sin ${A}\sin ${B}`];
      const neg = bottom === 'minus';
      const letter = (top === 'plus') !== neg ? A : B;
      const fn = (up$ === 'sin') !== neg ? 'tan' : 'cot';
      const c = `${neg ? '-' : ''}${k === 1 ? '' : k}`;
      const front = k === 1 ? '' : k;
      const line$ = (x, y) => raw`\frac{${front}${k > 1 ? `[${x}]` : x}}{${y}}`;
      const gone = { A: top === 'plus' ? [raw`\sin ${A}`, raw`\cos ${B}`] : [raw`\cos ${A}`, raw`\sin ${B}`] }.A;
      return problem({ top, bottom, over: up$, letters, k },
        raw`Express $$${up$ === 'sin' ? line$(sines, cosines) : line$(cosines, sines)}$$ as a single trig function with no fractions.`,
        trig(`${c}${fn}(${letter})`, 'trig without fractions'),
        'Open up the sines', raw`$$\sin(${A} + ${B}) = \sin ${A}\cos ${B} + \cos ${A}\sin ${B}$$ $$\sin(${A} - ${B}) = \sin ${A}\cos ${B} - \cos ${A}\sin ${B}$$ ${top === 'plus' ? 'Add' : 'Subtract'} them: $$${one}$$`,
        'Open up the cosines', raw`$$\cos(${A} + ${B}) = \cos ${A}\cos ${B} - \sin ${A}\sin ${B}$$ $$\cos(${A} - ${B}) = \cos ${A}\cos ${B} + \sin ${A}\sin ${B}$$ ${bottom === 'plus' ? 'Add' : 'Subtract'} them: $$${two}$$`,
        'Divide and cancel', raw`$$${up$ === 'sin' ? raw`\frac{${times(k, gone.join(''))}}{${two.replace('2', '')}}` : raw`\frac{${neg ? '-' : ''}${front}${two.replace('-', '').replace('2', '')}}{${one.replace('2', '')}}`}$$ $$= ${c}${tr(fn)} ${letter}$$`);
    },
  },
  circles: {
    '3a'({ one, two, ask }) {
      const angle = (one + two) / 2;
      if (one === two || !Number.isInteger(angle) || one + two > 260) return null;
      const pts = { A: polar(1, 180 - one / 2), B: polar(1, 180 + one / 2), C: polar(1, -two / 2), D: polar(1, two / 2) };
      const X$ = crossing(pts.A, pts.C, pts.B, pts.D);
      const given = ask === 'angle' ? [one, two] : [one, angle];
      return {
        ...problem({ ask, given },
          ask === 'angle'
            ? raw`In the circle, chords $AC$ and $BD$ cross at $P$. The measure of arc $AB$ is ${one}° and the measure of arc $CD$ is ${two}°. Find the measure of angle $APB$.`
            : raw`In the circle, chords $AC$ and $BD$ cross at $P$. The measure of arc $AB$ is ${one}° and the measure of angle $APB$ is ${angle}°. Find the measure of arc $CD$.`,
          degrees(`${ask === 'angle' ? angle : two}`),
          'Use the rule for crossing chords', raw`An angle where two chords cross is half the sum of its two arcs. They are the arc it opens to, and the one behind it: $$m\angle APB = \tfrac12(\text{arc } AB + \text{arc } CD)$$`,
          ...(ask === 'angle'
            ? ['Put in the arcs', raw`$$\tfrac12(${one} + ${two}) = ${angle}$$ The angle measures ${angle}°.`]
            : ['Solve for the arc', raw`Let $x$ be the arc. Multiply both sides by 2: $$${one} + x = ${2 * angle}$$ $$x = ${two}$$ The arc measures ${two}°.`])),
        figure: disk({
          alt: `A circle with chords AC and BD that cross at P. Arc AB measures ${one} degrees.${ask === 'angle' ? ` Arc CD measures ${two} degrees.` : ''}`,
          r: 1, pts: { ...pts, P: [...X$, 0, -10] }, lines: ['AC', 'BD'],
          arcs: [[180, `${one}°`], ...(ask === 'angle' ? [[0, `${two}°`]] : [])],
        }),
      };
    },
    '3b'({ near, far, ask }) {
      const angle = (far - near) / 2;
      if (!Number.isInteger(angle) || angle < 20 || angle > 60) return null;
      const pts = secants(near, far);
      if (Math.abs(pts.P[0]) > 3.4) return null;
      const known = { angle: [near, far], near: [angle, far], far: [angle, near] }[ask];
      const say = { angle: raw`The measure of arc $AB$ is ${near}° and the measure of arc $CD$ is ${far}°. Find the measure of angle $P$.`, near: raw`The measure of angle $P$ is ${angle}° and the measure of arc $CD$ is ${far}°. Find the measure of arc $AB$.`, far: raw`The measure of angle $P$ is ${angle}° and the measure of arc $AB$ is ${near}°. Find the measure of arc $CD$.` }[ask];
      return {
        ...problem({ ask, known },
          raw`In the figure, two secants are drawn to the circle from $P$. ${say}`,
          degrees(`${{ angle, near, far }[ask]}`),
          'Use the rule for an angle outside', raw`The angle is half the difference of its two arcs, the far one minus the near one: $$m\angle P = \tfrac12(\text{arc } CD - \text{arc } AB)$$`,
          ...(ask === 'angle'
            ? ['Put in the arcs', raw`$$\tfrac12(${far} - ${near}) = ${angle}$$ The angle measures ${angle}°.`]
            : ['Solve for the arc', raw`Let $x$ be the arc. Multiply both sides by 2: $$${ask === 'near' ? `${far} - x` : `x - ${near}`} = ${2 * angle}$$ $$x = ${ask === 'near' ? near : far}$$ The arc measures ${ask === 'near' ? near : far}°.`])),
        figure: disk({
          alt: `Two secants from a point P outside a circle. One goes through A and C, and the other goes through B and D.${ask !== 'near' ? ` Arc AB measures ${near} degrees.` : ''}${ask !== 'far' ? ` Arc CD measures ${far} degrees.` : ''}`,
          r: 1, pts: { ...pts, A: [...pts.A, -7, -11], B: [...pts.B, -7, 23] }, lines: ['PC', 'PD'],
          arcs: [...(ask !== 'far' ? [[0, `${far}°`]] : []), ...(ask !== 'near' ? [[180, `${near}°`]] : [])],
        }),
      };
    },
    '3c'({ arcs: [a, b, c], ask }) {
      const total = a + b + c;
      if (360 % total || gcd(gcd(a, b), c) > 1 || new Set([a, b, c]).size < 2) return null;
      const x = 360 / total;
      const sizes = [a, b, c].map((n) => n * x);
      if (sizes.some((n) => n < 30 || n > 220)) return null;
      const i = 'ABC'.indexOf(ask);
      const arc = ['BC', 'AC', 'AB'];
      const k = [a, b, c][i];
      const start = 90;
      const pts = { A: polar(1, start), B: polar(1, start + sizes[2]), C: polar(1, start - sizes[1]) };
      const label$ = (n) => (n === 1 ? 'x' : `${n}x`);
      return {
        ...problem({ a, b, c, ask },
          raw`Triangle $ABC$ is inscribed in a circle. If arc $BC$ measures $${label$(a)}$, arc $AC$ measures $${label$(b)}$ and arc $AB$ measures $${label$(c)}$, find $m\angle ${ask}$. Each arc is the one that doesn't go through the third point.`,
          degrees(S(q(k * x, 2))),
          'Find x', raw`The three arcs go all the way around, so they add up to 360°: $$${label$(a)} + ${label$(b)} + ${label$(c)} = 360$$ $$${total}x = 360$$ $$x = ${x}$$`,
          'Find the arc across from the angle', raw`Angle $${ask}$ opens to arc $${arc[i]}$: $$${k === 1 ? '' : raw`${k} \cdot `}${x}${k === 1 ? '' : ` = ${k * x}`}$$`,
          'Take half', raw`An inscribed angle is half of its arc: $$${k * x} \div 2 = ${T(q(k * x, 2))}$$ The angle measures $${T(q(k * x, 2))}$°.`),
        figure: disk({
          alt: `Triangle ABC inscribed in a circle. Arc BC is ${label$(a)}, arc AC is ${label$(b)} and arc AB is ${label$(c)}.`,
          r: 1, pts, lines: ['AB', 'BC', 'CA'],
          arcs: [[start + sizes[2] + sizes[0] / 2, label$(a)], [start - sizes[1] / 2, label$(b)], [start + sizes[2] / 2, label$(c)]],
        }),
      };
    },
    '3d'({ x, d, a }) {
      const b = (x * (x + d)) / a;
      if (!Number.isInteger(b) || b < 2 || a === b || [x, x + d].includes(a) || Math.max(a, b) > 4 * Math.min(a, b) || a + b > 45) return null;
      const { pts, c, r } = crossed([a, b, x, x + d]);
      return {
        ...problem({ a, b, d },
          raw`In the figure, chords $AB$ and $CD$ of the circle intersect at $Q$. If $AQ = ${a}$, $QB = ${b}$ and $QD = CQ + ${d}$, find the length of $\overline{CD}$.`,
          number(`${2 * x + d}`),
          'Use the rule for crossing chords', raw`When two chords cross, the products of their pieces are equal: $$CQ \cdot QD = AQ \cdot QB$$`,
          'Write an equation', raw`Let $CQ = x$. Then $QD = x + ${d}$: $$x(x + ${d}) = ${a} \cdot ${b}$$ $$${poly([1, d, -a * b])} = 0$$`,
          'Factor', raw`$$${factor(x)}${factor(-x - d)} = 0$$ A length can't be negative, so $x = ${x}$.`,
          'Add the two pieces', raw`$$CD = ${x} + ${x + d} = ${2 * x + d}$$`),
        figure: disk({
          alt: `A circle with chords AB and CD that cross at Q. AQ is ${a} and QB is ${b}. CQ is x and QD is x plus ${d}.`,
          c, r, pts: { ...pts, Q: [0, 0, -10, -8] }, lines: ['AB', 'CD'],
          marks: [['AQ', `${a}`, -1], ['QB', `${b}`, -1], ['CQ', 'x', 1], ['QD', `x + ${d}`, 1]].map(([s, t, o]) => [s, t, s === 'QD' ? 2 : o]),
        }),
      };
    },
    '3e'({ in: inside, out }) {
      const n = out * (out + inside);
      const v = root(n);
      if (v.inside > 30 || out > 2 * inside || inside > 3 * out) return null;
      const h = 0.35 * inside;
      const c = [out + inside / 2, h];
      const r = Math.hypot(inside / 2, h);
      const far = Math.hypot(...c);
      const turn = deg(Math.atan2(h, c[0]) + Math.asin(r / far));
      const pts = { C: [0, 0, -14, 6], B: [out, 0, -6, 18], A: [out + inside, 0, 8, 18], D: [...polar(Math.sqrt(far * far - r * r), turn), -6, -10] };
      return {
        ...problem({ inside, out },
          raw`In the figure, $\overline{CD}$ is tangent to the circle at $D$, and $\overline{CA}$ crosses the circle at $B$. Find the exact length of $\overline{CD}$, if $AB = ${inside}$ and $BC = ${out}$.`,
          exactAnswer(v),
          'Use the rule for a tangent and a secant', raw`The tangent squared is the outside part of the secant times the whole secant: $$CD^2 = BC \cdot AC$$`,
          'Put in the lengths', raw`The whole secant is $${out} + ${inside} = ${out + inside}$: $$CD^2 = ${out} \cdot ${out + inside} = ${n}$$`,
          'Take the square root', raw`$$CD = ${rootT(n)}$$`),
        figure: disk({
          alt: `A circle with a tangent from C that touches it at D, and a secant from C through B to A. BC is ${out} and AB is ${inside}.`,
          c, r, pts, lines: ['CA', 'CD'], marks: [['CB', `${out}`, -1], ['BA', `${inside}`, 1]],
        }),
      };
    },
    '3f'({ angle, r }) {
      const x = q(angle * r, 180);
      if (x.d > 9 || angle === 180) return null;
      return problem({ angle, r },
        raw`Find the length of the arc of a circle which is subtended by a central angle of ${angle}° if the radius of the circle is ${r} cm. Express your answer in terms of $\pi$.`,
        expression(piS(x), { units: CM }),
        'Find the distance around the circle', raw`$$2\pi r = 2\pi \cdot ${r} = ${2 * r}\pi$$`,
        'Find what part of the circle it is', raw`A full turn is 360°: $$${lowest(angle, 360)}$$`,
        'Multiply', raw`$$${T(q(angle, 360))} \cdot ${2 * r}\pi = ${piT(x)}$$ The arc is $${piT(x)}$ cm long.`);
    },
    '3g'({ R, r, kind }) {
      if (R <= r + 1) return null;
      const n = R * R - r * r;
      const v = root(n, 2);
      if (v.inside > 30) return null;
      const say = kind === 'radii' ? `radii of ${r} cm and ${R} cm` : `diameters of ${2 * r} cm and ${2 * R} cm`;
      return problem({ small: kind === 'radii' ? r : 2 * r, big: kind === 'radii' ? R : 2 * R, kind },
        raw`Two concentric circles have ${say}. How long is a chord of the larger circle which is tangent to the smaller one? Give an exact answer in centimeters.`,
        exactUnits(v, CM),
        'Draw a right triangle', raw`Both circles have the same center. Draw the small radius to the point where the chord touches, and the big radius to an end of the chord. The small radius is perpendicular to the chord, so this is a right triangle.${kind === 'radii' ? '' : raw` The radii are half of the diameters: ${r} and ${R}.`}`,
        'Find half of the chord', raw`The big radius is the hypotenuse: $$\sqrt{${R}^2 - ${r}^2} = ${rootT(n)}$$`,
        'Double it', raw`A radius that is perpendicular to a chord cuts it in half. So the chord is $$2 \cdot ${root(n).tex} = ${v.tex}$$`);
    },
    '3h'({ r, d }) {
      const n = r * r - (d * d) / 4;
      if (n <= 0) return null;
      const v = root(n);
      if (v.inside > 30) return null;
      return problem({ r, d },
        raw`Two spheres, each having a radius of ${r} cm, intersect so that their centers are ${d} cm apart. Find the exact radius, in centimeters, of their circle of intersection.`,
        exactUnits(v, CM),
        'Draw a right triangle', raw`The spheres are the same size, so the circle is halfway between the centers. One leg is half the distance between the centers: $$${d} \div 2 = ${d / 2}$$ The hypotenuse goes from a center to a point of the circle. It is a radius of the sphere, ${r}.`,
        'Find the other leg', raw`The other leg is the radius of the circle: $$\sqrt{${r}^2 - ${d / 2}^2} = ${rootT(n)}$$`);
    },
    '4a'({ p, t }) {
      if (t <= p) return null;
      const r = q(t * t - p * p, 2 * p);
      if (r.d > 2 || r.n > 200) return null;
      return problem({ p, t },
        raw`Point $P$ is ${p} cm from a circle in a plane. If one of the tangent segments to the circle is ${t} cm long, what is the length, in centimeters, of the radius of the circle?`,
        number(S(r), { units: CM }),
        'Draw a right triangle', raw`A radius to the point where the tangent touches makes a right angle. The legs are $r$ and ${t}. The hypotenuse goes from $P$ to the center. It is ${p} cm to the circle and then $r$ more: $${p} + r$.`,
        'Use the Pythagorean Theorem', raw`$$r^2 + ${t}^2 = (${p} + r)^2$$ $$r^2 + ${t * t} = ${p * p} + ${2 * p}r + r^2$$`,
        'Solve', raw`The $r^2$ terms cancel: $$${2 * p}r = ${t * t} - ${p * p} = ${t * t - p * p}$$ $$r = ${T(r)}$$`,
        'Check', raw`$$${par(r)}^2 + ${t}^2 = ${T(add(mul(r, r), t * t))}$$ $$${par(add(p, r))}^2 = ${T(pow(add(p, r), 2))}$$`);
    },
    '4b'({ a, b, c }) {
      const d = (a * b) / c;
      if (!Number.isInteger(d) || d > 30 || a + b === c + d || d === c) return null;
      const four = a * a + b * b + c * c + d * d;
      const area = q(four, 4);
      const [half, off] = [q(a + b, 2), q(Math.abs(c - d), 2)];
      return problem({ a, b, c, d },
        raw`Two perpendicular chords intersect within a circle. The segments of one chord are ${people(a, 'inch', 'inches')} and ${people(b, 'inch', 'inches')}, and the segments of the other are ${people(c, 'inch', 'inches')} and ${people(d, 'inch', 'inches')}. Find the area of the circle in square inches. Give your answer in terms of $\pi$.`,
        expression(piS(area), { units: ['square inches', 'sq in', 'in²'] }),
        'Find half of the first chord', raw`A line from the center that is perpendicular to a chord cuts it in half: $$(${a} + ${b}) \div 2 = ${T(half)}$$`,
        'Find how far the center is from that chord', raw`The center is level with the middle of the other chord. That middle is $(${c} + ${d}) \div 2 = ${T(q(c + d, 2))}$ from each end, so it is this far from the first chord: $$${T(q(c + d, 2))} - ${Math.min(c, d)} = ${T(off)}$$`,
        'Use the Pythagorean Theorem', raw`The radius is the hypotenuse: $$r^2 = ${T(half).includes('frac') ? raw`\left(${T(half)}\right)` : T(half)}^2 + ${T(off).includes('frac') ? raw`\left(${T(off)}\right)` : T(off)}^2 = ${T(area)}$$`,
        'Find the area', raw`$$\pi r^2 = ${piT(area)}$$`);
    },
    '4c'({ half, away: w, other, ask }) {
      const R2 = half * half + w * w;
      const n = R2 - other * other;
      if (n <= 0 || other === half || other === w) return null;
      const v = ask === 'distance' ? root(n) : root(n, 2);
      if (v.inside > 30) return null;
      return problem({ chord: 2 * half, away: w, other: ask === 'distance' ? 2 * other : other, ask },
        raw`A chord of a circle has length ${2 * half} units and is ${w} units from the circle's center. ${ask === 'distance' ? `What is the distance from the center of this circle to a chord ${2 * other} units long?` : `How long is a chord that is ${people(other, 'unit', 'units')} from the center?`} Give an exact answer.`,
        exactUnits(v, ['units']),
        'Find the radius', raw`A line from the center cuts the chord in half, at a right angle. The legs are ${half} and ${w}, and the hypotenuse is the radius: $$r^2 = ${half}^2 + ${w}^2 = ${R2}$$`,
        'Draw the triangle for the other chord', ask === 'distance'
          ? raw`Half of the other chord is ${other}. The radius is the same: $$\sqrt{${R2} - ${other}^2} = ${rootT(n)}$$`
          : raw`One leg is ${other}, and the radius is the same. The other leg is half of the chord: $$\sqrt{${R2} - ${other}^2} = ${rootT(n)}$$`,
        ...(ask === 'length' ? ['Double it', raw`$$2 \cdot ${root(n).tex} = ${v.tex}$$`] : []));
    },
    '4d'({ m, n }) {
      const x = (m * n) / (n - m);
      if (n <= m || !Number.isInteger(x) || x <= m || x > 60) return null;
      const [CQ, DQ] = [x - m, x + n];
      const { pts, c, r } = crossed([x, x, CQ, DQ]);
      const unit = (k) => people(k, 'unit', 'units');
      return {
        ...problem({ m, n },
          raw`In the figure, $\overline{AB}$ and $\overline{CD}$ are chords of the circle. $\overline{CD}$ bisects $\overline{AB}$ at $Q$. $AQ$ is ${unit(m)} longer than $CQ$ and ${unit(n)} shorter than $DQ$. Find the length of segment $CD$.`,
          number(`${CQ + DQ}`, { units: ['units'] }),
          'Use one letter', raw`Let $AQ = x$. $CD$ bisects $AB$, so $QB = x$ too. Then $CQ = x - ${m}$ and $DQ = x + ${n}$.`,
          'Use the rule for crossing chords', raw`The products of the pieces are equal: $$x \cdot x = (x - ${m})(x + ${n})$$ $$x^2 = ${poly([1, n - m, -m * n])}$$`,
          'Solve', raw`The $x^2$ terms cancel: $$${times(n - m, 'x')} = ${m * n}$$ $$x = ${x}$$`,
          'Add the two pieces', raw`$$CQ = ${x} - ${m} = ${CQ}$$ $$DQ = ${x} + ${n} = ${DQ}$$ $$CD = ${CQ} + ${DQ} = ${CQ + DQ}$$`,
          'Check', raw`$$${x} \cdot ${x} = ${x * x}$$ $$${CQ} \cdot ${DQ} = ${CQ * DQ}$$`),
        figure: disk({
          alt: 'A circle with chords AB and CD that cross at Q. Q is the middle of AB.',
          c, r, pts: { ...pts, Q: [0, 0, -10, 18] }, lines: ['AB', 'CD'], more: (at) => [ticks(at('A'), at([0, 0])), ticks(at([0, 0]), at('B'))],
        }),
      };
    },
    '4e'({ R, r, gap }) {
      if (R <= r || gap > 2 * r + 6 || 4 * r < R) return null;
      const d = R + r + gap;
      const n = d * d - (R - r) ** 2;
      const v = root(n);
      if (v.inside > 30) return null;
      const long = Math.sqrt(n);
      const pts = { A: [0, R, 0, -10], B: [long, r, 0, -10], P: [0, 0, 0, 20], Q: [long, 0, 0, 20] };
      const scale = Math.min(6, 300 / (long + R + r));
      return {
        ...problem({ R, r, gap },
          raw`$A$ and $B$ are the centers of two circles, with radii of ${R} and ${r}. ${gap ? raw`The distance between the centers is ${d}.` : 'The circles are tangent to each other.'} Find the exact length of the tangent $\overline{PQ}$, which touches the circles at $P$ and $Q$.`,
          exactAnswer(v),
          'Draw a right triangle', raw`The radii to $P$ and $Q$ are perpendicular to the tangent. Slide $\overline{PQ}$ up until one end is at $B$. It makes a right triangle with these sides: $$\text{hypotenuse: } AB = ${gap ? d : `${R} + ${r} = ${d}`}$$ $$\text{short leg: } ${R} - ${r} = ${R - r}$$ The other leg is as long as $PQ$.`,
          'Find the other leg', raw`$$PQ = \sqrt{${d}^2 - ${R - r}^2} = ${rootT(n)}$$`),
        figure: sketch({
          scale,
          alt: `Two circles with centers A and B on the same side of a line. The line touches them at P and Q. Their radii are ${R} and ${r}.`,
          points: { ...pts, '·': [-R, 2 * R], '··': [long + r, 0] },
          draw: (at, to) => [round(at, scale, [0, R], R), round(at, scale, [long, r], r), ...to('PQ', 'AP', 'BQ'), line(at('A'), at('B'), 'mm-thin')],
        }),
      };
    },
    '4f'({ r, kind }) {
      const v = root({ 60: 1, 90: 2, 120: 3 }[kind], r);
      const x = q(kind * r, 180);
      const why = {
        60: raw`The chord is as long as the two radii, so the triangle has three equal sides. The angle at the center is 60°.`,
        90: raw`Square the sides: $$${r}^2 + ${r}^2 = ${2 * r * r}$$ $$${v.tex === `${r}` ? r : `(${v.tex})`}^2 = ${2 * r * r}$$ They match, so it is a right triangle. The angle at the center is 90°.`,
        120: raw`Draw a line from the center to the middle of the chord. Half of the chord is $${root(3, q(r, 2)).tex}$, and the radius is ${r}. The sine of half the angle is $$${root(3, q(r, 2)).tex} \div ${r} = \tfrac{\sqrt{3}}{2}$$ So half the angle is 60°, and the angle at the center is 120°.`,
      }[kind];
      return problem({ r, chord: [S(v.out), v.inside] },
        raw`Points $A$ and $B$ lie on a sphere of radius ${r}. The length of the chord joining $A$ and $B$ is $${v.tex}$. What is the exact length of the shortest path from $A$ to $B$, if every point on the path lies on the sphere?`,
        expression(piS(x)),
        'See what the path is', raw`The shortest path on a sphere is part of a circle around the sphere's center. So find the angle at the center, and then the length of the arc.`,
        'Find the angle', raw`The chord and two radii make a triangle. ${why}`,
        'Find the arc', raw`$$${lowest(kind, 360)}$$ $$${T(q(kind, 360))} \cdot 2\pi \cdot ${r} = ${piT(x)}$$`);
    },
    '4g'({ angle, R, r }) {
      if (r >= R || angle === 180) return null;
      const x = q(angle * (R * R - r * r), 360);
      if (x.d > 9) return null;
      return problem({ angle, R, r },
        raw`Two arcs have the same center, and both have a central angle of ${angle}°. Their radii are ${r} inches and ${R} inches. Find the area, in square inches, of the region between the two arcs. Give an exact answer.`,
        expression(piS(x), { units: ['square inches', 'sq in', 'in²'] }),
        'Find the area between two full circles', raw`$$\pi \cdot ${R}^2 - \pi \cdot ${r}^2 = ${R * R}\pi - ${r === 1 ? '' : r * r}\pi = ${R * R - r * r}\pi$$`,
        'Find what part of the circle it is', raw`$$${lowest(angle, 360)}$$`,
        'Multiply', raw`$$${T(q(angle, 360))} \cdot ${R * R - r * r}\pi = ${piT(x)}$$`);
    },
    '4h'({ near, far }) {
      const [out, inside] = [(far - near) / 2, (far + near) / 2];
      if (!Number.isInteger(out) || out < 20 || far + near > 300 || inside === 90) return null;
      const { A, B, C, D, P } = secants(near, far);
      if (Math.abs(P[0]) > 3.4) return null;
      const X$ = crossing(A, D, B, C);
      const given = 180 - inside;
      return {
        ...problem({ out, given },
          raw`In the figure, two secants from $A$ meet the circle at $B$ and $C$, and at $D$ and $E$. Chords $BE$ and $CD$ cross at $F$. If $m\angle A = ${out}°$ and $m\angle DFE = ${given}°$, find the measure of minor arc $CE$.`,
          degrees(`${far}`),
          'Find the angle that opens to arc CE', raw`Angles $DFE$ and $CFE$ make a straight line: $$m\angle CFE = 180 - ${given} = ${inside}$$`,
          'Use the two angle rules', raw`Let $x$ be arc $CE$ and $y$ be arc $BD$. An angle inside is half the sum of the arcs, and an angle outside is half the difference: $$\tfrac12(x + y) = ${inside}$$ $$\tfrac12(x - y) = ${out}$$`,
          'Add the equations', raw`The $y$ parts cancel: $$x = ${inside} + ${out} = ${far}$$`,
          'Check', raw`$y = 2 \cdot ${inside} - ${far} = ${near}$: $$\tfrac12(${far} - ${near}) = ${out}$$`),
        figure: disk({
          alt: `Two secants from a point A outside a circle. One meets it at B and then C, and the other at D and then E. Chords BE and CD cross at F.`,
          r: 1, pts: { A: P, B: [...A, -7, -11], C, D: [...B, -7, 23], E: D, F: [...X$, 0, -10] }, lines: ['AC', 'AE', 'BE', 'CD'],
        }),
      };
    },
    '5a'({ t, k }) {
      const [a, b, c, area] = HERON[t];
      const [x, y, z] = [a, b, c].map((n) => n * k);
      const A = area * k * k;
      const s = (x + y + z) / 2;
      const r = q(A, s);
      if (Math.max(x, y, z) > 60) return null;
      const right = a * a + b * b === c * c;
      return problem({ x, y, z },
        raw`Find the radius, in centimeters, of the inscribed circle of $\triangle ABC$ if $AC = ${x}$ cm, $BC = ${y}$ cm and $AB = ${z}$ cm.`,
        number(S(r), { units: CM }),
        'Find the area of the triangle', right
          ? raw`$${x}^2 + ${y}^2 = ${z}^2$, so it is a right triangle: $$\tfrac12 \cdot ${x} \cdot ${y} = ${A}$$`
          : raw`Half of the perimeter is $$s = (${x} + ${y} + ${z}) \div 2 = ${s}$$ Heron's formula uses $s$ and the three sides: $$\sqrt{${s}(${s} - ${x})(${s} - ${y})(${s} - ${z})}$$ $$= \sqrt{${s} \cdot ${s - x} \cdot ${s - y} \cdot ${s - z}} = ${A}$$`,
        'Cut it into three triangles', raw`Draw lines from the center of the circle to the corners. The three triangles have the sides as bases, and the radius as their height. Together they are half the perimeter times $r$: $$${right ? raw`\tfrac12(${x} + ${y} + ${z})r = ` : ''}${s}r = ${A}$$`,
        'Solve', raw`$$r = ${A} \div ${s} = ${T(r)}$$`);
    },
    '5b'({ R, r, angle }) {
      const k = R - r;
      const d = angle === 60 ? 2 * k : Math.SQRT2 * k;
      if (k < 2 || d < R + r + 1 || r < 2 || 6 * r < R) return null;
      const pis = angle === 60 ? q(4 * R + 2 * r, 3) : q(3 * R + r, 2);
      const flat = angle === 60 ? root(3, 2 * k) : root(1, 2 * k);
      const [big, little] = angle === 60 ? [240, 120] : [270, 90];
      const [A, B] = [q(big * R, 180), q(little * r, 180)];
      return {
        ...problem({ R, r, angle },
          raw`The common external tangents to two circular pulleys of radii ${r} inches and ${R} inches meet at an angle of ${angle}°. What is the exact length, in inches, of the belt required to fit tightly around the pulleys, as shown?`,
          expression(`${flat.text} + ${piS(pis)}`, { units: ['inches', 'in'] }),
          'Find the straight parts', raw`Draw the line of centers. It cuts the ${angle}° angle in half. Slide a tangent over to the center of the small pulley, and it makes a ${angle === 60 ? '30-60-90' : '45-45-90'} triangle. The short side is $${R} - ${r} = ${k}$, across from the ${angle / 2}° angle. So each straight part is $${scaled(flat, q(1, 2)).tex}$, and the two together are $${flat.tex}$.`,
          'Find the curved part on the big pulley', raw`The radii to the two tangents make an angle of $180° - ${angle}° = ${little}°$. The belt goes around the other way: $$360 - ${little} = ${big}$$ $$${T(q(big, 360))} \cdot 2\pi \cdot ${R} = ${piT(A)}$$`,
          'Find the curved part on the small pulley', raw`Here the belt touches ${little}° of the circle: $$${T(q(little, 360))} \cdot 2\pi \cdot ${r} = ${piT(B)}$$`,
          'Add', raw`$$${flat.tex} + ${piT(A)} + ${piT(B)}$$ $$= ${flat.tex} + ${piT(pis)}$$`),
        figure: pulleys(R, r, d, false),
      };
    },
    '5c'({ t, flip, m, n }) {
      const [l, w, h] = legs(t, flip);
      if (m === n || gcd(m, n) > 1) return null;
      const [R, r, d] = [l * m, l * n, h * (m + n)];
      const E = d * d - (R - r) ** 2;
      const v = root(E);
      if (v.inside > 800 || d > 160 || Math.max(m, n) > 5 * Math.min(m, n)) return null;
      const CP = w * m;
      const turn = deg(Math.acos(l / h));
      const low = -deg(Math.acos((R - r) / d));
      const scale = 300 / (d + R + r);
      const plus$ = ([x, y]) => [d + x, y];
      return {
        ...problem({ AP: h * m, PB: h * n, CD: w * (m + n) },
          raw`In the figure, $\overline{CD}$ is internally tangent to both circles, and $\overline{EF}$ is externally tangent to both circles. $A$ and $B$ are the centers of the circles. If $AP = ${h * m}$, $PB = ${h * n}$ and $CD = ${w * (m + n)}$, find the exact length of $\overline{EF}$.`,
          exactAnswer(v),
          'Split CD', raw`Triangles $ACP$ and $BDP$ are similar, because each has a right angle, and the angles at $P$ are equal. So $CP$ and $PD$ are in the same ratio as $AP$ and $PB$: $$CP = ${T(q(m, m + n))} \cdot ${w * (m + n)} = ${CP}$$ $$PD = ${w * (m + n)} - ${CP} = ${w * n}$$`,
          'Find the radii', raw`$$AC = \sqrt{${h * m}^2 - ${CP}^2} = ${R}$$ $$BD = \sqrt{${h * n}^2 - ${w * n}^2} = ${r}$$`,
          'Draw a right triangle for EF', raw`Slide $\overline{EF}$ over to a center. The hypotenuse is $$AB = ${h * m} + ${h * n} = ${d}$$ and one leg is the difference of the radii: $$${Math.max(R, r)} - ${Math.min(R, r)} = ${Math.abs(R - r)}$$`,
          'Find EF', raw`$$EF = \sqrt{${d}^2 - ${Math.abs(R - r)}^2} = ${rootT(E)}$$`),
        figure: sketch({
          scale,
          alt: 'Two circles with centers A and B that do not touch. Tangent CD crosses the line of centers at P. Tangent EF touches both circles from below.',
          points: {
            A: [0, 0, -12, -6], B: [d, 0, 12, -6], P: [h * m, 0, 6, -10], C: [...polar(R, turn), 0, -9], D: [...plus$(polar(r, turn + 180)), 4, 20], E: [...polar(R, low), 0, 20], F: [...plus$(polar(r, low)), 10, 20],
            '·': [-R, Math.max(R, r)], '··': [d + r, -Math.max(R, r)],
          },
          draw: (at, to) => [round(at, scale, [0, 0], R), round(at, scale, [d, 0], r), ...to('AB', 'CD', 'EF')],
        }),
      };
    },
    '5d'({ t, flip, k, ask }) {
      const [r, tan$, d] = legs(t, flip).map((n) => n * k);
      const x = ask === 'radius' ? q(r * tan$, d) : q(tan$ * tan$, d);
      return problem({ d, tangent: tan$, ask },
        raw`A point $P$ is ${d} cm from the center of a sphere. A tangent segment from $P$ to the sphere is ${tan$} cm long. All the points of tangency from $P$ to the sphere make a circle. ${ask === 'radius' ? 'How long, in centimeters, is the radius of that circle?' : 'How far, in centimeters, is $P$ from the center of that circle?'}`,
        number(S(x), { units: CM }),
        'Draw a right triangle', raw`Let $O$ be the center of the sphere and $T$ a point of tangency. The radius $\overline{OT}$ is perpendicular to the tangent: $$OT = \sqrt{${d}^2 - ${tan$}^2} = ${r}$$`,
        'Find the circle in the triangle', raw`The center $C$ of the circle is on $\overline{OP}$, and $\overline{CT}$ is perpendicular to $\overline{OP}$. So $CT$ is the height of triangle $OTP$ when $OP$ is the base.`,
        ...(ask === 'radius'
          ? ['Write the area two ways', raw`$$\tfrac12 \cdot ${d} \cdot CT = \tfrac12 \cdot ${r} \cdot ${tan$}$$ $$CT = ${lowest(r * tan$, d)}$$`]
          : ['Use similar triangles', raw`Triangle $TCP$ is similar to triangle $OTP$. They share the angle at $P$: $$\frac{CP}{${tan$}} = \frac{${tan$}}{${d}}$$ $$CP = ${lowest(tan$ * tan$, d)}$$`]));
    },
    '5e'({ a, b, h }) {
      const R = (a * a + h * h) / (2 * h);
      const B = Math.sqrt(R * R - b * b);
      if (!Number.isInteger(R) || h >= R || b <= a || b >= R || !Number.isInteger(B) || B >= R - h) return null;
      return problem({ a, b, h },
        raw`Circles $A$ and $B$ are on the surface of a sphere. The center of circle $A$ is ${h} cm from the outer surface of the sphere, and circle $A$ has an area of $${a * a}\pi$ cm². Circle $B$ has an area of $${b * b}\pi$ cm². How many centimeters closer to the center of the sphere is the center of circle $B$ than the center of circle $A$?`,
        number(`${R - h - B}`, { units: CM }),
        'Find the radii of the circles', raw`The area is $\pi r^2$, so the radii are $$\sqrt{${a * a}} = ${a} \text{ and } \sqrt{${b * b}} = ${b}$$`,
        'Find the radius of the sphere', raw`Let it be $R$. The center of circle $A$ is $R - ${h}$ from the center of the sphere. That distance, the radius of circle $A$ and $R$ make a right triangle: $$(R - ${h})^2 + ${a}^2 = R^2$$ $$-${2 * h}R + ${h * h} + ${a * a} = 0$$ $$R = ${R}$$`,
        'Find both distances', raw`$$\text{circle } A: ${R} - ${h} = ${R - h}$$ $$\text{circle } B: \sqrt{${R}^2 - ${b}^2} = ${B}$$`,
        'Subtract', raw`$$${R - h} - ${B} = ${R - h - B}$$`);
    },
    '5f'({ r, ask }) {
      const v = root(6, q(2 * r, 3));
      const base = ask === 'top' ? 2 * r : r;
      const flat = root(3, q(2 * r, 3));
      return problem({ r, ask },
        raw`Three spheres are placed on a level table, each tangent to the other two. A fourth sphere is placed on top to make a pyramid of spheres. Each sphere has a radius of ${r} ${r === 1 ? 'inch' : 'inches'}. ${ask === 'top' ? 'How many inches tall is the pyramid?' : 'How many inches above the table is the center of the top sphere?'} Give an exact answer.`,
        expression(`${base} + ${v.text}`, { units: ['inches', 'in'] }),
        'Join the centers', raw`The centers of the four spheres are all $2 \cdot ${r} = ${2 * r}$ apart. They make a pyramid with four triangles that have equal sides.`,
        'Find the height of that pyramid', raw`The top center is over the middle of the bottom triangle. The middle is $\tfrac23$ of a height of the triangle from each corner. That height is $${root(3, r).tex}$: $$\tfrac23 \cdot ${root(3, r).tex} = ${flat.tex}$$ Use the Pythagorean Theorem: $$\sqrt{${2 * r}^2 - \left(${flat.tex}\right)^2} = \sqrt{${T(q(8 * r * r, 3))}}$$ $$= ${v.tex}$$`,
        'Add the ends', ask === 'top'
          ? raw`There is one radius below the bottom centers and one above the top center: $$${r} + ${v.tex} + ${r} = ${2 * r} + ${v.tex}$$`
          : raw`There is one radius below the bottom centers: $$${r} + ${v.tex}$$`);
    },
    '5g'({ AD, AC, AB }) {
      const R = (AC * AC - AD * AD) / (2 * AD);
      const OA = AD + R;
      const r = Math.sqrt(OA * OA - AB * AB);
      if (!Number.isInteger(2 * R) || R <= 0 || !(r > 0) || !Number.isInteger(r) || r >= R || r < R / 5 || 6 * AD < R || AB <= AC) return null;
      const out = (x) => deg(Math.acos(x / OA));
      const pts = { O: [0, 0, 10, 16], A: [-OA, 0, -14, 6], D: [-R, 0, -10, 18], C: [...polar(R, 180 - out(R)), 0, -10], B: [...polar(r, 180 + out(r)), 4, 20] };
      return {
        ...problem({ AD, AC, AB },
          raw`The two circles have the same center, $O$. $\overline{AB}$ is tangent to the smaller circle at $B$, and $\overline{AC}$ is tangent to the larger circle at $C$. $\overline{OA}$ intersects the larger circle at $D$. $AC = ${AC}$, $AB = ${AB}$ and $AD = ${AD}$. Find the length of the radius of the smaller circle.`,
          number(`${r}`),
          'Find the big radius', raw`The radius $\overline{OC}$ is perpendicular to $\overline{AC}$. Let it be $R$, so $OA = ${AD} + R$: $$R^2 + ${AC}^2 = (${AD} + R)^2$$ $$R^2 + ${AC * AC} = ${AD * AD} + ${2 * AD}R + R^2$$ $$${2 * AD}R = ${AC * AC - AD * AD}$$ $$R = ${T(q(AC * AC - AD * AD, 2 * AD))}$$`,
          'Find OA', raw`$$OA = ${AD} + ${T(q(2 * R, 2))} = ${T(q(2 * OA, 2))}$$`,
          'Find the small radius', raw`The radius $\overline{OB}$ is perpendicular to $\overline{AB}$: $$OB = \sqrt{${Number.isInteger(OA) ? OA : raw`\left(${T(q(2 * OA, 2))}\right)`}^2 - ${AB}^2} = ${r}$$`),
        figure: disk({
          alt: 'Two circles with the same center O. From A, one tangent touches the larger circle at C, and another one touches the smaller circle at B. OA crosses the larger circle at D.',
          r: R, pts, lines: ['AC', 'AB', 'AO', 'OC', 'OB'], more: (at, scale) => [round(at, scale, [0, 0], r)],
        }),
      };
    },
    '5h'({ a, b }) {
      const s = Math.sqrt(2 * a * b);
      if (!Number.isInteger(s) || a >= b) return null;
      const r = a + b + s;
      const other = a + b - s;
      const scale = 200 / (2 * r);
      return {
        ...problem({ a, b },
          raw`A circular table is pushed into a corner, so that it touches two perpendicular walls. The point $P$, on the part of the edge nearest the corner, is ${people(a, 'inch', 'inches')} from one wall and ${people(b, 'inch', 'inches')} from the other wall. What is the radius of the table, in inches?`,
          number(`${r}`, { units: ['inches', 'in'] }),
          'Draw a right triangle', raw`The center is $r$ from each wall. So from $P$ to the center, go $r - ${a}$ one way and $r - ${b}$ the other way. The distance is $r$: $$(r - ${a})^2 + (r - ${b})^2 = r^2$$`,
          'Multiply out', raw`$$${poly([1, -2 * (a + b), a * a + b * b], 'r')} = 0$$`,
          'Use the quadratic formula', raw`$$r = \frac{${2 * (a + b)} \pm \sqrt{${2 * (a + b)}^2 - 4 \cdot ${a * a + b * b}}}{2}$$ $$r = ${a + b} \pm ${s}$$ $$r = ${r} \text{ or } r = ${other}$$`,
          'Pick the right one', raw`$P$ is near the corner, so the radius has to be more than both ${a} and ${b}. ${other} is too small. The radius is ${r} inches.`,
          'Check', raw`$$${r - a}^2 + ${r - b}^2 = ${(r - a) ** 2 + (r - b) ** 2} = ${r}^2$$`),
        figure: sketch({
          scale,
          alt: 'A circle that touches two walls that meet at a right angle. P is a point of the circle near the corner.',
          points: { P: [a, b, 12, 4], '·': [0, 2 * r], '··': [2 * r, 0] },
          draw: (at) => [round(at, scale, [r, r], r), line(at([0, 2 * r]), at([0, 0])), line(at([0, 0]), at([2 * r, 0])), line(at([0, b]), at('P'), 'mm-thin'), line(at([a, 0]), at('P'), 'mm-thin')],
        }),
      };
    },
  },
  conics: {
    '3a'({ h, k, r }) {
      return problem({ h, k, r },
        raw`Find the center and the radius of the circle whose equation is $${circleT(h, k, r * r)} = 0$. If the center is $(h, k)$ and the radius is $r$, write your answer as $(h, k, r)$.`,
        pair(`${h}`, `${k}`, `${r}`),
        ...center$(h, k, r * r),
        'Read the center and the radius', raw`The form is $(x - h)^2 + (y - k)^2 = r^2$, so the signs in the parentheses flip. The center is $${pt([h, k])}$ and the radius is $\sqrt{${r * r}} = ${r}$. The answer is $(${h}, ${k}, ${r})$.`);
    },
    '3b'({ h, m, r }) {
      const k = h * h + m * m - r * r;
      if (!k) return null;
      return problem({ h, m, r },
        raw`Find the value of $k$ so that the equation $${terms([1, 'x^2'], [1, 'y^2'], [-2 * h, 'x'], [-2 * m, 'y'])} + k = 0$ is the equation of a circle of radius ${r}.`,
        number(`${k}`),
        'Complete the squares', raw`Move $k$ over. Then add $${par(-h)}^2 = ${h * h}$ and $${par(-m)}^2 = ${m * m}$ to both sides: $$${sqr('x', h)} + ${sqr('y', m)} = ${h * h + m * m} - k$$`,
        'Use the radius', raw`The right side is $r^2 = ${r}^2 = ${r * r}$: $$${h * h + m * m} - k = ${r * r}$$ $$k = ${h * h + m * m} - ${r * r} = ${k}$$`,
        'Check', raw`$$${h * h + m * m} - ${par(k)} = ${r * r}$$`);
    },
    '3c'({ h, k, r }) {
      const n = h * h + k * k;
      if (n === r * r) return null;
      const v = root(n);
      const inside = n < r * r;
      const whole$ = v.inside === 1;
      const gap = Math.abs(r - Math.sqrt(n));
      const tex = inside ? `${r} - ${v.tex}` : `${v.tex} - ${r}`;
      return problem({ h, k, r },
        raw`What is the closest distance the circle $$${circleT(h, k, r * r)} = 0$$ comes to the origin? Give an exact answer.`,
        whole$ ? number(`${Math.round(gap)}`) : expression(inside ? `${r} - ${v.text}` : `${v.text} - ${r}`, { form: 'simplest' }),
        ...center$(h, k, r * r),
        'Find how far the center is from the origin', raw`The center is $${pt([h, k])}$ and the radius is ${r}. $$\sqrt{${par(h)}^2 + ${par(k)}^2} = ${rootT(n)}$$`,
        'Subtract', raw`${inside ? 'The origin is inside the circle. The closest point is on the line from the center through the origin, one radius from the center' : 'The origin is outside the circle. The closest point is on the line from the origin to the center, one radius from the center'}: $$${tex}${whole$ ? ` = ${Math.round(gap)}` : ''}$$`);
    },
    '3d'({ a, b, k }) {
      if (a === b || gcd(a, b) > 1 && gcd(a, b) === Math.min(a, b) && k === 1) return null;
      const c = lcm(a, b) * k;
      const [A, B] = [c / a, c / b];
      const way = A > B ? 'x' : 'y';
      const v = root(Math.abs(A - B));
      if (v.inside > 30 || gcd(gcd(a, b), c) > 1) return null;
      const [one, two] = way === 'x' ? [`(${v.tex}, 0)`, `(-${v.tex}, 0)`] : [`(0, ${v.tex})`, `(0, -${v.tex})`];
      const [o, t] = [v.text, `-${v.text}`].map((s) => (way === 'x' ? [s, '0'] : ['0', s]));
      return problem({ a, b, c },
        raw`Find the foci of the ellipse $${terms([a, 'x^2'], [b, 'y^2'])} = ${c}$.`,
        points([o, t]),
        'Get 1 on the right side', raw`Divide everything by ${c}: $$${ellipse$(0, 0, A, B).tex}$$`,
        'Find c', raw`The bigger bottom is $a^2$, and $c$ is how far each focus is from the center: $$c^2 = a^2 - b^2 = ${Math.max(A, B)} - ${Math.min(A, B)} = ${Math.abs(A - B)}$$ $$c = ${v.inside === Math.abs(A - B) ? v.tex : rootT(Math.abs(A - B))}$$`,
        'Write the foci', raw`The bigger bottom is under $${way}^2$, so the foci are on the $${way}$-axis: $$${one} \text{ and } ${two}$$`);
    },
    '3e'({ a, b }) {
      if (a === b) return null;
      const n = Math.abs(a * a - b * b);
      const v = root(n, 2);
      if (v.inside > 15) return null;
      const [big, small] = [Math.max(a, b), Math.min(a, b)];
      return problem({ a, b },
        raw`Find the distance between the foci of the ellipse $$\frac{x^2}{${a * a}} + \frac{y^2}{${b * b}} = 1$$${v.inside === 1 ? '' : ' State your answer in simplest radical form.'}`,
        exactAnswer(v),
        'Find c', raw`The bigger bottom is $a^2 = ${big * big}$, and the other one is $b^2 = ${small * small}$. $$c^2 = ${big * big} - ${small * small} = ${n}$$ $$c = ${rootT(n)}$$`,
        'Double it', raw`Each focus is $c$ from the center, so the distance between them is $2c$: $$2 \cdot ${root(n).tex} = ${v.tex}$$`);
    },
    '3f'({ a, b, h, k, way }) {
      if (a === b || gcd(a, b) > 1) return null;
      const o = way === 'x' ? opened(b * b, -a * a, h, k, a * a * b * b) : opened(-a * a, b * b, h, k, a * a * b * b);
      const ends = [1, -1].map((s) => go(way, [h, k], s * a));
      return problem({ a, b, h, k, way },
        raw`Find the vertices of the hyperbola $$${o.tex}$$`,
        P2(...ends),
        ...o.work,
        ...(a * b === 1 ? [] : ['Get 1 on the right side', raw`Divide by ${a * a * b * b}: $$${hyperbola$(way, h, k, a * a, b * b).tex}$$`]),
        'Write the vertices', raw`The center is $${pt([h, k])}$. The $${way}$ part is the positive one, so the hyperbola opens ${ACROSS[way]}. $a^2 = ${a * a}$ is under it, so go $a = ${a}$ each way from the center: $$${pt(ends[0])} \text{ and } ${pt(ends[1])}$$`);
    },
    '3g'({ a, b, k, way }) {
      if (a === b || gcd(a, b) > 1) return null;
      const c = a * b * k;
      const [A, B] = way === 'x' ? [b * k, a * k] : [a * k, b * k];
      const v = root(A + B);
      if (v.inside > 30) return null;
      const signs = [v.text, `-${v.text}`].map((s) => (way === 'x' ? [s, '0'] : ['0', s]));
      const side$ = way === 'x' ? c : -c;
      return problem({ a, b, k, way },
        raw`Find the foci of the conic section $${terms([a, 'x^2'], [-b, 'y^2'])} = ${side$}$.`,
        points(signs),
        'Get 1 on the right side', raw`Divide everything by $${side$}$${way === 'y' ? '. The signs flip, so the $y^2$ term is the positive one' : ''}: $$${hyperbola$(way, 0, 0, A, B).tex}$$`,
        'Find c', raw`One term is subtracted, so this is a hyperbola. There, add the two bottoms: $$c^2 = a^2 + b^2 = ${A} + ${B} = ${A + B}$$ $$c = ${rootT(A + B)}$$`,
        'Write the foci', raw`The positive term has $${way}^2$, so the foci are on the $${way}$-axis: $$${way === 'x' ? raw`(${v.tex}, 0) \text{ and } (-${v.tex}, 0)` : raw`(0, ${v.tex}) \text{ and } (0, -${v.tex})`}$$`);
    },
    '3h'({ h, k, p, way }) {
      const [l, m, a, b] = way === 'y' ? ['x', 'y', h, k] : ['y', 'x', k, h];
      const last = a * a + 4 * p * b;
      const focus = go(way, [h, k], p);
      return problem({ h, k, p, way },
        raw`Find the focus of the parabola $${terms([1, `${l}^2`], [-2 * a, l], [-4 * p, m], [last, ''])} = 0$.`,
        P2(focus),
        'Complete the square', raw`Leave the $${l}$ terms on the left, and move the others: $$${terms([1, `${l}^2`], [-2 * a, l])} = ${terms([4 * p, m], [-last, ''])}$$ Add $${par(-a)}^2 = ${a * a}$ to both sides, and factor the right side: $$${sqr(l, a)} = ${terms([4 * p, m], [-4 * p * b, ''])}$$ $$${sqr(l, a)} = ${4 * p}(${terms([1, m], [-b, ''])})$$`,
        'Find the vertex and p', raw`The form is $${l === 'x' ? '(x - h)^2 = 4p(y - k)' : '(y - k)^2 = 4p(x - h)'}$. The vertex is $${pt([h, k])}$, and $4p = ${4 * p}$, so $p = ${p}$.`,
        'Move from the vertex to the focus', raw`$${l}$ is squared, so the parabola opens ${way === 'y' ? (p > 0 ? 'up' : 'down') : p > 0 ? 'right' : 'left'}. The focus is ${people(Math.abs(p), 'unit', 'units')} that way from the vertex: $$${pt(focus)}$$`);
    },
    '4a'({ a, b, h, k, ask }) {
      if (a === b || gcd(a, b) > 1) return null;
      const o = opened(b * b, a * a, h, k, a * a * b * b);
      const [big, small] = [Math.max(a, b), Math.min(a, b)];
      const n = big * big - small * small;
      const v = root(n, q(1, big));
      return problem({ a, b, h, k, ask },
        raw`${ask === 'axes' ? 'What is the sum of the lengths of the major axis and the minor axis' : 'Find the eccentricity'} of the ellipse $$${o.tex}$$${ask === 'axes' ? '' : ' Give an exact answer.'}`,
        ask === 'axes' ? number(`${2 * (a + b)}`) : exactAnswer(v),
        ...o.work,
        'Get 1 on the right side', raw`Divide by ${a * a * b * b}: $$${ellipse$(h, k, a * a, b * b).tex}$$`,
        ...(ask === 'axes'
          ? ['Find the axes', raw`The bottoms are $a^2 = ${big * big}$ and $b^2 = ${small * small}$, so $a = ${big}$ and $b = ${small}$. Each axis is twice as long: $$2 \cdot ${big} + 2 \cdot ${small} = ${2 * (a + b)}$$`]
          : ['Find the eccentricity', raw`The bigger bottom is $a^2 = ${big * big}$, so $a = ${big}$. $$c^2 = ${big * big} - ${small * small} = ${n}$$ $$e = \frac ca = ${v.tex}$$`]));
    },
    '4b'({ h, k, c, a, way, axis }) {
      const B = a * a - c * c;
      const b = Math.sqrt(B);
      if (c >= a || (axis === 'minor' && !Number.isInteger(b))) return null;
      const e = way === 'x' ? ellipse$(h, k, a * a, B) : ellipse$(h, k, B, a * a);
      const [F, G] = [-1, 1].map((s) => go(way, [h, k], s * c));
      return problem({ h, k, c, axis, long: axis === 'major' ? 2 * a : 2 * b, way },
        raw`Find the equation of the ellipse, if its ${axis} axis is ${2 * (axis === 'major' ? a : b)} units long and its foci are $${pt(F)}$ and $${pt(G)}$.`,
        e.answer,
        'Find the center and c', raw`The center is the middle of the foci, $${pt([h, k])}$. Each focus is $c = ${c}$ from it.`,
        'Find a² and b²', axis === 'major'
          ? raw`Half of the major axis is $a = ${a}$. For an ellipse, $b^2 = a^2 - c^2$: $$b^2 = ${a * a} - ${c * c} = ${B}$$`
          : raw`Half of the minor axis is $b = ${b}$. For an ellipse, $a^2 = b^2 + c^2$: $$a^2 = ${B} + ${c * c} = ${a * a}$$`,
        'Write the equation', raw`The foci are on a line that goes ${ACROSS[way]}, so $a^2 = ${a * a}$ goes under the $${way}$ part: $$${e.tex}$$`);
    },
    '4c'({ h, k, a, e, way }) {
      const e2 = eSquared(e);
      const b2 = mul(a * a, sub(e2, 1));
      if (b2.d > 1) return null;
      const curve = hyperbola$(way, h, k, a * a, b2.n);
      const [V, W] = [1, -1].map((s) => go(way, [h, k], s * a));
      return problem({ h, k, a, e, way },
        raw`The vertices of a hyperbola are $${pt(V)}$ and $${pt(W)}$. Its eccentricity is $${eTeX(e)}$. Find its equation.`,
        curve.answer,
        'Find the center and a', raw`The center is the middle of the vertices, $${pt([h, k])}$. Each vertex is $a = ${a}$ from it.`,
        'Use the eccentricity', raw`The eccentricity is $\frac ca$, so $c^2 = e^2 \cdot a^2$: $$c^2 = ${T(e2)} \cdot ${a * a} = ${T(mul(e2, a * a))}$$`,
        'Find b²', raw`For a hyperbola, $c^2 = a^2 + b^2$: $$b^2 = ${T(mul(e2, a * a))} - ${a * a} = ${b2.n}$$`,
        'Write the equation', raw`The vertices are on a line that goes ${ACROSS[way]}, so the $${way}$ part is the positive one, with $a^2$ under it: $$${curve.tex}$$`);
    },
    '4d'({ h, k, a, c, way, side: [s, t$] }) {
      if (c <= a) return null;
      const B = c * c - a * a;
      const curve = hyperbola$(way, h, k, a * a, B);
      return problem({ h, k, a, c, way, s, t$ },
        raw`Find the equation of the conic whose center is $${pt([h, k])}$, with one focus at $${pt(go(way, [h, k], s * c))}$ and one vertex at $${pt(go(way, [h, k], t$ * a))}$.`,
        curve.answer,
        'See which conic it is', raw`The focus is $c = ${c}$ from the center and the vertex is $a = ${a}$ from it. The focus is farther out than the vertex, so this is a hyperbola.`,
        'Find b²', raw`$$b^2 = c^2 - a^2 = ${c * c} - ${a * a} = ${B}$$`,
        'Write the equation', raw`The center, focus and vertex are on a line that goes ${ACROSS[way]}, so the $${way}$ part is the positive one: $$${curve.tex}$$`);
    },
    '4e'({ a, b, h, k, way }) {
      if (gcd(a, b) > 1) return null;
      const o = way === 'x' ? opened(b * b, -a * a, h, k, a * a * b * b) : opened(-a * a, b * b, h, k, a * a * b * b);
      const m = way === 'x' ? q(b, a) : q(a, b);
      const lines = [m, mul(-1, m)].map((s) => [s, sub(k, mul(s, h))]);
      return problem({ a, b, h, k, way },
        raw`Find the equations of the asymptotes of the hyperbola whose equation is $$${o.tex}$$`,
        equations(...lines.map((l) => slopeS(...l).value)),
        ...o.work,
        ...(a * b === 1 ? [] : ['Get 1 on the right side', raw`Divide by ${a * a * b * b}: $$${hyperbola$(way, h, k, a * a, b * b).tex}$$`]),
        'Find the slopes', raw`The square root under the $y$ part is the rise, and the one under the $x$ part is the run: $$m = \pm \frac{${way === 'x' ? b : a}}{${way === 'x' ? a : b}}${m.d === 1 ? raw` = \pm ${m.n}` : ''}$$`,
        'Write the lines', raw`Both lines go through the center, $${pt([h, k])}$: $$y${plus(-k)} = ${away(m, h)}$$ $$${slopeT(...lines[0])}$$ and $$y${plus(-k)} = ${away(mul(-1, m), h)}$$ $$${slopeT(...lines[1])}$$`);
    },
    '4f'({ h, k, x, n, way }) {
      const [l, m, a, b] = way === 'y' ? ['x', 'y', h, k] : ['y', 'x', k, h];
      const four = q(x * x, n);
      if (four.d > 3 || Math.abs(size(four)) > 48) return null;
      const point = way === 'y' ? [h + x, k + n] : [h + n, k + x];
      const inside = b ? `(${terms([1, m], [-b, ''])})` : m;
      const right = times(four, inside);
      const text = `${times(four.n, inside)}${four.d > 1 ? `/${four.d}` : ''}`;
      return problem({ h, k, x, n, way },
        raw`Find the equation of the parabola with its axis of symmetry parallel to the $${way}$-axis, whose vertex is $${pt([h, k])}$ and which contains the point $${pt(point)}$.`,
        equation(`${sqr(l, a)} = ${text}`),
        'Start with the vertex', raw`The axis goes ${ACROSS[way]}, so $${l}$ is the letter that is squared: $$${sqr(l, a)} = 4p${b ? inside : ` ${m}`}$$`,
        'Put in the point', raw`$${l} = ${way === 'y' ? point[0] : point[1]}$ and $${m} = ${way === 'y' ? point[1] : point[0]}$: $$${par(x)}^2 = 4p(${n})$$ $$4p = ${Math.abs(n) === 1 ? `${x * x * n}` : `${x * x} \\div ${par(n)} = ${T(four)}`}$$`,
        'Write the equation', raw`$$${sqr(l, a)} = ${right}$$`);
    },
    '4g'({ a, b, d, way }) {
      const [l, m, u, v] = way === 'y' ? ['x', 'y', a, b] : ['y', 'x', b, a];
      if (v === d) return null;
      const mid = q(v + d, 2);
      const p = q(v - d, 2);
      const four = 2 * (v - d);
      const inside = mid.n ? `(${terms([1, m], [mul(-1, mid), ''])})` : m;
      const textIn = mid.n ? `(${m} ${mid.n < 0 ? '+' : '-'} ${S({ n: Math.abs(mid.n), d: mid.d })})` : m;
      return problem({ a, b, d, way },
        raw`Find the equation of the parabola whose directrix is $${m} = ${d}$ and whose focus is $${pt([a, b])}$.`,
        equation(`${sqr(l, u)} = ${times(four, textIn)}`),
        'Find the vertex', raw`The vertex is halfway between the focus and the directrix. Its $${m}$-coordinate is $$\frac{${v} + ${par(d)}}{2} = ${T(mid)}$$ The vertex is $${way === 'y' ? pt([u, mid]) : pt([mid, u])}$.`,
        'Find p', raw`$p$ goes from the vertex to the focus: $$p = ${v} - ${par(mid)} = ${T(p)}$$ $$4p = ${four}$$`,
        'Write the equation', raw`The directrix is a line $${m} = ${d}$, so $${l}$ is the letter that is squared: $$${sqr(l, u)} = ${times(four, inside)}$$`);
    },
    '4h'({ h, k }) {
      if (Math.abs(h) === Math.abs(k)) return null;
      const e = ellipse$(h, k, h * h, k * k);
      return problem({ h, k },
        raw`The center of an ellipse is $${pt([h, k])}$. Its axes are parallel to the $x$-axis and the $y$-axis, and the ellipse is tangent to both the $x$-axis and the $y$-axis. Find the equation of the ellipse.`,
        e.answer,
        'Find the distance to each axis', raw`The ellipse just reaches the $y$-axis, so it goes ${people(Math.abs(h), 'unit', 'units')} sideways from the center. It just reaches the $x$-axis, so it goes ${people(Math.abs(k), 'unit', 'units')} up and down.`,
        'Write the equation', raw`Square the sideways distance and put it under the $x$ part, and the other one under the $y$ part: $$${e.tex}$$`,
        'Check', raw`At $${pt([0, k])}$ on the $y$-axis, the $y$ part is 0 and the $x$ part is $${Math.abs(h) === 1 ? `${par(-h)}^2` : raw`\frac{${par(-h)}^2}{${h * h}}`} = 1$.`);
    },
    '5a'({ h, k, t, flip, m, way }) {
      const [b, c, a] = legs(t, flip).map((n) => n * m);
      const e = way === 'x' ? ellipse$(h, k, a * a, b * b) : ellipse$(h, k, b * b, a * a);
      const [F, G] = [1, -1].map((s) => go(way, [h, k], s * c));
      return problem({ h, k, a, c, way },
        raw`The foci of a conic are $${pt(F)}$ and $${pt(G)}$. Find the equation of the conic if its eccentricity is $${T(q(c, a))}$.`,
        e.answer,
        'Find the center and c', raw`The eccentricity is less than 1, so this is an ellipse. The center is the middle of the foci, $${pt([h, k])}$, and $c = ${c}$.`,
        'Find a', raw`The eccentricity is $\frac ca$: $$\frac{${c}}{a} = ${T(q(c, a))}$$ $$a = ${a}$$`,
        'Find b²', raw`$$b^2 = a^2 - c^2 = ${a * a} - ${c * c} = ${b * b}$$`,
        'Write the equation', raw`The foci are on a line that goes ${ACROSS[way]}, so $a^2$ goes under the $${way}$ part: $$${e.tex}$$`);
    },
    '5b'({ t, flip, m, h, k, way, know, end }) {
      const [a, b, c] = legs(t, flip).map((n) => n * m);
      const slope$ = way === 'x' ? q(b, a) : q(a, b);
      const lines = [slope$, mul(-1, slope$)].map((s) => neat([mul(-1, s), 1, sub(k, mul(s, h))]));
      const far = know === 'focus' ? c : a;
      const spot = go(way, [h, k], end * far);
      const both = together(...lines);
      const curve = hyperbola$(way, h, k, a * a, b * b);
      const r = T(way === 'x' ? slope$ : div(1, slope$));
      const B = raw`b = ${r}a`;
      return problem({ a, b, h, k, way, know, end },
        raw`The equations of the asymptotes of a hyperbola are $${lineT(lines[0])}$ and $${lineT(lines[1])}$. Find its equation if one of its ${know === 'focus' ? 'foci' : 'vertices'} is $${pt(spot)}$.`,
        curve.answer,
        'Find the center', raw`The asymptotes cross at the center. ${both.work} The center is $${pt([h, k])}$.`,
        'See which way it opens', raw`The ${know} is ${people(far, 'unit', 'units')} from the center, in the $${way}$ direction. So the hyperbola opens ${ACROSS[way]}, and $${know === 'focus' ? 'c' : 'a'} = ${far}$.`,
        'Use the slopes', raw`The slopes are $\pm ${T(slope$)}$. When a hyperbola opens ${ACROSS[way]}, the slopes are $\pm ${way === 'x' ? raw`\frac ba` : raw`\frac ab`}$. So $$${B}$$ ${know === 'focus'
          ? raw`For a hyperbola, $a^2 + b^2 = c^2$: $$a^2 + ${T(pow(q(b, a), 2))}a^2 = ${c * c}$$ $$${T(q(c * c, a * a))}a^2 = ${c * c}$$ $$a^2 = ${a * a}$$ $$b^2 = ${c * c} - ${a * a} = ${b * b}$$`
          : raw`$$b = ${r} \cdot ${a} = ${b}$$ $$a^2 = ${a * a} \text{ and } b^2 = ${b * b}$$`}`,
        'Write the equation', raw`$$${curve.tex}$$`);
    },
    '5c'({ h, k, c, a, way }) {
      if (c >= a) return null;
      const B = a * a - c * c;
      const e = way === 'x' ? ellipse$(h, k, a * a, B) : ellipse$(h, k, B, a * a);
      const [F, G] = [1, -1].map((s) => go(way, [h, k], s * c));
      return problem({ h, k, c, a, way },
        raw`Find the equation of the set of all points $(x, y)$ whose distances from $${pt(F)}$ and $${pt(G)}$ have a sum of ${2 * a}.`,
        e.answer,
        'See what the curve is', raw`All the points with the same sum of distances from two points make an ellipse. The two points are its foci.`,
        'Find a', raw`The sum is the length of the major axis, $2a$: $$2a = ${2 * a}$$ $$a = ${a}$$`,
        'Find the center and c', raw`The center is the middle of the foci, $${pt([h, k])}$. Each focus is $c = ${c}$ from it.`,
        'Find b²', raw`$$b^2 = a^2 - c^2 = ${a * a} - ${c * c} = ${B}$$`,
        'Write the equation', raw`The foci are on a line that goes ${ACROSS[way]}, so $a^2$ goes under the $${way}$ part: $$${e.tex}$$`);
    },
    '5d'({ p, d, e, way }) {
      if (p === d) return null;
      const [l, m] = way === 'x' ? ['x', 'y'] : ['y', 'x'];
      const { n, d: bottom } = mul(frac(e), 1);
      const [U, V] = [n * n, bottom * bottom];
      const list = [V - U, V, -2 * p * V + 2 * d * U, p * p * V - d * d * U];
      const g = list.reduce((x, y) => gcd(x, y));
      const s = list[0] < 0 && list.slice(1).every((x) => x <= 0) ? -1 : 1;
      const [A, B, C, D] = list.map((x) => (s * x) / g || 0);
      const how = { 2: 'twice', 3: 'three times', 4: 'four times', '1/2': 'half', '1/3': 'one third of' }[e];
      const front = (c, t) => (c === 1 ? t.replace(/^\((.*)\)$/, '$1') : `${c}${t}`);
      const near = terms([1, `${l}^2`], [-2 * p, l], [p * p, ''], [1, `${m}^2`]);
      const line$ = terms([1, `${l}^2`], [-2 * d, l], [d * d, '']);
      const answer = terms([A, `${l}^2`], [B, `${m}^2`], [C, l], [D, '']);
      return problem({ p, d, e, way },
        raw`Find the equation of the locus of a point that moves so that its distance from the point $${way === 'x' ? pt([p, 0]) : pt([0, p])}$ is always ${how} its distance from the line whose equation is $${l} = ${d}$.`,
        equation(`${answer} = 0`),
        'Write the two distances', raw`From the point $(x, y)$ to the given point, and to the line: $$\sqrt{${sqr(l, p)} + ${m}^2} \text{ and } |${terms([1, l], [-d, ''])}|$$`,
        'Square both sides', raw`The first distance is $${T(frac(e))}$ times the second. Square both sides, and the $${T(frac(e))}$ too: $$${sqr(l, p)} + ${m}^2 = ${T(q(U, V))}${d ? sqr(l, d) : `${l}^2`}$$`,
        ...(V > 1 ? ['Clear the fraction', raw`Multiply both sides by ${V}: $$${V}[${sqr(l, p)} + ${m}^2] = ${sqr(l, d)}$$`] : []),
        'Multiply out', raw`The left side is $$${V === 1 ? near : terms([V, `${l}^2`], [-2 * p * V, l], [V * p * p, ''], [V, `${m}^2`])}$$ and the right side is $$${U === 1 ? front(1, line$) : terms([U, `${l}^2`], [-2 * d * U, l], [U * d * d, ''])}$$`,
        'Put everything on one side', raw`$$${terms([list[0], `${l}^2`], [list[1], `${m}^2`], [list[2], l], [list[3], ''])} = 0$$${g * s === 1 ? '' : raw` Divide by $${g * s}$: $$${answer} = 0$$`}`);
    },
    '5e'({ h, k, u, v }) {
      const point = [h + u, k + v];
      const n = u * u + v * v;
      const l = neat([u, v, u * point[0] + v * point[1]]);
      const m = q(-u, v);
      return problem({ h, k, u, v },
        raw`Find the equation of the line tangent to the circle $$${circleT(h, k, n)} = 0$$ at the point $${pt(point)}$. Write it in standard form, $Ax + By = C$.`,
        standard(l),
        ...center$(h, k, n),
        'Find the slope of the radius', raw`The center is $${pt([h, k])}$. The slope from it to $${pt(point)}$ is $$${riseT([h, k], point)}$$`,
        'Find the slope of the tangent', raw`A tangent is perpendicular to the radius. Flip the slope and change its sign: $$m = ${T(m)}$$`,
        'Write the line', raw`$$y${plus(-point[1])} = ${away(m, point[0])}$$ ${m.d > 1 ? `Multiply both sides by ${m.d}, and put` : 'Put'} $x$ and $y$ on one side: $$${lineT(l)}$$`,
        'Check', raw`Put in $${pt(point)}$: $$${co(l[0], point[0])}${plusCo(l[1], point[1])} = ${l[2]}$$`);
    },
    '5f'({ t, flip, s, h, k, r, side: one }) {
      const [a, b, c] = legs(t, flip);
      const C = a * h + s * b * k + one * r * c;
      const l = [a, s * b, C];
      const at$ = a * h + s * b * k;
      const e = circle$(h, k, r * r);
      if (Math.abs(C) > 400) return null;
      return problem({ h, k, l },
        raw`The circle with center $${pt([h, k])}$ is tangent to the line $${lineT(l)}$. Find the equation of the circle.`,
        e.answer,
        'See what the radius is', raw`The radius is the distance from the center to the tangent line. Write the line with 0 on one side: $$${terms([a, 'x'], [s * b, 'y'], [-C, ''])} = 0$$`,
        'Find the distance', raw`Put the center into the left side: $$${a}(${h})${plusCo(s * b, k)}${plus(-C)} = ${at$ - C}$$ Divide its size by the square root of $${a}^2 + ${b}^2$: $$r = \frac{|${at$ - C}|}{\sqrt{${a * a} + ${b * b}}} = \frac{${Math.abs(at$ - C)}}{${c}} = ${r}$$`,
        'Write the equation', raw`$$${e.tex}$$`);
    },
    '5g'({ t, flip, s, h, k, r, a, b }) {
      const [A, B, c] = legs(t, flip);
      if (A * b === s * B * a || gcd(a, b) > 1) return null;
      const M = A * h + s * B * k;
      const lines = [[A, s * B, M + r * c], [A, s * B, M - r * c]];
      if (!M || Math.abs(M) + r * c > 200) return null;
      const middle$ = [A, s * B, M];
      const third = [a, b, a * h + b * k];
      const both = together(middle$, third);
      const e = circle$(h, k, r * r);
      return problem({ h, k, r, lines, third },
        raw`A circle is tangent to the lines $${lineT(lines[0])}$ and $${lineT(lines[1])}$, and its center is on the line $${lineT(third)}$. Find the equation of the circle.`,
        e.answer,
        'Find the radius', raw`The two tangent lines are parallel, because the left sides are the same. The distance between them is $$\frac{|${lines[0][2]} - ${par(lines[1][2])}|}{\sqrt{${A * A} + ${B * B}}} = \frac{${2 * r * c}}{${c}} = ${2 * r}$$ That is the diameter, so $r = ${r}$.`,
        'Find the line halfway between', raw`The center is as far from one line as from the other. Average the two numbers on the right: $$(${lines[0][2]} + ${par(lines[1][2])}) \div 2 = ${M}$$ $$${lineT(middle$)}$$`,
        'Find the center', raw`The center is where that line crosses $${lineT(third)}$. ${both.work} The center is $${pt([h, k])}$.`,
        'Write the equation', raw`$$${e.tex}$$`);
    },
    '5h'({ a, b, h, k, way, ends }) {
      if (gcd(a, b) > 1) return null;
      const o = way === 'x' ? opened(b * b, -a * a, h, k, a * a * b * b) : opened(-a * a, b * b, h, k, a * a * b * b);
      const n = ends === 'foci' ? a * a + b * b : a * a;
      const e = circle$(h, k, n);
      return problem({ a, b, h, k, way, ends },
        raw`Find the equation of the circle that has the same center as the hyperbola $$${o.tex}$$ and goes through both of the hyperbola's ${ends}.`,
        e.answer,
        ...o.work,
        ...(a * b === 1 ? [] : ['Get 1 on the right side', raw`Divide by ${a * a * b * b}: $$${hyperbola$(way, h, k, a * a, b * b).tex}$$`]),
        ...(ends === 'foci'
          ? ['Find the radius', raw`The center is $${pt([h, k])}$. The circle goes through the foci, so its radius is $c$. For a hyperbola, $$c^2 = a^2 + b^2 = ${a * a} + ${b * b} = ${n}$$`]
          : ['Find the radius', raw`The center is $${pt([h, k])}$. The circle goes through the vertices, so its radius is $a$. $a^2$ is under the positive term: $$a^2 = ${n}$$`]),
        'Write the equation', raw`The right side is the radius squared: $$${e.tex}$$`);
    },
  },
  statistics: {
    '3a'({ n, list, ask }) {
      const set = list.slice(0, n);
      const up$ = inOrder(set);
      const [m, d, o] = [meanOf(up$), medianOf(up$), modeOf(up$)];
      if (o === null || m.d > 1 || mul(d, 1).d > 1) return null;
      const three = [m, d, o].map((x) => size(x));
      if (new Set(three).size === 1) return null;
      const total = ask === 'sum' ? sum(three) : product(three);
      return problem({ set, ask },
        raw`Determine the ${ask} of the mean, median and mode for ${sayList(set)}.`,
        number(`${total}`),
        'Find the mean', raw`Add the ${n} numbers, and divide by ${n}: $$${sumT(set)} = ${sum(set)}$$ $$${sum(set)} \div ${n} = ${three[0]}$$`,
        'Find the median', raw`Put the numbers in order: $$${up$.join(', ')}$$ ${medianT(up$)}`,
        'Find the mode', raw`${o} comes up the most, so the mode is ${o}.`,
        ask === 'sum' ? 'Add' : 'Multiply', raw`$$${three.join(ask === 'sum' ? ' + ' : raw` \cdot `)} = ${total}$$`);
    },
    '3b'({ list, goal }) {
      const rest = 5 * goal - sum(list);
      if (rest < 120 || rest > 200) return null;
      const name = NAMES[sum(list) % NAMES.length];
      return problem({ name, list, goal },
        raw`${name} has scores of ${listed(list)} on the first three tests in history class. What should the average of ${name}'s next two tests be, so that the mean on all five tests is exactly ${goal}?`,
        number(decimalT(q(rest, 2))),
        'Find the total for five tests', raw`A mean of ${goal} on 5 tests means a total of $$5 \cdot ${goal} = ${5 * goal}$$`,
        'Take away the points so far', raw`$$${list.join(' + ')} = ${sum(list)}$$ $$${5 * goal} - ${sum(list)} = ${rest}$$`,
        'Share it between two tests', raw`$$${rest} \div 2 = ${decimalT(q(rest, 2))}$$`,
        'Check', raw`$$(${sum(list)} + ${rest}) \div 5 = ${goal}$$`);
    },
    '3c'({ n, list }) {
      const set = list.slice(0, n);
      const up$ = inOrder(set);
      const [m, d] = [meanOf(up$), medianOf(up$)];
      const gap = sub(d, m);
      if (!size(gap)) return null;
      const big = size(gap) > 0;
      return problem({ set },
        raw`Find the absolute value of the difference between the median and the mean of the following data set: ${sayList(set)}.`,
        number(S({ n: Math.abs(gap.n), d: gap.d })),
        'Find the median', raw`Put the numbers in order: $$${up$.join(', ')}$$ ${medianT(up$)}`,
        'Find the mean', raw`$$${sumT(up$)} = ${sum(set)}$$ $$${sum(set)} \div ${n} = ${T(m)}$$`,
        'Subtract', raw`The absolute value is never negative, so take the smaller from the larger: $$${T(big ? d : m)} - ${par(big ? m : d)} = ${T({ n: Math.abs(gap.n), d: gap.d })}$$`);
    },
    '3d'({ n, list }) {
      const set = inOrder(list.slice(0, n));
      const [k, h] = [(n + 1) / 4, (n - 1) / 2];
      const [low, high] = [set[k - 1], set[h + k]];
      if (high - low < 4 || set[h] === low || set[h] === high) return null;
      return problem({ set },
        raw`Find the interquartile range of the following set of numbers: ${sayList(set)}.`,
        number(`${high - low}`),
        'Find the median', raw`The numbers are in order already. ${medianT(set)}`,
        'Find the middle of each half', raw`Leave the median out. There are ${h} numbers below it and ${h} above it. The middle of each half is its ${nth(k)} number. In the lower half it is ${low}, and in the upper half it is ${high}.`,
        'Subtract', raw`The interquartile range is the upper one minus the lower one: $$${high} - ${low} = ${high - low}$$`);
    },
    '3e'({ n, mean, high, low }) {
      const total = tidy(n * mean, 1);
      const left = tidy(total - high - low, 1);
      const now = left / (n - 2);
      const change = now - mean;
      if (Math.abs(change) < 0.1 || !safeToRound(Math.abs(change), 1)) return null;
      const shown = tidy(change, 1).toFixed(1);
      return problem({ n, mean, high, low },
        raw`The mean for a set of ${n} basketball games is ${mean}. Two of the extreme scores are ${high} and ${low}. If these two scores are removed, by how much does the mean change? Give your answer to the nearest 10th, with a minus sign if the new mean is lower than the original mean.`,
        number(shown),
        'Find the total', raw`$$${n} \cdot ${mean} = ${total}$$`,
        'Take out the two scores', raw`$$${total} - ${high} - ${low} = ${left}$$ That leaves ${n - 2} games.`,
        'Find the new mean', raw`$$${left} \div ${n - 2} ${isWhole(now * 1000) ? '=' : raw`\approx`} ${tidy(now, 3)}$$`,
        'Find the change', raw`Take the new mean minus the old one: $$${tidy(now, 3)} - ${mean} ${raw`\approx`} ${shown}$$`);
    },
    '3f'({ n, mean, t, z }) {
      if (z >= t || t >= mean) return null;
      const exact$ = (n * (mean - t)) / (t - z);
      const x = Math.floor(exact$ + 1e-9);
      if (x < 2 || x > 20) return null;
      const even = isWhole(exact$);
      return problem({ n, mean, t, z },
        raw`You have a mean of ${mean} after your first ${n} Latin quizzes. For how many quizzes in a row beyond these ${n} can you get a ${z ? z : 'zero'} on each and still have a mean of at least ${t}?`,
        number(`${x}`, { units: ['quizzes'] }),
        'Find the points so far', raw`$$${n} \cdot ${mean} = ${n * mean}$$`,
        'Write an inequality', raw`Let $x$ be the number of extra quizzes. ${z ? `Each one adds ${z} points.` : 'They add no points.'} The points have to be at least ${t} for every quiz: $$${n * mean}${z ? ` + ${z}x` : ''} \ge ${t}(${n} + x)$$`,
        'Solve', raw`$$${n * mean}${z ? ` + ${z}x` : ''} \ge ${t * n} + ${t}x$$ $$${n * mean - t * n} \ge ${t - z}x$$ $$x \le ${even ? x : tidy(exact$, 2)}$$`,
        'Answer', even ? raw`${x} quizzes bring the mean to exactly ${t}. One more would bring it below ${t}.` : raw`It has to be a whole number, so round down to ${x}. One more quiz would bring the mean below ${t}.`);
    },
    '3g'({ tries, rates }) {
      const hits = tries.map((t, i) => Math.round(t * rates[i]));
      if (hits.some((x, i) => !isWhole(tries[i] * rates[i]))) return null;
      const [A, B] = [q(hits[0] + hits[1], tries[0] + tries[1]), q(hits[2] + hits[3], tries[2] + tries[3])];
      const gap = sub(A, B);
      if (!gap.n || gap.d > 200) return null;
      const [u, v] = [0, 5].map((k) => NAMES[(hits[0] + k) % NAMES.length]);
      const off = { n: Math.abs(gap.n), d: gap.d };
      const [big, small] = gap.n > 0 ? [A, B] : [B, A];
      return problem({ u, v, hits, tries },
        raw`${u} and ${v} both play on the basketball team. ${u} made ${hits[0]} out of ${tries[0]} shots during the first half of the season, and ${v} made ${hits[2]} of ${tries[2]}. During the second half, ${u} made ${hits[1]} of ${tries[1]} shots and ${v} made ${hits[3]} out of ${tries[3]}. Find the difference between their averages for the entire season. Give an exact answer.`,
        number(S(off)),
        `Find ${u}'s average`, raw`Add the shots made, and add the tries: $$\frac{${hits[0]} + ${hits[1]}}{${tries[0]} + ${tries[1]}} = \frac{${hits[0] + hits[1]}}{${tries[0] + tries[1]}}${gcd(hits[0] + hits[1], tries[0] + tries[1]) > 1 ? ` = ${T(A)}` : ''}$$ Don't average the two halves, because they don't have the same number of tries.`,
        `Find ${v}'s average`, raw`$$\frac{${hits[2]} + ${hits[3]}}{${tries[2]} + ${tries[3]}} = \frac{${hits[2] + hits[3]}}{${tries[2] + tries[3]}}${gcd(hits[2] + hits[3], tries[2] + tries[3]) > 1 ? ` = ${T(B)}` : ''}$$`,
        'Subtract', raw`${gap.n > 0 ? u : v} has the better average: $$${T(big)} - ${T(small)} = ${T(off)}$$`);
    },
    '3h'({ g, m }) {
      if (m.reduce(gcd) > 1) return null;
      const list = inOrder(m.map((x) => x * g));
      const [a, b, c] = list;
      const primes = (n) => { const out = []; let x = n; for (let p = 2; x > 1; p += 1) while (x % p === 0) { out.push(p); x /= p; } return out; };
      return problem({ list },
        raw`Find the greatest common factor of the numbers ${listed(list)}.`,
        number(`${g}`),
        'Break each number into primes', raw`$$${a} = ${dots(primes(a))}$$ $$${b} = ${dots(primes(b))}$$ $$${c} = ${dots(primes(c))}$$`,
        'Take what all three share', raw`${primes(g).length > 1 ? 'These primes are' : 'This prime is'} in all three numbers${primes(g).length > 1 ? `: $$${dots(primes(g))} = ${g}$$` : `: $${g}$. So the greatest common factor is ${g}.`}`,
        'Check', raw`$$${list.map((x) => raw`${x} \div ${g} = ${x / g}`).join('$$ $$')}$$ ${listed(list.map((x) => x / g))} have no common factor other than 1.`);
    },
    '4a'({ n, list, k }) {
      const set = list.slice(0, n);
      const up$ = inOrder(set);
      const d = medianOf([...up$, 99]);
      const N = (size(d) + k) * (n + 1) - sum(set);
      if (!Number.isInteger(N) || N <= up$.at(-1)) return null;
      const spot = [...set];
      spot.splice(1 + (sum(set) % (n - 1)), 0, 'N');
      const all$ = [...up$, 'N'];
      const h = Math.floor((n + 1) / 2);
      return problem({ spot, k },
        raw`Find the number $N$, bigger than all the others, such that the data $${spot.join(', ')}$ have a mean which is ${k} more than the median.`,
        number(`${N}`),
        'Find the median', raw`$N$ goes at the end: $$${all$.join(', ')}$$ ${(n + 1) % 2
          ? `There are ${n + 1} numbers, so the median is the ${nth(h + 1)} one, ${up$[h]}.`
          : raw`There are ${n + 1} numbers, so the median is halfway between the ${nth(h)} and the ${nth(h + 1)}: $$(${up$[h - 1]} + ${up$[h]}) \div 2 = ${T(d)}$$`}`,
        'Find the total', raw`The mean is $${T(d)} + ${k} = ${T(add(d, k))}$. There are ${n + 1} numbers, so they add up to $$${n + 1} \cdot ${T(add(d, k))} = ${N + sum(set)}$$`,
        'Find N', raw`The other numbers add up to ${sum(set)}: $$N = ${N + sum(set)} - ${sum(set)} = ${N}$$`);
    },
    '4b'({ f, low }) {
      const n = sum(f);
      const sizes = f.map((_, i) => low + i);
      if (n > 40) return null;
      const list = sizes.flatMap((x, i) => Array(f[i]).fill(x));
      const total = sum(list);
      const [m, d, o] = [q(total, n), medianOf(list), modeOf(list)];
      const answer = add(m, d, o, 4);
      const at = (i) => list[i - 1];
      const h = n / 2;
      return problem({ f, low },
        raw`Find the sum of the mean, median, mode and range of the following data. Give an exact answer. $$\begin{array}{l|ccccc} \text{size} & ${sizes.join(' & ')} \\ \hline \text{frequency} & ${f.join(' & ')} \end{array}$$`,
        number(S(answer)),
        'Find the mean', raw`There are $${f.join(' + ')} = ${n}$ numbers. Multiply each size by how many times it comes up: $$${sizes.map((x, i) => x * f[i]).join(' + ')} = ${total}$$ $$${lowest(total, n)}$$`,
        'Find the median', n % 2
          ? raw`The middle one of ${n} numbers is the ${nth((n + 1) / 2)}. Count along the frequencies. It is ${d}.`
          : raw`The middle of ${n} numbers is between the ${nth(h)} and the ${nth(h + 1)}. Count along the frequencies. They are ${at(h)} and ${at(h + 1)}, so the median is $${T(d)}$.`,
        'Find the mode and the range', raw`The mode is the size that comes up the most, ${o}. The range is $${sizes[4]} - ${low} = 4$.`,
        'Add', raw`$$${T(m)} + ${T(d)} + ${o} + 4 = ${T(answer)}$$`);
    },
    '4c'({ list }) {
      const s = sum(list);
      const up$ = inOrder(list);
      const [, b, c] = up$;
      const [one, two, three] = [5 * b - s, q(s, 4), 5 * c - s];
      const ok = [one <= b, size(two) >= b && size(two) <= c, three >= c];
      const found = [one, two, three].filter((x, i) => ok[i]);
      if (found.length < 2 || new Set(found.map(size)).size < found.length || c - b < 2) return null;
      const say = (yes) => (yes ? 'That fits.' : 'That doesn’t fit, so leave it out.');
      return problem({ list },
        raw`Find all the distinct real numbers $x$, such that the median of the five numbers $x$, ${listed(list)} is equal to the mean of the same five numbers.`,
        values(...found.map(S)),
        'Write the mean', raw`The four numbers add up to ${s}: $$\frac{${s} + x}{5}$$ The median depends on where $x$ goes in the order ${sayList(up$)}.`,
        `If x is ${b} or less`, raw`The median is ${b}: $$${s} + x = 5 \cdot ${b} = ${5 * b}$$ $$x = ${one}$$ ${say(ok[0])}`,
        `If x is from ${b} to ${c}`, raw`The median is $x$: $$${s} + x = 5x$$ $$x = ${T(two)}$$ ${say(ok[1])}`,
        `If x is ${c} or more`, raw`The median is ${c}: $$${s} + x = 5 \cdot ${c} = ${5 * c}$$ $$x = ${three}$$ ${say(ok[2])}`,
        'Answer', raw`$$x = ${found.map(T).join(raw` \text{ or } `)}$$`);
    },
    '4d'({ m, n, a, b }) {
      const mean = (m * a + n * b) / (m + n);
      if (m === n || a === b || !safeToRound(mean, 1)) return null;
      const total = m * a + n * b;
      return problem({ m, n, a, b },
        raw`At one high school, the mean score of ${m} students on a science test was ${a}. At another high school, the mean score of ${n} students on the same test was ${b}. What is the mean score of all ${m + n} students? Round your answer to the nearest 10th.`,
        number(mean.toFixed(1)),
        'Find the points at each school', raw`The mean times the number of students gives all the points: $$${m} \cdot ${a} = ${m * a}$$ $$${n} \cdot ${b} = ${n * b}$$`,
        'Divide by all the students', raw`$$${m * a} + ${n * b} = ${total}$$ $$${total} \div ${m + n} ${isWhole(mean * 1000) ? '=' : raw`\approx`} ${tidy(mean, 3)}$$`,
        'Round', raw`To the nearest tenth, the mean is ${mean.toFixed(1)}. It is closer to ${m > n ? a : b}, because more students have that mean.`);
    },
    '4e'({ low, high, all: mean }) {
      if (mean <= low || mean >= high) return null;
      const [x, y] = ratio(high - mean, mean - low);
      if (x > 12 || y > 12 || x === y) return null;
      const [u, v] = [['doctors', 'lawyers', 'd', 'l'], ['teachers', 'nurses', 't', 'n'], ['pilots', 'farmers', 'p', 'f'], ['bakers', 'singers', 'b', 's']].map(([a, b, c, d]) => [[a, c], [b, d]])[(low + mean) % 4];
      return problem({ low, high, mean },
        raw`The average of the ages of a group of ${u[0]} and ${v[0]} is ${mean}. If the average age of the ${u[0]} is ${low} and the average age of the ${v[0]} is ${high}, then what is the ratio of the number of ${u[0]} to the number of ${v[0]}?`,
        { type: 'ratio', value: `${x}:${y}` },
        'Write an equation', raw`Let there be $${u[1]}$ ${u[0]} and $${v[1]}$ ${v[0]}. Add up all the ages in two ways: $$${low}${u[1]} + ${high}${v[1]} = ${mean}(${u[1]} + ${v[1]})$$`,
        'Put the same letters together', raw`$$${low}${u[1]} + ${high}${v[1]} = ${mean}${u[1]} + ${mean}${v[1]}$$ $$${times(high - mean, v[1])} = ${times(mean - low, u[1])}$$`,
        'Find the ratio', raw`Divide both sides by $${v[1]}$ and by ${mean - low}: $$\frac{${u[1]}}{${v[1]}} = \frac{${high - mean}}{${mean - low}}${gcd(high - mean, mean - low) > 1 ? raw` = \frac{${x}}{${y}}` : ''}$$ The ratio is ${x}:${y}.`,
        'Check', raw`With ${x} ${u[0]} and ${y} ${v[0]}, the average is $$(${x * low} + ${y * high}) \div ${x + y} = ${mean}$$`);
    },
    '4f'({ n, mean, median }) {
      const h = (n - 1) / 2;
      const biggest = n * mean - h - h * median;
      if (biggest <= median) return null;
      return problem({ n, mean, median },
        raw`There are ${n} positive integers which have a mean of ${mean} and a median of ${median}. What is the largest possible number for these ${n} integers?`,
        number(`${biggest}`),
        'Find the total', raw`$$${n} \cdot ${mean} = ${n * mean}$$`,
        'Make the others as small as they can be', raw`The median is the ${nth(h + 1)} number. The ${h} numbers below it can all be 1. The median is ${median}, and the ${h - 1} ${h === 2 ? 'number' : 'numbers'} between it and the largest can't be less than ${median}, so ${h === 2 ? 'it is' : 'they are'} ${median} too.`,
        'Find the largest', raw`The others add up to $$${h} \cdot 1 + ${h} \cdot ${median} = ${h + h * median}$$ The rest is for the largest number: $$${n * mean} - ${h + h * median} = ${biggest}$$`);
    },
    '4g'({ list }) {
      const s = sum(list);
      if (s % 5) return null;
      const squares = list.map((x) => x * x);
      const V = q(sum(squares) - (s * s) / 5, 5);
      return problem({ list },
        raw`The variance of a list of samples is defined as $$V = \frac{\displaystyle\sum_{i=1}^n (x_i)^2 - \frac{\left(\sum_{i=1}^n x_i\right)^2}{n}}{n}$$ Find the variance for the list ${sayList(list)}.`,
        number(S(V)),
        'Read the formula', raw`$\sum$ means to add. The top is the sum of the squares, minus the square of the sum over $n$. Here $n = 5$.`,
        'Find the two sums', raw`$$\sum (x_i)^2 = ${squares.join(' + ')} = ${sum(squares)}$$ $$\sum x_i = ${list.join(' + ')} = ${s}$$`,
        'Put them in', raw`$$V = \frac{${sum(squares)} - \frac{${s}^2}{5}}{5} = \frac{${sum(squares)} - ${(s * s) / 5}}{5} = ${T(V)}$$`,
        'Check', raw`The variance is also the average of the squares of the distances from the mean, ${s / 5}: $$(${list.map((x) => (x - s / 5) ** 2).join(' + ')}) \div 5 = ${T(V)}$$`);
    },
    '4h'({ low, second, median, mode }) {
      const total = low + second + median + 2 * mode;
      if (!(low < second && second < median && median < mode) || total % 5) return null;
      return problem({ mean: total / 5, median, mode, range: mode - low },
        raw`Five positive integers have an average of ${total / 5}. The median is ${median}. The only mode is ${mode}. The range is ${mode - low}. What is the second-smallest of these five integers?`,
        number(`${second}`),
        'Place the mode', raw`The median, ${median}, is the third number. The mode is bigger and it comes up at least twice, so the last two numbers are both ${mode}.`,
        'Use the range', raw`The smallest number is $$${mode} - ${mode - low} = ${low}$$`,
        'Use the average', raw`The five numbers add up to $$5 \cdot ${total / 5} = ${total}$$ The four that are known add up to $$${low} + ${median} + ${mode} + ${mode} = ${total - second}$$`,
        'Subtract', raw`$$${total} - ${total - second} = ${second}$$ In order, the numbers are ${low}, ${second}, ${median}, ${mode} and ${mode}.`);
    },
    '5a'({ n, u, d, mean }) {
      const A = mean + u * (n + 1);
      const B = mean + u - d * (n + 2);
      if (A > 100 || B < 0) return null;
      const name = NAMES[(A + B) % NAMES.length];
      const point = (k) => people(k, 'point', 'points');
      return problem({ A, B, u, d },
        raw`When ${name} got a grade of ${A} on a certain test, it raised ${name}'s test average by ${point(u)}. But a grade of ${B} on the next test brought the new average down by ${point(d)}. Including these two tests, how many tests did ${name} take?`,
        number(`${n + 2}`, { units: ['tests'] }),
        'Use the first grade', raw`Let the average be $m$ after $n$ tests. The ${A} has to give ${u === 1 ? 'a point' : `${u} points`} to each of the $n + 1$ tests, on top of $m$: $$${A} = m + ${times(u, '(n + 1)').replace(/^\((.*)\)$/, '$1')}$$ $$m = ${A - u} - ${times(u, 'n')}$$`,
        'Use the second grade', raw`Now the average is $m + ${u}$. The ${B} takes ${point(d)} from each of the $n + 2$ tests: $$${B} = (m + ${u}) - ${d === 1 ? '(n + 2)' : `${d}(n + 2)`}$$ $$m = ${B - u + 2 * d} + ${times(d, 'n')}$$`,
        'Solve', raw`Both are $m$: $$${A - u} - ${times(u, 'n')} = ${B - u + 2 * d} + ${times(d, 'n')}$$ $$${A - u - (B - u + 2 * d)} = ${u + d}n$$ $$n = ${n}$$`,
        'Count the two tests', raw`$$${n} + 2 = ${n + 2}$$`,
        'Check', raw`The average was ${mean} after ${n} tests. Then it was $(${n * mean} + ${A}) \div ${n + 1} = ${mean + u}$, and then $(${n * mean + A} + ${B}) \div ${n + 2} = ${mean + u - d}$.`);
    },
    '5b'({ list }) {
      const s = sum(list);
      const up$ = inOrder(list);
      const [, b, c, d] = up$;
      const [one, two, three] = [3 * (b + c) - s, q(s - 3 * c, 2), 3 * (c + d) - s];
      const fits = [one <= b, size(two) >= b && size(two) <= d, three >= d];
      const good = [fits[0], fits[1] && two.d === 1, fits[2]];
      const found = [...new Set([one, two, three].filter((x, i) => good[i]).map(size))];
      if (found.length < 2) return null;
      const say = (i) => (good[i] ? 'That fits.' : fits[i] ? 'That isn’t an integer, so leave it out.' : 'That doesn’t fit, so leave it out.');
      return problem({ list },
        raw`Find the sum of all integers $x$ such that the mean and the median of the six numbers ${sayList(list)} and $x$ are equal.`,
        number(`${sum(found)}`),
        'Write the mean', raw`The five numbers add up to ${s}, so the mean is $$\frac{${s} + x}{6}$$ In order, the five numbers are ${sayList(up$)}. With six numbers, the median is halfway between the 3rd and the 4th.`,
        `If x is ${minus(b)} or less`, raw`The 3rd and 4th are ${minus(b)} and ${minus(c)}: $$\frac{${s} + x}{6} = \frac{${b} + ${par(c)}}{2}$$ $$${s} + x = ${3 * (b + c)}$$ $$x = ${one}$$ ${say(0)}`,
        `If x is from ${minus(b)} to ${minus(d)}`, raw`The middle two are ${minus(c)} and $x$: $$\frac{${s} + x}{6} = \frac{${c} + x}{2}$$ $$${s} + x = ${3 * c} + 3x$$ $$x = ${T(two)}$$ ${say(1)}`,
        `If x is ${minus(d)} or more`, raw`The 3rd and 4th are ${minus(c)} and ${minus(d)}: $$\frac{${s} + x}{6} = \frac{${c} + ${par(d)}}{2}$$ $$${s} + x = ${3 * (c + d)}$$ $$x = ${three}$$ ${say(2)}`,
        'Add the answers', raw`$$${sumT(found)} = ${sum(found)}$$`);
    },
    '5c'({ hits, bats, goal }) {
      const now = batting(hits, bats);
      if (now >= goal || [1, -1].some((s) => batting(hits, bats + s) === now)) return null;
      const need = goal - 0.5;
      const exact$ = (need * bats - 1000 * hits) / (1000 - need);
      const x = Math.ceil(exact$ - 1e-9);
      if (x < 2 || x > 40 || Math.abs(exact$ - Math.round(exact$)) < 0.02) return null;
      return problem({ hits, now, goal },
        raw`A batting average is the number of hits divided by the number of at-bats, multiplied by 1000 and rounded to the nearest integer. So a player with 11 hits in 40 at-bats has a 275 batting average. A player with ${hits} hits has a ${now} batting average. If the player gets a hit every time from now on, how many more at-bats does it take to have an average of ${goal} or more?`,
        number(`${x}`, { units: ['at-bats', 'at bats'] }),
        'Find the at-bats so far', raw`$$${hits} \div 0.${now} \approx ${tidy((1000 * hits) / now, 2)}$$ Check the whole numbers near that. Only ${bats} works: $$1000 \cdot ${hits} \div ${bats} \approx ${tidy((1000 * hits) / bats, 2)}$$`,
        'Write an inequality', raw`After $x$ more hits in $x$ more at-bats, the average has to round to at least ${goal}. So it has to be at least ${need}: $$\frac{1000(${hits} + x)}{${bats} + x} \ge ${need}$$`,
        'Solve', raw`$$${1000 * hits} + 1000x \ge ${need * bats} + ${need}x$$ $$${1000 - need}x \ge ${need * bats - 1000 * hits}$$ $$x \ge ${tidy(exact$, 2)}$$ The smallest whole number is ${x}.`,
        'Check', raw`$$1000 \cdot ${hits + x} \div ${bats + x} \approx ${tidy((1000 * (hits + x)) / (bats + x), 2)}$$ $$1000 \cdot ${hits + x - 1} \div ${bats + x - 1} \approx ${tidy((1000 * (hits + x - 1)) / (bats + x - 1), 2)}$$ The first one rounds to ${batting(hits + x, bats + x)}, and the second one to only ${batting(hits + x - 1, bats + x - 1)}.`);
    },
    '5d'({ ages, ask }) {
      const total = sum(ages);
      const sums = inOrder(ages.map((x) => total - x));
      const answer = ask === 'youngest' ? Math.min(...ages) : Math.max(...ages);
      return problem({ sums, ask },
        raw`In a group of five people, the sums of the ages of each group of four of them are ${listed(sums)}. What is the age of the ${ask}?`,
        number(`${answer}`, { units: ['years old', 'years'] }),
        'Add the five sums', raw`$$${sums.join(' + ')} = ${4 * total}$$`,
        'Find the total of all five ages', raw`Each person is in four of the five groups, so that counts every age 4 times: $$${4 * total} \div 4 = ${total}$$`,
        `Find the ${ask}`, raw`${ask === 'youngest' ? 'The biggest sum leaves out the youngest' : 'The smallest sum leaves out the oldest'} person: $$${total} - ${ask === 'youngest' ? sums[4] : sums[0]} = ${answer}$$`);
    },
    '5e'({ n, list }) {
      const set = inOrder(list.slice(0, n));
      const [m, d, o] = [meanOf(set), medianOf(set), modeOf(set)];
      const stems = range(Math.floor(set[0] / 10), Math.floor(set.at(-1) / 10));
      const rows = stems.map((s) => set.filter((x) => Math.floor(x / 10) === s));
      if (o === null || !isWhole(size(m) * 100) || rows.some((r) => !r.length || r.length > 7)) return null;
      const wide = set.at(-1) - set[0];
      const answer = add(sub(add(m, o), d), -wide);
      return problem({ set },
        raw`Here is a stem-and-leaf plot of the times in a race, in seconds. Stem 3 and leaf 9 make the number 39. $$\begin{array}{r|l} \text{Stem} & \text{Leaf} \\ \hline ${rows.map((r, i) => raw`${stems[i]} & ${r.map((x) => x % 10).join(raw`\ `)}`).join(raw` \\ `)} \end{array}$$ What is the mean, minus the median, plus the mode, minus the range of the data?`,
        number(decimalT(answer)),
        'Add each row', raw`${rows.map((r, i) => `Stem ${stems[i]}: $$${r.join(' + ')}${r.length > 1 ? ` = ${sum(r)}` : ''}$$`).join(' ')}`,
        'Find the mean', raw`There are ${n} numbers: $$${rows.map((r) => sum(r)).join(' + ')} = ${sum(set)}$$ $$${sum(set)} \div ${n} = ${decimalT(m)}$$`,
        'Find the median', raw`The plot is in order already, so count the leaves. ${medianT(set).replace(/\\tfrac\{(\d+)\}\{2\}/, (_, x) => `${x / 2}`)}`,
        'Find the mode and the range', raw`${o} comes up the most, so it is the mode. The range is $${set.at(-1)} - ${set[0]} = ${wide}$.`,
        'Put them together', raw`$$${decimalT(m)} - ${decimalT(d)} + ${o} - ${wide} = ${decimalT(answer)}$$`);
    },
    '5f'({ weight, p, q: after, thing }) {
      if (after >= p) return null;
      const now = (weight * (100 - p)) / (100 - after);
      if (!isWhole(now * 10)) return null;
      const solid = tidy((weight * (100 - p)) / 100, 2);
      return problem({ weight, p, after, thing },
        raw`A pile of ${thing} weighed ${weight} pounds and was ${p} percent water by weight. On a hot day the pile dried out until it was only ${after} percent water. How many pounds did the pile weigh at this point?`,
        number(`${tidy(now, 1)}`, { units: ['pounds', 'lb', 'lbs'] }),
        'Find what isn’t water', raw`Only the water leaves the pile. At first, $100 - ${p} = ${100 - p}$ percent isn't water: $$${(100 - p) / 100} \cdot ${weight} = ${solid}$$ These ${solid} pounds stay in the pile.`,
        'Use the new percent', raw`Now the part that isn't water is $100 - ${after} = ${100 - after}$ percent of the weight $w$: $$${(100 - after) / 100}w = ${solid}$$ $$w = ${tidy(now, 1)}$$`,
        'Check', raw`The water is $${tidy(now, 1)} - ${solid} = ${tidy(now - solid, 2)}$ pounds, and $${tidy(now - solid, 2)} \div ${tidy(now, 1)} = ${after / 100}$.`);
    },
    '5g'({ a, b, c, n, m, goal }) {
      const short = (goal - a) * n + (goal - c) * m;
      if (b - goal < 5 || short <= 0) return null;
      const exact$ = short / (b - goal);
      const x = Math.ceil(exact$ - 1e-9);
      if (x < 5 || x > 90) return null;
      const even = isWhole(exact$);
      const now = a * n + c * m;
      return problem({ a, b, c, n, m, goal },
        raw`The chart shows a bowler's average per game and the number of games bowled each month of a December through February season. Find the smallest number of games the bowler must have bowled in January so that the average for the whole season is at least ${goal}. $$\begin{array}{l|ccc} & \text{Dec} & \text{Jan} & \text{Feb} \\ \hline \text{average} & ${a} & ${b} & ${c} \\ \text{games} & ${n} & ? & ${m} \end{array}$$`,
        number(`${x}`, { units: ['games'] }),
        'Find the points for two months', raw`The average times the games gives the points: $$${a} \cdot ${n} + ${c} \cdot ${m} = ${now}$$ That is in $${n} + ${m} = ${n + m}$ games.`,
        'Write an inequality', raw`Let $x$ be the games in January: $$\frac{${now} + ${b}x}{${n + m} + x} \ge ${goal}$$`,
        'Solve', raw`$$${now} + ${b}x \ge ${goal * (n + m)} + ${goal}x$$ $$${b - goal}x \ge ${short}$$ $$x \ge ${even ? x : tidy(exact$, 2)}$$ The smallest whole number is ${x}.`,
        'Check', raw`$$(${now} + ${b * x}) \div ${n + m + x} ${isWhole(((now + b * x) / (n + m + x)) * 100) ? '=' : raw`\approx`} ${tidy((now + b * x) / (n + m + x), 2)}$$`);
    },
    '5h'({ a, b, i, j, k, l }) {
      if (gcd(a, b) > 1 || b <= j || a <= k) return null;
      const [u, v] = [q(a + i, b - j), q(a - k, b + l)];
      // u.d(a + i) = u.n(b - j), and v.d(a - k) = v.n(b + l)
      const one = [u.d, -u.n, -u.n * j - u.d * i];
      const two = [v.d, -v.n, v.n * l + v.d * k];
      if (u.d * v.n === u.n * v.d || u.d === 1 && u.n === 1) return null;
      const letters = (text) => text.replace(/\$+[^$]+\$+/g, (x) => x.replaceAll('x', 'a').replaceAll('y', 'b'));
      const both = together(one, two);
      return problem({ u, v, i, j, k, l },
        raw`The fraction $\frac ab$, with $a$ and $b$ relatively prime, has the following properties. When ${i} is added to the numerator and ${j} is subtracted from the denominator, the result is $${T(u)}$. Also, when ${k} is subtracted from the numerator and ${l} is added to the denominator, the result is $${T(v)}$. Find $a + b$.`,
        number(`${a + b}`),
        'Write two equations', raw`$$\frac{a + ${i}}{b - ${j}} = ${T(u)}$$ $$\frac{a - ${k}}{b + ${l}} = ${T(v)}$$`,
        'Cross multiply', raw`$$${times(u.d, '(a + ')}${i}) = ${times(u.n, '(b - ')}${j})$$ $$${letters(`$${lineT(one)}$`).slice(1, -1)}$$ and $$${times(v.d, '(a - ')}${k}) = ${times(v.n, '(b + ')}${l})$$ $$${letters(`$${lineT(two)}$`).slice(1, -1)}$$`,
        'Solve', letters(both.work),
        'Add', raw`$$a + b = ${a} + ${b} = ${a + b}$$`,
        'Check', raw`$$\frac{${a} + ${i}}{${b} - ${j}} = ${lowestT(a + i, b - j)}$$ $$\frac{${a} - ${k}}{${b} + ${l}} = ${lowestT(a - k, b + l)}$$`);
    },
  },
};
