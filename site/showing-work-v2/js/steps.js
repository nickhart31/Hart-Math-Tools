// What v2 adds to the rules of Showing Work (../../showing-work/js/work.js, shared with the first
// version). No DOM here, so the tests can run it in Node.
//
// Between a move and what is left, the student builds the lines v4 Equation Steps writes there (build.js).
// Adding and subtracting are one move here, and so are multiplying and dividing: the student brings the
// amount down first, then picks which.
//
// Once a line is right, a 0 that is left in it is dropped, as on the v4 board: x + 0 = 5 is written, then
// x = 5. The line keeps what was written in `full`.
import { MINUS, hasLetter, isOne, isZero, overTerm, termText, timesTerm, topAndBottom } from '../../js/lib/terms.js';
import { SIDES, chooseMove, columns, current, fix, review, setMode, submit, undo } from '../../showing-work/js/work.js';
import { canceled } from './cancels.js';
import { chosen, filled, kindsOn, sumBoxes, sumsSoFar } from './sums.js';
import {
  allCut, allPlaced, anyMatch, checkTyped, crossOut, finishSplit, likeGroups, makeBuild, matches, nextStage, numberAt, place, size, stageOf, splitSoFar, startSplit, takeBack, unbuild,
} from './build.js';

/** A side without the zeros added to it. A side that is only 0 stays 0. */
export function live(terms) {
  const kept = terms.filter((t) => !isZero(t));
  return kept.length ? kept : terms.slice(0, 1);
}

function dropZeros(line) {
  if (!SIDES.some((s) => live(line[s]).length < line[s].length)) return;
  line.full = { L: line.L, R: line.R };
  for (const s of SIDES) line[s] = live(line[s]);
}

const tell = (w, msg, tone = '') => { w.msg = msg; w.tone = tone; };

const PROMPTS = {
  one: 'What number is hiding in front of the parentheses?',
  pairs: 'Drag the number outside and one term inside into each pair, signs and all.',
  groups: 'Drag the like terms together, each with its sign.',
  spread: 'Drag what you\u2019re multiplying by in front of every term.',
  common: 'Write the fractions with the same bottom number.',
  sign: 'Is the answer positive or negative? Tap the \u00b1.',
  cut: 'Cross out what cancels: tap one, then its match.',
};
const LEFT = {
  distribute: 'What does each pair make?', combine: 'What does each group make?',
  '+': 'Work down each column. What is left?', '-': 'Work down each column. What is left?',
};
// Dividing starts with plain numbers, and the student decides how far to break each one down.
function askCut(stage) {
  if (stage.splitting) {
    const { n } = stage.splitting;
    const { numbers, made, off } = splitSoFar(stage);
    if (off || made === 1 || (made === n && numbers.length < 2)) return `What numbers multiply to make ${n}?`;
    return made === n ? `${numbers.join(' \u00b7 ')} makes ${n}.` : `${numbers.join(' \u00b7 ')} times what makes ${n}?`;
  }
  if (!stage.cells.some((c) => c.splits)) return PROMPTS.cut;
  const open = stage.cells.some((c) => c.splits && c.tops.length + c.bottoms.length < 3);
  if (anyMatch(stage)) return open ? 'Cross out numbers that match, or tap a number to split it.' : 'Something matches. Tap it on the top, then on the bottom, to cross it out.';
  return stage.log.length ? 'Nothing matches yet. Tap a number to split it.' : 'Tap a number to split it into numbers that multiply.';
}
/** What to do now, in the in-between work or after it. */
function prompt(w) {
  const stage = stageOf(w);
  tell(w, stage?.kind === 'cut' && !stage.pairs ? askCut(stage) : stage ? PROMPTS[stage.kind] : LEFT[current(w).op.move] ?? 'What is left?');
}
function startBuild(w) {
  const line = current(w);
  const build = makeBuild(line);
  if (build) line.build = build;
  prompt(w);
}

function tidy(w, move) {
  const line = current(w);
  // The variable's term first, as v4 writes a line of combined terms. The line keeps the order it was typed in.
  if (move === 'combine') {
    line.raw = { L: line.L, R: line.R };
    const x = (t) => t.k !== 'g' && hasLetter(t.k, w.v);
    for (const s of SIDES) line[s] = [...line[s].filter(x), ...line[s].filter((t) => !x(t))];
  }
  dropZeros(line);
}

/** The moves of this version. The last two start with bringing something down; which sign comes after. */
export const MOVES = [
  { id: 'distribute', label: 'Distribute', badge: '( )' },
  { id: 'combine', label: 'Combine like terms', badge: '\u2261' },
  { id: '+-', label: 'Add or subtract', badge: '\u00b1' },
  { id: '*/', label: 'Multiply or divide', badge: '\u00d7\u00f7' },
];
export const isSum = (m) => m === '+' || m === '-';
/** What there is to add or subtract, as buttons: { id, label, badge }. */
export const whatsOf = (w) => {
  const kinds = kindsOn(w);
  return [{ id: 'n', label: 'A constant', badge: '5' }, { id: 'x', label: 'A variable term', badge: w.v }, { id: 'both', label: 'Both', badge: `${w.v} 5` }]
    .filter((q) => (q.id === 'both' ? kinds.length > 1 : kinds.includes(q.id)));
};
/** The signs to choose from for what was brought down, as buttons: { kind, id, label, badge, on }. */
export function signsOf(w) {
  if (w.phase !== 'place' || w.hidden) return [];
  if (isSum(w.move)) {
    return sumsSoFar(w).flatMap(({ kind, amount, sign }) => [['+', 'Add', '+'], ['-', 'Subtract', MINUS]]
      .map(([id, label, badge]) => ({ kind, id, badge, label: `${label} ${amount}`, on: sign === id })));
  }
  const amount = typedIn(w, 'L') ?? typedIn(w, 'R');
  return amount ? [['*', 'Multiply by', '\u00d7'], ['/', 'Divide by', '\u00f7']].map(([id, label, badge]) => ({ kind: '', id, badge, label: `${label} ${amount}`, on: !w.unsigned && w.move === id })) : [];
}
/** Whether something was brought down and still needs its sign. */
export const needsSign = (w) => w.phase === 'place' && !w.hidden && (isSum(w.move) ? sumsSoFar(w).some((q) => !q.sign) : w.unsigned);

/** Picks a move for the current line. */
export function startMove(w, move) {
  delete current(w).build;
  delete current(w).one;
  w.slip = w.warned = false;
  w.unsigned = move.length === 2;
  chooseMove(w, w.unsigned ? move[0] : move);
  Object.assign(w, { hidden: null, what: '', signs: {} });
  if (w.tone === 'err') return;
  if (move === '*/') {
    // −x = 5: the student writes in the 1 first, and then has something to divide by.
    const line = current(w);
    const s = SIDES.find((q) => line[q].length === 1 && line[q][0].k === w.v && line[q][0].v.p === -1 && line[q][0].v.q === 1);
    if (s) w.hidden = `${s}0`;
  }
  if (w.unsigned && isSum(w.move)) {
    w.unsigned = false; // each amount has a sign of its own
    const kinds = kindsOn(w);
    if (kinds.length === 1) [w.what] = kinds;
  }
  if (w.phase === 'place') askPlace(w);
  if (move === 'combine') {
    w.picked = likeGroups(current(w)).flatMap(({ s, idx }) => idx.map((i) => s + i));
    submit(w);
  }
  if (w.phase === 'result') startBuild(w);
}

/** Chooses what to add or subtract: a constant ('n'), a term with the variable ('x') or 'both'. */
export function chooseWhat(w, what) {
  if (w.phase !== 'place' || !isSum(w.move)) return;
  Object.assign(w, { what, vals: {}, bad: [], signs: {}, warned: false });
  askPlace(w);
}
/** Chooses the sign of what is under both sides. kind: which amount it is for, when adding or subtracting. */
export function chooseSign(w, sign, kind) {
  if (w.phase !== 'place') return;
  if (isSum(w.move)) w.signs[kind] = sign; else Object.assign(w, { move: sign, unsigned: false });
  Object.assign(w, { warned: false, bad: [] });
  askPlace(w);
}
const typedIn = (w, s) => Object.entries(w.vals).find(([id, v]) => id[0] === s && !id.includes(':') && String(v).trim())?.[1];
/** Says what to do next, after something under the sides changed. */
export function askPlace(w) {
  if (isSum(w.move)) { askSum(w); return; }
  const [l, r] = SIDES.map((s) => typedIn(w, s));
  const amount = l ?? r;
  if (w.hidden) tell(w, `What number is hiding in front of ${w.v}?`);
  else if (!amount) tell(w, `What is next to ${w.v}? Drag that number down.`);
  else if (w.unsigned) tell(w, `Do you want to multiply by ${amount} or divide by it?`);
  else if (l && r) tell(w, 'Both sides have it. Press Next.');
  else tell(w, `Now do the same thing to the ${l ? 'right' : 'left'} side.`);
}

const KIND = { n: 'constant', x: 'variable term' };
function askSum(w) {
  if (!w.what) { tell(w, 'What do you want to add or subtract?'); return; }
  const sums = sumsSoFar(w);
  const open = sums.find((q) => !q.sign);
  const half = sums.find((q) => !(q.L && q.R));
  const next = chosen(w).find((kind) => !sums.some((q) => q.kind === kind));
  if (open) tell(w, `Do you want to add ${open.amount} or subtract it?`);
  else if (half) tell(w, `Now ${half.sign === '-' ? 'subtract' : 'add'} ${half.amount} on the ${half.L ? 'right' : 'left'} side too.`);
  else if (next) tell(w, `${sums.length ? 'Now, which' : 'Which'} ${w.what === 'both' && !sums.length ? 'term' : KIND[next]} should become 0? Drag it down under itself.`);
  else tell(w, 'Both sides match. Press Next.');
}

/**
 * What a term has that can be brought down: { id: term }. To add or subtract it is the size of the term,
 * since the sign is chosen after. To multiply or divide it is a number next to the variable, with its sign,
 * and the bottom of any fraction (L0d).
 */
export function amounts(w, s, i) {
  const t = columns(current(w)[s], w.literal)[i];
  if (!t || t.k === 'g' || isZero(t) || w.hidden) return {};
  if (isSum(w.move)) return chosen(w).includes(hasLetter(t.k, w.v) ? 'x' : 'n') ? { [s + i]: size(t) } : {};
  const out = {};
  const [top, bottom] = topAndBottom(t);
  if (top.k.includes(w.v)) {
    const front = { v: top.v, k: top.k.replace(w.v, '') || 'n' };
    if (!isOne(front)) out[s + i] = front;
  }
  if (!isOne(bottom)) out[`${s + i}d`] = bottom;
  return out;
}
const amountOf = (w, id) => amounts(w, id[0], Number(id.slice(1).replace('d', '')))[id];

/**
 * Puts a dragged piece in a spot, or crosses out two that cancel. Returns '' if that worked, or why it
 * didn't, for Delta to say while the piece goes back.
 */
export function drop(w, token, spot) {
  w.slip = false;
  if (w.phase === 'place') {
    const t = amountOf(w, token);
    if (!t) return 'That doesn\u2019t go there.';
    if (isSum(w.move)) {
      const at = columns(current(w)[spot[0]], w.literal)[Number(spot.slice(1))];
      const like = current(w)[spot[0]].some((q) => q.k === t.k && !isZero(q));
      if (at && !isZero(at) && at.k !== t.k) return `${termText(t)} and ${termText(at)} are not like terms. ${like ? `Put ${termText(t)} under its like term.` : 'Use the empty box on that side.'}`;
      if ((!at || isZero(at)) && like) return `That side has a like term. Put ${termText(t)} under it.`;
    }
    delete w.vals[spot]; // so Undo takes back the last one put down
    w.vals[spot] = termText(t);
    w.bad = [];
    askPlace(w);
    return '';
  }
  const stage = stageOf(w);
  if (!stage) return 'That doesn\u2019t go there.';
  const why = stage.kind === 'cut' ? crossOut(stage, token, spot) : place(stage, spot, token);
  if (!why && (stage.kind === 'cut' ? allCut(stage) : allPlaced(stage))) nextStage(w);
  if (!why) prompt(w);
  return why;
}
/** Whether tapping a number splits it. One that matches is picked up to cross out, and can be split from there. */
export function tapSplits(w, id) {
  const at = numberAt(stageOf(w), id);
  return Boolean(at && at.c.splits && !at.f.label && at.f.to === undefined && !matches(at.c, at.f));
}
/** Whether a number that was picked up could be split instead: the number, or 0. */
export function couldSplit(w, id) {
  const { f } = numberAt(stageOf(w), id) ?? {};
  return f && !f.label && f.to === undefined && f.n > 3 ? f.n : 0;
}
/** Opens the boxes to split a number. Returns '' or why not. */
export function split(w, id) {
  const why = startSplit(stageOf(w), id);
  if (!why) { w.bad = []; prompt(w); }
  return why;
}
/** Asks for what is still missing from a split, as it is typed. */
export function askSplit(w) { prompt(w); }

/** Takes a piece out of a spot. */
export function takeOut(w, spot) {
  const stage = stageOf(w);
  if (stage?.spots) takeBack(stage, spot);
}

const NOT_YET = { pairs: 'Fill in every spot first.', groups: 'Fill in every spot first.', spread: 'Fill in every spot first.', cut: 'Something still cancels. Tap a number on the top, then its match on the bottom.' };
// Checks the in-between work.
function submitStage(w, stage) {
  if (!stage.vals) {
    w.slip = true;
    return tell(w, stage.pairs?.length ? 'A pair still cancels. Tap one, then the one above or below it.' : NOT_YET[stage.kind], 'err');
  }
  const { splitting } = stage;
  const { msg, ids = [], slip = false } = splitting ? finishSplit(stage) : checkTyped(stage);
  w.slip = slip;
  w.bad = ids.map((id) => `b:${id}`);
  if (msg) return tell(w, msg, 'err');
  if (!splitting) nextStage(w);
  return prompt(w);
}

// Adding 24 to +24 keeps the sides equal, but doesn't make 0, and multiplying 6x by 6 doesn't leave 1x. The
// student hears why once, and can still do it.
function missed(w) {
  const line = current(w);
  const { op } = line;
  if (isSum(op.move)) {
    // With both kinds at once, each one has to make a 0.
    const cells = SIDES.flatMap((s) => op.cells[s].map(({ i, t }) => ({ at: columns(line[s], line.literal)[i], t, kind: hasLetter(t.k, w.v) })));
    const zeros = canceled(line).map(({ side, i }) => hasLetter(line[side][i].k, w.v));
    const left = cells.filter((c) => !zeros.includes(c.kind));
    if (!left.length) return '';
    const flip = left
      .find(({ at, t }) => at?.k === t.k && at.v.p * t.v.q === t.v.p * at.v.q);
    return flip ? `${termText(flip.at)} ${termText(flip.t, false)} doesn\u2019t make 0, so that term wouldn\u2019t go away. Which sign would make 0?`
      : 'No pair makes 0, so no term would go away.';
  }
  const all = SIDES.flatMap((s) => line[s].map((t) => ({ t, by: op.cells[s][0].t }))).filter(({ t }) => t.k !== 'g');
  const groups = SIDES.flatMap((s) => line[s].filter((t) => t.k === 'g').map((t) => ({ t: { k: t.m ?? 'n', v: t.v }, by: op.cells[s][0].t })));
  const x = all.find(({ t }) => t.k.split('/')[0].includes(w.v));
  if (op.move === '*') {
    const fewer = ({ t, by }) => { const [a, b] = [t, timesTerm(t, by)].map((q) => topAndBottom(q)[1]); return termText(a) !== termText(b); };
    if ([...all, ...groups].some(fewer) || !x || !isOne(topAndBottom(x.t)[1])) return '';
  } else if (!x || groups.length || isOne({ ...overTerm(x.t, x.by), k: overTerm(x.t, x.by).k === w.v ? 'n' : 'no' }) || all.some(({ t, by }) => t !== x.t && t.k.includes(w.v) && overTerm(t, by).k === w.v && isOne({ k: 'n', v: overTerm(t, by).v }))) return '';
  const after = { ...(op.move === '*' ? timesTerm : overTerm)(x.t, x.by) };
  return `${termText(x.t)} ${op.move === '*' ? 'times' : 'divided by'} ${termText(x.by)} is ${termText(after)}, so ${w.v} wouldn\u2019t be left with a 1 in front. What would undo what is next to ${w.v}?`;
}
function warn(w) {
  if (w.warned || w.mode !== 'step') return false;
  const why = missed(w);
  if (!why) return false;
  retype(w);
  Object.assign(w, { warned: true, slip: true });
  tell(w, `The sides would still be equal, but ${why.replace(/^No/, 'no')} Change it, or press Next to keep it.`, 'err');
  return true;
}

// Writes the signs into what is under both sides, the way the rules read them: one sign for all of it, or
// + with a minus on the amounts that are subtracted.
function signVals(w) {
  const used = sumsSoFar(w).map((q) => q.sign);
  w.move = used.every((q) => q === '-') ? '-' : '+';
  if (new Set(used).size < 2) return;
  for (const s of SIDES) {
    for (const { id, kind } of sumBoxes(w, s)) if (filled(w, id) && w.signs[kind] === '-') w.vals[id] = `-${String(w.vals[id]).trim().replace(/^[-\u2212]/, '')}`;
  }
}

/** Checks what is being worked on. Returns whether a step was finished. */
export function submitStep(w) {
  w.slip = false;
  const stage = stageOf(w);
  if (stage) { submitStage(w, stage); return false; }
  if (w.phase === 'place' && w.hidden) {
    const text = String(w.vals[`h:${w.hidden}`] ?? '').trim().replace(/\u2212/g, '-');
    w.slip = !text;
    w.bad = [`h:${w.hidden}`];
    if (text !== '1' && text !== '-1') { tell(w, text ? `Nothing is written there, but something is still multiplying ${w.v}. What number times ${w.v} is still ${w.v}?` : 'Fill in every box.', 'err'); return false; }
    current(w).one = w.hidden; // written as −1x from here on
    Object.assign(w, { hidden: null, bad: [], vals: {} });
    askPlace(w);
    return false;
  }
  const sum = w.phase === 'place' && isSum(w.move);
  if (w.phase === 'place' && (w.unsigned || needsSign(w) || (sum && !sumsSoFar(w).length))) {
    w.slip = true;
    tell(w, signsOf(w).length ? `Choose ${sum ? 'add or subtract' : 'multiply or divide'} first.` : `${sum && !w.what ? 'Choose what to add or subtract' : `Drag a ${sum ? 'term down under itself' : 'number down'}`} first.`, 'err');
    return false;
  }
  const before = w.lines.length;
  const line = current(w);
  const { phase } = w;
  const typed = { ...w.vals };
  if (sum) signVals(w);
  submit(w);
  if (sum) {
    if (w.phase === 'place') w.vals = typed;
    else Object.assign(line, { vals: { ...line.vals, place: typed }, sums: { what: w.what, signs: { ...w.signs } } });
  }
  if (w.tone === 'err') { w.slip = /^(Type what you want|Fill in every box|I can\u2019t read|Click at least)/.test(w.msg); return false; }
  if (phase !== 'result' && w.phase === 'result') {
    if (current(w).op.cells && warn(w)) return false;
    startBuild(w);
  }
  if (w.lines.length === before) return false;
  if (w.phase === 'pick') tidy(w, line.op.move);
  return true;
}

/** Whether going back takes back part of a step, not all of it. */
export const canRetype = (w) => (w.phase === 'place' && Boolean(lastPut(w) || (w.what && kindsOn(w).length > 1)))
  || (w.phase === 'result' && Boolean(current(w).vals?.place || current(w).build?.at || stageOf(w)?.log?.length || stageOf(w)?.splitting || Object.keys(stageOf(w)?.spots ?? {}).length));
const lastPut = (w) => Object.keys(w.vals).filter((id) => !id.includes(':') && filled(w, id)).at(-1);

// Back to what was typed under both sides.
function retype(w) {
  const line = current(w);
  Object.assign(w, { move: line.op.move, vals: { ...line.vals.place }, bad: [], phase: 'place', tone: '', unsigned: false, ...structuredClone(line.sums) });
  w.msg = 'Change what you put there, then go on.';
  for (const key of ['op', 'vals', 'issue', 'build', 'sums']) delete line[key];
}

/** Goes back: one piece or part of the in-between work, to under both sides, to the moves, or to before the last step. */
export function stepBack(w) {
  w.slip = false;
  if (w.phase === 'result' && unbuild(w)) { Object.assign(w, { vals: {}, bad: [] }); prompt(w); return; }
  if (w.phase === 'result' && current(w).vals?.place) { retype(w); return; }
  if (w.phase === 'place' && canRetype(w)) {
    const last = lastPut(w);
    if (!last) { chooseWhat(w, ''); return; }
    delete w.vals[last];
    Object.assign(w, { bad: [], warned: false });
    // The sign goes with the last of its amount.
    if (isSum(w.move)) { for (const kind of ['n', 'x']) if (!sumsSoFar(w).some((q) => q.kind === kind)) delete w.signs[kind]; } else if (!lastPut(w)) w.unsigned = true;
    askPlace(w);
    return;
  }
  undo(w);
  delete current(w).build;
  delete current(w).sums;
  delete current(w).one;
}

/** Goes back to the step marked wrong. */
export function fixStep(w) {
  fix(w);
  const line = current(w);
  Object.assign(w, { unsigned: false, hidden: null, ...structuredClone(line.sums) });
  if (w.phase !== 'result') { delete line.build; delete line.sums; }
}

export { review, setMode };

/** How the finished steps went: { steps, first, hints }. first: how many were right the first time. */
export function tally(w) {
  const done = w.lines.filter((q) => q.op);
  return { steps: done.length, first: done.filter((q) => !q.tries && !q.hinted).length, hints: done.filter((q) => q.hinted).length };
}
