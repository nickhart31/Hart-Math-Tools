// Looking back at a finished problem: what is saved of its board, and the rows that show it again. No DOM, unit tested.
import { solveSteps } from '../../equation-steps-v4/js/steps.js';
import { current } from '../../showing-work/js/work.js';
import { mathHtml } from './report.js';
import { ENDINGS } from './steps.js';
import { boardRows, sideHtml } from './view.js';

/** The lines that put the answer back in the problem, or null when there isn't one answer. */
export const checkOf = (eq, w) => (current(w).verdict ? null : solveSteps(eq).find((s) => s.check) ?? null);

/** A solved board as it is saved: the student's own work, without what is only needed while working. */
export const boardOf = ({ left, right, solveFor }, { mode, letters, v, lines }) => ({ eq: { left, right, solveFor }, work: { mode, letters, v, lines } });

// The rows are HTML, and nothing on a board has these in it, so a board that does was changed by something else.
const isPlain = (v) => (typeof v === 'string' ? !/[<>&"']/.test(v) : !v || typeof v !== 'object' || Object.entries(v).every(([key, x]) => isPlain(key) && isPlain(x)));

/**
 * What the board shows for a saved problem: { problem, work, left, right, solveFor, rows, whole }. board is what boardOf made.
 * Without one that can be read, the rows are put together from the scores, and whole is false.
 */
export function lookAt(problem, board) {
  if (board && isPlain(board)) {
    try {
      const { eq } = board;
      const work = { ...board.work, phase: 'solved', move: null, vals: {}, bad: [], picked: [], marked: -1 };
      const rows = boardRows(work, checkOf(eq, work));
      return { problem, work, left: sideHtml(eq.left), right: sideHtml(eq.right), solveFor: eq.solveFor, rows, whole: true };
    } catch { /* saved by a version that kept it another way */ }
  }
  return { problem, ...fromScores(problem) };
}

const sides = (text) => { const [l, r = ''] = text.split(' = '); return [l, r].map((s) => `<span class="es-expr">${mathHtml(s)}</span>`); };
/** The board of a problem saved without one: each line, what was done to it, and the calculations that were scored. */
function fromScores({ problem, answer, mode, items }) {
  const steps = [...new Set(items.map((q) => q.step))].sort((a, b) => a - b);
  const rows = [];
  const add = (step, name, row) => rows.push({ key: `${step}:${name}`, part: step, ...row });
  let ending = '';
  for (const step of steps) {
    const mine = items.filter((q) => q.step === step);
    const { did = '', line = '' } = mine.find((q) => q.side === 'algebra') ?? mine[0];
    if (Object.values(ENDINGS).includes(did)) { ending = did; add(step, 'head', { kind: 'head', no: 0, title: 'Final answer', final: true, plain: true }); add(step, 'verdict', { kind: 'verdict', html: did }); continue; }
    const sums = mine.filter((q) => q.side === 'number').map((q) => `<p class="sw-mrow">${mathHtml(q.ask)} = ${mathHtml(q.did)}</p>`).join('');
    add(step, 'head', { kind: 'head', no: step, title: mathHtml(did), margin: sums && `<p class="sw-mtitle">Your work</p><div class="sw-sheet">${sums}</div>` });
    const [l, r] = sides(line);
    add(step, 'start', { kind: 'eq', l, r });
  }
  const last = steps.at(-1) ?? 0;
  if (!ending) {
    const [l, r] = sides(answer);
    add(last + 1, 'head', { kind: 'head', no: 0, title: 'Final answer', final: true });
    add(last + 1, 'final', { kind: 'eq', answer: true, l, r });
  }
  const [left, right] = sides(problem);
  return { work: { mode, letters: [], phase: 'solved', lines: Array.from({ length: last }, () => ({})) }, left, right, solveFor: '', rows, whole: false };
}
