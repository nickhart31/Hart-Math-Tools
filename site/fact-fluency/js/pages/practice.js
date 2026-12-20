// The practice page: one problem at a time from the chosen mode, one check each. A wrong answer
// shows the correct one. Every check is counted under its own operation.
import { MODES, OPS, modeById, makeProblem, pickOp, equationParts, factText, parseAnswer, show } from '../lib/facts.js';
import { loadSettings, loadScores, recordAnswer } from '../lib/store.js';
import { $, make, fillScoreTable, settingsSummary } from '../shared/ui.js';

const mode = modeById(new URLSearchParams(location.search).get('mode'));
const settings = loadSettings();
const session = { done: 0, right: 0 };
let number = 0;
let problem = null;
let answered = false;
let input;

document.title = `${mode.name} · Fact Fluency · Hart Math Tools`;
$('mode-title').textContent = mode.name;
$('tabs').replaceChildren(...MODES.map((m) => make('a', {
  class: 'ff-tab', href: `practice.html?mode=${m.id}`, title: m.name,
  ...(m.id === mode.id ? { 'aria-current': 'page' } : {}),
}, m.ops.map((op) => OPS[op].symbol).join(' '))));
$('settings-summary').textContent = settingsSummary(settings);
$('flip-sign').hidden = !settings.negatives;

function showScores() {
  $('session-score').textContent = `${session.right} / ${session.done}`;
  fillScoreTable($('scores'), loadScores(), mode.ops, `${mode.name} total`);
}

function showProblem() {
  const parts = equationParts(problem);
  input = make('input', { id: 'answer', type: 'text', inputmode: settings.negatives ? 'text' : 'numeric',
    maxlength: '5', placeholder: '?', 'aria-label': problem.missing === 'result' ? 'Answer' : 'The missing number' });
  const piece = (text, cls) => (text === '☐' ? input : make('span', { class: cls }, text));
  $('equation').replaceChildren(piece(parts[0], 'num'), make('span', { class: 'op', 'aria-hidden': 'true' }, parts[1]),
    piece(parts[2], 'num'), make('span', { class: 'op', 'aria-hidden': 'true' }, '='), piece(parts[3], 'num'));
  $('op-label').textContent = OPS[problem.op].name;
}

function setFeedback(text, kind = '') {
  $('feedback').textContent = text;
  $('feedback').className = `dot-feedback ${kind}`.trim();
}

function next() {
  number += 1;
  answered = false;
  problem = makeProblem(pickOp(mode.ops), settings, Math.random, problem);
  $('problem-count').textContent = `#${number}`;
  $('problem-count').setAttribute('aria-label', `Problem ${number}`);
  showProblem();
  setFeedback('');
  $('fact').textContent = '';
  $('check').disabled = false;
  $('next').disabled = true;
  $('flip-sign').disabled = false;
  showScores();
  input.focus();
}

$('flip-sign').addEventListener('click', () => {
  const raw = input.value.trim();
  input.value = /^[-−]/.test(raw) ? raw.slice(1) : `−${raw.replace(/^\+/, '')}`;
  input.focus();
});

$('answer-form').addEventListener('submit', (event) => {
  event.preventDefault();
  if (answered) return;
  const value = parseAnswer(input.value);
  if (value === null) {
    setFeedback(settings.negatives ? 'Type a whole number (use − or ± for a negative).' : 'Type a whole number.', 'try');
    input.focus();
    return;
  }
  answered = true;
  const right = value === problem.answer;
  recordAnswer(problem.op, right);
  session.done += 1;
  if (right) session.right += 1;
  input.disabled = true;
  input.classList.add(right ? 'right' : 'wrong');
  setFeedback(right ? 'Correct!' : `Not quite. The correct answer is ${show(problem.answer)}.`, right ? 'correct' : 'try');
  $('fact').textContent = factText(problem);
  $('check').disabled = true;
  $('flip-sign').disabled = true;
  $('next').disabled = false;
  showScores();
  $('next').focus();
});

$('next').addEventListener('click', next);
// Once a problem is checked, Enter moves on.
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || !answered) return;
  if (event.target.closest?.('button, a')) return;
  event.preventDefault();
  next();
});

next();
