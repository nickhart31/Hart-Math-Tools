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
import { allCut, allPlaced, checkTyped, crossOut, likeGroups, makeBuild, nextStage, place, size, stageOf, takeBack, unbuild } from './build.js';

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
  write: 'Write the number as a product, so something cancels.',
  cut: 'Cross out what cancels: tap one, then its match.',
};
const LEFT = {
  distribute: 'What does each pair make?', combine: 'What does each group make?',
  '+': 'Work down each column. What is left?', '-': 'Work down each column. What is left?',
};
/** What to do now, in the in-between work or after it. */
function prompt(w) {
  const stage = stageOf(w);
  tell(w, stage ? PROMPTS[stage.kind] : LEFT[current(w).op.move] ?? 'What is left?');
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
/** The signs to choose from, with what each is called. */
export const signsOf = (w) => (isSum(w.move) ? [['+', 'Add', '+'], ['-', 'Subtract', MINUS]] : [['*', 'Multiply by', '\u00d7'], ['/', 'Divide by', '\u00f7']]);

/** Picks a move for the current line. */
export function startMove(w, move) {
  delete current(w).build;
  delete current(w).one;
  w.slip = w.warned = false;
  w.unsigned = move.length === 2;
  chooseMove(w, w.unsigned ? move[0] : move);
  w.hidden = null;
  if (w.tone === 'err') return;
  if (move === '*/') {
    // −x = 5: the student writes in the 1 first, and then has something to divide by.
    const line = current(w);
    const s = SIDES.find((q) => line[q].length === 1 && line[q][0].k === w.v && line[q][0].v.p === -1 && line[q][0].v.q === 1);
    if (s) w.hidden = `${s}0`;
  }
  if (w.unsigned) askPlace(w);
  if (move === 'combine') {
    w.picked = likeGroups(current(w)).flatMap(({ s, idx }) => idx.map((i) => s + i));
    submit(w);
  }
  if (w.phase === 'result') startBuild(w);
}

/** Chooses the sign of what is under both sides. */
export function chooseSign(w, sign) {
  if (w.phase !== 'place') return;
  Object.assign(w, { move: sign, unsigned: false, warned: false });
  askPlace(w);
}
const typedIn = (w, s) => Object.entries(w.vals).find(([id, v]) => id[0] === s && !id.includes(':') && String(v).trim())?.[1];
function askPlace(w) {
  const [l, r] = SIDES.map((s) => typedIn(w, s));
  const amount = l ?? r;
  if (w.hidden) tell(w, `What number is hiding in front of ${w.v}?`);
  else if (!amount) tell(w, isSum(w.move) ? 'Which term should become 0? Drag it down under itself.' : `What is next to ${w.v}? Drag that number down.`);
  else if (w.unsigned) tell(w, isSum(w.move) ? `Do you want to add ${amount} or subtract it?` : `Do you want to multiply by ${amount} or divide by it?`);
  else if (l && r) tell(w, 'Both sides have it. Press Next.');
  else tell(w, `Now do the same thing to the ${l ? 'right' : 'left'} side.`);
}

/**
 * What a term has that can be brought down: { id: term }. To add or subtract it is the size of the term,
 * since the sign is chosen after. To multiply or divide it is a number next to the variable, with its sign,
 * and the bottom of any fraction (L0d).
 */
export function amounts(w, s, i) {
  const t = columns(current(w)[s], w.literal)[i];
  if (!t || t.k === 'g' || isZero(t) || w.hidden) return {};
  if (isSum(w.move)) return { [s + i]: size(t) };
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
  const { msg, ids = [], slip = false } = checkTyped(stage);
  w.slip = slip;
  w.bad = ids.map((id) => `b:${id}`);
  if (msg) return tell(w, msg, 'err');
  nextStage(w);
  return prompt(w);
}

// Adding 24 to +24 keeps the sides equal, but doesn't make 0, and multiplying 6x by 6 doesn't leave 1x. The
// student hears why once, and can still do it.
function missed(w) {
  const line = current(w);
  const { op } = line;
  if (isSum(op.move)) {
    if (canceled(line).length) return '';
    const flip = SIDES.flatMap((s) => op.cells[s].map(({ i, t }) => ({ at: columns(line[s], line.literal)[i], t })))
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
  if (w.phase === 'place' && w.unsigned) {
    w.slip = true;
    tell(w, Object.values(w.vals).some((v) => String(v).trim()) ? `Choose ${isSum(w.move) ? 'add or subtract' : 'multiply or divide'} first.` : `Drag a ${isSum(w.move) ? 'term down under itself' : 'number down'} first.`, 'err');
    return false;
  }
  const before = w.lines.length;
  const line = current(w);
  const { phase } = w;
  submit(w);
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
export const canRetype = (w) => w.phase === 'result' && Boolean(current(w).vals?.place || current(w).build?.at || Object.keys(stageOf(w)?.spots ?? {}).length);

// Back to what was typed under both sides.
function retype(w) {
  const line = current(w);
  Object.assign(w, { move: line.op.move, vals: { ...line.vals.place }, bad: [], phase: 'place', tone: '' });
  w.msg = 'Change what you put there, then go on.';
  for (const key of ['op', 'vals', 'issue', 'build']) delete line[key];
}

/** Goes back: one piece or part of the in-between work, to under both sides, to the moves, or to before the last step. */
export function stepBack(w) {
  w.slip = false;
  if (w.phase === 'result' && unbuild(w)) { Object.assign(w, { vals: {}, bad: [] }); prompt(w); return; }
  if (w.phase === 'result' && current(w).vals?.place) { retype(w); return; }
  undo(w);
  delete current(w).build;
  delete current(w).one;
}

/** Goes back to the step marked wrong. */
export function fixStep(w) {
  fix(w);
  Object.assign(w, { unsigned: false, hidden: null });
  if (w.phase !== 'result') delete current(w).build;
}

export { review, setMode };

/** How the finished steps went: { steps, first, hints }. first: how many were right the first time. */
export function tally(w) {
  const done = w.lines.filter((q) => q.op);
  return { steps: done.length, first: done.filter((q) => !q.tries && !q.hinted).length, hints: done.filter((q) => q.hinted).length };
}
