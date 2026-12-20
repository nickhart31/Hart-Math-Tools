// The number line, drawn in SVG: the axis with ruler-style labels, the two numbers' flags, the bar
// between them, the directed arrow from the first number to the second, and the slider that splits
// the bar. Every module that shows a number line draws it with these.
//
// The SVG is drawn in screen pixels: its viewBox is as wide as the box it sits in, and pages
// redraw when that changes, so text and shapes keep the same size on any screen.
import { fitNumberLine, numberLineLabels } from '../../../js/lib/math.js';
import { show } from '../lib/format.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
export const PAD = 26; // room at each end for the line's arrow heads
const FLAG_H = 38;
const FLAG_Y = [6, 54]; // two flag heights, so the two flags never cover each other
export const BAR_TOP = 108; // top of the bar, where the directed arrow runs
export const LINE_Y = 186; // the number line, which is the bottom of the bar
export const HEIGHT = 226;
// Labels are ruler-style: every number small and light, with the ends, 0, multiples of 5 and the
// problem's numbers in bold. Their widths are measured in the page's own font, so we know how far
// apart ticks must be for every label to fit with a small gap between neighbours.
const LABEL_GAP = 7; // wide enough that neighbours like "−1" and "0" never read as "−10"
const LABEL_FONT = { minor: '500 13px', major: '800 15px', zero: '800 16px' };
const measure = document.createElement('canvas').getContext('2d');
const pageFont = () => getComputedStyle(document.body).fontFamily;

/** An SVG element with attributes and optional text. */
export function el(name, attrs = {}, text) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (text !== undefined) node.textContent = text;
  return node;
}

const isMajor = (n, lo, hi, marks) => n % 5 === 0 || n === lo || n === hi || marks.includes(n);
function labelWidth(n, lo, hi, marks, scale = 1) {
  const weightSize = n === 0 ? LABEL_FONT.zero : isMajor(n, lo, hi, marks) ? LABEL_FONT.major : LABEL_FONT.minor;
  measure.font = `${weightSize} ${pageFont()}`;
  return measure.measureText(show(n * scale)).width;
}
// The tick spacing every number on lo..hi needs: half of each neighbouring pair's widths, plus a gap.
function spacingNeeded(lo, hi, marks, scale = 1) {
  let need = 0;
  for (let n = lo; n < hi; n++) {
    need = Math.max(need, (labelWidth(n, lo, hi, marks, scale) + labelWidth(n + 1, lo, hi, marks, scale)) / 2 + LABEL_GAP);
  }
  return need;
}

/**
 * The drawing's scale for numbers a and b on a line `width` pixels wide:
 * { lo, hi, width, unit, x(n), n(px), marks, scale }. With a `scale` (like 10), each tick is worth
 * that much: a and b are given in ticks, and labels and flags show the value times the scale.
 */
export function makeView(a, b, width, scale = 1) {
  const marks = [a, b];
  // Trim the ends to 2 or 1 before giving up on labelling every number.
  const { lo, hi } = fitNumberLine(a, b, width - 2 * PAD, (l, h) => spacingNeeded(l, h, marks, scale));
  const unit = (width - 2 * PAD) / (hi - lo);
  return {
    lo, hi, width, unit, marks, scale,
    x: (n) => PAD + (n - lo) * unit,
    n: (px) => lo + (px - PAD) / unit,
  };
}

/**
 * A view of the whole stretch lo..hi (both shown), for modules that use a fixed line, like placing
 * numbers. `marks` are numbers to show in bold.
 */
export function makeRangeView(lo, hi, width, marks = []) {
  const unit = (width - 2 * PAD) / (hi - lo);
  return {
    lo, hi, width, unit, marks,
    x: (n) => PAD + (n - lo) * unit,
    n: (px) => lo + (px - PAD) / unit,
  };
}

/** Small + or − signs repeated across the bar. */
export function signPattern(id, plus) {
  // Two signs per 28 x 28 tile, staggered, so rows of − read as signs rather than dashed lines.
  const pattern = el('pattern', { id, width: 28, height: 28, patternUnits: 'userSpaceOnUse' });
  const sign = (cx, cy) => (plus ? `M${cx} ${cy - 4} v8 ` : '') + `M${cx - 4} ${cy} h8 `;
  pattern.append(el('path', { d: sign(7, 7) + sign(21, 21), class: 'nl-sign-mark' }));
  return pattern;
}

/** The <defs> every drawing needs: the + and − patterns for the bar. */
export const defs = () => {
  const node = el('defs');
  node.append(signPattern('nl-plus', true), signPattern('nl-minus', false));
  return node;
};

/**
 * The line with its arrow heads, ticks and labels. view.marks[0] and [1] are labelled as a and b.
 * With `fivesOnly`, only 0, the ends and multiples of 5 are labelled, so the student counts ticks.
 */
export function drawAxis(view, { fivesOnly = false } = {}) {
  const { lo, hi, x, unit, marks } = view;
  const [a, b] = marks;
  const axis = el('g', { class: 'nl-axis' });
  axis.append(el('line', { x1: 8, y1: LINE_Y, x2: view.width - 8, y2: LINE_Y, class: 'nl-line' }));
  axis.append(el('path', { d: `M4 ${LINE_Y} l12 -8 v16 z`, class: 'nl-arrow' }));
  axis.append(el('path', { d: `M${view.width - 4} ${LINE_Y} l-12 -8 v16 z`, class: 'nl-arrow' }));
  // If even the trimmed line is too tight, fall back to every 2nd or 5th number.
  const scale = view.scale ?? 1;
  const need = spacingNeeded(lo, hi, marks, scale);
  let labels;
  if (fivesOnly) {
    // Every 5th number, or every 10th when those don't fit, always with 0 and the ends.
    const every = 5 * unit >= need * 1.6 ? 5 : 10;
    labels = [];
    for (let n = lo; n <= hi; n++) if (n % every === 0 || n === lo || n === hi) labels.push(n);
  } else {
    ({ labels } = numberLineLabels(lo, hi, unit, need));
  }
  for (let n = lo; n <= hi; n++) {
    const size = n === 0 ? 18 : n % 5 === 0 ? 13 : 8;
    axis.append(el('line', {
      x1: x(n), y1: LINE_Y - size, x2: x(n), y2: LINE_Y + size,
      class: `nl-tick${n % 5 === 0 ? ' big' : ''}${n === 0 ? ' zero' : ''}`,
    }));
  }
  for (const n of labels) {
    const kind = n === a ? ' label-a' : n === b ? ' label-b' : '';
    const major = isMajor(n, lo, hi, marks) ? ' major' : '';
    axis.append(el('text', {
      x: x(n), y: LINE_Y + 36, class: `nl-label${major}${n === 0 ? ' zero' : ''}${kind}`,
    }, show(n * scale)));
  }
  return axis;
}

/**
 * The bar between a and b: green with + signs when the arrow points left (a − b is positive),
 * red with − signs when it points right (a − b is negative).
 */
export function drawBar(view, a, b) {
  const g = el('g', { class: `nl-bar ${b < a ? 'positive' : 'negative'}` });
  if (a === b) return g;
  const left = view.x(Math.min(a, b));
  const width = view.x(Math.max(a, b)) - left;
  const box = { x: left, y: BAR_TOP, width, height: LINE_Y - BAR_TOP };
  g.append(el('rect', { ...box, class: 'nl-bar-fill' }));
  g.append(el('rect', { ...box, class: 'nl-bar-signs', fill: `url(#${b < a ? 'nl-plus' : 'nl-minus'})` }));
  g.append(el('line', { x1: left, y1: BAR_TOP, x2: left, y2: LINE_Y, class: 'nl-bar-side' }));
  g.append(el('line', { x1: left + width, y1: BAR_TOP, x2: left + width, y2: LINE_Y, class: 'nl-bar-side' }));
  return g;
}

/** The directed arrow along the top of the bar, from the first number (a) to the second (b). */
export function drawArrow(view, a, b) {
  const g = el('g', { class: 'nl-arrow-ab' });
  if (a === b) return g;
  const dir = Math.sign(b - a);
  const tip = view.x(b);
  g.append(el('line', { x1: view.x(a), y1: BAR_TOP, x2: tip - dir * 14, y2: BAR_TOP, class: 'nl-ab-shaft' }));
  g.append(el('path', { d: `M${tip} ${BAR_TOP} l${-dir * 18} -10 v20 z`, class: 'nl-ab-head' }));
  g.append(el('line', { x1: view.x(a), y1: BAR_TOP - 10, x2: view.x(a), y2: BAR_TOP + 10, class: 'nl-ab-start' }));
  return g;
}

/**
 * A point on the line with a flag above it that shows the number, and a tag beside the flag
 * (like "1st number"). kind is 'point-a' or 'point-b', level 0 or 1 picks the flag height. The tag
 * goes on the side away from `other`, unless that runs off the edge of the line.
 */
export function drawPoint(view, n, kind, level, order, other) {
  const g = el('g', { class: `nl-point ${kind}` });
  const y = FLAG_Y[level];
  const label = show(n * (view.scale ?? 1));
  const width = 20 + 15 * label.length;
  const x = view.x(n);
  g.append(el('line', { x1: x, y1: y + FLAG_H, x2: x, y2: LINE_Y, class: 'nl-stem' }));
  g.append(el('rect', { x: x - width / 2, y, width, height: FLAG_H, rx: 9, class: 'nl-flag' }));
  g.append(el('text', { x, y: y + 27, class: 'nl-flag-text' }, label));
  g.append(el('circle', { cx: x, cy: LINE_Y, r: 9, class: 'nl-dot' }));
  if (!order) return g;
  measure.font = `700 14px ${pageFont()}`;
  const tagWidth = measure.measureText(order).width;
  const gap = 8;
  const fitsRight = x + width / 2 + gap + tagWidth <= view.width - 4;
  const fitsLeft = x - width / 2 - gap - tagWidth >= 4;
  let right = n >= other;
  if (right && !fitsRight && fitsLeft) right = false;
  else if (!right && !fitsLeft && fitsRight) right = true;
  g.append(el('text', {
    x: right ? x + width / 2 + gap : x - width / 2 - gap, y: y + 24,
    'text-anchor': right ? 'start' : 'end', class: 'nl-order',
  }, order));
  return g;
}

/** The slider at `at`: a divider inside the bar with a handle to drag, between min and max. */
export function drawSlider(view, at, { min, max, moved }) {
  const g = el('g', {
    class: `nl-slider${moved ? ' moved' : ''}`, id: 'slider', tabindex: 0, role: 'slider',
    'aria-label': 'Counting slider', 'aria-valuemin': min * (view.scale ?? 1), 'aria-valuemax': max * (view.scale ?? 1),
    'aria-valuenow': at * (view.scale ?? 1), 'aria-valuetext': show(at * (view.scale ?? 1)),
  });
  const x = view.x(at);
  const mid = (BAR_TOP + LINE_Y) / 2;
  g.append(el('rect', { x: x - 22, y: BAR_TOP, width: 44, height: LINE_Y - BAR_TOP, class: 'nl-slider-hit' }));
  g.append(el('line', { x1: x, y1: BAR_TOP + 4, x2: x, y2: LINE_Y - 2, class: 'nl-slider-line' }));
  g.append(el('rect', { x: x - 9, y: mid - 17, width: 18, height: 34, rx: 7, class: 'nl-slider-knob' }));
  for (const dy of [-6, 0, 6]) {
    g.append(el('line', { x1: x - 4, y1: mid + dy, x2: x + 4, y2: mid + dy, class: 'nl-slider-grip' }));
  }
  return g;
}

/**
 * Make the slider in `svg` draggable: drag it, tap anywhere in the bar to send it there, or use
 * the arrow keys. `isActive()` says whether the slider is in use; `onMove(n)` gets the number
 * under the pointer (unrounded) or the slider's value ± 1 for keys.
 */
export function wireSlider(svg, { getView, getValue, isActive, onMove }) {
  let dragging = false;
  const pointerToNumber = (event) => {
    const rect = svg.getBoundingClientRect();
    const view = getView();
    return view.n(((event.clientX - rect.left) / rect.width) * view.width);
  };
  svg.addEventListener('pointerdown', (event) => {
    if (!isActive() || !event.target.closest('.nl-bar, .nl-slider')) return;
    dragging = true;
    svg.setPointerCapture(event.pointerId);
    onMove(pointerToNumber(event));
    svg.querySelector('#slider')?.focus();
    event.preventDefault();
  });
  svg.addEventListener('pointermove', (event) => { if (dragging) onMove(pointerToNumber(event)); });
  svg.addEventListener('pointerup', () => { dragging = false; });
  svg.addEventListener('pointercancel', () => { dragging = false; });
  svg.addEventListener('keydown', (event) => {
    if (event.target.id !== 'slider') return;
    const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[event.key];
    if (step) {
      onMove(getValue() + step);
      event.preventDefault();
    }
  });
}
