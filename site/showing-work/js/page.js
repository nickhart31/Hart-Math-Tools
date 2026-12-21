// The Showing Work page: the settings, the board and the buttons. The rules are in work.js.
import { TYPES, LEVELS, makeEquation } from '../../equation-steps/js/equations.js';
import { createWorkBoard } from '../../js/lib/work-board.js';
import { MOVES, newWork, chooseMove, togglePick, setValue, submit, review, fix, undo, setMode } from './work.js';
import { boardLines } from './view.js';

const $ = (id) => document.getElementById(id);
const MODES = [
  { id: 'step', label: 'After each step' },
  { id: 'end', label: 'Only at the end' },
];

const KEY = 'sw-settings';
const settings = { type: 'mixed', level: 'easy', mode: 'step' };
const LISTS = { type: TYPES, level: LEVELS, mode: MODES };
try {
  const saved = JSON.parse(localStorage.getItem(KEY)) || {};
  for (const [name, list] of Object.entries(LISTS)) if (list.some((i) => i.id === saved[name])) settings[name] = saved[name];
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
  eq = makeEquation(settings.type, settings.level, Math.random, eq?.text);
  start();
}

function chips(name, onPick) {
  for (const item of LISTS[name]) {
    const label = document.createElement('label');
    label.className = 'sw-chip';
    const input = document.createElement('input');
    Object.assign(input, { type: 'radio', name, value: item.id, checked: item.id === settings[name] });
    input.addEventListener('change', () => { settings[name] = item.id; save(); onPick(); });
    label.append(input, item.label);
    $(`${name}-options`).append(label);
  }
}
chips('type', newProblem);
chips('level', newProblem);
chips('mode', () => { setMode(work, settings.mode); render(); });

for (const m of MOVES) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'sw-move';
  button.dataset.move = m.id;
  button.textContent = m.label;
  button.addEventListener('click', () => act(chooseMove, m.id));
  $('moves').append(button);
}
$('submit').addEventListener('click', () => act(submit));
$('review').addEventListener('click', () => act(review));
$('fix').addEventListener('click', () => act(fix));
$('undo').addEventListener('click', () => act(undo));
$('restart').addEventListener('click', start);
$('new').addEventListener('click', newProblem);

newProblem();
