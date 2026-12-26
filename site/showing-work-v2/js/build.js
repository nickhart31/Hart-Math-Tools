// The in-between work of a step, the same lines v4 Equation Steps writes, for the student to build:
// drag each pair together to distribute, put like terms in one group, write 30/6 as 5 · 6 over 6 and
// cross out the 6s. No DOM here, so the tests can run it in Node. view.js draws it and drag.js moves the terms.
//
// A build is { stages, at }: stages are done in order, and `at` is the one being worked on. A stage has a kind:
//   'pairs'   distributing: spots for (−10)(+x) + (−10)(−24)
//   'one'     a minus in front of parentheses: the 1 that isn't written, −(x − 3) = −1(x − 3)
//   'groups'  like terms: spots for (+8x + −3x) + (−5 + +12)
//   'spread'  multiplying both sides: a spot in front of every term
//   'common'  fractions to add: each written over the same denominator
//   'write'   dividing: the number on top written as a product, and the sign of the answer
//   'cut'     what cancels: crossed out, one on the top with one on the bottom, or two opposites
// tokens are the terms that can be dragged, { id: term }, and spots what was put where, { id: token id }.
import { add, factorOf, isOne, isZero, lcm, makeTerm, neg, overTerm, rat, sameTerm, sideText, term, termText } from '../../js/lib/terms.js';
import { SIDES, current } from '../../showing-work/js/work.js';
import { canceled } from './cancels.js';

export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const isSum = (m) => m === '+' || m === '-';
const whole = (t) => t.v.q === 1 && !t.v.d;
const size = (t) => ({ ...t, v: t.v.p < 0 ? neg(t.v) : t.v });
const ONE = term('n', 1);
/** What a term is multiplied by: its number, or the factor in front of its parentheses, as { front, rest }. */
export const splitTerm = (t) => (t.k === 'g' ? { front: factorOf(t), rest: t } : { front: { k: 'n', v: t.v }, rest: makeTerm(t.k, rat(1)) });

// ---- Making a build ----

// −(x − 3): the student writes in the 1 before distributing it.
function oneStage(line) {
  const groups = SIDES.flatMap((s) => line[s].flatMap((t, i) => (t.k === 'g' && isOne(size(factorOf(t))) ? [{ s, i, t }] : [])));
  return groups.length ? [{ kind: 'one', groups, vals: {} }] : [];
}
function pairStage(line) {
  const tokens = {};
  const groups = SIDES.flatMap((s) => line[s].flatMap((t, i) => {
    if (t.k !== 'g') return [];
    tokens[`${s}${i}f`] = factorOf(t);
    t.items.forEach((u, j) => { tokens[`${s}${i}_${j}`] = u; });
    return [{ s, i, n: t.items.length }];
  }));
  return { kind: 'pairs', tokens, spots: {}, groups };
}

/** Like terms to put together: { s, k, idx } for each kind of term that a side has more than one of, in order. */
export function likeGroups(line) {
  return SIDES.flatMap((s) => {
    const kinds = [...new Set(line[s].filter((t) => t.k !== 'g' && !isZero(t)).map((t) => t.k))];
    return kinds.map((k) => ({ s, k, idx: line[s].flatMap((t, i) => (t.k === k && !isZero(t) ? [i] : [])) }))
      .filter((g) => g.idx.length > 1);
  });
}

// Fractions to add that don't have the same denominator: they need writing over one.
const unlike = (terms) => !terms.some((t) => t.v.d || t.k.includes('/')) && new Set(terms.map((t) => t.v.q)).size > 1;
function commonStage(sums) {
  const work = sums.filter((q) => unlike(q.terms));
  return work.length ? [{ kind: 'common', work, vals: {} }] : [];
}

// One term over or times what both sides are divided or multiplied by, as numbers that can cancel. tops and
// bottoms are lists of { n, to }, where `to` is what is left of a number once it is crossed out.
function divideCell(s, i, t, by) {
  const { front, rest } = splitTerm(t);
  const cell = { id: s + i, s, i, rest };
  if (isOne(overTerm(front, by)) || (rest.k !== 'g' && isOne(overTerm(t, by)))) {
    // The same thing on the top and the bottom, whatever it is.
    const same = isOne(overTerm(front, by)) ? { rest } : { rest: ONE };
    return { ...cell, ...same, tops: [{ n: 1, label: by }], bottoms: [{ n: 1, label: by }], whole: true };
  }
  // A letter in the divisor cancels with the same letters in the term: ax over a.
  if (by.k !== 'n' && rest.k !== 'g') {
    const left = overTerm(t, by);
    if (left.k !== 'n' && !left.k.includes('/') && isOne({ k: 'n', v: left.v })) return { ...cell, rest: left, tops: [{ n: 1, label: by }], bottoms: [{ n: 1, label: by }], whole: true };
    return null;
  }
  if (by.k !== 'n' || front.k !== 'n' || !whole(front) || !whole(by) || isZero(front)) return null;
  const [top, bottom] = [Math.abs(front.v.p), Math.abs(by.v.p)];
  const minus = front.v.p < 0 || by.v.p < 0;
  const shares = gcd(top, bottom) > 1;
  if (!shares && !minus) return null;
  return {
    ...cell, top, bottom, front, by, sign: '', asksSign: minus, negative: (front.v.p < 0) !== (by.v.p < 0),
    // A number that goes into the other one is left whole: 6 over 30 needs only the 30 written as a product.
    asksTop: shares && bottom > 1 && bottom % top !== 0,
    asksBottom: shares && top % bottom !== 0,
    tops: [{ n: top }], bottoms: [{ n: bottom }],
  };
}
function divideStages(line, op) {
  const cells = SIDES.flatMap((s) => (op.cells[s][0] ? line[s].map((t, i) => (isZero(t) ? null : divideCell(s, i, t, op.cells[s][0].t))) : [])).filter(Boolean);
  if (!cells.length) return [];
  const asks = cells.some((c) => c.asksSign || c.asksTop || c.asksBottom);
  return [...(asks ? [{ kind: 'write', cells, vals: {} }] : []), { kind: 'cut', cells }];
}

function multiplyStages(line, op) {
  if (SIDES.some((s) => !op.cells[s][0])) return [];
  const tokens = {};
  const cells = [];
  const spots = [];
  for (const s of SIDES) {
    const by = op.cells[s][0].t;
    tokens[`${s}by`] = by;
    line[s].forEach((t, i) => {
      if (isZero(t) && line[s].length > 1) return;
      spots.push(s + i);
      const { front, rest } = splitTerm(t);
      if (front.k !== 'n' || by.k !== 'n' || front.v.d || by.v.d || (front.v.q === 1 && by.v.q === 1)) return;
      cells.push({ id: s + i, s, i, rest, by, front, tops: [{ n: Math.abs(by.v.p) }, { n: Math.abs(front.v.p) }], bottoms: [{ n: by.v.q }, { n: front.v.q }] });
    });
  }
  // With one term on each side, what they are multiplied by goes in front without being shared out.
  return [...(SIDES.some((s) => line[s].length > 1) ? [{ kind: 'spread', tokens, spots: {}, wants: spots }] : []), ...(cells.some((c) => canCut(c)) ? [{ kind: 'cut', cells }] : [])];
}

/** The in-between work for the move that was just made on a line, or null if there is none. */
export function makeBuild(line) {
  const { op } = line;
  if (line.issue) return null; // found when the work is checked at the end
  let stages = [];
  if (op.move === 'distribute') stages = [...oneStage(line), pairStage(line)];
  else if (op.move === 'combine') {
    const groups = op.groups.map(({ side, idx }) => ({ s: side, idx }));
    const tokens = Object.fromEntries(SIDES.flatMap((s) => line[s].flatMap((t, i) => (t.k === 'g' || isZero(t) ? [] : [[s + i, t]]))));
    stages = [{ kind: 'groups', tokens, spots: {}, groups }, ...commonStage(groups.map(({ s, idx }) => ({ id: s + idx[0], s, terms: idx.map((i) => line[s][i]) })))];
  } else if (isSum(op.move)) {
    const pairs = canceled(line).map(({ side, i }) => ({ a: `${side}${i}t`, b: `${side}${i}u`, s: side, i, cut: false }));
    const sums = SIDES.flatMap((s) => op.cells[s].filter(({ i, t }) => line[s][i]?.k === t.k && !isZero(line[s][i]) && !pairs.some((p) => p.s === s && p.i === i))
      .map(({ i, t }) => ({ id: s + i, s, terms: [line[s][i], t] })));
    stages = [...(pairs.length ? [{ kind: 'cut', pairs, cells: [] }] : []), ...commonStage(sums)];
  } else stages = op.move === '/' ? divideStages(line, op) : multiplyStages(line, op);
  return stages.length ? { stages, at: 0 } : null;
}

// ---- Doing it ----

/** The stage of the in-between work the student is on, or null. */
export function stageOf(w) {
  const b = w.phase === 'result' ? current(w).build : null;
  return b?.stages[b.at] ?? null;
}
/** Goes on to the next stage. */
export function nextStage(w) { current(w).build.at++; }

const pairSpots = ({ s, i, n }) => Array.from({ length: n }, (_, p) => [`${s}${i}p${p}a`, `${s}${i}p${p}b`]);
const groupSpots = ({ s, idx }) => idx.map((_, p) => `${s}${idx[0]}g${p}`);
/** Every spot of a stage, in the order they are written. */
export const spotsOf = (stage) => (stage.kind === 'pairs' ? stage.groups.flatMap(pairSpots).flat()
  : stage.kind === 'groups' ? stage.groups.flatMap(groupSpots) : stage.wants ?? []);
export const allPlaced = (stage) => spotsOf(stage).every((id) => stage.spots[id]);

const same = (a, b) => a.k === b.k && (a.k === 'g' ? termText(a) === termText(b) : sameTerm(a, b));
// Each way to match the pairs of a group with the terms inside its parentheses.
function* orders(n, used = []) {
  if (used.length === n) { yield used; return; }
  for (let j = 0; j < n; j++) if (!used.includes(j)) yield* orders(n, [...used, j]);
}
/**
 * Which term inside the parentheses each pair is for, or null if what is in the spots can't be finished. The
 * pairs, and the two parts of a pair, can go in any order.
 */
export function pairOrder(stage, group, spots = stage.spots) {
  const { s, i, n } = group;
  const f = stage.tokens[`${s}${i}f`];
  const ok = ([a, b], u) => {
    const [x, y] = [a, b].map((id) => stage.tokens[spots[id]]);
    const fits = (p, q) => (!x || same(x, p)) && (!y || same(y, q));
    return fits(f, u) || fits(u, f);
  };
  const pairs = pairSpots(group);
  // In the order they are written, unless the student did it another way.
  for (const order of orders(n)) if (order.every((j, p) => ok(pairs[p], stage.tokens[`${s}${i}_${j}`]))) return order;
  return null;
}
/** Which like terms each group of spots is for: a list as long as stage.groups, or null. */
export function groupOrder(stage, spots = stage.spots) {
  for (const order of orders(stage.groups.length)) {
    const fits = order.every((g, p) => {
      const [at, want] = [stage.groups[p], stage.groups[g]];
      return at.s === want.s && at.idx.length === want.idx.length
        && groupSpots(at).every((id) => !spots[id] || want.idx.some((i) => at.s + i === spots[id]));
    });
    if (fits) return order;
  }
  return null;
}

/**
 * The like terms in the spots of a group as they are written under it: 8x − 3x when what is there so far is
 * larger, 3x + (−8x) when it isn't. Each is { sign, t, parens }.
 */
export function simpler(terms) {
  let sum = rat(0);
  return terms.map((t, i) => {
    const minus = t.v.p < 0;
    const larger = sum.p * t.v.q > -t.v.p * sum.q;
    sum = add(sum, t.v);
    if (i === 0) return { sign: minus ? '-' : '', t: size(t) };
    if (!minus) return { sign: '+', t };
    return larger ? { sign: '-', t: size(t) } : { sign: '+', t, parens: true };
  });
}

/** Puts a token in a spot. Returns '' if it goes there, or why it doesn't. */
export function place(stage, spot, token) {
  const t = stage.tokens[token];
  if (!t || !spotsOf(stage).includes(spot)) return 'That doesn\u2019t go there.';
  const spots = { ...stage.spots };
  // A like term is used once, so it moves. The number being multiplied in is used again and again.
  if (stage.kind === 'groups') for (const id of Object.keys(spots)) if (spots[id] === token) delete spots[id];
  spots[spot] = token;
  let why = '';
  if (stage.kind === 'pairs') {
    const group = stage.groups.find((g) => pairSpots(g).flat().includes(spot));
    if (!pairOrder(stage, group, spots)) {
      const f = termText(stage.tokens[`${group.s}${group.i}f`]);
      why = token.slice(0, 2) !== `${group.s}${group.i}` ? 'That comes from other parentheses.'
        : token.endsWith('f') ? `Each pair needs ${f} once, with one term from inside the parentheses.`
          : Object.entries(spots).some(([id, q]) => id !== spot && q === token) ? `${termText(t)} already has a pair. Which term still needs to be multiplied by ${f}?`
            : `Each pair is ${f} and one term from inside the parentheses.`;
    }
  } else if (stage.kind === 'groups') {
    const group = stage.groups.find((g) => groupSpots(g).includes(spot));
    if (!groupOrder(stage, spots)) {
      const others = groupSpots(group).filter((id) => id !== spot && spots[id]).map((id) => stage.tokens[spots[id]]);
      const like = Object.entries(stage.tokens).filter(([id, q]) => id[0] === token[0] && q.k === t.k).length;
      why = token[0] !== group.s ? 'Like terms stay on their own side of the equals sign.'
        : others.length && others[0].k !== t.k ? `${termText(others[0])} and ${termText(t)} are not like terms, so they can\u2019t go in the same group.`
          : like < 2 ? `${termText(t)} has no like term on this side, so it stays as it is.`
            : `There are ${like} terms like ${termText(t)} on this side. Find the group with ${like} spots.`;
    }
  }
  if (!why) stage.spots = spots;
  return why;
}
export function takeBack(stage, spot) { delete stage.spots[spot]; }

/** The numbers in a typed product: 5.6, 5*6 and 5 · 6 are all 5 and 6. null if it isn't one. */
export function readProduct(text) {
  const parts = String(text ?? '').replace(/\s/g, '').split(/[.*\u00b7\u00d7x]/i);
  return parts.every((p) => /^\d{1,6}$/.test(p) && Number(p) > 0) ? parts.map(Number) : null;
}
const product = (list) => list.reduce((a, b) => a * b, 1);

/** Checks what was typed in a 'write' or 'common' stage. Returns { msg: '' } if it is right, or what is wrong and where. */
export function checkTyped(stage) {
  const { vals } = stage;
  const wrong = (id, msg, slip = false) => ({ msg, ids: [id], slip });
  if (stage.kind === 'one') {
    for (const { s, i, t } of stage.groups) {
      const text = String(vals[s + i] ?? '').trim().replace(/\u2212/g, '-');
      const inside = sideText(t.items);
      if (!text) return wrong(s + i, `What number is hiding in front of (${inside})? Fill in every box.`, true);
      // The sign is already there, but typing it again is the same number.
      if (text !== '1' && !(text === '-1' && t.v.p < 0)) return wrong(s + i, `Nothing is written there, but something is still multiplying (${inside}). What number can multiply a term and leave it the same size?`);
    }
    return { msg: '' };
  }
  if (stage.kind === 'common') {
    for (const { id, terms } of stage.work) {
      const read = terms.map((t, n) => ['n', 'd'].map((p) => [`${id}${n}${p}`, String(vals[`${id}${n}${p}`] ?? '').trim()]));
      for (const [box, text] of read.flat()) if (!/^\d{1,6}$/.test(text)) return wrong(box, text ? `I can\u2019t read \u201c${text}\u201d. Type a whole number.` : 'Fill in every box.', true);
      const fr = read.map(([[nId, n], [dId, d]]) => ({ nId, dId, n: Number(n), d: Number(d) }));
      if (fr.some((f) => !f.d)) return wrong(fr.find((f) => !f.d).dId, 'The bottom of a fraction can\u2019t be 0.');
      const odd = fr.find((f) => f.d !== fr[0].d);
      if (odd) return wrong(odd.dId, 'The bottoms have to match before the tops can be added.');
      const off = terms.findIndex((t, n) => fr[n].n * t.v.q !== Math.abs(t.v.p) * fr[n].d);
      if (off >= 0) return wrong(fr[off].nId, `That changes the size of ${termText(size({ k: 'n', v: terms[off].v }))}. Multiply its top by the same number as its bottom.`);
    }
    return { msg: '' };
  }
  for (const c of stage.cells) {
    if (c.whole) continue;
    if (c.asksSign && !c.sign) return wrong(`${c.id}s`, 'Fill in every box. Tap the sign to choose + or \u2212.', true);
    const lists = {};
    for (const [asks, at, n] of [[c.asksTop, 'tops', c.top], [c.asksBottom, 'bottoms', c.bottom]]) {
      if (!asks) continue;
      const box = `${c.id}${at[0]}`;
      const list = readProduct(vals[box]);
      if (!list) return wrong(box, String(vals[box] ?? '').trim() ? `I can\u2019t read \u201c${vals[box]}\u201d. Type a product, such as 5 \u00b7 6.` : 'Fill in every box.', true);
      if (product(list) !== n) return wrong(box, `${list.join(' \u00b7 ')} is ${product(list)}, not ${n}.`);
      const parts = list.filter((q) => q > 1);
      if (at === 'tops' && parts.length < 2) return wrong(box, `Write ${n} as two numbers multiplied together.`);
      lists[at] = parts.length ? parts : [n];
    }
    const tops = lists.tops ?? [c.top];
    const bottoms = lists.bottoms ?? [c.bottom];
    if (lists.tops && !tops.some((a) => bottoms.some((b) => gcd(a, b) > 1))) return wrong(`${c.id}t`, 'None of those match anything on the bottom.');
    if (c.asksSign && (c.sign === '-') !== c.negative) return wrong(`${c.id}s`, `Look at the signs: ${signedText(c.front)} divided by ${signedText(c.by)}. ${(c.front.v.p < 0) === (c.by.v.p < 0) ? 'Same signs make a positive.' : 'Different signs make a negative.'}`);
    c.next = { tops: tops.map((n) => ({ n })), bottoms: bottoms.map((n) => ({ n })) };
  }
  for (const c of stage.cells) if (c.next) { Object.assign(c, c.next); delete c.next; }
  return { msg: '' };
}
const signedText = (t) => (t.v.p < 0 ? '' : '+') + termText(t);

/** What is left of a number after any crossing out. */
export const leftOf = (f) => f.to ?? f.n;
const cutOf = (a, b) => (a.label && b.label ? (a.to === undefined ? Infinity : 1) : gcd(leftOf(a), leftOf(b)));
const canCut = (c) => c.tops.some((a) => c.bottoms.some((b) => cutOf(a, b) > 1));
/** Whether everything that cancels has been crossed out. */
export const allCut = (stage) => (stage.pairs ?? []).every((p) => p.cut) && stage.cells.every((c) => !canCut(c));

function findNumber(stage, id) {
  const [, cell, side, n] = /^(.+)([tb])(\d+)$/.exec(id) ?? [];
  const c = stage.cells.find((q) => q.id === cell);
  return c ? { c, top: side === 't', f: c[side === 't' ? 'tops' : 'bottoms'][n] } : null;
}
/** Crosses out two things that cancel. Returns '' if they do, or why they don't. */
export function crossOut(stage, one, two) {
  if (stage.pairs?.length) {
    const pair = stage.pairs.find((p) => (p.a === one && p.b === two) || (p.a === two && p.b === one));
    if (!pair) return 'Those don\u2019t add to 0. A number and its opposite cancel, one above the other.';
    pair.cut = true;
    return '';
  }
  const [a, b] = [findNumber(stage, one), findNumber(stage, two)];
  if (!a || !b) return 'Those don\u2019t cancel.';
  if (a.c !== b.c) return 'Those are in different fractions. Cross out one on the top and one on the bottom of the same fraction.';
  if (a.top === b.top) return `Those are both on the ${a.top ? 'top' : 'bottom'}. Cross out one on the top with one on the bottom.`;
  const by = cutOf(a.f, b.f);
  if (by <= 1) return `Nothing goes into both ${leftOf(a.f)} and ${leftOf(b.f)}. Look for a match.`;
  for (const { f } of [a, b]) f.to = f.label ? 1 : leftOf(f) / by;
  return '';
}

/** Takes back the work of the stage, or goes back to the stage before. Returns false at the very start. */
export function unbuild(w) {
  const b = current(w).build;
  if (!b) return false;
  const stage = b.stages[b.at];
  if (stage && started(stage)) {
    const last = Object.keys(stage.spots ?? {}).at(-1);
    if (last) delete stage.spots[last]; else empty(stage);
    return true;
  }
  if (b.at === 0) return false;
  b.at--;
  empty(b.stages[b.at]);
  return true;
}
const started = (stage) => Object.keys(stage.spots ?? {}).length > 0 || Object.values(stage.vals ?? {}).some(Boolean)
  || (stage.pairs ?? []).some((p) => p.cut) || (stage.cells ?? []).some((c) => c.sign || (stage.kind === 'cut' && [...c.tops, ...c.bottoms].some((f) => f.to !== undefined)));
function empty(stage) {
  if (stage.spots) stage.spots = {};
  if (stage.vals) stage.vals = {};
  for (const p of stage.pairs ?? []) p.cut = false;
  for (const c of stage.cells ?? []) {
    if (stage.kind === 'write' && !c.whole) Object.assign(c, { sign: '', tops: [{ n: c.top }], bottoms: [{ n: c.bottom }] });
    for (const f of [...c.tops, ...c.bottoms]) delete f.to;
  }
}

/** The common denominator that keeps the numbers smallest. */
export const lcdOf = (terms) => terms.reduce((m, t) => lcm(m, t.v.q), 1);
/** The sum of like terms. */
export const sumOf = (terms) => makeTerm(terms[0].k, terms.reduce((a, t) => add(a, t.v), rat(0, 1, terms[0].v.d)));
export { pairSpots, groupSpots, size };
