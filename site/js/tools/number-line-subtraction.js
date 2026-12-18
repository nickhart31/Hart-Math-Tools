import {
  SUBTRACTION_TYPES, integerSubtractionProblem, nextSubtractionType, fitNumberLine, numberLineLabels,
  compareSymbol, differenceSign, formatScore, summarizeProblems, weakestType, formatDuration,
} from '../lib/math.js';

const SIZES = [5, 10, 15, 20];
const SVG_NS = 'http://www.w3.org/2000/svg';
// The SVG is drawn in screen pixels: its viewBox is as wide as the box it sits in, and it is
// redrawn when that changes, so text and shapes keep the same size on any screen.
const PAD = 26; // room at each end for the line's arrow heads
const FLAG_H = 38;
const FLAG_Y = [6, 54]; // two flag heights, so the two flags never cover each other
const BAR_TOP = 108; // top of the bar, where the directed arrow runs
const LINE_Y = 186; // the number line, which is the bottom of the bar
const HEIGHT = 226;
// Labels are ruler-style: every number small and light, with the ends, 0, multiples of 5 and the
// problem's numbers in bold. Their widths are measured in the page's own font, so we know how far
// apart ticks must be for every label to fit with a small gap between neighbours.
const LABEL_GAP = 7; // wide enough that neighbours like "−1" and "0" never read as "−10"
const LABEL_FONT = { minor: '500 13px', major: '800 15px', zero: '800 16px' };
const measure = document.createElement('canvas').getContext('2d');
const isMajor = (n, lo, hi) => n % 5 === 0 || n === lo || n === hi || n === problem.a || n === problem.b;
function labelWidth(n, lo, hi) {
  const weightSize = n === 0 ? LABEL_FONT.zero : isMajor(n, lo, hi) ? LABEL_FONT.major : LABEL_FONT.minor;
  measure.font = `${weightSize} ${getComputedStyle(document.body).fontFamily}`;
  return measure.measureText(show(n)).width;
}
// The tick spacing every number on lo..hi needs: half of each neighbouring pair's widths, plus a gap.
function spacingNeeded(lo, hi) {
  let need = 0;
  for (let n = lo; n < hi; n++) need = Math.max(need, (labelWidth(n, lo, hi) + labelWidth(n + 1, lo, hi)) / 2 + LABEL_GAP);
  return need;
}

// Numbers are shown with a true minus sign.
const show = (n) => (n < 0 ? `−${-n}` : String(n));
// In the problem itself, a number goes in parentheses by the parentheses setting: only when it is
// negative (the default), always, or never.
const PAREN_MODES = ['negatives', 'all', 'none'];
let parenMode = PAREN_MODES.includes(localStorage.getItem('nl-parens')) ? localStorage.getItem('nl-parens') : 'negatives';
const term = (n) => (parenMode === 'all' || (parenMode === 'negatives' && n < 0) ? `(${show(n)})` : show(n));

const $ = (id) => document.getElementById(id);
const wrap = document.querySelector('.nl-wrap');
const svg = $('number-line');
const pieces = $('pieces');
const form = $('nl-form');
const answer = $('answer');
const feedback = $('feedback');

let problem;
let slider = null; // where the slider sits on the line: any whole number from one end of the bar to the other
let sliderMoved = false; // whether the student has moved the slider yet (it's styled to invite a drag until then)
let pieceMode = localStorage.getItem('nl-piece-mode') === 'type' ? 'type' : 'show';
// Whether the answer box fills itself in once Parts 1 to 3 are right (on unless turned off).
let autoFill = localStorage.getItem('nl-auto-fill') !== 'off';
// Which of the three guided steps are shown: all of them unless the teacher turns some off.
// Shown steps are numbered 1, 2, 3 in order, skipping hidden ones.
const STEP_IDS = { compare: 'compare-step', sign: 'sign-step', sum: 'sum-row' };
let shownSteps = loadShownSteps();
function loadShownSteps() {
  try {
    const saved = JSON.parse(localStorage.getItem('nl-steps'));
    if (saved && typeof saved === 'object') return { compare: saved.compare !== false, sign: saved.sign !== false, sum: saved.sum !== false };
  } catch { /* fall back to all three */ }
  return { compare: true, sign: true, sum: true };
}
const stepNumber = (step) => Object.keys(STEP_IDS).filter((s) => shownSteps[s]).indexOf(step) + 1;
// Auto-fill comes after the sum, so it only applies when that step is shown.
const autoFilling = () => autoFill && shownSteps.sum;
// Which set-ups ((+) − (+), (+) − (−), (−) − (+), (−) − (−)) problems are drawn from: all four unless the
// student picks fewer. At least one always stays checked.
let allowedTypes = loadAllowedTypes();
let view; // { lo, hi, width, x(n), n(px) } for the current drawing
// Before solving, the student makes two predictions: how a compares with b, then whether the
// answer is positive, negative or neither (zero). The bar, arrow and slider stay hidden, and the answer box
// locked, until both are made. stage: 'compare' -> 'sign' -> 'solve'.
let stage;
// This session's record: which problem the student is on, and every problem they have checked
// an answer for. A right answer earns 1 point on the first try, 1/2 on the second, 1/3 on the
// third, and so on; wrong ones 0. The score, streak and summary are all worked out from `records`.
let problemNumber = 0;
let tries = 0; // checks of a whole number on this problem so far
let current; // the record for this problem: { number, type, a, b, difference, answers, compareRight, signRight }
let records = []; // records of the problems checked at least once, in order
let sessionStart = Date.now();
let sessionLength = Number(localStorage.getItem('nl-session-length')) || 0; // 0: no set length
// How big the numbers get: both numbers and the answer stay between -maxNumber and maxNumber.
let maxNumber = SIZES.includes(Number(localStorage.getItem('nl-number-size'))) ? Number(localStorage.getItem('nl-number-size')) : 20;
const TYPE_LABELS = {
  'positive-positive': '(+) − (+)', 'positive-negative': '(+) − (−)',
  'negative-positive': '(−) − (+)', 'negative-negative': '(−) − (−)',
};

function el(name, attrs = {}, text) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (text !== undefined) node.textContent = text;
  return node;
}

function makeView(width) {
  // Trim the ends to 2 or 1 before giving up on labelling every number.
  const { lo, hi } = fitNumberLine(problem.a, problem.b, width - 2 * PAD, spacingNeeded);
  const unit = (width - 2 * PAD) / (hi - lo);
  return {
    lo, hi, width, unit,
    x: (n) => PAD + (n - lo) * unit,
    n: (px) => lo + (px - PAD) / unit,
  };
}

// Small + or − signs repeated across the bar.
function signPattern(id, plus) {
  // Two signs per 28 x 28 tile, staggered, so rows of − read as signs rather than dashed lines.
  const pattern = el('pattern', { id, width: 28, height: 28, patternUnits: 'userSpaceOnUse' });
  const sign = (cx, cy) => (plus ? `M${cx} ${cy - 4} v8 ` : '') + `M${cx - 4} ${cy} h8 `;
  pattern.append(el('path', { d: sign(7, 7) + sign(21, 21), class: 'nl-sign-mark' }));
  return pattern;
}

function drawAxis() {
  const { lo, hi, x, unit } = view;
  const axis = el('g', { class: 'nl-axis' });
  axis.append(el('line', { x1: 8, y1: LINE_Y, x2: view.width - 8, y2: LINE_Y, class: 'nl-line' }));
  axis.append(el('path', { d: `M4 ${LINE_Y} l12 -8 v16 z`, class: 'nl-arrow' }));
  axis.append(el('path', { d: `M${view.width - 4} ${LINE_Y} l-12 -8 v16 z`, class: 'nl-arrow' }));
  // If even the trimmed line is too tight, fall back to every 2nd or 5th number.
  const { labels } = numberLineLabels(lo, hi, unit, spacingNeeded(lo, hi));
  for (let n = lo; n <= hi; n++) {
    const size = n === 0 ? 18 : n % 5 === 0 ? 13 : 8;
    axis.append(el('line', {
      x1: x(n), y1: LINE_Y - size, x2: x(n), y2: LINE_Y + size,
      class: `nl-tick${n % 5 === 0 ? ' big' : ''}${n === 0 ? ' zero' : ''}`,
    }));
  }
  for (const n of labels) {
    const kind = n === problem.a ? ' label-a' : n === problem.b ? ' label-b' : '';
    const major = isMajor(n, lo, hi) ? ' major' : '';
    axis.append(el('text', {
      x: x(n), y: LINE_Y + 36, class: `nl-label${major}${n === 0 ? ' zero' : ''}${kind}`,
    }, show(n)));
  }
  return axis;
}

// The bar between the two numbers: green with + signs when the arrow points left (the answer is
// positive), red with − signs when it points right (the answer is negative).
function drawBar() {
  const { a, b } = problem;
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

// The directed arrow along the top of the bar, from the first number (a) to the second (b).
function drawArrow() {
  const { a, b } = problem;
  const g = el('g', { class: 'nl-arrow-ab' });
  if (a === b) return g;
  const dir = Math.sign(b - a);
  const tip = view.x(b);
  g.append(el('line', { x1: view.x(a), y1: BAR_TOP, x2: tip - dir * 14, y2: BAR_TOP, class: 'nl-ab-shaft' }));
  g.append(el('path', { d: `M${tip} ${BAR_TOP} l${-dir * 18} -10 v20 z`, class: 'nl-ab-head' }));
  g.append(el('line', { x1: view.x(a), y1: BAR_TOP - 10, x2: view.x(a), y2: BAR_TOP + 10, class: 'nl-ab-start' }));
  return g;
}

// A point on the line with a flag above it that shows the number, and a tag beside the flag that
// says whether it is the 1st or 2nd number in the problem. The tag goes on the side away from the
// other number, unless that runs off the edge of the line.
function drawPoint(n, kind, level, order, other) {
  const g = el('g', { class: `nl-point ${kind}` });
  const y = FLAG_Y[level];
  const width = 20 + 15 * show(n).length;
  const x = view.x(n);
  g.append(el('line', { x1: x, y1: y + FLAG_H, x2: x, y2: LINE_Y, class: 'nl-stem' }));
  g.append(el('rect', { x: x - width / 2, y, width, height: FLAG_H, rx: 9, class: 'nl-flag' }));
  g.append(el('text', { x, y: y + 27, class: 'nl-flag-text' }, show(n)));
  g.append(el('circle', { cx: x, cy: LINE_Y, r: 9, class: 'nl-dot' }));
  measure.font = `700 14px ${getComputedStyle(document.body).fontFamily}`;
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

// The slider: a divider inside the bar with a handle to drag. It splits the bar into two pieces.
function drawSlider() {
  const g = el('g', {
    class: `nl-slider${sliderMoved ? ' moved' : ''}`, id: 'slider', tabindex: 0, role: 'slider',
    'aria-label': 'Counting slider', 'aria-valuemin': sliderMin(), 'aria-valuemax': sliderMax(),
    'aria-valuenow': slider, 'aria-valuetext': show(slider),
  });
  const x = view.x(slider);
  const mid = (BAR_TOP + LINE_Y) / 2;
  g.append(el('rect', { x: x - 22, y: BAR_TOP, width: 44, height: LINE_Y - BAR_TOP, class: 'nl-slider-hit' }));
  g.append(el('line', { x1: x, y1: BAR_TOP + 4, x2: x, y2: LINE_Y - 2, class: 'nl-slider-line' }));
  g.append(el('rect', { x: x - 9, y: mid - 17, width: 18, height: 34, rx: 7, class: 'nl-slider-knob' }));
  for (const dy of [-6, 0, 6]) {
    g.append(el('line', { x1: x - 4, y1: mid + dy, x2: x + 4, y2: mid + dy, class: 'nl-slider-grip' }));
  }
  return g;
}

// The slider can sit on either end, so a piece can be 0 long (and a bar 0 or 1 long still has one).
// With the numbers 0 or 1 apart there is nothing to split, so there is no slider and Part 3 asks for
// the distance alone.
const smallGap = () => Math.abs(problem.a - problem.b) <= 1;
const sliderMin = () => Math.min(problem.a, problem.b);
const sliderMax = () => Math.max(problem.a, problem.b);

// The length of each piece, written over the bar (or a box to type it in), once the slider has moved.
function drawPieces() {
  // Keep anything already typed in a piece that is still there (e.g. when the window resizes).
  const typed = new Map([...pieces.querySelectorAll('input')].map((input) => [input.dataset.key, input.value]));
  pieces.replaceChildren();
  updateSum();
  // The pieces appear once the student has moved the slider to split the bar.
  if (stage !== 'solve' || slider === null || !sliderMoved) return;
  const lo = Math.min(problem.a, problem.b);
  const hi = Math.max(problem.a, problem.b);
  const top = (BAR_TOP + LINE_Y) / 2;
  // Two pieces; with the slider on an end, only the piece that isn't 0 long. When both numbers
  // are the same there is a single piece of 0, set just right of the slider so it doesn't cover it.
  const parts = lo === hi ? [[lo, hi]] : [[lo, slider], [slider, hi]].filter(([from, to]) => to > from);
  for (const [from, to] of parts) {
    const length = to - from;
    const left = (view.x(from) + view.x(to)) / 2 + (length > 0 ? 0 : 30);
    let piece;
    if (pieceMode === 'show') {
      piece = document.createElement('span');
      piece.textContent = length;
    } else {
      piece = document.createElement('input');
      Object.assign(piece, { type: 'text', inputMode: 'numeric', maxLength: 2, placeholder: '?' });
      piece.setAttribute('aria-label', `Length from ${show(from)} to ${show(to)}`);
      piece.dataset.length = length;
      piece.dataset.key = `${from},${to}`;
      piece.value = typed.get(piece.dataset.key) ?? '';
      markTyped(piece, length);
    }
    piece.className = 'nl-piece';
    piece.style.left = `${(left / view.width) * 100}%`;
    piece.style.top = `${top}px`;
    pieces.append(piece);
  }
  updateSum();
}

// Colour a typed box green when it matches `expected`, red when it doesn't, plain when empty.
function markTyped(input, expected) {
  const raw = input.value.trim();
  input.classList.toggle('right', raw !== '' && Number(raw) === expected);
  input.classList.toggle('wrong', raw !== '' && Number(raw) !== expected);
}

// Part 3: once the slider has been moved (and, in "Type them in" mode, the piece lengths are typed
// correctly), an addition appears: left piece + right piece = ?. The sum is the distance between
// the numbers, which the student then signs and copies into the answer. With the slider on an end
// there is only one piece: the empty side is filled in as 0 and the student types the other
// piece's length as well as the sum. Part 3 is required: the answer box stays locked until it's right.
let sumKey = '';
let sumDone = false;
let sumParts = [0, 0];
function updateSum() {
  const row = $('sum-row');
  if (!problem) return;
  if (!shownSteps.sum) { row.hidden = true; return; }
  const lo = Math.min(problem.a, problem.b);
  const hi = Math.max(problem.a, problem.b);
  const left = slider - lo;
  const right = hi - slider;
  const single = smallGap();
  const waiting = !single && !sliderMoved;
  const typedRight = [...pieces.querySelectorAll('input')].every((input) => input.classList.contains('right'));
  const ready = stage === 'solve' && (single || waiting || pieceMode === 'show' || typedRight);
  row.hidden = !ready;
  if (!ready) return;
  const key = single ? 'single' : waiting ? 'waiting' : `${left}+${right}`;
  if (key === sumKey) return;
  sumKey = key;
  // Numbers 0 or 1 apart: one box for the distance, no addition.
  row.classList.toggle('nl-sum-single', single);
  $('sum-q-text').textContent = single
    ? 'Find the distance between the two numbers'
    : waiting
      ? 'Move the slider to split the bar into two pieces'
      : 'Add the two pieces to find the distance between the two numbers';
  row.classList.toggle('nl-sum-waiting', waiting);
  $('sum-answer').disabled = waiting;
  $('sum-answer').value = '';
  if (single) {
    sumParts = [hi - lo, 0];
    markSum();
    return;
  }
  // Before the slider moves, the addition waits with empty boxes and nothing filled in.
  if (waiting) {
    sumParts = [0, 0];
    const blank = () => make('input', { type: 'text', disabled: '', placeholder: '?', class: 'nl-sum-wait',
      'aria-label': 'Move the slider to fill this in' });
    $('sum-left').replaceChildren(blank());
    $('sum-right').replaceChildren(blank());
    setStepState('sum-row');
    setNote('sum-note', 'Drag the slider along the bar, or tap the bar where you want to split it. Then add the two pieces.');
    return;
  }
  // New pieces: a new addition with empty boxes.
  sumParts = [left, right];
  const onePiece = left === 0 || right === 0;
  const addend = (n, side) => {
    if (!onePiece) return make('span', {}, String(n));
    if (n === 0) {
      return make('input', { type: 'text', value: '0', readonly: '', tabindex: '-1', class: 'nl-prefilled',
        'aria-label': `The ${side} piece is empty: 0` });
    }
    return make('input', { type: 'text', inputmode: 'numeric', maxlength: '2', placeholder: '?',
      class: 'nl-sum-piece', 'data-length': String(n), 'aria-label': `Length of the ${side} piece` });
  };
  $('sum-left').replaceChildren(addend(left, 'left'));
  $('sum-right').replaceChildren(addend(right, 'right'));
  markSum();
}

function markSum() {
  const input = $('sum-answer');
  const total = sumParts[0] + sumParts[1];
  markTyped(input, total);
  const piece = $('sum-row').querySelector('.nl-sum-piece');
  if (piece) markTyped(piece, Number(piece.dataset.length));
  const done = input.classList.contains('right') && (!piece || piece.classList.contains('right'));
  if (done && !sumDone && stage === 'solve') {
    // Parts 1 to 3 are all right: the answer box and Check unlock, with the answer filled in
    // when the "Final answer" setting says so.
    sumDone = true;
    setSolving(true);
    if (autoFilling()) {
      // Fill in the answer and check it straight away; the student moves on with Next or Enter.
      answer.value = show(problem.difference);
      form.requestSubmit();
    } else {
      setFeedback('That\'s all the steps. Type the answer with its sign, then press Check.');
    }
  }
  // A wrong number gets a hint once it has as many digits as the right one, so it doesn't
  // flash up part-way through typing a two-digit number.
  const wrongNow = (box, expected) => box.classList.contains('wrong') && box.value.trim().length >= String(expected).length;
  if (done) {
    setStepState('sum-row', 'right');
    setNote('sum-note', autoFilling()
      ? `The distance between the two numbers is ${total}. With its sign, the answer is ${show(problem.difference)}.`
      : `The distance between the two numbers is ${total}. Give that distance its sign in the answer box below the number line.`, 'correct');
  } else if (piece && wrongNow(piece, Number(piece.dataset.length))) {
    setStepState('sum-row', 'wrong');
    setNote('sum-note', 'Not quite. Look at the bar again: how long is that piece?', 'try');
  } else if (wrongNow(input, total)) {
    setStepState('sum-row', 'wrong');
    setNote('sum-note', smallGap()
      ? 'Not quite. Count the steps from one number to the other on the number line.'
      : 'Not quite. Add the two pieces again.', 'try');
  } else {
    setStepState('sum-row');
    setNote('sum-note', '');
  }
}
$('sum-row').addEventListener('input', markSum);

function draw() {
  view = makeView(Math.max(280, Math.round(wrap.clientWidth)));
  svg.setAttribute('viewBox', `0 0 ${view.width} ${HEIGHT}`);
  const title = svg.querySelector('title');
  title.textContent = `Number line from ${show(view.lo)} to ${show(view.hi)}. ${show(problem.a)} and `
    + `${show(problem.b)} are marked, with a bar and an arrow from ${show(problem.a)} to ${show(problem.b)}.`;
  const defs = el('defs');
  defs.append(signPattern('nl-plus', true), signPattern('nl-minus', false));
  const solving = stage === 'solve';
  const parts = [title, defs, ...(solving ? [drawBar()] : []), drawAxis(),
    drawPoint(problem.a, 'point-a', 0, '1st number', problem.b),
    drawPoint(problem.b, 'point-b', 1, '2nd number', problem.a)];
  if (solving) parts.push(drawArrow());
  if (solving && slider !== null) parts.push(drawSlider());
  svg.replaceChildren(...parts);
  drawPieces();
}

function moveSlider(to) {
  if (slider === null) return;
  const next = Math.min(sliderMax(), Math.max(sliderMin(), Math.round(to)));
  if (next === slider) return; // it only counts as moved once it reaches a new number
  slider = next;
  sliderMoved = true;
  const focused = document.activeElement?.id === 'slider';
  draw();
  if (focused) $('slider').focus();
}

// Drag the slider, or tap anywhere in the bar to send it there. It snaps to whole numbers.
let dragging = false;
const pointerToNumber = (event) => {
  const rect = svg.getBoundingClientRect();
  return view.n(((event.clientX - rect.left) / rect.width) * view.width);
};
svg.addEventListener('pointerdown', (event) => {
  if (stage !== 'solve' || !event.target.closest('.nl-bar, .nl-slider')) return;
  dragging = true;
  svg.setPointerCapture(event.pointerId);
  moveSlider(pointerToNumber(event));
  $('slider').focus();
  event.preventDefault();
});
svg.addEventListener('pointermove', (event) => { if (dragging) moveSlider(pointerToNumber(event)); });
svg.addEventListener('pointerup', () => { dragging = false; });
svg.addEventListener('pointercancel', () => { dragging = false; });
svg.addEventListener('keydown', (event) => {
  if (event.target.id !== 'slider') return;
  const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[event.key];
  if (step) {
    moveSlider(slider + step);
    event.preventDefault();
  }
});

// Typed piece lengths are marked right or wrong as the student types.
pieces.addEventListener('input', (event) => {
  markTyped(event.target, Number(event.target.dataset.length));
  updateSum();
});

for (const radio of document.querySelectorAll('input[name="piece-mode"]')) {
  radio.checked = radio.value === pieceMode;
  radio.addEventListener('change', () => {
    pieceMode = radio.value;
    localStorage.setItem('nl-piece-mode', pieceMode);
    if (problem) drawPieces();
  });
}

function loadAllowedTypes() {
  try {
    const saved = JSON.parse(localStorage.getItem('nl-problem-types'));
    const known = Array.isArray(saved) ? saved.filter((type) => type in SUBTRACTION_TYPES) : [];
    if (known.length) return known;
  } catch { /* fall back to all four */ }
  return Object.keys(SUBTRACTION_TYPES);
}

const typeBoxes = [...document.querySelectorAll('input[name="problem-type"]')];
for (const box of typeBoxes) {
  box.checked = allowedTypes.includes(box.value);
  box.addEventListener('change', () => {
    const checked = typeBoxes.filter((b) => b.checked).map((b) => b.value);
    if (!checked.length) { box.checked = true; return; } // keep at least one
    allowedTypes = checked;
    localStorage.setItem('nl-problem-types', JSON.stringify(allowedTypes));
  });
}

new ResizeObserver(() => {
  if (problem && Math.round(wrap.clientWidth) !== view?.width) draw();
}).observe(wrap);

function setFeedback(text, kind = '') {
  feedback.textContent = text;
  feedback.className = `dot-feedback ${kind}`.trim();
}

function newProblem() {
  problem = integerSubtractionProblem(nextSubtractionType(problem?.type, Math.random, allowedTypes), maxNumber);
  // The slider starts on the first number. Numbers 0 or 1 apart have nothing to split: no slider.
  slider = smallGap() ? null : problem.a;
  sliderMoved = false;
  problemNumber += 1;
  sumKey = '';
  sumDone = false;
  tries = 0;
  current = {
    number: problemNumber, type: problem.type, a: problem.a, b: problem.b, difference: problem.difference,
    answers: [], compareRight: null, signRight: null,
  };
  $('problem-count').textContent = `#${problemNumber}`;
  $('problem-count').setAttribute('aria-label', `Problem ${problemNumber}`);
  $('new-problem').disabled = true;
  $('num-a').textContent = term(problem.a);
  $('num-b').textContent = term(problem.b);
  $('ans-a').textContent = term(problem.a); // the problem again, beside the answer box
  $('ans-b').textContent = term(problem.b);
  answer.value = '';
  setFeedback('');
  startPredictions();
}

const SYMBOL_WORDS = { '<': 'less than', '=': 'equal to', '>': 'greater than' };
// Why each comparison and each sign is right, in the class's own words.
const COMPARE_REASONS = {
  '<': 'Since the first number is farther left on the number line, it is smaller.',
  '>': 'Since the first number is farther right on the number line, it is larger.',
  '=': 'Since both numbers are on the same spot of the number line, they are equal.',
};
const SIGN_REASONS = {
  positive: 'Since we have a larger number − a smaller number, the answer is positive.',
  negative: 'Since we have a smaller number − a larger number, the answer is negative.',
  zero: 'Since we have two numbers that are equal, the answer is neither positive nor negative.',
};

// Each part's card turns green with a ✓ when it's right, and soft red with a ✗ after a wrong try.
function setStepState(id, state = '') {
  $(id).classList.toggle('is-right', state === 'right');
  $(id).classList.toggle('is-wrong', state === 'wrong');
}

function setNote(id, text, kind = '') {
  $(id).textContent = text;
  $(id).className = `nl-note ${kind}`.trim();
}

function setSolving(on) {
  for (const control of [answer, $('flip-sign'), form.querySelector('button[type=submit]')]) control.disabled = !on;
  form.classList.toggle('locked', !on);
}

// Step 2 is shown from the start but greyed out and locked until step 1 is right.
function setStepWaiting(waiting) {
  $('sign-step').classList.toggle('waiting', waiting);
  for (const button of $('sign-step').querySelectorAll('.nl-choice')) button.disabled = waiting;
}

function startPredictions() {
  // Start at the first step that's shown; with neither prediction shown, the bar is there at once.
  stage = shownSteps.compare ? 'compare' : shownSteps.sign ? 'sign' : 'solve';
  $('cmp-a').textContent = show(problem.a);
  $('cmp-b').textContent = show(problem.b);
  $('cmp-box').textContent = '';
  $('cmp-box').classList.remove('filled');
  $('cmp-box').setAttribute('aria-label', 'blank');
  for (const button of document.querySelectorAll('.nl-choice')) {
    button.disabled = false;
    button.classList.remove('chosen', 'wrong');
  }
  setStepWaiting(stage === 'compare');
  setNote('compare-note', '');
  setNote('sign-note', '');
  for (const id of ['compare-step', 'sign-step', 'sum-row', 'final-step']) setStepState(id);
  setSolving(false);
  if (stage === 'solve') {
    startSolving();
  } else {
    draw();
    document.querySelector(`#${STEP_IDS[stage]} .nl-choice`).focus();
  }
}

// Step 1: the comparison must be right before moving on; a wrong pick gets a hint and a retry.
$('compare-step').addEventListener('click', (event) => {
  const button = event.target.closest('.nl-choice');
  if (!button || stage !== 'compare') return;
  const right = compareSymbol(problem.a, problem.b);
  if (current.compareRight === null) current.compareRight = button.dataset.value === right;
  if (button.dataset.value !== right) {
    button.classList.add('wrong');
    button.disabled = true;
    setStepState('compare-step', 'wrong');
    setNote('compare-note', 'Not quite. The number farther to the right on the line is the bigger one.', 'try');
    return;
  }
  for (const other of $('compare-step').querySelectorAll('.nl-choice')) other.disabled = other !== button;
  button.classList.add('chosen');
  setStepState('compare-step', 'right');
  // The right symbol goes into the blank between the two numbers.
  $('cmp-box').textContent = right;
  $('cmp-box').classList.add('filled');
  $('cmp-box').setAttribute('aria-label', SYMBOL_WORDS[right]);
  setNote('compare-note', `Yes! ${show(problem.a)} is ${SYMBOL_WORDS[right]} ${show(problem.b)}. ${COMPARE_REASONS[right]}`, 'correct');
  if (shownSteps.sign) {
    stage = 'sign';
    setStepWaiting(false);
    $('sign-step').querySelector('.nl-choice').focus();
  } else {
    startSolving();
  }
});

// Step 2: any prediction reveals the bar, whose color then shows whether it was right.
$('sign-step').addEventListener('click', (event) => {
  const button = event.target.closest('.nl-choice');
  if (!button || stage !== 'sign') return;
  const right = differenceSign(problem.a, problem.b);
  if (current.signRight === null) current.signRight = button.dataset.value === right; // first pick
  // Like Part 1, a wrong pick gets a hint and another try; the bar appears once it's right.
  if (button.dataset.value !== right) {
    button.classList.add('wrong');
    button.disabled = true;
    setStepState('sign-step', 'wrong');
    setNote('sign-note', shownSteps.compare
      ? `Not quite. Look at step ${stepNumber('compare')}: is the first number larger, smaller, or equal to the second? Try again.`
      : 'Not quite. Is the first number larger, smaller, or equal to the second? Try again.', 'try');
    return;
  }
  for (const other of $('sign-step').querySelectorAll('.nl-choice')) other.disabled = other !== button;
  button.classList.add('chosen');
  setStepState('sign-step', 'right');
  setNote('sign-note', `You're right! ${SIGN_REASONS[right]}`, 'correct');
  startSolving();
});

// Once the shown predictions are right, the bar appears. With the sum step shown, the answer
// box waits for it; without it, the answer box opens straight away.
function startSolving() {
  stage = 'solve';
  draw();
  if (shownSteps.sum) {
    const n = stepNumber('sum');
    setFeedback(smallGap()
      ? `Now find the distance between the numbers in step ${n} to unlock the answer.`
      : pieceMode === 'type'
        ? `Now move the slider to split the bar, type the length of each piece, then add them in step ${n} to unlock the answer.`
        : `Now move the slider to split the bar, then add the pieces in step ${n} to unlock the answer.`);
  } else {
    setSolving(true);
    setFeedback('Use the bar to find the answer. Type it with its sign, then press Check.');
    answer.focus();
  }
}

// Phone number pads often have no minus key, so the ± button flips the sign of the answer.
$('flip-sign').addEventListener('click', () => {
  const raw = answer.value.trim();
  answer.value = /^[-−]/.test(raw) ? raw.slice(1) : `−${raw.replace(/^\+/, '')}`;
  answer.focus();
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  // A leading + is fine on a positive answer: +9 counts the same as 9.
  const raw = answer.value.trim().replace(/^[−–]/, '-').replace(/^\+/, '');
  if (!/^-?\d+$/.test(raw)) {
    setFeedback('Type a whole number (use − for a negative), then press Check.', 'try');
    answer.focus();
    return;
  }
  const right = Number(raw) === problem.difference;
  tries += 1;
  $('new-problem').disabled = false; // answered at least once, so the student may move on
  current.answers.push(Number(raw));
  if (tries === 1) records.push(current);
  showTally();
  setStepState('final-step', right ? 'right' : 'wrong');
  if (right) {
    setFeedback(`Great job! ${term(problem.a)} − ${term(problem.b)} = ${show(problem.difference)}. `
      + `Press Enter or ${sessionDone() ? 'See summary' : 'Next problem'} when you're ready.`, 'correct');
    answer.disabled = true;
    form.querySelector('button[type=submit]').disabled = true;
    $('new-problem').focus();
  } else {
    setFeedback('Not quite. Look at the bar and the arrow, then try once more, or go on to the next problem.', 'try');
    answer.select();
  }
});

$('new-problem').addEventListener('click', () => (sessionDone() ? showSummary() : newProblem()));
// Once a problem is solved, Enter moves on from anywhere on the page (buttons and boxes
// already handle Enter themselves).
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || $('practice').hidden || $('new-problem').disabled || !answer.disabled) return;
  if (event.target.closest?.('button, input, select, textarea, summary')) return;
  event.preventDefault();
  $('new-problem').click();
});

// The live score under the line: points out of problems answered, the first-try streak, and the
// score for each set-up.
function showTally() {
  const all = summarizeProblems(records);
  $('score').textContent = formatScore(all.points);
  $('score-out').textContent = `/ ${all.answered}`;
  $('score-pct').textContent = all.percent === null ? '' : `(${all.percent}%)`;
  const streakBox = $('streak');
  streakBox.hidden = all.streak < 2;
  streakBox.textContent = `🔥 ${all.streak} in a row`;
  streakBox.classList.toggle('milestone', [3, 5, 10].includes(all.streak) || (all.streak > 10 && all.streak % 5 === 0));
  streakBox.title = all.bestStreak >= 2 ? `Best streak: ${all.bestStreak}` : '';
  $('finish').disabled = !records.length;
  const byType = summariesByType();
  $('breakdown').replaceChildren(...Object.entries(TYPE_LABELS).map(([type, label]) => {
    const t = byType[type];
    return tableRow(t.answered
      ? [label, t.answered, `${formatScore(t.points)} (${t.percent}%)`, `${t.firstTry} of ${t.answered}`]
      : [label, 0, '—', '—']);
  }));
  // With a set session length, the last problem's Next button opens the summary instead.
  $('new-problem').textContent = sessionDone() ? 'See summary' : 'Next problem';
}

// After a set-length session's summary, the student may keep going without a set end.
let keepGoing = false;
const sessionDone = () => !keepGoing && sessionLength > 0 && records.length >= sessionLength && tries > 0;

function summariesByType() {
  return Object.fromEntries(Object.keys(TYPE_LABELS).map((type) =>
    [type, summarizeProblems(records.filter((record) => record.type === type))]));
}

// A table row whose first cell is a row header.
function tableRow(cells, className = '') {
  const row = document.createElement('tr');
  if (className) row.className = className;
  for (const [i, content] of cells.entries()) {
    const cell = document.createElement(i ? 'td' : 'th');
    if (!i) cell.scope = 'row';
    cell.append(content instanceof Node ? content : String(content));
    row.append(cell);
  }
  return row;
}

function make(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'class') node.className = value;
    else node.setAttribute(key, value);
  }
  node.append(...children);
  return node;
}

// ---- The setup screen: settings are chosen before a session starts ----

for (const radio of document.querySelectorAll('input[name="session-length"]')) {
  radio.checked = Number(radio.value) === sessionLength;
  radio.addEventListener('change', () => {
    sessionLength = Number(radio.value);
    localStorage.setItem('nl-session-length', String(sessionLength));
  });
}

const showSizeNote = () => {
  $('size-note').textContent = `Both numbers and the answer stay between −${maxNumber} and ${maxNumber}.`;
};
for (const radio of document.querySelectorAll('input[name="number-size"]')) {
  radio.checked = Number(radio.value) === maxNumber;
  radio.addEventListener('change', () => {
    maxNumber = Number(radio.value);
    localStorage.setItem('nl-number-size', String(maxNumber));
    showSizeNote();
  });
}
showSizeNote();

for (const radio of document.querySelectorAll('input[name="parens"]')) {
  radio.checked = radio.value === parenMode;
  radio.addEventListener('change', () => {
    parenMode = radio.value;
    localStorage.setItem('nl-parens', parenMode);
  });
}

for (const radio of document.querySelectorAll('input[name="auto-fill"]')) {
  radio.checked = (radio.value === 'on') === autoFill;
  radio.addEventListener('change', () => {
    autoFill = radio.value === 'on';
    localStorage.setItem('nl-auto-fill', autoFill ? 'on' : 'off');
  });
}

// Show only the chosen steps, numbered in order, and say when the auto-fill setting can't apply.
function applyShownSteps() {
  for (const [step, id] of Object.entries(STEP_IDS)) {
    $(id).hidden = step === 'sum' ? true : !shownSteps[step]; // the sum row shows itself when ready
    if (shownSteps[step]) $(id).querySelector('.nl-step-num').textContent = stepNumber(step);
  }
  document.querySelector('.nl-predict').hidden = !shownSteps.compare && !shownSteps.sign;
  for (const radio of document.querySelectorAll('input[name="auto-fill"]')) radio.disabled = !shownSteps.sum;
  $('auto-fill-note').hidden = shownSteps.sum;
}
for (const box of document.querySelectorAll('input[name="show-step"]')) {
  box.checked = shownSteps[box.value];
  box.addEventListener('change', () => {
    shownSteps = { ...shownSteps, [box.value]: box.checked };
    localStorage.setItem('nl-steps', JSON.stringify(shownSteps));
    applyShownSteps();
  });
}
applyShownSteps();

function showSetup() {
  $('summary').hidden = true;
  $('practice').hidden = true;
  $('setup').hidden = false;
  $('setup').scrollIntoView({ block: 'start' });
  $('setup-title').focus();
}

// ---- The session summary ----

const STEP_NAMES = { compare: 'compare', sign: 'sign', sum: 'add the pieces' };
const stepsText = () => {
  const shown = Object.keys(STEP_IDS).filter((s) => shownSteps[s]);
  return shown.length ? `steps: ${shown.map((s) => STEP_NAMES[s]).join(', ')}` : 'no guided steps';
};

const problemText = (r) => `${term(r.a)} − ${term(r.b)}`;
const resultText = (r) => {
  const solvedOn = r.answers.indexOf(r.difference) + 1;
  if (solvedOn === 1) return '✓ First try';
  if (solvedOn) return `✓ Try ${solvedOn}`;
  return '✗ Not solved';
};
const outOf = (count, total) => (total ? `${count} of ${total} (${Math.round((100 * count) / total)}%)` : '—');

// The headline numbers for a set of problems, as label/value tiles.
function statTiles(s) {
  const tiles = [
    ['Problems answered', s.answered],
    ['Score', s.answered ? `${formatScore(s.points)} / ${s.answered} (${s.percent}%)` : '—'],
    ['Right on the first try', outOf(s.firstTry, s.answered)],
    ['Best streak', s.answered ? `${s.bestStreak} in a row` : '—'],
    ['Average tries', s.answered ? formatScore(s.averageTries) : '—'],
    // The prediction steps count only problems where they were shown (first pick right).
    ...(s.compareAsked ? [['Compare: first pick', outOf(s.compareRight, s.compareAsked)]] : []),
    ...(s.signAsked ? [['Sign: first pick', outOf(s.signRight, s.signAsked)]] : []),
  ];
  return make('dl', { class: 'nl-stats' }, ...tiles.map(([label, value]) =>
    make('div', { class: 'nl-stat' }, make('dt', {}, label), make('dd', {}, String(value)))));
}

// Problems with what the student entered beside the right answer. Missed ones are highlighted.
function problemTable(list) {
  const head = make('thead', {}, make('tr', {},
    ...['#', 'Problem', 'Their answer(s)', 'Correct answer', 'Result'].map((h) => make('th', { scope: 'col' }, h))));
  const body = make('tbody', {}, ...list.map((r) => tableRow([
    `#${r.number}`, problemText(r), r.answers.map(show).join(', '), show(r.difference), resultText(r),
  ], r.answers[0] === r.difference ? '' : 'missed')));
  return make('div', { class: 'nl-table-wrap' }, make('table', { class: 'nl-problems' }, head, body));
}

function showSummary() {
  const elapsed = Date.now() - sessionStart;
  const all = summarizeProblems(records);
  const byType = summariesByType();
  const weakest = weakestType(byType);
  const date = new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const types = allowedTypes.length === Object.keys(TYPE_LABELS).length
    ? 'all problem types' : allowedTypes.map((type) => TYPE_LABELS[type]).join(', ');
  $('summary-meta').textContent = `${date} · ${formatDuration(elapsed)} · ${all.answered} problem${all.answered === 1 ? '' : 's'}`
    + ` · numbers within ${maxNumber} · ${types} · ${stepsText()}`;
  $('overall-stats').replaceChildren(statTiles(all));
  $('missed-list').replaceChildren(all.missed.length
    ? problemTable(all.missed)
    : make('p', { class: 'nl-none' }, 'No missed problems. Every one was right on the first try!'));

  // One row per set-up to compare them, then a section for each to drill into.
  const typeRows = Object.entries(TYPE_LABELS).map(([type, label]) => {
    const t = byType[type];
    const name = t.answered
      ? make('button', { type: 'button', class: 'nl-type-link', 'data-type': type }, label)
      : make('span', {}, label);
    const cell = make('span', { class: 'nl-type-name' }, name);
    if (type === weakest) cell.append(make('span', { class: 'nl-flag' }, 'Practice this one'));
    return tableRow(t.answered
      ? [cell, t.answered, `${t.percent}%`, `${t.firstTry} of ${t.answered}`, t.bestStreak, formatScore(t.averageTries),
        t.compareAsked ? `${t.compareRight} of ${t.compareAsked}` : '—', t.signAsked ? `${t.signRight} of ${t.signAsked}` : '—']
      : [cell, 0, '—', '—', '—', '—', '—', '—'], type === weakest ? 'weakest' : '');
  });
  const typeTable = make('div', { class: 'nl-table-wrap' }, make('table', { class: 'nl-type-table' },
    make('thead', {}, make('tr', {}, ...['Type', 'Answered', 'Score', 'First try', 'Best streak', 'Avg. tries', 'Compare', 'Sign']
      .map((h) => make('th', { scope: 'col' }, h)))),
    make('tbody', {}, ...typeRows)));
  const drills = Object.entries(TYPE_LABELS).filter(([type]) => byType[type].answered).map(([type, label]) => {
    const t = byType[type];
    const heading = make('summary', {}, make('strong', {}, label),
      ` · ${t.answered} problem${t.answered === 1 ? '' : 's'} · ${t.percent}%`);
    if (type === weakest) heading.append(make('span', { class: 'nl-flag' }, 'Practice this one'));
    return make('details', { class: 'nl-drill', id: `drill-${type}` }, heading, statTiles(t),
      make('h4', {}, 'Every problem'), problemTable(records.filter((r) => r.type === type)));
  });
  $('type-summary').replaceChildren(typeTable, ...drills);

  $('practice').hidden = true;
  $('summary').hidden = false;
  $('summary').scrollIntoView({ block: 'start' });
  $('summary-title').focus();
}

// Tapping a set-up in the table opens its section.
$('type-summary').addEventListener('click', (event) => {
  const link = event.target.closest('.nl-type-link');
  if (!link) return;
  const drill = $(`drill-${link.dataset.type}`);
  drill.open = true;
  drill.scrollIntoView({ block: 'start', behavior: 'smooth' });
});

$('finish').addEventListener('click', showSummary);

$('back-to-practice').addEventListener('click', () => {
  $('summary').hidden = true;
  $('practice').hidden = false;
  if (sessionDone()) {
    keepGoing = true;
    newProblem();
    showTally();
  }
  wrap.scrollIntoView({ block: 'center' });
});

function startSession() {
  records = [];
  keepGoing = false;
  problemNumber = 0;
  problem = undefined;
  sessionStart = Date.now();
  $('summary').hidden = true;
  $('setup').hidden = true;
  $('practice').hidden = false;
  newProblem();
  showTally();
  $('practice').scrollIntoView({ block: 'start' });
}
$('new-session').addEventListener('click', showSetup);
$('start-session').addEventListener('click', startSession);

// Printing shows every set-up's problems, so open them all, then put them back.
$('print-summary').addEventListener('click', () => window.print());
let closedForPrint = [];
window.addEventListener('beforeprint', () => {
  closedForPrint = [...document.querySelectorAll('.nl-drill:not([open])')];
  for (const drill of closedForPrint) drill.open = true;
});
window.addEventListener('afterprint', () => {
  for (const drill of closedForPrint) drill.open = false;
});

showTally();
