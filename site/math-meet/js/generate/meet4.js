// The problem makers for Meet 4's topics. See index.js for what a maker is; its recipe is in ../recipes/.
import {
  number, degrees, expression, interval, pair, equation, equations, points, values, all, raw,
} from '../meets/helpers.js';
import {
  range, sum, gcd, lcm, isPrime, byNumber, q, add, mul, sub, div, pow, size, same, S, T, mixed, par, plus,
  times, terms, poly, factor, root, usd, commas, listed, NAMES, safeToRound, made, frac, tidy, up, mono,
  dots,
} from './kit.js';
import {
  sketch, line, dot, measure, round, polar,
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
/** Checks a formula with easy numbers: `solve` gives the letter, and `sides` both sides of each equation. */
const tryOut = (r, letters, name, solve, sides) => {
  for (let i = 0; i < 20000; i += 1) {
    const v = Object.fromEntries([...letters].map((l) => [l, r.int(1, i < 4000 ? 9 : 24)]));
    const x = solve(v);
    if (!x || !isWhole(x) || Math.abs(x) > 99) continue;
    const both = sides({ ...v, [name]: Math.round(x) });
    if (both.some((side) => !Number.isFinite(side) || !near$(side))) continue;
    if (range(0, both.length / 2 - 1).some((k) => !isWhole((both[2 * k] - both[2 * k + 1]) * 1e-3 * 1e3) || Math.abs(both[2 * k] - both[2 * k + 1]) > 1e-9)) throw new Error(`${name} is wrong for ${JSON.stringify(v)}`);
    const say = both.length > 2 ? `both sides of the two equations are $${T(near$(both[0]))}$ and $${T(near$(both[2]))}$` : `both sides are $${T(near$(both[0]))}$`;
    return `Pick ${letters.length > 1 ? 'easy numbers for the other letters' : 'an easy number for the other letter'}: ${listed(Object.entries(v).map(([l, n]) => `$${l} = ${n}$`))}. The answer gives $${name} = ${Math.round(x)}$. Put them all in, and ${say}.`;
  }
  return null;
};
const people = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const lowest = (n, d) => raw`\tfrac{${n}}{${d}}${gcd(n, d) > 1 ? ` = ${T(q(n, d))}` : ''}`;
/** A number in parentheses, to show that it is multiplied. */
const pr = (x) => `(${T(x)})`;
/** A sum with a term that is added in front, when there is one. */
const plusFirst = (...parts) => terms(...parts.filter(([c]) => size(c) > 0), ...parts.filter(([c]) => size(c) < 0));
const lg = (b, x) => (b === 10 ? raw`\log ${x}` : raw`\log_${b > 9 || String(b).length > 1 ? `{${b}}` : b} ${x}`);
/** 2^3, or 2 when the power is 1. */
const pw = (b, k) => (k === 1 ? `${b}` : `${b}^${k > 9 || k < 0 ? `{${k}}` : k}`);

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
/** A step's title, with a real minus sign. */
const named = (title) => title.replaceAll('-', '−');
/** The same as made, without a line that says the same thing twice in a row. */
const problem = (given, text, answer, ...solution) =>
  made(given, text, answer, ...solution.map((t) => t.replace(/(\$\$[^$]+\$\$) \1/g, '$1')));

// Trigonometry with a calculator. Every angle is in degrees.
const rad = (d) => (d * Math.PI) / 180;
const sin = (d) => Math.sin(rad(d));
const cos = (d) => Math.cos(rad(d));
const tan = (d) => Math.tan(rad(d));
const deg = (r) => (r * 180) / Math.PI;
/** About this much, to 4 places. */
const about = (x) => tidy(x, 4).toFixed(4);
/** 17°40′ in words, and 17.6667° for the calculator. */
const minutesT = (d, m) => `${d}°${String(m).padStart(2, '0')}′`;
const asDecimal = (d, m) => tidy(d + m / 60, 4);
/** An answer that is rounded: to the nearest whole number, tenth and so on. */
const rounded = (x, places, units) => number(x.toFixed(places), units ? { units } : {});
const FEET = ['feet', 'ft', 'foot'];
/** √n/d or c√n/d as an answer, and a plain number when there is no root left. */
const exact = (n, c = 1) => {
  const v = root(n, c);
  return { tex: v.tex, answer: v.inside === 1 ? number(v.text) : expression(v.text, { form: 'simplest' }) };
};

/** A belt around two pulleys: the radii to where it leaves each of them, and the line between the centers. */
const pulleys = (R, r, d) => {
  const up$ = deg(Math.acos((R - r) / d));
  const scale = 250 / (R + r + d);
  return sketch({
    scale,
    alt: `Two pulleys with a belt around them. The big one has a radius of ${R}, the small one has a radius of ${r}, and their centers are ${d} apart.`,
    points: { A: [0, 0], B: [d, 0], P: polar(R, up$), Q: [d + polar(r, up$)[0], polar(r, up$)[1]], U: [-R, R], V: [d + r, -R] },
    draw: (at) => [
      round(at, scale, [0, 0], R), round(at, scale, [d, 0], r),
      ...[1, -1].map((s) => line(at([polar(R, up$)[0], s * polar(R, up$)[1]]), at([d + polar(r, up$)[0], s * polar(r, up$)[1]]))),
      line(at('A'), at('B'), 'mm-thin'), line(at('A'), at([-R, 0]), 'mm-thin'), line(at('B'), at([d + r, 0]), 'mm-thin'),
      dot(at('A')), dot(at('B')),
      measure(`${d}`, at([d / 2, 0]), 0, -8), measure(`${R}`, at([-R / 2, 0]), 0, -8), measure(`${r}`, at([d + r / 2, 0]), 0, -8),
    ],
  });
};

export default {
  literal: {
    '3a'({ kind, k, m }, r) {
      if (k === m) return null;
      const make = {
        trapezoid: () => {
          const [x, tex] = [`${k}A/h - ${m}c`, raw`b = \frac{${k}A}{h} - ${m}c`];
          return ['b', raw`A = \frac{h}{${k}}(b + ${m}c)`, x, 'Ahc', (v) => (k * v.A) / v.h - m * v.c, (v) => [v.A, (v.h / k) * (v.b + m * v.c)],
            'Undo the fraction', raw`Multiply both sides by ${k}, and divide both sides by $h$: $$\frac{${k}A}{h} = b + ${m}c$$`,
            'Move the other term', raw`Subtract $${m}c$ from both sides: $$${tex}$$`];
        },
        interest: () => {
          const a = over(`A - ${k}P`, `${m}Pr`);
          return ['t', raw`A = P(${k} + ${m}rt)`, a.text, 'APr', (v) => (v.A - k * v.P) / (m * v.P * v.r), (v) => [v.A, v.P * (k + m * v.r * v.t)],
            'Multiply out the parentheses', raw`$$A = ${k}P + ${m}Prt$$`,
            'Get the term with t alone', raw`Subtract $${k}P$ from both sides: $$A - ${k}P = ${m}Prt$$`,
            'Divide', raw`Divide both sides by everything that is with $t$: $$t = ${a.tex}$$`];
        },
        sequence: () => {
          const a = over(`L - ${m}a + ${k}d`, 'd');
          return ['n', raw`L = ${m}a + (n - ${k})d`, a.text, 'Lad', (v) => (v.L - m * v.a + k * v.d) / v.d, (v) => [v.L, m * v.a + (v.n - k) * v.d],
            'Move the first term', raw`Subtract $${m}a$ from both sides: $$L - ${m}a = (n - ${k})d$$`,
            'Divide', raw`$$\frac{L - ${m}a}{d} = n - ${k}$$`,
            'Add and make one fraction', raw`Add ${k} to both sides, and write it as $\frac{${k}d}{d}$: $$n = ${a.tex}$$`];
        },
        box: () => {
          const a = over(`S - ${k}LW`, `${m}L + ${m}W`);
          return ['H', raw`S = ${k}LW + ${m}LH + ${m}WH`, a.text, 'SLW', (v) => (v.S - k * v.L * v.W) / (m * v.L + m * v.W), (v) => [v.S, k * v.L * v.W + m * v.L * v.H + m * v.W * v.H],
            'Move the term without H', raw`Subtract $${k}LW$ from both sides: $$S - ${k}LW = ${m}LH + ${m}WH$$`,
            'Take H out', raw`Both terms on the right have $H$: $$S - ${k}LW = H(${m}L + ${m}W)$$`,
            'Divide', raw`$$H = ${a.tex}$$`];
        },
      }[kind]();
      const [letter, tex, value, letters, find, sides, ...solution] = make;
      const check = tryOut(r, letters, letter, find, sides);
      return problem({ kind, k, m }, raw`Solve the following for $${letter}$: $$${tex}$$`, expression(value), ...solution, 'Check with numbers', check);
    },
    '3b'({ k, letters, s1, s2 }, r) {
      const [a, t, b, c, d] = letters;
      const answer = over(plusFirst([s2, d], [-s1, b]), terms([k, a], [-1, c]));
      const check = tryOut(r, [a, b, c, d], t, (v) => (s2 * v[d] - s1 * v[b]) / (k * v[a] - v[c]), (v) => [k * v[a] * v[t] + s1 * v[b], v[c] * v[t] + s2 * v[d]]);
      return problem({ k, letters, s1, s2 },
        raw`Assuming that $${times(k, a)} \ne ${c}$, solve the following for $${t}$: $$${terms([k, a + t], [s1, b])} = ${terms([1, c + t], [s2, d])}$$`,
        expression(answer.text),
        `Put the terms with ${t} on one side`, raw`${s1 > 0 ? 'Subtract' : 'Add'} $${b}$ and subtract $${c + t}$ on both sides: $$${terms([k, a + t], [-1, c + t])} = ${plusFirst([s2, d], [-s1, b])}$$`,
        `Take ${t} out`, raw`Both terms on the left have $${t}$, so it is a factor: $$${t}(${terms([k, a], [-1, c])}) = ${plusFirst([s2, d], [-s1, b])}$$`,
        'Divide', raw`$${times(k, a)} - ${c}$ isn't 0, so you can divide by it: $$${t} = ${answer.tex}$$`,
        'Check with numbers', check);
    },
    '3c'({ k, n, s, letters }, r) {
      const [R, B, S1, T1] = letters;
      const bottom = terms([n, T1], [-s, S1]);
      const answer = over(times(k, abc(R, T1)), bottom);
      const check = tryOut(r, [R, S1, T1], B, (v) => (k * v[R] * v[T1]) / (n * v[T1] - s * v[S1]), (v) => [(k * v[R]) / v[B] + (s * v[S1]) / v[T1], n]);
      const sign = s > 0 ? '+' : '-';
      return problem({ k, n, s, letters },
        raw`Solve the following for $${B}$: $$\frac{${times(k, R)}}{${B}} ${sign} \frac{${S1}}{${T1}} = ${n}$$`,
        expression(answer.text),
        'Clear the fractions', raw`Multiply every term by both bottoms, $${abc(B, T1)}$: $$${terms([k, abc(R, T1)], [s, abc(B, S1)])} = ${times(n, abc(B, T1))}$$`,
        `Put the terms with ${B} on one side`, raw`$$${times(k, abc(R, T1))} = ${terms([n, abc(B, T1)], [-s, abc(B, S1)])}$$ Take $${B}$ out: $$${times(k, abc(R, T1))} = ${B}(${bottom})$$`,
        'Divide', raw`$$${B} = ${answer.tex}$$`,
        'Check with numbers', check);
    },
    '3d'({ m, n, p }, r) {
      if (m === n) return null;
      const L = lcm(m, n);
      const [onA, onB] = [L / m - p * L, L / n - L / m];
      const c = q(onB, onA);
      const check = tryOut(r, 'b', 'a', (v) => size(c) * v.b, (v) => [(v.a + v.b) / m, p * v.a + v.b / n]) ?? '';
      if (!check) return null;
      return problem({ m, n, p },
        raw`Solve for $a$ in terms of $b$: $$\tfrac{1}{${m}}(a + b) = ${times(p, 'a')} + \tfrac{b}{${n}}$$`,
        expression(mono(c, 'b')),
        'Clear the fractions', raw`The least common bottom is ${L}. Multiply every term by it: $$${terms([L / m, 'a'], [L / m, 'b'])} = ${terms([p * L, 'a'], [L / n, 'b'])}$$`,
        'Put the a terms on one side', raw`$$${terms([L / m, 'a'], [-p * L, 'a'])} = ${terms([L / n, 'b'], [-L / m, 'b'])}$$ $$${times(onA, 'a')} = ${times(onB, 'b')}$$`,
        'Divide', raw`$$a = ${times(c, 'b')}$$`,
        'Check with numbers', check);
    },
    '3e'({ k, j, letters }, r) {
      if (gcd(k, j) > 1) return null;
      const [m, x, t] = letters;
      const [km, jx] = [times(k, m), times(j, x)];
      const value = terms([j, x], [-k, m]);
      const check = tryOut(r, [m, x], t, (v) => j * v[x] - k * v[m], (v) => [(k * v[m]) ** 2 + k * v[m] * v[t], (j * v[x]) ** 2 - j * v[x] * v[t]]);
      return problem({ k, j, letters },
        raw`If $${terms([k * k, `${m}^2`], [k, m + t])} = ${terms([j * j, `${x}^2`], [-j, x + t])}$, express $${t}$ in terms of $${m}$ and $${x}$ in simplest form. Assume that $${km} + ${jx} \ne 0$.`,
        expression(value),
        `Put the terms with ${t} on one side`, raw`$$${terms([k, m + t], [j, x + t])} = ${terms([j * j, `${x}^2`], [-k * k, `${m}^2`])}$$`,
        'Factor both sides', raw`Take $${t}$ out on the left. The right side is a difference of squares: $$${t}(${km} + ${jx}) = (${jx} - ${km})(${jx} + ${km})$$`,
        'Cancel the sum', raw`$${km} + ${jx}$ is a factor of both sides, and it isn't 0: $$${t} = ${value}$$`,
        'Check with numbers', check);
    },
    '3f'({ s, t, u, v }) {
      if (gcd(u, v) > 1 || u === v || s === t) return null;
      const a = q(u * t - v * s, v - u);
      if (same(a, -t) || !size(a)) return null;
      return problem({ s, t, u, v },
        raw`Find the value of the number $a$ in simplest form, if $$\frac{${terms([1, 'ap'], [s, 'p'])}}{${terms([t, 'm'], [1, 'am'])}} = \frac{${times(u, 'p')}}{${v}m}$$ Assume that $p$ and $m$ are not 0.`,
        number(S(a)),
        'Factor the top and the bottom', raw`$$\frac{p(a${plus(s)})}{m(a${plus(t)})} = \frac{${times(u, 'p')}}{${v}m}$$`,
        'Cancel p and m', raw`$p$ is on both tops and $m$ is on both bottoms: $$\frac{a${plus(s)}}{a${plus(t)}} = \frac{${u}}{${v}}$$`,
        'Cross multiply', raw`$$${v}(a${plus(s)}) = ${u === 1 ? '' : u}(a${plus(t)})$$ $$${terms([v, 'a'], [v * s, ''])} = ${terms([u, 'a'], [u * t, ''])}$$ $$${times(v - u, 'a')} = ${u * t - v * s}$$`,
        'Divide', raw`$$a = ${T(a)}$$`,
        'Check', raw`The top is $${T(a)}${plus(s)} = ${T(add(a, s))}$ and the bottom is $${T(a)}${plus(t)} = ${T(add(a, t))}$. $$${T(add(a, s))} \div ${par(add(a, t))} = ${T(q(u, v))}$$`);
    },
    '3g'({ k, j, a }) {
      if (k === j) return null;
      const n = (k - j) * a;
      return problem({ k, j, n },
        raw`$a + b = d$ and $${terms([k, 'd'], [-j, 'a'])} = ${terms([k, 'b'], [n, ''])}$. Find the value of $a$.`,
        number(`${a}`),
        'Put the first equation into the second', raw`$d$ is the same as $a + b$: $$${k}(a + b) - ${times(j, 'a')} = ${terms([k, 'b'], [n, ''])}$$`,
        'Multiply out', raw`$$${terms([k, 'a'], [k, 'b'], [-j, 'a'])} = ${terms([k, 'b'], [n, ''])}$$`,
        'Cancel the b terms', raw`$${times(k, 'b')}$ is on both sides, so it goes away: ${k - j === 1 ? '' : `$$${times(k - j, 'a')} = ${n}$$ `}$$a = ${a}$$`,
        'Check', raw`Try $b = 0$. Then $d = ${a}$. The left side is $${k}${pr(a)} - ${j}${pr(a)} = ${n}$, and the right side is ${n} too.`);
    },
    '3h'({ N }) {
      const small = range(1, Math.floor(Math.sqrt(N))).filter((d) => N % d === 0);
      const pairs = small.map((d) => [d, N / d]);
      const all = [...new Set(pairs.flat())].sort(byNumber);
      const groups = all.length > 8 ? range(0, Math.ceil(all.length / 5) - 1).map((i) => all.slice(5 * i, 5 * i + 5)).filter((g) => g.length) : [all];
      const powers = range(2, N).filter((p) => isPrime(p) && N % p === 0).map((p) => { let e = 0; for (let x = N; x % p === 0; x /= p) e += 1; return [p, e]; });
      return problem({ N },
        raw`Find the sum of the natural number divisors of ${N}.`,
        number(`${sum(all)}`),
        'Find the divisors in pairs', raw`Two numbers that multiply to ${N} go together: ${pairs.map(([x, y]) => (x === y ? `${x} (with itself)` : `${x} and ${y}`)).join(', ')}.`,
        'Add them', groups.length > 1
          ? raw`Add a few at a time: ${groups.map((g) => `$$${g.join(' + ')} = ${sum(g)}$$`).join(' ')} $$${groups.map(sum).join(' + ')} = ${sum(all)}$$`
          : `$$${all.join(' + ')} = ${sum(all)}$$`,
        'Check with prime factors', raw`$$${N} = ${powers.map(([p, e]) => up(p, e)).join(raw` \cdot `)}$$ Add the powers of each prime, starting with 1, and multiply: $$${powers.map(([p, e]) => `(${range(0, e).map((i) => p ** i).join(' + ')})`).join('')} = ${sum(all)}$$`);
    },
    '4a'({ k, n, letters }, r) {
      if (gcd(k, n) > 1) return null;
      const [p, x, t, c, m] = letters;
      const answer = over(terms([n, abc(p, t)], [1, abc(m, t)]), terms([1, abc(c, t)], [-n * k, '']));
      const check = tryOut(r, [p, t, c, m], x, (v) => (n * v[p] * v[t] + v[m] * v[t]) / (v[c] * v[t] - n * k), (v) => [v[p] + (k * v[x]) / v[t], (v[c] * v[x] - v[m]) / n]);
      return problem({ k, n, letters },
        raw`Solve for $${x}$ in terms of the other variables: $$${p} + \frac{${times(k, x)}}{${t}} = \frac{${abc(c, x)} - ${m}}{${n}}$$`,
        expression(answer.text),
        'Clear the fractions', raw`Multiply every term by both bottoms, $${n}${t}$: $$${terms([n, abc(p, t)], [n * k, x])} = ${terms([1, abc(c, x, t)], [-1, abc(m, t)])}$$`,
        `Put the terms with ${x} on one side`, raw`$$${terms([n, abc(p, t)], [1, abc(m, t)])} = ${terms([1, abc(c, x, t)], [-n * k, x])}$$`,
        `Take ${x} out`, raw`$$${terms([n, abc(p, t)], [1, abc(m, t)])} = ${x}(${terms([1, abc(c, t)], [-n * k, ''])})$$`,
        'Divide', raw`$$${x} = ${answer.tex}$$`,
        'Check with numbers', check);
    },
    '4b'({ p, q: s, letters }, r) {
      const [x, a, y] = letters;
      const check = r.pick([[2, 1], [1, 2], [3, 1]]);
      const X = -p * check[0];
      return problem({ p, s, letters },
        raw`Solve the following equation for $${x}$. Give both answers. $$${terms([1, `${x}^2`], [p, abc(a, x)], [s, abc(x, y)], [p * s, abc(a, y)])} = 0$$`,
        values(mono(-p, a), mono(-s, y)),
        'Group the terms two at a time', raw`Take $${x}$ out of the first two, and $${times(s, y)}$ out of the last two: $$${x}(${terms([1, x], [p, a])})${s < 0 ? ' - ' : ' + '}${times(Math.abs(s), y)}(${terms([1, x], [p, a])}) = 0$$`,
        'Factor', raw`Both parts have the same parentheses: $$(${terms([1, x], [p, a])})(${terms([1, x], [s, y])}) = 0$$`,
        'Set each factor equal to 0', raw`$$${x} = ${times(-p, a)} \text{ or } ${x} = ${times(-s, y)}$$`,
        'Check with numbers', raw`Try $${a} = ${check[0]}$ and $${y} = ${check[1]}$. The first answer is $${x} = ${X}$: $$${pr(X)}^2${plus(p * check[0])}${pr(X)}${plus(s * check[1])}${pr(X)}${plus(p * s * check[0] * check[1])}$$ $$= ${X * X}${plus(p * check[0] * X)}${plus(s * check[1] * X)}${plus(p * s * check[0] * check[1])} = 0$$`);
    },
    '4c'({ k, j, letters }, r) {
      if (gcd(k, j) > 1) return null;
      const [c, b, m] = letters;
      const value = terms([k, c], [-j, b]);
      const total = terms([k, c], [j, b]);
      const check = tryOut(r, [c, b], m, (v) => k * v[c] - j * v[b], (v) => [(k * v[c]) ** 2 * v[m] - (j * v[b]) ** 2 * v[m], v[m] ** 2 * (k * v[c] + j * v[b])]);
      return problem({ k, j, letters },
        raw`Solve $${terms([k * k, `${c}^2${m}`], [-j * j, `${b}^2${m}`])} = ${terms([k, `${m}^2${c}`], [j, `${m}^2${b}`])}$ for $${m}$, where $${m} \ne 0$ and $${total} \ne 0$. Express it in simplest form.`,
        expression(value),
        `Divide by ${m}`, raw`Every term has $${m}$, and it isn't 0: $$${terms([k * k, `${c}^2`], [-j * j, `${b}^2`])} = ${terms([k, m + c], [j, m + b])}$$`,
        'Factor both sides', raw`The left side is a difference of squares. Take $${m}$ out on the right: $$(${value})(${total}) = ${m}(${total})$$`,
        'Cancel the sum', raw`$$${m} = ${value}$$`,
        'Check with numbers', check);
    },
    '4d'({ k, n, letters }, r) {
      const [a, b, m, p, t] = letters;
      const answer = over(terms([1, `${b}^2`], [-k, abc(p, t)], [k * n, `${p}^2`]), b);
      const check = tryOut(r, [b, p, m], a, (v) => v[b] - k * v[m] * v[p], (v) => { const t1 = v[m] * v[b] + n * v[p]; return [v[a], (v[b] ** 2 - k * v[p] * t1 + k * n * v[p] ** 2) / v[b]]; });
      const both = check.replace('The answer gives', `Then $${t}$ comes from the second equation, and the first one gives`).replace(/Put them all in, and both sides are (\$[^$]*\$)\./, 'Put $b$, $p$ and $t$ into the answer, and it is $1 too.'.replace('$b$', `$$${b}$$`).replace('$p$', `$$${p}$$`).replace('$t$', `$$${t}$$`));
      return problem({ k, n, letters },
        raw`If $${a} = ${b} - ${k}${abc(m, p)}$ and $${t} = ${terms([1, abc(m, b)], [n, p])}$, solve for $${a}$ in terms of $${b}$, $${p}$ and $${t}$. Express it as a single fraction in simplest form.`,
        expression(answer.text),
        `Solve the second equation for ${m}`, raw`$${m}$ is the letter to get rid of: $$${abc(m, b)} = ${terms([1, t], [-n, p])}$$ $$${m} = \frac{${terms([1, t], [-n, p])}}{${b}}$$`,
        'Put it into the first equation', raw`$$${a} = ${b} - ${k}${p} \cdot \frac{${terms([1, t], [-n, p])}}{${b}}$$`,
        'Make one fraction', raw`Write $${b}$ as $\frac{${b}^2}{${b}}$. The minus sign goes with both terms: $$${a} = ${answer.tex}$$`,
        'Check with numbers', both);
    },
    '4e'({ r: R, h }) {
      const N = 2 * R * (R + h);
      return problem({ N, h },
        raw`The total surface area of a right circular cylinder is given by the formula $A = 2\pi rh + 2\pi r^2$. Find $r$, if $h = ${h}$ and $A = ${N}\pi$.`,
        number(`${R}`),
        'Put in the numbers', raw`$$${N}\pi = ${2 * h}\pi r + 2\pi r^2$$`,
        'Divide by 2π', raw`Every term has $2\pi$ in it: $$${N / 2} = ${times(h, 'r')} + r^2$$ $$r^2 + ${times(h, 'r')} - ${N / 2} = 0$$`,
        'Factor', raw`$$(r - ${R})(r + ${R + h}) = 0$$ A radius can't be negative, so $r = ${R}$.`,
        'Check', raw`$$2(${R})(${h}) + 2(${R})^2 = ${2 * R * h} + ${2 * R * R} = ${N}$$`);
    },
    '4f'({ n, k, s }, r) {
      if (gcd(n, k) > 1) return null;
      const top = times(n * k, 'BCF');
      const answer = over(top, s > 0 ? `BE - ${n}AF` : `${n}AF - BE`);
      const check = tryOut(r, 'ABCEF', 'D', (v) => (s * n * k * v.B * v.C * v.F) / (v.B * v.E - n * v.A * v.F), (v) => [1 / n, (v.A / v.B + (s * k * v.C) / v.D) / (v.E / v.F)]);
      const sign = s > 0 ? '+' : '-';
      const right = s > 0 ? raw`\frac{E}{${n}F} - \frac AB` : raw`\frac AB - \frac{E}{${n}F}`;
      return problem({ n, k, s },
        raw`Solve for $D$ in the following equation. Express the answer in simplest form. $$\frac{1}{${n}} = \frac{\frac AB ${sign} \frac{${times(k, 'C')}}{D}}{\frac EF}$$`,
        expression(answer.text),
        'Undo the big fraction', raw`Multiply both sides by $\frac EF$: $$\frac{E}{${n}F} = \frac AB ${sign} \frac{${times(k, 'C')}}{D}$$`,
        'Get the fraction with D alone', raw`$$\frac{${times(k, 'C')}}{D} = ${right}$$`,
        'Make one fraction', raw`The common bottom is $${n}BF$: $$\frac{${times(k, 'C')}}{D} = \frac{${s > 0 ? `BE - ${n}AF` : `${n}AF - BE`}}{${n}BF}$$`,
        'Turn both sides over', raw`Each side is one fraction now, so you can. Then multiply by $${times(k, 'C')}$: $$D = ${answer.tex}$$`,
        'Check with numbers', check);
    },
    '4g'({ m, a, r: left }) {
      if (left >= m || a % m === 0) return null;
      const k = range(1, m).find((x) => (a * x) % m === left);
      if (k <= 3) return null;
      const list = range(1, k).map((x) => (a * x) % m);
      return problem({ m, a, left },
        raw`Find the smallest positive integer $k$ such that $${a}k$ divided by ${m} has a remainder of ${left}.`,
        number(`${k}`),
        'See how the remainder changes', raw`Each time $k$ goes up by 1, the remainder goes up by ${a}${a > m ? `, which is the same as ${a - m}` : ''}. When it gets to ${m} or more, take ${m} away.`,
        'List the remainders', raw`For $k$ = 1, 2, 3 and so on: ${list.join(', ')}. The first ${left} is at $k = ${k}$.`,
        'Check', raw`$$${a}(${k}) = ${a * k}$$ $$${a * k} = ${m}(${Math.floor((a * k) / m)}) + ${left}$$`);
    },
    '4h'({ n, kept, cost, more }, r) {
      const price = tidy(cost + more, 2);
      const profit = tidy((n - kept) * price - n * cost, 2);
      if (profit <= 0 || kept >= n / 2) return null;
      const d = (x) => x.toFixed(2);
      const spent = tidy(n * cost, 2);
      const thing = r.pick(['pens', 'notebooks', 'mugs', 'key rings', 'candles']);
      return problem({ n, cost, more, profit },
        raw`A merchant bought ${n} ${thing} at ${usd(cost)} each. The merchant kept some of them, and sold the rest, charging ${more < 1 ? `${Math.round(more * 100)} cents` : usd(more)} more for each one than it cost. The merchant still made a profit of ${usd(profit)}. How many ${thing} did the merchant keep?`,
        number(`${kept}`, { units: [thing] }),
        'Find what was spent', raw`$$${n}(${d(cost)}) = ${d(spent)}$$`,
        'Find what was taken in', raw`The profit is what came in, less what was spent: $$${d(spent)} + ${d(profit)} = ${d(tidy(spent + profit, 2))}$$`,
        'Find how many were sold', raw`Each one sold for $${d(cost)} + ${d(more)} = ${d(price)}$: $$${d(tidy(spent + profit, 2))} \div ${d(price)} = ${n - kept}$$`,
        'Subtract', raw`$$${n} - ${n - kept} = ${kept}$$`);
    },
    '5a'({ fast, drop, e, l }, r) {
      const slow = fast - drop;
      const d = q((e + l) * fast * slow, 60 * drop);
      if (d.d > 12 || size(d) > 90 || slow < 25) return null;
      const min = (n) => people(n, 'minute', 'minutes');
      return problem({ fast, drop, e, l },
        raw`${r.pick(NAMES)} drives to work at ${fast} mph and arrives ${min(e)} early. At a speed that is ${drop} mph slower, the same drive ends ${min(l)} late. How many miles is the drive to work? Give the answer as a whole number or a fraction.`,
        number(S(d), { units: ['miles', 'mi'] }),
        'Compare the two times', raw`From ${min(e)} early to ${min(l)} late is ${e + l} minutes. In hours, that is $${lowest(e + l, 60)}$.`,
        'Write an equation', raw`Time is distance divided by speed. The slower speed is ${slow} mph: $$\frac{d}{${slow}} - \frac{d}{${fast}} = ${T(q(e + l, 60))}$$`,
        'Solve', raw`Put the left side over one bottom: $$\frac{${times(fast, 'd')} - ${times(slow, 'd')}}{${fast * slow}} = ${T(q(e + l, 60))}$$ $$${times(drop, 'd')} = ${T(q((e + l) * fast * slow, 60))}$$ $$d = ${T(d)}$$`,
        'Check', raw`In minutes, the two drives take $$60 \cdot ${T(d)} \div ${fast} = ${T(div(mul(60, d), fast))}$$ $$60 \cdot ${T(d)} \div ${slow} = ${T(div(mul(60, d), slow))}$$ They are ${e + l} minutes apart.`);
    },
    '5b'({ m, k, letters }, r) {
      const [a, b, c, d] = letters;
      const answer = over(times(k + 1, d), `${a} - ${c}`);
      const check = tryOut(r, [a, b, c, d], 'x', (v) => m + ((k + 1) * v[d]) / (v[a] - v[c]), (v) => [(v[a] - v[b]) * v.x + m * v[c] - v[d], m * v[a] + k * v[d] - (v[b] - v[c]) * v.x]);
      return problem({ m, k, letters },
        raw`Solve for $x - ${m}$, in simplest terms of some or all of the variables $${a}$, $${b}$, $${c}$ and $${d}$, if $$(${a} - ${b})x + ${terms([m, c], [-1, d])}$$ $$= ${terms([m, a], [k, d])} - (${b} - ${c})x$$ Assume that no denominators equal 0.`,
        expression(answer.text),
        'Put the x terms on one side', raw`$$(${a} - ${b})x + (${b} - ${c})x = ${terms([m, a], [-m, c], [k, d], [1, d])}$$`,
        'Combine them', raw`$-${b}$ and $${b}$ cancel: $$(${a} - ${c})x = ${m === 1 ? `${a} - ${c}` : `${m}(${a} - ${c})`} + ${times(k + 1, d)}$$`,
        'Divide', raw`Divide every term by $${a} - ${c}$: $$x = ${m} + ${answer.tex}$$`,
        `Subtract ${m}`, raw`The question asks for $x - ${m}$: $$x - ${m} = ${answer.tex}$$`,
        'Check with numbers', check);
    },
    '5c'({ p, s, j }) {
      if (gcd(p, s) > 1 || gcd(p, j) > 1) return null;
      const one = (sign) => over(terms([sign * j, 'b'], [-s, '']), `${p}`);
      return problem({ p, s, j },
        raw`Solve for $a$ in terms of $b$. Give both answers. $$${terms([p * p, 'a^2'], [-j * j, 'b^2'], [2 * p * s, 'a'], [s * s, ''])} = 0$$`,
        values(one(1).text, one(-1).text),
        'Find the perfect square', raw`The terms without $b$ go together: $$${terms([p * p, 'a^2'], [2 * p * s, 'a'], [s * s, ''])} = (${p}a${plus(s)})^2$$`,
        'Move the other square', raw`$$(${p}a${plus(s)})^2 = ${times(j * j, 'b^2')}$$`,
        'Take the square root', raw`There are two answers, one with each sign: $$${p}a${plus(s)} = \pm ${times(j, 'b')}$$`,
        'Solve for a', raw`$$a = ${one(1).tex}$$ $$\text{or } a = ${one(-1).tex}$$`,
        'Check with numbers', raw`Try $b = ${p}$. The first answer is $a = ${T(q(j * p - s, p))}$, so $${p}a${plus(s)} = ${j * p}$. Its square is ${(j * p) ** 2}, and $${j * j === 1 ? '' : j * j}b^2$ is ${(j * p) ** 2} too.`);
    },
    '5d'({ k, p, letters }, r) {
      const [f, a, m] = letters;
      const inside = terms([1, `${m}^2`], [4 * p * k, a]);
      const one = (sign) => ({ tex: raw`\frac{${m} ${sign} \sqrt{${inside}}}{${2 * p}}`, text: `(${m} ${sign} √(${inside}))/${2 * p}` });
      const check = tryOut(r, [a, m], f, (v) => (v[m] + Math.sqrt(v[m] ** 2 + 4 * p * k * v[a])) / (2 * p), (v) => [v[m] ** 2 * v[f] + k * v[a] * v[m], p * v[f] ** 2 * v[m]]);
      if (!check) return null;
      return problem({ k, p, letters },
        raw`If $${terms([1, `${m}^2${f}`], [k, abc(a, m)])} = ${times(p, `${f}^2${m}`)}$ and $${m} \ne 0$, find $${f}$ in terms of $${a}$ and $${m}$ in simplest form. Give both answers.`,
        values(one('+').text, one('-').text),
        `Divide by ${m}`, raw`Every term has $${m}$, and it isn't 0: $$${terms([1, abc(f, m)], [k, a])} = ${times(p, `${f}^2`)}$$`,
        'Put everything on one side', raw`$$${terms([p, `${f}^2`], [-1, abc(f, m)], [-k, a])} = 0$$ This is a quadratic in $${f}$. The number in front of $${f}^2$ is ${p}, the one in front of $${f}$ is $-${m}$, and the last term is $${times(-k, a)}$.`,
        'Use the quadratic formula', raw`$$${f} = \frac{${m} \pm \sqrt{(-${m})^2 - 4(${p})(${times(-k, a)})}}{2(${p})}$$ $$${f} = \frac{${m} \pm \sqrt{${inside}}}{${2 * p}}$$`,
        'Check with numbers', `${check.replace('The answer gives', 'With the plus sign, the answer gives')}`);
    },
    '5e'({ k, j }, r) {
      const answer = over(terms([1, 'ap^2t'], [-j, 'ap'], [j * k, 'a^2pt']), `1 - ${times(k, 'at')}`);
      const check = tryOut(r, 'apt', 'n', (v) => { const m = (v.a * v.p) / (1 - k * v.a * v.t); return isWhole(m) ? v.p * m * v.t - j * v.a * v.p : 0; },
        (v) => [v.n, (v.a * v.p ** 2 * v.t - j * v.a * v.p + j * k * v.a ** 2 * v.p * v.t) / (1 - k * v.a * v.t)]);
      if (!check) return null;
      return problem({ k, j },
        raw`If $m = ap + ${times(k, 'amt')}$ and $n = pmt - ${times(j, 'ap')}$, find $n$ in terms of $a$, $p$ and $t$. Express the answer as a single fraction in simplest form.`,
        expression(answer.text),
        'Solve the first equation for m', raw`Put the $m$ terms on one side, and take $m$ out: $$m - ${times(k, 'amt')} = ap$$ $$m(1 - ${times(k, 'at')}) = ap$$ $$m = \frac{ap}{1 - ${times(k, 'at')}}$$`,
        'Put it into the second equation', raw`$$n = pt \cdot \frac{ap}{1 - ${times(k, 'at')}} - ${times(j, 'ap')}$$`,
        'Make one fraction', raw`Multiply $${times(j, 'ap')}$ by the bottom, and subtract both of its terms: $$n = \frac{ap^2t - ${times(j, 'ap')}(1 - ${times(k, 'at')})}{1 - ${times(k, 'at')}}$$ $$n = ${answer.tex}$$`,
        'Check with numbers', check.replace('The answer gives', 'Find $m$ from the first equation. The second one gives').replace(/Put them all in, and both sides are (\$[^$]*\$)\./, (_, x) => `The answer gives ${x} too.`));
    },
    '5f'({ mods, start, low }) {
      const list = mods.split(' ').map(Number);
      const L = list.reduce(lcm);
      const lefts = list.map((m) => start % m);
      const high = low + Math.ceil((2.3 * L) / 100) * 100;
      const fit = range(low + 1, high - 1).filter((n) => list.every((m, i) => n % m === lefts[i]));
      if (fit.length < 2 || fit.length > 3 || lefts.some((x) => !x) || [low, high].some((n) => list.every((m, i) => n % m === lefts[i]))) return null;
      const big = list.at(-1);
      const tries = range(low + 1, fit[0]).filter((n) => n % big === lefts.at(-1));
      const two = tries.filter((n) => n % list[1] === lefts[1]);
      const say = tries.length > 12 ? `${tries.slice(0, 4).join(', ')} and so on` : tries.join(', ');
      return problem({ list, lefts, low, high },
        raw`List all the integers between ${low} and ${high} which, when divided by ${list[0]}, have a remainder of ${lefts[0]}; when divided by ${list[1]}, have a remainder of ${lefts[1]}; and when divided by ${list[2]}, have a remainder of ${lefts[2]}.`,
        all(...fit.map(String)),
        'Start with the biggest number', raw`The numbers over ${low} that leave ${lefts[2]} when divided by ${big} are ${say}. They go up by ${big}.`,
        `Keep the ones that work for ${list[1]}`, raw`Divide each one by ${list[1]}, and keep the ones that leave ${lefts[1]}: ${two.length > 8 ? `${two.slice(0, 4).join(', ')} and so on` : two.join(', ')}.`,
        `Keep the ones that work for ${list[0]}`, raw`The first one that also leaves ${lefts[0]} when divided by ${list[0]} is ${fit[0]}.`,
        'Find the others', raw`All three remainders repeat after the least common multiple of ${listed(list)}, which is ${L}. $$${fit[0]} + ${L} = ${fit[1]}$$${fit[2] ? raw` $$${fit[1]} + ${L} = ${fit[2]}$$` : ''} The next one is too big.`);
    },
    '5g'({ d, f, wait, start }) {
      if (f >= d || wait >= d) return null;
      const [D, F] = [near$(d), near$(f)];
      const gone = div(wait, D);
      const net = sub(div(1, F), div(1, D));
      const time = div(gone, net);
      const minutes = mul(time, 60);
      const on = start + wait;
      const end = on * 60 + size(minutes);
      if (minutes.d > 1 || size(time) > 12 || end >= 24 * 60 || end === 720) return null;
      const clock = (m) => `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'AM' : 'PM'}`;
      const noon = (h) => (h === 12 ? 'noon' : clock(h * 60));
      const hours = (x) => `$${mixed(x)}$ hours`;
      const [h, m] = [Math.floor(size(minutes) / 60), size(minutes) % 60];
      return problem({ d, f, wait, start },
        raw`A tank can be emptied by a drain in ${hours(D)} and filled by its fill pipe in ${hours(F)}. With a full tank at ${clock(start * 60)}, the drain is opened and left open. At ${noon(on)} the fill pipe is turned on with the drain still open. At exactly what time will the tank be filled up again?`,
        { type: 'time', value: clock(end) },
        'Find how much is gone', raw`In one hour the drain takes out $${T(div(1, D))}$ of the tank. In ${people(wait, 'hour', 'hours')} that is $$${wait} \cdot ${T(div(1, D))} = ${T(gone)}$$`,
        'Find how fast it fills', raw`In one hour the pipe puts in $${T(div(1, F))}$ of the tank, and the drain still takes out $${T(div(1, D))}$: $$${T(div(1, F))} - ${T(div(1, D))} = ${T(net)}$$`,
        'Divide', raw`Only the part that is gone has to be filled: $$${T(gone)} \div ${T(net)} = ${T(time)} \text{ hours}$$ ${m ? `That is ${people(h, 'hour', 'hours')} and ${people(m, 'minute', 'minutes')}.` : ''}`,
        'Find the time', raw`${people(h, 'hour', 'hours')}${m ? ` and ${people(m, 'minute', 'minutes')}` : ''} after ${noon(on)} is ${clock(end)}.`);
    },
    '5h'({ n, p, k, c }, r) {
      const [onB, last] = [k + n, c - 2 * n * p];
      if ((!onB && !last) || gcd(gcd(k, c), n) > 1 && n > 1) return null;
      const top = terms([onB, 'b'], [last, '']);
      const answer = over(top, 'a + b');
      const check = tryOut(r, 'ab', 'm', (v) => { const x = (onB * v.b + last) / (v.a + v.b); return Math.abs(x) === n ? 0 : x; }, (v) => [(v.a + p) / (v.m - n) + (v.b - p) / (v.m + n), (n * v.a + k * v.b + c) / (v.m ** 2 - n * n)]);
      if (!check) return null;
      return problem({ n, p, k, c },
        raw`If $$\frac{a${plus(p)}}{m - ${n}} + \frac{b${plus(-p)}}{m + ${n}} = \frac{${terms([n, 'a'], [k, 'b'], [c, ''])}}{m^2 - ${n * n}}$$ where $m \ne ${n}$ or $-${n}$, solve for $m$. Express your answer as a single fraction in simplest form.`,
        expression(answer.text),
        'Find the common bottom', raw`$m^2 - ${n * n} = (m - ${n})(m + ${n})$. Multiply every term by it: $$(a${plus(p)})(m + ${n}) + (b${plus(-p)})(m - ${n})$$ $$= ${terms([n, 'a'], [k, 'b'], [c, ''])}$$`,
        'Multiply out the left side', raw`Watch the signs in the second product: $$${terms([1, 'am'], [n, 'a'], [p, 'm'], [n * p, ''])}$$ $$${terms([1, 'bm'], [-n, 'b'], [-p, 'm'], [n * p, '']).replace(/^/, '+ ')}$$ The $${times(p, 'm')}$ and $${times(-p, 'm')}$ cancel: $$${terms([1, 'am'], [1, 'bm'], [n, 'a'], [-n, 'b'], [2 * n * p, ''])} = ${terms([n, 'a'], [k, 'b'], [c, ''])}$$`,
        'Keep the m terms on the left', raw`$${times(n, 'a')}$ is on both sides, so it cancels: $$am + bm = ${terms([k, 'b'], [n, 'b'], [c, ''], [-2 * n * p, ''])}$$ $$m(a + b) = ${top}$$`,
        'Divide', raw`$$m = ${answer.tex}$$`,
        'Check with numbers', check);
    },
  },
  logs: {
    '3a'({ b, i, j, s }) {
      const parts = b.map((base, n) => ({ base, i: i[n], j: j[n], sign: n ? s[n - 1] : 1, B: base ** i[n], N: base ** j[n] }));
      if (parts.some((x) => x.i === x.j || x.B > 130 || x.N > 130) || new Set(parts.map((x) => `${x.B} ${x.N}`)).size < 3) return null;
      const value = (x) => q(x.j, x.i);
      const total = add(...parts.map((x) => mul(x.sign, value(x))));
      return problem({ parts: parts.map((x) => [x.sign, x.B, x.N]) },
        raw`Find the value of $$${terms(...parts.map((x) => [x.sign, lg(x.B, x.N)]))}$$`,
        number(S(total)),
        'Find each log', raw`Ask what power of the base makes the number. Write both as powers of the same number. ${parts.map((x) => raw`$${lg(x.B, x.N)}$: ${x.i === 1 ? '' : raw`$${x.B} = ${pw(x.base, x.i)}$ and `}$${x.N} = ${pw(x.base, x.j)}$, so $$${lg(x.B, x.N)} = ${T(value(x))}$$`).join(' ')}`,
        'Add and subtract', raw`$$${terms(...parts.map((x) => [mul(x.sign, value(x)), '']))} = ${T(total)}$$`);
    },
    '3b'({ ends, mid }) {
      const [a, d] = ends.split(' ').map(Number);
      if (mid.includes(a) || mid.includes(d)) return null;
      const list = [a, ...mid, d];
      const base = a % 2 ? 3 : 2;
      const k = (n) => Math.round(Math.log(n) / Math.log(base));
      const answer = q(k(d), k(a));
      const ln = (n) => raw`\log ${n}`;
      return problem({ list },
        raw`Find the value of $$${range(0, 2).map((i) => `(${lg(list[i], list[i + 1])})`).join('')}$$`,
        number(S(answer)),
        'Change the base', raw`$\log_b a = \frac{\log a}{\log b}$. Write each log that way: $$${range(0, 2).map((i) => raw`\frac{${ln(list[i + 1])}}{${ln(list[i])}}`).join(raw` \cdot `)}$$`,
        'Cancel', raw`$${ln(mid[0])}$ and $${ln(mid[1])}$ are on a top and a bottom: $$\frac{${ln(d)}}{${ln(a)}} = ${lg(a, d)}$$`,
        'Find the last log', raw`${k(a) > 1 ? raw`$${a} = ${pw(base, k(a))}$ and ` : ''}$${d} = ${pw(base, k(d))}$: $$${lg(a, d)} = ${T(answer)}$$`);
    },
    '3c'({ b, i, j, k, n }) {
      const [B, out, under] = [b ** i, b ** j, b ** k];
      if (gcd(k, n) > 1 || k >= n || Math.max(B, out, under) > 130) return null;
      const top = add(j, q(k, n));
      const answer = div(top, i);
      const rt = n === 2 ? raw`\sqrt{${under}}` : raw`\sqrt[${n}]{${under}}`;
      const shown = `${j ? out : ''}${rt}`;
      return problem({ B, out, under, n },
        raw`Simplify the following: $$${lg(B, shown)}$$`,
        number(S(answer)),
        `Use powers of ${b}`, raw`A root is a fraction power: $$${rt} = ${b}^{${T(q(k, n))}}$$${j ? raw` Multiplying adds the powers: $$${out}${rt} = ${b}^{${j} + ${T(q(k, n))}} = ${b}^{${T(top)}}$$` : ''}`,
        'Find the log', i === 1 ? raw`The base is ${b}, so the log is the power: $$${lg(B, shown)} = ${T(answer)}$$` : raw`The base is $${B} = ${pw(b, i)}$. Ask what power of $${pw(b, i)}$ makes $${b}^{${T(top)}}$: $$${i}x = ${T(top)}$$ $$x = ${T(answer)}$$`);
    },
    '3d'({ c, p, q: s }) {
      const [x, N] = [c ** s, c ** Math.abs(p)];
      if (gcd(p, s) > 1 || N > 1100) return null;
      const shown = p < 0 ? raw`\tfrac{1}{${N}}` : N;
      return problem({ c, p, s },
        raw`Find $x$ if $$\log_x ${p < 0 ? raw`\frac{1}{${N}}` : N} = ${T(q(p, s))}$$`,
        number(`${x}`),
        'Change it to a power', raw`$$x^{${T(q(p, s))}} = ${shown}$$`,
        'Undo the power', raw`${p === 1 ? '' : raw`$${shown} = ${pw(c, p)}$. `}Raise both sides to the power $${T(q(s, p))}$, so the powers on the left multiply to 1: $$x = ${p === 1 ? '' : `(${pw(c, p)})^{${T(q(s, p))}} = `}${pw(c, s)} = ${x}$$`,
        'Check', raw`$${x} = ${pw(c, s)}$, so $$${x}^{${T(q(p, s))}} = ${p === 1 ? '' : `${pw(c, p)} = `}${shown}$$`);
    },
    '3e'({ b, A, B, C, D }) {
      const N = (A * B * D) / C;
      if (!Number.isInteger(N) || [A, B, D].includes(C) || N > 2000) return null;
      return problem({ A, B, C, D },
        raw`Express this as the log of a single number: $$${lg(b, A)} + ${lg(b, B)} - ${lg(b, C)} + ${lg(b, D)}$$ If it is $${lg(b, 'N')}$, what is $N$?`,
        number(`${N}`),
        'Use the rules for logs', raw`All the logs have the same base. Adding logs multiplies the numbers, and subtracting divides: $$N = \frac{${A} \cdot ${B} \cdot ${D}}{${C}}$$`,
        'Work it out', raw`$$N = \frac{${A * B * D}}{${C}} = ${N}$$`);
    },
    '3f'({ a, k, n, s }) {
      const x = s > 0 ? div(pow(10, n), a ** k) : mul(pow(10, n), a ** k);
      if (size(x) > 100000) return null;
      const inside = s > 0 ? raw`x \cdot ${pw(a, k)}` : raw`\frac{x}{${pw(a, k)}}`;
      return problem({ a, k, n, s },
        raw`Find $x$ if $$\log x ${s > 0 ? '+' : '-'} ${k}\log ${a} = ${n}$$ Each log is base 10.`,
        number(S(x)),
        'Move the number in front', raw`A number in front of a log is a power: $$${k}\log ${a} = \log ${pw(a, k)}$$`,
        'Write one log', raw`${s > 0 ? 'Adding logs multiplies' : 'Subtracting logs divides'}: $$\log \left(${inside}\right) = ${n}$$`,
        'Change it to a power of 10', raw`$$${inside} = 10^${n < 0 ? `{${n}}` : n} = ${T(pow(10, n))}$$`,
        'Solve', raw`$$x = ${T(pow(10, n))} ${s > 0 ? raw`\div` : raw`\cdot`} ${a ** k} = ${T(x)}$$`);
    },
    '3g'({ a, b, m, n, op }) {
      if (a === b || m + n < 3) return null;
      const value = tidy(op === 'times' ? m * a + n * b : m * a - n * b, 2);
      const shown = op === 'times' ? raw`\log ${up('a', m)}${up('b', n)}` : raw`\log \frac{${up('a', m)}}{${up('b', n)}}`;
      const sign = op === 'times' ? '+' : '-';
      return problem({ a, b, m, n, op },
        raw`If $\log a = ${a}$ and $\log b = ${b}$, find the value of $$${shown}$$`,
        number(`${value}`),
        'Split the log', raw`The log of a ${op === 'times' ? 'product is a sum' : 'fraction is a difference'}: $$${shown} = \log ${up('a', m)} ${sign} \log ${up('b', n)}$$`,
        'Bring the powers down', raw`A power comes out in front: $$= ${times(m, raw`\log a`)} ${sign} ${times(n, raw`\log b`)}$$`,
        'Put in the numbers', raw`$$${m}(${a}) ${sign} ${n}(${b}) = ${tidy(m * a, 2)} ${sign} ${tidy(n * b, 2)}$$ $$= ${value}$$`);
    },
    '3h'({ one, two, ask }) {
      const [x, y] = [one, two].map(([, b, c]) => c ** b);
      if (x === y || Math.max(x, y) > 1100) return null;
      const line = ([a, b, c], l) => lg(a, `(${lg(b, `(${lg(c, l)})`)})`);
      const solve = ([a, b, c], l, v) => raw`A log is 0 when its number is 1, so $${lg(b, `(${lg(c, l)})`)} = 1$. A log is 1 when its number is the base: $$${lg(c, l)} = ${b}$$ $$${l} = ${c}^${b} = ${v}$$`;
      return problem({ one, two, ask },
        raw`Given that the two quantities below are equal to zero, find the value of $x ${ask === 'plus' ? '+' : '-'} y$. $$${line(one, 'x')} = 0$$ $$${line(two, 'y')} = 0$$`,
        number(`${ask === 'plus' ? x + y : x - y}`),
        'Find x from the outside in', solve(one, 'x', x),
        'Find y the same way', solve(two, 'y', y),
        ask === 'plus' ? 'Add' : 'Subtract', raw`$$${x} ${ask === 'plus' ? '+' : '-'} ${y} = ${ask === 'plus' ? x + y : x - y}$$`);
    },
    '4a'({ b, k, x, g }) {
      const P = b ** k;
      if (P > 225 || P % g) return null;
      const f = P / g;
      const [a, c] = [f - x, g - x];
      if (a === c || Math.abs(a) > 30) return null;
      const other = -a - c - x;
      const at = (n) => (n ? `(x${plus(n)})` : 'x');
      return problem({ b, k, a, c },
        raw`Solve for $x$ over the real numbers: $$${lg(b, at(a))} + ${lg(b, at(c))} = ${k}$$${b === 10 ? ' Each log is base 10.' : ''}`,
        number(`${x}`),
        'Write one log', raw`Adding logs multiplies the numbers inside: $$${lg(b, `[${at(a)}${at(c)}]`)} = ${k}$$`,
        'Change it to a power', raw`$$${at(a)}${at(c)} = ${pw(b, k)}${k > 1 ? ` = ${P}` : ''}$$`,
        'Solve the quadratic', raw`$$${poly([1, a + c, a * c])} = ${P}$$ $$${poly([1, a + c, a * c - P])} = 0$$ $$${factor(x)}${factor(other)} = 0$$ $$x = ${x} \text{ or } x = ${other}$$`,
        'Check both in the first equation', raw`You can't take the log of a negative number. $x = ${other}$ makes $x${plus(c)} = ${other + c}$${''}, so it doesn't work. $x = ${x}$ gives ${f} and ${g}, and $${f} \cdot ${g} = ${P}$.`.replace(/\$x \+ 0 = /, '$x = '));
    },
    '4b'({ b, k, p, q: t, r: c, s }) {
      const B = b ** k;
      if (B * c === p) return null;
      const x = q(t - B * s, B * c - p);
      const [top, bottom] = [add(mul(p, x), t), add(mul(c, x), s)];
      if (x.d > 5 || size(top) <= 0 || size(bottom) <= 0 || Math.abs(size(x)) > 60 || !t || !s) return null;
      const [u, v] = [terms([p, 'x'], [t, '']), terms([c, 'x'], [s, ''])];
      return problem({ b, k, p, t, c, s },
        raw`Solve the following equation for $x$: $$${lg(b, `(${u})`)} - ${lg(b, `(${v})`)} = ${k}$$`,
        number(S(x)),
        'Write one log', raw`Subtracting logs divides the numbers inside: $$${lg(b, raw`\left(\frac{${u}}{${v}}\right)`)} = ${k}$$`,
        'Change it to a power', raw`$$\frac{${u}}{${v}} = ${pw(b, k)}${k > 1 ? ` = ${B}` : ''}$$`,
        'Multiply by the bottom', raw`$$${u} = ${B}(${v})$$ $$${u} = ${terms([B * c, 'x'], [B * s, ''])}$$`,
        'Solve', raw`$$${t - B * s} = ${times(B * c - p, 'x')}$$ $$x = ${T(x)}$$`,
        'Check', raw`The first number inside is $${T(top)}$ and the second is $${T(bottom)}$. Both are more than 0, so the logs are allowed. $$${T(top)} \div ${T(bottom)} = ${B}$$`);
    },
    '4c'({ p, s, i, j, k }) {
      const known = { 2: 0.3010, 3: 0.4771, 5: 0.6990, 7: 0.8451 };
      if (p === 2 && s === 5) return null;
      const M = mul(pow(p, i), pow(s, j), pow(10, k));
      const decimal2 = size(M) * 1e4;
      const plain = Number.isInteger(tidy(decimal2, 6));
      if (M.n > 99999 || M.d > 999 || (M.d > 1 && !plain && M.d > 500)) return null;
      const shown = plain ? `${tidy(size(M), 4)}` : raw`\tfrac{${M.n}}{${M.d}}`;
      const value = tidy(i * known[p] + j * known[s] + k, 4);
      const f4 = (x) => x.toFixed(4);
      const parts = [[i, p], [j, s], [k, 10]].filter(([e]) => e);
      const inside = parts.map(([e, n]) => pw(n, e)).join(raw` \cdot `);
      return problem({ p, s, M: [M.n, M.d], k },
        raw`Given that $\log ${p} = ${f4(known[p])}$ and $\log ${s} = ${f4(known[s])}$, find the value of $\log ${shown}$ to 4 decimal places. Each log is base 10.`,
        number(f4(value)),
        'Build the number', raw`Use only ${p}, ${s}${k ? ' and 10' : ''}: $$${shown} = ${inside}$$${k ? raw` You know $\log 10 = 1$.` : ''}`,
        'Split the log', raw`Multiplying inside is adding logs, and a power comes out in front: $$${terms(...parts.map(([e, n]) => [e, raw`\log ${n}`]))}$$`,
        'Put in the numbers', raw`$$${parts.map(([e, n], at) => `${at ? (e < 0 ? ' - ' : ' + ') : e < 0 ? '-' : ''}${n === 10 ? Math.abs(e) : `${Math.abs(e) === 1 ? f4(known[n]) : `${Math.abs(e)}(${f4(known[n])})`}`}`).join('')}$$ $$= ${f4(value)}$$`);
    },
    '4d'({ b, c, r: bottoms, m, s }) {
      const parts = c.map((n, i) => ({ n, r: bottoms[i], m: m[i], sign: i ? s[i - 1] : 1, N: n ** bottoms[i] }));
      if (parts.some((x) => gcd(x.m, x.r) > 1 || x.N > 250) || parts.every((x) => x.r === 1) || parts.some((x) => x.m === 1 && x.r === 1)) return null;
      const P = mul(...parts.map((x) => pow(x.n, x.sign * x.m)));
      if (P.n > 2000 || P.d > 200 || P.n === P.d) return null;
      const line = (show) => parts.map((x, i) => `${i ? (x.sign < 0 ? ' - ' : ' + ') : ''}${show(x)}`).join('');
      const [top, bottom] = [1, -1].map((sign) => parts.filter((x) => x.sign === sign).map((x) => x.n ** x.m));
      return problem({ parts: parts.map((x) => [x.sign, x.m, x.r, x.N]) },
        raw`If $$${lg(b, 'P')} = ${line((x) => times(q(x.m, x.r), lg(b, x.N)))}$$ find $P$ in simplest form.`,
        number(S(P)),
        'Move the numbers in front', raw`A number in front of a log is a power. The bottom of a fraction power is a root: ${parts.map((x) => raw`$$${x.N}^${x.r > 1 ? `{${T(q(x.m, x.r))}}` : `{${x.m}}`} = ${x.r > 1 ? `${pw(x.n, x.m)} = ` : ''}${x.n ** x.m}$$`.replace(/(\d+) = \1\$/, '$1$$')).join(' ')}`,
        'Write one log', raw`Adding logs multiplies, and subtracting divides: $$${lg(b, 'P')} = ${line((x) => lg(b, x.n ** x.m))}$$ $$P = ${bottom.length ? raw`\frac{${dots(top)}}{${dots(bottom)}}` : dots(top)}$$`,
        'Simplify', raw`$$P = ${T(P)}$$`);
    },
    '4e'({ b, i, j, k, c }) {
      const e = (i * k) / j;
      const [B, L] = [b ** i, b ** j];
      if (!Number.isInteger(e) || e < 2 || c ** e > 2000 || c % b === 0 || B > 250 || L > 130) return null;
      const power = `${k === 1 ? '' : k}${lg(L, c)}`;
      return problem({ B, L, k, c },
        raw`Simplify completely: $$${B}^{${power}}$$`,
        number(`${c ** e}`),
        'Use the same base', i === j ? raw`The base of the power and the base of the log are both ${B}.` : raw`${[[B, i], [L, j]].filter(([, n]) => n > 1).map(([n, p]) => `$${n} = ${pw(b, p)}$`).join(' and ')}. ${j > 1 ? raw`Let $x = ${lg(L, c)}$. Then $${L}^x = ${c}$, so $${b}^{${j}x} = ${c}$.` : raw`So $$${B}^{${power}} = ${b}^{${i * k}${lg(b, c)}}$$`}`,
        'Find the power', j > 1 && i !== j ? raw`$$${B}^{${times(k, 'x')}} = ${b}^{${i * k}x} = (${b}^{${j}x})^{${e}} = ${c}^{${e}}$$` : raw`A number in front of a log is a power, and $b^{\log_b n} = n$: $$${i === j ? B : b}^{${e}${lg(i === j ? B : b, c)}} = ${c}^{${e}}$$`,
        'Work it out', raw`$$${c}^{${e}} = ${c ** e}$$`);
    },
    '4f'({ b, lo, hi, ends, m }) {
      if (hi <= lo || b ** hi > 1000) return null;
      const [low, high] = [b ** lo, b ** hi];
      const [l, h] = [ends === 'none' ? '<' : raw`\le`, ends === 'both' ? raw`\le` : '<'];
      const list = range(low, high).filter((x) => x % m === 0 && (ends !== 'none' || x > low) && (ends === 'both' || x < high));
      if (list.length < 3) return null;
      const what = m > 1 ? `multiples of ${m}` : 'whole numbers';
      return problem({ b, lo, hi, ends, m },
        raw`How many ${what} satisfy the inequality $${lo} ${l} ${lg(b, 'x')} ${h} ${hi}$?`,
        number(`${list.length}`),
        'Change the log to powers', raw`${b} is more than 1, so the signs stay the same: $$${b}^{${lo}} ${l} x ${h} ${b}^{${hi}}$$ $$${low} ${l} x ${h} ${high}$$`,
        'Count', m === 1
          ? raw`The first one is ${list[0]} and the last one is ${list.at(-1)}. Count both of them: $$${list.at(-1)} - ${list[0]} + 1 = ${list.length}$$`
          : raw`The first one is $${list[0]} = ${m} \cdot ${list[0] / m}$ and the last one is $${list.at(-1)} = ${m} \cdot ${list.at(-1) / m}$. Count both of them: $$${list.at(-1) / m} - ${list[0] / m} + 1 = ${list.length}$$`);
    },
    '4g'({ a, k, A, C }) {
      const B = (a ** k * C) / A;
      if (!Number.isInteger(B) || B < 2 || B > 1200 || new Set([A, B, C, a]).size < 4) return null;
      const one = (n) => raw`\frac{1}{${lg(n, 'a')}}`;
      return problem({ A, B, C, k },
        raw`Solve for $a$: $$${one(A)} + ${one(B)} - ${one(C)} = ${k}$$`,
        number(`${a}`),
        'Turn each log over', raw`$\log_b a = \frac{\log a}{\log b}$, so one over it is $\log_a b$: $$${[A, B].map((n) => raw`\log_a ${n}`).join(' + ')} - \log_a ${C} = ${k}$$`,
        'Write one log', raw`Adding multiplies and subtracting divides: $$\frac{${A} \cdot ${B}}{${C}} = ${(A * B) / C}$$ $$\log_a ${(A * B) / C} = ${k}$$`,
        'Change it to a power', raw`$$a^{${k}} = ${(A * B) / C}$$ $$a = ${a}$$ The base of a log can't be negative.`,
        'Check', raw`$$${a}^{${k}} = ${a ** k}$$`);
    },
    '4h'({ b, c, i, j }) {
      if (b === c || (c !== 10 && gcd(b, c) > 1) || c ** i > 1000 || (i === 1 && j === 1)) return null;
      const f = q(j, i);
      const answer = f.d === 1 ? { tex: raw`\frac{${f.n}}{A}`, text: `${f.n}/A` } : { tex: raw`\frac{${f.n}}{${f.d}A}`, text: `${f.n}/(${f.d}A)` };
      const base = (n) => raw`\log_{${n}}`;
      return problem({ b, c, i, j },
        raw`Let $A = ${base(b)} ${c}$. In terms of $A$, find $${base(c ** i)} ${b ** j}$.`,
        expression(answer.text),
        'Turn the log over', raw`Trading the base and the number makes one over the log: $$${base(c)} ${b} = \frac{1}{${base(b)} ${c}} = \frac1A$$`,
        'Write the numbers as powers', raw`${j > 1 ? raw`$${b ** j} = ${pw(b, j)}$, so the ${j} comes out in front. ` : ''}${i > 1 ? raw`$${c ** i} = ${pw(c, i)}$, and a power on the base comes out on the bottom. ` : ''}$$${base(c ** i)} ${b ** j} = ${T(f)} \cdot ${base(c)} ${b}$$`,
        'Put in A', raw`$$${T(f)} \cdot \frac1A = ${answer.tex}$$`);
    },
    '5a'({ b, x, p, q: t, r: c }) {
      const other = t * c - 2 * p - x;
      const s = (p * p - x * other) / t;
      if (other === x || !Number.isInteger(s) || Math.abs(s) > 60 || !p || !s || Math.abs(other) > 40) return null;
      const both = [x, other].sort(byNumber);
      const good = both.filter((n) => n + p > 0);
      if (!good.length) return null;
      const line = terms([c, 'x'], [s, '']);
      const say = (n) => raw`$x = ${n}$: the numbers inside are $${n + p}$ and $${c * n + s}$${n + p > 0 ? raw`. Both are more than 0, and $${n + p}^2 = ${t}(${c * n + s})$, so it works.` : ', and a log can’t have a number that isn’t more than 0. It doesn’t work.'}`;
      return problem({ b, p, t, c, s },
        raw`Find all values of $x$ such that $$2${lg(b, `(x${plus(p)})`)} = ${lg(b, t)} + ${lg(b, `(${line})`)}$$`,
        good.length > 1 ? values(...good.map(String)) : number(`${good[0]}`),
        'Write one log on each side', raw`The 2 in front is a power, and adding logs multiplies: $$${lg(b, `(x${plus(p)})^2`)} = ${lg(b, `[${t}(${line})]`)}$$`,
        'Drop the logs', raw`The bases are the same, so the numbers inside are equal: $$(x${plus(p)})^2 = ${t}(${line})$$ $$${poly([1, 2 * p, p * p])} = ${terms([t * c, 'x'], [t * s, ''])}$$`,
        'Solve the quadratic', raw`$$${poly([1, 2 * p - t * c, p * p - t * s])} = 0$$ $$${factor(both[0])}${factor(both[1])} = 0$$`.replace(/^(.*)x\(x/s, '$1x(x'),
        'Check both answers', both.map(say).join(' '));
    },
    '5b'({ b, a, u, v }) {
      const B = b ** a;
      const [p, last] = [v + a * u, u * v];
      if (!last || Math.abs(p) < 2 || B > 125 || gcd(gcd(a, p), last) > 1 || u * a === v) return null;
      const found = [pow(B, u), pow(b, v)];
      if (found.some((x) => x.n > 1100 || x.d > 1100)) return null;
      const L = lg(B, 'x');
      return problem({ B, a, p, last },
        raw`Find all values of $x$ such that $$${terms([a, raw`(${L})^2`], [-Math.sign(p), lg(B, `x^${Math.abs(p) > 9 ? `{${Math.abs(p)}}` : Math.abs(p)}`)], [last, ''])} = 0$$`,
        values(...found.map(S)),
        'Bring the power down', raw`$${lg(B, `x^{${Math.abs(p)}}`)} = ${Math.abs(p)}${L}$. Let $u = ${L}$: $$${poly([a, -p, last], 'u')} = 0$$`,
        'Factor', raw`$$${factor(u, 'u')}(${terms([a, 'u'], [-v, ''])}) = 0$$ $$u = ${u} \text{ or } u = ${T(q(v, a))}$$`,
        'Go back to x', raw`$u$ is the power of ${B} that makes $x$: $$x = ${B}^{${u}} = ${T(found[0])}$$ $$x = ${B}^{${T(q(v, a))}} = ${T(found[1])}$$ Both are more than 0, so both work.`);
    },
    '5c'({ b, e, s, n }) {
      const parts = e.map((k, i) => ({ k, sign: i ? s[i - 1] : 1, B: b ** k }));
      const front = add(...parts.map((x) => q(x.sign, x.k)));
      const x = pow(b, n);
      if (!size(front) || Math.max(...parts.map((y) => y.B)) > 256 || x.n > 10000 || x.d > 1000) return null;
      const C = mul(front, n);
      const L = lg(b, 'x');
      return problem({ parts: parts.map((y) => [y.sign, y.B]), C: [C.n, C.d] },
        raw`If $$${terms(...parts.map((y) => [y.sign, lg(y.B, 'x')]))} = ${T(C)}$$ solve for $x$.`,
        number(S(x)),
        `Change every log to base ${b}`, raw`${parts.filter((y) => y.k > 1).map((y) => raw`$${y.B} = ${pw(b, y.k)}$, so $$${lg(y.B, 'x')} = ${T(q(1, y.k))}${L}$$`).join(' ')}`,
        'Combine them', raw`$$${terms(...parts.map((y) => [q(y.sign, y.k), '']))} = ${T(front)}$$ $$${times(front, L)} = ${T(C)}$$ $$${L} = ${n}$$`,
        'Change it to a power', raw`$$x = ${pw(b, n)} = ${T(x)}$$`,
        'Check', raw`The logs are ${listed(parts.map((y) => `$${T(q(n, y.k))}$`))}. $$${terms(...parts.map((y) => [q(y.sign * n, y.k), '']))} = ${T(C)}$$`);
    },
    '5d'({ b, i, j, n, c }) {
      const e = (i * n) / j;
      const [B, L, N] = [b ** i, b ** j, c ** e];
      if (!Number.isInteger(e) || e < 2 || i === j || N > 1e6 || B > 250 || L > 250 || c % b === 0) return null;
      const rt = n === 2 ? raw`\sqrt{N}` : raw`\sqrt[${n}]{N}`;
      return problem({ B, L, n, c },
        raw`If $$${B}^{${lg(L, c)}} = ${rt}$$ find $N$.`,
        number(`${N}`),
        'Name the log', raw`Let $x = ${lg(L, c)}$. That means $${L}^x = ${c}$.`,
        'Use the same base', raw`${[[B, i], [L, j]].filter(([, k]) => k > 1).map(([m, k]) => `$${m} = ${pw(b, k)}$`).join(' and ')}. So $${b}^{${times(j, 'x')}} = ${c}$, and $$${B}^x = ${b}^{${times(i, 'x')}} = ${c}^{${T(q(i, j))}}$$`,
        'Undo the root', raw`Raise both sides to the power ${n}: $$N = \left(${c}^{${T(q(i, j))}}\right)^{${n}} = ${c}^{${e}}$$`,
        'Work it out', raw`$$N = ${N}$$`);
    },
    '5e'({ one, two, ends }) {
      const last = ([a, b, c], k) => c ** (b ** (a ** k));
      const [x, y] = [last(one, ends[0]), last(two, ends[1])];
      if (!(ends[0] + ends[1]) || Math.max(x, y) > 70000 || x === y) return null;
      const line = ([a, b, c], l, k) => `${lg(a, `(${lg(b, `(${lg(c, l)})`)})`)} = ${k}`;
      const solve = ([a, b, c], l, k, v) => raw`$$${lg(b, `(${lg(c, l)})`)} = ${a}^{${k}} = ${a ** k}$$ $$${lg(c, l)} = ${b}^{${a ** k}} = ${b ** (a ** k)}$$ $$${l} = ${c}^${b ** (a ** k) > 9 ? `{${b ** (a ** k)}}` : b ** (a ** k)} = ${v}$$`;
      return problem({ one, two, ends },
        raw`Find the value of $x + y$, given that $$${line(one, 'x', ends[0])}$$ $$${line(two, 'y', ends[1])}$$`,
        number(`${x + y}`),
        'Find x from the outside in', raw`Change one log at a time to a power. Start with the one on the outside: ${solve(one, 'x', ends[0], x)}`,
        'Find y the same way', solve(two, 'y', ends[1], y),
        'Add', raw`$$${x} + ${y} = ${x + y}$$`);
    },
    '5f'({ m, n }) {
      if (m === n) return null;
      const one = (k) => (k === 1 ? 'log y' : `log(${k}y)`);
      const tex = (k) => (k === 1 ? raw`\log y` : raw`\log ${k}y`);
      return problem({ m, n },
        raw`Solve for $x$ in terms of $y$, where $y > 0$. Give both answers. $$100^x - ${m + n}y(10^x) + ${times(m * n, 'y^2')} = 0$$`,
        { ...values(one(m), one(n)), log: true },
        'Use one letter for the power', raw`$100^x = (10^x)^2$. Let $u = 10^x$: $$u^2 - ${m + n}yu + ${times(m * n, 'y^2')} = 0$$`,
        'Factor', raw`Two numbers that add to ${m + n} and multiply to ${m * n} are ${m} and ${n}: $$(u - ${times(m, 'y')})(u - ${times(n, 'y')}) = 0$$`,
        'Go back to x', raw`The power of 10 that makes a number is its log: $$10^x = ${times(m, 'y')} \text{, so } x = ${tex(m)}$$ $$10^x = ${times(n, 'y')} \text{, so } x = ${tex(n)}$$`);
    },
    '5g'({ b, k, a, c, x, g }) {
      const P = b ** (2 * k);
      if (P > 10000 || P % g || P / g > 250) return null;
      const [p, t] = [g - a * x, P / g - c * x];
      if (!p || !t || Math.abs(p) > 60 || Math.abs(t) > 60 || (a === c && p === t)) return null;
      const other = q(p * t - P, a * c * x);
      const [u, v] = [terms([a, 'x'], [p, '']), terms([c, 'x'], [t, ''])];
      const quad = [a * c, a * t + c * p, p * t - P];
      return problem({ b, k, a, p, c, t },
        raw`If $$${lg(b, raw`\sqrt{${u}}`)} + ${lg(b, raw`\sqrt{${v}}`)} = ${k}$$ solve for $x$.${b === 10 ? ' Each log is base 10.' : ''}`,
        number(`${x}`),
        'Take the square roots out', raw`A square root is a power of $\tfrac12$, so it comes out in front of each log: $$\tfrac12${lg(b, `(${u})`)} + \tfrac12${lg(b, `(${v})`)} = ${k}$$`,
        'Write one log', raw`Multiply every term by 2. Adding logs multiplies: $$${lg(b, `[(${u})(${v})]`)} = ${2 * k}$$ $$(${u})(${v}) = ${pw(b, 2 * k)} = ${P}$$`,
        'Solve the quadratic', raw`$$${poly(quad)} = 0$$ $$${factor(x)}(${terms([a * c, 'x'], [mul(-a * c, other), ''])}) = 0$$ $$x = ${x} \text{ or } x = ${T(other)}$$`,
        'Check both answers', raw`$x = ${T(other)}$ makes $${u} = ${T(add(mul(a, other), p))}$, and that can't be under a square root. $x = ${x}$ gives ${g} and ${P / g}, and $${g} \cdot ${P / g} = ${P}$.`);
    },
    '5h'({ a, k, mid, tops, c, flip }) {
      const end = a ** k;
      if (mid.includes(a) || mid.includes(end) || tops.some((t) => [a, end, ...mid].includes(t))) return null;
      const bases = [a, ...mid, end];
      const x = pow(c, flip === 'yes' ? -k : k);
      const row = (from) => tops.map((t, i) => lg(bases[i + from], t)).join(raw` \cdot `);
      return problem({ bases, tops, c, flip },
        raw`Solve for $x$ if $$\frac{${row(0)}}{${row(1)}} = ${lg(c, flip === 'yes' ? raw`\frac{1}{x}` : 'x')}$$`,
        number(S(x)),
        'Look at one pair of logs', raw`The logs of ${tops[0]} are over each other. Use the change of base rule, and $\log ${tops[0]}$ cancels: $$\frac{${lg(bases[0], tops[0])}}{${lg(bases[1], tops[0])}} = \frac{\log ${bases[1]}}{\log ${bases[0]}}$$`,
        'Do the same for the others', raw`$$\frac{\log ${bases[1]}}{\log ${bases[0]}} \cdot \frac{\log ${bases[2]}}{\log ${bases[1]}} \cdot \frac{\log ${bases[3]}}{\log ${bases[2]}}$$ Everything in the middle cancels: $$\frac{\log ${end}}{\log ${a}} = ${lg(a, end)} = ${k}$$`,
        'Solve for x', raw`$$${lg(c, flip === 'yes' ? raw`\frac{1}{x}` : 'x')} = ${k}$$ $$${flip === 'yes' ? raw`\frac{1}{x}` : 'x'} = ${c}^{${k}} = ${c ** k}$$${flip === 'yes' ? raw` $$x = ${T(x)}$$` : ''}`);
    },
  },
  coordinate: {
    '3a'({ p, q: t, c, x, y, kind }) {
      if (gcd(p, t) > 1) return null;
      const m = q(p, t);
      const M = kind === 'parallel' ? m : div(-1, m);
      const b = sub(y, mul(M, x));
      if (same(b, c) && kind === 'parallel') return null;
      return problem({ m: [p, t], c, x, y, kind },
        raw`Find the $y$-intercept of the line that passes through the point $(${x}, ${y})$ and is ${kind} to the line whose equation is $${slopeT(m, c)}$.`,
        number(S(b)),
        'Find the slope', kind === 'parallel' ? raw`Parallel lines have the same slope, $${T(M)}$.` : raw`The slope of the given line is $${T(m)}$. Perpendicular slopes multiply to $-1$, so turn it over and change the sign: $$m = ${T(M)}$$`,
        'Put in the point', raw`Use $y = mx + b$ with the point $(${x}, ${y})$: $$${y} = ${T(M)}${pr(x)} + b$$ $$${y} = ${T(mul(M, x))} + b$$`,
        'Solve for b', raw`$$b = ${y} - ${par(mul(M, x))} = ${T(b)}$$ The $y$-intercept is $${T(b)}$.`);
    },
    '3b'({ a, b, c, x, y, kind }) {
      if (gcd(a, b) > 1 || (Math.abs(a) === 1 && Math.abs(b) === 1) || (kind === 'parallel' && a * x + b * y === c)) return null;
      const m = q(-a, b);
      const M = kind === 'parallel' ? m : q(b, a);
      const k = sub(y, mul(M, x));
      return problem({ a, b, c, x, y, kind },
        raw`Find the equation, in $y = mx + b$ form, for the line that is ${kind} to the line $${lineT([a, b, c])}$ and passes through $(${x}, ${y})$.`,
        slopeS(M, k),
        'Find the slope of the given line', raw`Solve it for $y$: $$${times(b, 'y')} = ${terms([-a, 'x'], [c, ''])}$$ The slope is $$${-a} \div ${par(b)} = ${T(m)}$$`,
        'Find the new slope', kind === 'parallel' ? raw`Parallel lines have the same slope, $${T(M)}$.` : raw`Perpendicular slopes multiply to $-1$. Turn it over and change the sign: $$m = ${T(M)}$$`,
        'Put in the point', raw`$$${y} = ${T(M)}${pr(x)} + b$$ $$b = ${y} - ${par(mul(M, x))} = ${T(k)}$$`,
        'Write the equation', raw`$$${slopeT(M, k)}$$`);
    },
    '3c'({ a, b, c, d, e, kind }) {
      if (gcd(a, b) > 1) return null;
      const k = kind === 'parallel' ? q(a * d, b) : q(-b * d, a);
      if (kind === 'parallel' && same(q(c, b), q(e, d))) return null;
      const [one, two] = [q(-a, b), div(mul(-1, k), d)];
      return problem({ a, b, c, d, e, kind },
        raw`Find the value of $k$ so that the lines $${lineT([a, b, c])}$ and $kx${plus(d).replace(/([+-]) 1$/, '$1 ')}y = ${e}$ are ${kind}.`,
        number(S(k)),
        'Find both slopes', raw`The slope of $Ax + By = C$ is $-\frac AB$. $$\text{first line: } ${T(one)}$$ $$\text{second line: } -\frac{k}{${d}}$$`,
        'Compare them', kind === 'parallel'
          ? raw`Parallel lines have the same slope: $$-\frac{k}{${d}} = ${T(one)}$$`
          : raw`Perpendicular slopes multiply to $-1$, so turn the first one over and change its sign: $$-\frac{k}{${d}} = ${T(two)}$$`,
        'Solve for k', raw`Multiply both sides by $${-d}$: $$k = ${-d} \cdot ${par(kind === 'parallel' ? one : two)} = ${T(k)}$$`);
    },
    '3d'({ x1, y1, x2, y2, z, ask }) {
      if (x1 === x2 || y1 === y2) return null;
      const [A, B] = [[x1, y1], [x2, y2]];
      const m = rise(A, B);
      const k = ask === 'y' ? add(y1, mul(m, z - x1)) : add(x1, div(z - y1, m));
      if (k.d > 7 || Math.abs(size(k)) > 40 || (ask === 'y' ? [x1, x2] : [y1, y2]).includes(z)) return null;
      const C = ask === 'y' ? [z, 'k'] : ['k', z];
      return problem({ A, B, z, ask },
        raw`Find the value of $k$ so that the points $${pt(A)}$, $${pt(B)}$ and $(${C.join(', ')})$ are on the same line.`,
        number(S(k)),
        'Find the slope', raw`Use the two points that you know: $$m = ${riseT(A, B)}$$`,
        'Use the third point', ask === 'y'
          ? raw`The slope from $${pt(A)}$ to $(${z}, k)$ has to be the same: $$\frac{k${plus(-y1)}}{${z} - ${par(x1)}} = ${T(m)}$$ $$k${plus(-y1)} = ${T(m)} \cdot ${par(z - x1)} = ${T(mul(m, z - x1))}$$`
          : raw`The slope from $${pt(A)}$ to $(k, ${z})$ has to be the same: $$\frac{${z} - ${par(y1)}}{k${plus(-x1)}} = ${T(m)}$$ $$k${plus(-x1)} = ${z - y1} \div ${par(m)} = ${T(div(z - y1, m))}$$`.replaceAll('k + 0', 'k'),
        'Solve for k', raw`$$k = ${T(k)}$$`);
    },
    '3e'({ x1, y1, x2, p, q: t }) {
      const y = add(y1, mul(q(p, t), x2 - x1));
      if (x1 === x2 || gcd(p, t) > 1 || y.d > 1 || Math.abs(size(y)) > 50) return null;
      const m = q(p, t);
      return problem({ x1, y1, x2, m: [p, t] },
        raw`Find the value of $y$, such that the slope of the line passing through $(${x1}, ${y1})$ and $(${x2}, y)$ is $${T(m)}$.`,
        number(S(y)),
        'Write the slope', raw`Slope is the change in $y$ over the change in $x$: $$\frac{${terms([1, 'y'], [-y1, ''])}}{${x2} - ${par(x1)}} = ${T(m)}$$ $$\frac{${terms([1, 'y'], [-y1, ''])}}{${x2 - x1}} = ${T(m)}$$`,
        'Solve for y', raw`Multiply both sides by $${x2 - x1}$: $$${terms([1, 'y'], [-y1, ''])} = ${T(mul(m, x2 - x1))}$$ $$y = ${T(y)}$$`,
        'Check', raw`$$\frac{${T(y)} - ${par(y1)}}{${x2} - ${par(x1)}} = \frac{${T(sub(y, y1))}}{${x2 - x1}} = ${T(m)}$$`);
    },
    '3f'({ x1, y1, x2, y2 }) {
      const [A, B] = [[x1, y1], [x2, y2]];
      const M = middle(A, B);
      if (x1 === x2 || y1 === y2 || M.some((n) => n.d > 1)) return null;
      const m = rise(A, B);
      const P = div(-1, m);
      const l = neat([x2 - x1, y2 - y1, (x2 - x1) * M[0].n + (y2 - y1) * M[1].n]);
      return problem({ A, B },
        raw`Find the equation of the perpendicular bisector of the segment joining $A${pt(A)}$ and $B${pt(B)}$. Put your answer in standard form ($Ax + By = C$, where $A > 0$, and $A$, $B$ and $C$ are integers with no common factor).`,
        standard(l),
        'Find the middle', raw`Average the coordinates: $$\left(\frac{${x1} + ${par(x2)}}{2}, \frac{${y1} + ${par(y2)}}{2}\right)$$ The middle is $${pt(M)}$.`,
        'Find the slope', raw`The slope of $AB$ is $$${riseT(A, B)}$$ Turn it over and change the sign: $$${T(P)}$$`,
        'Write the equation', raw`$$${terms([1, 'y'], [mul(-1, M[1]), ''])} = ${away(P, M[0])}$$ Put the letters on one side${P.d > 1 ? raw`, and multiply by ${P.d}` : ''}: $$${lineT(l)}$$`,
        'Check', raw`The middle is on it: $$${co(l[0], M[0])}${plusCo(l[1], M[1])} = ${l[2]}$$`);
    },
    '3g'({ x, y, one, two }) {
      if (one === two || Math.abs(x) === Math.abs(y)) return null;
      const flip = { x: ([a, b]) => [a, -b], y: ([a, b]) => [-a, b], same: ([a, b]) => [b, a], opposite: ([a, b]) => [-b, -a] };
      const name = { x: 'the $x$-axis', y: 'the $y$-axis', same: 'the line $y = x$', opposite: 'the line $y = -x$' };
      const why = {
        x: 'Across the $x$-axis, $x$ stays and $y$ changes its sign.',
        y: 'Across the $y$-axis, $y$ stays and $x$ changes its sign.',
        same: 'Across $y = x$, the two numbers trade places.',
        opposite: 'Across $y = -x$, the two numbers trade places and both signs change.',
      };
      const P = flip[one]([x, y]);
      const Q = flip[two](P);
      return problem({ x, y, one, two },
        raw`The ordered pair $(${x}, ${y})$ is reflected across ${name[one]}. The image is then reflected across ${name[two]} to become $(a, b)$. Find $(a, b)$.`,
        pair(...Q.map(String)),
        'First reflection', raw`${why[one]} $$(${x}, ${y}) \to ${pt(P)}$$`,
        'Second reflection', raw`${why[two]} $$${pt(P)} \to ${pt(Q)}$$`);
    },
    '3h'({ x, y, u, v, m, n }) {
      const A = [x, y];
      const B = [x + m * u, y + m * v];
      const C = [B[0] - n * v, B[1] + n * u];
      const D = [x - n * v, y + n * u];
      if (Math.abs(u) === Math.abs(v) || [B, C, D].flat().some((t) => Math.abs(t) > 30)) return null;
      const say = (d, a, b) => (d ? `${Math.abs(d)} ${d > 0 ? a : b}` : '');
      return problem({ A, B, C },
        raw`Three vertices of rectangle $ABCD$ have coordinates $A${pt(A)}$, $B${pt(B)}$ and $C${pt(C)}$. Find the coordinates of $D$.`,
        pair(...D.map(String)),
        'See how to get from B to C', raw`The letters go around in order, so $AD$ is the same as $BC$. From $B$ to $C$, go ${say(-n * v, 'right', 'left')} and ${say(n * u, 'up', 'down')}.`,
        'Do the same from A', raw`$$D = (${x}${plus(-n * v)}, ${y}${plus(n * u)}) = ${pt(D)}$$`,
        'Check the diagonals', raw`The diagonals of a rectangle have the same middle. $$AC: ${pt(middle(A, C))}$$ $$BD: ${pt(middle(B, D))}$$`);
    },
    '4a'({ ax, ay, bx, by, cx, cy }) {
      const [A, B, C] = [[ax, ay], [bx, by], [cx, cy]];
      const M = middle(A, C);
      if (straight(A, B, C) || M.some((n) => n.d > 1)) return null;
      const [mx, my] = M.map(size);
      if (mx === bx || my === by) return null;
      const m = rise(B, [mx, my]);
      const b = sub(by, mul(m, bx));
      return problem({ A, B, C },
        raw`The vertices of a triangle are $A${pt(A)}$, $B${pt(B)}$ and $C${pt(C)}$. Write the equation of the line containing the median from $B$. Express your answer in $y = mx + b$ form.`,
        slopeS(m, b),
        'Find the middle of AC', raw`A median goes from a corner to the middle of the other side: $$\left(\frac{${ax} + ${par(cx)}}{2}, \frac{${ay} + ${par(cy)}}{2}\right)$$ The middle is $${pt(M)}$.`,
        'Find the slope', raw`From $B${pt(B)}$ to $${pt(M)}$: $$${riseT(B, [mx, my])}$$`,
        'Find the y-intercept', raw`Put $B$ into $y = mx + b$: $$${by} = ${T(m)}${pr(bx)} + b$$ $$b = ${T(b)}$$`,
        'Write the equation', raw`$$${slopeT(m, b)}$$`,
        'Check with the middle', raw`$$${T(m)}${pr(mx)}${size(b) ? plus(b) : ''} = ${my}$$`);
    },
    '4b'({ ax, ay, bx, by, cx, cy, n, c }) {
      const [A, B, C] = [[ax, ay], [bx, by], [cx, cy]];
      const D = [ax + cx - bx, ay + cy - by];
      const M = middle(A, C);
      if (straight(A, B, C) || !size(M[0]) || D.some((t) => Math.abs(t) > 15)) return null;
      const k = div(sub(c, mul(n, M[1])), M[0]);
      if (!size(k) || k.d > 12 || Math.abs(size(k)) > 20) return null;
      return problem({ A, B, C, D, n, c },
        raw`Find the value of $k$ so that $kx${plus(n).replace(/([+-]) 1$/, '$1 ')}y = ${c}$ contains the point of intersection of the diagonals of the parallelogram $ABCD$ with $A${pt(A)}$, $B${pt(B)}$, $C${pt(C)}$ and $D${pt(D)}$.`,
        number(S(k)),
        'Find where the diagonals cross', raw`The diagonals of a parallelogram cut each other in half. So they cross at the middle of $AC$: $$\left(\frac{${ax} + ${par(cx)}}{2}, \frac{${ay} + ${par(cy)}}{2}\right)$$ That is $${pt(M)}$.`,
        'Put the point into the line', raw`$$k${pr(M[0])}${plusCo(n, M[1])} = ${c}$$ $$${times(M[0], 'k')} = ${T(sub(c, mul(n, M[1])))}$$`,
        'Divide', raw`$$k = ${T(k)}$$`,
        'Check with BD', raw`The middle of $BD$ is $${pt(middle(B, D))}$, the same point.`);
    },
    '4c'({ a, b, c, x, y }) {
      if (gcd(a, b) > 1 || a * x + b * y === c) return null;
      const one = [a, b, c];
      const two = neat([b, -a, b * x - a * y]);
      const found = together(one, two);
      if (found.x.d > 30 || found.y.d > 30) return null;
      const place = x || y ? raw`the line through $(${x}, ${y})$` : 'the line through the origin';
      return problem({ a, b, c, x, y },
        raw`Find the point where the line $${lineT(one)}$ crosses ${place} that is perpendicular to it. Give your answer as an ordered pair.`,
        pair(S(found.x), S(found.y)),
        'Write the other line', raw`The slope of the first line is $${T(q(-a, b))}$, so the other slope is $${T(q(b, a))}$. ${x || y ? raw`Through $(${x}, ${y})$: $$${terms([1, 'y'], [-y, ''])} = ${away(q(b, a), x)}$$` : raw`Through the origin: $$y = ${times(q(b, a), 'x')}$$`} Put the letters on one side: $$${lineT(two)}$$`,
        'Solve the two equations together', found.work,
        'Write the point', raw`$$${pt([found.x, found.y])}$$`);
    },
    '4d'({ x1, y1, x2, y2, a, b, t }) {
      const [A, B] = [[x1, y1], [x2, y2]];
      const M = middle(A, B);
      if (x1 === x2 || y1 === y2 || M.some((n) => n.d > 1) || gcd(a, b) > 1) return null;
      const one = neat([x2 - x1, y2 - y1, (x2 - x1) * M[0].n + (y2 - y1) * M[1].n]);
      if (one[0] * b === one[1] * a) return null;
      const two = [a, b, t];
      const found = together(one, two);
      if (found.x.d > 1 || found.y.d > 1 || Math.abs(found.x.n) > 20 || Math.abs(found.y.n) > 20) return null;
      const P = div(-1, rise(A, B));
      return problem({ A, B, a, b, t },
        raw`Line segment $AB$ has endpoints $A${pt(A)}$ and $B${pt(B)}$. Find the point of intersection of the line $${lineT(two)}$ and the perpendicular bisector of segment $AB$.`,
        pair(S(found.x), S(found.y)),
        'Find the middle and the slope', raw`The middle of $AB$ is $${pt(M)}$. The slope of $AB$ is $$${riseT(A, B)}$$ so the perpendicular slope is $${T(P)}$.`,
        'Write the perpendicular bisector', raw`$$${terms([1, 'y'], [mul(-1, M[1]), ''])} = ${away(P, M[0])}$$ $$${lineT(one)}$$`,
        'Solve the two equations together', found.work,
        'Check', raw`The point is $${pt([found.x, found.y])}$. It should be just as far from $A$ as from $B$. The squares of the distances are $$${[A, B].map((p) => { const [u, v] = [found.x.n - p[0], found.y.n - p[1]]; return raw`${sq(u)} + ${sq(v)} = ${u * u + v * v}`; }).join('$$ $$')}$$`);
    },
    '4e'({ ax, ay, bx, by, z, ask }) {
      const [A, B] = [[ax, ay], [bx, by]];
      if (ax === bx || ay === by || z === (ask === 'x' ? by : bx)) return null;
      const m = rise(A, B);
      const P = div(-1, m);
      const a = ask === 'x' ? add(bx, div(z - by, P)) : add(by, mul(P, z - bx));
      if (a.d > 3 || Math.abs(size(a)) > 40) return null;
      const C = ask === 'x' ? `(a, ${z})` : `(${z}, a)`;
      return problem({ A, B, z, ask },
        raw`The coordinates of $A$ and $B$ of right triangle $ABC$ are $${pt(A)}$ and $${pt(B)}$. If angle $B$ is the right angle, and point $C$ has coordinates $${C}$, find $a$.`,
        number(S(a)),
        'Find the slope of AB', raw`$$${riseT(A, B)}$$`,
        'Find the slope of BC', raw`The right angle is at $B$, so $BC$ is perpendicular to $AB$. Turn the slope over and change its sign: $$${T(P)}$$`,
        'Use B and C', ask === 'x'
          ? raw`$$\frac{${z} - ${par(by)}}{${terms([1, 'a'], [-bx, ''])}} = ${T(P)}$$ $$${terms([1, 'a'], [-bx, ''])} = ${z - by} \div ${par(P)} = ${T(div(z - by, P))}$$`
          : raw`$$\frac{${terms([1, 'a'], [-by, ''])}}{${z} - ${par(bx)}} = ${T(P)}$$ $$${terms([1, 'a'], [-by, ''])} = ${T(P)} \cdot ${par(z - bx)} = ${T(mul(P, z - bx))}$$`,
        'Solve for a', raw`$$a = ${T(a)}$$`);
    },
    '4f'({ m, n, k, side: wall }) {
      const [M, N] = [frac(m), frac(n)];
      if (same(M, N)) return null;
      const other = (s) => (wall === 'y' ? div(k, s) : mul(k, s));
      const [u, v] = [other(M), other(N)];
      const base = Math.abs(size(sub(u, v)));
      const B = size(sub(u, v)) < 0 ? sub(v, u) : sub(u, v);
      const area = mul(q(1, 2), mul(B, k));
      const point = (t) => (wall === 'y' ? pt([t, k]) : pt([k, t]));
      const [low, high] = size(u) < size(v) ? [u, v] : [v, u];
      return problem({ m, n, k, wall, base },
        raw`Find the area of the region bounded by the lines $y = ${times(M, 'x')}$, $y = ${times(N, 'x')}$ and $${wall} = ${k}$.`,
        number(S(area)),
        'Find the corners', raw`The first two lines cross at $(0, 0)$. Put $${wall} = ${k}$ into each of them: $$${point(u)} \text{ and } ${point(v)}$$`,
        'Find the base and the height', raw`The side on the line $${wall} = ${k}$ is the base: $$${T(high)} - ${par(low)} = ${T(B)}$$ The height is how far $(0, 0)$ is from that line, ${k}.`,
        'Find the area', raw`$$\tfrac12 \cdot ${T(B)} \cdot ${k} = ${T(area)}$$`);
    },
    '4g'({ p, q: t, r: u, s, t: v, u: w }) {
      if (gcd(p, t) > 1 || gcd(u, s) > 1 || gcd(v, w) > 1 || same(q(p, t), q(u, s))) return null;
      const L = [t, s, w].reduce(lcm);
      const l = neat([q(p, t), q(u, s), q(v, w)]);
      const flat = [L * p / t, L * u / s, L * v / w];
      const swapped = neat([flat[1], flat[0], flat[2]]);
      return problem({ one: [p, t], two: [u, s], three: [v, w] },
        raw`$${lineT([q(p, t), q(u, s), q(v, w)])}$ is reflected across the line $y = x$ to form a line with equation $Ax + By = C$, where $A$, $B$ and $C$ are integers with no common factor and $A > 0$. Find the sum $A + B + C$.`,
        number(`${sum(swapped)}`),
        'Clear the fractions', raw`Multiply every term by ${L}: $$${lineT(flat)}$$${l[0] !== flat[0] ? raw` Divide by ${flat[0] / l[0]}: $$${lineT(l)}$$` : ''}`,
        'Reflect it', raw`Across $y = x$, the letters $x$ and $y$ trade places: $$${terms([l[0], 'y'], [l[1], 'x'])} = ${l[2]}$$`,
        'Put it in order', raw`${l[1] < 0 ? raw`The number in front of $x$ has to be positive, so multiply by $-1$: ` : ''}$$${lineT(swapped)}$$`,
        'Add', raw`$$${swapped[0]}${plus(swapped[1])}${plus(swapped[2])} = ${sum(swapped)}$$`);
    },
    '4h'({ m, c, e, k }, r) {
      if (c === e) return null;
      const M = frac(m);
      const two = [k * M.n, -k * M.d, -k * M.d * e];
      const turn = r.pick([1, -1]);
      const l = two.map((n) => turn * n || 0);
      const nn = M.n ** 2 + M.d ** 2;
      const gap = Math.abs(M.d * (c - e));
      const R = root(nn, q(gap, 2 * nn));
      const D = root(nn, q(gap, nn));
      const whole$ = R.inside === 1;
      const small = neat(l);
      return problem({ m, c, l },
        raw`A circle is tangent to the lines $${slopeT(M, c)}$ and $${lineT(l)}$. How long is the radius of the circle? Give the answer in exact form.`,
        whole$ ? number(R.text) : expression(R.text, { form: 'simplest' }),
        'See that the lines are parallel', raw`The slope of $${lineT(l)}$ is $$${-l[0]} \div ${par(l[1])} = ${T(M)}$$ That is the slope of the first line too. So the distance between the lines is the diameter of the circle.`,
        'Pick a point on the first line', raw`The $y$-intercept is easy: $(0, ${c})$.`,
        'Find the distance to the other line', raw`The distance from $(x, y)$ to $Ax + By = C$ is $\frac{|Ax + By - C|}{\sqrt{A^2 + B^2}}$.${small[0] !== l[0] ? raw` First make the numbers smaller: $${lineT(small)}$.` : ''} $$\frac{|${co(small[0], 0)}${plusCo(small[1], c)} - ${par(small[2])}|}{\sqrt{${small[0]}^2 + ${sq(small[1])}}}$$ $$= \frac{${gap}}{\sqrt{${nn}}}${D.inside === 1 || gap ? ` = ${D.tex}` : ''}$$`,
        'Divide by 2', raw`The radius is half of the diameter: $$${R.tex}$$`);
    },
    '5a'({ legs, s, x, y, d, over: bottom }) {
      const [a, t] = legs.split(' ').map(Number);
      const b = s * t;
      const h = Math.hypot(a, t);
      const gap = (h * d) / bottom;
      if (!Number.isInteger(gap) || (bottom > 1 && d % bottom === 0) || gap > 200) return null;
      const at = a * x + b * y;
      return problem({ a, b, x, y, d: [d, bottom] },
        raw`Find all values of $k$ so that the line with equation $${side([a, b])} = k$ is $${T(q(d, bottom))}$ units away from the point $(${x}, ${y})$.`,
        values(`${at + gap}`, `${at - gap}`),
        'Use the distance formula', raw`The distance from $(x, y)$ to $Ax + By = C$ is $\frac{|Ax + By - C|}{\sqrt{A^2 + B^2}}$: $$\frac{|${co(a, x)}${plusCo(b, y)} - k|}{\sqrt{${a}^2 + ${sq(b)}}} = ${T(q(d, bottom))}$$`,
        'Simplify', raw`$$\sqrt{${a * a} + ${b * b}} = ${h}$$ $$\frac{|${at} - k|}{${h}} = ${T(q(d, bottom))}$$ $$|${at} - k| = ${gap}$$`,
        'Solve both ways', raw`There is a line on each side of the point. $$${at} - k = ${gap} \text{, so } k = ${at - gap}$$ $$${at} - k = ${-gap} \text{, so } k = ${at + gap}$$`);
    },
    '5b'({ x, y, r: size$, turn }) {
      const [R, u, v] = size$.split(' ').map(Number);
      const ring = [[R, 0], [u, v], [v, u], [0, R], [-v, u], [-u, v], [-R, 0], [-u, -v], [-v, -u], [0, -R], [v, -u], [u, -v]];
      const [A, B, C] = turn.map((i) => [x + ring[i][0], y + ring[i][1]]);
      const line = (P, Q) => neat([Q[0] - P[0], Q[1] - P[1], (Q[0] ** 2 + Q[1] ** 2 - P[0] ** 2 - P[1] ** 2) / 2].map((n) => n * 2));
      const [one, two] = [line(A, B), line(B, C)];
      const found = together(one, two);
      const open = (P) => `(x${plus(-P[0])})^2 + (y${plus(-P[1])})^2`.replaceAll('(x + 0)', 'x').replaceAll('(y + 0)', 'y');
      return problem({ A, B, C },
        raw`Given the points $A${pt(A)}$, $B${pt(B)}$ and $C${pt(C)}$, find the center of the circle containing all three points.`,
        pair(S(found.x), S(found.y)),
        'Use equal distances', raw`The center $(x, y)$ is the same distance from all three points. From $A$ and $B$: $$${open(A)}$$ $$= ${open(B)}$$`,
        'Simplify', raw`Multiply out. The $x^2$ and $y^2$ cancel, and a line is left: $$${lineT(one)}$$ It is the perpendicular bisector of $AB$. Do the same with $B$ and $C$: $$${lineT(two)}$$`,
        'Solve the two equations together', found.work,
        'Check', raw`The center is $(${x}, ${y})$. The square of its distance to each point is ${R * R}: $$${[A, B, C].map((P) => `${sq(P[0] - x)} + ${sq(P[1] - y)} = ${R * R}`).join('$$ $$')}$$`);
    },
    '5c'({ ax, ay, bx, by, cx, cy }) {
      const [A, B, C] = [[ax, ay], [bx, by], [cx, cy]];
      const dot = (P, Q, R) => (Q[0] - P[0]) * (R[0] - P[0]) + (Q[1] - P[1]) * (R[1] - P[1]);
      if (straight(A, B, C) || !dot(A, B, C) || !dot(B, A, C) || !dot(C, A, B)) return null;
      const from = (P, Q, R) => neat([R[0] - Q[0], R[1] - Q[1], (R[0] - Q[0]) * P[0] + (R[1] - Q[1]) * P[1]]);
      const [one, two] = [from(A, B, C), from(B, A, C)];
      const found = together(one, two);
      if (found.x.d > 20 || found.y.d > 20 || Math.abs(size(found.x)) > 60 || Math.abs(size(found.y)) > 60) return null;
      const say = (P, name, Q, R, s, l) => (Q[0] === R[0]
        ? raw`$${s}$ goes straight up, so the altitude from $${name}$ is flat: $$${lineT(l)}$$`
        : Q[1] === R[1] ? raw`$${s}$ is flat, so the altitude from $${name}$ goes straight up: $$${lineT(l)}$$`
          : raw`The slope of $${s}$ is $$${riseT(Q, R)}$$ The altitude from $${name}${pt(P)}$ is perpendicular to it, so its slope is $${T(div(-1, rise(Q, R)))}$: $$${lineT(l)}$$`);
      return problem({ A, B, C },
        raw`Find the orthocenter (the point where the altitudes meet) of the triangle whose vertices are $A${pt(A)}$, $B${pt(B)}$ and $C${pt(C)}$.`,
        pair(S(found.x), S(found.y)),
        'Write the altitude from A', say(A, 'A', B, C, 'BC', one),
        'Write the altitude from B', say(B, 'B', A, C, 'AC', two),
        'Solve the two equations together', found.work,
        'Write the point', raw`The third altitude goes through the same point: $$${pt([found.x, found.y])}$$`);
    },
    '5d'({ ax, ay, bx, by, cx, cy }) {
      const [A, B, C] = [[ax, ay], [bx, by], [cx, cy]];
      if (straight(A, B, C)) return null;
      const last = (P, Q, R) => [P[0] + Q[0] - R[0], P[1] + Q[1] - R[1]];
      const work = (P, Q, R) => raw`$$(${P[0]} + ${par(Q[0])} - ${par(R[0])}, ${P[1]} + ${par(Q[1])} - ${par(R[1])}) = ${pt(last(P, Q, R))}$$`;
      return problem({ A, B, C },
        raw`Three of the vertices of a parallelogram are $${pt(A)}$, $${pt(B)}$ and $${pt(C)}$. Find all possibilities for the fourth vertex.`,
        points([last(A, B, C), last(A, C, B), last(B, C, A)].map((P) => P.map(String))),
        'See why there are three', raw`The diagonals of a parallelogram cut each other in half. So opposite corners add up to the same thing. The new corner can be across from any of the three points.`,
        'Across from the third point', raw`Add the other two points, and subtract the third: ${work(A, B, C)}`,
        'Across from the second point', work(A, C, B),
        'Across from the first point', work(B, C, A));
    },
    '5e'({ p, n, x }) {
      const s = p + n;
      const y = n - (n * x) / p;
      const [p2, n2] = [(s * x) / p, s - (s * x) / p];
      if (!s || !Number.isInteger(y) || !y || !Number.isInteger(p2) || !p2 || !n2 || p2 === p || Math.abs(p2) > 30 || Math.abs(y) > 20) return null;
      const line = (u, v) => neat([v, u, u * v]);
      const [one, two] = [line(p, n), line(p2, n2)];
      const say = (u, v, l) => raw`$p = ${u}$: the $y$-intercept is $${s} - ${par(u)} = ${v}$. $$\frac{x}{${u}} + \frac{y}{${v}} = 1$$ $$${lineT(l)}$$`;
      return problem({ x, y, s },
        raw`Find the equations of the two lines that contain the point $(${x}, ${y})$ and whose intercepts add up to ${s < 0 ? `$${s}$` : s}. Write them as $Ax + By = C$, where $A$, $B$ and $C$ are integers.`,
        equations(lineT(one), lineT(two)),
        'Use the intercepts', raw`Let the $x$-intercept be $p$. The $y$-intercept is $${s} - p$: $$\frac xp + \frac{y}{${s} - p} = 1$$`,
        'Put in the point', raw`$$\frac{${x}}{p} + \frac{${y}}{${s} - p} = 1$$ Multiply by both bottoms: $$${x === 1 ? '' : x === -1 ? '-' : x}(${s} - p)${plus(y).replace(/([+-]) 1$/, '$1 ')}p = p(${s} - p)$$`,
        'Solve the quadratic', raw`$$${poly([1, y - x - s, s * x], 'p')} = 0$$ $$${factor(p, 'p')}${factor(p2, 'p')} = 0$$`,
        'Write each line', `${say(p, n, one)} ${say(p2, n2, two)}`,
        'Check the point', raw`$$${[one, two].map((l) => raw`${co(l[0], x)}${plusCo(l[1], y)} = ${l[2]}`).join('$$ $$')}$$`);
    },
    '5f'({ one, two, s, c }) {
      const [u, v] = [one, two].map((l, i) => { const [a, b] = l.split(' ').map(Number); return { a, b: s[i] * b, c: c[i], h: Math.hypot(a, b) }; });
      if (u.a * v.b === u.b * v.a || u.a * v.a + u.b * v.b === 0) return null;
      const mix = (k) => neat([v.h * u.a - k * u.h * v.a, v.h * u.b - k * u.h * v.b, v.h * u.c - k * u.h * v.c]);
      const [l1, l2] = [mix(1), mix(-1)];
      if (l1[0] * l1[1] * l2[0] * l2[1] === 0) return null;
      const top = (l) => terms([l.a, 'x'], [l.b, 'y'], [-l.c, '']);
      const g = gcd(u.h, v.h);
      const [k1, k2] = [v.h / g, u.h / g];
      const open = (l, k) => terms([k * l.a, 'x'], [k * l.b, 'y'], [-k * l.c, '']);
      return problem({ one: [u.a, u.b, u.c], two: [v.a, v.b, v.c] },
        raw`Find the equations of the angle bisectors of the lines $${lineT([u.a, u.b, u.c])}$ and $${lineT([v.a, v.b, v.c])}$. Express the answers in the form $Ax + By = C$, where $A$, $B$ and $C$ are integers.`,
        equations(lineT(l1), lineT(l2)),
        'Use equal distances', raw`Every point on a bisector is the same distance from both lines. The bottoms are $\sqrt{A^2 + B^2}$, which are ${u.h} and ${v.h}: $$\frac{${top(u)}}{${u.h}} = \pm\frac{${top(v)}}{${v.h}}$$${k1 * k2 > 1 ? raw` Multiply by ${lcm(u.h, v.h)}.` : ' The bottoms are the same, so they cancel.'}`,
        'Use the plus sign', raw`$$${open(u, k1)}$$ $$= ${open(v, k2)}$$ $$${lineT(l1)}$$`,
        'Use the minus sign', raw`$$${open(u, k1)}$$ $$= ${open(v, -k2)}$$ $$${lineT(l2)}$$`,
        'Check the slopes', raw`The two bisectors are always perpendicular. The slopes are $${T(q(-l1[0], l1[1]))}$ and $${T(q(-l2[0], l2[1]))}$, and $$${T(q(-l1[0], l1[1]))} \cdot ${par(q(-l2[0], l2[1]))} = -1$$`);
    },
    '5g'({ legs, sx, sy, x, y, k }) {
      const [a, b] = legs.split(' ').map(Number);
      const h = Math.hypot(a, b);
      const [dx, dy] = [sx * a, sy * b];
      const [A, B] = [[x, y], [x + dx, y + dy]];
      const C = [B[0] + k * dx, B[1] + k * dy];
      return problem({ A, B, n: k * h },
        raw`The line segment directed from $A${pt(A)}$ to $B${pt(B)}$ is extended through $B$ ${k * h} units to $C$. Find the coordinates of point $C$.`,
        pair(...C.map(String)),
        'See how far B is from A', raw`From $A$ to $B$, $x$ changes by $${dx}$ and $y$ changes by $${dy}$: $$\sqrt{${sq(dx)} + ${sq(dy)}} = ${h}$$`,
        'Count the steps', raw`$$${k * h} \div ${h} = ${k}$$ So take that same step ${k} more times, starting at $B$.`,
        'Find C', raw`$$(${B[0]} + ${k}${pr(dx)}, ${B[1]} + ${k}${pr(dy)})$$ $$= ${pt(C)}$$`);
    },
    '5h'({ legs, s, c, x, y }) {
      const [a, t] = legs.split(' ').map(Number);
      const b = s * t;
      const h = Math.hypot(a, t);
      const m = q(b, a);
      const Y = sub(y, mul(m, x));
      const gap = sub(mul(b, Y), c);
      const d = div(Math.sign(size(gap)) < 0 ? mul(-1, gap) : gap, h);
      if (!size(gap) || d.d > 60 || size(d) > 40 || a * x + b * y === c) return null;
      return problem({ a, b, c, x, y },
        raw`Line $m$ passing through the point $(${x}, ${y})$ is perpendicular to the line $p$, whose equation is $${lineT([a, b, c])}$. How far is the $y$-intercept of $m$ from line $p$?`,
        number(S(d)),
        'Find the slope of m', raw`The slope of $p$ is $${T(q(-a, b))}$. Turn it over and change the sign: $$${T(m)}$$`,
        'Find the y-intercept of m', raw`$$${y} = ${T(m)}${pr(x)} + b$$ $$b = ${T(Y)}$$ The point is $(0, ${T(Y)})$.`,
        'Find the distance to p', raw`Use $\frac{|Ax + By - C|}{\sqrt{A^2 + B^2}}$: $$\frac{|${a}(0)${plusCo(b, Y)} - ${par(c)}|}{\sqrt{${a}^2 + ${sq(b)}}}$$ $$= ${T(size(gap) < 0 ? mul(-1, gap) : gap)} \div ${h} = ${T(d)}$$`);
    },
  },
  functions: {
    '3a'({ a, b, kind, c, n, op }) {
      const f = (x) => a * x + b;
      const [g, gT, put] = {
        line: [(x) => c - x, `${c} - x`, (x) => `${c} - ${par(x)}`],
        size: [(x) => Math.abs(c - x), `|${c} - x|`, (x) => `|${c} - ${par(x)}|`],
        square: [(x) => x * x - c, `x^2 - ${c}`, (x) => `${sq(x)} - ${c}`],
      }[kind];
      const [u, v] = [g(f(n)), f(g(n))];
      const total = op === 'plus' ? u + v : u - v;
      if (Math.max(Math.abs(u), Math.abs(v)) > 1000) return null;
      const fT = (x) => `${co(a, x)}${plus(b)}`;
      return problem({ a, b, kind, c, n, op },
        raw`If $f(x) = ${terms([a, 'x'], [b, ''])}$ and $g(x) = ${gT}$, find the value of $$g(f(${n})) ${op === 'plus' ? '+' : '-'} f(g(${n}))$$`,
        number(`${total}`),
        named(`Find g(f(${n})) from the inside out`), raw`Start with $f$: $$f(${n}) = ${fT(n)} = ${f(n)}$$ Put that into $g$: $$g(${f(n)}) = ${put(f(n))} = ${u}$$`,
        named(`Find f(g(${n})) from the inside out`), raw`This time $g$ is on the inside: $$g(${n}) = ${put(n)} = ${g(n)}$$ $$f(${g(n)}) = ${fT(g(n))} = ${v}$$`,
        op === 'plus' ? 'Add' : 'Subtract', raw`$$${u} ${op === 'plus' ? '+' : '-'} ${par(v)} = ${total}$$`);
    },
    '3b'({ a, b, low, high, n }) {
      const which = (x) => (x < low ? 0 : x <= high ? 1 : 2);
      const f = (x) => a[which(x)] * x + b[which(x)];
      const [u, v, w, z] = n.map(f);
      if (w === z || new Set(n.map(which)).size < 3 || new Set(a.map((x, i) => `${x} ${b[i]}`)).size < 3) return null;
      const value = q(u + v, w - z);
      if (value.d > 20) return null;
      const rule = (i) => terms([a[i], 'x'], [b[i], '']);
      const where = [`x < ${low}`, raw`${low} \le x \le ${high}`, `x > ${high}`];
      const say = (x) => raw`$${where[which(x)].replace('x', x)}$: $$f(${x}) = ${co(a[which(x)], x)}${b[which(x)] ? plus(b[which(x)]) : ''} = ${f(x)}$$`;
      return problem({ a, b, low, high, n },
        raw`If $$f(x) = \begin{cases} ${range(0, 2).map((i) => raw`${rule(i)} & \text{for } ${where[i]}`).join(raw` \\ `)} \end{cases}$$ find $$\frac{f(${n[0]}) + f(${n[1]})}{f(${n[2]}) - f(${n[3]})}$$`,
        number(S(value)),
        'Pick the rule for each number', raw`Look at which line the number fits, and use only that rule. ${n.map(say).join(' ')}`,
        'Put the values in', raw`$$\frac{${u} + ${par(v)}}{${w} - ${par(z)}} = \frac{${u + v}}{${w - z}}${value.d === Math.abs(w - z) && value.d > 1 && w > z ? '' : ` = ${T(value)}`}$$`);
    },
    '3c'({ a, b, c, h }) {
      const list = [a, 2 * a * h + b, a * h * h + b * h + c];
      const lead = (k) => (k === 1 ? '' : k);
      const inside = `(x${plus(h)})`;
      return problem({ a, b, c, h },
        raw`If $f(x) = ${poly([a, b, c])}$, find $f(x${plus(h)})$ in simplest form.`,
        expression(typed(poly(list)), { form: 'expanded' }),
        'Put it in for x', raw`Write $${inside}$ in every place that has $x$: $$${lead(a)}${inside}^2${b ? `${b < 0 ? ' - ' : ' + '}${lead(Math.abs(b))}${inside}` : ''}${c ? plus(c) : ''}$$`,
        'Multiply out', raw`$${inside}^2 = ${poly([1, 2 * h, h * h])}$, so $$${terms([a, 'x^2'], [2 * a * h, 'x'], [a * h * h, ''], [b, 'x'], [b * h, ''], [c, ''])}$$`,
        'Combine like terms', raw`$$${poly(list)}$$`,
        'Check with a number', raw`Put 0 in for $x$. $f(${h}) = ${lead(a)}${pr(h)}^2${b ? plusCo(b, h) : ''}${c ? plus(c) : ''} = ${list[2]}$, and the answer gives $${list[2]}$ too.`);
    },
    '3d'({ a, h, k }) {
      const [b, c] = [-2 * a * h, a * h * h + k];
      if (Math.abs(c) > 100) return null;
      const up$ = a > 0;
      return problem({ a, b, c },
        raw`Find the range of the function $f$, if $f(x) = ${poly([a, b, c])}$.`,
        interval(`y ${up$ ? '≥' : '≤'} ${k}`),
        'See which way it opens', raw`The number in front of $x^2$ is ${up$ ? 'positive' : 'negative'}, so the graph opens ${up$ ? 'up' : 'down'}. The vertex is the ${up$ ? 'lowest' : 'highest'} point.`,
        'Find the vertex', raw`The vertex is at $x = -\frac{b}{2a}$: $$x = ${b ? raw`-\frac{${b}}{2${pr(a)}} = ${h}` : '0'}$$ $$f(${h}) = ${h ? `${co(a, h * h)}${b ? plusCo(b, h) : ''}${c ? plus(c) : ''} = ` : ''}${k}$$`,
        'Write the range', raw`The graph goes ${up$ ? 'up' : 'down'} forever from there: $$y ${up$ ? raw`\ge` : raw`\le`} ${k}$$`);
    },
    '3e'({ k, kind }) {
      const kk = k * k;
      const inside = { domain: `${kk} - x^2`, top: `${kk} - x^2`, outside: `x^2 - ${kk}`, range: `x^2 + ${kk}` }[kind];
      const answer = { domain: `-${k} ≤ x ≤ ${k}`, outside: `x ≤ -${k} or x ≥ ${k}`, range: `y ≥ ${k}`, top: `0 ≤ y ≤ ${k}` }[kind];
      const solution = {
        domain: ['See what is allowed', raw`You can't take the square root of a negative number: $$${kk} - x^2 \ge 0$$ $$x^2 \le ${kk}$$`,
          'Solve', raw`The numbers with a square of ${kk} or less go from $-${k}$ to ${k}: $$-${k} \le x \le ${k}$$`,
          'Check with numbers', raw`$x = 0$ gives $\sqrt{${kk}}$, which is fine. $x = ${k + 1}$ gives $\sqrt{${kk - (k + 1) ** 2}}$, which isn't a real number.`],
        outside: ['See what is allowed', raw`You can't take the square root of a negative number: $$x^2 - ${kk} \ge 0$$ $$x^2 \ge ${kk}$$`,
          'Solve', raw`The square is ${kk} or more when $x$ is far enough from 0, on either side: $$x \le -${k} \text{ or } x \ge ${k}$$`,
          'Check with numbers', raw`$x = ${-k - 1}$ gives $\sqrt{${(k + 1) ** 2 - kk}}$, which is fine. $x = 0$ gives $\sqrt{-${kk}}$, which isn't a real number.`],
        range: ['Find the smallest value', raw`$x^2$ is never less than 0. So the smallest number under the root is $0 + ${kk}$, when $x = 0$: $$\sqrt{${kk}} = ${k}$$`,
          'See how big it gets', raw`$x^2$ can be as big as you like, and so can the root. $$y \ge ${k}$$`],
        top: ['Find the smallest value', raw`A square root is never negative. It is 0 when $x = ${k}$ or $x = -${k}$.`,
          'Find the biggest value', raw`The number under the root is biggest when nothing is taken away, at $x = 0$: $$\sqrt{${kk}} = ${k}$$`,
          'Write the range', raw`$$0 \le y \le ${k}$$`],
      }[kind];
      return problem({ k, kind },
        raw`Find the ${kind === 'domain' || kind === 'outside' ? 'domain' : 'range'} of the function $f$, if $f(x) = \sqrt{${inside}}$.`,
        interval(answer), ...solution);
    },
    '3f'({ p, s, n }) {
      const [b, c] = [-(p + s), p * s + n];
      if (p === s || !b || !c) return null;
      return problem({ b, c, n },
        raw`If $f(x) = ${poly([1, b, c])}$, find all values of $x$ such that $f(x) = ${n}$.`,
        values(`${p}`, `${s}`),
        'Set it equal to the number', raw`$${n}$ is the value of the function, not $x$: $$${poly([1, b, c])} = ${n}$$`,
        'Put 0 on one side', raw`$$${poly([1, b, p * s])} = 0$$`,
        'Factor', raw`$$${factor(p)}${factor(s)} = 0$$ $$x = ${p} \text{ or } x = ${s}$$`,
        'Check', [p, s].map((x) => raw`$$f(${x}) = ${sq(x)}${plusCo(b, x)}${plus(c)} = ${n}$$`).join(' '));
    },
    '3g'({ m: big, b: top, d, sign }) {
      const m = sign === 'negative' ? -big : big;
      const b = q(top, d);
      const end = mul(b, m + 1);
      if (end.d > 1 || gcd(top, d) > 1) return null;
      return problem({ m, end: end.n },
        raw`$f(x) = mx + b$ is a linear function with a ${sign} slope. If $f(f(x)) = ${terms([m * m, 'x'], [end, ''])}$, find the $y$-intercept of $f(x)$.`,
        number(S(b)),
        'Put f inside itself', raw`$$f(f(x)) = m(mx + b) + b = m^2x + mb + b$$`,
        'Compare the x terms', raw`$m^2 = ${m * m}$, and the slope is ${sign}: $$m = ${m}$$`,
        'Compare the numbers at the end', raw`$$${m}b + b = ${end.n}$$ $$${times(m + 1, 'b')} = ${end.n}$$ $$b = ${T(b)}$$`,
        'Check', raw`$$${m}${pr(b)}${plus(b)} = ${end.n}$$`);
    },
    '3h'({ a, b, c }) {
      if (gcd(gcd(a, b), c) > 1) return null;
      const turn = Math.sign(a);
      const answer = over(plusFirst([turn * c, 'x'], [-turn * b, '']), `${Math.abs(a)}`);
      return problem({ a, b, c },
        raw`Find the inverse of $g$ if $$g(x) = \frac{${terms([a, 'x'], [b, ''])}}{${c}}$$`,
        expression(answer.text),
        'Trade x and y', raw`An inverse trades what goes in and what comes out: $$x = \frac{${terms([a, 'y'], [b, ''])}}{${c}}$$`,
        'Solve for y', raw`Undo one thing at a time: $$${times(c, 'x')} = ${terms([a, 'y'], [b, ''])}$$ $$${terms([c, 'x'], [-b, ''])} = ${times(a, 'y')}$$ $$y = ${answer.tex}$$`,
        'Check with a number', raw`$g(${c}) = ${T(q(a * c + b, c))}$. Put that into the answer: $$\frac{${plusFirst([turn * (a * c + b), ''], [-turn * b, ''])}}{${Math.abs(a)}} = ${c}$$ It goes back to ${c}.`);
    },
    '4a'({ a, b, c }) {
      const k = q(b * (c - 1), a - 1);
      if (a === c) return null;
      return problem({ a, b, c },
        raw`Let $f(x) = ${terms([a, 'x'], [b, ''])}$ and $g(x) = ${times(c, 'x')} + k$. Determine $k$ so that $(f \circ g)(x) = (g \circ f)(x)$.`,
        number(S(k)),
        'Find f(g(x))', raw`Put $g$ into $f$: $$${a === -1 ? '-' : a}(${times(c, 'x')} + k)${plus(b)} = ${terms([a * c, 'x'], [a, 'k'], [b, ''])}$$`,
        'Find g(f(x))', raw`Put $f$ into $g$: $$${c === -1 ? '-' : c}(${terms([a, 'x'], [b, ''])}) + k = ${terms([a * c, 'x'], [b * c, ''], [1, 'k'])}$$`,
        'Set them equal', raw`The $x$ terms are the same: $$${terms([a, 'k'], [b, ''])} = ${terms([b * c, ''], [1, 'k'])}$$ $$${times(a - 1, 'k')} = ${b * c - b}$$ $$k = ${T(k)}$$`,
        'Check at x = 0', raw`$g(0) = ${T(k)}$ and $f(0) = ${b}$. $$f(${T(k)}) = ${co(a, k)}${plus(b)} = ${T(add(mul(a, k), b))}$$ $$g(${b}) = ${co(c, b)}${plus(k)} = ${T(add(b * c, k))}$$`);
    },
    '4b'({ p, q: t, m, n, u, v }) {
      if (p === u && t === v) return null;
      const [r1, s] = [m * p, m * t + n];
      const [A, B] = [m * u, m * v + n];
      return problem({ p, t, r: r1, s, u, v },
        raw`If $f(${terms([p, 'x'], [t, ''])}) = ${terms([r1, 'x'], [s, ''])}$, find $f(${terms([u, 'x'], [v, ''])})$.`,
        expression(typed(terms([A, 'x'], [B, '']))),
        'Give the inside a name', raw`Let $t = ${terms([p, 'x'], [t, ''])}$. Solve for $x$: $$x = \frac{${terms([1, 't'], [-t, ''])}}{${p}}$$`,
        'Find f(t)', raw`Put that into the rule: $$f(t) = ${r1} \cdot \frac{${terms([1, 't'], [-t, ''])}}{${p}}${s ? plus(s) : ''}$$ $$f(t) = ${terms([m, 't'], [-m * t, ''])}${s ? plus(s) : ''} = ${terms([m, 't'], [n, ''])}$$`,
        'Put in the new inside', raw`$$${m === 1 ? '' : m === -1 ? '-' : m}(${terms([u, 'x'], [v, ''])})${n ? plus(n) : ''} = ${terms([A, 'x'], [B, ''])}$$`,
        'Check with the first rule', raw`$$${m === 1 ? '' : m === -1 ? '-' : m}(${terms([p, 'x'], [t, ''])})${n ? plus(n) : ''} = ${terms([r1, 'x'], [s, ''])}$$`);
    },
    '4c'({ a, b, c, d }) {
      if (a * d === b * c || gcd(gcd(a, b), gcd(c, d)) > 1) return null;
      const answer = over(plusFirst([-d, 'x'], [b, '']), terms([c, 'x'], [-a, '']));
      const x = range(1, 30).find((n) => c * n + d && c * (a * n + b) - a * (c * n + d));
      const y = q(a * x + b, c * x + d);
      return problem({ a, b, c, d },
        raw`Find the inverse of the function $f$, if $f(x) = \dfrac{${terms([a, 'x'], [b, ''])}}{${terms([c, 'x'], [d, ''])}}$.`,
        expression(answer.text),
        'Trade x and y', raw`$$x = \frac{${terms([a, 'y'], [b, ''])}}{${terms([c, 'y'], [d, ''])}}$$`,
        'Multiply by the bottom', raw`$$x(${terms([c, 'y'], [d, ''])}) = ${terms([a, 'y'], [b, ''])}$$ $$${terms([c, 'xy'], [d, 'x'])} = ${terms([a, 'y'], [b, ''])}$$`,
        'Put the y terms on one side', raw`$$${terms([c, 'xy'], [-a, 'y'])} = ${plusFirst([-d, 'x'], [b, ''])}$$ $$y(${terms([c, 'x'], [-a, ''])}) = ${plusFirst([-d, 'x'], [b, ''])}$$`,
        'Divide', raw`$$f^{-1}(x) = ${answer.tex}$$`,
        'Check with a number', raw`$f(${x}) = ${T(y)}$. In the answer, $x = ${T(y)}$ gives $$${T(add(mul(-d, y), b))} \div ${par(sub(mul(c, y), a))} = ${x}$$`);
    },
    '4d'({ order, n, signs }) {
      if (new Set(signs).size < 2) return null;
      const f = (x) => order[x - 1];
      const back = (x) => order.indexOf(x) + 1;
      const name = (s) => (s > 0 ? 'f' : 'f^{-1}');
      let now = n;
      const lines = [...signs].reverse().map((s) => {
        const from = now;
        now = s > 0 ? f(now) : back(now);
        return s > 0 ? raw`$$f(${from}) = ${now}$$` : raw`$$f^{-1}(${from}) = ${now} \text{, because } f(${now}) = ${from}$$`;
      });
      return problem({ order, n, signs },
        raw`$f(x)$ has a domain of the natural numbers 1 through 6 and obeys this chart: $$\begin{array}{c|cccccc} x & 1 & 2 & 3 & 4 & 5 & 6 \\ \hline f(x) & ${order.join(' & ')} \end{array}$$ $f^{-1}(x)$ is the inverse function of $f(x)$. Find $$${signs.map((s) => `${name(s)}(`).join('')}${n}${')'.repeat(signs.length)}$$`,
        number(`${now}`),
        'Learn to read the chart', raw`For $f$, find the number in the top row and read below it. For $f^{-1}$, find the number in the bottom row and read above it.`,
        'Work from the inside out', lines.join(' '),
        'Write the answer', raw`The last value is ${now}.`);
    },
    '4e'({ a, b, c, x1, x2 }) {
      const f = (x) => a * x * x + b * x + c;
      if (x1 === x2 || Math.abs(f(x1)) > 99 || Math.abs(f(x2)) > 99) return null;
      const list = [[x1, f(x1)], [x2, f(x2)], [0, c]];
      const eq = ([x, y]) => { const g = Math.abs(x); return [(x * x) / g, x / g, (y - c) / g]; };
      const [one, two] = [eq(list[0]), eq(list[1])];
      const sign = one[1] === two[1] ? -1 : 1;
      const ab = ([u, v]) => terms([u, 'a'], [v, 'b']);
      const say = ([x, y], l) => raw`$${pt([x, y])}$: $$${terms([x * x, 'a'], [x, 'b'])}${plus(c)} = ${y}$$ $$${terms([x * x, 'a'], [x, 'b'])} = ${y - c}$$${Math.abs(x) > 1 ? raw` Divide by ${Math.abs(x)}: $$${ab(l)} = ${l[2]}$$` : ''}`;
      return problem({ points: list },
        raw`From the general form $f(x) = ax^2 + bx + c$, find the ordered triple $(a, b, c)$ of the quadratic function whose graph contains the points $${pt(list[0])}$, $${pt(list[1])}$ and $${pt(list[2])}$.`,
        pair(...[a, b, c].map(String)),
        'Start with x = 0', raw`At $(0, ${c})$ the other terms are 0, so $c = ${c}$.`,
        'Put in the other two points', `${say(list[0], one)} ${say(list[1], two)}`,
        'Solve the two equations together', raw`${sign > 0 ? 'Add' : 'Subtract'} them, and $b$ goes away: $$${times(one[0] + sign * two[0], 'a')} = ${one[2] + sign * two[2]}$$ $$a = ${a}$$ Put it back into $${ab(one)} = ${one[2]}$: $$b = ${b}$$`,
        'Write the triple', raw`$$(${a}, ${b}, ${c})$$`);
    },
    '4f'({ a, b, c, d }) {
      if (new Set([a, b, c, d]).size < 4) return null;
      const out = [-b, -c, -d].sort(byNumber);
      const x = (n) => `x${plus(n)}`;
      return problem({ a, b, c, d },
        raw`Find the domain of $f$, if $$f(x) = \frac{${x(a)}}{${x(b)}} \div \frac{${x(c)}}{${x(d)}}$$`,
        interval(`x ≠ ${out.join(', ')}`, { show: `all real numbers except ${listed(out)}` }),
        'Look at the bottoms', raw`A bottom can't be 0. $${x(b)}$ is 0 at $x = ${-b}$, and $${x(d)}$ is 0 at $x = ${-d}$.`,
        'Look at what you divide by', raw`You can't divide by 0 either. The second fraction is 0 when its top is 0. $${x(c)}$ is 0 at $x = ${-c}$.`,
        'Write the domain', raw`$x$ can be any real number except ${listed(out.map((n) => `$${n}$`))}. The top of the first fraction, $${x(a)}$, can be 0. Then $f(x)$ is just 0.`);
    },
    '4g'({ a, c, n, A }) {
      const v = a * (A + c * n) + A;
      return problem({ a, c, n, v },
        raw`Given $f(x) = ${times(a, 'x')} + A$, $g(x) = A ${c < 0 ? '-' : '+'} ${times(Math.abs(c), 'x')}$ and $f(g(${n})) = ${v}$, find $A$.`,
        number(`${A}`),
        named(`Find g(${n})`), raw`$$g(${n}) = A${plusCo(c, n)} = A${plus(c * n)}$$`,
        'Put it into f', raw`$$${a === 1 ? '' : a}(A${plus(c * n)}) + A = ${v}$$ $$${terms([a, 'A'], [a * c * n, ''], [1, 'A'])} = ${v}$$`,
        'Solve for A', raw`$$${times(a + 1, 'A')} = ${v - a * c * n}$$ $$A = ${A}$$`,
        'Check', raw`$$g(${n}) = ${A}${plus(c * n)} = ${A + c * n}$$ $$f(${A + c * n}) = ${co(a, A + c * n)}${plus(A)} = ${v}$$`);
    },
    '4h'({ p, s, h, u, v }) {
      if (u > h || v <= h || !u) return null;
      const a = q(s - p * u, u * u + v);
      if (!a.n || a.d > 12) return null;
      const first = add(mul(a, u * u), p * u);
      return problem({ p, s, h, u, v },
        raw`Consider the function $$f(x) = \begin{cases} ax^2${plus(p).replace(/([+-]) 1$/, '$1 ')}x, & x \le ${h} \\ ${s} - ax, & x > ${h} \end{cases}$$ Find the value of $a$, if $f(${u}) = f(${v})$.`,
        number(S(a)),
        named(`Find f(${u})`), raw`$${u} \le ${h}$, so use the first rule: $$a${pr(u)}^2${plusCo(p, u)} = ${terms([u * u, 'a'], [p * u, ''])}$$`,
        `Find f(${v})`, raw`$${v} > ${h}$, so use the second rule: $$${s} - a${pr(v)} = ${s} - ${times(v, 'a')}$$`,
        'Set them equal', raw`$$${terms([u * u, 'a'], [p * u, ''])} = ${s} - ${times(v, 'a')}$$ $$${times(u * u + v, 'a')} = ${s - p * u}$$ $$a = ${T(a)}$$`,
        'Check', raw`$$${u * u === 1 ? T(a) : `${u * u}${pr(a)}`}${plus(p * u)} = ${T(first)}$$ $$${s} - ${v === 1 ? par(a) : `${v}${pr(a)}`} = ${T(sub(s, mul(a, v)))}$$`);
    },
    '5a'({ p, q: t, a, b, c, ask }) {
      const list = [a * p * p, 2 * a * p * t + b * p, a * t * t + b * t + c];
      if (list.some((n) => Math.abs(n) > 200)) return null;
      const answer = ask === 'product' ? a * b * c : a + b + c;
      const inside = `(${terms([p, 'x'], [t, ''])})`;
      const front = (n) => (n === 1 ? '' : n === -1 ? '-' : n);
      return problem({ p, t, list, ask },
        raw`$f(${terms([p, 'x'], [t, ''])}) = ${poly(list)}$ and $f(x) = ax^2 + bx + c$. Find the numerical value of $${ask === 'product' ? 'abc' : 'a + b + c'}$.`,
        number(`${answer}`),
        'Put the inside into f', raw`$$a${inside}^2 + b${inside} + c$$ $$${terms([p * p, 'ax^2'], [2 * p * t, 'ax'], [t * t, 'a'])}$$ $$+ ${terms([p, 'bx'], [t, 'b'])} + c$$`,
        'Compare the x² terms', raw`$$${p * p}a = ${list[0]}$$ $$a = ${a}$$`,
        'Compare the x terms', raw`$$${2 * p * t}${pr(a)} + ${p}b = ${list[1]}$$ $$${p}b = ${p * b}$$ $$b = ${b}$$`,
        'Compare the numbers at the end', raw`$$${co(t * t, a)}${plusCo(t, b)} + c = ${list[2]}$$ $$c = ${c}$$ So $f(x) = ${front(a)}x^2${plus(b).replace(/([+-]) 1$/, '$1 ')}x${plus(c)}$.`,
        ask === 'product' ? 'Multiply' : 'Add', ask === 'product' ? raw`$$${a}${pr(b)}${pr(c)} = ${answer}$$` : raw`$$${a}${plus(b)}${plus(c)} = ${answer}$$ This is also $f(1)$.`);
    },
    '5b'({ m, n, v, j }) {
      if (v === j) return null;
      const k = v * j;
      const [A, B] = [n * v, n * j];
      const value = q(m * B - A, m * m - 1);
      if (!value.n || value.d > 8) return null;
      const other = div(sub(A, value), m);
      return problem({ m, n, v, k },
        raw`Let $f$ be a real-valued function such that $$f(x) + ${m}f\left(\tfrac{${k}}{x}\right) = ${times(n, 'x')}$$ Find $f(${v})$ in simplest form.`,
        number(S(value)),
        `Put in x = ${v}`, raw`$$f(${v}) + ${m}f(${j}) = ${A}$$`,
        `Put in x = ${j}`, raw`This gives the same two values, because $\tfrac{${k}}{${j}} = ${v}$: $$f(${j}) + ${m}f(${v}) = ${B}$$`,
        `Get rid of f(${j})`, raw`Multiply the second equation by ${m}: $$${m}f(${j}) + ${m * m}f(${v}) = ${m * B}$$ Subtract the first equation: $$${m * m - 1}f(${v}) = ${m * B - A}$$ $$f(${v}) = ${T(value)}$$`,
        'Check', raw`The first equation gives $f(${j}) = ${T(other)}$. In the second one: $$${T(other)} + ${m}${pr(value)} = ${B}$$`);
    },
    '5c'({ m, c, a, N }) {
      if (gcd(m, c) > 1) return null;
      const step = q(c, m);
      const answer = add(a, mul(N - 1, step));
      return problem({ m, c, a, N },
        raw`If $$f(n + 1) = \frac{${m}f(n)${plus(c)}}{${m}}$$ and $f(1) = ${a}$, find $f(${N})$.`,
        number(S(answer)),
        'Split the fraction', raw`Divide each term on top by ${m}: $$f(n + 1) = f(n)${plus(step)}$$ So every value is the one before it, ${c > 0 ? 'plus' : 'minus'} $${T(c > 0 ? step : mul(-1, step))}$.`,
        'Find the first few', raw`$$f(2) = ${a}${plus(step)} = ${T(add(a, step))}$$ $$f(3) = ${T(add(a, step))}${plus(step)} = ${T(add(a, mul(2, step)))}$$`,
        'Count the steps', raw`From $f(1)$ to $f(${N})$ there are ${N - 1} steps: $$${a} + ${N - 1}${pr(step)}$$ $$= ${a}${plus(mul(N - 1, step))} = ${T(answer)}$$`);
    },
    '5d'({ p, t, w, s }) {
      const k = -s * w;
      const [b, c] = [-(p + t), p * t];
      const inside = b * b - 4 * (c - w);
      const r1 = Math.sqrt(inside);
      if (k <= 0 || inside <= 0 || !Number.isInteger(r1)) return null;
      const [u, v] = [(-b - r1) / 2, (-b + r1) / 2];
      const out = [p, t, u, v].sort(byNumber);
      if (new Set(out).size < 4) return null;
      return problem({ k, b, c, s },
        raw`If $f(x) = \dfrac{${k}}{${poly([1, b, c])}}$ and $g(x) = \dfrac{1}{x${plus(s)}}$, find the domain of $(g \circ f)(x)$.`,
        interval(`x ≠ ${out.join(', ')}`, { show: `all real numbers except ${listed(out)}` }),
        'Find where f has no value', raw`$$${poly([1, b, c])} = 0$$ $$${factor(p)}${factor(t)} = 0$$ So $x$ can't be $${p}$ or $${t}$.`,
        'Find what g can’t take', raw`$g$ has a 0 on the bottom when $${-s}$ goes in. So $f(x)$ can't be $${-s}$: $$\frac{${k}}{${poly([1, b, c])}} = ${-s}$$ $$${poly([1, b, c])} = ${w}$$`,
        'Solve it', raw`$$${poly([1, b, c - w])} = 0$$ $$${factor(u)}${factor(v)} = 0$$ So $x$ can't be $${u}$ or $${v}$.`,
        'Write the domain', raw`$x$ can be any real number except ${listed(out.map((n) => `$${n}$`))}.`);
    },
    '5e'({ p, q: t, m, n, v }) {
      if (p === t || gcd(p, t) > 1) return null;
      const [c, d] = [(p - t) * m, (p + t) * n + t * m];
      const w = 1 - v;
      const [A, B] = [c * v + d, c * w + d];
      const value = m * v + n;
      const one = (k, x) => `${k === 1 ? '' : k}f(${x})`;
      const P = p * p - t * t;
      return problem({ p, t, c, d, v },
        raw`Suppose that $f(x)$ is a linear function such that $$${one(p, 'x')} + ${one(t, '1 - x')} = ${terms([c, 'x'], [d, ''])}$$ for every real number $x$. What is the value of $f(${v})$?`,
        number(`${value}`),
        named(`Put in x = ${v}`), raw`$1 - ${par(v)} = ${w}$: $$${one(p, v)} + ${one(t, w)} = ${A}$$`,
        named(`Put in x = ${w}`), raw`$1 - ${par(w)} = ${v}$, so the same two values come back: $$${one(p, w)} + ${one(t, v)} = ${B}$$`,
        named(`Get rid of f(${w})`), raw`${p > 1 ? `Multiply the first equation by ${p}${t > 1 ? ` and the second by ${t}` : ''}` : `Multiply the second equation by ${t}`}, and subtract: $$${times(p * p - t * t, `f(${v})`)} = ${p * A} - ${par(t * B)} = ${p * A - t * B}$$`,
        'Divide', raw`$$f(${v}) = ${p * A - t * B} \div ${par(P)} = ${value}$$`);
    },
    '5f'({ h, k, side: way }) {
      const [b, c] = [-2 * h, h * h + k];
      const up$ = way === 'up';
      const rt = raw`\sqrt{${terms([1, 'x'], [-k, ''])}}`;
      const answer = up$ ? `${rt}${plus(h)}` : `${h} - ${rt}`;
      return problem({ b, c, way },
        raw`Find the inverse function for the part of $f(x) = ${poly([1, b, c])}$ where $f(x)$ is ${up$ ? 'increasing' : 'decreasing'} as $x$ increases.`,
        expression(typed(answer)),
        'Find the vertex', raw`Complete the square. Half of $${b}$ is $${b / 2}$, and its square is ${h * h}: $$f(x) = (x${plus(-h)})^2${plus(k)}$$ The graph goes down until $x = ${h}$ and up after it. So this part has $x ${up$ ? raw`\ge` : raw`\le`} ${h}$.`,
        'Trade x and y', raw`$$x = (y${plus(-h)})^2${plus(k)}$$ $$${terms([1, 'x'], [-k, ''])} = (y${plus(-h)})^2$$`,
        'Pick the right root', raw`Now $y ${up$ ? raw`\ge` : raw`\le`} ${h}$, so $y${plus(-h)}$ is ${up$ ? 'not negative. Use the plus sign' : 'not positive. Use the minus sign'}: $$y${plus(-h)} = ${up$ ? '' : '-'}${rt}$$ $$y = ${answer}$$`,
        'Check with a number', raw`$f(${up$ ? h + 2 : h - 2}) = ${4 + k}$. In the answer, $x = ${4 + k}$ gives $$${up$ ? raw`\sqrt{4}${plus(h)} = ${h + 2}` : raw`${h} - \sqrt{4} = ${h - 2}`}$$`);
    },
    '5g'({ p, q: t, kind, ask }) {
      const [low, high] = kind === 'minus' ? [t - p * p, t] : [-t, p * p - t];
      const inside = kind === 'minus' ? `${t} - x` : `x${plus(t)}`;
      return problem({ p, t, kind, ask },
        raw`Let $f(x) = \sqrt{${p} - \sqrt{${inside}}}$. ${ask === 'count' ? 'How many integers are in the domain of $f(x)$?' : 'Find the domain of $f(x)$.'}`,
        ask === 'count' ? number(`${high - low + 1}`) : interval(`${low} ≤ x ≤ ${high}`),
        'Look at the inside root', raw`The number under it can't be negative: $$${inside} \ge 0$$ $$x ${kind === 'minus' ? raw`\le ${high}` : raw`\ge ${low}`}$$`,
        'Look at the outside root', raw`$$${p} - \sqrt{${inside}} \ge 0$$ $$\sqrt{${inside}} \le ${p}$$ Neither side is negative, so you can square both: $$${inside} \le ${p * p}$$ $$x ${kind === 'minus' ? raw`\ge ${low}` : raw`\le ${high}`}$$`,
        ...(ask === 'count'
          ? ['Count the integers', raw`$x$ goes from $${low}$ to $${high}$, and both ends count: $$${high} - ${par(low)} + 1 = ${high - low + 1}$$`]
          : ['Put both together', raw`$$${low} \le x \le ${high}$$`,
            'Check the ends', raw`At $x = ${kind === 'minus' ? low : high}$ the inside root is $\sqrt{${p * p}} = ${p}$, so $f(x) = 0$. At $x = ${kind === 'minus' ? high : low}$ the inside root is 0. Both are fine.`]));
    },
    '5h'({ m, c, s, a, N }) {
      const first = (m - 1) * a + c;
      const answer = first * m ** (N - s);
      if (!first || Math.abs(answer) > 9999999) return null;
      const f = [a];
      for (let i = 0; i < 2; i += 1) f.push(m * f.at(-1) + c);
      return problem({ m, c, s, a, N },
        raw`If $f(n) = ${m}f(n - 1)${plus(c)}$ and $f(${s}) = ${a}$, find the value of $f(${N + 1}) - f(${N})$.`,
        number(`${answer}`),
        'Find the next two values', raw`$$f(${s + 1}) = ${m}${pr(a)}${plus(c)} = ${f[1]}$$ $$f(${s + 2}) = ${m}${pr(f[1])}${plus(c)} = ${f[2]}$$`,
        'Look at the gaps', raw`$$f(${s + 1}) - f(${s}) = ${f[1]} - ${par(a)} = ${first}$$ $$f(${s + 2}) - f(${s + 1}) = ${f[2]} - ${par(f[1])} = ${first * m}$$ The $${plus(c).trim()}$ cancels when you subtract. So each gap is ${m} times the one before it.`,
        'Jump to the gap you need', raw`From the first gap to $f(${N + 1}) - f(${N})$ there are $${N} - ${s} = ${N - s}$ steps: $$${first} \cdot ${m}^${N - s > 9 ? `{${N - s}}` : N - s} = ${answer}$$`);
    },
  },
  'trig-mechanics': {
    '3a'({ kind, side: s, angle }, r) {
      const [x, text, units, setup] = {
        shadow: [s * tan(angle), raw`A ${r.pick(['tree', 'building', 'tower'])} casts a shadow ${s} feet long when the angle of elevation to the sun is ${angle}°. How tall is it? Give the answer to the nearest tenth of a foot.`, FEET,
          ['The height is across from the angle, and the shadow is next to it. That is the tangent', raw`\tan ${angle}° = \frac{h}{${s}}`, raw`h = ${s}\tan ${angle}°`]],
        rocket: [s * 100 * sin(angle), raw`A rocket is fired at sea level and climbs at a constant angle of ${angle}° through a distance of ${commas(s * 100)} feet. Find its altitude to the nearest foot.`, FEET,
          ['The altitude is across from the angle, and the path is the hypotenuse. That is the sine', raw`\sin ${angle}° = \frac{h}{${s * 100}}`, raw`h = ${s * 100}\sin ${angle}°`]],
        kite: [s * cos(angle), raw`A kite is flying on ${s} feet of straight string. The string makes an angle of ${angle}° with the level ground. How far along the ground is it from the end of the string to the point right under the kite? Give the answer to the nearest tenth of a foot.`, FEET,
          ['The ground is next to the angle, and the string is the hypotenuse. That is the cosine', raw`\cos ${angle}° = \frac{x}{${s}}`, raw`x = ${s}\cos ${angle}°`]],
        cable: [s / sin(angle), raw`A straight cable goes from the top of a pole ${s} feet tall to the level ground. It makes an angle of ${angle}° with the ground. How long is the cable? Give the answer to the nearest tenth of a foot.`, FEET,
          ['The pole is across from the angle, and the cable is the hypotenuse. That is the sine', raw`\sin ${angle}° = \frac{${s}}{x}`, raw`x = \frac{${s}}{\sin ${angle}°}`]],
      }[kind];
      const places = kind === 'rocket' ? 0 : 1;
      if (!safeToRound(x, places)) return null;
      return problem({ kind, s, angle }, text, rounded(x, places, units),
        'Draw a right triangle', raw`${setup[0]}: $$${setup[1]}$$`,
        'Solve', raw`$$${setup[2]} \approx ${x.toFixed(places + 2)}$$`,
        'Round', raw`To the nearest ${places ? 'tenth' : 'foot'}, that is ${places ? x.toFixed(places) : commas(Math.round(x))} feet.`);
    },
    '3b'({ p, q: t, have, want }) {
      if (have === want || gcd(p, t) > 1 || (have !== 'tan' && p >= t)) return null;
      const third = have === 'tan' ? p * p + t * t : t * t - p * p;
      if (Number.isInteger(Math.sqrt(third))) return null;
      const sides = { sin: { opp: p, hyp: t }, cos: { adj: p, hyp: t }, tan: { opp: p, adj: t } }[have];
      const gone = ['opp', 'adj', 'hyp'].find((k) => !sides[k]);
      const [top, bottom] = { sin: ['opp', 'hyp'], cos: ['adj', 'hyp'], tan: ['opp', 'adj'] }[want];
      const value = gone === top ? exact(third, q(1, sides[bottom])) : exact(third, q(sides[top], third));
      const words = { opp: 'the side across from $A$', adj: 'the side next to $A$', hyp: 'the hypotenuse' };
      const name = { sin: 'Sine', cos: 'Cosine', tan: 'Tangent' };
      const over$ = { sin: 'across over hypotenuse', cos: 'next to over hypotenuse', tan: 'across over next to' };
      const third$ = root(third);
      return problem({ p, t, have, want },
        raw`In a right triangle, $A$ is an acute angle and $\${have} A = \frac{${p}}{${t}}$. Find $\${want} A$ in simplest radical form.`.replaceAll('$\\${have}', `$\\${have}`).replaceAll('$\\${want}', `$\\${want}`),
        value.answer,
        'Draw the triangle', raw`${name[have]} is ${over$[have]}. Let ${Object.entries(sides).map(([k, n]) => `${words[k]} be ${n}`).join(' and ')}.`,
        'Find the third side', raw`Use the Pythagorean Theorem for ${words[gone]}: $$\sqrt{${gone === 'hyp' ? `${p}^2 + ${t}^2` : `${t}^2 - ${p}^2`}} = ${third$.tex === `\\sqrt{${third}}` ? third$.tex : raw`\sqrt{${third}} = ${third$.tex}`}$$`,
        `Write the ${name[want].toLowerCase()}`, raw`${name[want]} is ${over$[want]}: $$\${want} A = \frac{${gone === top ? third$.tex : sides[top]}}{${gone === top ? sides[bottom] : third$.tex}}${gone === top && value.tex === `\\tfrac{${third$.tex}}{${sides[bottom]}}` ? '' : ` = ${value.tex}`}$$`.replace('$$\\${want}', `$$$$\\${want}`));
    },
    '3c'({ a, b, ask }) {
      if (b >= 2 * a || a === b) return null;
      const base = deg(Math.acos(b / 2 / a));
      const x = ask === 'base' ? base : 180 - 2 * base;
      if (!safeToRound(x)) return null;
      return problem({ a, b, ask },
        raw`The lengths of the sides of an isosceles triangle are ${a}, ${a} and ${b}. To the nearest degree, find the measure of ${ask === 'base' ? 'a base angle' : 'the angle between the two equal sides'}.`,
        degrees(x.toFixed(0)),
        'Split it in half', raw`The line from the top to the middle of the base makes two right triangles. Each one has a hypotenuse of ${a} and a base of $$${b} \div 2 = ${b / 2}$$`,
        ask === 'base' ? 'Use cosine' : 'Use sine', ask === 'base'
          ? raw`The short side is next to the base angle: $$\cos B = \frac{${b / 2}}{${a}}$$ $$B \approx ${base.toFixed(2)}°$$`
          : raw`The short side is across from half of the top angle: $$\sin\left(\tfrac12 T\right) = \frac{${b / 2}}{${a}}$$ $$\tfrac12 T \approx ${(x / 2).toFixed(2)}°$$`,
        ...(ask === 'base' ? [] : ['Double it', raw`$$T \approx 2(${(x / 2).toFixed(2)}°)$$`]),
        'Round', raw`To the nearest degree, it is ${x.toFixed(0)}°.`);
    },
    '3d'({ d, angle }, r) {
      const [up$, slant] = [d * tan(angle), d / cos(angle)];
      if (!safeToRound(up$ + slant, 1)) return null;
      const thing = r.pick(['tree', 'pole']);
      return problem({ d, angle },
        raw`A ${thing} snapped in high winds and bent over so that its top made an angle of ${angle}° with the ground. If the top touched the level ground ${d} feet from the center of its base, how tall was the ${thing} before it snapped and bent over? Give the answer to the nearest tenth of a foot.`,
        rounded(up$ + slant, 1, FEET),
        'Draw a right triangle', raw`The part that is still standing is one leg, the ground is the other leg, and the part that bent over is the hypotenuse.`,
        'Find the part that is standing', raw`It is across from the angle: $$${d}\tan ${angle}° \approx ${about(up$)}$$`,
        'Find the part that bent over', raw`It is the hypotenuse, and the ground is next to the angle: $$\frac{${d}}{\cos ${angle}°} \approx ${about(slant)}$$`,
        'Add', raw`$$${about(up$)} + ${about(slant)} = ${about(tidy(up$, 4) + tidy(slant, 4))}$$ To the nearest tenth, that is ${(up$ + slant).toFixed(1)} feet.`);
    },
    '3e'({ a, b, c, d, op }) {
      if (gcd(a, b) > 1 || gcd(c, d) > 1 || b === d) return null;
      const [A, B] = [(180 * a) / b, (180 * c) / d];
      const s = op === 'plus' ? 1 : -1;
      const pi = (n, m) => raw`${n < 0 ? '-' : ''}\frac{${Math.abs(n) === 1 ? '' : Math.abs(n)}\pi}{${m}}`;
      return problem({ a, b, c, d, op },
        raw`If $A = ${pi(a, b)}$ radians and $B = ${pi(c, d)}$ radians, express $A ${s > 0 ? '+' : '-'} B$ in degrees.`,
        degrees(`${A + s * B}`),
        'Use 180° for π', raw`$\pi$ radians is half of a turn, which is 180°.`,
        'Change A', raw`$$${T(q(a, b))} \cdot 180 = ${A}$$`,
        'Change B', raw`$$${T(q(c, d))} \cdot 180 = ${B}$$`,
        s > 0 ? 'Add' : 'Subtract', raw`$$${A} ${s > 0 ? '+' : '-'} ${par(B)} = ${A + s * B}$$`);
    },
    '3f'({ d, a, b }) {
      const [u, v] = [d * tan(a), d * tan(b)];
      if (!safeToRound(v - u) || b - a < 8) return null;
      return problem({ d, a, b },
        raw`Two buildings on level ground are ${d} feet apart. The angle of elevation from the bottom of one to the top of the second is ${a}°. The angle of elevation from the bottom of the second to the top of the first is ${b}°. How much higher is the taller building than the shorter? Give the answer to the nearest foot.`,
        rounded(v - u, 0, FEET),
        'Draw two right triangles', raw`They share the ground between the buildings, ${d} feet. Each building is across from its angle, so use the tangent.`,
        'Find the shorter building', raw`$$${d}\tan ${a}° \approx ${about(u)}$$`,
        'Find the taller building', raw`$$${d}\tan ${b}° \approx ${about(v)}$$`,
        'Subtract', raw`$$${about(v)} - ${about(u)} = ${about(tidy(v, 4) - tidy(u, 4))}$$ To the nearest foot, that is ${(v - u).toFixed(0)} feet.`);
    },
    '3g'({ p, q: t, k }) {
      if (gcd(p, t) > 1 || p === t) return null;
      const area = q(p * t * k * k, 2);
      const value = exact(p * p + t * t, k);
      const [u, v] = [times(p, 'x'), times(t, 'x')];
      return problem({ p, t, area: [area.n, area.d] },
        raw`Right triangle $ABC$ has its right angle at $C$. If $\tan A = ${t === 1 ? p : raw`\frac{${p}}{${t}}`}$ and the area of the triangle is $${T(area)}$ square units, find the length of $AB$. Give the exact answer.`,
        value.answer,
        'Name the legs', raw`Tangent is the leg across from $A$ over the leg next to it. So the legs are $${u}$ and $${v}$ for some number $x$.`,
        'Use the area', raw`The area is half of the legs multiplied: $$\tfrac12(${u})(${v}) = ${T(area)}$$ $$${times(q(p * t, 2), 'x^2')} = ${T(area)}$$ $$x^2 = ${k * k}$$ $$x = ${k}$$`,
        'Use the Pythagorean Theorem', raw`The legs are ${p * k} and ${t * k}: $$AB = \sqrt{${p * k}^2 + ${t * k}^2} = \sqrt{${(p * p + t * t) * k * k}}${k > 1 || value.tex !== `\\sqrt{${p * p + t * t}}` ? ` = ${value.tex}` : ''}$$`);
    },
    '3h'({ sides, flip, have, want }) {
      const [u, v, hyp] = sides.split(' ').map(Number);
      const [opp, adj] = flip === 'yes' ? [v, u] : [u, v];
      const ratio$ = { sin: [opp, hyp], cos: [adj, hyp], tan: [opp, adj] };
      const answer = { sin90: [adj, hyp], cos90: [opp, hyp], tan90: [adj, opp], cotsec: [hyp, opp], tancsc: [hyp, adj] }[want];
      const given$ = ratio$[have];
      if (answer.join() === given$.join()) return null;
      const f = ([a, b]) => T(q(a, b));
      const other = { sin90: 'sin', cos90: 'cos', tan90: 'tan' }[want];
      const ask = other ? `\\${other}(90° - A)` : want === 'cotsec' ? raw`(\cot A)(\sec A)` : raw`(\tan A)(\csc A)`;
      const missing = have === 'tan' ? ['hypotenuse', `${opp}^2 + ${adj}^2`, hyp] : have === 'sin' ? ['side next to $A$', `${hyp}^2 - ${opp}^2`, adj] : ['side across from $A$', `${hyp}^2 - ${adj}^2`, opp];
      const swap = { sin90: ['sin', 'cos', 'sine', 'cosine'], cos90: ['cos', 'sin', 'cosine', 'sine'], tan90: ['tan', 'cot', 'tangent', 'cotangent'] }[want];
      return problem({ opp, adj, hyp, have, want },
        `$\\${have} A = \\frac{${given$[0]}}{${given$[1]}}$ and $A$ is an acute angle. Find the value of $${ask}$.`,
        number(S(q(...answer))),
        'Find the third side', raw`Draw a right triangle with the two sides you know. The ${missing[0]} is $$\sqrt{${missing[1]}} = ${missing[2]}$$`,
        other ? 'Use the other acute angle' : 'Change to sides', other
          ? `$90° - A$ is the other acute angle of the triangle. The two legs trade jobs, so its ${swap[2]} is the ${swap[3]} of $A$: $$${ask} = \\${swap[1]} A = ${f(answer)}$$`
          : want === 'cotsec'
            ? raw`Cotangent is next to over across, and secant is hypotenuse over next to: $$\tfrac{${adj}}{${opp}} \cdot \tfrac{${hyp}}{${adj}} = ${f(answer)}$$ The side next to $A$ cancels.`
            : raw`Tangent is across over next to, and cosecant is hypotenuse over across: $$\tfrac{${opp}}{${adj}} \cdot \tfrac{${hyp}}{${opp}} = ${f(answer)}$$ The side across from $A$ cancels.`);
    },
    '4a'({ d, a, b }) {
      const h = d / (1 / tan(a) + 1 / tan(b));
      if (a === b || !safeToRound(h, 1)) return null;
      const [u, v] = [1 / tan(a), 1 / tan(b)];
      return problem({ d, a, b },
        raw`Two radar stations $P$ and $Q$ are ${commas(d)} yards apart on level ground. An object in the sky, right above the line between $P$ and $Q$, is at an angle of elevation of ${a} degrees from point $Q$ and at an angle of elevation of ${b} degrees from $P$. How far above the ground is the object? Give the answer to the nearest tenth of a yard.`,
        rounded(h, 1, ['yards', 'yd', 'yds']),
        'Draw two right triangles', raw`The height $h$ is a leg of both. It splits the ground into two parts.`,
        'Write each part with h', raw`$$\text{near } Q: \frac{h}{\tan ${a}°} \approx ${u.toFixed(6)}h$$ $$\text{near } P: \frac{h}{\tan ${b}°} \approx ${v.toFixed(6)}h$$`,
        'Add the parts', raw`Together they are the whole distance: $$${u.toFixed(6)}h + ${v.toFixed(6)}h = ${d}$$ $$${(tidy(u, 6) + tidy(v, 6)).toFixed(6)}h = ${d}$$`,
        'Divide', raw`$$h \approx ${h.toFixed(3)}$$ To the nearest tenth, that is ${h.toFixed(1)} yards.`);
    },
    '4b'({ d, a, drop }, r) {
      const b = a - drop;
      const [u, v] = [1 / tan(a), 1 / tan(b)];
      const h = d / (v - u);
      if (b < 12 || !safeToRound(h, 1)) return null;
      const thing = r.pick(['cliff', 'tower', 'hill', 'monument']);
      return problem({ d, a, b },
        raw`From a point on level ground, the angle of elevation to the top of a ${thing} is ${a}°. After moving ${d} feet farther straight away from it, the angle of elevation is ${b}°. How high is the top of the ${thing}? Give the answer to the nearest tenth of a foot.`,
        rounded(h, 1, FEET),
        'Draw two right triangles', raw`They both have the height $h$ as a leg, and the ground as the other leg.`,
        'Write each distance with h', raw`$$\text{first: } \frac{h}{\tan ${a}°} \approx ${u.toFixed(6)}h$$ $$\text{farther: } \frac{h}{\tan ${b}°} \approx ${v.toFixed(6)}h$$`,
        'Subtract', raw`The second distance is ${d} feet more: $$${v.toFixed(6)}h - ${u.toFixed(6)}h = ${d}$$ $$${(tidy(v, 6) - tidy(u, 6)).toFixed(6)}h = ${d}$$`,
        'Divide', raw`$$h \approx ${h.toFixed(2)}$$ To the nearest tenth, that is ${h.toFixed(1)} feet.`);
    },
    '4c'({ a, b, angle }) {
      const sq2 = a * a + b * b - 2 * a * b * cos(angle);
      const c = Math.sqrt(sq2);
      if (a === b || !safeToRound(c, 1)) return null;
      return problem({ a, b, angle },
        raw`To measure the distance between $A$ and $B$ on different sides of a lake, a surveyor measures from point $A$ to point $C$, and then from point $B$ to point $C$. If these distances are ${a} yards and ${b} yards, and the angle formed by $CA$ and $CB$ is ${angle}°, how far is it from $A$ to $B$? Round your answer to the nearest tenth of a yard.`,
        rounded(c, 1, ['yards', 'yd', 'yds']),
        'Pick the Law of Cosines', raw`You know two sides and the angle between them: $$c^2 = a^2 + b^2 - 2ab\cos C$$`,
        'Put in the numbers', raw`$$c^2 = ${a}^2 + ${b}^2 - 2(${a})(${b})\cos ${angle}°$$ $$c^2 \approx ${sq2.toFixed(3)}$$`,
        'Take the square root', raw`$$c \approx ${c.toFixed(3)}$$ To the nearest tenth, that is ${c.toFixed(1)} yards.`,
        'See if it makes sense', angle > 90 ? raw`The angle is more than 90°, so $AB$ is the longest side. A right angle would give $$\sqrt{${a * a + b * b}} \approx ${Math.sqrt(a * a + b * b).toFixed(1)}$$ and this is more.` : raw`The angle is less than 90°. A right angle would give $$\sqrt{${a * a + b * b}} \approx ${Math.sqrt(a * a + b * b).toFixed(1)}$$ and this is less.`);
    },
    '4d'({ h, down, up: above }) {
      const ground = h / tan(down);
      const rest = ground * tan(above);
      if (down === above || !safeToRound(h + rest, 1)) return null;
      return problem({ h, down, above },
        raw`From a window ${h} feet above the ground level, the angle of depression to the base of a building across the street is ${down}°. The angle of elevation from this window to the top of the building is ${above}°. To the nearest tenth of a foot, how tall is the building?`,
        rounded(h + rest, 1, FEET),
        'Draw a flat line from the window', raw`It cuts the building into two parts. The part below the line is ${h} feet, the same as the window.`,
        'Find the distance to the building', raw`In the lower triangle, ${h} is across from ${down}°: $$\frac{${h}}{\tan ${down}°} \approx ${about(ground)}$$`,
        'Find the part above the line', raw`In the upper triangle, that distance is next to ${above}°: $$${about(ground)}\tan ${above}° \approx ${about(rest)}$$`,
        'Add', raw`$$${h} + ${about(rest)} = ${about(h + tidy(rest, 4))}$$ To the nearest tenth, that is ${(h + rest).toFixed(1)} feet.`);
    },
    '4e'({ a, b, angle }) {
      const s = (b * sin(angle)) / a;
      const x = deg(Math.asin(s));
      if (b >= a || !safeToRound(x, 1)) return null;
      return problem({ a, b, angle },
        raw`In triangle $EFG$, $EG = ${a}$, $FG = ${b}$ and the measure of angle $F$ is ${angle}°. Find the measure of angle $E$ to the nearest tenth of a degree.`,
        rounded(x, 1, ['°', 'degrees']),
        'Match each side with its angle', raw`$EG$ is across from $F$, and $FG$ is across from $E$.`,
        'Use the Law of Sines', raw`$$\frac{\sin E}{${b}} = \frac{\sin ${angle}°}{${a}}$$ $$\sin E = \frac{${b}\sin ${angle}°}{${a}} \approx ${s.toFixed(5)}$$`,
        'Use inverse sine', raw`$$E \approx ${x.toFixed(3)}°$$ Another angle with the same sine is $180° - E$, but a triangle can't have two angles that are more than 90°.`,
        'Round', raw`To the nearest tenth, it is ${x.toFixed(1)}°.`);
    },
    '4f'({ r: R, p, q: t, t: time }, r) {
      const speed = q(60 * R * p, t * time);
      if (gcd(p, t) > 1 || speed.d > 1) return null;
      const arc = q(R * p, t);
      const thing = r.pick(['A bug is sitting', 'A toy car is sitting', 'A salt shaker is']);
      const what = thing.match(/bug|toy car|salt shaker/)[0];
      const turn = raw`\frac{${p === 1 ? '' : p}\pi}{${t}}`;
      return problem({ R, p, t, time },
        raw`${thing} ${R} cm from the center of a lazy Susan. Someone gives it a spin. It turns $${turn}$ radians in ${time} seconds. Find the exact speed of the ${what} in cm per minute.`,
        expression(`${speed.n}π`, { units: ['cm per minute', 'cm/min'] }),
        'Find how far it goes', raw`The length of an arc is the radius times the angle in radians: $$${R} \cdot ${turn} = ${times(arc, raw`\pi`)} \text{ cm}$$`,
        'Count the trips in a minute', raw`A minute has 60 seconds: $$60 \div ${time} = ${T(q(60, time))}$$`,
        'Multiply', raw`$$${T(q(60, time))} \cdot ${times(arc, raw`\pi`)} = ${speed.n}\pi$$ The speed is $${speed.n}\pi$ cm per minute.`);
    },
    '4g'({ k, kind, ask }) {
      const [top, bottom] = kind === 'cot' ? [ask === 'sin' ? k : 1, k + 1] : [ask === 'sin' ? k * k : 1, k * k + 1];
      const value = exact(top * bottom, q(1, bottom));
      if (root(top * bottom).inside === 1) return null;
      const leg = kind === 'cot' ? root(k).tex : `${k}`;
      const hyp = root(bottom);
      const opp = ask === 'sin';
      return problem({ k, kind, ask },
        raw`$\theta$ is an acute angle in a right triangle. If $${kind === 'cot' ? raw`\tan\theta = ${k}\cot\theta` : raw`\sin\theta = ${k}\cos\theta`}$, find $${opp ? raw`\sin` : raw`\cos`}\theta$. Give the exact answer.`,
        value.answer,
        'Find the tangent', kind === 'cot'
          ? raw`Cotangent is 1 over tangent, so multiply both sides by $\tan\theta$: $$\tan^2\theta = ${k}$$ The angle is acute, so the tangent is positive: $$\tan\theta = ${leg}$$`
          : raw`Divide both sides by $\cos\theta$. Sine over cosine is tangent: $$\tan\theta = ${k}$$`,
        'Draw the triangle', raw`Let the side across from $\theta$ be $${leg}$ and the side next to it be 1. The hypotenuse is $$\sqrt{${kind === 'cot' ? k : k * k} + 1} = ${hyp.tex === `\\sqrt{${bottom}}` ? hyp.tex : raw`\sqrt{${bottom}} = ${hyp.tex}`}$$`,
        opp ? 'Write the sine' : 'Write the cosine', raw`$$${opp ? raw`\sin` : raw`\cos`}\theta = \frac{${opp ? leg : 1}}{${hyp.tex}}${hyp.inside === 1 ? '' : ` = ${value.tex}`}$$`);
    },
    '4h'({ a, b, angle }) {
      const area = a * b * sin(angle);
      if (b >= a || !safeToRound(area, 2)) return null;
      return problem({ P: 2 * (a + b), a, angle },
        raw`The perimeter of a parallelogram is ${2 * (a + b)} cm. Find the area of the parallelogram to the nearest hundredth of a square cm, if the longest side is ${a} cm and the smallest angle is ${angle} degrees.`,
        rounded(area, 2, ['square cm', 'cm^2', 'cm²', 'sq cm']),
        'Find the other side', raw`Half of the perimeter is one long side and one short side: $$${2 * (a + b)} \div 2 = ${a + b}$$ $$${a + b} - ${a} = ${b}$$`,
        'Find the height', raw`Use the long side as the base. The short side is the hypotenuse of a right triangle, and the height is across from ${angle}°: $$${b}\sin ${angle}° \approx ${about(b * sin(angle))}$$`,
        'Multiply', raw`$$${a} \cdot ${b}\sin ${angle}° \approx ${area.toFixed(4)}$$ To the nearest hundredth, that is ${area.toFixed(2)} square cm.`);
    },
    '5a'({ h, a, b, minutes: [m, n] }) {
      const [A, B] = [a + m / 60, b + n / 60];
      const [u, v] = [h / tan(A), h / tan(B)];
      const d = Math.hypot(u, v);
      if (Math.abs(A - B) < 1 || !safeToRound(d)) return null;
      return problem({ h, a, b, m, n },
        raw`From a lighthouse on a small island in the ocean, an observer sighted a buoy at an angle of depression of ${minutesT(a, m)}, due north. The observer then turned due east and sighted a second buoy at an angle of depression of ${minutesT(b, n)}. If the sighting takes place ${h} feet above sea level, how far apart are the two buoys? Give the answer to the nearest foot.`,
        rounded(d, 0, FEET),
        'Change the minutes', raw`A degree has 60 minutes. ${minutesT(a, m)} is about ${asDecimal(a, m)}°, and ${minutesT(b, n)} is about ${asDecimal(b, n)}°.`,
        'Find how far away each buoy is', raw`In each triangle that stands up, ${h} is across from the angle: $$\text{north: } \frac{${h}}{\tan ${asDecimal(a, m)}°} \approx ${u.toFixed(2)}$$ $$\text{east: } \frac{${h}}{\tan ${asDecimal(b, n)}°} \approx ${v.toFixed(2)}$$`,
        'Use the triangle on the water', raw`North and east make a right angle: $$\sqrt{${u.toFixed(2)}^2 + ${v.toFixed(2)}^2} \approx ${d.toFixed(2)}$$ To the nearest foot, that is ${commas(Math.round(d))} feet.`);
    },
    '5b'({ b, c, angle }) {
      const height = b * sin(angle);
      const inside = c * c - height * height;
      if (c >= b || inside < 4) return null;
      const half = Math.sqrt(inside);
      const near = b * cos(angle);
      const answer = height * half;
      if (!safeToRound(answer, 2)) return null;
      return problem({ b, c, angle },
        raw`In triangle $ABC$, $AC = ${b}$, $AB = ${c}$, and $m\angle C = ${angle}°$. There are two possible triangles which exist under these conditions. Find the difference between the area of the larger triangle and the area of the smaller triangle. Round the answer to the nearest hundredth.`,
        rounded(answer, 2),
        'Find the height', raw`Drop a height from $A$ to side $BC$. It is the same for both triangles: $$${b}\sin ${angle}° \approx ${about(height)}$$`,
        'See why there are two', raw`$AB = ${c}$ is longer than the height and shorter than $AC$. So $B$ can be on either side of the height, just as far from it each time: $$\sqrt{${c}^2 - ${about(height)}^2} \approx ${about(half)}$$`,
        'Compare the bases', raw`The height meets $BC$ at $${b}\cos ${angle}° \approx ${about(near)}$ from $C$. So the bases are $$${about(near)} + ${about(half)} \text{ and } ${about(near)} - ${about(half)}$$ They differ by $2(${about(half)}) = ${about(2 * tidy(half, 4))}$.`,
        'Find the difference of the areas', raw`Each area is half of a base times the same height: $$\tfrac12(${about(2 * tidy(half, 4))})(${about(height)}) \approx ${about(answer)}$$ To the nearest hundredth, that is ${answer.toFixed(2)}.`);
    },
    '5c'({ a, b, m, n }) {
      const whole$ = m + n;
      if (a + b <= whole$ || a + whole$ <= b || b + whole$ <= a || a === b) return null;
      const square = sub(div(b * b * n + a * a * m, whole$), m * n);
      const r0 = root(square.n * square.d, q(1, square.d));
      if (r0.inside === 1 || r0.inside > 2000) return null;
      const cosA = q(b * b + whole$ ** 2 - a * a, 2 * b * whole$);
      const value = exact(square.n * square.d, q(1, square.d));
      const raw$ = square.d === 1 ? raw`\sqrt{${square.n}}` : raw`\sqrt{${T(square)}}`;
      return problem({ a, b, m, n },
        raw`The side lengths of triangle $CAR$ are $AC = ${b}$, $CR = ${a}$ and $AR = ${whole$}$. Point $D$ is chosen on $\overline{AR}$ such that $AD = ${m}$ and $DR = ${n}$. Compute the length of segment $CD$. Give the exact answer.`,
        value.answer,
        'Find cos A in the big triangle', raw`Use the Law of Cosines. $CR$ is across from $A$: $$${a}^2 = ${b}^2 + ${whole$}^2 - 2(${b})(${whole$})\cos A$$ $$\cos A = \frac{${b * b} + ${whole$ ** 2} - ${a * a}}{${2 * b * whole$}} = ${T(cosA)}$$`,
        'Use it in the small triangle', raw`Triangle $CAD$ has the same angle $A$: $$CD^2 = ${b}^2 + ${m}^2 - 2(${b})(${m})${pr(cosA)}$$ $$CD^2 = ${b * b + m * m} - ${par(mul(2 * b * m, cosA))} = ${T(square)}$$`,
        'Take the square root', raw`$$CD = ${raw$ === value.tex ? raw$ : `${raw$} = ${value.tex}`}$$`);
    },
    '5d'({ h, a, b, minutes: [m, n] }, r) {
      const [A, B] = [a + m / 60, b + n / 60];
      if (A - B < 3) return null;
      const [u, v] = [h / tan(A), h / tan(B)];
      const d = v - u;
      if (!safeToRound(d, -1)) return null;
      const answer = Math.round(d / 10) * 10;
      const [who, what] = r.pick([['the pilot of an airplane', 'ships in the ocean'], ['someone in a hot-air balloon', 'trucks on a straight, level road'], ['the pilot of a helicopter', 'boats on a lake']]);
      const one = what.split(' ')[0];
      return problem({ h, a, b, m, n },
        raw`Two ${what} were sighted straight ahead by ${who}. How far apart are the ${one}, if they are at angles of depression of ${minutesT(b, n)} and ${minutesT(a, m)}? The pilot is ${commas(h)} feet above them. Give the answer to the nearest 10 feet.`.replace('The pilot is', who.startsWith('someone') ? 'The balloon is' : who.endsWith('airplane') ? 'The plane is' : 'The helicopter is'),
        number(`${answer}`, { units: FEET }),
        'Change the minutes', raw`A degree has 60 minutes. ${minutesT(a, m)} is about ${asDecimal(a, m)}°, and ${minutesT(b, n)} is about ${asDecimal(b, n)}°.`,
        'Find the distance to the near one', raw`The bigger angle is for the one that is closer. Measure along the flat: $$\frac{${h}}{\tan ${asDecimal(a, m)}°} \approx ${u.toFixed(1)}$$`,
        'Find the distance to the far one', raw`$$\frac{${h}}{\tan ${asDecimal(b, n)}°} \approx ${v.toFixed(1)}$$`,
        'Subtract', raw`$$${v.toFixed(1)} - ${u.toFixed(1)} = ${(Number(v.toFixed(1)) - Number(u.toFixed(1))).toFixed(1)}$$ To the nearest 10 feet, that is ${commas(answer)} feet.`);
    },
    '5e'({ d, a, b, s }) {
      if (a - b < 2) return null;
      const [u, v] = [1 / tan(a), 1 / tan(b)];
      const gap = v * v - u * u;
      const h = d / Math.sqrt(gap);
      if (h > 160 || !safeToRound(h + s, 1)) return null;
      return problem({ d, a, b, s },
        raw`A surveyor, at the water's edge, sighted the top of a tree directly across a river at an angle of elevation of ${a}°. The surveyor then walked ${d} feet downstream and sighted the top of the tree at ${b}°. If the instrument used for the sighting is ${s} feet from the ground, how tall is the tree? Give the answer to the nearest tenth of a foot.`,
        rounded(h + s, 1, FEET),
        'Name the height above the instrument', raw`Call it $h$. In each triangle that stands up, $h$ is across from the angle: $$\text{across the river: } \frac{h}{\tan ${a}°} \approx ${u.toFixed(6)}h$$ $$\text{from downstream: } \frac{h}{\tan ${b}°} \approx ${v.toFixed(6)}h$$`,
        'Use the triangle on the ground', raw`The river and the walk make a right angle, and the second distance is the hypotenuse: $$(${v.toFixed(6)}h)^2 = (${u.toFixed(6)}h)^2 + ${d}^2$$`,
        'Solve for h', raw`$$(${(v * v).toFixed(5)} - ${(u * u).toFixed(5)})h^2 = ${d * d}$$ $$h^2 \approx ${(h * h).toFixed(2)}$$ $$h \approx ${h.toFixed(3)}$$`,
        'Add the height of the instrument', raw`$$${h.toFixed(3)} + ${s} = ${(Number(h.toFixed(3)) + s).toFixed(3)}$$ To the nearest tenth, that is ${(h + s).toFixed(1)} feet.`);
    },
    '5f'({ v1, v2, t1, late, b1, b2 }) {
      const t2 = t1 - late;
      const turn = Math.abs(b1 - b2);
      const angle = Math.min(turn, 360 - turn);
      const [x, y] = [v1 * t1, v2 * t2];
      const square = x * x + y * y - 2 * x * y * cos(angle);
      const d = Math.sqrt(square);
      if (angle < 20 || angle > 160 || angle === 90 || t2 < 1 || !safeToRound(d, 1)) return null;
      const clock = (h) => `${h}:00 PM`;
      return problem({ v1, v2, t1, t2, b1, b2 },
        raw`Ship $A$ leaves a port at 1:00 PM and travels at ${v1} mph on a course of ${b1}°. Ship $B$ leaves the same port at ${clock(1 + late)} and travels at ${v2} mph on a course of ${b2}°. (Courses are measured clockwise from north.) How far apart are the ships at ${clock(1 + t1)}? Give the answer to the nearest tenth of a mile.`,
        rounded(d, 1, ['miles', 'mi']),
        'Find how far each ship goes', raw`Ship $A$ travels for ${t1} hours, and ship $B$ for ${people(t2, 'hour', 'hours')}: $$${v1} \cdot ${t1} = ${x}$$ $$${v2} \cdot ${t2} = ${y}$$`,
        'Find the angle between them', raw`$$${Math.max(b1, b2)} - ${Math.min(b1, b2)} = ${turn}$$${turn > 180 ? raw` That goes the long way around. The angle in the triangle is $$360 - ${turn} = ${angle}$$` : ''}`,
        'Use the Law of Cosines', raw`The two paths are the sides, and the angle is between them: $$d^2 = ${x}^2 + ${y}^2 - 2(${x})(${y})\cos ${angle}°$$ $$d^2 \approx ${square.toFixed(2)}$$`,
        'Take the square root', raw`$$d \approx ${d.toFixed(3)}$$ To the nearest tenth, that is ${d.toFixed(1)} miles.`);
    },
    '5g'({ R, r: small, d }) {
      if (R - small < 2 || d < R + small + 2) return null;
      const gap = R - small;
      const inside = d * d - gap * gap;
      const flat = Math.sqrt(inside);
      const t = deg(Math.acos(gap / d));
      const big = ((360 - 2 * t) / 360) * 2 * Math.PI * R;
      const little = ((2 * t) / 360) * 2 * Math.PI * small;
      const L = 2 * flat + big + little;
      if (!safeToRound(L, 2)) return null;
      return { ...problem({ R, small, d },
        raw`A belt is wrapped tightly around two pulleys, as shown. The pulleys have ${R} inch and ${small} inch radii. The distance between the centers is ${d} inches. Find the length of the belt to the nearest hundredth of an inch.`,
        rounded(L, 2, ['inches', 'in']),
        'Find the straight parts', raw`Draw a line from the small center parallel to the belt. It makes a right triangle with a hypotenuse of ${d} and a short side of $${R} - ${small} = ${gap}$: $$\sqrt{${d}^2 - ${gap}^2} = \sqrt{${inside}} \approx ${about(flat)}$$ There are two of them.`,
        'Find the angle at the big center', raw`It is between the line of centers and the radius to where the belt leaves: $$\cos\theta = \frac{${gap}}{${d}}$$ $$\theta \approx ${about(t)}°$$`,
        'Find the curved parts', raw`The belt doesn't touch $2\theta$ of the big pulley. It touches $360° - 2\theta \approx ${about(360 - 2 * t)}°$. On the small pulley it touches $2\theta \approx ${about(2 * t)}°$: $$\tfrac{${about(360 - 2 * t)}}{360} \cdot ${2 * R}\pi \approx ${about(big)}$$ $$\tfrac{${about(2 * t)}}{360} \cdot ${2 * small}\pi \approx ${about(little)}$$`,
        'Add', raw`$$2(${about(flat)}) + ${about(big)} + ${about(little)} \approx ${about(L)}$$ To the nearest hundredth, that is ${L.toFixed(2)} inches.`), figure: pulleys(R, small, d) };
    },
    '5h'({ pole, slope, d }, r) {
      const cable = (angle) => Math.sqrt(pole * pole + d * d - 2 * pole * d * cos(angle));
      const [u, v] = [cable(90 - slope), cable(90 + slope)];
      if (!safeToRound(u + v, 2)) return null;
      const thing = r.pick(['pole', 'tower', 'antenna']);
      return problem({ pole, slope, d },
        raw`${thing === 'antenna' ? 'An antenna' : `A vertical ${thing}`} ${pole} meters tall ${thing === 'antenna' ? 'stands straight up on' : 'standing on'} a ${slope}° slope ${thing === 'antenna' ? 'and ' : ''}is braced by two cables. They go from its top to two points on the ground, one ${d} meters directly up the slope and the other ${d} meters directly down the slope. To the nearest hundredth of a meter, find the sum of the lengths of the two cables.`,
        rounded(u + v, 2, ['meters', 'm']),
        'Find the two angles at the bottom', raw`On level ground both would be 90°. The ground tilts ${slope}°, so the uphill side is closer to the ${thing}: $$\text{uphill: } 90 - ${slope} = ${90 - slope}$$ $$\text{downhill: } 90 + ${slope} = ${90 + slope}$$`,
        'Find the uphill cable', raw`Use the Law of Cosines: $$\sqrt{${pole}^2 + ${d}^2 - 2(${pole})(${d})\cos ${90 - slope}°}$$ $$\approx ${about(u)}$$`,
        'Find the downhill cable', raw`$$\sqrt{${pole}^2 + ${d}^2 - 2(${pole})(${d})\cos ${90 + slope}°}$$ $$\approx ${about(v)}$$ The cosine is negative here, so this cable is longer.`,
        'Add', raw`$$${about(u)} + ${about(v)} = ${about(tidy(u, 4) + tidy(v, 4))}$$ To the nearest hundredth, that is ${(u + v).toFixed(2)} meters.`);
    },
  },
};
