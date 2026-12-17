import { additionProblem, dotRows } from '../lib/math.js';

const MAX = 20;
const $ = (id) => document.getElementById(id);
const form = $('dot-form');
const answer = $('answer');
const feedback = $('feedback');

let problem;
let counted = 0;

// Draw `n` dots in rows of five, so groups of 5 and 10 are easy to see.
function drawDots(container, n, label) {
  container.replaceChildren();
  container.setAttribute('aria-label', `${n} ${label} dot${n === 1 ? '' : 's'}`);
  if (n === 0) {
    const empty = document.createElement('p');
    empty.className = 'dot-empty';
    empty.textContent = 'No dots (zero)';
    container.append(empty);
    return;
  }
  for (const size of dotRows(n)) {
    const row = document.createElement('div');
    row.className = 'dot-row';
    for (let i = 0; i < size; i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'dot';
      dot.setAttribute('aria-label', 'Count this dot');
      row.append(dot);
    }
    container.append(row);
  }
}

function setFeedback(text, kind = '') {
  feedback.textContent = text;
  feedback.className = `dot-feedback ${kind}`.trim();
}

function newProblem() {
  problem = additionProblem(MAX);
  counted = 0;
  $('num-a').textContent = problem.a;
  $('num-b').textContent = problem.b;
  drawDots($('dots-a'), problem.a, 'purple');
  drawDots($('dots-b'), problem.b, 'green');
  answer.value = '';
  answer.disabled = false;
  form.querySelector('button').disabled = false;
  setFeedback('');
  answer.focus();
}

function clearCount() {
  counted = 0;
  for (const dot of document.querySelectorAll('.dot')) {
    dot.classList.remove('counted');
    dot.textContent = '';
    dot.setAttribute('aria-label', 'Count this dot');
  }
}

// Tapping a dot numbers it 1, 2, 3, ... Tapping a counted dot does nothing,
// so a child can't lose their place; "Start counting again" resets.
document.querySelector('.dot-groups').addEventListener('click', (event) => {
  const dot = event.target.closest('.dot');
  if (!dot || dot.classList.contains('counted')) return;
  counted += 1;
  dot.classList.add('counted');
  dot.textContent = counted;
  dot.setAttribute('aria-label', `Dot number ${counted}`);
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const raw = answer.value.trim();
  if (!/^\d+$/.test(raw)) {
    setFeedback('Type a whole number, then press Check.', 'try');
    answer.focus();
    return;
  }
  if (Number(raw) === problem.sum) {
    setFeedback(`Great job! ${problem.a} + ${problem.b} = ${problem.sum}`, 'correct');
    answer.disabled = true;
    form.querySelector('button').disabled = true;
    $('new-problem').focus();
  } else {
    setFeedback('Not quite. Count all the dots again and try once more.', 'try');
    answer.select();
  }
});

$('new-problem').addEventListener('click', newProblem);
$('clear-count').addEventListener('click', clearCount);

newProblem();
