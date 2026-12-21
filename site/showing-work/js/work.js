// Showing Work: the student's own work on an equation, one step at a time. No DOM here, so the
// tests can run it in Node. view.js turns this into lines for the board.
//
// A term is { k: 'x' | 'n', v } or { k: 'g', v, items } for v(items). v is a fraction { p, q }.
// A line is { L, R, note }, plus once a move is made on it: op, vals (what was typed) and, when
// checking waits until the end, issue (the first thing wrong with it).
//
// Boxes are named by side and column: L0, R1, or L0_1 for the second product of a distribution.

const MINUS = '\u2212';

// ---- Fractions ----

const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
export function rat(p, q = 1) {
  if (q < 0) { p = -p; q = -q; }
  const g = gcd(p, q);
  return { p: p / g + 0, q: q / g };
}
const add = (a, b) => rat(a.p * b.q + b.p * a.q, a.q * b.q);
const mul = (a, b) => rat(a.p * b.p, a.q * b.q);
const div = (a, b) => rat(a.p * b.q, a.q * b.p);
const same = (a, b) => a.p === b.p && a.q === b.q;
const ZERO = rat(0);

// ---- Terms ----

export const term = (k, p, q = 1) => ({ k, v: rat(p, q) });
const isZero = (t) => t.v.p === 0;
// 0x and 0 are both written 0.
const make = (k, v) => (v.p === 0 ? { k: 'n', v } : { k, v });
const sameTerm = (a, b) => a.k === b.k && same(a.v, b.v);

/** Turns a side from equation-steps/js/equations.js into terms. */
export function fromItems(items) {
  return items.map((it) => {
    if (it.t === 'g') return { k: 'g', v: rat(it.k), items: fromItems(it.items) };
    return term(it.t, it.c, it.den ?? 1);
  });
}

/** Writes a term without its sign, as { top, den } (den is 1 unless it is a fraction). */
export function termBody(t) {
  const p = Math.abs(t.v.p);
  if (t.k === 'n') return { top: String(p), den: t.v.q };
  const coef = p === 1 ? '' : String(p);
  if (t.k === 'x') return { top: coef + 'x', den: t.v.q };
  const k = t.v.q === 1 ? coef : `(${p}/${t.v.q})`;
  return { top: `${k}(${sideText(t.items)})`, den: 1 };
}
export function termText(t, first = true) {
  const { top, den } = termBody(t);
  const body = den === 1 ? top : `${top}/${den}`;
  if (first) return (t.v.p < 0 ? MINUS : '') + body;
  return (t.v.p < 0 ? `${MINUS} ` : '+ ') + body;
}
export const sideText = (terms) => terms.map((t, i) => termText(t, i === 0)).join(' ');
export const lineText = (line) => `${sideText(line.L)} = ${sideText(line.R)}`;

const clean = (s) => String(s ?? '').replace(/[\u2212\u2013\u2014]/g, '-').replace(/\s/g, '').toLowerCase();

/** Reads one typed term, such as −11x, +102, x/3 or 5/2. Returns null when it isn't one. */
export function parseTerm(text) {
  const m = /^([+-]?)(\d{0,7})(x?)(?:\/(\d{1,7}))?$/.exec(clean(text));
  if (!m || (!m[2] && !m[3]) || Number(m[4]) === 0) return null;
  const n = m[2] === '' ? 1 : Number(m[2]);
  return make(m[3] ? 'x' : 'n', rat(m[1] === '-' ? -n : n, Number(m[4] ?? 1)));
}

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

/** The columns of a side: its terms, then an empty one (null) when it has no x term or no number. */
export function columns(terms) {
  const missing = !terms.some((t) => t.k === 'x') || !terms.some((t) => t.k === 'n');
  return missing && !terms.some(isZero) ? [...terms, null] : terms;
}
const hasLike = (terms, k) => terms.some((t) => t.k === k && !isZero(t));

/** Starts work on an equation. mode is 'step' (check each step) or 'end' (check when asked). */
export function newWork(eq, mode = 'step') {
  return {
    mode,
    lines: [{ L: fromItems(eq.left), R: fromItems(eq.right), note: '' }],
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
  w.move = move;
  if (move === 'distribute') {
    if (!SIDES.some((s) => line[s].some((t) => t.k === 'g'))) return say(w, 'There are no parentheses to multiply out.', 'err');
    line.op = { move };
    w.phase = 'result';
    return say(w, 'Multiply the number outside by each term inside. Watch the signs.');
  }
  if (move === 'combine') {
    if (!SIDES.some((s) => ['x', 'n'].some((k) => line[s].filter((t) => t.k === k && !isZero(t)).length > 1))) {
      return say(w, 'No side has like terms to combine right now.', 'err');
    }
    w.phase = 'combine';
    return say(w, 'Click the like terms you want to put together.');
  }
  w.phase = 'place';
  if (isSum(move)) return say(w, `What are you ${move === '+' ? 'adding' : 'subtracting'}? Type it under its like term on each side.`);
  return say(w, `What number are you ${move === '*' ? 'multiplying' : 'dividing'} by? Type it on both sides.`);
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
    return say(w, oneSide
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
function readPlaced(move, text) {
  const t = clean(text);
  const q = parseTerm(isSum(move) && t[0] === move ? t.slice(1) : t);
  return q && move === '-' ? { ...q, v: mul(q.v, rat(-1)) } : q;
}

function submitPlace(w) {
  const line = current(w);
  const { move } = w;
  const cells = { L: [], R: [] };
  for (const [id, text] of Object.entries(w.vals)) {
    if (!clean(text)) continue;
    const t = readPlaced(move, text);
    if (!t) { w.bad = [id]; return say(w, `I can\u2019t read \u201c${text}\u201d. Type one term, such as 11x or 102.`, 'err'); }
    if (isZero(t)) { w.bad = [id]; return say(w, move === '/' ? 'You can\u2019t divide by 0.' : 'Using 0 won\u2019t help here.', 'err'); }
    if (!isSum(move) && t.k === 'x') { w.bad = [id]; return say(w, 'Use a plain number here, not an x term.', 'err'); }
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
        const at = columns(line[s])[i];
        const like = hasLike(line[s], t.k);
        const what = termText({ ...t, v: rat(Math.abs(t.v.p), t.v.q) });
        if (at && !isZero(at) && at.k !== t.k) {
          return issue(`${what} and ${termText(at)} are not like terms. ${like
            ? `Put it under the ${t.k === 'x' ? 'x term' : 'number'}.` : 'Use the empty box on that side.'}`, [s + i]);
        }
        if ((!at || isZero(at)) && like) return issue(`That side has a like term. Put ${what} under it.`, [s + i]);
      }
    }
  }
  const total = (s, k) => cells[s].filter((c) => c.t.k === k).reduce((a, c) => add(a, c.t.v), ZERO);
  if (!['x', 'n'].every((k) => same(total('L', k), total('R', k)))) {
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
      t.items.forEach((inner, j) => ask(i, make(inner.k, mul(t.v, inner.v)), { id: `${side}${i}_${j}` }));
    });
  } else if (op.move === 'combine') {
    terms.forEach((t, i) => {
      const g = op.groups.find((q) => q.side === side && q.idx.includes(i));
      if (!g) bring(t, i);
      else if (g.idx[0] === i) ask(i, make(t.k, g.idx.reduce((a, j) => add(a, terms[j].v), ZERO)));
    });
  } else if (isSum(op.move)) {
    columns(terms).forEach((t, i) => {
      const cell = op.cells[side].find((c) => c.i === i);
      if (!cell) return bring(t, i);
      if (!t || isZero(t)) return ask(i, cell.t);
      ask(i, t.k === cell.t.k ? make(t.k, add(t.v, cell.t.v)) : null);
    });
  } else {
    const by = op.cells[side][0]?.t;
    terms.forEach((t, i) => {
      if (!by) return bring(t, i);
      if (isZero(t) && terms.length > 1) return;
      const v = op.move === '*' ? mul(t.v, by.v) : div(t.v, by.v);
      if (t.k === 'g') ask(i, { k: 'n', v }, { factor: t });
      else ask(i, make(t.k, v));
    });
  }
  return out;
}

function submitResult(w) {
  const line = current(w);
  const typed = {};
  const wrong = [];
  const next = { L: [], R: [], note: '' };
  for (const s of SIDES) {
    for (const c of resultCells(line, s)) {
      if (!c.ask) { next[s].push(c.term); continue; }
      if (!clean(w.vals[c.id])) { w.bad = [c.id]; return say(w, 'Fill in every box. If nothing is left, type 0.', 'err'); }
      const t = parseTerm(w.vals[c.id]);
      if (!t || (c.factor && (t.k === 'x' || isZero(t)))) {
        w.bad = [c.id];
        return say(w, `I can\u2019t read \u201c${w.vals[c.id]}\u201d here. Type ${c.factor ? 'the number in front of the parentheses' : 'one term, such as \u221211x or 102'}.`, 'err');
      }
      typed[c.id] = w.vals[c.id];
      if (c.term && !sameTerm(t, c.term)) wrong.push(c.id);
      if (!c.factor) next[s].push(t);
      else if (t.v.p === 1 && t.v.q === 1) next[s].push(...c.factor.items); // 1(x − 4) is x − 4
      else next[s].push({ ...c.factor, v: t.v });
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
    return say(w, isolated(next) ? 'x is by itself. Check your work when you\u2019re ready.' : 'What next?');
  }
  if (isolated(next)) return finish(w);
  if (isSum(move) && !canceled) return say(w, 'That\u2019s balanced, but nothing canceled out. Keep going, or undo it and try another move.');
  say(w, 'That line is right. What next?', 'ok');
}

const live = (terms) => { const t = terms.filter((q) => !isZero(q)); return t.length ? t : [term('n', 0)]; };
const loneX = (t) => t.length === 1 && t[0].k === 'x' && same(t[0].v, rat(1));
const loneN = (t) => t.length === 1 && t[0].k === 'n';

/** Whether a line says x = a number (or a number = x). */
export function isolated(line) {
  const [l, r] = [live(line.L), live(line.R)];
  return (loneX(l) && loneN(r)) || (loneX(r) && loneN(l));
}

// Boxes the answer, writing it once more when x is on the right or a 0 is still there.
function finish(w) {
  const line = current(w);
  const [l, r] = [live(line.L), live(line.R)];
  const flip = loneX(r);
  const a = (flip ? l : r)[0];
  if (flip || line.L.length > 1 || line.R.length > 1) {
    w.lines.push({
      L: [term('x', 1)], R: [a], auto: true,
      note: flip ? `Same as ${termText(a)} = x, written with x first` : 'Adding 0 changes nothing, so drop the 0',
    });
  }
  current(w).answer = true;
  w.phase = 'solved';
  say(w, `Solved! x = ${termText(a)}, and you showed every step.`, 'ok');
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
  if (isolated(current(w))) return finish(w);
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
  if (w.phase === 'pick' || w.phase === 'solved') {
    if (current(w).auto) w.lines.pop();
    if (w.lines.length > 1) w.lines.pop();
  }
  const line = current(w);
  for (const key of ['op', 'vals', 'issue', 'answer']) delete line[key];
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
  } else if (w.phase === 'pick' && isolated(current(w))) finish(w);
}

/** What an operation row says beside it, such as "Subtract 102 from both sides". */
export function opNote({ move, cells }) {
  const write = (s) => cells[s].map(({ t }) => termText(move === '-' ? { ...t, v: mul(t.v, rat(-1)) } : t)).join(' and ');
  const [l, r] = [write('L'), write('R')];
  const verb = { '+': 'Add', '-': 'Subtract', '*': 'Multiply', '/': 'Divide' }[move];
  const amount = l && r && l !== r ? `${l} and ${r}` : l || r;
  const where = l && r ? 'both sides' : `the ${l ? 'left' : 'right'} side`;
  if (move === '+') return `${verb} ${amount} to ${where}`;
  if (move === '-') return `${verb} ${amount} from ${where}`;
  return `${verb} ${where} by ${amount}`;
}
