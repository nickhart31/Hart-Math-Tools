// The moves to choose from in "Pick each step", with three levels of support. No DOM, unit tested.
//   Level A: four moves, each with what it gives: "Combine like terms to get −22x + 276".
//   Level B: four moves that name the terms, but not what they give: "Combine like terms: 7x with 5x".
//   Level C: the whole list of moves, the same on every step. Adding, subtracting, multiplying and
//   dividing then ask what to use, with the numbers on the board to pick from.
//
// A choice is { key, label, kind, type, move?, step?, why?, result?, tag? }. type is the kind of move or
// mistake it is, so the page can keep the choices different from step to step. result is what a
// Level A choice says it gives, for the tests. kind is one of
//   'good'   a move that helps
//   'meh'    keeps both sides equal but doesn't help. It is made anyway, and can be undone.
//   'early'  the same, but it isn't made: why says what is easier to do first
//   'wrong'  a mistake, with why it is one
//   'ask'    Level C: opens a second list of choices, in `ask`: { title, options }
import { rat, add, isZero, isOne, timesTerm, overTerm, minusTerm, factorOf, collect, expand, makeTerm } from '../../js/lib/terms.js';
import {
  makeStep, nextMove, hasFractions, body, abs, isNeg, signed, signedFirst, sideHtml, list, sideName, tidy, groupsIn, repeats, clearable, lcdOf,
  varTerms, isolated, lone,
} from './steps.js';

export const SUPPORT = [
  { id: 'a', label: 'A: most detail', about: 'Four moves to pick from. Each one says what it gives, such as "Combine like terms to get 7x + 3".' },
  { id: 'b', label: 'B: some detail', about: 'Four moves to pick from. Each one names the terms, but not what they give.' },
  { id: 'c', label: 'C: least detail', about: 'The same list of moves on every step, such as "Combine like terms" or "Add to both sides".' },
];

const n = (p, q = 1) => makeTerm('n', rat(p, q));
const eqHtml = ({ L, R }) => `${sideHtml(L)} = ${sideHtml(R)}`;
const both = (t) => `${isNeg(t) ? 'Subtract' : 'Add'} ${body(abs(t))} ${isNeg(t) ? 'from' : 'to'} both sides`;
const toSide = (t, side) => `${isNeg(t) ? 'Subtract' : 'Add'} ${body(abs(t))} ${isNeg(t) ? 'from' : 'to'} the ${sideName(side)} side`;
const signedItem = (t, i) => (i === 0 ? signedFirst(t) : signed(t));
const oneSide = 'Whatever you do to one side, you have to do to the other, or the two sides stop being equal.';
const other = (side) => (side === 'L' ? 'R' : 'L');
const clean = (st) => ({ L: tidy(st.L), R: tidy(st.R) });

// ---- Moves that work ----

/** How a move reads: what it does (Level B), and what it gives (Level A). */
function words(st, v, move, step) {
  const after = clean(step.after);
  const result = { a: eqHtml(after), state: after };
  switch (move.id) {
    case 'distribute': {
      const groups = [...st.L, ...st.R].filter((t) => t.k === 'g');
      const factors = list([...new Set(groups.map((g) => signedFirst(factorOf(g))))]);
      const one = groups.length === 1;
      return {
        does: `Distribute ${factors}`,
        b: one ? `Distribute ${factors} to ${list(groups[0].items.map(signedItem))}` : `Distribute ${factors} to every term inside`,
        ...(one ? { a: sideHtml(expand(groups)), terms: expand(groups) } : result),
      };
    }
    case 'combine': {
      const sides = ['L', 'R'].filter((s) => repeats(st[s]));
      const pairs = sides.flatMap((s) => [...new Set(st[s].map((t) => t.k))].map((k) => st[s].filter((t) => t.k === k)).filter((g) => g.length > 1));
      return {
        does: 'Combine like terms',
        b: `Combine like terms: ${list(pairs.map((g) => `${signedFirst(g[0])} with ${list(g.slice(1).map(signedFirst))}`))}`,
        ...(sides.length === 1 ? { a: sideHtml(after[sides[0]]), terms: after[sides[0]] } : result),
      };
    }
    case 'clear': return { does: `Multiply every term by ${step.lcd}`, b: `Clear the fractions: multiply every term by ${step.lcd}`, ...result };
    default: return { does: step.label, b: step.label, ...result };
  }
}

function goodMoves(st, v) {
  const moves = [];
  const offer = (move) => {
    const step = move && makeStep(st, v, move);
    if (step && !moves.some((m) => m.step.label === step.label)) moves.push({ kind: 'good', type: move.id, move, step, ...words(st, v, move, step) });
  };
  offer(nextMove(st, v, 'keep'));
  offer(nextMove(st, v, 'clear'));
  if (groupsIn(st.L) || groupsIn(st.R)) return moves;
  if (hasFractions(st)) offer({ id: 'clear' });
  if (repeats(st.L) || repeats(st.R)) offer({ id: 'combine' });
  const [l, r] = [varTerms(st.L, v), varTerms(st.R, v)];
  if (l.length === 1 && r.length === 1) { offer({ id: 'add-x', from: 'R' }); offer({ id: 'add-x', from: 'L' }); }
  for (const side of ['L', 'R']) if (!repeats(st[side]) && (side === 'L' ? l : r).length && !(side === 'L' ? r : l).length) offer({ id: 'add', side });
  return moves;
}

// ---- Moves that are allowed, but don't help yet ----

/** Adds t to both sides, which only makes more to undo. */
function mehMove(st, v, t, why) {
  const step = makeStep(st, v, { id: 'add-term', term: t });
  const after = clean(step.after);
  return { kind: 'meh', type: 'extra', move: { id: 'add-term', term: t }, step, does: both(t), b: both(t), a: eqHtml(after), state: after, why };
}
const divided = (st, c) => ({ L: st.L.map((t) => overTerm(t, c)), R: st.R.map((t) => overTerm(t, c)) });

function otherMoves(st, v, good) {
  const out = [];
  if (groupsIn(st.L) || groupsIn(st.R)) return out;
  const known = (t) => good.some((g) => g.step.term && sideHtml([g.step.term]) === sideHtml([t]));
  const side = isolated(st, v);
  if (side) {
    const c = overTerm(st[side][0], lone(v));
    if (c.k === 'n' && !known(minusTerm(c))) {
      out.push(mehMove(st, v, minusTerm(c), `That's allowed, and both sides still balance, but ${body(st[side][0])} means ${signedFirst(c)} times ${body(lone(v))}. ${isNeg(c) ? 'Adding' : 'Subtracting'} ${body(abs(c))} doesn't undo multiplying.`));
    }
    return out;
  }
  // Doubling a term that is already there.
  const doubles = [st.L, st.R].flatMap((s) => s.filter((q) => !isZero(q) && s.find((t) => t.k === q.k) === q)); // the step adds to the first like term
  for (const t of doubles) {
    if (known(t) || out.some((o) => o.does === both(t))) continue;
    const twice = { ...t, v: add(t.v, t.v) };
    out.push(mehMove(st, v, t, `That's allowed, and both sides still balance, but now there is ${signed(twice)} where there was ${signed(t)}: more to undo, not less.`));
  }
  // Dividing while there is still something added on.
  if (!repeats(st.L) && !repeats(st.R) && !hasFractions(st)) {
    const at = varTerms(st.L, v)[0] ?? varTerms(st.R, v)[0];
    const c = at && overTerm(at, lone(v));
    if (c && !isOne(c)) {
      const state = clean(divided(st, c));
      out.push({
        kind: 'early', type: 'early-divide', does: `Divide both sides by ${signedFirst(c)}`, b: `Divide both sides by ${signedFirst(c)}`, a: eqHtml(state), state,
        why: `That's allowed, but every term gets divided, not just ${signedFirst(at)}. It's easier to undo the adding and subtracting first, and divide last.`,
      });
    }
  }
  return out;
}

// ---- Common mistakes ----
// Each says what is done (does), and what the student might think it gives (terms, for a side, or
// state, for both sides). b is how it reads without the result, or missing if the mistake only shows
// in the result, such as a wrong sign.

const flipLast = (terms) => terms.map((t, i) => (i === terms.length - 1 ? minusTerm(t) : t));
const pairsOf = (s, ok) => s.flatMap((t, i) => s.slice(i + 1).filter((u) => ok(t, u)).map((u) => [t, u]));

function groupMistakes(st) {
  const out = [];
  for (const side of ['L', 'R']) {
    for (const g of st[side].filter((t) => t.k === 'g' && !t.items.some((u) => u.k === 'g'))) {
      const f = factorOf(g);
      const fh = signedFirst(f);
      const products = expand([g]);
      const [first, second] = g.items;
      const outside = st[side].filter((t) => t.k !== 'g');
      out.push({
        type: 'first-only', does: `Distribute ${fh}`, b: `Multiply only ${signedFirst(first)} by ${fh}`, terms: [products[0], ...g.items.slice(1)],
        why: `The ${fh} in front multiplies everything inside the parentheses, not just the first term.`,
      });
      const lastIn = g.items.at(-1);
      out.push({
        type: 'sign', does: `Distribute ${fh}`, terms: flipLast(products),
        why: `Watch the signs: (${signed(f)})(${signed(lastIn)}) = ${signed(products.at(-1))}. ${isNeg(f) === isNeg(lastIn) ? 'Same signs make a positive.' : 'Different signs make a negative.'}`,
      });
      if (isNeg(f)) {
        out.push({
          type: 'lost-sign', does: `Distribute ${fh}`, terms: products.map(minusTerm),
          why: `The sign in front belongs to the number, so multiply by ${fh}, not ${body(abs(f))}.`,
        });
      }
      out.push({
        type: 'drop', does: 'Drop the parentheses', b: `Drop the parentheses and write ${sideHtml(g.items)}`, terms: g.items,
        why: `The ${fh} in front has to multiply every term inside before the parentheses can go.`,
      });
      for (const u of g.items) {
        const like = outside.find((t) => t.k === u.k);
        if (!like) continue;
        const sum = makeTerm(u.k, add(u.v, like.v));
        const inside = { ...g, items: g.items.map((t) => (t === u ? sum : t)).filter((t) => !isZero(t)) };
        if (!inside.items.length) continue;
        out.push({
          type: 'in-and-out', does: `Combine ${signedFirst(u)} and ${signedFirst(like)} first`, b: `Combine ${signedFirst(u)} and ${signedFirst(like)} first`,
          terms: st[side].filter((t) => t !== like).map((t) => (t === g ? inside : t)),
          why: `${signedFirst(u)} is inside the parentheses, so it gets multiplied by ${fh} first. It can't be combined with a term outside yet.`,
        });
      }
      if (outside.length) {
        out.push({
          type: 'whole-side', does: `Multiply every term on the ${sideName(side)} side by ${fh}`, b: `Multiply every term on the ${sideName(side)} side by ${fh}`,
          terms: st[side].flatMap((t) => (t === g ? products : t.k === 'g' ? expand([t]) : [timesTerm(f, t)])),
          why: `The ${fh} only multiplies what is inside its parentheses. ${signedFirst(outside[0])} is outside them.`,
        });
      }
      if (second) {
        const mixed = makeTerm(first.k === 'n' ? second.k : first.k, add(first.v, second.v));
        out.push({
          type: 'unlike', does: `Combine ${signedFirst(first)} and ${signedFirst(second)}`, b: `Combine ${signedFirst(first)} and ${signedFirst(second)} inside the parentheses`,
          terms: [mixed], why: `${signedFirst(first)} and ${signedFirst(second)} are not like terms, so they can't be combined.`,
        });
      }
    }
  }
  return out;
}

function termMistakes(st, v, good) {
  const out = [];
  // When there are like terms to combine, the mistakes are worded the same way as the move that helps.
  const combine = good.find((g) => g.move.id === 'combine');
  const names = (t, u) => (combine ? `Combine like terms: ${signedFirst(t)} with ${signedFirst(u)}` : `Combine ${signedFirst(t)} and ${signedFirst(u)}`);
  const combined = (side, terms) => (combine.terms ? { terms } : { state: clean({ ...combine.step.after, [side]: terms }) });
  // Unlike terms on one side.
  for (const side of ['L', 'R']) {
    for (const [t, u] of pairsOf(st[side], (a, b) => a.k !== b.k && !isZero(a) && !isZero(b)).slice(0, 3)) {
      const mixed = makeTerm(t.k === 'n' ? u.k : t.k, add(t.v, u.v));
      out.push({
        type: 'unlike', b: names(t, u),
        ...(combine && (repeats(st[side]) || !combine.terms)
          ? { does: 'Combine like terms', ...combined(side, collect(st[side].filter((q) => q !== t && q !== u).concat(mixed), v)) }
          : { does: `Combine ${signedFirst(t)} and ${signedFirst(u)}`, terms: [mixed] }),
        why: `${signedFirst(t)} and ${signedFirst(u)} are not like terms, so they can't be combined.`,
      });
    }
  }
  // Like terms on two sides of the =.
  for (const t of st.L) {
    const u = st.R.find((q) => q.k === t.k && !isZero(q));
    if (!u || isZero(t)) continue;
    out.push({
      type: `across-${t.k === 'n' ? 'n' : 'x'}`, does: `Combine ${signedFirst(t)} and ${signedFirst(u)} across the =`, b: `${names(t, u)} across the =`,
      terms: [makeTerm(t.k, add(t.v, u.v))],
      why: 'Like terms only combine on the same side of the =. To bring them together, add or subtract on both sides.',
    });
  }
  // Terms on two sides that aren't even alike, when there are none that are.
  if (!out.some((m) => m.type.startsWith('across'))) {
    const [t, u] = [st.L.find((q) => !isZero(q)), st.R.find((q) => !isZero(q))];
    if (t && u) {
      out.push({
        type: 'across-unlike', does: `Combine ${signedFirst(t)} and ${signedFirst(u)} across the =`, b: `Combine ${signedFirst(t)} and ${signedFirst(u)} across the =`,
        terms: [makeTerm(t.k === 'n' ? u.k : t.k, add(t.v, u.v))],
        why: `${signedFirst(t)} and ${signedFirst(u)} are on different sides of the =, and they aren't like terms.`,
      });
    }
  }
  // Taking a term away from its own side only.
  if (repeats(st.L) || repeats(st.R)) {
    for (const side of ['L', 'R']) {
      for (const t of st[side].filter((q) => !isZero(q)).slice(0, 2)) {
        const undo = minusTerm(t);
        out.push({
          type: 'one-side', does: `${toSide(undo, side)} only`, b: `${toSide(undo, side)} only`,
          state: { ...st, [side]: tidy(st[side].filter((q) => q !== t)) }, why: oneSide,
        });
      }
    }
  }
  // The wrong sign when like terms are combined.
  if (combine) {
    for (const side of ['L', 'R'].filter((s) => repeats(st[s]))) {
      const twin = st[side].find((t, i) => st[side].findIndex((q) => q.k === t.k) < i);
      const first = st[side].find((t) => t.k === twin.k);
      const slip = collect(st[side].map((t) => (t === twin ? minusTerm(t) : t)), v);
      const real = add(first.v, twin.v);
      out.push({
        type: 'combine-sign', does: 'Combine like terms', ...combined(side, slip),
        why: `Watch the signs: ${signedFirst(first)} + (${signed(twin)}) = ${real.p ? signedFirst(makeTerm(twin.k, real)) : 0}.`,
      });
    }
  }
  return out;
}

function fractionMistakes(st) {
  const terms = [...st.L, ...st.R];
  if (!hasFractions(st)) return [];
  const lcd = lcdOf(st);
  const times = (s, ok = () => true) => s.map((t) => (ok(t) ? timesTerm(n(lcd), t) : t));
  const out = [];
  if (terms.some((t) => !clearable(t) && !isZero(t))) {
    out.push({
      type: 'some-terms', does: `Multiply only the fractions by ${lcd}`, b: `Multiply only the fractions by ${lcd}`,
      state: { L: times(st.L, clearable), R: times(st.R, clearable) },
      why: 'Every term on both sides gets multiplied, or the two sides stop being equal.',
    });
  }
  for (const side of ['L', 'R'].filter((s) => st[s].some(clearable))) {
    out.push({
      type: 'multiply-one-side', does: `Multiply only the ${sideName(side)} side by ${lcd}`, b: `Multiply only the ${sideName(side)} side by ${lcd}`,
      state: { ...st, [side]: times(st[side]) }, why: oneSide,
    });
  }
  out.push({
    type: 'tops', does: 'Leave out the denominators', b: 'Leave out the denominators and keep the tops',
    state: { L: st.L.map((t) => (clearable(t) ? { ...t, v: rat(t.v.p) } : t)), R: st.R.map((t) => (clearable(t) ? { ...t, v: rat(t.v.p) } : t)) },
    why: `A fraction with its denominator left out is a different number. Multiplying every term by ${lcd} clears them and keeps both sides equal.`,
  });
  return out;
}

/** Mistakes with the add and subtract moves that would help here. */
function bothSidesMistakes(st, good) {
  const out = [];
  for (const { step } of good.filter((g) => g.step.term)) {
    const t = step.term;
    const from = ['L', 'R'].find((s) => st[s].some((q) => q.k === t.k && isZero(makeTerm(q.k, add(q.v, t.v))))) ?? 'L';
    const undone = st[from].find((q) => q.k === t.k);
    const after = clean(step.after);
    out.push({
      type: 'one-side', does: `${toSide(t, from)} only`, b: `${toSide(t, from)} only`, state: { ...clean(st), [from]: after[from] }, why: oneSide,
    });
    out.push({
      type: 'opposite', does: `${toSide(t, from)} and ${toSide(minusTerm(t), other(from)).toLowerCase().replace(body(abs(t)).toLowerCase(), body(abs(t)))}`,
      b: `${toSide(t, from)} and ${toSide(minusTerm(t), other(from)).toLowerCase().replace(body(abs(t)).toLowerCase(), body(abs(t)))}`,
      state: { ...after, [other(from)]: tidy(collect([...st[other(from)], minusTerm(t)], '')) },
      why: 'Both sides need the very same thing done to them, or they stop being equal.',
    });
    const twice = signedFirst({ ...undone, v: add(undone.v, undone.v) });
    out.push({
      type: 'wrong-way', does: both(minusTerm(t)), state: { ...after, [other(from)]: tidy(collect([...st[other(from)], minusTerm(t)], '')) },
      why: `${signedFirst(undone)} ${isNeg(undone) ? '−' : '+'} ${body(abs(undone))} is ${twice}, not 0. ${both(t)} to undo the ${signed(undone)}.`,
    });
    const meets = st[other(from)].find((q) => q.k === t.k);
    if (meets) {
      const slip = tidy(collect(st[other(from)].map((q) => (q === meets ? minusTerm(q) : q)).concat(t), ''));
      const sum = add(meets.v, t.v);
      out.push({
        type: 'sum-sign', does: both(t), state: { ...after, [other(from)]: slip },
        why: `Watch the signs on the ${sideName(other(from))} side: ${signedFirst(meets)} + (${signed(t)}) = ${sum.p ? signedFirst(makeTerm(t.k, sum)) : 0}.`,
      });
    }
  }
  return out;
}

/** Mistakes when the variable is alone with its number, such as −7x = 21. */
function lastMistakes(st, v) {
  const side = isolated(st, v);
  if (!side) return [];
  const o = other(side);
  const c = overTerm(st[side][0], lone(v));
  const fraction = c.k === 'n' && c.v.q > 1 && !c.v.d;
  const flip = overTerm(n(1), c);
  const state = (terms) => ({ [side]: [lone(v)], [o]: tidy(terms) });
  const right = st[o].map((t) => overTerm(t, c));
  const does = fraction ? `Multiply both sides by ${signedFirst(flip)}` : `Divide both sides by ${signedFirst(c)}`;
  const xc = signedFirst(st[side][0]);
  const out = [
    {
      type: 'one-side', does: does.replace('both sides', `only the ${sideName(side)} side`), b: does.replace('both sides', `only the ${sideName(side)} side`),
      state: state(st[o]), why: oneSide,
    },
    {
      type: 'other-side', does: does.replace('both sides', `only the ${sideName(o)} side`), b: does.replace('both sides', `only the ${sideName(o)} side`),
      state: { [side]: st[side], [o]: tidy(right) }, why: oneSide,
    },
    {
      type: 'wrong-sign', does, state: state(right.map(minusTerm)),
      why: st[o].length === 1
        ? `Watch the signs: ${isNeg(st[o][0]) === isNeg(c) ? 'same signs make a positive' : 'different signs make a negative'}, so the ${sideName(o)} side is ${signedFirst(right[0])}.`
        : `Watch the signs: every term on the ${sideName(o)} side is divided by ${signedFirst(c)}.`,
    },
    {
      type: 'multiply-more', does: `Multiply both sides by ${signedFirst(c)}`, state: state(st[o].map((t) => timesTerm(t, c))),
      why: `Multiplying ${xc} by ${signedFirst(c)} doesn't leave ${body(lone(v))} by itself. ${does} instead.`,
    },
  ];
  if (st[o].length === 1 && st[o][0].k === 'n' && c.k === 'n' && !isZero(st[o][0])) {
    out.push({
      type: 'upside-down', does, state: state([overTerm(c, st[o][0])]),
      why: `The ${sideName(o)} side is ${signedFirst(st[o][0])} divided by ${signedFirst(c)}, not the other way round.`,
    });
  }
  if (c.k === 'n') {
    const t = minusTerm(c);
    out.push({
      type: 'subtract-it', does: both(t), state: state(collect([...st[o], t], '')),
      why: `${xc} means ${signedFirst(c)} times ${body(lone(v))}, so ${isNeg(t) ? 'subtracting' : 'adding'} ${body(abs(t))} doesn't undo it.`,
    });
    if (isNeg(c)) {
      out.push({
        type: 'positive-divide', does: `${fraction ? 'Multiply' : 'Divide'} both sides by ${body(abs(fraction ? flip : c))}`, state: state(right.map(minusTerm)),
        why: `That leaves ${signedFirst(minusTerm(lone(v)))}, not ${body(lone(v))}. The ${signedFirst(c)} takes its negative sign with it.`,
      });
    }
  }
  if (st[o].length > 1) {
    out.push({
      type: 'first-only', does, b: `Divide only ${signedFirst(st[o][0])} by ${signedFirst(c)}`, state: state([right[0], ...st[o].slice(1)]),
      why: `Every term on the ${sideName(o)} side gets divided by ${signedFirst(c)}, not just the first one.`,
    });
    out.push({
      type: 'unlike', does: `Combine ${signedFirst(st[o][0])} and ${signedFirst(st[o][1])}`, b: `Combine ${signedFirst(st[o][0])} and ${signedFirst(st[o][1])}`,
      terms: [makeTerm(st[o][0].k === 'n' ? st[o][1].k : st[o][0].k, add(st[o][0].v, st[o][1].v))],
      why: `${signedFirst(st[o][0])} and ${signedFirst(st[o][1])} are not like terms, so they can't be combined.`,
    });
  } else {
    out.push({
      type: 'across-divide', does: `Combine ${xc} and ${signedFirst(st[o][0])} across the =`, b: `Combine ${xc} and ${signedFirst(st[o][0])} across the =`,
      terms: [makeTerm(st[side][0].k, add(st[side][0].v, st[o][0].v))],
      why: `${xc} and ${signedFirst(st[o][0])} are on different sides of the =, and they aren't like terms.`,
    });
  }
  return out;
}

// ---- Whether something a mistake gives happens to be right ----

/** A line with everything on one side: its terms, without the 0s. */
const allOf = ({ L, R }) => collect([...expand(L), ...expand(R).map(minusTerm)], '').filter((t) => !isZero(t));
/** Those terms divided by one of them, as text, in alphabetical order. */
const ratios = (terms, by) => terms.map((t) => overTerm(t, by)).map((t) => sideHtml([{ ...t, v: { ...t.v, d: false } }])).sort().join(' ');
/**
 * Whether two lines say the same thing: one is the other with every term multiplied or divided by the
 * same amount. So a mistake that happens to come to a true line isn't called wrong.
 */
export function sameLine(a, b) {
  const [s, t] = [allOf(a), allOf(b)];
  if (!s.length || !t.length) return s.length === t.length;
  return t.some((by) => ratios(t, by) === ratios(s, s[0]));
}

// ---- Four choices ----

function shuffle(items, rng) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function fourChoices(st, v, support, used, rng) {
  const say = (c) => (support === 'a' ? `${c.does} to get <span class="v4-gives">${c.a ?? (c.terms ? sideHtml(tidy(c.terms)) : eqHtml(c.state))}</span>` : c.b);
  const good = goodMoves(st, v);
  const wrong = [
    ...groupMistakes(st),
    ...(groupsIn(st.L) || groupsIn(st.R) ? [] : [...termMistakes(st, v, good), ...fractionMistakes(st), ...bothSidesMistakes(st, good), ...lastMistakes(st, v)]),
  ].filter((c) => (support === 'a' ? !(c.state && sameLine(c.state, st)) : c.b)).map((c) => ({ kind: 'wrong', ...c }));
  const others = otherMoves(st, v, good);

  const picked = [];
  const labels = new Set();
  const take = (c) => {
    const label = c && say(c);
    if (!c || picked.length === 4 || labels.has(label)) return false;
    labels.add(label);
    picked.push({ kind: c.kind, type: c.type, label, move: c.move, step: c.step, why: c.why, result: support === 'a' ? { terms: c.terms, state: c.state } : undefined });
    return true;
  };
  // Every right answer is kept out of the mistakes, even the ones that aren't shown.
  const right = new Set(good.map(say));
  take(good[0]);
  if (good.length > 1 && rng() < 0.6) take(shuffle(good.slice(1), rng)[0]);
  if (others.length && rng() < 0.5) take(shuffle(others, rng)[0]);
  // Mistakes the student hasn't seen lately come first, and no two of the same kind.
  const fresh = shuffle(wrong, rng).sort((a, b) => (used.get(a.type) ?? 0) - (used.get(b.type) ?? 0));
  for (const again of [false, true]) {
    for (const c of fresh) if (!right.has(say(c)) && (again || !picked.some((p) => p.type === c.type))) take(c);
  }
  for (const c of [...others, ...good]) take(c);
  for (const c of picked) if (c.kind === 'wrong') used.set(c.type, (used.get(c.type) ?? 0) + 1);
  return shuffle(picked, rng);
}

// ---- Level C: the list of moves ----

function amounts(terms) {
  const out = [];
  for (const t of terms) if (!isZero(t) && !out.some((o) => sideHtml([o]) === sideHtml([t]))) out.push(t);
  return out.slice(0, 7);
}

function listOfMoves(st, v) {
  const good = goodMoves(st, v);
  const inGroups = groupsIn(st.L) || groupsIn(st.R);
  const loose = [...st.L, ...st.R].filter((t) => t.k !== 'g');
  const side = isolated(st, v);
  const find = (id) => good.find((g) => g.move.id === id);
  const asGood = (g, label, tag) => ({ kind: 'good', type: g.type, label, tag, move: g.move, step: g.step });
  const firstDistribute = 'That\'s allowed, but there are still parentheses. It\'s easier to distribute first.';

  const simple = (id, label, otherwise) => (find(id) ? asGood(find(id), label, label) : { type: id, label, tag: label, ...otherwise });
  const [l, r] = [varTerms(st.L, v)[0], varTerms(st.R, v)[0]];
  const looseLike = repeats(st.L.filter((t) => t.k !== 'g')) || repeats(st.R.filter((t) => t.k !== 'g'));
  const list1 = [
    simple('distribute', 'Distribute', { kind: 'wrong', why: 'There are no parentheses here, so there is nothing to distribute.' }),
    simple('combine', 'Combine like terms', inGroups
      ? { kind: 'early', why: looseLike ? 'You could combine the like terms outside the parentheses, but it\'s easier to distribute first and combine them all at once.' : 'What is inside the parentheses gets multiplied first. Distribute, and then look for like terms.' }
      : { kind: 'wrong', why: l && r ? `No side has like terms to combine. ${signedFirst(l)} and ${signedFirst(r)} are on different sides of the =.` : 'No side has two like terms, so there is nothing to combine.' }),
    simple('clear', 'Clear the fractions', inGroups && [...st.L, ...st.R].some((t) => t.k === 'g' ? t.v.q > 1 && !t.v.d || t.items.some(clearable) : clearable(t))
      ? { kind: 'early', why: 'You can clear the fractions, but it\'s easier once the parentheses are gone. Distribute first.' }
      : { kind: 'wrong', why: 'There are no fractions here to clear.' }),
  ];

  // Adding and subtracting: the terms on the board to use.
  const adding = (sign) => amounts(loose.map(abs)).map((size) => {
    const t = sign < 0 ? minusTerm(size) : size;
    const label = body(size);
    const tag = `${sign < 0 ? 'Subtract' : 'Add'} ${label}`;
    if (inGroups) return { kind: 'early', type: 'early-add', label, tag, why: firstDistribute };
    const match = good.find((g) => g.step.term && sideHtml([g.step.term]) === sideHtml([t]));
    if (match) return asGood(match, label, tag);
    if (repeats(st.L) || repeats(st.R)) return { kind: 'early', type: 'early-add', label, tag, why: 'That\'s allowed, but there are like terms on the same side. It\'s easier to combine them first.' };
    const m = mehMove(st, v, t, `That's allowed, and both sides still balance, but it doesn't get ${body(lone(v))} any closer to being by itself.`);
    return { kind: 'meh', type: 'extra', label, tag, move: m.move, step: m.step, why: m.why };
  });

  // Multiplying and dividing: the numbers next to the variable, and the number that clears fractions.
  const coefs = [l, r].filter(Boolean).map((t) => overTerm(t, lone(v))).filter((c) => !isOne(c));
  const constants = loose.filter((t) => t.k === 'n' && !isZero(t)).map(abs).slice(0, 2);
  const flipOf = (c) => overTerm(n(1), c);
  const isFraction = (c) => c.k === 'n' && c.v.q > 1 && !c.v.d;
  const sameAs = (a, b) => sideHtml([a]) === sideHtml([b]);
  const scaling = (verb) => {
    const c = side && overTerm(st[side][0], lone(v));
    const lcd = !inGroups && hasFractions(st) ? n(lcdOf(st)) : null;
    const from = verb === 'Multiply'
      ? [...(lcd ? [lcd] : []), ...coefs.flatMap((q) => (isFraction(q) ? [flipOf(q), q] : [q])), ...constants]
      : [...coefs.flatMap((q) => (isNeg(q) ? [q, abs(q)] : [q])), ...constants];
    return amounts(from.length ? from : [n(2)]).map((t) => {
      const label = signedFirst(t);
      const tag = `${verb} by ${label}`;
      const early = (why) => ({ kind: 'early', type: 'early-scale', label, tag, why });
      if (inGroups) return early(firstDistribute);
      if (verb === 'Multiply' && lcd && sameAs(t, lcd) && find('clear')) return asGood(find('clear'), label, tag);
      if (c && !isOne(c)) {
        const undo = verb === 'Divide' ? sameAs(t, c) : sameAs(t, flipOf(c));
        const move = find('div') ?? find('recip');
        if (undo && move) return asGood(move, label, tag);
        if (verb === 'Divide' && sameAs(t, minusTerm(c))) return early(`That's allowed, but it leaves ${signedFirst(minusTerm(lone(v)))}. Divide by ${signedFirst(c)}, with its sign, to get ${body(lone(v))}.`);
        return early(`That's allowed, but it doesn't leave ${body(lone(v))} by itself. What undoes the ${signedFirst(c)} in front of ${body(lone(v))}?`);
      }
      return early(repeats(st.L) || repeats(st.R)
        ? 'That\'s allowed, but every term gets multiplied or divided. It\'s easier to combine the like terms first.'
        : `That's allowed, but every term gets ${verb === 'Divide' ? 'divided' : 'multiplied'}. It's easier to undo the adding and subtracting first.`);
    });
  };
  const ask = (type, label, title, options) => ({ kind: 'ask', type, label, ask: { title, options: keyed(options) } });
  return [
    ...list1,
    ask('ask-add', 'Add to both sides', 'Add what to both sides?', adding(1)),
    ask('ask-subtract', 'Subtract from both sides', 'Subtract what from both sides?', adding(-1)),
    ask('ask-multiply', 'Multiply both sides', 'Multiply both sides by what?', scaling('Multiply')),
    ask('ask-divide', 'Divide both sides', 'Divide both sides by what?', scaling('Divide')),
  ];
}

const keyed = (items) => items.map((c, i) => ({ ...c, key: 'ABCDEFGH'[i] }));

/**
 * The choices for the next move. support: 'a', 'b' or 'c'. used: how often each kind of mistake has
 * come up, by type, so the next ones are different. It is added to.
 */
export function choices(eq, st, support = 'a', { used = new Map(), rng = Math.random } = {}) {
  const v = eq.solveFor ?? 'x';
  return keyed(support === 'c' ? listOfMoves(st, v) : fourChoices(st, v, support, used, rng));
}
