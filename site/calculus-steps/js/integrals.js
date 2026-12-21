// Calculus Steps: integrals of the same kinds of function as the derivatives (functions.js),
// indefinite (+ C) or definite (between two limits, with an exact answer and the area to shade).
// No DOM here, so the tests can run it in Node.
//
// An integrand is a list of terms { k, f, n?, b? }: k times one function. f is 'x' for k·xⁿ
// (n is never −1: k/x is f 'inv'), or one of the kinds in functions.js.

import { term, writeTerms } from './functions.js';

export const INTEGRAL_TYPES = [{ id: 'integral', label: 'Term by term' }];
export const INTEGRAL_FORMS = [
  { id: 'indefinite', label: 'Indefinite (+ C)' },
  { id: 'definite', label: 'Definite (with a graph)' },
];

const MINUS = '\u2212';
const VAR = '<i class="es-var">x</i>';
const INT = '<span class="es-int">∫</span>';
const DX = ` d${VAR}`;

// ---- Exact numbers: a rational number, plus rational multiples of π, e², √2, ln 2 and so on ----

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
function Q(p, q = 1) {
  if (q < 0) { p = -p; q = -q; }
  const g = gcd(p, q) || 1;
  return [p / g, q / g];
}
const qadd = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const qmul = (a, b) => Q(a[0] * b[0], a[1] * b[1]);
const qpow = (a, m) => (m >= 0 ? Q(a[0] ** m, a[1] ** m) : Q(a[1] ** -m, a[0] ** -m));

// Symbols, in the order they are written, with their values.
const SYMBOLS = {
  'π^4': Math.PI ** 4, 'π^3': Math.PI ** 3, 'π^2': Math.PI ** 2, π: Math.PI,
  'e^4': Math.E ** 4, 'e^3': Math.E ** 3, 'e^2': Math.E ** 2, e: Math.E, 'e^-1': 1 / Math.E, 'e^-2': Math.E ** -2,
  '√3': Math.sqrt(3), '√2': Math.SQRT2,
  ln2: Math.log(2), ln3: Math.log(3), ln5: Math.log(5), 'ln(1+√2)': Math.log(1 + Math.SQRT2), 'ln(2+√3)': Math.log(2 + Math.sqrt(3)),
  '/ln2': 1 / Math.log(2), '/ln3': 1 / Math.log(3), '/ln5': 1 / Math.log(5), '/ln10': 1 / Math.log(10),
  1: 1,
};
// (Written in this order, with the plain number last. Object.keys would put '1' first.)
const ORDER = [...Object.keys(SYMBOLS).filter((k) => k !== '1'), '1'];

/** An exact number: { symbol: [p, q] }. */
const X = (entries = {}) => entries;
const R = (p, q = 1) => ({ 1: Q(p, q) });
function xadd(...xs) {
  const out = {};
  for (const x of xs) for (const [s, c] of Object.entries(x)) out[s] = out[s] ? qadd(out[s], c) : c;
  for (const s of Object.keys(out)) if (out[s][0] === 0) delete out[s];
  return out;
}
function xscale(x, c) {
  const out = {};
  for (const [s, v] of Object.entries(x)) out[s] = qmul(v, c);
  return out;
}
const xneg = (x) => xscale(x, Q(-1));
/** The value of an exact number, as a decimal. */
export const xvalue = (x) => Object.entries(x).reduce((t, [s, [p, q]]) => t + (p / q) * SYMBOLS[s], 0);

// ln n for a whole number n, as multiples of ln 2, ln 3 and ln 5.
function lnOf(n) {
  const out = {};
  for (const p of [2, 3, 5]) {
    let c = 0;
    while (n % p === 0) { n /= p; c++; }
    if (c) out[`ln${p}`] = Q(c);
  }
  if (n !== 1) throw new Error('ln of a number with a prime over 5');
  return out;
}

const SUP_CH = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
const sup = (n) => String(n).split('').map((c) => SUP_CH[c]).join('');
const SUPS = new Proxy({}, { get: (_, k) => sup(k) });
function symWrite(s) {
  if (s.startsWith('π^')) return { text: 'π' + SUPS[s.slice(2)], html: `π<sup>${s.slice(2)}</sup>` };
  if (s.startsWith('e^')) return { text: 'e' + SUPS[s.slice(2)], html: `e<sup>${s.slice(2).replace('-', MINUS)}</sup>` };
  if (s.startsWith('ln') && !s.startsWith('ln(')) return { text: `ln ${s.slice(2)}`, html: `ln ${s.slice(2)}` };
  return { text: s, html: s };
}
function fracH(top, bottom) {
  return `<span class="es-frac"><span>${top}</span><span>${bottom}</span></span>`;
}
/** Writes an exact number: 56/3, e² − 1, 2 − √2, π²/8 + 1, (1/2) ln 2. */
export function writeExact(x) {
  const keys = ORDER.filter((s) => x[s]);
  if (!keys.length) return { text: '0', html: '0' };
  let text = '';
  let html = '';
  keys.forEach((s, i) => {
    const [p, q] = x[s];
    const a = Math.abs(p);
    let t;
    let h;
    if (s === '1') {
      t = q === 1 ? String(a) : `${a}/${q}`;
      h = q === 1 ? String(a) : fracH(a, q);
    } else if (s.startsWith('/ln')) {
      const ln = `ln ${s.slice(3)}`;
      t = q === 1 ? `${a}/${ln}` : `${a}/(${q} ${ln})`;
      h = fracH(a, `${q === 1 ? '' : q + ' '}${ln}`);
    } else {
      const w = symWrite(s);
      const gap = s.startsWith('ln') ? ' ' : '';
      const lead = a === 1 ? '' : String(a) + gap;
      t = q === 1 ? lead + w.text : gap ? `(${a}/${q})${gap}${w.text}` : `${lead}${w.text}/${q}`;
      h = q === 1 ? lead + w.html : fracH(lead + w.html, q);
    }
    const neg = p < 0;
    const sign = i === 0 ? (neg ? MINUS : '') : neg ? ` ${MINUS} ` : ' + ';
    text += sign + t;
    html += sign + h;
  });
  return { text, html };
}

// ---- Limits: whole numbers, or angles in multiples of π ----

const ANGLES = {
  0: { q: Q(0), text: '0' }, pi6: { q: Q(1, 6), text: 'π/6' }, pi4: { q: Q(1, 4), text: 'π/4' },
  pi3: { q: Q(1, 3), text: 'π/3' }, pi2: { q: Q(1, 2), text: 'π/2' }, pi: { q: Q(1), text: 'π' },
};
const angle = (key) => ({ kind: 'angle', key, v: (ANGLES[key].q[0] / ANGLES[key].q[1]) * Math.PI, text: ANGLES[key].text });
const whole = (n) => ({ kind: 'int', n, v: n, text: String(n) });
const limHtml = (pt) => (pt.kind === 'angle' && pt.key !== '0' && pt.key !== 'pi'
  ? `π/${pt.text.split('/')[1]}` : pt.text);

// Exact values of the trig functions at the angles: [rational, √2 part, √3 part].
const SIN = { 0: [0, 0, 0], pi6: [Q(1, 2), 0, 0], pi4: [0, Q(1, 2), 0], pi3: [0, 0, Q(1, 2)], pi2: [Q(1), 0, 0], pi: [0, 0, 0] };
const COS = { 0: [Q(1), 0, 0], pi6: [0, 0, Q(1, 2)], pi4: [0, Q(1, 2), 0], pi3: [Q(1, 2), 0, 0], pi2: [0, 0, 0], pi: [Q(-1), 0, 0] };
const trigX = ([r, s2, s3]) => xadd(r ? { 1: r } : {}, s2 ? { '√2': s2 } : {}, s3 ? { '√3': s3 } : {});
// The logs in the antiderivatives of tan, cot, sec and csc at the angles they are used at.
const LN_SEC = { 0: {}, pi6: { ln2: Q(1), ln3: Q(-1, 2) }, pi4: { ln2: Q(1, 2) }, pi3: { ln2: Q(1) } };
const LN_SIN = { pi6: { ln2: Q(-1) }, pi4: { ln2: Q(-1, 2) }, pi3: { ln3: Q(1, 2), ln2: Q(-1) }, pi2: {} };
const LN_SEC_TAN = { 0: {}, pi6: { ln3: Q(1, 2) }, pi4: { 'ln(1+√2)': Q(1) }, pi3: { 'ln(2+√3)': Q(1) } };
const LN_CSC_COT = { pi6: { 'ln(2+√3)': Q(1) }, pi4: { 'ln(1+√2)': Q(1) }, pi3: { ln3: Q(1, 2) }, pi2: {} };

// ---- The rules ----
// For each kind: the antiderivative of the plain function (k = 1), written; its value at x; its
// exact value at a limit; and the rule as a line on the board.

const w = (text, html = text) => ({ text, html });
const abs = (s, h = s) => w(`ln|${s}|`, `ln|${h}|`);
function powerAnti(n) {
  // xⁿ⁺¹/(n + 1); for n = −2, −x⁻¹ = −1/x
  const m = n + 1;
  if (m === 1) return w('x', VAR); // a number k integrates to kx
  return w(`x${m === 1 ? '' : sup(m)}/${m < 0 ? `(${MINUS}${-m})` : m}`, fracH(VAR + (m === 1 ? '' : `<sup>${String(m).replace('-', MINUS)}</sup>`), String(m).replace('-', MINUS)));
}
export const RULES = {
  x: {
    anti: (t) => powerAnti(t.n),
    value: (t, x) => x ** (t.n + 1) / (t.n + 1),
    exact: (t, pt) => {
      const m = t.n + 1;
      if (pt.kind === 'int') return R(...qmul(qpow(Q(pt.n), m), Q(1, m)));
      const c = qmul(qpow(ANGLES[pt.key].q, m), Q(1, m));
      return c[0] === 0 ? {} : { [m === 1 ? 'π' : `π^${m}`]: c };
    },
    rule: { left: w('∫xⁿ dx', `${INT}${VAR}<sup><i>n</i></sup>${DX}`), right: w('xⁿ⁺¹/(n + 1)', fracH(`${VAR}<sup><i>n</i>+1</sup>`, '<i>n</i> + 1')), note: 'The power rule for integrals: add 1 to the exponent, then divide by it (not for n = −1)' },
  },
  inv: {
    anti: () => abs('x', VAR),
    value: (t, x) => Math.log(Math.abs(x)),
    exact: (t, pt) => lnOf(pt.n),
    rule: { left: w('∫(1/x) dx', `${INT}${fracH('1', VAR)}${DX}`), right: abs('x', VAR), note: 'The one power the power rule can\'t do: 1/x gives ln|x|' },
  },
  ln: {
    anti: () => w('x ln x − x', `${VAR} ln ${VAR} ${MINUS} ${VAR}`),
    value: (t, x) => x * Math.log(x) - x,
    exact: (t, pt) => xadd(xscale(lnOf(pt.n), Q(pt.n)), R(-pt.n)),
    rule: { left: w('∫ln x dx', `${INT}ln ${VAR}${DX}`), right: w('x ln x − x', `${VAR} ln ${VAR} ${MINUS} ${VAR}`), note: 'The integral of ln x (check it: the derivative of x ln x − x is ln x)' },
  },
  log: {
    anti: (t) => w(`(x ln x − x)/ln ${t.b}`, fracH(`${VAR} ln ${VAR} ${MINUS} ${VAR}`, `ln ${t.b}`)),
    value: (t, x) => (x * Math.log(x) - x) / Math.log(t.b),
    // Only used between 1 and b: (b ln b − b)/ln b = b − b/ln b, and at 1: −1/ln b.
    exact: (t, pt) => (pt.n === 1 ? { [`/ln${t.b}`]: Q(-1) } : xadd(R(t.b), { [`/ln${t.b}`]: Q(-t.b) })),
    rule: { left: w('∫log_b x dx', `${INT}log<sub><i>b</i></sub> ${VAR}${DX}`), right: w('(x ln x − x)/ln b', fracH(`${VAR} ln ${VAR} ${MINUS} ${VAR}`, 'ln <i>b</i>')), note: 'log_b x is ln x / ln b, so integrate ln x and divide by ln b' },
  },
  e: {
    anti: () => w('eˣ', `e<sup>${VAR}</sup>`),
    value: (t, x) => Math.E ** x,
    exact: (t, pt) => (pt.n === 0 ? R(1) : { [pt.n === 1 ? 'e' : `e^${pt.n}`]: Q(1) }),
    rule: { left: w('∫eˣ dx', `${INT}e<sup>${VAR}</sup>${DX}`), right: w('eˣ', `e<sup>${VAR}</sup>`), note: 'eˣ is its own integral' },
  },
  exp: {
    anti: (t) => w(`${t.b}ˣ/ln ${t.b}`, fracH(`${t.b}<sup>${VAR}</sup>`, `ln ${t.b}`)),
    value: (t, x) => t.b ** x / Math.log(t.b),
    exact: (t, pt) => ({ [`/ln${t.b}`]: Q(t.b ** pt.n) }),
    rule: { left: w('∫bˣ dx', `${INT}<i>b</i><sup>${VAR}</sup>${DX}`), right: w('bˣ/ln b', fracH(`<i>b</i><sup>${VAR}</sup>`, 'ln <i>b</i>')), note: 'Its derivative picks up ln b, so the integral divides by it' },
  },
  sin: {
    anti: () => w('−cos x', `${MINUS}cos ${VAR}`),
    value: (t, x) => -Math.cos(x),
    exact: (t, pt) => xneg(trigX(COS[pt.key])),
    rule: { left: w('∫sin x dx', `${INT}sin ${VAR}${DX}`), right: w('−cos x', `${MINUS}cos ${VAR}`), note: 'Since (cos x)′ = −sin x, the integral of sin x is −cos x' },
  },
  cos: {
    anti: () => w('sin x', `sin ${VAR}`),
    value: (t, x) => Math.sin(x),
    exact: (t, pt) => trigX(SIN[pt.key]),
    rule: { left: w('∫cos x dx', `${INT}cos ${VAR}${DX}`), right: w('sin x', `sin ${VAR}`), note: 'Since (sin x)′ = cos x' },
  },
  tan: {
    anti: () => abs('sec x', `sec ${VAR}`),
    value: (t, x) => Math.log(Math.abs(1 / Math.cos(x))),
    exact: (t, pt) => LN_SEC[pt.key],
    rule: { left: w('∫tan x dx', `${INT}tan ${VAR}${DX}`), right: abs('sec x', `sec ${VAR}`), note: 'tan x = sin x / cos x, and the top is (minus) the derivative of the bottom' },
  },
  cot: {
    anti: () => abs('sin x', `sin ${VAR}`),
    value: (t, x) => Math.log(Math.abs(Math.sin(x))),
    exact: (t, pt) => LN_SIN[pt.key],
    rule: { left: w('∫cot x dx', `${INT}cot ${VAR}${DX}`), right: abs('sin x', `sin ${VAR}`), note: 'cot x = cos x / sin x, and the top is the derivative of the bottom' },
  },
  sec: {
    anti: () => abs('sec x + tan x', `sec ${VAR} + tan ${VAR}`),
    value: (t, x) => Math.log(Math.abs(1 / Math.cos(x) + Math.tan(x))),
    exact: (t, pt) => LN_SEC_TAN[pt.key],
    rule: { left: w('∫sec x dx', `${INT}sec ${VAR}${DX}`), right: abs('sec x + tan x', `sec ${VAR} + tan ${VAR}`), note: 'A rule to remember (it comes from multiplying by sec x + tan x over itself)' },
  },
  csc: {
    anti: () => w('−ln|csc x + cot x|', `${MINUS}ln|csc ${VAR} + cot ${VAR}|`),
    value: (t, x) => -Math.log(Math.abs(1 / Math.sin(x) + 1 / Math.tan(x))),
    exact: (t, pt) => xneg(LN_CSC_COT[pt.key]),
    rule: { left: w('∫csc x dx', `${INT}csc ${VAR}${DX}`), right: w('−ln|csc x + cot x|', `${MINUS}ln|csc ${VAR} + cot ${VAR}|`), note: 'The co-function version of the sec x rule, with a minus' },
  },
};

// ---- Writing the integrand and the antiderivatives ----

/** The integrand as terms of functions.js, to write it and work out its value. */
export function asTerms(integrand) {
  return integrand.map((t) => (t.f === 'x' ? term(t.k, 'x', t.n) : t.f === 'inv' ? term(t.k, 'x', -1) : term(t.k, t.f, 1, t.b)));
}
const join = (pieces) => {
  let text = '';
  let html = '';
  pieces.forEach((p, i) => {
    const sign = i === 0 ? (p.neg ? MINUS : '') : p.neg ? ` ${MINUS} ` : ' + ';
    text += sign + p.text;
    html += sign + p.html;
  });
  return { text, html };
};
// k(antiderivative): 3(x³/3), (sin x), −2(−cos x)
function rawPiece(t) {
  const a = RULES[t.f].anti(t);
  if (t.k === 1) return { neg: false, ...a };
  const k = Math.abs(t.k) === 1 ? '' : String(Math.abs(t.k));
  return { neg: t.k < 0, text: `${k}(${a.text})`, html: `${k}(${a.html})` };
}
// The same, tidied: x³, 2 sin x, 2 cos x, −3 ln|x|, 5·2ˣ/ln 2
function tidyPiece(t) {
  if (t.f === 'x') {
    const m = t.n + 1;
    const [p, q] = Q(t.k, m);
    if (q === 1) {
      const wr = writeTerms([term(p, 'x', m)]);
      return { neg: p < 0, text: wr.text.replace(/^−/, ''), html: wr.html.replace(/^−/, '') };
    }
    const top = writeTerms([term(Math.abs(p), 'x', m)]);
    return { neg: p < 0, text: `${top.text}/${q}`, html: fracH(top.html, q) };
  }
  const a = RULES[t.f].anti(t);
  const lead = Math.abs(t.k) === 1 ? '' : String(Math.abs(t.k));
  const startsNeg = a.text.startsWith('−');
  const neg = (t.k < 0) !== startsNeg;
  const body = { text: a.text.replace(/^−/, ''), html: a.html.replace(new RegExp(`^${MINUS}`), '') };
  if (t.f === 'exp') return { neg, text: `${lead}${lead ? '·' : ''}${body.text}`, html: lead ? fracH(`${lead}·${t.b}<sup>${VAR}</sup>`, `ln ${t.b}`) : body.html };
  if (t.f === 'ln' && lead) return { neg, text: `${lead}x ln x − ${lead}x`, html: `${lead}${VAR} ln ${VAR} ${MINUS} ${lead}${VAR}` };
  if (t.f === 'log') return { neg, text: `${lead}${body.text}`, html: lead ? fracH(`${lead}(${VAR} ln ${VAR} ${MINUS} ${VAR})`, `ln ${t.b}`) : body.html };
  const space = lead && !/^[(e]/.test(body.text) && !/^x/.test(body.text) ? ' ' : '';
  return { neg, text: lead + space + body.text, html: lead + space + body.html };
}

function integralSign(pts) {
  if (!pts) return { text: '∫', html: INT };
  const [a, b] = pts;
  return { text: `∫[${a.text} to ${b.text}]`, html: `${INT}<span class="es-lims"><span>${limHtml(b)}</span><span>${limHtml(a)}</span></span>` };
}
function bracket(inner, pts) {
  const [a, b] = pts;
  return {
    text: `[${inner.text}] from ${a.text} to ${b.text}`,
    html: `<span class="es-brk">[</span>${inner.html}<span class="es-brk">]</span><span class="es-lims es-lims-r"><span>${limHtml(b)}</span><span>${limHtml(a)}</span></span>`,
  };
}

// ---- The steps ----

const lit = (text, html = text) => ({ text, html });
const line = (left, right, note, extra = {}) => ({ kind: 'line', left, right, note, ...extra });

function integralSteps(integrand, pts) {
  const f = writeTerms(asTerms(integrand));
  const sign = integralSign(pts);
  const paren = integrand.length > 1;
  const start = {
    text: `${sign.text} ${paren ? `(${f.text})` : f.text} dx`,
    html: `${sign.html}${paren ? `(${f.html})` : f.html}${DX}`,
  };
  // f(x) first, as with the derivatives; the integral is written out when it is worked.
  const steps = [{ kind: 'start', left: lit('f(x)', `<i>f</i>(${VAR})`), right: f, note: '' }];
  steps.integral = start;
  const kinds = [];
  for (const t of integrand) if (!kinds.includes(t.f)) kinds.push(t.f);
  for (const kind of kinds) {
    const r = RULES[kind].rule;
    const b = integrand.find((t) => t.f === kind).b;
    const right = kind === 'x' && b === undefined ? r.right : r.right;
    steps.push(line(r.left, { text: right.text + ' + C', html: right.html + ' + <i>C</i>' }, r.note,
      { rule: true, move: { id: 'int-rule', fn: kind } }));
  }
  const raw = join(integrand.map(rawPiece));
  const tidy = join(integrand.map(tidyPiece));
  const C = { text: ' + C', html: ' + <i>C</i>' };
  const first = writeTerms(asTerms([integrand[0]])).text;
  const definite = !!pts;
  if (!definite) {
    steps.push(line(start, { text: raw.text + C.text, html: raw.html + C.html }, 'Integrate each term by its rule; the number in front stays',
      { move: { id: 'int-each', first, definite } }));
    steps.push(line(lit(''), { text: tidy.text + C.text, html: tidy.html + C.html }, 'Multiply and simplify. + C: any constant could be there',
      { move: { id: 'int-tidy', definite } }));
    steps.at(-1).answer = true;
    steps.at(-1).left = start;
    return steps;
  }
  steps.push(line(start, bracket(raw, pts), 'Integrate each term by its rule; no + C needed between limits',
    { move: { id: 'int-each', first, definite } }));
  if (tidy.text !== raw.text) steps.push(line(lit(''), bracket(tidy, pts), 'Multiply and simplify', { move: { id: 'int-tidy', definite } }));
  const [a, b] = pts;
  const atB = xadd(...integrand.map((t) => xscale(RULES[t.f].exact(t, b), Q(t.k))));
  const atA = xadd(...integrand.map((t) => xscale(RULES[t.f].exact(t, a), Q(t.k))));
  const B = writeExact(atB);
  const A = writeExact(atA);
  steps.push(line(lit(''), { text: `(${B.text}) − (${A.text})`, html: `(${B.html}) ${MINUS} (${A.html})` },
    `Put in the top limit (${b.text}), then take away the bottom limit (${a.text})`, { move: { id: 'int-plug', a: a.text, b: b.text } }));
  const result = xadd(atB, xneg(atA));
  const R2 = writeExact(result);
  const approx = xvalue(result);
  const simple = Object.keys(result).every((s) => s === '1') && result[1]?.[1] === 1;
  steps.push(line(lit(''), simple ? R2 : { text: `${R2.text} ≈ ${round(approx)}`, html: `${R2.html} ≈ ${round(approx)}` },
    approx < 0 ? 'Subtract. Negative: more of the area is under the x-axis' : 'Subtract. That\'s the shaded area', { move: { id: 'int-evaluate', negative: approx < 0 } }));
  steps.at(-1).answer = true;
  steps.at(-1).left = start;
  steps.exact = result;
  return steps;
}
const round = (v) => String(Math.round(v * 1000) / 1000).replace('-', MINUS);

// ---- Making problems ----

const ri = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
function nz(rng, lo, hi) {
  for (;;) { const n = ri(rng, lo, hi); if (n !== 0) return n; }
}
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
function shuffle(rng, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

const TRIGS = ['sin', 'cos', 'tan', 'cot', 'sec', 'csc'];
// The angles each trig function can go between (where it is defined and its exact value is known).
const TRIG_ANGLES = {
  sin: ['0', 'pi6', 'pi4', 'pi3', 'pi2', 'pi'], cos: ['0', 'pi6', 'pi4', 'pi3', 'pi2', 'pi'],
  tan: ['0', 'pi6', 'pi4', 'pi3'], sec: ['0', 'pi6', 'pi4', 'pi3'],
  cot: ['pi6', 'pi4', 'pi3', 'pi2'], csc: ['pi6', 'pi4', 'pi3', 'pi2'],
};
const ANGLE_ORDER = ['0', 'pi6', 'pi4', 'pi3', 'pi2', 'pi'];

function makeTerm(rng, level, kind, mode) {
  const k = () => (level === 'easy' ? ri(rng, 1, 5) : nz(rng, -6, 6));
  if (kind === 'x') {
    const powers = level === 'easy' ? [1, 2, 3] : level === 'medium' ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, -2, -3];
    const n = pick(rng, mode === 'angle' ? powers.filter((p) => p >= 0 && p <= 2) : powers);
    // A number in front that n + 1 goes into, so the answer has whole numbers where it can.
    const m = level === 'easy' ? ri(rng, 1, 3) : nz(rng, -3, 3);
    return { k: m * (n + 1), f: 'x', n };
  }
  if (kind === 'ln') return level === 'hard' && rng() < 0.5 ? { k: k(), f: 'ln' } : { k: k(), f: 'inv' };
  if (kind === 'exp') return { k: k(), f: 'exp', b: pick(rng, [2, 3]) };
  if (kind === 'log') return { k: k(), f: 'log', b: pick(rng, [2, 3]) };
  return { k: k(), f: kind };
}

/**
 * Makes an integral of the chosen kinds of function. form is 'indefinite' or 'definite'.
 * Returns { kind: 'integral', form, text, steps, integrand, limits?, f(x), F(x), exact? }.
 */
export function makeIntegral(level = 'easy', rng = Math.random, avoid = '', functions = ['x'], form = 'indefinite') {
  const chosen = functions.length ? functions : ['x'];
  const definite = form === 'definite';
  for (let tries = 0; tries < 300; tries++) {
    // Definite integrals go between angles (trig) or whole numbers (the rest), so the answer is exact.
    const trig = chosen.filter((k) => TRIGS.includes(k));
    const rest = chosen.filter((k) => !TRIGS.includes(k));
    let mode = 'int';
    let pool = chosen;
    if (definite) {
      mode = trig.length && (!rest.filter((k) => k !== 'x').length || rng() < 0.5) ? 'angle' : 'int';
      pool = mode === 'angle' ? [...trig, ...(chosen.includes('x') ? ['x'] : [])] : rest;
      if (!pool.length) { mode = 'angle'; pool = trig; }
    }
    const count = Math.min(pool.length + (pool.includes('x') ? 1 : 0), level === 'easy' ? (rng() < 0.5 ? 1 : 2) : level === 'medium' ? 2 : 3);
    let kinds = shuffle(rng, pool).slice(0, count);
    while (kinds.length < count && pool.includes('x')) kinds.push('x');
    kinds.sort((a, b) => (a === 'x' ? -1 : 0) - (b === 'x' ? -1 : 0));
    const integrand = [];
    for (const kind of kinds) integrand.push(makeTerm(rng, level, kind, mode));
    // Two powers of x must differ; no plain number next to ln x (its −x would need combining).
    const xs = integrand.filter((t) => t.f === 'x').map((t) => t.n);
    if (new Set(xs).size !== xs.length) continue;
    if (integrand.some((t) => t.f === 'ln' || t.f === 'log') && xs.includes(0)) continue;
    integrand.sort((p, q) => (p.f === 'x' && q.f === 'x' ? q.n - p.n : 0));
    // A plain number goes last: 6 sin x − 1, not −1 + 6 sin x.
    integrand.sort((p, q) => (p.f === 'x' && p.n === 0 ? 1 : 0) - (q.f === 'x' && q.n === 0 ? 1 : 0));
    let pts = null;
    if (definite) {
      if (mode === 'angle') {
        let allowed = ANGLE_ORDER;
        for (const t of integrand) if (TRIG_ANGLES[t.f]) allowed = allowed.filter((a) => TRIG_ANGLES[t.f].includes(a));
        if (allowed.length < 2) continue;
        const [i, j] = shuffle(rng, allowed.map((_, n) => n)).slice(0, 2).sort((p, q) => p - q);
        pts = [angle(allowed[i]), angle(allowed[j])];
      } else {
        const log = integrand.find((t) => t.f === 'log');
        const positive = integrand.some((t) => t.f === 'inv' || t.f === 'ln' || (t.f === 'x' && t.n < 0));
        if (log) pts = [whole(1), whole(log.b)];
        else {
          const lo = positive ? ri(rng, 1, 2) : ri(rng, 0, 2);
          const hi = lo + ri(rng, 1, integrand.some((t) => t.f === 'e' || t.f === 'exp') ? 2 : 3);
          pts = [whole(lo), whole(hi)];
        }
      }
    }
    const steps = integralSteps(integrand, pts);
    const text = steps.integral.text;
    if (text === avoid) continue;
    const terms = asTerms(integrand);
    const fval = (x) => terms.reduce((s, t) => s + t.fs.reduce((v, fc) => v * factorAt(fc, x), t.k), 0);
    const F = (x) => integrand.reduce((s, t) => s + t.k * RULES[t.f].value(t, x), 0);
    return {
      kind: 'integral', type: 'integral', level, form, text, steps, integrand, limits: pts,
      f: fval, F, exact: steps.exact, name: 'f',
    };
  }
  throw new Error('Could not make an integral');
}

// The value of a factor of functions.js at x (for the integrand).
function factorAt(fc, x) {
  const v = {
    x: x, e: Math.E ** x, exp: fc.b ** x, ln: Math.log(x), log: Math.log(x) / Math.log(fc.b),
    sin: Math.sin(x), cos: Math.cos(x), tan: Math.tan(x), csc: 1 / Math.sin(x), sec: 1 / Math.cos(x), cot: 1 / Math.tan(x),
  }[fc.f];
  return v ** fc.p;
}

export const _test = { writeExact, lnOf, Q, xadd, R };
