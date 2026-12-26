// The in-between work of a step, the same lines v4 Equation Steps writes, for the student to build:
// drag each pair together to distribute, put like terms in one group, split 30/6 into 5 · 6 over 6 and
// cross out the 6s. No DOM here, so the tests can run it in Node. view.js draws it and drag.js moves the terms.
//
// A build is { stages, at }: stages are done in order, and `at` is the one being worked on. A stage has a kind:
//   'pairs'   distributing: spots for (−10)(+x) + (−10)(−24)
//   'share'   distributing: the number outside and each term it multiplies, tapped to draw the circle and arrows
//   'one'     a minus in front of parentheses: the 1 that isn't written, −(x − 3) = −1(x − 3)
//   'like'    combining: which terms are like terms, tapped a group at a time
//   'groups'  like terms: spots for (+8x + −3x) + (−5 + +12)
//   'spread'  multiplying or dividing both sides: a spot in front of every term, or under it
//   'common'  fractions to add: each written over the same denominator
//   'sign'    dividing: the sign of the answer
//   'cut'     what cancels: crossed out, one on the top with one on the bottom, or two opposites
// tokens are the terms that can be dragged, { id: term }, and spots what was put where, { id: token id }.
import { factorOf, isOne, isZero, lcm, makeTerm, neg, overTerm, rat, sameTerm, sideText, term, termText } from '../../js/lib/terms.js';
import { SIDES, columns, current, resultCells } from '../../showing-work/js/work.js';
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
/** x and −x with the 1 written, 1x and −1x, for a number f to multiply. With a letter in front, as in a(x + 2), v4 leaves them. */
export const withOne = (t, f) => (f.k === 'n' && t.k !== 'n' && t.k !== 'g' && t.v.q === 1 && Math.abs(t.v.p) === 1 ? { ...t, one: true } : t);
function pairStage(line) {
  const tokens = {};
  const groups = SIDES.flatMap((s) => line[s].flatMap((t, i) => {
    if (t.k !== 'g') return [];
    tokens[`${s}${i}f`] = factorOf(t);
    // x goes in its spot as +1x, so there is a number to multiply.
    t.items.forEach((u, j) => { tokens[`${s}${i}_${j}`] = withOne(u, factorOf(t)); });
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

/**
 * The small work under what is added to or subtracted from both sides, \u221214 \u2212 2 = [ ] and 2 \u2212 2 = [ ]: each term with
 * what was put under it, as { id, s, terms }. What goes in these boxes carries into the next line.
 */
export function scratchWork(line) {
  if (!isSum(line.op.move) || line.issue?.stage === 'place') return [];
  return SIDES.flatMap((s) => resultCells(line, s).filter((c) => c.ask).flatMap(({ id, i }) => {
    const t = columns(line[s], line.literal)[i];
    return t && !isZero(t) ? [{ id, s, terms: [t, ...line.op.cells[s].filter((c) => c.i === i).map((c) => c.t)] }] : [];
  }));
}
/** What needs no work, since nothing was above it, and is written on the end of the next line: { id: text }. */
export function carriedOver(line) {
  const work = scratchWork(line);
  if (!work.length) return {};
  return Object.fromEntries(SIDES.flatMap((s) => resultCells(line, s)).filter((c) => c.ask && c.term && !work.some((q) => q.id === c.id)).map((c) => [c.id, termText(c.term)]));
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
  if (by.k === 'n' && front.k === 'n' && !front.v.d && !by.v.d && !isZero(front) && !(whole(front) && whole(by))) {
    // A fraction, or by a fraction: 2/3 over 4 is 2 over 3 \u00b7 4.
    const minus = front.v.p < 0 || by.v.p < 0;
    const many = (...ns) => { const list = ns.filter((n) => n > 1); return (list.length ? list : [1]).map((n) => ({ n })); };
    const made = {
      ...cell, front, by, sign: '', asksSign: minus, negative: (front.v.p < 0) !== (by.v.p < 0),
      splits: true, tops: many(Math.abs(front.v.p), by.v.q), bottoms: many(front.v.q, Math.abs(by.v.p)),
    };
    return minus || canCut(made) ? made : null;
  }
  if (by.k !== 'n' || front.k !== 'n' || !whole(front) || !whole(by) || isZero(front)) return null;
  const [top, bottom] = [Math.abs(front.v.p), Math.abs(by.v.p)];
  const minus = front.v.p < 0 || by.v.p < 0;
  if (gcd(top, bottom) === 1 && !minus) return null;
  return {
    ...cell, top, bottom, front, by, sign: '', asksSign: minus, negative: (front.v.p < 0) !== (by.v.p < 0),
    splits: true, tops: [{ n: top }], bottoms: [{ n: bottom }],
  };
}
function divideStages(line, op) {
  const cells = SIDES.flatMap((s) => (op.cells[s][0] ? line[s].map((t, i) => (isZero(t) ? null : divideCell(s, i, t, op.cells[s][0].t))) : [])).filter(Boolean);
  const long = SIDES.some((s) => line[s].length > 1) && SIDES.every((s) => op.cells[s][0]);
  const spread = long ? [{ kind: 'spread', tokens: Object.fromEntries(SIDES.map((s) => [`${s}by`, op.cells[s][0].t])), spots: {}, wants: SIDES.flatMap((s) => line[s].flatMap((t, i) => (isZero(t) && line[s].length > 1 ? [] : [s + i]))) }] : [];
  return [...spread, ...(cells.some((c) => c.asksSign) ? [{ kind: 'sign', cells, vals: {} }] : []), ...(cells.some(canCut) ? [{ kind: 'cut', cells, log: [] }] : [])];
}

// by \u00b7 front: `of` says which of the two each number belongs to, also once it is split.
const timesCell = (id, s, by, front, rest) => ({
  id, s, rest, by, front, times: true, splits: true,
  tops: [{ n: Math.abs(by.v.p), of: 'by' }, { n: Math.abs(front.v.p), of: 't' }], bottoms: [{ n: by.v.q, of: 'by' }, { n: front.v.q, of: 't' }],
});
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
      cells.push(timesCell(s + i, s, by, front, rest));
    });
  }
  // With one term on each side, what they are multiplied by goes in front without being shared out.
  return [...(SIDES.some((s) => line[s].length > 1) ? [{ kind: 'spread', tokens, spots: {}, wants: spots }] : []), ...(cells.some(canCut) ? [{ kind: 'cut', cells, log: [] }] : [])];
}

/** The in-between work for the move that was just made on a line, or null if there is none. */
export function makeBuild(line) {
  const { op } = line;
  if (line.issue) return null; // found when the work is checked at the end
  let stages = [];
  if (op.move === 'distribute') {
    const pairs = pairStage(line);
    stages = [...oneStage(line), { kind: 'share', groups: pairs.groups, done: [] }, pairs];
  }
  else if (op.move === 'combine') {
    const groups = op.groups.map(({ side, idx }) => ({ s: side, idx }));
    const tokens = Object.fromEntries(SIDES.flatMap((s) => line[s].flatMap((t, i) => (t.k === 'g' || isZero(t) ? [] : [[s + i, t]]))));
    stages = [{ kind: 'like', groups, picked: [], found: [] }, { kind: 'groups', tokens, spots: {}, groups }, ...commonStage(groups.map(({ s, idx }) => ({ id: s + idx[0], s, terms: idx.map((i) => line[s][i]) })))];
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

// ---- Picking what is distributed ----

// done has what was tapped, in order: the number outside (L1f), and then the terms inside its parentheses (L1_0).
const partsOf = ({ s, i, n }) => [`${s}${i}f`, ...Array.from({ length: n }, (_, j) => `${s}${i}_${j}`)];
export const allShared = (stage) => stage.groups.every((g) => partsOf(g).every((id) => stage.done.includes(id)));
/** The group whose number is circled and still has terms to reach, or undefined. */
export const sharing = (stage) => stage.groups.find((g) => { const [f, ...terms] = partsOf(g); return stage.done.includes(f) && terms.some((id) => !stage.done.includes(id)); });
/** Taps the number outside or a term it multiplies. Returns '' or why it isn't part of the distributing. */
export function share(line, stage, id) {
  const { done, groups } = stage;
  if (done.includes(id)) return '';
  const [, s, i, part] = /^([LR])(\d+)(.*)$/.exec(id);
  const inside = (g) => `(${sideText(line[g.s][g.i].items)})`;
  const outside = (g) => signedText(factorOf(line[g.s][g.i]));
  const now = sharing(stage);
  if (!part) {
    const t = signedText(line[s][i]);
    if (now) return `${t} is outside the parentheses. ${outside(now)} only multiplies what is inside ${inside(now)}.`;
    const near = groups.find((g) => g.s === s);
    return near ? `${t} isn\u2019t right in front of the parentheses, so it doesn\u2019t multiply them. Which number is touching ${inside(near)}?`
      : `There are no parentheses on the ${s === 'L' ? 'left' : 'right'} side. Look for a number right in front of parentheses.`;
  }
  const own = groups.find((g) => g.s === s && g.i === Number(i));
  if (now && now !== own) return `${outside(now)} still has a term to multiply. Finish ${inside(now)} first.`;
  if (part !== 'f' && !now) return `Start with the number that multiplies ${inside(own)}. It\u2019s right in front of the parentheses.`;
  done.push(id);
  return '';
}

// ---- Picking the like terms ----

const letters = (t) => (t.k === 'n' ? '' : termText(makeTerm(t.k, rat(1))));
/** Picks a term, or lets go of it. Returns '' or why it can't go with the ones already picked. */
export function pick(line, stage, id) {
  const { picked } = stage;
  if (picked.includes(id)) { picked.splice(picked.indexOf(id), 1); return ''; }
  const at = (q) => line[q[0]][Number(q.slice(1))];
  const t = at(id);
  if (t.k === 'g') return `${termText(t)} still has parentheses, so it can\u2019t be combined yet. Distribute first.`;
  if (picked.length) {
    const other = at(picked[0]);
    if (other.k !== t.k) {
      const [has, not] = letters(t) ? [t, other] : [other, t];
      return `${termText(other)} and ${termText(t)} are not like terms. ${letters(not) ? 'Their letters don\u2019t match.' : `${termText(has)} has ${/^[aeioux]/i.test(letters(has)) ? 'an' : 'a'} ${letters(has)}, and ${termText(not)} doesn\u2019t.`}`;
    }
    if (picked[0][0] !== id[0]) return `${termText(other)} and ${termText(t)} are alike, but they are on opposite sides of the equals sign. Only like terms on the same side can be combined.`;
  }
  picked.push(id);
  return '';
}
/** Checks the terms that are picked: a whole group of like terms is found. Returns { msg: '' }, or what is wrong. */
export function checkPicked(line, stage) {
  const { picked, found, groups } = stage;
  if (!picked.length) return { msg: 'Tap the terms that are alike first.', slip: true };
  const s = picked[0][0];
  const t = line[s][Number(picked[0].slice(1))];
  const n = groups.findIndex((g) => g.s === s && g.idx.includes(Number(picked[0].slice(1))));
  const side = s === 'L' ? 'left' : 'right';
  if (n < 0) return { msg: `Nothing else on the ${side} side is like ${termText(t)}, so it stays as it is. Tap it again to let go of it.`, slip: true };
  if (picked.length === 1) return { msg: `What else on the ${side} side is like ${termText(t)}? Tap that too.`, slip: true };
  const left = groups[n].idx.length - picked.length;
  if (left) return { msg: `Those are alike, but there ${left > 1 ? `are ${left} more terms` : 'is one more term'} like them on the ${side} side.` };
  found.push(n);
  stage.picked = [];
  return { msg: '' };
}
export const allFound = (stage) => stage.found.length === stage.groups.length;

/** The numbers in a typed product: 5.6, 5*6 and 5 · 6 are all 5 and 6. null if it isn't one. */
export function readProduct(text) {
  const parts = String(text ?? '').replace(/\s/g, '').split(/[.*\u00b7\u00d7x]/i);
  return parts.every((p) => /^\d{1,6}$/.test(p) && Number(p) > 0) ? parts.map(Number) : null;
}
const product = (list) => list.reduce((a, b) => a * b, 1);

/** Checks what was typed or chosen in a 'one', 'common' or 'sign' stage. Returns { msg: '' } if it is right, or what is wrong and where. */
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
  for (const c of stage.cells.filter((q) => q.asksSign)) {
    if (!c.sign) return wrong(`${c.id}s`, 'Tap the \u00b1 to choose the sign of the answer.', true);
    if ((c.sign === '-') !== c.negative) return wrong(`${c.id}s`, `Look at the signs: ${signedText(c.front)} divided by ${signedText(c.by)}. ${c.negative ? 'Different signs make a negative.' : 'Same signs make a positive.'}`);
  }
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
  remember(stage);
  for (const { f } of [a, b]) f.to = f.label ? 1 : leftOf(f) / by;
  return '';
}


// ---- Simplifying any other fraction, when the student wants to ----

/** A typed fraction, such as 18/12 or \u221212x/3, as { minus, n, d, letters }, or null. */
export function readFraction(text) {
  const [, sign, n, a, d, b] = /^([-\u2212+]?)(\d{1,6})([a-z]*)\/(\d{1,6})([a-z]*)$/i.exec(String(text ?? '').replace(/\s/g, '')) ?? [];
  if (!n || !Number(n) || Number(d) < 2 || (a && b)) return null;
  return { minus: sign === '-' || sign === '\u2212', n: Number(n), d: Number(d), letters: a || b };
}
export const canReduce = ({ n, d }) => gcd(n, d) > 1;
/** Opens the factor boxes for one fraction, after the rest of the in-between work. */
function openExtra(line, cell, typed) {
  line.build ??= { stages: [], at: 0 };
  line.build.stages.push({ kind: 'cut', extra: true, from: line.build.at, typed, cells: [cell], log: [] });
  line.build.at = line.build.stages.length - 1;
}
export function openTyped(line, id, { minus, n, d, letters }) {
  openExtra(line, { id, s: id[0], rest: letters ? makeTerm(letters, rat(1)) : ONE, sign: minus ? '-' : '', asksSign: minus, splits: true, tops: [{ n }], bottoms: [{ n: d }] }, true);
}
/** The number outside times a term inside, when either is a fraction, or null. */
export function pairCell(line, id) {
  const [, s, i, j] = /^([LR])(\d+)_(\d+)$/.exec(id) ?? [];
  const g = s && line.op.move === 'distribute' ? line[s][i] : null;
  if (!g || g.k !== 'g') return null;
  const by = factorOf(g);
  const { front, rest } = splitTerm(g.items[j]);
  return by.k !== 'n' || front.k !== 'n' || by.v.d || front.v.d || isZero(front) || (by.v.q === 1 && front.v.q === 1) ? null : timesCell(id, s, by, front, rest);
}
export const openPair = (line, id) => openExtra(line, pairCell(line, id), false);
/** Whether what is left can be typed while there are fractions to split: always, except in the middle of a split. */
export const canType = (stage) => Boolean(stage) && stage.kind === 'cut' && !stage.pairs?.length && !stage.extra && !stage.splitting;
/** Whether the \u2212 of an answer is written in front of its box, since it is in front of the fraction above it. */
export function minusFor(line, id) {
  const c = line.build?.stages.find((q) => !q.extra && q.cells?.some((r) => r.id === id))?.cells.find((r) => r.id === id);
  return Boolean(c) && (c.times ? (c.front.v.p < 0) !== (c.by.v.p < 0) : c.sign === '-');
}
/** What still cancels in a stage: { a, b }, two numbers something goes into, or null. */
export function stillCancels(stage) {
  for (const c of stage.cells) for (const a of c.tops) for (const b of c.bottoms) if (cutOf(a, b) > 1) return { a: leftOf(a), b: leftOf(b) };
  return null;
}

// ---- Splitting a number into numbers that multiply ----

const remember = (stage) => stage.log.push(structuredClone(stage.cells.map(({ tops, bottoms }) => ({ tops, bottoms }))));
/** A number on a piece, or null: { c, top, f }. */
export const numberAt = (stage, id) => (stage?.kind === 'cut' && !stage.pairs ? findNumber(stage, id) : null);
/** Whether the same number is on the top and the bottom, so the two can be crossed out as they are. */
export function matches(c, f) {
  const [here, there] = c.tops.includes(f) ? [c.tops, c.bottoms] : [c.bottoms, c.tops];
  return here.includes(f) && there.some((q) => (f.label ? Boolean(q.label) && f.to === undefined : leftOf(f) > 1 && leftOf(q) === leftOf(f)));
}
export const anyMatch = (stage) => stage.cells.some((c) => c.tops.some((f) => matches(c, f)));
export const isPrime = (n) => { for (let p = 2; p * p <= n; p++) if (n % p === 0) return false; return true; };

/** Opens boxes to write a number as a product: two to start with. Returns '' or why it can't be split. */
export function startSplit(stage, id) {
  const { f } = numberAt(stage, id) ?? {};
  if (!f || f.label || f.to !== undefined) return 'That one can\u2019t be split.';
  if (isPrime(f.n)) return `${f.n} is only 1 \u00b7 ${f.n}, so it doesn\u2019t split any further. Try another number.`;
  Object.assign(stage, { splitting: { id, n: f.n }, vals: {} });
  return '';
}
export function stopSplit(stage) { delete stage.splitting; delete stage.vals; }
// How many primes multiply to n: the most boxes a split can need.
export function mostBoxes(n) {
  let count = 0;
  for (let p = 2; n > 1; p++) for (; n % p === 0; n /= p) count++;
  return count;
}
/**
 * How a split is going. made: what the numbers typed so far multiply to. open: how many boxes to show, one more
 * than are filled until they make n. A number that can't work (off) or a 1 doesn't open another.
 */
export function splitSoFar(stage) {
  const { n } = stage.splitting;
  const texts = Array.from({ length: mostBoxes(n) }, (_, k) => String(stage.vals[`f${k}`] ?? '').trim());
  const last = texts.findLastIndex(Boolean);
  const numbers = [];
  let made = 1;
  let off = null; // the first box that can't be read, or that doesn't fit with the ones before it
  texts.forEach((text, k) => {
    if (!text || off) return;
    const list = readProduct(text);
    numbers.push(...list ?? []);
    if (list) made *= product(list);
    if (!list || n % made) off = { id: `f${k}`, text, read: Boolean(list) };
  });
  const gap = texts.findIndex((t) => !t);
  const more = last >= 0 && gap > last && !off && made < n && !numbers.includes(1);
  return { numbers, made, off, gap, open: Math.max(1, last + 1 + (more ? 1 : 0)) };
}
/** Checks a split and puts its numbers in place. Any numbers that multiply back will do. */
export function finishSplit(stage) {
  const { id, n } = stage.splitting;
  const { numbers, made, off, gap, open } = splitSoFar(stage);
  // Trying a number is how you find out, so none of these count as a wrong answer.
  const wrong = (at, msg) => ({ msg, ids: [at], slip: true });
  const before = numbers.slice(0, -1);
  if (off && !off.read) return wrong(off.id, `I can\u2019t read \u201c${off.text}\u201d. Type a whole number.`);
  if (off && !before.length) return wrong(off.id, `${made} doesn\u2019t go into ${n}. What number does?`);
  if (off) return wrong(off.id, `${numbers.join(' \u00b7 ')} is ${made}, not ${n}. What else multiplies to ${n}?`);
  if (!numbers.length) return wrong('f0', `Type a number that goes into ${n}.`);
  const parts = numbers.filter((q) => q > 1);
  if (numbers.includes(1) && made < n) return wrong(`f${numbers.indexOf(1)}`, `Multiplying by 1 doesn\u2019t change anything. Try a bigger number that goes into ${n}.`);
  if (made < n) return wrong(`f${gap >= 0 && gap < open ? gap : 0}`, `${parts.join(' \u00b7 ')} times what makes ${n}?`);
  if (parts.length < 2) return wrong('f0', `That\u2019s true, but ${n} is still there. Try a smaller number that goes into ${n}.`);
  remember(stage);
  const { c, top, f } = numberAt(stage, id);
  c[top ? 'tops' : 'bottoms'].splice(c[top ? 'tops' : 'bottoms'].indexOf(f), 1, ...parts.map((q) => ({ n: q, ...(f.of && { of: f.of }) })));
  stopSplit(stage);
  return { msg: '' };
}

/** Takes back the work of the stage, or goes back to the stage before. Returns false at the very start. */
export function unbuild(w) {
  const b = current(w).build;
  if (!b) return false;
  const stage = b.stages[b.at];
  if (stage?.splitting) { stopSplit(stage); return true; }
  // A fraction the student chose to simplify closes again.
  const last = stage ?? b.stages.at(-1);
  if (last?.extra && !(stage && stage.log.length)) {
    b.at = b.stages.pop().from;
    return true;
  }
  if (stage?.kind === 'share' && stage.done.pop()) return true;
  if (stage?.kind === 'like') {
    if (stage.picked.length) stage.picked.pop(); else if (stage.found.length) stage.found.pop(); else return false;
    return true;
  }
  if (stage?.log?.length) {
    const was = stage.log.pop();
    stage.cells.forEach((c, i) => Object.assign(c, was[i]));
    return true;
  }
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
  || (stage.pairs ?? []).some((p) => p.cut) || (stage.cells ?? []).some((c) => stage.kind === 'sign' && c.sign);
function empty(stage) {
  stage.found?.pop(); // the last group of like terms
  stage.done?.pop(); // the last arrow
  if (stage.spots) stage.spots = {};
  if (stage.vals) stage.vals = {};
  for (const p of stage.pairs ?? []) p.cut = false;
  if (stage.kind === 'sign') for (const c of stage.cells) c.sign = '';
  if (stage.log?.length) {
    stage.cells.forEach((c, i) => Object.assign(c, stage.log[0][i]));
    stage.log = [];
  }
}

/** The common denominator that keeps the numbers smallest. */
export const lcdOf = (terms) => terms.reduce((m, t) => lcm(m, t.v.q), 1);
export { pairSpots, groupSpots, size };
