import { subtractionProblem } from '../lib/math.js';

const MAX = 20;
const SVG_NS = 'http://www.w3.org/2000/svg';
// Geometry in SVG units (the viewBox is 1000 x 200 and scales to fit the screen).
const LEFT = 40;
const RIGHT = 960;
const LINE_Y = 140;
const x = (n) => LEFT + (n * (RIGHT - LEFT)) / MAX;

const $ = (id) => document.getElementById(id);
const svg = $('number-line');
const form = $('nl-form');
const answer = $('answer');
const feedback = $('feedback');

let problem;

function el(name, attrs, text) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (text !== undefined) node.textContent = text;
  return node;
}

// The bare line: arrow ends, a tick at every whole number, longer ticks at 0, 5, 10, 15, 20.
function drawAxis() {
  const axis = el('g', { class: 'nl-axis' });
  axis.append(el('line', { x1: LEFT - 25, y1: LINE_Y, x2: RIGHT + 25, y2: LINE_Y, class: 'nl-line' }));
  axis.append(el('path', { d: `M${LEFT - 32} ${LINE_Y} l12 -8 v16 z`, class: 'nl-arrow' }));
  axis.append(el('path', { d: `M${RIGHT + 32} ${LINE_Y} l-12 -8 v16 z`, class: 'nl-arrow' }));
  for (let n = 0; n <= MAX; n++) {
    const big = n % 5 === 0;
    axis.append(el('line', {
      x1: x(n), y1: LINE_Y - (big ? 14 : 9), x2: x(n), y2: LINE_Y + (big ? 14 : 9),
      class: big ? 'nl-tick big' : 'nl-tick',
    }));
    axis.append(el('text', { x: x(n), y: LINE_Y + 42, class: 'nl-label', id: `label-${n}` }, n));
  }
  return axis;
}

// A point on the line with a flag above it that shows the number.
// `level` 0 puts the flag higher, 1 lower, so two flags never cover each other.
function drawPoint(n, kind, level) {
  const g = el('g', { class: `nl-point ${kind}` });
  const flagY = level === 0 ? 8 : 62;
  g.append(el('line', { x1: x(n), y1: flagY + 40, x2: x(n), y2: LINE_Y, class: 'nl-stem' }));
  g.append(el('rect', { x: x(n) - 26, y: flagY, width: 52, height: 40, rx: 10, class: 'nl-flag' }));
  g.append(el('text', { x: x(n), y: flagY + 29, class: 'nl-flag-text' }, n));
  g.append(el('circle', { cx: x(n), cy: LINE_Y, r: 12, class: 'nl-dot' }));
  return g;
}

function drawLine() {
  const title = svg.querySelector('title');
  title.textContent = `Number line from 0 to ${MAX}. ${problem.a} and ${problem.b} are marked.`;
  svg.replaceChildren(title, drawAxis(), drawPoint(problem.a, 'point-a', 0), drawPoint(problem.b, 'point-b', 1));
  $(`label-${problem.a}`).classList.add('label-a');
  $(`label-${problem.b}`).classList.add('label-b');
}

function setFeedback(text, kind = '') {
  feedback.textContent = text;
  feedback.className = `dot-feedback ${kind}`.trim();
}

function newProblem() {
  problem = subtractionProblem(MAX);
  $('num-a').textContent = problem.a;
  $('num-b').textContent = problem.b;
  drawLine();
  answer.value = '';
  answer.disabled = false;
  form.querySelector('button').disabled = false;
  setFeedback('');
  answer.focus();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const raw = answer.value.trim();
  if (!/^\d+$/.test(raw)) {
    setFeedback('Type a whole number, then press Check.', 'try');
    answer.focus();
    return;
  }
  if (Number(raw) === problem.difference) {
    setFeedback(`Great job! ${problem.a} − ${problem.b} = ${problem.difference}`, 'correct');
    answer.disabled = true;
    form.querySelector('button').disabled = true;
    $('new-problem').focus();
  } else {
    setFeedback('Not quite. Look at the two numbers on the line and try once more.', 'try');
    answer.select();
  }
});

$('new-problem').addEventListener('click', newProblem);

newProblem();
