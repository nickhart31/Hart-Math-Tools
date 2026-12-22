// Showing Work: the student's own work on an equation, one step at a time. No DOM here, so the
// tests can run it in Node. view.js turns this into lines for the board.
//
// Terms are described in ../../js/lib/terms.js.
// A line is { L, R, note }, plus once a move is made on it: op, vals (what was typed) and, when
// checking waits until the end, issue (the first thing wrong with it).
//
// Boxes are named by side and column: L0, R1, or L0_1 for the second product of a distribution.

import {
  MINUS, rat, add, neg, same, makeTerm, term, isZero, isOne, sameTerm, timesTerm, overTerm, factorOf, withFactor, hasLetter,
  termText, sideText, collect, expand, lettersIn, overOne, clean, readings,
} from '../../js/lib/terms.js';
import { VERDICTS } from '../../equation-steps/js/equations.js';

const ZERO = rat(0);
export const lineText = (line) => `${sideText(line.L)} = ${sideText(line.R)}`;

// ---- Moves ----

export const MOVES = [
  { id: 'distribute', label: 'Distribute' },
  { id: 'combine', label: 'Combine like terms' },
  { id: '+', label: '+ Add to both sides' },
  { id: '-', label: `${MINUS} Subtract from both sides` },
  { id: '*', label: '\u00d7 Multiply both sides' },
  { id: '/', label: '\u00f7 Divide both sides' },
];
export const SIDES = ['L', 'R'];
const sideName = (s) => (s === 'L' ? 'left' : 'right');
const isSum = (m) => m === '+' || m === '-';

/**
 * The columns of a side: its terms, then an empty one (null) when it has no x term or no number.
 * In a literal equation there is always room for another kind of term.
 */
export function columns(terms, literal = false) {
  const missing = literal || !terms.some((t) => t.k !== 'n' && t.k !== 'g') || !terms.some((t) => t.k === 'n');
  return missing && !terms.some(isZero) ? [...terms, null] : terms;
}
const hasLike = (terms, k) => terms.some((t) => t.k === k && !isZero(t));

// What to call terms like this one: "the x term", or "the number".
const nameOf = (t) => (t.k === 'n' ? 'the number' : `the ${termText({ k: t.k, v: rat(1) })} term`);

/** Starts work on an equation. mode is 'step' (check each step) or 'end' (check when asked). */
export function newWork(eq, mode = 'step') {
  const letters = [...new Set([...lettersIn(eq.left), ...lettersIn(eq.right)])];
  return {
    mode,
    letters,
    v: eq.solveFor ?? 'x',
    literal: letters.length > 1,
    lines: [{ L: eq.left, R: eq.right, note: '', literal: letters.length > 1 }],
    phase: 'pick', // pick, combine, place, result, review or solved
    move: null, vals: {}, bad: [], picked: [], marked: -1,
    msg: 'What would you do first?', tone: '',
  };
}
export const current = (w) => w.lines[w.lines.length - 1];
const say = (w, msg, tone = '') => { w.msg = msg; w.tone = tone; };
const clear = (w) => { w.vals = {}; w.bad = []; w.picked = []; };

/** Picks a move for the current line. */
export function chooseMove(w, move) {
  if (w.phase !== 'pick') return;
  const line = current(w);
  clear(w);
  delete line.verdict;
  delete line.issue;
  w.move = move;
  if (move === 'distribute') {
    if (!SIDES.some((s) => line[s].some((t) => t.k === 'g'))) return say(w, 'There are no parentheses to multiply out.', 'err');
    line.op = { move };
    w.phase = 'result';
    return say(w, 'Multiply the number outside by each term inside. Watch the signs.');
  }
  if (move === 'combine') {
    if (!SIDES.some((s) => line[s].some((t, i) => t.k !== 'g' && !isZero(t) && line[s].some((q, j) => j > i && q.k === t.k && !isZero(q))))) {
      return say(w, 'No side has like terms to combine right now.', 'err');
    }
    w.phase = 'combine';
    return say(w, 'Click the like terms you want to put together.');
  }
  w.phase = 'place';
  if (isSum(move)) return say(w, `What are you ${move === '+' ? 'adding' : 'subtracting'}? Type it under its like term on each side.`);
  return say(w, `What are you ${move === '*' ? 'multiplying' : 'dividing'} by? Type it on both sides.`);
}

export function togglePick(w, id) {
  if (w.phase !== 'combine') return;
  w.picked = w.picked.includes(id) ? w.picked.filter((i) => i !== id) : [...w.picked, id];
}

export function setValue(w, id, value) {
  w.vals[id] = value;
  w.bad = w.bad.filter((i) => i !== id);
}

/** Checks the step being worked on and moves on when it can. */
export function submit(w) {
  if (w.phase === 'combine') submitCombine(w);
  else if (w.phase === 'place') submitPlace(w);
  else if (w.phase === 'result') submitResult(w);
}

function submitCombine(w) {
  const line = current(w);
  if (w.picked.length < 2) return say(w, 'Click at least two like terms.', 'err');
  const groups = {};
  for (const id of w.picked) {
    const side = id[0];
    const i = Number(id.slice(1));
    (groups[side + line[side][i].k] ??= { side, idx: [] }).idx.push(i);
  }
  const list = Object.values(groups);
  if (list.some((g) => g.idx.length < 2)) {
    const oneSide = list.every((g) => g.side === list[0].side);
    return say(w, oneSide && w.literal ? 'Those are not all like terms. Like terms have exactly the same letters.' : oneSide
      ? 'Those are not all like terms. x terms go with x terms, and numbers go with numbers.'
      : 'Combine like terms that are on the same side of the equals sign.', 'err');
  }
  for (const g of list) g.idx.sort((a, b) => a - b);
  line.op = { move: 'combine', groups: list };
  clear(w);
  w.phase = 'result';
  const asks = list.map((g) => sideText(g.idx.map((i) => line[g.side][i])));
  say(w, `What is ${asks.join(', and what is ')}?`);
}

// A sign typed again after the one already shown (−, then −102) is the same sign, not a second one.
function readPlaced(w, text) {
  const { move } = w;
  const t = clean(text);
  const [q] = readings(isSum(move) && t[0] === move ? t.slice(1) : t, w.letters, w.v);
  return q && move === '-' ? { ...q, v: neg(q.v) } : q;
}

const examples = (w) => (w.literal ? `11${w.v} or 3${w.letters.find((l) => l !== w.v)}` : `11${w.v} or 102`);

function submitPlace(w) {
  const line = current(w);
  const { move } = w;
  const cells = { L: [], R: [] };
  for (const [id, text] of Object.entries(w.vals)) {
    if (!clean(text)) continue;
    const t = readPlaced(w, text);
    if (!t) { w.bad = [id]; return say(w, `I can\u2019t read \u201c${text}\u201d. Type one term, such as ${examples(w)}.`, 'err'); }
    if (isZero(t)) { w.bad = [id]; return say(w, move === '/' ? 'You can\u2019t divide by 0.' : 'Using 0 won\u2019t help here.', 'err'); }
    if (!isSum(move) && hasLetter(t.k, w.v)) { w.bad = [id]; return say(w, `Use ${w.literal ? `something without ${w.v}` : 'a plain number'} here, not ${/[aefhilmnorsx]/i.test(w.v) ? 'an' : 'a'} ${w.v} term.`, 'err'); }
    cells[id[0]].push({ i: Number(id.slice(1)), t });
  }
  if (!cells.L.length && !cells.R.length) return say(w, 'Type what you want to do in a box first.', 'err');
  const op = { move, cells };
  const issue = judgePlace(line, op);
  if (issue && w.mode === 'step') { w.bad = issue.ids; return say(w, issue.msg, 'err'); }
  line.op = op;
  line.vals = { place: { ...w.vals } };
  if (issue) line.issue = issue;
  clear(w);
  w.phase = 'result';
  say(w, isSum(move) ? 'Work down each column. What is left?' : 'Work out each term. What is left?');
}

function judgePlace(line, { move, cells }) {
  const issue = (msg, ids) => ({ stage: 'place', msg, ids });
  const ids = SIDES.flatMap((s) => cells[s].map((c) => s + c.i));
  const empty = SIDES.find((s) => !cells[s].length);
  if (empty) {
    return issue(`You only did it to the ${sideName(empty === 'L' ? 'R' : 'L')} side. Do the same thing to both sides to keep it balanced.`, []);
  }
  if (isSum(move)) {
    for (const s of SIDES) {
      for (const { i, t } of cells[s]) {
        const at = columns(line[s], line.literal)[i];
        const like = hasLike(line[s], t.k);
        const what = termText({ ...t, v: rat(Math.abs(t.v.p), t.v.q) });
        if (at && !isZero(at) && at.k !== t.k) {
          return issue(`${what} and ${termText(at)} are not like terms. ${like
            ? `Put it under ${nameOf(t)}.` : 'Use the empty box on that side.'}`, [s + i]);
        }
        if ((!at || isZero(at)) && like) return issue(`That side has a like term. Put ${what} under it.`, [s + i]);
      }
    }
  }
  const total = (s, k) => cells[s].filter((c) => c.t.k === k).reduce((a, c) => add(a, c.t.v), ZERO);
  const kinds = [...new Set(SIDES.flatMap((s) => cells[s].map((c) => c.t.k)))];
  if (!kinds.every((k) => same(total('L', k), total('R', k)))) {
    return issue('The two sides don\u2019t match. Do exactly the same thing to both sides.', ids);
  }
  return null;
}

/**
 * The next line of a side, cell by cell: { id, i, term, ask, factor }. ask means the student types
 * it; the rest is brought down. term is null when a misplaced operation leaves no right answer.
 * factor marks the number in front of a group.
 */
export function resultCells(line, side) {
  const terms = line[side];
  const { op } = line;
  const out = [];
  const bring = (t, i) => { if (t && (!isZero(t) || terms.length === 1)) out.push({ id: side + i, i, term: t }); };
  const ask = (i, t, extra = {}) => out.push({ id: side + i, i, term: t, ask: true, ...extra });

  if (op.move === 'distribute') {
    terms.forEach((t, i) => {
      if (t.k !== 'g') return bring(t, i);
      t.items.forEach((inner, j) => ask(i, timesTerm(factorOf(t), inner), { id: `${side}${i}_${j}` }));
    });
  } else if (op.move === 'combine') {
    terms.forEach((t, i) => {
      const g = op.groups.find((q) => q.side === side && q.idx.includes(i));
      if (!g) bring(t, i);
      else if (g.idx[0] === i) ask(i, makeTerm(t.k, g.idx.reduce((a, j) => add(a, terms[j].v), ZERO)));
    });
  } else if (isSum(op.move)) {
    columns(terms, line.literal).forEach((t, i) => {
      const cell = op.cells[side].find((c) => c.i === i);
      if (!cell) return bring(t, i);
      if (!t || isZero(t)) return ask(i, cell.t);
      ask(i, t.k === cell.t.k ? makeTerm(t.k, add(t.v, cell.t.v)) : null);
    });
  } else {
    const by = op.cells[side][0]?.t;
    terms.forEach((t, i) => {
      if (!by) return bring(t, i);
      if (isZero(t) && terms.length > 1) return;
      const work = op.move === '*' ? timesTerm : overTerm;
      if (t.k === 'g') ask(i, work(factorOf(t), by), { factor: t });
      else ask(i, work(t, by));
    });
  }
  return out;
}

function submitResult(w) {
  const line = current(w);
  const typed = {};
  const wrong = [];
  const next = { L: [], R: [], note: '', literal: w.literal };
  for (const s of SIDES) {
    for (const c of resultCells(line, s)) {
      if (!c.ask) { next[s].push(c.term); continue; }
      if (!clean(w.vals[c.id])) { w.bad = [c.id]; return say(w, 'Fill in every box. If nothing is left, type 0.', 'err'); }
      // Something like 5/3a can be read two ways: take the right one if it is there.
      const could = readings(w.vals[c.id], w.letters, w.v);
      const t = could.find((q) => c.term && sameTerm(q, c.term)) ?? could[0];
      if (!t || (c.factor && (hasLetter(t.k, w.v) || isZero(t)))) {
        w.bad = [c.id];
        return say(w, `I can\u2019t read \u201c${w.vals[c.id]}\u201d here. Type ${c.factor ? 'what is in front of the parentheses' : `one term, such as ${examples(w)}`}.`, 'err');
      }
      typed[c.id] = w.vals[c.id];
      if (c.term && !sameTerm(t, c.term)) wrong.push(c.id);
      if (!c.factor) next[s].push(t);
      else if (isOne(t)) next[s].push(...c.factor.items); // 1(x − 4) is x − 4
      else next[s].push(withFactor(c.factor, t));
    }
    if (next[s].every((t) => isZero(t))) next[s] = [term('n', 0)];
  }
  if (wrong.length) {
    const msg = {
      combine: 'Add those like terms again, and watch the signs.',
      distribute: 'Multiply the outside number by each term inside again, and watch the signs.',
    }[line.op.move] ?? (isSum(line.op.move)
      ? 'Work down that column again, and watch the signs.' : `${line.op.move === '*' ? 'Multiply' : 'Divide'} that term again, and watch the signs.`);
    if (w.mode === 'step') { w.bad = wrong; return say(w, msg, 'err'); }
    line.issue ??= { stage: 'result', msg, ids: wrong };
  }
  line.vals = { ...line.vals, result: typed };
  if (line.op.move === 'combine') next.note = 'Combine like terms';
  if (line.op.move === 'distribute') next.note = 'Distribute';
  const canceled = SIDES.some((s) => next[s].some(isZero));
  const { move } = line.op;
  w.lines.push(next);
  clear(w);
  w.move = null;
  w.phase = 'pick';
  if (w.mode === 'end') {
    return say(w, isolated(next, w.v) ? `${w.v} is by itself. Check your work when you\u2019re ready.` : gone(next, w.v) ? askGone(w) : 'What next?');
  }
  if (isolated(next, w.v)) return finish(w);
  if (gone(next, w.v)) return say(w, `That line is right. ${askGone(w)}`, 'ok');
  if (isSum(move) && !canceled) return say(w, 'That\u2019s balanced, but nothing canceled out. Keep going, or undo it and try another move.');
  say(w, 'That line is right. What next?', 'ok');
}

const live = (terms) => { const t = terms.filter((q) => !isZero(q)); return t.length ? t : [term('n', 0)]; };
const lone = (t, v) => t.length === 1 && t[0].k === v && same(t[0].v, rat(1));
// Nothing left to do on the other side: no v, no parentheses, and no like terms to combine.
const settled = (t, v) => t.every((q) => q.k !== 'g' && !hasLetter(q.k, v)) && new Set(t.map((q) => q.k)).size === t.length;
// The variable canceled out, which leaves something like 5 = 9.
const gone = (line, v) => ![...line.L, ...line.R].some((t) => lettersIn([t]).includes(v));
const askGone = (w) => `${w.v} canceled out. Is ${sideText(live(current(w).L))} = ${sideText(live(current(w).R))} true? What does that say about the solutions?`;

/** Whether a line says x = an answer (or an answer = x). */
export function isolated(line, v = 'x') {
  const [l, r] = [live(line.L), live(line.R)];
  return (lone(l, v) && settled(r, v)) || (lone(r, v) && settled(l, v));
}

// Boxes the answer, writing it once more when x is on the right or a 0 is still there.
function finish(w) {
  const line = current(w);
  const [l, r] = [live(line.L), live(line.R)];
  const { v } = w;
  const flip = lone(r, v);
  const a = flip ? l : r;
  if (flip || line.L.length > l.length || line.R.length > r.length) {
    w.lines.push({
      L: [term(v, 1)], R: a, auto: true, literal: w.literal,
      note: flip ? `Same as ${sideText(a)} = ${v}, written with ${v} first` : 'Adding 0 changes nothing, so drop the 0',
    });
  }
  current(w).answer = true;
  w.phase = 'solved';
  const other = overOne(a);
  say(w, `Solved! ${v} = ${sideText(a)}, and you showed every step.${other ? ` You could also write it as ${v} = ${other}.` : ''}`, 'ok');
}

const oneNumber = (terms, v) => sideText(collect(expand(terms), v));
// What is wrong with calling a line 'none' or 'all', or '' if that is right.
function judgeVerdict(line, verdict, v) {
  const [l, r] = [oneNumber(line.L, v), oneNumber(line.R, v)];
  if (!gone(line, v)) {
    if (verdict === 'all' && sideText(live(line.L)) === sideText(live(line.R))) return '';
    return `There is still ${v} in the equation. Keep going until ${v} is by itself, or gone from both sides.`;
  }
  const truth = l === r ? 'all' : 'none';
  if (verdict === truth) return '';
  return truth === 'all' ? `Look at ${l} = ${r} again. Is there any value of ${v} that would make it false?` : `Look at ${l} = ${r} again. Could any value of ${v} make it true?`;
}

/** The student says there is no solution ('none') or infinitely many ('all'). */
export function conclude(w, verdict) {
  if (w.phase !== 'pick') return;
  const line = current(w);
  const msg = judgeVerdict(line, verdict, w.v);
  if (w.mode === 'step') return msg ? say(w, msg, 'err') : finishVerdict(w, verdict);
  line.verdict = verdict;
  delete line.issue;
  if (msg) line.issue = { stage: 'verdict', msg, ids: [] };
  say(w, `${VERDICTS[verdict]}. Check your work when you\u2019re ready.`);
}
function finishVerdict(w, verdict) {
  current(w).verdict = verdict;
  w.phase = 'solved';
  say(w, `Right! ${VERDICTS[verdict]}: ${verdict === 'all' ? `every value of ${w.v} works.` : `no value of ${w.v} works.`}`, 'ok');
}

/** Checks all the work so far, for when checking waits until the end. */
export function review(w) {
  if (w.phase !== 'pick') return;
  const i = w.lines.findIndex((q) => q.issue);
  if (i >= 0) {
    w.phase = 'review';
    w.marked = i;
    return say(w, `The marked step needs another look. ${w.lines[i].issue.msg}`, 'err');
  }
  if (current(w).verdict) return finishVerdict(w, current(w).verdict);
  if (isolated(current(w), w.v)) return finish(w);
  say(w, w.lines.length === 1 ? 'Show a step first, then check it.' : 'Every step so far is right. Keep going.', w.lines.length === 1 ? 'err' : 'ok');
}

/** Goes back to the marked step, with what was typed there still in the boxes. */
export function fix(w) {
  if (w.phase !== 'review') return;
  w.lines.length = w.marked + 1;
  const line = current(w);
  const { stage, msg, ids } = line.issue;
  delete line.issue;
  w.marked = -1;
  if (stage === 'verdict') {
    delete line.verdict;
    clear(w);
    w.phase = 'pick';
    return say(w, msg, 'err');
  }
  w.move = line.op.move;
  clear(w);
  w.vals = { ...line.vals[stage] };
  w.bad = [...ids];
  w.phase = stage;
  if (stage === 'place') { delete line.op; delete line.vals; }
  say(w, msg, 'err');
}

/** Cancels the move being made, or takes back the last finished step. */
export function undo(w) {
  if (current(w).verdict) w.phase = 'pick'; // only takes back what was said about the solutions
  else if (w.phase === 'pick' || w.phase === 'solved') {
    if (current(w).auto) w.lines.pop();
    if (w.lines.length > 1) w.lines.pop();
  }
  const line = current(w);
  for (const key of ['op', 'vals', 'issue', 'answer', 'verdict']) delete line[key];
  clear(w);
  w.move = null;
  w.marked = -1;
  w.phase = 'pick';
  say(w, 'Pick a move.');
}

/** Switches when the work is checked. Going to every step checks what is already there. */
export function setMode(w, mode) {
  if (w.mode === mode) return;
  w.mode = mode;
  if (mode === 'end') {
    if (w.phase === 'pick') say(w, 'What next?');
    return;
  }
  if (w.phase === 'solved' || w.phase === 'review') return;
  if (w.lines.some((q) => q.issue)) {
    if (w.phase !== 'pick') { clear(w); w.phase = 'pick'; }
    review(w);
  } else if (w.phase === 'pick' && (current(w).verdict || isolated(current(w), w.v))) review(w);
}

/** What an operation row says beside it, such as "Subtract 102 from both sides". */
export function opNote({ move, cells }) {
  const write = (s) => cells[s].map(({ t }) => termText(move === '-' ? { ...t, v: neg(t.v) } : t)).join(' and ');
  const [l, r] = [write('L'), write('R')];
  const verb = { '+': 'Add', '-': 'Subtract', '*': 'Multiply', '/': 'Divide' }[move];
  const amount = l && r && l !== r ? `${l} and ${r}` : l || r;
  const where = l && r ? 'both sides' : `the ${l ? 'left' : 'right'} side`;
  if (move === '+') return `${verb} ${amount} to ${where}`;
  if (move === '-') return `${verb} ${amount} from ${where}`;
  return `${verb} ${where} by ${amount}`;
}
