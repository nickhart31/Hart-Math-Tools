// v4 Equation Steps: solves a linear equation in named steps, written the way Hart writes the work
// by hand: circled multipliers with arrows, every product with its signs, like terms circled and
// boxed, side work, the pair that cancels slashed, and the 0 shown before it is dropped.
// Fractions can be cleared with the LCD, or kept the whole way, and a solution can switch from
// keeping them to clearing them at any step. No DOM here, so the tests can run it in Node.
//
// A state is { L, R }: the two sides, as lists of terms (see ../../js/lib/terms.js).
// A step is { id, title, summary, details, hint: { ask, tell }, label, lines, after }:
//   title, summary, details, label: HTML (label is how the move reads on a choice button)
//   lines: what the step writes on the board, in order. Each line is
//     { kind, l, r, wide?, terms? } with kind one of
//       'eq'     a line of the equation (terms: { L, R } for the tests)
//       'prod'   the equation again, with each product or each sum of like terms worked out: its answer is under it
//       'op'     an amount written under both sides, with a line under it
//       'den'    both sides written over a divisor
//       'side'   side work (l and r, or wide across the board)
//       'branch' the "or clear the fractions here" box
//       'check'  a line of the check; 'verdict' no solution / infinitely many
//   after: the state the step leaves.
import {
  MINUS, rat, add, mul, neg, lcm, isZero, isOne, hasLetter, timesTerm, overTerm, minusTerm, factorOf,
  collect, expand, lettersIn, htmlStyle, termBody, sideText, numberText, makeTerm,
} from '../../js/lib/terms.js';
import { solve as solveV2, VERDICTS } from './equations.js';

// ---- Writing ----

export const V = (l) => `<i class="es-var">${l}</i>`;
export const FR = (top, den) => `<span class="es-frac"><span>${top}</span><span>${den}</span></span>`;
const BIG = (top, den) => `<span class="es-frac es-bigfrac"><span>${top}</span><span>${den}</span></span>`;
const HTML = htmlStyle(V, FR);
const body = (t) => termBody(t, HTML, t.one);
const plainBody = (t) => termBody(t, undefined, t.one);
const abs = (t) => ({ ...t, v: t.v.p < 0 ? neg(t.v) : t.v });
const isNeg = (t) => t.v.p < 0;
/** +3x, −12x, +2/3: a term with its sign, always. */
const signed = (t) => (isNeg(t) ? MINUS : '+') + body(abs(t));
const signedText = (t) => (isNeg(t) ? MINUS : '+') + plainBody(abs(t));
/** A term as it is written in a line: −3x first, or " − 3x" after another term. */
const joined = (t, first, inner = body(abs(t))) => (first ? (isNeg(t) ? MINUS : '') : isNeg(t) ? ` ${MINUS} ` : ' + ') + inner;

let uid = 0;
const nextId = () => `v4m${++uid}`;

/** A side, with a hook to mark each term: mark(t, i, innerHtml) returns the html for its body. */
function sideHtml(items, mark = (t, i, h) => h) {
  return items.map((t, i) => {
    if (t.k === 'g') return joined(t, i === 0, mark(t, i, groupHtml(t)));
    return joined(t, i === 0, mark(t, i, body(abs(t))));
  }).join('');
}
function groupHtml(g, factorHtml, innerHtml) {
  const f = abs(factorOf(g));
  const fh = factorHtml ?? (isOne(f) ? '' : body(f));
  return `${fh}(${innerHtml ?? sideHtml(g.items)})`;
}
const ghost = (h) => `<span class="v4-ghost">${h}</span>`;
const slash = (h) => `<span class="v4-slash">${h}</span>`;
const red = (h) => `<span class="v4-mult">${h}</span>`;
const tag = (h) => `<span class="v4-why">${h}</span>`;
const pos = (h) => `<span class="v4-pos">${h}</span>`;
const negc = (h) => `<span class="v4-neg">${h}</span>`;
const colour = (t, h) => (isNeg(t) ? negc(h) : pos(h));
const cancel = (h, one, down = false) => `<span class="v4-cancel${down ? ' v4-down' : ''}" data-one="${one}">${h}</span>`;
// A result that shows its sign rule under it when it is tapped.
const reveal = (res, rule) => `<button type="button" class="v4-res v4-signs" aria-expanded="false">${res}</button><span class="v4-why" hidden>${rule}</span>`;
const under = (top, res) => `<span class="v4-prod"><span>${top}</span>${res}</span>`;
const prod = (top, res, rule) => under(top, reveal(res, rule));
// What a 'prod' line leaves alone: it keeps its size, so it stays under itself in the line above.
const same = (h) => `<span class="v4-same">${h}</span>`;
const ring = (h, kind, extra = '') => `<span class="v4-c" data-ring="${kind}"${extra}>${h}</span>`;
const boxed = (h) => `<span class="v4-c" data-box="n">${h}</span>`;
const S = (neg1) => (neg1 ? MINUS : '+');
const timesRule = (a, b, op = '×') => `${S(isNeg(a))} ${op} ${S(isNeg(b))} = ${S(isNeg(a) !== isNeg(b))}`;
const ruleWords = (a, b) => (isNeg(a) === isNeg(b) ? 'same signs make a positive' : 'different signs make a negative');
const list = (names) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0] ?? '');
const sideName = (s) => (s === 'L' ? 'left' : 'right');

const eqLine = (L, R, extra = {}) => ({ kind: 'eq', l: sideHtml(L), r: sideHtml(R), terms: { L, R }, ...extra });
const N0 = () => makeTerm('n', rat(0));
const tidy = (s) => {
  const live = s.filter((q) => !isZero(q)).map(({ one, ...q }) => q);
  return live.length ? live : [N0()];
};

// ---- Looking at a state ----

const groupsIn = (s) => s.some((t) => t.k === 'g');
const repeats = (s) => new Set(s.map((t) => t.k)).size < s.length;
/** A fraction that can be cleared with a whole-number LCD (not a decimal, no letters underneath). */
const clearable = (t) => t.k !== 'g' && t.v.q > 1 && !t.v.d && !t.k.includes('/');
export const hasFractions = ({ L, R }) => !groupsIn(L) && !groupsIn(R) && [...L, ...R].some(clearable);
const lcdOf = ({ L, R }) => [...L, ...R].filter((t) => t.k !== 'g' && !t.v.d && !t.k.includes('/')).reduce((m, t) => lcm(m, t.v.q), 1);
const varTerms = (s, v) => s.filter((t) => t.k !== 'g' && hasLetter(t.k, v));

// ---- The moves ----
// Each returns a step, or null if it can't be done here.

function distribute(st, v) {
  const sides = [st.L, st.R];
  if (!sides.some(groupsIn)) return null;
  const factors = [];
  const marked = sides.map((s) => s.map((t, i) => {
    if (t.k !== 'g') return joined(t, i === 0);
    const f = factorOf(t);
    const ids = t.items.map(() => nextId());
    const fh = i === 0 && !isNeg(f) ? body(f) : signed(f);
    factors.push(i === 0 && !isNeg(f) ? body(f) : signed(f));
    const inner = t.items.map((u, j) => joined(u, j === 0, `<span id="${ids[j]}">${u.k === 'g' ? groupHtml(u) : body(abs(u))}</span>`)).join('');
    // The sign in front is written once, inside the ring with its number.
    return `${i === 0 ? '' : ' '}${ring(fh, 'm', ` data-arrows="${ids.join(' ')}"`)}(${inner})`;
  }).join(''));
  const products = [];
  const sideWork = [[], []];
  const prodSide = (s, si) => s.map((t, i) => {
    if (t.k !== 'g') return same(joined(t, i === 0));
    const f = factorOf(t);
    return (i === 0 ? '' : ' + ') + expand([t]).map((r, j) => {
      const u = t.items[j];
      products.push({ f, u, r });
      if (f.v.q > 1 && !f.v.d && u.k === 'n' && u.v.q === 1) {
        const w = abs(u);
        sideWork[si].push(`${body(abs(f))} · ${body(w)} = ${body(abs(f))} · ${FR(plainBody(w), 1)} = ${FR(Math.abs(f.v.p * u.v.p), f.v.q)} = ${body(abs(r))}`);
      }
      return prod(`(${signed(f)})(${signed(u)})`, colour(r, signed(r)), timesRule(f, u));
    }).join(' + ');
  }).join('');
  const L = expand(st.L);
  const R = expand(st.R);
  const lines = [
    { kind: 'eq', l: marked[0], r: marked[1], arrows: true, terms: { L: st.L, R: st.R } },
    { kind: 'prod', l: prodSide(st.L, 0), r: prodSide(st.R, 1) },
  ];
  if (sideWork.some((w) => w.length)) lines.push({ kind: 'side', l: sideWork[0].join('<br>'), r: sideWork[1].join('<br>') });
  lines.push(eqLine(L, R));
  const negs = products.filter((p) => isNeg(p.r));
  const fs = list([...new Set(factors.map((f) => f.replace(/^\+/, '')))]);
  return {
    id: 'distribute',
    title: 'Distributive property',
    summary: `Multiply ${fs} by every term inside the parentheses, signs and all.`,
    details: [
      `Circle ${fs} with ${factors.length > 1 ? 'their signs' : 'its sign'}: the sign in front belongs to the number.${factors.some((f) => !f.startsWith('+') && !f.startsWith(MINUS)) ? ' A number with no sign in front is positive.' : ''}`,
      ...products.map((p) => `(${signed(p.f)})(${signed(p.u)}) = ${signed(p.r)}: ${ruleWords(p.f, p.u)}.`),
      ...(negs.length ? [`Adding a negative is the same as subtracting, so + (${signed(negs[0].r)}) is written ${MINUS} ${body(abs(negs[0].r))}.`] : []),
      ...firstSigns(L, R, v),
    ],
    hint: {
      ask: `See the parentheses? What should the ${fs} in front do to each term inside?`,
      tell: `Distribute: multiply ${fs} by every term inside the parentheses, signs and all.`,
    },
    label: `Distribute ${fs}: multiply by each term inside`,
    lines,
    after: { L, R },
  };
}

function clearFractions(st, v) {
  if (!hasFractions(st)) return null;
  const n = lcdOf(st);
  const lcd = makeTerm('n', rat(n));
  const dens = [...new Set([...st.L, ...st.R].filter(clearable).map((t) => t.v.q))].sort((a, b) => a - b);
  const top = Math.max(...dens);
  const multiples = [];
  for (let m = top; m <= n; m += top) multiples.push(m);
  const others = dens.filter((d) => d !== top);
  const work = `denominators: ${dens.join(', ')} &nbsp;→&nbsp; multiples of ${top}: ${multiples.map((m) => (m === n ? `<b>${m}</b>` : m)).join(', ')}`
    + (others.length ? ` &nbsp;→&nbsp; ${list(others.map(String))} ${others.length > 1 ? 'both go' : 'goes'} into ${n}` : '');
  const M = red(`(+${n})`);
  // The first line: the LCD written in front of every term, nothing crossed out yet. A fraction is
  // written n · a/b, in the same shape as the next line, where the numbers that divide out are crossed out.
  const letterHtml = (t) => (t.k === 'n' ? '' : sideHtml([makeTerm(t.k, rat(1))]));
  const timesSide = (s) => s.map((t, i) => (clearable(t)
    ? joined(t, i === 0, `${red(n)}·${FR(Math.abs(t.v.p), t.v.q)}${letterHtml(t)}`)
    : (i ? ' + ' : '') + M + `(${signed(t)})`)).join('');
  const details = [];
  const cancelSide = (s) => s.map((t, i) => {
    const r = timesTerm(lcd, t);
    if (clearable(t)) {
      const k = n / t.v.q;
      const letters = letterHtml(t);
      details.push(`${n} ÷ ${t.v.q} = ${k}, so ${n} · ${body(t)} = ${k} · ${Math.abs(t.v.p)}${t.k === 'n' ? '' : plainBody(makeTerm(t.k, rat(1)))} = ${body(r)}.`);
      return joined(t, i === 0, `${cancel(n, k)}·${FR(Math.abs(t.v.p), cancel(t.v.q, 1, true))}${letters}`);
    }
    if (isNeg(t)) {
      details.push(`(+${n})(${signed(t)}) = ${signed(r)}: positive times negative is negative.`);
      return (i ? ' + ' : '') + prod(`(+${n})(${signed(t)})`, colour(r, signed(r)), timesRule(lcd, t));
    }
    return joined(r, i === 0);
  }).join('');
  const after = { L: st.L.map((t) => timesTerm(lcd, t)), R: st.R.map((t) => timesTerm(lcd, t)) };
  return {
    id: 'clear',
    title: 'Clear the fractions: multiply every term by the LCD',
    summary: `Multiply every term on both sides by ${n}, the least common denominator, so there are no fractions left.`,
    details: [
      `The denominators are ${list(dens.map(String))}. ${n} is the smallest number they all go into.`,
      `Every term gets multiplied, even the ones with no fraction, or the two sides stop being equal.`,
      `First write ${n} in front of every term. On the next line, cross out what divides out: each denominator goes into ${n}, and the small number is what is left.`,
      ...details,
    ],
    hint: {
      ask: `What number could every denominator (${list(dens.map(String))}) go into? Multiplying by it gets rid of the fractions.`,
      tell: `Multiply every term on both sides by ${n}, the least common denominator.`,
    },
    label: `Clear the fractions: multiply every term by ${n}`,
    lcd: n,
    lines: [
      { kind: 'side', wide: work },
      { kind: 'eq', l: timesSide(st.L), r: timesSide(st.R) },
      { kind: 'eq', l: cancelSide(st.L), r: cancelSide(st.R), cancel: true },
      eqLine(after.L, after.R),
    ],
    after,
  };
}

// Adds up a list of like terms, as side work: 3x + (−12x) = −9x, or −2 + (+1/2) = −4/2 + 1/2 = −3/2.
function addUp(terms) {
  const total = terms.reduce((s, t) => ({ k: t.k, v: add(s.v, t.v) }), { k: terms[0].k, v: rat(0, 1, terms[0].v.d) });
  const res = makeTerm(total.k, total.v);
  let h = terms.map((t, i) => (i === 0 ? signedFirst(t) : ` + (${signed(t)})`)).join('');
  const qs = terms.map((t) => t.v.q);
  const alike = qs.every((q) => q === qs[0]);
  const rewritten = !alike && !terms.some((t) => t.v.d || t.k.includes('/')); // over a common denominator
  if (rewritten) {
    const d = qs.reduce(lcm, 1);
    const letters = terms[0].k === 'n' ? '' : sideHtml([makeTerm(terms[0].k, rat(1))]);
    h += ` = ${terms.map((t, i) => joined(t, i === 0, FR(`${Math.abs(t.v.p) * (d / t.v.q)}${letters}`, d))).join('')}`;
  }
  const signs = new Set(terms.map(isNeg));
  const words = terms.length === 2 && !isZero(res)
    ? signs.size === 1
      ? `${signedFirst(terms[0])} and ${signed(terms[1])} have the same sign, so add and keep the sign: ${signed(res)}.`
      : `${signedFirst(terms[0])} and ${signed(terms[1])} have different signs, so subtract the sizes and keep the sign of the bigger one: ${signed(res)}.`
    : isZero(res) ? `${list(terms.map(signed))} add to 0.` : `${list(terms.map(signed))} add to ${signed(res)}.`;
  const answer = isZero(res) ? '0' : colour(res, signed(res));
  return { html: `${h} = ${answer}${terms.length === 2 && signs.size === 2 && !isZero(res) ? tag('different signs') : ''}`, answer, res, words, rewritten };
}
const signedFirst = (t) => (isNeg(t) ? MINUS : '') + body(abs(t));

/**
 * Two notes on when the first term of a side is written with a sign: positive, then negative. The
 * examples are the first terms of the new line, or 6x and −6x when neither is that kind.
 */
function firstSigns(L, R, v) {
  const firsts = [L[0], R[0]].filter((t) => !isZero(t));
  const plus = firsts.find((t) => !isNeg(t)) ?? makeTerm(v, rat(6));
  const minus = firsts.find(isNeg) ?? makeTerm(v, rat(-6));
  return [
    `If the first term on a side is positive, it doesn't need a sign: write ${body(plus)}, not ${signed(plus)}.`,
    `If the first term on a side is negative, it always needs its sign: write ${signed(minus)}.`,
  ];
}
/** Why a side is left as it is when like terms are combined. */
function nothingToCombine(s, side) {
  if (s.length === 1) return `The ${side} side has only one term, ${signedFirst(s[0])}, so there is nothing to combine.`;
  const terms = list(s.map((t, i) => (i === 0 ? signedFirst(t) : signed(t))));
  return `${s.length === 2 ? `${terms} are not like terms` : `No two of ${terms} are like terms`}, so the ${side} side stays the same.`;
}
function combine(st, v) {
  if (!repeats(st.L) && !repeats(st.R)) return null;
  const mark = (s) => sideHtml(s, (t, i, h) => (hasLetter(t.k, v) ? ring(h, 'x') : boxed(h)));
  const markSigned = (s) => s.map((t, i) => (i === 0 ? '' : ' ') + (hasLetter(t.k, v) ? ring((i === 0 ? signedFirst : signed)(t), 'x') : boxed((i === 0 ? signedFirst : signed)(t)))).join('');
  const work = [[], []];
  const words = [];
  const combos = [];
  [st.L, st.R].forEach((s, si) => {
    const kinds = [...new Set(s.map((t) => t.k))];
    if (kinds.length === s.length) words.push(nothingToCombine(s, si ? 'right' : 'left'));
    for (const k of kinds) {
      const like = s.filter((t) => t.k === k);
      if (like.length < 2) continue;
      const a = addUp(like);
      if (a.rewritten) work[si].push(a.html);
      words.push(a.words);
      combos.push({ side: si ? 'R' : 'L', terms: like });
    }
  });
  const L = collect(st.L, v);
  const R = collect(st.R, v);
  // The like terms put together in parentheses, always with a + between them, in the order of the next line.
  const together = (s, next) => {
    const kinds = [...new Set([...next, ...s].map((t) => t.k))].filter((k) => s.some((t) => t.k === k));
    return kinds.map((k, i) => {
      const like = s.filter((t) => t.k === k);
      if (like.length < 2) return same(joined(like[0], i === 0));
      const sum = like.map((t, j) => (j === 0 ? signedFirst(t) : ` + ${isNeg(t) ? `(${signed(t)})` : body(t)}`)).join('');
      return `${i === 0 ? '' : ' + '}${under(`(${sum})`, `<span class="v4-res">${addUp(like).answer}</span>`)}`;
    }).join('');
  };
  const first = combos[0];
  return {
    id: 'combine',
    title: 'Combine like terms on each side',
    summary: `Put the like terms on each side together. Only terms with the same letters combine, and they stay on their own side of the =.`,
    details: [
      'Circle the variable terms and box the constants, each with the sign in front of it.',
      ...words,
      ...firstSigns(L, R, v),
    ],
    hint: {
      ask: `Look at each side on its own. Is there more than one ${v} term, or more than one constant, on the same side?`,
      tell: `Combine like terms on each side: ${list(combos.map((c) => list(c.terms.map(signed))))}.`,
    },
    label: `Combine ${list(first.terms.map((t, i) => (i === 0 ? signedFirst(t) : signed(t))))} on the ${sideName(first.side)}${combos.length > 1 ? ' (and the other like terms)' : ''}`,
    lines: [
      { kind: 'eq', l: markSigned(st.L), r: markSigned(st.R), terms: { L: st.L, R: st.R } },
      { kind: 'prod', l: together(st.L, L), r: together(st.R, R) },
      ...(work.some((w) => w.length) ? [{ kind: 'side', l: work[0].join('<br>'), r: work[1].join('<br>') }] : []),
      eqLine(L, R),
    ],
    after: { L, R },
  };
}

/** Why the 0 on a side can go. A term with a letter isn't combined with it: they aren't like terms. */
function addingZero(before, after) {
  const why = `Adding 0 to anything leaves it the same, so ${sideHtml(before)} is just ${sideHtml(after)}.`;
  if (after.length > 1 || after[0].k === 'n') return why;
  const [a, b] = before.map((t, i) => (i === 0 ? signedFirst(t) : isNeg(t) ? signed(t) : body(t)));
  return `${a} and ${b} aren't written as like terms, so we're not combining them. ${why}`;
}

/** Adds t to both sides. kind: 'x' (moving a variable term) or 'n' (moving the rest). */
function addToBoth(st, v, t, why = '') {
  const verb = isNeg(t) ? 'Subtract' : 'Add';
  const amount = body(abs(t));
  const raw = [];
  const slashAt = [-1, -1];
  const opCells = [];
  const work = [[], []];
  const words = [];
  [st.L, st.R].forEach((s, si) => {
    const at = s.findIndex((q) => q.k === t.k);
    const op = `<span class="es-op">${signed(t)}</span>`;
    if (at < 0) {
      raw.push([...s.filter((q) => !isZero(q)), t]);
      opCells.push(ghost(`${sideHtml(s)} `) + op);
      words.push(`The ${sideName(si ? 'R' : 'L')} side has no like term, so ${signed(t)} is written on the end.`);
      return;
    }
    const sum = { k: t.k, v: add(s[at].v, t.v) };
    const cancels = isZero(sum);
    if (cancels) slashAt[si] = at;
    raw.push(s.map((q, i) => (i === at ? (cancels ? N0() : sum) : q)));
    const before = s.slice(0, at);
    const afterT = s.slice(at + 1);
    const pre = before.length ? `${sideHtml(before)} ` : '';
    const post = afterT.length ? ` ${afterT.map((q) => joined(q, false).trim()).join(' ')}` : '';
    opCells.push(ghost(pre) + (cancels ? slash(op) : op) + ghost(post));
    const a = addUp([s[at], t]);
    if (cancels) words.push(`${signedFirst(s[at])} + (${signed(t)}) = 0: a number and its opposite add to 0. Slash the pair that cancels.`);
    else {
      words.push(a.words);
      if (s[at].v.q !== t.v.q && !s[at].v.d && !t.v.d && !t.k.includes('/')) work[si].push(a.html);
    }
  });
  const marked = [st.L, st.R].map((s, si) => sideHtml(s, (q, i, h) => (i === slashAt[si] ? slash(h) : h)));
  // A slashed term keeps its sign inside the slash, so " − 3" is struck through, not just "3".
  const markSlash = (s, si) => s.map((q, i) => {
    if (i !== slashAt[si]) return joined(q, i === 0);
    return (i === 0 ? '' : ' ') + slash(i === 0 ? signedFirst(q) : `${isNeg(q) ? MINUS : '+'} ${body(abs(q))}`);
  }).join('');
  const L = tidy(raw[0]);
  const R = tidy(raw[1]);
  const lines = [
    { kind: 'eq', l: markSlash(st.L, 0), r: markSlash(st.R, 1), terms: { L: st.L, R: st.R } },
    { kind: 'op', l: opCells[0], r: opCells[1] },
  ];
  if (work.some((w) => w.length)) lines.push({ kind: 'side', l: work[0].join('<br>'), r: work[1].join('<br>') });
  lines.push(eqLine(raw[0], raw[1]));
  // The sides with a 0 to drop, such as 7x + 0.
  const zeros = [[raw[0], L], [raw[1], R]].filter(([a, b]) => sideText(a) !== sideText(b));
  const zero = zeros.length > 0;
  if (zero) lines.push(eqLine(L, R));
  void marked;
  const isX = hasLetter(t.k, v);
  return {
    id: isX ? 'add-x' : 'add',
    title: `${verb} ${amount} ${isNeg(t) ? 'from' : 'to'} both sides`,
    summary: why || `${verb} ${amount} ${isNeg(t) ? 'from' : 'to'} both sides.`,
    details: [...words, ...zeros.map(([a, b]) => addingZero(a, b))],
    hint: { ask: '', tell: '' },
    label: `${verb} ${amount} ${isNeg(t) ? 'from' : 'to'} both sides`,
    term: t,
    lines,
    after: { L, R },
  };
}

function moveX(st, v, from) {
  const [l, r] = [varTerms(st.L, v)[0], varTerms(st.R, v)[0]];
  if (!l || !r || varTerms(st.L, v).length > 1 || varTerms(st.R, v).length > 1 || l.k !== r.k) return null;
  const gone = from === 'L' ? l : r;
  const keep = from === 'L' ? 'R' : 'L';
  const t = minusTerm(gone);
  const step = addToBoth(st, v, t);
  const gap = add(l.v, neg(r.v)).p;
  const staysPositive = gap === 0 || (keep === 'L' ? gap > 0 : gap < 0);
  step.summary = `${step.label} so ${V(v)} is only on one side.${staysPositive && gap !== 0 ? ` That keeps the ${V(v)} term positive.` : ''}`;
  step.hint = {
    ask: `There are ${v} terms on both sides. Which one could you get rid of, and how?`,
    tell: `${step.label}, so ${v} is only on the ${sideName(keep)} side.`,
  };
  step.cancels = gap === 0;
  return step;
}

function moveRest(st, v, side) {
  const s = side === 'L' ? st.L : st.R;
  if (!varTerms(s, v).length) return null;
  const extra = s.find((t) => t.k !== 'g' && !hasLetter(t.k, v) && !isZero(t));
  if (!extra || s.length < 2) return null;
  const t = minusTerm(extra);
  const step = addToBoth(st, v, t);
  step.summary = `${step.label} so the ${V(v)} term is by itself. ${isNeg(t) ? 'Subtracting' : 'Adding'} undoes the ${signed(extra)}.`;
  step.hint = {
    ask: `On the ${sideName(side)} side, what else is with the ${v} term? What would undo it?`,
    tell: `${step.label} to undo the ${signed(extra)}.`,
  };
  return step;
}

/** The side the variable is alone on, if it is: one term with the variable, nothing else, and no variable on the other side. */
function isolated(st, v) {
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? st.L : st.R;
    const o = side === 'L' ? st.R : st.L;
    if (s.length === 1 && s[0].k !== 'g' && hasLetter(s[0].k, v) && !varTerms(o, v).length && !groupsIn(o)) return side;
  }
  return null;
}
const lone = (v) => makeTerm(v, rat(1));

const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
/** The biggest prime in n. */
function topPrime(n) {
  let p = 2;
  while (p * p <= n) if (n % p === 0) n /= p; else p++;
  return n;
}
/**
 * A number in the pieces a teacher would see first: 9 is [9], 28 is [4, 7] and 63 is [7, 9], from the
 * times tables up to 12 × 12. A bigger prime comes out on its own: 26 is [2, 13].
 */
function pieces(n) {
  if (n === 1) return [];
  if (n <= 12) return [n];
  for (let p = Math.floor(Math.sqrt(n)); p > 1; p--) if (n % p === 0 && n / p <= 12) return [p, n / p];
  const prime = topPrime(n);
  if (prime > 12) return [...pieces(n / prime), prime];
  let d = 12;
  while (n % d) d--;
  return [...pieces(n / d), d];
}
/**
 * How to simplify top/bottom: both written as factors, with what cancels. Common facts come first,
 * and a number is only broken down as far as it helps:
 *   42/56 = (7 · 6)/(7 · 8): both are in the times tables. The 7s cancel, and 6/8 is 3/4.
 *   78/52 = (2 · 3 · 13)/(4 · 13): a bigger prime they share. The 13s cancel, and 2/4 is 1/2.
 *   252/28 = (4 · 7 · 9)/(4 · 7): anything else, with the same pieces on the top and the bottom.
 * Returns { top, bottom }, lists of { n, to }: a number, and what it is crossed out and becomes (no
 * `to` if it stays). null if nothing cancels.
 */
export function factored(top, bottom) {
  const g = gcd(top, bottom);
  if (g === 1) return null;
  const out = (n) => ({ n, to: 1 });
  const stay = (n) => ({ n });
  const reduced = (n, by) => (n === 1 ? [] : [by === 1 ? stay(n) : { n, to: n / by }]);
  if (top === bottom) return { top: [out(top)], bottom: [out(top)] };
  for (let d = Math.min(g, 12); d > 1; d--) {
    const [a, b] = [top / d, bottom / d];
    if (g % d || a > 12 || b > 12) continue;
    const h = gcd(a, b);
    return { top: [out(d), ...reduced(a, h)], bottom: [out(d), ...reduced(b, h)] };
  }
  const prime = topPrime(g);
  if (prime > 12 && bottom / prime <= 12) {
    const [a, b] = [top / prime, bottom / prime];
    const h = gcd(a, b);
    return { top: [...reduced(h, h), ...pieces(a / h).map(stay), out(prime)], bottom: [...reduced(b, h), out(prime)] };
  }
  const shared = pieces(g).map(out);
  return { top: [...shared, ...pieces(top / g).map(stay)], bottom: [...shared, ...pieces(bottom / g).map(stay)] };
}
/** The same, in words. */
function factoredWords(top, bottom, parts) {
  const split = [[top, parts.top], [bottom, parts.bottom]].filter(([, fs]) => fs.length > 1).map(([n, fs]) => `${n} as ${fs.map((f) => f.n).join(' · ')}`);
  const crossed = [parts.top, parts.bottom].map((fs) => fs.filter((f) => f.to));
  const same = crossed[0].filter((f) => crossed[1].some((q) => q.n === f.n));
  const [a, b] = crossed.map((fs) => fs.find((f) => !same.some((q) => q.n === f.n)));
  return `${split.length ? `Write ${list(split)}. ` : ''}The ${list([...new Set(same.map((f) => `${f.n}s`))])} cancel${a ? `, and ${FR(a.n, b.n)} is ${b.to === 1 ? a.to : FR(a.to, b.to)}` : ''}.`;
}

function divide(st, v) {
  const side = isolated(st, v);
  if (!side) return null;
  const s = side === 'L' ? st.L : st.R;
  const c = overTerm(s[0], lone(v));
  if (isOne(c)) return null;
  const by = (q) => overTerm(q, c);
  const other = side === 'L' ? st.R : st.L;
  const cHtml = body(c.v.p < 0 ? c : c).replace(/^/, isNeg(c) ? MINUS : '');
  const cText = isNeg(c) ? `${MINUS}${body(abs(c))}` : body(c);
  const denCell = (h) => BIG(h, red(cText));
  const varTop = `${cancel(cText, 1)}${sideHtml([lone(v)])}`;
  const varCancel = BIG(varTop, cancel(cText, 1, true));
  const after = side === 'L' ? { L: [{ ...lone(v), one: true }], R: other.map(by) } : { L: other.map(by), R: [{ ...lone(v), one: true }] };
  const res = (side === 'L' ? after.R : after.L);
  const details = [`${cText} ÷ ${cText} = 1, so cross them out and write 1.`];
  const work = [];
  let simplify = ''; // the other side as factors, with what cancels crossed out
  if (other.length === 1 && other[0].k === 'n') {
    const o = other[0];
    const r = res[0];
    if (isNeg(c) || isNeg(o)) {
      work.push(`(${signed(o)}) ÷ (${signed(c)}) = ${reveal(colour(r, signed(r)), timesRule(o, c, '÷'))}`);
      details.push(`(${signed(o)}) ÷ (${signed(c)}) = ${signed(r)}: ${ruleWords(o, c)}.`);
    } else details.push(`Both are positive, so the answer is positive: ${body(o)} ÷ ${body(c)} = ${body(r)}.`);
    const [top, bottom] = [Math.abs(o.v.p), Math.abs(c.v.p)];
    const parts = !c.v.d && !o.v.d && c.k === 'n' && o.v.q === 1 && c.v.q === 1 && top ? factored(top, bottom) : null;
    if (parts) {
      const times = (list, down) => list.map((f) => (f.to ? cancel(f.n, f.to, down) : f.n)).join(' · ');
      simplify = `${isNeg(r) ? MINUS : ''}${BIG(times(parts.top, false), times(parts.bottom, true))}`;
      details.push(`${factoredWords(top, bottom, parts)} What is left is ${body(abs(r))}.`);
    }
  }
  if (c.k !== 'n') details.push(`This works as long as ${list(lettersIn([c]))} ${lettersIn([c]).length > 1 ? 'are' : 'is'} not 0.`);
  const lines = [
    side === 'L'
      ? { kind: 'den', l: denCell(sideHtml(s)), r: denCell(sideHtml(other)) }
      : { kind: 'den', l: denCell(sideHtml(other)), r: denCell(sideHtml(s)) },
    side === 'L'
      ? { kind: 'den', l: varCancel, r: simplify || sideHtml(res) }
      : { kind: 'den', l: simplify || sideHtml(res), r: varCancel },
  ];
  if (work.length) lines.push(side === 'L' ? { kind: 'side', l: '', r: work.join('<br>') } : { kind: 'side', l: work.join('<br>'), r: '' });
  lines.push(eqLine(after.L, after.R));
  return {
    id: 'div',
    title: `Divide both sides by ${cText}`,
    summary: `${V(v)} is multiplied by ${cText}, so divide both sides by ${cText}. ${isNeg(c) ? 'Dividing by a negative changes the signs.' : ''}`.trim(),
    details: [...details, `1${v} is the same as ${v}.`],
    hint: { ask: `${v} is being multiplied by ${cText}. What undoes multiplying?`, tell: `Divide both sides by ${cText}.` },
    label: `Divide both sides by ${cText}`,
    lines,
    after,
  };
}

// p1/q1 · p2/q2 written with cross-cancelling, as html.
function crossCancel(p1, q1, p2, q2) {
  const g1 = gcd(p1, q2);
  const g2 = gcd(p2, q1);
  const n = (x, g, down) => (g > 1 ? cancel(x, x / g, down) : String(x));
  return `${FR(n(p1, g1), n(q1, g2, true))} · ${FR(n(p2, g2), n(q2, g1, true))}`;
}

function reciprocal(st, v) {
  const side = isolated(st, v);
  if (!side) return null;
  const s = side === 'L' ? st.L : st.R;
  const c = overTerm(s[0], lone(v));
  if (c.k !== 'n' || c.v.q === 1 || c.v.d) return null;
  const flip = makeTerm('n', rat(c.v.q, c.v.p));
  const other = side === 'L' ? st.R : st.L;
  const fh = red(`(${isNeg(flip) ? MINUS : ''}${FR(Math.abs(flip.v.p), flip.v.q)})`);
  const times = (h) => `${fh}${h}`;
  const varSide = `${crossCancel(Math.abs(flip.v.p), flip.v.q, Math.abs(c.v.p), c.v.q)}${sideHtml([lone(v)])}`;
  const after = side === 'L'
    ? { L: [{ ...lone(v), one: true }], R: other.map((q) => timesTerm(flip, q)) }
    : { L: other.map((q) => timesTerm(flip, q)), R: [{ ...lone(v), one: true }] };
  const res = side === 'L' ? after.R : after.L;
  let otherHtml;
  if (other.length === 1 && other[0].k === 'n' && !other[0].v.d) {
    const o = other[0];
    otherHtml = `${isNeg(flip) !== isNeg(o) ? MINUS : ''}${crossCancel(Math.abs(flip.v.p), flip.v.q, Math.abs(o.v.p), o.v.q)}`;
  } else otherHtml = `${fh}(${sideHtml(other)})`;
  const ch = `${isNeg(c) ? MINUS : ''}${FR(Math.abs(c.v.p), c.v.q)}`;
  const flipH = flip.v.q === 1 ? numberText(flip.v) : `${isNeg(flip) ? MINUS : ''}${FR(Math.abs(flip.v.p), flip.v.q)}`;
  const lines = side === 'L'
    ? [{ kind: 'eq', l: times(sideHtml(s)), r: times(other.length > 1 ? `(${sideHtml(other)})` : sideHtml(other)) },
      { kind: 'den', l: varSide, r: otherHtml }]
    : [{ kind: 'eq', l: times(other.length > 1 ? `(${sideHtml(other)})` : sideHtml(other)), r: times(sideHtml(s)) },
      { kind: 'den', l: otherHtml, r: varSide }];
  lines.push(eqLine(after.L, after.R));
  return {
    id: 'recip',
    title: `Multiply both sides by ${flipH}${flip.v.q === 1 ? `, the reciprocal of ${ch}` : ', the reciprocal'}`,
    summary: `${V(v)} is multiplied by ${ch}. Multiplying by its flip, ${flipH}, undoes it. (That is the same as dividing by ${ch}.)`,
    details: [
      'Cancel before multiplying: a number on top and the same number on the bottom divide out to 1.',
      `${ch} times ${flipH} is 1, which leaves 1${v}.`,
      ...(isNeg(flip) ? ['Both are negative, so their product is positive.'] : []),
      `The other side comes to ${sideHtml(res)}.`,
    ],
    hint: { ask: `${v} is multiplied by the fraction ${plainBody(abs(c))}. What could you multiply by to make it 1?`, tell: `Multiply both sides by ${plainBody(abs(flip))}, the reciprocal.` },
    label: `Multiply both sides by ${flipH}`,
    lines,
    after,
  };
}

// ---- Planning ----

/** The move the board recommends next, or null when the variable is alone. path: 'clear' or 'keep'. */
export function nextMove(st, v, path) {
  if (groupsIn(st.L) || groupsIn(st.R)) return { id: 'distribute' };
  if (path === 'clear' && hasFractions(st)) return { id: 'clear' };
  if (repeats(st.L) || repeats(st.R)) return { id: 'combine' };
  const [l, r] = [varTerms(st.L, v)[0], varTerms(st.R, v)[0]];
  if (l && r) {
    // Keep the variable on the side with the bigger coefficient, so it stays positive.
    const gap = add(l.v, neg(r.v)).p;
    return { id: 'add-x', from: gap >= 0 ? 'R' : 'L' };
  }
  const side = l ? 'L' : 'R';
  const s = side === 'L' ? st.L : st.R;
  if (s.some((t) => !hasLetter(t.k, v) && !isZero(t))) return { id: 'add', side };
  const c = overTerm(s[0], lone(v));
  if (isOne(c)) return null;
  if (c.k === 'n' && c.v.q > 1 && !c.v.d) return path === 'clear' ? { id: 'clear' } : { id: 'recip' };
  return { id: 'div' };
}

/** Makes the step for a move, or null if it can't be done. */
export function makeStep(st, v, move) {
  switch (move.id) {
    case 'distribute': return distribute(st, v);
    case 'clear': {
      // A lone fractional coefficient, as in x/3 = 5 or (5/12)x = 5/2, is cleared the same way.
      return clearFractions(st, v) ?? null;
    }
    case 'combine': return combine(st, v);
    case 'add-x': return moveX(st, v, move.from);
    case 'add': return moveRest(st, v, move.side);
    case 'div': return divide(st, v);
    case 'recip': return reciprocal(st, v);
    case 'add-term': return addToBoth(st, v, move.term, move.why);
    default: return null;
  }
}

// ---- A whole solution ----

/** The answer line, x = 6, after the last step: 1x becomes x, and x goes first. */
function finish(steps, eq, v) {
  const last = steps.at(-1);
  const st = last ? last.after : { L: eq.left, R: eq.right };
  const side = isolated(st, v);
  const answer = side === 'L' ? st.R : st.L;
  const add = [];
  const ones = [...st.L, ...st.R].some((t) => t.one);
  if (side === 'L') {
    if (ones) last.lines.push(eqLine(tidy(st.L), st.R));
    last.after = { L: tidy(st.L), R: st.R };
  } else {
    const flipped = { L: [lone(v)], R: answer };
    add.push({
      id: 'flip',
      title: `Write ${v} first`,
      summary: `${sideText(answer)} = ${v} means the same as ${v} = ${sideText(answer)}. Writing ${v} first makes the answer easy to read.`,
      details: [...(ones ? [`1${v} is the same as ${v}.`] : []), 'An equation means the same thing either way round.'],
      hint: { ask: `${v} is on the right. Does the equation mean the same thing written the other way round?`, tell: `Yes: write ${v} first.` },
      label: `Write ${v} first`,
      lines: [eqLine(flipped.L, flipped.R)],
      after: flipped,
    });
  }
  const all = [...steps, ...add];
  const end = all.at(-1);
  const lineAt = end ? end.lines.findLast((ln) => ln.kind === 'eq') : null;
  if (lineAt) lineAt.answer = true;
  return { steps: all, answer };
}

function checkStep(eq, v) {
  const old = solveV2(eq);
  const checks = old.steps.filter((s) => s.kind === 'check');
  if (!checks.length) return null;
  const x = old.answerText;
  return {
    id: 'check',
    title: 'Check',
    summary: `Put ${v} = ${x} back in the first equation. Both sides come out the same, so the answer is right.`,
    details: checks.map((s) => s.note),
    hint: { ask: 'There is an answer. How could you be sure it is right?', tell: `Check it: put ${x} in for ${v} in the first equation, and see if both sides match.` },
    label: 'Check the answer',
    lines: checks.map((s) => ({ kind: 'check', l: s.left.html, r: s.right.html, done: Boolean(s.done) })),
    after: null,
    check: true,
  };
}

function verdictStep(st, v) {
  const same = sideText(st.L) === sideText(st.R);
  const solution = same ? 'all' : 'none';
  const left = `${sideText(st.L)} = ${sideText(st.R)}`;
  return {
    id: 'verdict',
    title: VERDICTS[solution],
    summary: same ? `${left} is always true, so every value of ${v} works.` : `${left} is never true, so no value of ${v} works.`,
    details: [`The ${v} terms cancelled, so there is no ${v} left to solve for.`],
    hint: { ask: `The ${v}'s are gone. Is what is left ever true?`, tell: same ? 'It is always true: infinitely many solutions.' : 'It is never true: no solution.' },
    label: VERDICTS[solution],
    lines: [{ kind: 'verdict', l: VERDICTS[solution], r: '' }],
    after: null,
    solution,
  };
}

/** Whether a state is done: the variable alone, or gone. */
export function solvedState(st, v) {
  if (!varTerms(st.L, v).length && !varTerms(st.R, v).length && !groupsIn(st.L) && !groupsIn(st.R)) return 'gone';
  const side = isolated(st, v);
  if (side && isOne(overTerm((side === 'L' ? st.L : st.R)[0], lone(v)))) return 'alone';
  return null;
}

/**
 * Finishes a list of steps once the variable is alone (or gone): the answer line, then the check
 * (or the verdict). Returns the full list.
 */
export function finishSteps(eq, steps) {
  const v = eq.solveFor ?? 'x';
  const st = steps.length ? steps.at(-1).after : { L: eq.left, R: eq.right };
  if (solvedState(st, v) === 'gone') return [...steps, verdictStep(st, v)];
  const done = finish(steps.map((s) => ({ ...s, lines: [...s.lines] })), eq, v);
  const check = checkStep(eq, v);
  return check ? [...done.steps, check] : done.steps;
}

/**
 * Solves an equation in named steps. path 'clear' clears fractions as soon as it can; 'keep' keeps
 * them, switching to clearing after step number switchAt (counted from 1) if it is given.
 */
export function solveSteps(eq, path = 'clear', switchAt = null) {
  const v = eq.solveFor ?? 'x';
  let st = { L: eq.left, R: eq.right };
  const steps = [];
  for (let guard = 0; guard < 30; guard++) {
    if (solvedState(st, v)) break;
    const p = path === 'keep' && switchAt !== null && steps.length >= switchAt ? 'clear' : path;
    const move = nextMove(st, v, p);
    if (!move) break;
    const step = makeStep(st, v, move);
    if (!step) throw new Error(`Could not ${move.id}`);
    step.path = p;
    steps.push(step);
    st = step.after;
  }
  return finishSteps(eq, steps);
}

/** What the start of the board shows: the problem, written clean. */
export function startLine(eq) {
  return eqLine(eq.left, eq.right);
}

/** Whether an equation has fractions to clear at some point (so both paths are worth offering). */
export function fractionProblem(eq) {
  const v = eq.solveFor ?? 'x';
  // Fractions before the variable is alone: an answer such as 11/18 doesn't count.
  const states = [{ L: expand(eq.left), R: expand(eq.right) }, ...solveSteps(eq, 'keep').map((s) => s.after).filter(Boolean)];
  return states.some((st) => !solvedState(st, v) && !isolatedWhole(st, v) && hasFractions(st))
    || states.some((st) => { const side = isolated(st, v); return side && clearable((side === 'L' ? st.L : st.R)[0]); });
}

// The variable alone with a whole-number coefficient, such as 18x = 11: dividing is next.
function isolatedWhole(st, v) {
  const side = isolated(st, v);
  return side && !clearable((side === 'L' ? st.L : st.R)[0]);
}

/** The "or clear the fractions here" box after a step on the keep path, or null. */
export function branchAfter(step) {
  if (!step.after || !hasFractions(step.after)) return null;
  const alt = clearFractions(step.after);
  if (!alt) return null;
  const r = alt.after;
  return { lcd: alt.lcd, html: `multiply every term by ${alt.lcd} &nbsp;→&nbsp; ${sideHtml(r.L)} = ${sideHtml(r.R)}` };
}

// ---- Choices, for "Pick each step" ----

const STEP_MISTAKES = {
  oneSide: 'Whatever you do to one side, you have to do to the other, or the two sides stop being equal.',
  across: 'Like terms only combine on the same side of the =. To bring them together, add or subtract on both sides.',
  firstOnly: 'The number in front multiplies everything inside the parentheses, not just the first term.',
  someTerms: 'Every term on both sides gets multiplied, or the two sides stop being equal.',
};

/**
 * Up to four choices for the next move: { key, label, kind: 'good' | 'meh' | 'wrong', move?, why? }.
 * One is the recommended move, one is a common mistake, and the rest are other moves that work
 * (or one that is allowed but doesn't help).
 */
export function choices(eq, st, rng = Math.random) {
  const v = eq.solveFor ?? 'x';
  const good = [];
  const addGood = (move) => {
    const step = makeStep(st, v, move);
    if (step && !good.some((g) => g.label === step.label)) good.push({ kind: 'good', move, label: step.label, step });
  };
  const rec = nextMove(st, v, 'keep');
  const recClear = nextMove(st, v, 'clear');
  if (rec) addGood(rec);
  if (recClear) addGood(recClear);
  if (!groupsIn(st.L) && !groupsIn(st.R)) {
    if (hasFractions(st)) addGood({ id: 'clear' });
    if (repeats(st.L) || repeats(st.R)) addGood({ id: 'combine' });
    const [l, r] = [varTerms(st.L, v), varTerms(st.R, v)];
    if (l.length === 1 && r.length === 1) { addGood({ id: 'add-x', from: 'R' }); addGood({ id: 'add-x', from: 'L' }); }
    for (const side of ['L', 'R']) if (!repeats(side === 'L' ? st.L : st.R) && (side === 'L' ? l : r).length && !(side === 'L' ? r : l).length) addGood({ id: 'add', side });
  }
  // One move that is allowed but doesn't help: adding a constant that is already there, so it doubles.
  const meh = [];
  const plainTerm = [...st.L, ...st.R].find((t) => t.k === 'n' && !isZero(t));
  if (plainTerm && !groupsIn(st.L) && !groupsIn(st.R)) {
    const step = addToBoth(st, v, plainTerm);
    if (!good.some((g) => g.label === step.label)) {
      meh.push({ kind: 'meh', move: { id: 'add-term', term: plainTerm }, label: step.label, step,
        why: `That's allowed, and both sides still balance, but now there is ${signed(timesTerm(makeTerm('n', rat(2)), plainTerm))} where there was ${signed(plainTerm)}: more to undo, not less.` });
    }
  }
  // One common mistake.
  let wrong;
  const g = [...st.L, ...st.R].find((t) => t.k === 'g');
  const side = st.L.some((t) => hasLetter(t.k, v)) ? 'L' : 'R';
  const s = side === 'L' ? st.L : st.R;
  const extra = s.find((t) => t.k !== 'g' && !hasLetter(t.k, v) && !isZero(t));
  if (g) {
    wrong = { label: `Multiply only ${body(abs(g.items[0]))} by ${signed(factorOf(g))}`, why: STEP_MISTAKES.firstOnly };
  } else if (hasFractions(st) && [...st.L, ...st.R].some((t) => !clearable(t))) {
    wrong = { label: `Multiply only the fractions by ${lcdOf(st)}`, why: STEP_MISTAKES.someTerms };
  } else if (varTerms(st.L, v).length && varTerms(st.R, v).length) {
    wrong = { label: `Combine ${signedFirst(varTerms(st.L, v)[0])} and ${signedFirst(varTerms(st.R, v)[0])} across the = sign`, why: STEP_MISTAKES.across };
  } else if (extra) {
    const t = minusTerm(extra);
    wrong = { label: `${isNeg(t) ? 'Subtract' : 'Add'} ${body(abs(t))} ${isNeg(t) ? 'from' : 'to'} the ${sideName(side)} side only`, why: STEP_MISTAKES.oneSide };
  } else {
    const c = s[0] ? overTerm(s[0], lone(v)) : null;
    wrong = { label: `Divide only the ${sideName(side)} side by ${c ? body(c) : 'the number'}`, why: STEP_MISTAKES.oneSide };
  }
  const picked = [...good.slice(0, meh.length ? 2 : 3), ...meh.slice(0, 1), { kind: 'wrong', ...wrong }];
  // Too few moves to choose from: add another common mistake.
  if (picked.length < 3) {
    const more = g
      ? { label: `Drop the parentheses and write ${sideHtml(g.items)}`, why: STEP_MISTAKES.firstOnly }
      : { label: `${isNeg(s[0] ?? N0()) ? 'Add' : 'Subtract'} ${body(abs(s[0] ?? N0()))} on the ${sideName(side)} side only`, why: STEP_MISTAKES.oneSide };
    if (!picked.some((c) => c.label === more.label)) picked.push({ kind: 'wrong', ...more });
  }
  // Shuffle, so the right answer isn't always first.
  for (let i = picked.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }
  return picked.map((c, i) => ({ ...c, key: 'ABCD'[i] }));
}

export { numberText, VERDICTS };
