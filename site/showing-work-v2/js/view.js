// Turns the student's work (../../showing-work/js/work.js) into rows for the chalkboard
// (../../equation-steps-v4/js/board/chalkboard.js). No DOM here, so the tests can run it in Node.
//
// A step is a heading, the line it starts from, what is written under both sides, and what is left.
// A row is { key, kind, part, ... }. A row keeps its key while it says the same thing, so the page can tell
// which rows are new and have the chalk write only those. A row with live has boxes in it.
import { MINUS, factorOf, htmlStyle, isOne, isZero, rat, sideText, termText } from '../../js/lib/terms.js';
import { FR, V } from '../../equation-steps-v4/js/steps.js';
import { MOVES, SIDES, columns, opNote, resultCells } from '../../showing-work/js/work.js';
import { VERDICTS } from '../../equation-steps-v4/js/equations.js';
import { canceled } from './steps.js';
import { summaryFor, verdictSummary } from './coach.js';

const SIGN = { '+': '+', '-': MINUS, '*': '\u00d7', '/': '' }; // a division is written as a fraction, so its bar says it
const isSum = (m) => m === '+' || m === '-';
const sideName = (s) => (s === 'L' ? 'left' : 'right');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const HTML = htmlStyle(V, FR);
/** A term as HTML. Only numbers, letters and signs go in, never what was typed. */
export const termHtml = (t, first = true) => termText(t, first, HTML);
export const sideHtml = (terms) => sideText(terms, HTML);

// The boxes to type in. prefix is a sign that is already there; suffix is what comes after.
function box(w, id, label, { prefix = '', suffix = '', required = false } = {}) {
  const bad = w.bad.includes(id);
  return `<span class="sw-slot">${prefix && `<span class="sw-sign">${prefix}</span>`}`
    + `<input class="sw-box" type="text" id="sw-${id}" data-slot="${id}" value="${esc(w.vals[id])}" aria-label="${esc(label)}"${bad ? ' aria-invalid="true"' : ''}`
    + `${required ? ' data-required' : ''} maxlength="12" autocomplete="off" autocapitalize="off" spellcheck="false">${suffix && `<span>${suffix}</span>`}</span>`;
}

// One side of a row. The rows of a step with the same group line up in columns (page.js sizes them).
const col = (i, html, cls = '') => `<span class="sw-col${cls}" data-col="${i}" style="grid-column:${i + 1}">${html}</span>`;
const across = (html, cls = '') => `<span class="sw-col sw-all${cls}">${html}</span>`;
const side = (group, html, cls = '') => `<span class="es-expr sw-side${cls}" data-cols="${group}">${html}</span>`;

const plainSide = (terms) => `<span class="es-expr">${sideHtml(terms)}</span>`;

const slash = (html) => `<span class="v4-slash">${html}</span>`;
const ring = (kind, html, extra = '') => `<span class="v4-c" ${kind}${extra}>${html}</span>`;

// The number in front of parentheses, ringed with its sign, and arrows to each term it multiplies.
function groupHtml(t, i, id) {
  const f = factorOf(t);
  const size = { ...f, v: rat(Math.abs(f.v.p), f.v.q, f.v.d) };
  const sign = f.v.p < 0 ? MINUS : i ? '+' : '';
  const ids = t.items.map((u, j) => `${id}-${j}`);
  const inner = t.items.map((u, j) => {
    const text = termHtml(u, j === 0);
    return `${j ? ' ' : ''}<span id="${ids[j]}">${text}</span>`;
  }).join('');
  return `${ring('data-ring="m"', sign + (isOne(size) ? '1' : termHtml(size)), ` data-arrows="${ids.join(' ')}"`)}(${inner})`;
}

function startSide(w, line, s, n, state) {
  const { op } = line;
  const move = op?.move ?? w.move;
  const cut = state.done ? canceled(line).filter((c) => c.side === s).map((c) => c.i) : [];
  const groups = op?.move === 'combine' ? op.groups.filter((g) => g.side === s).flatMap((g) => g.idx) : [];
  const html = line[s].map((t, i) => {
    if (state.picking && t.k !== 'g' && !isZero(t)) {
      const id = s + i;
      return col(i, `<button type="button" class="sw-pick" data-pick="${id}" aria-pressed="${w.picked.includes(id)}" aria-label="${esc(termText(t))}, ${sideName(s)} side">${termHtml(t, i === 0)}</button>`);
    }
    if (move === 'distribute' && t.k === 'g') return col(i, groupHtml(t, i, `sw${n}${s}${i}`));
    const text = termHtml(t, i === 0);
    if (groups.includes(i)) return col(i, ring(t.k === 'n' ? 'data-box="n"' : 'data-ring="x"', text));
    return col(i, cut.includes(i) ? slash(text) : text);
  }).join('');
  return side(`${n}${s}`, html);
}

function underSide(w, line, s, n, state) {
  if (state.placing) {
    if (!isSum(w.move)) return side(`${n}${s}`, across(box(w, `${s}0`, `${w.move === '*' ? 'Multiply' : 'Divide'} the ${sideName(s)} side by`, { prefix: SIGN[w.move] })), w.move === '/' ? ' sw-barred' : '');
    const crowded = SIDES.reduce((sum, q) => sum + columns(line[q], line.literal).length, 0) > 4;
    return side(`${n}${s}`, columns(line[s], line.literal).map((t, i) => (
      col(i, box(w, s + i, `${t ? `Under ${termText(t)}` : 'Empty column'}, ${sideName(s)} side`, { prefix: SIGN[w.move] })))).join(''), crowded ? ' sw-crowded' : '');
  }
  const { op } = line;
  const cut = state.done ? canceled(line).filter((c) => c.side === s).map((c) => c.i) : [];
  if (!isSum(op.move)) return side(`${n}${s}`, op.cells[s].map(({ t }) => across(SIGN[op.move] + termHtml(t))).join(''), op.move === '/' ? ' sw-barred' : '');
  const at = {};
  for (const { i, t } of op.cells[s]) (at[i] ??= []).push((t.v.p < 0 ? '' : '+') + termHtml(t));
  return side(`${n}${s}`, Object.entries(at).map(([i, list]) => col(Number(i), cut.includes(Number(i)) ? slash(list.join('')) : list.join(' '))).join(''));
}

// What is left, with boxes where the student types it, or as it was typed.
function resultSide(w, line, s, n, after) {
  const cells = resultCells(line, s);
  // A side that came out as nothing but zeros, or whose parentheses were opened, has its own terms.
  if (after && after.length !== cells.length) return side(`${n}${s}`, across(sideHtml(after)));
  if (after && line.op.move === 'combine') return plainSide(after); // closed up, with no gap where a term was
  const at = {};
  cells.forEach((c, j) => {
    let html;
    if (after) html = termHtml(after[j], j === 0);
    else if (!c.ask) html = termHtml(c.term, j === 0);
    else {
      const from = c.factor ? 'What is in front of the parentheses' : `What is left${line[s][c.i] && line[s][c.i].k !== 'g' ? ` of ${termText(line[s][c.i])}` : ''}`;
      html = box(w, c.id, `${from}, ${sideName(s)} side`, { required: true, suffix: c.factor ? `(${sideHtml(c.factor.items)})` : '' });
    }
    (at[c.i] ??= []).push(`<span>${html}</span>`);
  });
  return side(`${n}${s}`, Object.entries(at).map(([i, list]) => col(Number(i), list.join(' '), list.length > 1 ? ' sw-many' : '')).join(''));
}

const ACTIVE = { distribute: 'Distribute', combine: 'Combine like terms', ...Object.fromEntries(MOVES.filter((m) => m.id.length === 1).map((m) => [m.id, m.label.slice(2)])) };

/**
 * Every row of the board. check: the lines that put the answer back in the problem, from the v4 solver,
 * shown once it is solved.
 */
export function boardRows(w, check = null) {
  const rows = [];
  const last = w.lines.length - 1;
  let part = 0;
  w.lines.forEach((line, n) => {
    const active = n === last && ['combine', 'place', 'result'].includes(w.phase);
    if (line.auto || !(line.op || active)) return;
    part = n + 1;
    const state = { done: !active, picking: active && w.phase === 'combine', placing: active && w.phase === 'place' };
    const issue = n === w.marked ? line.issue : null;
    const move = line.op?.move ?? w.move;
    const add = (name, row) => rows.push({ key: `${n}:${name}`, part, ...row });
    const next = w.lines[n + 1];
    add(`head:${move}`, {
      kind: 'head', no: n + 1, live: active, marked: Boolean(issue),
      title: active || !line.op.cells ? ACTIVE[move] : opNote(line.op),
      tries: line.tries ?? 0, hinted: Boolean(line.hinted), graded: !active && w.mode === 'step',
      summary: active ? '' : summaryFor(line),
    });
    add('start', { kind: 'eq', live: state.picking, arrows: move === 'distribute', l: startSide(w, line, 'L', n, state), r: startSide(w, line, 'R', n, state) });
    if (state.placing || line.op?.cells) {
      add(state.placing ? 'under-live' : 'under', { kind: 'op', live: state.placing, bad: issue?.stage === 'place', l: underSide(w, line, 'L', n, state), r: underSide(w, line, 'R', n, state) });
    }
    if (active && w.phase === 'result') add('result-live', { kind: 'eq', live: true, l: resultSide(w, line, 'L', n), r: resultSide(w, line, 'R', n) });
    if (next) {
      const full = next.full ?? next;
      add('result', { kind: 'eq', answer: Boolean(next.answer), bad: issue?.stage === 'result', l: resultSide(w, line, 'L', n, full.L), r: resultSide(w, line, 'R', n, full.R) });
      if (next.full) add('tidy', { kind: 'eq', answer: Boolean(next.answer), l: plainSide(next.L), r: plainSide(next.R) });
      const auto = w.lines[n + 2];
      if (auto?.auto) add('auto', { kind: 'eq', answer: Boolean(auto.answer), l: plainSide(auto.L), r: plainSide(auto.R) });
    }
  });
  const { verdict, issue } = w.lines[last];
  if (verdict) {
    part++;
    const right = w.phase === 'solved';
    rows.push({ key: `verdict-head:${verdict}`, part, kind: 'head', no: 0, title: 'How many solutions?', summary: right ? verdictSummary(w) : '', marked: w.marked === last && Boolean(issue), plain: true });
    rows.push({ key: `verdict:${verdict}`, part, kind: 'verdict', html: VERDICTS[verdict] });
  } else if (w.phase === 'solved' && check) {
    part++;
    rows.push({ key: 'check-head', part, kind: 'head', no: 0, title: 'Check', summary: check.summary, check: true });
    check.lines.forEach((ln, i) => rows.push({ key: `check:${i}`, part, kind: 'check', l: `<span class="es-expr">${ln.l}</span>`, r: `<span class="es-expr">${ln.r}</span>`, done: ln.done }));
  }
  return rows;
}

/** How many rows at the start of two lists are the same, so the chalk doesn't write them again. */
export function sameRows(before, after) {
  let n = 0;
  while (n < before.length && n < after.length && before[n].key === after[n].key) n++;
  return n;
}
