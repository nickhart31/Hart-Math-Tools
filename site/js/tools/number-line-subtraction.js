import { integerSubtractionProblem, nextSubtractionType } from '../lib/math.js';

const MAX = 20;
const SVG_NS = 'http://www.w3.org/2000/svg';
// Geometry in SVG units (the viewBox is 1000 x 200 and scales to fit the screen).
const LEFT = 40;
const RIGHT = 960;
const LINE_Y = 140;
const x = (n) => LEFT + ((n + MAX) * (RIGHT - LEFT)) / (2 * MAX);

// Numbers are shown with a true minus sign; a negative number being subtracted goes in brackets.
const show = (n) => (n < 0 ? `−${-n}` : String(n));
const showSubtrahend = (n) => (n < 0 ? `(${show(n)})` : show(n));
const TYPE_NAMES = {
  'positive-positive': 'Positive − positive',
  'negative-positive': 'Negative − positive',
  'positive-negative': 'Positive − negative',
  'negative-negative': 'Negative − negative',
};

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

// The bare line: arrow ends and a tick at every whole number, longer at multiples of 5.
// Wide screens label the even numbers; small screens label the multiples of 5 instead.
// Multiples of 10 are labelled on both and stressed.
function drawAxis() {
  const axis = el('g', { class: 'nl-axis' });
  axis.append(el('line', { x1: LEFT - 25, y1: LINE_Y, x2: RIGHT + 25, y2: LINE_Y, class: 'nl-line' }));
  axis.append(el('path', { d: `M${LEFT - 32} ${LINE_Y} l12 -8 v16 z`, class: 'nl-arrow' }));
  axis.append(el('path', { d: `M${RIGHT + 32} ${LINE_Y} l-12 -8 v16 z`, class: 'nl-arrow' }));
  for (let n = -MAX; n <= MAX; n++) {
    const big = n % 5 === 0;
    const size = n === 0 ? 20 : big ? 14 : 8;
    axis.append(el('line', {
      x1: x(n), y1: LINE_Y - size, x2: x(n), y2: LINE_Y + size,
      class: `nl-tick${big ? ' big' : ''}${n === 0 ? ' zero' : ''}`,
    }));
    const kind = n % 10 === 0 ? 'major' : n % 2 === 0 ? 'even' : big ? 'odd-five' : null;
    if (kind) {
      axis.append(el('text', {
        x: x(n), y: LINE_Y + 46, id: `label-${n}`,
        class: `nl-label ${kind}${n === 0 ? ' zero' : ''}`,
      }, show(n)));
    }
  }
  return axis;
}

// A point on the line with a flag above it that shows the number.
// `level` 0 puts the flag higher, 1 lower, so two flags never cover each other.
function drawPoint(n, kind, level) {
  const g = el('g', { class: `nl-point ${kind}` });
  const flagY = level === 0 ? 8 : 62;
  const width = 22 + 17 * show(n).length;
  g.append(el('line', { x1: x(n), y1: flagY + 40, x2: x(n), y2: LINE_Y, class: 'nl-stem' }));
  g.append(el('rect', { x: x(n) - width / 2, y: flagY, width, height: 40, rx: 10, class: 'nl-flag' }));
  g.append(el('text', { x: x(n), y: flagY + 29, class: 'nl-flag-text' }, show(n)));
  g.append(el('circle', { cx: x(n), cy: LINE_Y, r: 10, class: 'nl-dot' }));
  return g;
}

// A directed arrow just above the line, from the first number (a) to the second (b), so the
// student sees which number comes first and how far apart the two are. None when a equals b.
const ARROW_Y = LINE_Y - 24;
function drawArrow(a, b) {
  const g = el('g', { class: 'nl-arrow-ab' });
  if (a === b) return g;
  const dir = Math.sign(b - a);
  const tip = x(b) - dir * 4;
  g.append(el('line', { x1: x(a), y1: ARROW_Y, x2: tip - dir * 14, y2: ARROW_Y, class: 'nl-ab-shaft' }));
  g.append(el('path', { d: `M${tip} ${ARROW_Y} l${-dir * 18} -10 v20 z`, class: 'nl-ab-head' }));
  g.append(el('line', { x1: x(a), y1: ARROW_Y - 10, x2: x(a), y2: ARROW_Y + 10, class: 'nl-ab-start' }));
  return g;
}

function drawLine() {
  const title = svg.querySelector('title');
  title.textContent = `Number line from −${MAX} to ${MAX}. ${show(problem.a)} and ${show(problem.b)} are marked, with an arrow from ${show(problem.a)} to ${show(problem.b)}.`;
  svg.replaceChildren(
    title, drawAxis(), drawPoint(problem.a, 'point-a', 0), drawPoint(problem.b, 'point-b', 1),
    drawArrow(problem.a, problem.b),
  );
  $(`label-${problem.a}`)?.classList.add('label-a');
  $(`label-${problem.b}`)?.classList.add('label-b');
}

function setFeedback(text, kind = '') {
  feedback.textContent = text;
  feedback.className = `dot-feedback ${kind}`.trim();
}

function newProblem() {
  problem = integerSubtractionProblem(nextSubtractionType(problem?.type), MAX);
  $('problem-type').textContent = TYPE_NAMES[problem.type];
  $('num-a').textContent = show(problem.a);
  $('num-b').textContent = showSubtrahend(problem.b);
  drawLine();
  answer.value = '';
  answer.disabled = false;
  form.querySelector('button[type=submit]').disabled = false;
  setFeedback('');
  answer.focus();
}

// Phone number pads often have no minus key, so the ± button flips the sign of the answer.
$('flip-sign').addEventListener('click', () => {
  const raw = answer.value.trim();
  answer.value = /^[-−]/.test(raw) ? raw.slice(1) : `−${raw}`;
  answer.focus();
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const raw = answer.value.trim().replace(/^[−–]/, '-');
  if (!/^-?\d+$/.test(raw)) {
    setFeedback('Type a whole number (use − for a negative), then press Check.', 'try');
    answer.focus();
    return;
  }
  if (Number(raw) === problem.difference) {
    setFeedback(`Great job! ${show(problem.a)} − ${showSubtrahend(problem.b)} = ${show(problem.difference)}`, 'correct');
    answer.disabled = true;
    form.querySelector('button[type=submit]').disabled = true;
    $('new-problem').focus();
  } else {
    setFeedback('Not quite. Look at the two numbers on the line and try once more.', 'try');
    answer.select();
  }
});

$('new-problem').addEventListener('click', newProblem);

newProblem();
