// Turns the student's work (work.js) into lines for the board (../../js/lib/work-board.js).
// No DOM, unit tested.
import { MINUS, htmlStyle, termText, sideText } from '../../js/lib/terms.js';
import { VERDICTS } from '../../equation-steps/js/equations.js';
import { SIDES, columns, resultCells, opNote } from './work.js';

const SIGN = { '+': '+', '-': MINUS, '*': '\u00d7', '/': '' };
const sideName = (s) => (s === 'L' ? 'left' : 'right');
const isSum = (m) => m === '+' || m === '-';

const HTML = htmlStyle((l) => l, (top, den) => `<span class="wb-frac"><span>${top}</span><span>${den}</span></span>`);
/** A term as HTML, with a stacked fraction where it has one. Only numbers, letters and signs go in. */
export const termHtml = (t, first = true) => termText(t, first, HTML);

function sideView(w, line, s, active) {
  const placing = active && w.phase === 'place';
  const { op } = line;
  const terms = line[s];
  const slot = (id, label, extra = {}) => ({ slot: { id, value: w.vals[id] ?? '', bad: w.bad.includes(id), label: `${label}, ${sideName(s)} side`, ...extra } });

  const wide = placing || (op?.cells && isSum(op.move) && op.cells[s].some((c) => c.i >= terms.length));
  const view = {
    cols: (wide && isSum(placing ? w.move : op.move) ? columns(terms, line.literal) : terms).map((t, i) => t && {
      html: termHtml(t, i === 0),
      dim: t.v.p === 0 && terms.length > 1,
      pick: active && w.phase === 'combine' && t.k !== 'g' && t.v.p !== 0
        ? { id: s + i, on: w.picked.includes(s + i), label: `${termText(t)}, ${sideName(s)} side` } : null,
    }),
    under: [],
    result: [],
  };

  if (placing) {
    if (isSum(w.move)) {
      view.under = view.cols.map((c, i) => ({ col: i, ...slot(s + i, c ? `Under ${termText(terms[i])}` : 'Empty column', { prefix: SIGN[w.move] }) }));
    } else view.under = [{ col: 'all', ...slot(`${s}0`, w.move === '*' ? 'Multiply by' : 'Divide by', { prefix: SIGN[w.move] }) }];
    view.bar = w.move === '/';
  } else if (op?.cells) {
    view.under = op.cells[s].map(({ i, t }) => (isSum(op.move)
      ? { col: i, html: (t.v.p < 0 ? '' : '+') + termHtml(t) }
      : { col: 'all', html: SIGN[op.move] + termHtml(t) }));
    view.bar = op.move === '/' && view.under.length > 0;
    view.rule = true;
  }

  if (active && w.phase === 'result') {
    resultCells(line, s).forEach((c, n) => {
      let part = { html: c.term && !c.ask ? termHtml(c.term, n === 0) : '' };
      if (c.ask) {
        part = slot(c.id, 'What is left', { required: true, ...(c.factor ? { suffix: `(${sideText(c.factor.items)})` } : {}) });
      }
      const at = view.result.find((q) => q.col === c.i);
      if (at) at.parts.push(part);
      else view.result.push({ col: c.i, parts: [part] });
    });
  }
  return view;
}

/** The whole board, one entry for each line of work. */
export function boardLines(w) {
  const lines = w.lines.map((line, n) => {
    const active = n === w.lines.length - 1 && ['combine', 'place', 'result'].includes(w.phase);
    const issue = n === w.marked ? line.issue : null;
    return {
      sides: SIDES.map((s) => sideView(w, line, s, active)),
      note: line.note,
      underNote: line.op?.cells ? opNote(line.op) : '',
      active,
      answer: Boolean(line.answer),
      // The step from this line to the next is the one to look at again.
      bad: Boolean(issue) || (w.marked >= 0 && n === w.marked + 1 && w.lines[w.marked].issue.stage === 'result'),
    };
  });
  const { verdict } = w.lines.at(-1);
  if (verdict) {
    const col = { html: VERDICTS[verdict], dim: false, pick: null };
    lines.push({ sides: [{ cols: [col], under: [], result: [] }], note: '', underNote: '', active: false, answer: true, bad: false });
  }
  return lines;
}
