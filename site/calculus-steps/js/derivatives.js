// Calculus Steps: derivatives by the power rule, the product rule and the quotient rule, written
// out one line at a time like the equations. No DOM here, so the tests can run it in Node.
//
// A polynomial is a list of terms [c, e], meaning c·x^e, in the order they are written. A list
// can hold like terms (a line before they are combined); `combine` tidies it.

export const DERIVATIVE_TYPES = [
  { id: 'power', label: 'Power rule' },
  { id: 'product', label: 'Product rule' },
  { id: 'quotient', label: 'Quotient rule' },
];

const MINUS = '\u2212';
const PRIME = '\u2032';
const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };

const num = (n) => (n < 0 ? MINUS + Math.abs(n) : String(n));
const VAR = '<i class="es-var">x</i>';
const supText = (e) => String(e).split('').map((ch) => SUP[ch]).join('');
const supHtml = (e) => `<sup>${num(e)}</sup>`;

// ---- Polynomials ----

/** Adds up like terms, drops zeros and sorts from the highest power down. */
export function combine(terms) {
  const by = new Map();
  for (const [c, e] of terms) by.set(e, (by.get(e) || 0) + c);
  return [...by].filter(([, c]) => c !== 0).map(([e, c]) => [c, e]).sort((a, b) => b[1] - a[1]);
}

/** The derivative of each term by the power rule (a constant's derivative, 0, is left out). */
export function derive(terms) {
  return combine(terms.filter(([, e]) => e !== 0).map(([c, e]) => [c * e, e - 1]));
}

/** Every term of a times every term of b, in order, before like terms are combined. */
export function multiply(a, b) {
  const out = [];
  for (const [c1, e1] of a) for (const [c2, e2] of b) out.push([c1 * c2, e1 + e2]);
  return out;
}

/** The value of a polynomial at x. */
export function evaluate(terms, x) {
  return terms.reduce((s, [c, e]) => s + c * x ** e, 0);
}

// ---- Writing ----

const piece = (neg, text, html) => ({ neg, text, html });

function join(pieces) {
  if (!pieces.length) return { text: '0', html: '0' };
  let text = '';
  let html = '';
  pieces.forEach((p, i) => {
    const sign = i === 0 ? (p.neg ? MINUS : '') : p.neg ? ` ${MINUS} ` : ' + ';
    text += sign + p.text;
    html += sign + p.html;
  });
  return { text, html };
}

// x^e with no coefficient: "x³", "x", or "x⁰" when keepZero.
function power(e, keepZero = false) {
  if (e === 0 && !keepZero) return { text: '', html: '' };
  if (e === 1) return { text: 'x', html: VAR };
  return { text: 'x' + supText(e), html: VAR + supHtml(e) };
}

function termPiece([c, e], { fraction = false } = {}) {
  const a = Math.abs(c);
  if (e === 0) return piece(c < 0, String(a), String(a));
  if (fraction && e < 0) {
    // 4/x² rather than 4x⁻²
    const p = power(-e);
    return piece(c < 0, `${a}/${p.text}`, frac(String(a), p.html));
  }
  const p = power(e);
  const k = a === 1 ? '' : String(a);
  return piece(c < 0, k + p.text, k + p.html);
}

/** Writes a polynomial, such as "3x⁴ − 5x² + 7". */
export function writePoly(terms, opts = {}) {
  return join(terms.map((t) => termPiece(t, opts)));
}

function frac(top, bottom, big = false) {
  return `<span class="es-frac${big ? ' es-bigfrac' : ''}"><span>${top}</span><span>${bottom}</span></span>`;
}
const fracW = (top, bottom) => ({ text: `(${top.text})/(${bottom.text})`, html: frac(top.html, bottom.html, true) });
const paren = (w) => ({ text: `(${w.text})`, html: `(${w.html})` });
const cat = (...ws) => ({ text: ws.map((w) => w.text).join(''), html: ws.map((w) => w.html).join('') });
const lit = (s, html = s) => ({ text: s, html });
const name = (n, primes = 0) => lit(n + PRIME.repeat(primes) + '(x)', `<i>${n}</i>${PRIME.repeat(primes)}(${VAR})`);

// The power rule brought down on each term: 3x⁴ → 3·4x³, x² → 2x¹, 7 → 0.
function broughtDown(terms) {
  return join(terms.map(([c, e]) => {
    const a = Math.abs(c);
    if (e === 0) return piece(false, '0', '0');
    const ex = e < 0 ? `(${num(e)})` : String(e);
    const p = power(e - 1, true);
    if (a === 1) return piece(c < 0, ex + p.text, ex + p.html);
    return piece(c < 0, `${a}·${ex}${p.text}`, `${a}·${ex}${p.html}`);
  }));
}

// ---- The steps ----

const line = (left, right, note, extra = {}) => ({ kind: 'line', left, right, note, ...extra });

function powerSteps(terms) {
  const hasNegative = terms.some(([, e]) => e < 0);
  const steps = [{ kind: 'start', left: name('f'), right: writePoly(terms, { fraction: true }), note: '' }];
  steps.push(line(lit('(xⁿ)' + PRIME, `(${VAR}<sup><i>n</i></sup>)${PRIME}`), lit('n·xⁿ⁻¹', `<i>n</i>·${VAR}<sup><i>n</i>−1</sup>`),
    'The power rule: bring the exponent down, then take 1 off it', { rule: true, move: { id: 'rule', rule: 'power' } }));
  if (hasNegative) steps.push(line(name('f'), writePoly(terms), 'Rewrite each x in the bottom with a negative exponent', { move: { id: 'neg-exp' } }));
  const [c0, e0] = terms[0];
  steps.push(line(name('f', 1), broughtDown(terms), 'Use the power rule on each term (a number alone gives 0)',
    { move: { id: 'bring-down', first: writePoly([[c0, e0]]).text, firstD: writePoly(derive([[c0, e0]])).text, constant: terms.some(([, e]) => e === 0) } }));
  const d = derive(terms);
  const extras = [];
  if (terms.some(([, e]) => e === 0)) extras.push('drop the 0');
  if (terms.some(([, e]) => e === 1)) extras.push('x⁰ is 1');
  steps.push(line(name('f', 1), writePoly(d), ['Multiply', ...extras].join(', ').replace(/, ([^,]*)$/, extras.length ? ' and $1' : ', $1'),
    { move: { id: 'pr-multiply', constant: terms.some(([, e]) => e === 0), linear: terms.some(([, e]) => e === 1) } }));
  if (d.some(([, e]) => e < 0)) steps.push(line(name('f', 1), writePoly(d, { fraction: true }), 'Write the negative exponents as fractions', { move: { id: 'neg-frac' } }));
  steps.at(-1).answer = true;
  return steps;
}

function piecesSteps(f, g, first, second, rule) {
  const fp = derive(f);
  const gp = derive(g);
  const move = (which, of) => ({ move: { id: 'piece', which, rule, of: writePoly(of).text } });
  return [
    line(lit('f'), writePoly(f), first, move('f', f)),
    line(lit('f' + PRIME), writePoly(fp), 'Its derivative, by the power rule', move('fp', f)),
    line(lit('g'), writePoly(g), second, move('g', g)),
    line(lit('g' + PRIME), writePoly(gp), 'Its derivative, by the power rule', move('gp', g)),
  ];
}

function productSteps(f, g) {
  const fp = derive(f);
  const gp = derive(g);
  const F = writePoly(f), G = writePoly(g), FP = writePoly(fp), GP = writePoly(gp);
  const steps = [{ kind: 'start', left: name('h'), right: cat(paren(F), paren(G)), note: '' }];
  steps.push(line(lit(`(fg)${PRIME}`), lit(`f${PRIME}g + fg${PRIME}`), 'The product rule', { rule: true, move: { id: 'rule', rule: 'product' } }));
  steps.push(...piecesSteps(f, g, 'The first piece', 'The second piece', 'product'));
  steps.push(line(name('h', 1), join([
    piece(false, `(${FP.text})(${G.text})`, `(${FP.html})(${G.html})`),
    piece(false, `(${F.text})(${GP.text})`, `(${F.html})(${GP.html})`),
  ]), `Put the pieces in: f${PRIME}g + fg${PRIME}`, { move: { id: 'plug', rule: 'product' } }));
  const raw = [...multiply(fp, g), ...multiply(f, gp)];
  steps.push(line(lit(''), writePoly(raw.filter(([c]) => c !== 0)), 'Multiply out each part', { move: { id: 'mult-out', rule: 'product' } }));
  const done = combine(raw);
  if (writePoly(done).text !== steps.at(-1).right.text) steps.push(line(lit(''), writePoly(done), 'Combine like terms', { move: { id: 'combine' } }));
  steps.at(-1).left = name('h', 1);
  steps.at(-1).answer = true;
  return steps;
}

function quotientSteps(f, g) {
  const fp = derive(f);
  const gp = derive(g);
  const F = writePoly(f), G = writePoly(g), FP = writePoly(fp), GP = writePoly(gp);
  const bottom = cat(paren(G), lit('²', '<sup>2</sup>'));
  const steps = [{ kind: 'start', left: name('h'), right: fracW(F, G), note: '' }];
  steps.push(line(lit(`(f/g)${PRIME}`, `(${frac('<i>f</i>', '<i>g</i>')})${PRIME}`),
    fracW(lit(`f${PRIME}g ${MINUS} fg${PRIME}`), lit('g²', 'g<sup>2</sup>')), 'The quotient rule (low d-high minus high d-low, over low squared)', { rule: true, move: { id: 'rule', rule: 'quotient' } }));
  steps.push(...piecesSteps(f, g, 'The top', 'The bottom', 'quotient'));
  const plugged = {
    text: `(${FP.text})(${G.text}) ${MINUS} (${F.text})(${GP.text})`,
    html: `(${FP.html})(${G.html}) ${MINUS} (${F.html})(${GP.html})`,
  };
  steps.push(line(name('h', 1), fracW(plugged, bottom), `Put the pieces in: f${PRIME}g ${MINUS} fg${PRIME} over g²`, { move: { id: 'plug', rule: 'quotient' } }));
  const a = multiply(fp, g).filter(([c]) => c !== 0);
  const b = multiply(f, gp).filter(([c]) => c !== 0);
  const A = writePoly(a), B = writePoly(b);
  steps.push(line(lit(''), fracW({ text: `${A.text} ${MINUS} (${B.text})`, html: `${A.html} ${MINUS} (${B.html})` }, bottom), 'Multiply out the top', { move: { id: 'mult-out', rule: 'quotient' } }));
  const negB = b.map(([c, e]) => [-c, e]);
  steps.push(line(lit(''), fracW(writePoly([...a, ...negB]), bottom), 'Take away every term in the ( ): the minus changes each sign', { move: { id: 'minus' } }));
  const top = combine([...a, ...negB]);
  if (writePoly(top).text !== writePoly([...a, ...negB]).text) {
    steps.push(line(lit(''), fracW(writePoly(top), bottom), 'Combine like terms on top', { move: { id: 'combine', top: true } }));
  }
  steps.at(-1).left = name('h', 1);
  steps.at(-1).answer = true;
  return steps;
}

// ---- Making problems ----

const ri = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
function nz(rng, lo, hi) {
  for (;;) { const n = ri(rng, lo, hi); if (n !== 0) return n; }
}
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
function distinctPowers(rng, count, lo, hi) {
  const out = new Set();
  while (out.size < count) out.add(ri(rng, lo, hi));
  return [...out].sort((a, b) => b - a);
}

const MAKERS = {
  power: {
    easy: (rng) => distinctPowers(rng, 2, 1, 5).map((e) => [ri(rng, 1, 9), e]),
    medium: (rng) => [...distinctPowers(rng, 3, 1, 6).map((e) => [nz(rng, -9, 9), e]), [nz(rng, -12, 12), 0]],
    hard: (rng) => [
      ...distinctPowers(rng, 2, 1, 5).map((e) => [nz(rng, -9, 9), e]),
      ...distinctPowers(rng, pick(rng, [1, 2]), 1, 3).map((e) => [nz(rng, -8, 8), -e]),
    ].sort((a, b) => b[1] - a[1]),
  },
  product: {
    easy: (rng) => [[[ri(rng, 1, 5), 1], [ri(rng, 1, 9), 0]], [[ri(rng, 1, 5), 1], [ri(rng, 1, 9), 0]]],
    medium: (rng) => [[[nz(rng, -5, 5), 2], [nz(rng, -9, 9), 0]], [[nz(rng, -5, 5), 1], [nz(rng, -9, 9), 0]]],
    hard: (rng) => [[[nz(rng, -4, 4), 3], [nz(rng, -6, 6), 1]], [[nz(rng, -4, 4), 2], [nz(rng, -9, 9), 0]]],
  },
  quotient: {
    easy: (rng) => [[[ri(rng, 1, 6), 1], [ri(rng, 1, 9), 0]], [[ri(rng, 1, 4), 1], [ri(rng, 1, 9), 0]]],
    medium: (rng) => [[[nz(rng, -6, 6), 1], [nz(rng, -9, 9), 0]], [[1, 2], [ri(rng, 1, 9), 0]]],
    hard: (rng) => pick(rng, [
      () => [[[nz(rng, -5, 5), 2], [nz(rng, -9, 9), 0]], [[nz(rng, -4, 4), 1], [nz(rng, -9, 9), 0]]],
      () => [[[1, 2], [nz(rng, -9, 9), 0]], [[1, 2], [nz(rng, -9, 9), 0]]],
    ])(),
  },
};

export const LEVELS = [
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
];
const LEVEL_IDS = LEVELS.map((l) => l.id);

/**
 * Makes a derivative problem of a type (power, product or quotient) and level, never the same
 * text as `avoid`. Returns { type, level, text, steps, kind: 'derivative', f, g? }.
 */
export function makeDerivative(type = 'power', level = 'easy', rng = Math.random, avoid = '') {
  if (!MAKERS[type]) type = 'power';
  if (!LEVEL_IDS.includes(level)) level = 'easy';
  for (let tries = 0; tries < 200; tries++) {
    const made = MAKERS[type][level](rng);
    let steps;
    let parts;
    if (type === 'power') {
      parts = { f: combine(made) };
      if (parts.f.length < 2) continue;
      steps = powerSteps(parts.f);
    } else {
      const [f, g] = made.map(combine);
      if (f.length < 2 || g.length < 2) continue;
      // A quotient that simplifies (the same top and bottom, or one a multiple of the other) is dull.
      if (type === 'quotient' && f.length === g.length && f.every(([c, e], i) => e === g[i][1] && c * g[0][0] === g[i][0] * f[0][0])) continue;
      parts = { f, g };
      steps = type === 'product' ? productSteps(f, g) : quotientSteps(f, g);
    }
    const text = `${steps[0].left.text} = ${steps[0].right.text}`;
    if (text === avoid) continue;
    return { type, level, text, steps, kind: 'derivative', ...parts };
  }
  throw new Error('Could not make a derivative');
}
