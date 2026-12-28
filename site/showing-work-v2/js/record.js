// What a student did on one problem, kept for the scores (score.js). No DOM, unit tested.
//
// A record has the wrong tries and hints as they happen, in `marks`. itemsOf puts them together with the finished
// steps: one item for each step (side 'algebra'), and one for each calculation or simplified fraction in it (side 'number'):
//   { side, step, line, did, ask, misses: [{ type, did }], hints, rate, points }
// An algebra item also has op, the operation used on both sides. A number item has { op, type, skill, neg } from sortCalc,
// and op is 'simplify' for a fraction that was simplified, with factor and full for how far it got.
// Each mark is filed under the line it was made on, so going back or starting over doesn't erase it.
import { MINUS, clean, makeTerm, minusTerm, numberText, readings, sameTerm, termText } from '../../js/lib/terms.js';
import { VERDICTS } from '../../equation-steps-v4/js/equations.js';
import { SIDES, current, lineText, resultCells } from '../../showing-work/js/work.js';
import { answering, canReduce, readFraction, stageOf } from './build.js';
import { checkSheet, openLines } from './margin.js';
import { MOVES, isSum, sheetsOf } from './steps.js';
import { answerOf, counts, mistakeIn, pointsFor, rateMove, scoreOf, simplified, simplifyMistake, sortCalc } from './score.js';

/** eq is from makeEquation (make.js). */
export const newRecord = (eq, id) => ({ id, eq, marks: [], done: null });
/** Whether a negative number is written in an equation, or is its answer. x \u2212 5 only subtracts, so it isn't one. */
export function hasNegative({ left, right, answer }) {
  const starts = (terms) => terms[0].v.p < 0 || terms.some((t) => t.k === 'g' && t.items[0].v.p < 0);
  return starts(left) || starts(right) || answer < 0;
}

const SIGN = { '+': '+', '-': MINUS, '*': '\u00d7', '/': '\u00f7' };
// A calculation of a sheet, with b as it was subtracted: 6 − 24, not 6 + (−24).
const calcOf = (sheet, a, b) => ({ a: a.v, how: sheet.how || '+', b: sheet.how === '-' ? minusTerm(b).v : b.v });
const askOf = ({ a, how, b }) => `${numberText(a)} ${SIGN[how]} ${b.p < 0 ? `(${numberText(b)})` : numberText(b)}`;
/** The calculations of a sheet, in the order the student did them, or from left to right. */
export function calcsOf(sheet, w) {
  const sums = openLines(sheet, w).filter((q) => !q.line.over);
  const all = sheet.lines.filter((q) => !q.over);
  if (sums.length === all.length && sums.every((q) => q.a && q.b)) return sums.map((q) => calcOf(sheet, q.a.t, q.b.t));
  let sum = sheet.terms[0].t;
  return sheet.terms.slice(1).map(({ t }) => {
    const calc = calcOf(sheet, sum, t);
    sum = makeTerm(sheet.k, answerOf(calc.a, calc.how, calc.b));
    return calc;
  });
}

// A fraction or a whole number as { minus, n, d }, or null.
function fractionOf(text) {
  const f = readFraction(text);
  if (f) return f;
  const [, sign, n] = /^([-\u2212]?)(\d*)[a-z]*$/i.exec(String(text ?? '').replace(/\s/g, '')) ?? [];
  return n === undefined ? null : { minus: Boolean(sign), n: Number(n || 1), d: 1 };
}
// The fraction a sheet made before it was simplified, such as 30/6, and what it was simplified to. null if there was nothing to simplify.
function simplifying(line, sheet) {
  const { c, r } = sheet.lines.at(-1);
  const typed = String(line.vals?.result?.[sheet.id] ?? '');
  const opened = line.build?.stages.find((q) => q.extra && q.cells[0].id === sheet.id)?.typed;
  const from = readFraction(c || opened || typed);
  return from && canReduce(from) ? { from, to: fractionOf(r || (c ? c : typed)) ?? from } : null;
}
// 30 \u00f7 6 written as 30/6 isn't worked out yet: simplifying it is the calculation.
const onlyWritten = ({ a, how, b }, made) => Boolean(made) && how === '/' && a.q === 1 && b.q === 1 && Math.abs(a.p) === made.from.n && Math.abs(b.p) === made.from.d;

// ---- As it happens ----

const keyOf = (line) => lineText(line).replace(/\s/g, '');
function mark(rec, line, side, type, did, extra = {}) {
  if (rec.done) return;
  const m = { key: keyOf(line), line: lineText(line), side, type, did, ...extra };
  // Pressing Check again with the same wrong answer still there isn't another mistake.
  const last = rec.marks.filter((q) => q.key === m.key && q.side === side && q.calc === m.calc).at(-1);
  if (last && last.type === type && last.did === did) return;
  rec.marks.push(m);
}
const labelOf = (move) => MOVES.find((m) => m.id === move)?.label ?? '';
const minus = (text) => String(text ?? '').trim().replace(/-/g, MINUS);

/** The student picked a move that can't be done on this line. */
export const noteMove = (rec, w, move) => mark(rec, current(w), 'algebra', 'A move that can\u2019t be done here', labelOf(move));
/** The student said there is no solution, or infinitely many, and that isn't so. */
export const noteVerdict = (rec, w, verdict) => mark(rec, current(w), 'algebra', 'How many solutions', VERDICTS[verdict]);

/** What is on the board before it is checked, for noteWrong. */
export function look(w) {
  const stage = stageOf(w);
  return { phase: w.phase, move: w.move, zero: w.zero, hidden: w.hidden, tap: w.tap, vals: { ...w.vals }, stage: stage?.kind, typed: { ...stage?.vals }, picked: [...stage?.picked ?? []], number: answering(w) };
}
// Why a move wasn't set up right, as [type, did], or null if it only isn't finished.
function setupMistake(w, was) {
  const typed = Object.entries(was.vals).filter(([, v]) => String(v).trim());
  if (was.stage === 'like') {
    const terms = was.picked.map((id) => ({ s: id[0], t: current(w)[id[0]][Number(id.slice(1))] }));
    if (terms.length < 2) return null;
    const did = terms.map((q) => termText(q.t)).join(' with ');
    if (terms.some((q) => q.t.k !== terms[0].t.k)) return ['Combined unlike terms', did];
    return terms.some((q) => q.s !== terms[0].s) ? ['Combined across the equals sign', did] : ['Missed a like term', did];
  }
  if (w.slip) return null;
  if (was.stage === 'one' || was.hidden) return ['The 1 that isn\u2019t written', minus(Object.values(was.stage ? was.typed : was.vals).join(', '))];
  if (was.stage === 'spread') return ['Didn\u2019t do it to every term', minus(Object.values(was.typed).filter(Boolean).join(', '))];
  if (was.stage || was.phase !== 'place') return null;
  const words = labelOf(was.move).replace(/ (to|from)? ?both sides$/, '').replace(' the opposite', '');
  if (isSum(was.move) && !was.zero) return ['Wrong amount to make 0', `${words} ${minus(was.vals[was.tap])}`];
  if (typed.some(([, v]) => /^[-\u2212]?0+$/.test(v.trim()))) return ['Used 0', `${words} 0`];
  const on = (s) => minus(typed.find(([id]) => id[0] === s)?.[1]);
  const did = on('L') && on('R') ? `${on('L')} on the left, ${on('R')} on the right` : `${words} ${on('L') || on('R')} on one side`;
  return [on('L') === on('R') ? 'Something that doesn\u2019t fit there' : 'Different on the two sides', did];
}
const read = (w, text) => readings(clean(text ?? ''), w.letters, w.v);
// A wrong answer to calculation n of a sheet.
function noteNumber(rec, w, line, sheet, n, got) {
  const calcs = calcsOf(sheet, w);
  const calc = calcs[n] ?? calcs.at(-1);
  const type = mistakeIn(calc.a, calc.how, calc.b, got.v) || 'Left out the variable, or added one';
  mark(rec, line, 'number', type, termText(got), { calc: `${sheet.id}:${Math.min(n, calcs.length - 1)}` });
}
// What was typed in the step for box id, when that isn't what the box makes.
function noteBox(rec, w, line, sheets, id, text) {
  const cell = SIDES.flatMap((s) => resultCells(line, s)).find((c) => c.id === id);
  const sheet = sheets.find((q) => q.id === id);
  const [got] = read(w, text);
  if (!cell?.term || !sheet || !got || sameTerm(got, cell.term)) return;
  if (sheet.terms.length === 2) { noteNumber(rec, w, line, sheet, 0, got); return; }
  const n = sheet.terms.length - 2;
  mark(rec, line, 'number', 'Calculation mistake', termText(got), { calc: `${id}:${n}` });
}

// What was found wrong in the margin (offs), and in the boxes of the step (ids, with what was typed in vals).
function noteSheets(rec, w, line, sheets, offs, ids, vals) {
  for (const off of offs) {
    const sheet = sheets.find((q) => q.id === off.id);
    const now = openLines(sheet, w)[off.i];
    const n = sheet.lines.slice(0, off.i).filter((q) => !q.over).length;
    if (now.line.over) mark(rec, line, 'number', 'Didn\u2019t write equivalent fractions with a common denominator', now.over?.map((q) => q.text).join(' and ') ?? minus(now.line[off.key]), { calc: `${sheet.id}:0` });
    else if (off.key === 'r') {
      const [from, to] = [readFraction(now.line.c), fractionOf(now.line.r)];
      mark(rec, line, 'number', from && to ? simplifyMistake(from, to) : 'Calculation mistake', now.r.text, { calc: `${sheet.id}:s` });
    } else noteNumber(rec, w, line, sheet, n, now.c.t);
  }
  for (const id of ids.filter((q) => !offs.some((off) => off.id === q))) noteBox(rec, w, line, sheets, id, vals[id]);
}

/** After a check that found something wrong: files it as algebra or number work. was is look() from before the check. */
export function noteWrong(rec, w, was) {
  const line = current(w);
  if (was.phase === 'result' && was.number) {
    if (w.slip) return;
    noteSheets(rec, w, line, sheetsOf(w), (w.offs ?? []).filter((q) => !q.slip), w.bad ?? [], was.vals);
    return;
  }
  const why = setupMistake(w, was);
  if (why) mark(rec, line, 'algebra', ...why);
}
/** After the work was checked at the end, and a step was marked wrong. */
export function noteReview(rec, w) {
  const line = w.lines[w.marked];
  const { stage, ids } = line.issue;
  if (stage === 'verdict') mark(rec, line, 'algebra', 'How many solutions', VERDICTS[line.verdict]);
  else if (stage === 'place') mark(rec, line, 'algebra', 'Different on the two sides', doneText(line));
  else {
    const sheets = line.margin ?? [];
    const offs = sheets.filter((q) => ids.includes(q.id)).flatMap((q) => checkSheet(q, { ...w, mode: 'step' }).map((off) => ({ id: q.id, ...off }))).filter((off) => !off.slip);
    noteSheets(rec, w, line, sheets, offs, ids, line.vals.result);
  }
}
/** The student asked for a hint: about the numbers while they are being worked out, and about the algebra otherwise. */
export function noteHint(rec, w) {
  const open = answering(w) ? sheetsOf(w).find((q) => !String(w.vals[q.id] ?? '').trim()) ?? sheetsOf(w)[0] : null;
  if (rec.done) return;
  rec.marks.push({ key: keyOf(current(w)), line: lineText(current(w)), side: open ? 'number' : 'algebra', hint: true, ...(open && { calc: `${open.id}:${open.lines.at(-1).f ? 's' : calcsOf(open, w).length - 1}` }) });
}

// ---- Putting it together ----

function doneText({ op }) {
  if (!op.cells) return labelOf(op.move);
  const [l, r] = SIDES.map((s) => op.cells[s].map(({ t }) => termText(op.move === '-' ? minusTerm(t) : t)).join(' and '));
  const words = { '+': 'Add', '-': 'Subtract', '*': 'Multiply by', '/': 'Divide by' }[op.move];
  return l === r || !r ? `${words} ${l}` : `${words} ${l || 'nothing'} on the left, ${r} on the right`;
}
// The operation used on both sides. Adding a negative undoes the same thing as subtracting, so it counts as that.
function opOf({ op }) {
  if (!op.cells) return op.move;
  const { t } = op.cells.L[0];
  return { '+': t.v.p < 0 ? 'subtract' : 'add', '-': t.v.p < 0 ? 'subtract' : 'add', '*': 'multiply', '/': 'divide' }[op.move];
}
/** The items of a problem so far: see the top. Work that waits to be checked at the end isn't in it until it is right. */
export function itemsOf(rec, w) {
  const items = [];
  if (w.mode !== 'step' && w.phase !== 'solved') return items;
  const build = (item, line, calc, worth) => {
    const mine = rec.marks.filter((m) => m.key === keyOf(line) && m.side === item.side && (!calc || m.calc === calc));
    const misses = mine.filter((m) => !m.hint).map(({ type, did }) => ({ type, did }));
    const hints = mine.filter((m) => m.hint).length;
    items.push({ ...item, line: lineText(line), misses, hints, points: worth(misses.length, hints) });
  };
  w.lines.forEach((line, i) => {
    const step = i + 1;
    if (line.verdict) { build({ side: 'algebra', step, did: VERDICTS[line.verdict] }, line, '', (...lost) => pointsFor(...lost)); return; }
    const next = w.lines[i + 1];
    if (!line.op || !next) return;
    const rate = rateMove(line, next, w.v);
    build({ side: 'algebra', step, did: doneText(line), op: opOf(line), rate }, line, '', (...lost) => pointsFor(...lost, rate));
    for (const sheet of line.margin ?? []) {
      const made = simplifying(line, sheet);
      calcsOf(sheet, w).forEach((calc, n) => {
        const id = `${sheet.id}:${n}`;
        const missed = rec.marks.some((m) => m.key === keyOf(line) && m.calc === id && !m.hint);
        if (!missed && (!counts(calc.a, calc.how, calc.b) || onlyWritten(calc, made))) return;
        build({ side: 'number', step, ask: askOf(calc), did: numberText(answerOf(calc.a, calc.how, calc.b)), ...sortCalc(calc.a, calc.how, calc.b) }, line, id, (...lost) => pointsFor(...lost));
      });
      if (!made) continue;
      const { factor, full, ask } = simplified(made.from, made.to);
      const { n, d, minus: below } = made.to;
      build({ side: 'number', step, ask, did: `${below ? MINUS : ''}${n}${d > 1 ? `/${d}` : ''}`, op: 'simplify', type: 'fractions', skill: '', neg: made.from.minus, factor, full }, line, `${sheet.id}:s`,
        (...lost) => pointsFor(...lost) * ((factor ? 0.5 : 0) + (full ? 0.5 : 0)));
    }
  });
  return items;
}
/**
 * The scores so far, as { items, algebra, number, all } (scoreOf in score.js). Once the problem is solved they stay as they
 * were, so doing it again doesn't change them.
 */
export function scoreNow(rec, w) {
  const items = rec.done?.items ?? itemsOf(rec, w);
  return { items, ...scoreOf(items) };
}
/** A solved problem as it is saved, or null while it isn't solved. at is when it was solved. */
export function finished(rec, w, at) {
  if (rec.done || w.phase !== 'solved') return rec.done;
  const { eq, id } = rec;
  const last = current(w);
  const { kinds, method = '', numbers, level, literal, solution } = eq;
  rec.done = {
    id, at, problem: eq.text, answer: last.verdict ? VERDICTS[last.verdict] : lineText(last), mode: w.mode, kinds, method, numbers, level, literal, solution, neg: hasNegative(eq), items: itemsOf(rec, w),
  };
  return rec.done;
}
