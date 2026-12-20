// Module 1, Place numbers on a number line: put a marker where the number belongs. Only 0, the ends
// and multiples of 5 are labelled, so the student counts ticks.
import { show } from '../lib/format.js';
import { $ } from '../shared/dom.js';
import { createPractice } from '../shared/practice.js';
import { basicRange, numberWithin } from '../shared/problems.js';
import { HEIGHT, LINE_Y, el, makeRangeView, drawAxis } from '../shared/number-line.js';

const range = basicRange();
const svg = $('number-line');
const wrap = document.querySelector('.nl-wrap');
let target = null;
let placed = null; // where the student's marker is, or null before they place it
let view;
let checked = false;

// A marker: a triangle above the line pointing at the spot, with a dot on the line. `label` adds
// the number in a flag (only after checking, so the flag can't be used to search for the spot).
function marker(n, kind, label, high = false) {
  const x = view.x(n);
  const g = el('g', { class: `is-marker ${kind}` });
  // The correct spot's flag sits higher, so it never covers the student's when they are close.
  const flagY = high ? LINE_Y - 166 : LINE_Y - 108;
  g.append(el('line', { x1: x, y1: label ? flagY + 38 : LINE_Y - 64, x2: x, y2: LINE_Y, class: 'is-marker-stem' }));
  g.append(el('path', { d: `M${x} ${LINE_Y - 14} l-11 -20 h22 z`, class: 'is-marker-head' }));
  g.append(el('circle', { cx: x, cy: LINE_Y, r: 8, class: 'is-marker-dot' }));
  if (label) {
    const width = 20 + 15 * show(n).length;
    g.append(el('rect', { x: x - width / 2, y: flagY, width, height: 38, rx: 9, class: 'is-marker-flag' }));
    g.append(el('text', { x, y: flagY + 27, class: 'nl-flag-text' }, show(n)));
  }
  return g;
}

function draw() {
  view = makeRangeView(-range, range, Math.max(280, Math.round(wrap.clientWidth)));
  svg.setAttribute('viewBox', `0 0 ${view.width} ${HEIGHT}`);
  const title = svg.querySelector('title');
  title.textContent = `Number line from ${show(-range)} to ${show(range)}.`
    + (placed === null ? ' No marker placed yet.' : ` Your marker is on ${show(placed)}.`);
  const parts = [title, el('rect', { x: 0, y: 0, width: view.width, height: HEIGHT, class: 'is-hit' }),
    drawAxis(view, { fivesOnly: true })];
  if (checked && placed !== target) parts.push(marker(target, 'is-correct', true, true));
  if (placed !== null) parts.push(marker(placed, checked ? (placed === target ? 'is-correct' : 'is-wrong') : 'is-placed', checked));
  svg.replaceChildren(...parts);
  $('placed-at').textContent = placed === null ? 'Tap the line to place the marker.' : '';
}

function place(n) {
  if (checked) return;
  const next = Math.min(range, Math.max(-range, Math.round(n)));
  if (next === placed) return;
  placed = next;
  draw();
}

// Tap or drag anywhere on the line; the arrow keys and the ◀ ▶ buttons move one step.
let dragging = false;
const toNumber = (event) => {
  const rect = svg.getBoundingClientRect();
  return view.n(((event.clientX - rect.left) / rect.width) * view.width);
};
svg.addEventListener('pointerdown', (event) => {
  if (checked) return;
  dragging = true;
  svg.setPointerCapture(event.pointerId);
  place(toNumber(event));
  event.preventDefault();
});
svg.addEventListener('pointermove', (event) => { if (dragging) place(toNumber(event)); });
svg.addEventListener('pointerup', () => { dragging = false; });
svg.addEventListener('pointercancel', () => { dragging = false; });
const nudge = (step) => place(placed === null ? 0 : placed + step);
svg.addEventListener('keydown', (event) => {
  const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[event.key];
  if (!step) return;
  nudge(step);
  event.preventDefault();
});
$('nudge-left').addEventListener('click', () => nudge(-1));
$('nudge-right').addEventListener('click', () => nudge(1));

new ResizeObserver(() => {
  if (Math.round(wrap.clientWidth) !== view?.width) draw();
}).observe(wrap);

const practice = createPractice({
  scoreId: 'place',
  start() {
    target = numberWithin(range, target);
    placed = null;
    checked = false;
    $('target').textContent = show(target);
    for (const id of ['nudge-left', 'nudge-right']) $(id).disabled = false;
    draw();
  },
  check() {
    if (placed === null) {
      practice.hint('Place the marker on the number line first.');
      return null;
    }
    checked = true;
    for (const id of ['nudge-left', 'nudge-right']) $(id).disabled = true;
    const where = target === 0 ? '0 is in the middle of the line.'
      : `${show(target)} is ${Math.abs(target)} step${Math.abs(target) === 1 ? '' : 's'} to the ${target < 0 ? 'left' : 'right'} of 0.`;
    return {
      right: placed === target,
      answer: `the spot marked ${show(target)}`,
      explain: placed === target ? where : `You placed it on ${show(placed)}. ${where}`,
    };
  },
  reveal: draw,
});
practice.next();
