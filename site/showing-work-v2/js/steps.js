// What v2 adds to the rules of Showing Work (../../showing-work/js/work.js, shared with the first
// version). No DOM here, so the tests can run it in Node.
//
// Once a line is right, a 0 that is left in it is dropped, as on the v4 board: x + 0 = 5 is written, then
// x = 5. The line keeps what was written in `full`.
import { isZero } from '../../js/lib/terms.js';
import { SIDES, columns, current, review, setMode, submit, undo } from '../../showing-work/js/work.js';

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

/** Checks the step being worked on, like submit. Returns whether a step was finished. */
export function submitStep(w) {
  const before = w.lines.length;
  submit(w);
  if (w.lines.length === before) return false;
  if (w.phase === 'pick') dropZeros(current(w));
  return true;
}

/** Whether going back returns to the boxes under both sides, with what was typed in them. */
export const canRetype = (w) => w.phase === 'result' && Boolean(current(w).vals?.place);

/** Goes back: to what was typed under both sides, to the moves, or to before the last step. */
export function stepBack(w) {
  if (!canRetype(w)) { undo(w); return; }
  const line = current(w);
  Object.assign(w, { move: line.op.move, vals: { ...line.vals.place }, bad: [], phase: 'place', tone: '' });
  w.msg = 'Change what you typed, then go on.';
  for (const key of ['op', 'vals', 'issue']) delete line[key];
}

export { review, setMode };

/** The pairs in an operation that add to 0: { side, i }, where i is the column. */
export function canceled(line) {
  const { op } = line;
  if (op?.move !== '+' && op?.move !== '-') return [];
  return SIDES.flatMap((side) => {
    const cols = columns(line[side], line.literal);
    return op.cells[side].filter(({ i, t }) => cols[i]?.k === t.k && cols[i].v.p * t.v.q === -t.v.p * cols[i].v.q).map(({ i }) => ({ side, i }));
  });
}

/** Whether a message is about a box left empty or a typing slip, which isn't a wrong try. */
export const isSlip = (msg) => /^(Type what you want|Fill in every box|I can\u2019t read|Click at least)/.test(msg);

/** How the finished steps went: { steps, first, hints }. first: how many were right the first time. */
export function tally(w) {
  const done = w.lines.filter((q) => q.op);
  return { steps: done.length, first: done.filter((q) => !q.tries && !q.hinted).length, hints: done.filter((q) => q.hinted).length };
}
