// The Sieve of Eratosthenes page: draws the chart and walks the student through each step.
import {
  LAST, PRIMES, SIEVE_PRIMES, newSieve, stepList, stepIndex, instructions, hint, clickNumber, finishStep, highlightRest,
} from './sieve.js';

const $ = (id) => document.getElementById(id);
const grid = $('grid');
const feedback = $('feedback');
const hintBox = $('hint');
const doneBtn = $('done');
const restBtn = $('rest');
const hintBtn = $('hint-btn');

const STEPS = stepList();
let s = newSieve();
let hintLevel = 0;
let currentIndex = 0; // the step the hint and pointer belong to
const cells = [];

for (let n = 1; n <= LAST; n++) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'sv-cell';
  b.textContent = n;
  b.dataset.n = n;
  grid.append(b);
  cells[n] = b;
}

grid.addEventListener('click', (e) => {
  const b = e.target.closest('.sv-cell');
  if (!b) return;
  const n = Number(b.dataset.n);
  const res = clickNumber(s, n);
  if (!res.ok) {
    mistake(res.message, [n]);
    return;
  }
  if (res.changed) {
    b.classList.remove('just');
    void b.offsetWidth; // restart the pop
    b.classList.add('just');
  }
  clearPoint();
  if (res.message) say(res.message, 'correct');
  else say('', '');
  if (stepIndex(s.step) !== currentIndex) moveOn();
  draw();
});

doneBtn.addEventListener('click', () => {
  const res = finishStep(s);
  if (!res.ok) {
    mistake(res.message, []);
    return;
  }
  say(res.message, 'correct');
  moveOn();
  draw();
});

restBtn.addEventListener('click', () => {
  const added = highlightRest(s);
  added.forEach((n, i) => setTimeout(() => cells[n].classList.add('just'), i * 30));
  say('', '');
  moveOn();
  draw();
});

hintBtn.addEventListener('click', () => {
  hintLevel = Math.min(hintLevel + 1, 2);
  showHint();
});

$('restart').addEventListener('click', () => {
  s = newSieve();
  say('', '');
  moveOn();
  draw();
});


function moveOn() {
  currentIndex = stepIndex(s.step);
  hintLevel = 0;
  hintBox.textContent = '';
  clearPoint();
}

function mistake(message, numbers) {
  say(`${message} Try again.`, 'try');
  for (const n of numbers) {
    const c = cells[n];
    c.classList.remove('wrong');
    void c.offsetWidth;
    c.classList.add('wrong');
    setTimeout(() => c.classList.remove('wrong'), 900);
  }
  hintLevel = Math.max(hintLevel, 1);
  showHint();
}

function showHint() {
  const h = hint(s, hintLevel);
  hintBox.textContent = h.text;
  clearPoint();
  if (h.point) cells[h.point].classList.add('point');
}

function clearPoint() {
  for (const c of grid.querySelectorAll('.point')) c.classList.remove('point');
}

function say(text, kind) {
  feedback.textContent = text;
  feedback.className = `sv-feedback ${kind}`;
}

function stepTitle() {
  const { kind, p } = s.step;
  const i = stepIndex(s.step);
  if (kind === 'done') return 'All done';
  const name = kind === 'one' ? 'Cross out 1'
    : kind === 'find' ? 'Find the next prime'
    : kind === 'cross' ? `Cross out the multiples of ${p}`
    : 'Every number left is prime';
  return `Step ${i + 1} of ${STEPS.length}: ${name}`;
}

function draw() {
  const now = stepIndex(s.step);
  $('steps').replaceChildren(...STEPS.map((t, i) => {
    const li = document.createElement('li');
    li.textContent = t.label;
    if (i < now) li.className = 'done';
    else if (i === now) { li.className = 'current'; li.setAttribute('aria-current', 'step'); }
    return li;
  }));
  $('step-name').textContent = stepTitle();
  $('instructions').textContent = instructions(s);

  for (let n = 1; n <= LAST; n++) {
    const c = cells[n];
    const by = s.crossed.get(n);
    c.classList.toggle('crossed', by !== undefined);
    for (const k of [1, ...SIEVE_PRIMES]) c.classList.toggle(`by-${k}`, by === k);
    c.classList.toggle('prime', s.primes.has(n));
    const state = by !== undefined ? 'crossed out' : s.primes.has(n) ? 'prime' : '';
    c.setAttribute('aria-label', state ? `${n}, ${state}` : String(n));
  }

  const used = [...new Set(s.crossed.values())].sort((a, b) => a - b);
  const legend = [];
  if (s.primes.size) legend.push('<span><i class="g"></i>prime</span>');
  for (const k of used) {
    legend.push(`<span class="by-${k}" style="--x: var(--sv-c${k})"><i class="x">✕</i>${k === 1 ? 'not prime' : `multiple of ${k}`}</span>`);
  }
  $('legend').innerHTML = legend.join('');

  const kind = s.step.kind;
  doneBtn.hidden = kind !== 'cross';
  if (kind === 'cross') doneBtn.textContent = `Done with ${s.step.p}s`;
  restBtn.hidden = kind !== 'rest';
  hintBtn.hidden = kind === 'done';
  feedback.hidden = kind === 'done';
  hintBox.hidden = kind === 'done';

  const done = kind === 'done';
  $('summary').hidden = !done;
  if (done) {
    $('summary-count').textContent = `There are ${PRIMES.length} prime numbers from 1 to 100:`;
    $('prime-list').textContent = PRIMES.join(', ');
    $('summary-mistakes').textContent = s.mistakes === 0
      ? 'You did it with no mistakes!'
      : `You fixed ${s.mistakes} ${s.mistakes === 1 ? 'mistake' : 'mistakes'} along the way.`;
  }
}

draw();
