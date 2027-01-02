// The in-between work of a step, the same lines v4 Equation Steps writes. The student taps what a line is about, and
// types what it makes: tap what is distributed, tap like terms, split 30/6 into 5 · 6 over 6 and cross out the 6s.
// No DOM here, so the tests can run it in Node. view.js draws it.
//
// A build is { stages, at }: stages are done in order, and `at` is the one being worked on. A stage has a kind:
//   'one'     a minus in front of parentheses: the 1 that isn't written, −(x − 3) = −1(x − 3)
//   'share'   distributing: the number outside and each term it multiplies, tapped to draw the circle and arrows
//   'like'    combining: which terms are like terms, tapped a group at a time
//   'spread'  multiplying or dividing both sides: a box in front of every term, or under it
//   'cut'     what cancels: crossed out, one on the top with one on the bottom, or two opposites
import { add, factorOf, isOne, isZero, lcm, makeTerm, neg, overTerm, rat, readings, sameTerm, sideText, term, termText } from '../../js/lib/terms.js';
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
const shareStage = (line) => ({ kind: 'share', groups: SIDES.flatMap((s) => line[s].flatMap((t, i) => (t.k === 'g' ? [{ s, i, n: t.items.length }] : []))), done: [] });

/** Like terms to put together: { s, k, idx } for each kind of term that a side has more than one of, in order. */
export function likeGroups(line) {
  return SIDES.flatMap((s) => {
    const kinds = [...new Set(line[s].filter((t) => t.k !== 'g' && !isZero(t)).map((t) => t.k))];
    return kinds.map((k) => ({ s, k, idx: line[s].flatMap((t, i) => (t.k === k && !isZero(t) ? [i] : [])) }))
      .filter((g) => g.idx.length > 1);
  });
}

/**
 * What there is to add up once something is added to or subtracted from both sides, \u221214 \u2212 2 and 2 \u2212 2: each term with
 * what was put under it, as { id, s, terms, given }. It is worked out in the margin (margin.js). given: the
 * student has shown already that a term and its opposite make 0.
 */
export function scratchWork(line) {
  if (!isSum(line.op.move) || line.issue?.stage === 'place') return [];
  return SIDES.flatMap((s) => resultCells(line, s).filter((c) => c.ask).flatMap(({ id, i }) => {
    const t = columns(line[s], line.literal)[i];
    const by = line.op.cells[s].find((c) => c.i === i)?.t;
    return t && !isZero(t) ? [{ id, s, terms: [t, by], given: Boolean(line.zero) && isZero(t.k === by.k ? makeTerm(t.k, add(t.v, by.v)) : t) }] : [];
  }));
}
/** What needs no work: a 0 that was shown already, and an amount with nothing above it, written on the end of the next line: { id: text }. */
export function carriedOver(line) {
  const work = scratchWork(line);
  if (!work.length) return {};
  return Object.fromEntries(SIDES.flatMap((s) => resultCells(line, s)).filter((c) => c.ask && c.term && !work.some((q) => q.id === c.id && !q.given)).map((c) => [c.id, termText(c.term)]));
}

// One term over or times what both sides are divided or multiplied by, as numbers that can cancel. tops and
// bottoms are lists of { n, to }, where `to` is what is left of a number once it is crossed out.
function divideCell(s, i, t, by) {
  const { front, rest } = splitTerm(t);
  const cell = { id: s + i, s, i, rest };
  const flipped = flipCell(s + i, s, t, by);
  if (flipped) return flipped;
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
  if (gcd(top, bottom) === 1) return null;
  return {
    ...cell, front, by,
    splits: true, tops: [{ n: top }], bottoms: [{ n: bottom }],
  };
}
// What both sides are multiplied or divided by goes to every term: { id: what to type there }.
const spreadStage = (line, op) => ({ kind: 'spread', vals: {}, wants: Object.fromEntries(SIDES.flatMap((s) => line[s].flatMap((t, i) => (isZero(t) && line[s].length > 1 ? [] : [[s + i, op.cells[s][0].t]])))) });
// Only the number in front of parentheses is worked out: they stay closed.
const inFront = (t, cell) => (cell && t.k === 'g' ? { ...cell, rest: ONE } : cell);
function divideStages(line, op) {
  const cells = SIDES.flatMap((s) => (op.cells[s][0] ? line[s].map((t, i) => (isZero(t) ? null : inFront(t, divideCell(s, i, t, op.cells[s][0].t)))) : [])).filter(Boolean);
  const long = SIDES.some((s) => line[s].length > 1) && SIDES.every((s) => op.cells[s][0]);
  const spread = long ? [spreadStage(line, op)] : [];
  return [...spread, ...cutStage(cells)];
}

// by \u00b7 front: `of` says which of the two each number belongs to, also once it is split.
const timesCell = (id, s, by, front, rest) => ({
  id, s, rest, by, front, times: true, splits: true,
  tops: [{ n: Math.abs(by.v.p), of: 'by' }, { n: Math.abs(front.v.p), of: 't' }], bottoms: [{ n: by.v.q, of: 'by' }, { n: front.v.q, of: 't' }],
});
/** Two terms that are multiplied, with the numbers to split and to cross out, or null if neither is a fraction. */
export function productCell(id, s, by, t) {
  const { front, rest } = splitTerm(t);
  return by.k !== 'n' || front.k !== 'n' || by.v.d || front.v.d || isZero(front) || (by.v.q === 1 && front.v.q === 1) ? null : timesCell(id, s, by, front, rest);
}
/** 1 over a number: 3/2 for 2/3. */
export const flip = (by) => overTerm(ONE, by);
/** A division with a fraction in it, written as multiplying: 5/6 \u00b7 3/2 for 5/6 \u00f7 2/3. null if there is no fraction. */
export function flipCell(id, s, t, by) {
  const cell = productCell(id, s, splitTerm(t).front, isZero(by) ? by : flip(by));
  return cell && by.k === 'n' && (t.v.q > 1 || by.v.q > 1) ? { ...cell, rest: splitTerm(t).rest, flipped: true } : null;
}
function multiplyStages(line, op) {
  if (SIDES.some((s) => !op.cells[s][0])) return [];
  const cells = [];
  for (const s of SIDES) {
    const by = op.cells[s][0].t;
    line[s].forEach((t, i) => {
      if (isZero(t) && line[s].length > 1) return;
      cells.push(inFront(t, productCell(s + i, s, by, t)));
    });
  }
  // With one term on each side, what they are multiplied by goes in front without being shared out.
  return [...(SIDES.some((s) => line[s].length > 1) ? [spreadStage(line, op)] : []), ...cutStage(cells)];
}

// The fractions to cancel in the margin, if there are any.
function cutStage(cells) {
  const list = cells.filter(Boolean);
  return list.some(canCut) ? [{ kind: 'cut', cells: list, log: [] }] : [];
}
/** The in-between work for the move that was just made on a line, or null if there is none. */
export function makeBuild(line) {
  const { op } = line;
  if (line.issue) return null; // found when the work is checked at the end
  let stages = [];
  if (op.move === 'distribute') stages = [...oneStage(line), shareStage(line), ...cutStage(SIDES.flatMap((s) => line[s].flatMap((t, i) => (t.k === 'g' ? t.items.map((_, j) => pairCell(line, `${s}${i}_${j}`)) : []))))];
  else if (op.move === 'combine') {
    const groups = op.groups.map(({ side, idx }) => ({ s: side, idx }));
    stages = [{ kind: 'like', groups, picked: [], found: [] }];
  } else if (isSum(op.move)) {
    const pairs = canceled(line).map(({ side, i }) => ({ a: `${side}${i}t`, b: `${side}${i}u`, s: side, i, cut: false }));
    stages = pairs.length ? [{ kind: 'cut', pairs, cells: [] }] : [];
  } else stages = op.move === '/' ? divideStages(line, op) : multiplyStages(line, op);
  return stages.length ? { stages, at: 0 } : null;
}

// ---- Doing it ----

/** The stage of the in-between work the student is on, or null. */
export function stageOf(w) {
  const b = w.phase === 'result' ? current(w).build : null;
  return b?.stages[b.at] ?? null;
}
/** Whether the answers of a step can be typed, now or once a fraction is worked out. */
export function answering(w) {
  const stage = stageOf(w);
  return w.phase === 'result' && (!stage || (stage.kind === 'cut' && !stage.pairs));
}
/** Goes on to the next stage. */
export function nextStage(w) { current(w).build.at++; }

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
/** Picks a term, or lets go of it. A group is found as soon as all of it is picked. Returns '' or why the term doesn't go with the others. */
export function pick(line, stage, id) {
  const { picked, found, groups } = stage;
  if (picked.includes(id)) { picked.splice(picked.indexOf(id), 1); return ''; }
  const s = id[0];
  const i = Number(id.slice(1));
  const t = line[s][i];
  if (t.k === 'g') return `${termText(t)} still has parentheses, so it can\u2019t be combined yet. Distribute first.`;
  const why = picked.length ? mixed(line, [...picked, id]) : '';
  if (why) return why;
  const n = groups.findIndex((g) => g.s === s && g.idx.includes(i));
  if (n < 0) return `Nothing else on the ${s === 'L' ? 'left' : 'right'} side is like ${termText(t)}, so it stays as it is.`;
  picked.push(id);
  if (picked.length < groups[n].idx.length) return '';
  found.push(n);
  stage.picked = [];
  return '';
}
// Why the terms that are picked don't all go together, or ''.
function mixed(line, picked) {
  const at = (q) => line[q[0]][Number(q.slice(1))];
  const first = at(picked[0]);
  const odd = picked.map(at).find((t) => t.k !== first.k);
  if (odd) {
    const [has, not] = letters(odd) ? [odd, first] : [first, odd];
    return `${termText(first)} and ${termText(odd)} are not like terms. ${letters(not) ? 'Their letters don\u2019t match.' : `${termText(has)} has ${/^[aeioux]/i.test(letters(has)) ? 'an' : 'a'} ${letters(has)}, and ${termText(not)} doesn\u2019t.`}`;
  }
  const across = picked.find((q) => q[0] !== picked[0][0]);
  return across ? `${termText(first)} and ${termText(at(across))} are alike, but they are on opposite sides of the equals sign. Only like terms on the same side can be combined.` : '';
}
export const allFound = (stage) => stage.found.length === stage.groups.length;

/** The numbers in a typed product: 5.6, 5*6 and 5 · 6 are all 5 and 6. null if it isn't one. */
export function readProduct(text) {
  const parts = String(text ?? '').replace(/\s/g, '').split(/[.*\u00b7\u00d7x]/i);
  return parts.every((p) => /^\d{1,6}$/.test(p) && Number(p) > 0) ? parts.map(Number) : null;
}
const product = (list) => list.reduce((a, b) => a * b, 1);

/** Checks what was typed in a 'one' or 'spread' stage. Returns { msg: '' } if it is right, or what is wrong and where. */
export function checkTyped(stage, w) {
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
  if (stage.kind === 'spread') {
    const line = current(w);
    const over = line.op.move === '/';
    for (const [id, by] of Object.entries(stage.wants)) {
      const text = String(vals[id] ?? '').trim();
      const what = termText(line[id[0]][Number(id.slice(1))]);
      if (!text) return wrong(id, `${what} has to be ${over ? 'divided' : 'multiplied'} too. Fill in every box.`, true);
      if (!readings(text, w.letters, w.v).some((t) => sameTerm(t, by))) return wrong(id, `You\u2019re ${over ? 'dividing' : 'multiplying'} both sides by ${termText(by)}, so ${what} has to be ${over ? 'divided' : 'multiplied'} by ${termText(by)} too.`);
    }
    return { msg: '' };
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
  remember(stage, a.c);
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
const typedCell = (id, { minus, n, d, letters }) => ({ id, s: id[0], rest: letters ? makeTerm(letters, rat(1)) : ONE, minus, splits: true, tops: [{ n }], bottoms: [{ n: d }] });
/** text is how the fraction was typed. */
export function openTyped(line, id, f, text) { openExtra(line, typedCell(id, f), text); }

// ---- Simplifying an answer in the margin, under where it was typed ----
// Its numbers go with the others there are to split and cross out, so everything can still be typed.

const helpId = (id) => `${id}r`;
/** The fraction under the answer of sheet id, or undefined. */
export const helpOf = (line, id) => line.build?.stages.flatMap((q) => q.cells ?? []).find((c) => c.id === helpId(id));
/** Whether a number in a fraction was split or crossed out. */
export const isWorked = (line, { id }) => Boolean(line.build?.stages.some((q) => q.log?.some((was) => was.id === id)));
export const isCut = (c) => Boolean(c) && c.tops.some((f) => f.to !== undefined);
export function openHelp(line, id, f) {
  const cell = { ...typedCell(helpId(id), f), of: id };
  const had = helpOf(line, id);
  // 30/6x after 30/6 has the same numbers, so the work on them stays.
  if (had) { Object.assign(had, { rest: cell.rest, minus: cell.minus }); return; }
  const b = line.build ??= { stages: [], at: 0 };
  let stage = b.stages.at(-1);
  if (stage?.kind !== 'cut' || stage.pairs || stage.extra) b.stages.push(stage = { kind: 'cut', added: true, cells: [], log: [] });
  stage.cells.push(cell);
  b.at = b.stages.indexOf(stage);
}
export function closeHelp(line, id) {
  const b = line.build;
  const at = b?.stages.findIndex((q) => q.cells?.some((c) => c.id === helpId(id))) ?? -1;
  if (at < 0) return;
  const stage = b.stages[at];
  const keep = stage.log.map((was) => was.id !== helpId(id));
  stage.cells = stage.cells.filter((c) => c.id !== helpId(id));
  stage.log = stage.log.filter((_, i) => keep[i]);
  stage.when = stage.when?.filter((_, i) => keep[i]);
  if (stage.added && !stage.cells.length) {
    b.stages.splice(at, 1);
    if (b.at > at) b.at--;
  } else if (b.at === at && allCut(stage)) b.at++;
}
// The number outside times a term inside, when either is a fraction, or null.
function pairCell(line, id) {
  const [, s, i, j] = /^([LR])(\d+)_(\d+)$/.exec(id) ?? [];
  const g = s && line.op.move === 'distribute' ? line[s][i] : null;
  if (!g || g.k !== 'g') return null;
  return productCell(id, s, factorOf(g), g.items[j]);
}
/** Whether what is left can be typed while there are fractions to split: always, except in the middle of a split. */
export const canType = (stage) => Boolean(stage) && stage.kind === 'cut' && !stage.pairs?.length && !stage.extra && !stage.splitting;
/** What still cancels in a stage: { a, b }, two numbers something goes into, or null. */
export function stillCancels(stage) {
  for (const c of stage.cells) for (const a of c.tops) for (const b of c.bottoms) if (cutOf(a, b) > 1) return { a: leftOf(a), b: leftOf(b) };
  return null;
}

// ---- Splitting a number into numbers that multiply ----

// One fraction changes at a time, so only that one is kept.
const remember = (stage, { id, tops, bottoms }) => stage.log.push(structuredClone({ id, tops, bottoms }));
function recall(stage) {
  const { id, ...was } = stage.log.pop();
  Object.assign(stage.cells.find((c) => c.id === id), was);
}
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
/**
 * Whether the number typed in box k of a split is finished, so the student doesn't have to press anything: 'next' when it is
 * and there is more to fill in, 'done' when they all multiply to n, or ''. 1 isn't finished while 12 could be on its way.
 */
export function splitStep(stage, k) {
  const { n } = stage.splitting;
  const { numbers, made, off, gap, open } = splitSoFar(stage);
  const text = String(stage.vals[`f${k}`] ?? '').trim();
  if (off || !/^[1-9]\d*$/.test(text) || text === '1') return '';
  const room = (n / made) * Number(text); // what this box could go up to
  for (let d = Number(text) + 1; d <= room; d++) if (room % d === 0 && d !== n && String(d).startsWith(text)) return '';
  if (made === n) return numbers.filter((q) => q > 1).length > 1 ? 'done' : '';
  return gap === k + 1 && gap < open ? 'next' : '';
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
  const { c, top, f } = numberAt(stage, id);
  remember(stage, c);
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
    recall(stage);
    return true;
  }
  // Everything was crossed out: only the last one comes back.
  if (!stage && last?.log?.length) {
    b.at = b.stages.length - 1;
    recall(last);
    return true;
  }
  if (stage && started(stage)) {
    empty(stage);
    return true;
  }
  if (b.at === 0) return false;
  b.at--;
  empty(b.stages[b.at]);
  return true;
}
const started = (stage) => Object.values(stage.vals ?? {}).some(Boolean)
  || (stage.pairs ?? []).some((p) => p.cut);
function empty(stage) {
  stage.found?.pop(); // the last group of like terms
  stage.done?.pop(); // the last arrow
  if (stage.vals) stage.vals = {};
  for (const p of stage.pairs ?? []) p.cut = false;
  while (stage.log?.length) recall(stage);
}

/** The common denominator that keeps the numbers smallest. */
export const lcdOf = (terms) => terms.reduce((m, t) => lcm(m, t.v.q), 1);
export { size };
