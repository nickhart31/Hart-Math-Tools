// The Equation Steps page: makes an equation and writes its solution on the board, one line at a time.
import { TYPES, LEVELS, makeEquation } from './equations.js';

const $ = (id) => document.getElementById(id);
const board = $('board');
const count = $('count');
const nextBtn = $('next');
const allBtn = $('all');
const hideBtn = $('hide');
const newBtn = $('new');

const KEY = 'es-settings';
// Writing each line out in chalk starts on, unless the device asks for less motion.
const WRITE_DEFAULT = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY)) || {};
    return {
      type: TYPES.some((t) => t.id === s.type) ? s.type : 'mixed',
      level: LEVELS.some((l) => l.id === s.level) ? s.level : 'easy',
      write: typeof s.write === 'boolean' ? s.write : WRITE_DEFAULT,
    };
  } catch {
    return { type: 'mixed', level: 'easy', write: WRITE_DEFAULT };
  }
}
const settings = loadSettings();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* private mode */ } };

function chips(containerId, name, list, current, onPick) {
  const box = $(containerId);
  for (const item of list) {
    const label = document.createElement('label');
    label.className = 'es-chip';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = name;
    input.value = item.id;
    input.checked = item.id === current;
    input.addEventListener('change', () => onPick(item.id));
    label.append(input, item.label);
    box.append(label);
  }
}
chips('type-options', 'type', TYPES, settings.type, (id) => { settings.type = id; save(); newEquation(); });
chips('level-options', 'level', LEVELS, settings.level, (id) => { settings.level = id; save(); newEquation(); });

const writeToggle = $('write-toggle');
writeToggle.checked = settings.write;
writeToggle.addEventListener('change', () => {
  settings.write = writeToggle.checked;
  save();
  if (!settings.write) finishWriting();
});

let eq = null;
let shown = 0; // the last step on the board

function cell(cls, html, step) {
  const d = document.createElement('div');
  d.className = cls;
  d.innerHTML = html;
  d.dataset.step = step;
  d.hidden = true;
  board.append(d);
  return d;
}
const expr = (w) => `<span class="es-expr">${w.html}</span>`;

function draw() {
  board.innerHTML = '';
  let checkStarted = false;
  eq.steps.forEach((s, i) => {
    if (s.kind === 'op') {
      // An operation with a dotted line under it, or for a division, a fraction bar with the
      // number under it.
      const den = s.op.style === 'den';
      const cls = den ? 'es-oprow es-denrow' : 'es-oprow';
      // A division gets a dotted line under the number too, before the 1x line.
      const opHtml = `<span class="es-op">${s.op.html}</span><span class="es-rule"></span>`
        + (den ? '<span class="es-rule es-rule-under"></span>' : '');
      const l = cell(`es-l ${cls}`, opHtml, i);
      l.dataset.under = s.op.under;
      cell(`es-eq ${cls}`, '', i);
      const r = cell(`es-r ${cls}`, opHtml, i);
      r.dataset.under = s.op.under;
      cell('es-note es-opnote', s.note, i);
    }
    if (s.sep) {
      // A dotted line under the line above, then the same line tidied up.
      const rule = '<span class="es-rule"></span>';
      cell('es-l es-oprow es-seprow', rule, i).dataset.under = 'line';
      cell('es-eq es-oprow es-seprow', '', i);
      cell('es-r es-oprow es-seprow', rule, i).dataset.under = 'line';
      cell('es-note es-seprow', '', i);
    }
    if (s.kind === 'check' && !checkStarted) {
      checkStarted = true;
      cell('es-checkhead', 'Check', i);
    }
    const extra = s.kind === 'check' ? ' es-checkline' : '';
    const box = s.answer ? ' es-box' : '';
    cell(`es-l${extra}${box}`, expr(s.left), i);
    cell(`es-eq${extra}${box}`, '=', i);
    cell(`es-r${extra}${box}`, expr(s.right) + (s.done ? '<span class="es-tick" aria-label="checks">✓</span>' : ''), i);
    const note = s.kind === 'op' ? '' : s.note;
    const noteCls = s.done ? ' es-done-note' : s.answer ? ' es-answer-note' : '';
    cell(`es-note${noteCls}`, s.answer && !note ? 'The answer' : note, i);
  });
}

// Writes each operation right under the term it works on, with a line under the side.
function placeOps(animate = false) {
  const cells = [...board.children];
  cells.forEach((c, idx) => {
    if (!c.classList.contains('es-oprow') || !c.dataset.under || c.hidden) return;
    // The same side of the line above: four cells back (or five, past a check heading).
    let above = null;
    for (let j = idx - 1; j >= 0; j--) {
      const cand = cells[j];
      const sameCol = c.classList.contains('es-l') ? cand.classList.contains('es-l') : cand.classList.contains('es-r');
      if (sameCol && !cand.classList.contains('es-oprow')) { above = cand.querySelector('.es-expr'); break; }
    }
    const op = c.querySelector('.es-op');
    const rule = c.querySelector('.es-rule');
    if (!above) return;
    c.classList.add('measured');
    const pad = parseFloat(getComputedStyle(c).paddingLeft);
    const base = c.getBoundingClientRect().left + pad;
    const e = above.getBoundingClientRect();
    if (!op) {
      // Just a dotted line, as wide as the side above.
      rule.style.left = `${e.left - base + pad}px`;
      rule.style.width = `${e.width}px`;
      return;
    }
    op.style.marginLeft = '0px';
    const terms = [...above.querySelectorAll(':scope > .es-t')].filter((t) => t.dataset.k === c.dataset.under);
    const w = op.getBoundingClientRect().width;
    let left;
    if (c.dataset.under === 'all') left = e.left + e.width / 2 - w / 2;
    else if (terms.length) left = terms.at(-1).getBoundingClientRect().right - w;
    else left = c.classList.contains('es-l') ? e.right - w : e.right + 8;
    left = Math.max(left - base, 0);
    op.style.marginLeft = `${left}px`;
    const start = Math.min(e.left - base, left);
    const end = Math.max(e.right - base, left + w);
    for (const r of c.querySelectorAll('.es-rule')) {
      r.style.left = `${start + pad}px`;
      r.style.width = `${end - start}px`;
    }
  });
  boxAnswer(animate);
}

// A box around the answer line, from the x to the number.
function boxAnswer(animate) {
  const old = board.querySelector('.es-boxdraw');
  old?.remove();
  const l = board.querySelector('.es-l.es-box');
  const r = board.querySelector('.es-r.es-box');
  if (!l || l.hidden) return;
  const b = board.getBoundingClientRect();
  const a = l.querySelector('.es-expr').getBoundingClientRect();
  const z = r.querySelector('.es-expr').getBoundingClientRect();
  const pad = 10;
  const box = document.createElement('div');
  box.className = 'es-boxdraw';
  if (animate && !old) {
    box.classList.add(animate === 'write' ? 'es-write' : 'es-new');
    box.style.setProperty('--delay', `${writeEnd}s`);
    box.style.setProperty('--dur', '0.6s');
  }
  box.dataset.step = l.dataset.step;
  Object.assign(box.style, {
    left: `${a.left - b.left - pad}px`,
    top: `${Math.min(a.top, z.top) - b.top - pad / 2}px`,
    width: `${z.right - a.left + 2 * pad}px`,
    height: `${Math.max(a.bottom, z.bottom) - Math.min(a.top, z.top) + pad}px`,
  });
  board.append(box);
}

// How long chalk takes to write a piece: longer for more to write.
const writeTime = (el) => {
  const n = el.textContent.trim().length + el.querySelectorAll('.es-rule').length * 3;
  return n === 0 ? 0 : Math.min(0.12 + n * 0.055, 1.3);
};

// When the chalk finishes the piece it is writing (performance.now() time), so new pieces wait
// their turn instead of being written on top of each other.
let chalkFreeAt = 0;
let writeEnd = 0; // when the last new piece is done, in seconds from now

// Shows everything that is still being written, at once.
function finishWriting() {
  for (const c of board.children) c.classList.remove('es-write', 'es-new');
  chalkFreeAt = 0;
}

// mode 'write' writes the new lines in chalk when the toggle is on (otherwise they appear at
// once); false shows them at once.
function show(n, mode = 'write') {
  if (mode === 'write' && !settings.write) mode = false;
  shown = Math.max(0, Math.min(n, eq.steps.length - 1));
  let t = mode === 'write' ? Math.max(0, (chalkFreeAt - performance.now()) / 1000) : 0;
  for (const c of board.children) {
    if (c.classList.contains('es-boxdraw')) continue;
    const step = Number(c.dataset.step);
    const appears = c.hidden && step <= shown;
    c.hidden = step > shown;
    if (!appears) {
      if (c.hidden) c.classList.remove('es-new', 'es-write');
      if (mode !== 'write') c.classList.remove('es-new', 'es-write');
      continue;
    }
    c.classList.remove('es-new', 'es-write');
    c.style.removeProperty('--delay');
    c.style.removeProperty('--dur');
    if (mode === 'write') {
      const dur = writeTime(c);
      c.style.setProperty('--delay', `${t}s`);
      c.style.setProperty('--dur', `${dur}s`);
      void c.offsetWidth; // restart the animation
      c.classList.add('es-write');
      t += dur;
    }
  }
  writeEnd = t;
  if (mode === 'write') chalkFreeAt = performance.now() + t * 1000 + 600; // the answer box, if any
  placeOps(mode);
  const last = eq.steps.length - 1;
  count.textContent = shown === 0
    ? `${last} steps to go, counting the check.`
    : shown === last ? 'Solved and checked.' : `Step ${shown} of ${last}`;
  nextBtn.disabled = allBtn.disabled = shown === last;
  hideBtn.disabled = shown === 0;
}

function newEquation() {
  eq = makeEquation(settings.type, settings.level, Math.random, eq ? eq.text : '');
  draw();
  chalkFreeAt = 0;
  show(0, 'write');
}

nextBtn.addEventListener('click', () => show(shown + 1));
allBtn.addEventListener('click', () => show(eq.steps.length - 1, 'write'));
hideBtn.addEventListener('click', () => { finishWriting(); show(0, false); });
newBtn.addEventListener('click', newEquation);
window.addEventListener('resize', () => placeOps());
document.fonts?.ready.then(() => placeOps());

newEquation();
