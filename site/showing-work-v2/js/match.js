// The step v4 Equation Steps takes when the student makes the same move, so both pages give a step the same
// title, the same words beside it and the same side work. No DOM, unit tested.
import { sameTerm, term, timesTerm } from '../../js/lib/terms.js';
import { makeStep } from '../../equation-steps-v4/js/steps.js';
import { SIDES } from '../../showing-work/js/work.js';

const isLcd = (line, by) => {
  const all = SIDES.flatMap((s) => line[s]);
  const n = all.reduce((m, t) => { let q = m; while (q % t.v.q) q += m; return q; }, 1);
  return by.k === 'n' && by.v.q === 1 && by.v.p === n && n > 1;
};

/** v4's step for the move made on a line, or null if v4 wouldn't make it. */
export function v4Step(line, v) {
  const { op } = line;
  const st = { L: line.L, R: line.R };
  // v4 never combines beside two sets of parentheses: it distributes first.
  if (op.move === 'combine' && SIDES.some((s) => line[s].filter((t) => t.k === 'g').length > 1)) return null;
  if (op.move === 'distribute' || op.move === 'combine') return makeStep(st, v, { id: op.move });
  const [l, r] = SIDES.map((s) => op.cells[s]);
  if (l.length !== 1 || r.length !== 1 || !sameTerm(l[0].t, r[0].t)) return null;
  const by = l[0].t;
  if (op.move === '+' || op.move === '-') {
    return ['L', 'R'].flatMap((s) => [makeStep(st, v, { id: 'add-x', from: s }), makeStep(st, v, { id: 'add', side: s })])
      .find((step) => step && sameTerm(step.term, by)) ?? null;
  }
  const x = SIDES.map((s) => line[s]).find((ts) => ts.length === 1 && ts[0].k.split('/')[0].includes(v))?.[0];
  if (op.move === '*') {
    if (isLcd(line, by)) return makeStep(st, v, { id: 'clear' });
    return x && x.k === v && sameTerm(timesTerm(x, by), term(v, 1)) ? makeStep(st, v, { id: 'recip' }) : null;
  }
  return x && sameTerm(timesTerm(by, term(v, 1)), x) ? makeStep(st, v, { id: 'div' }) : null;
}
/** The side work v4 writes in a step, as { l, r } or { wide }. */
export const sideWork = (step) => step?.lines.find((q) => q.kind === 'side') ?? null;
