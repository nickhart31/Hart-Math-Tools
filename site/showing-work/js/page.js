// The Showing Work page: the settings, the board and the buttons. The rules are in work.js.
import { makeEquation, readChoices, canCancel } from '../../equation-steps/js/make.js';
import { equationForm } from '../../equation-steps/js/form.js';
import { VERDICTS } from '../../equation-steps/js/equations.js';
import { createWorkBoard } from '../../js/lib/work-board.js';
import { MOVES, newWork, chooseMove, togglePick, setValue, submit, review, fix, undo, setMode, conclude } from './work.js';
import { boardLines } from './view.js';

const $ = (id) => document.getElementById(id);
const MODES = [
  { id: 'step', label: 'After each step' },
  { id: 'end', label: 'Only at the end' },
];

const KEY = 'sw-settings';
const settings = { ...readChoices(), mode: 'step' };
try {
  const saved = JSON.parse(localStorage.getItem(KEY)) || {};
  Object.assign(settings, readChoices(saved));
  if (MODES.some((m) => m.id === saved.mode)) settings.mode = saved.mode;
} catch { /* nothing saved, or private mode */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* private mode */ } };

let eq;
let work;

const board = createWorkBoard($('board'), {
  input: (id, value) => setValue(work, id, value),
  pick: (id) => { togglePick(work, id); render(); },
  submit: () => act(submit),
});

function render() {
  board.render(boardLines(work));
  const { phase } = work;
  $('msg').textContent = work.msg;
  $('msg').dataset.tone = work.tone;
  $('moves').hidden = phase !== 'pick';
  // Offered whenever the variable can cancel out, so the buttons don't give the answer away.
  $('verdicts').hidden = phase !== 'pick' || !canCancel(settings);
  $('solve-for').textContent = work.v;
  $('submit').hidden = !['combine', 'place', 'result'].includes(phase);
  $('submit').textContent = work.mode === 'step' && phase !== 'combine' ? 'Check this step' : 'Next';
  $('review').hidden = !(work.mode === 'end' && phase === 'pick');
  $('fix').hidden = phase !== 'review';
  $('undo').hidden = phase === 'review' || (phase === 'pick' && work.lines.length === 1);
}

// Does something to the work, then puts the keyboard where the student needs it next.
function act(fn, ...args) {
  const typing = document.activeElement?.id;
  fn(work, ...args);
  render();
  const stay = work.tone === 'err' && !work.bad.length && document.getElementById(typing);
  if (stay) stay.focus({ preventScroll: true });
  else if (!board.focus()) {
    ({ pick: $('moves').firstElementChild, review: $('fix'), solved: $('new') })[work.phase]?.focus({ preventScroll: true });
  }
  $('controls').scrollIntoView({ block: 'nearest' });
}

function start() {
  work = newWork(eq, settings.mode);
  render();
}
function newProblem() {
  eq = makeEquation(settings, Math.random, eq?.text);
  start();
}

equationForm($('equation-options'), settings, 'sw', () => { save(); newProblem(); });
for (const item of MODES) {
  const label = document.createElement('label');
  label.className = 'sw-chip';
  const input = document.createElement('input');
  Object.assign(input, { type: 'radio', name: 'mode', value: item.id, checked: item.id === settings.mode });
  input.addEventListener('change', () => { settings.mode = item.id; save(); setMode(work, item.id); render(); });
  label.append(input, item.label);
  $('mode-options').append(label);
}

for (const m of MOVES) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'sw-move';
  button.dataset.move = m.id;
  button.textContent = m.label;
  button.addEventListener('click', () => act(chooseMove, m.id));
  $('moves').append(button);
}
for (const [id, label] of Object.entries(VERDICTS)) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'sw-move sw-verdict';
  button.dataset.verdict = id;
  button.textContent = label;
  button.addEventListener('click', () => act(conclude, id));
  $('verdicts').append(button);
}
$('submit').addEventListener('click', () => act(submit));
$('review').addEventListener('click', () => act(review));
$('fix').addEventListener('click', () => act(fix));
$('undo').addEventListener('click', () => act(undo));
$('restart').addEventListener('click', start);
$('new').addEventListener('click', newProblem);

newProblem();
