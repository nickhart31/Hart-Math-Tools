// v4 Equation Steps: makes an equation and writes its solution on the board in named steps, the
// way it is written by hand. Pick each step from a few moves, or read the full solution.
// (v4 started as a copy of v3 Equation Steps, which stays as it was. The board itself is in board/,
// which knows nothing about equations, so other tools can use it too.)
import { makeEquation, readChoices } from './make.js';
import { equationForm } from './form.js';
import { createBeta } from './board/beta.js';
import { createChalkboard } from './board/chalkboard.js';
import { createColumn } from './board/column.js';
import { createDelta } from './board/delta.js';
import { createTray, fullscreenButton, openWith } from './board/tray.js';
import { createZoom, zoomButton } from './board/zoom.js';
import { SUPPORT, choices } from './choices.js';
import { drawKey, drawMarks } from './marks.js';
import { solveSteps, finishSteps, makeStep, nextMove, fractionProblem, branchAfter, solvedState, startLine } from './steps.js';
import {
  hintsFor, taskFor, greeting, plain, keepSigns, answerPick, answerEarly, cheer, solvedWords, OUT_OF_HINTS, ALL_DONE, STILL_THERE, SHOW_ALL, START_OVER, UNDONE, UNWIPED, SWITCHED,
} from './coach.js';

const $ = (id) => document.getElementById(id);
const board = $('board');
const count = $('count');
const nextBtn = $('next');
const allBtn = $('all');
const hideBtn = $('hide');
const newBtn = $('new');
const hintBtn = $('hint');
const undoBtn = $('undo');
const pickBox = $('pick');
const chalkProp = $('chalk');
const eraser = $('eraser');
const unwipe = $('unwipe');

const KEY = 'es4-settings';
// Writing each line out in chalk and the helpers' moves start on, unless the device asks for less motion.
const WRITE_DEFAULT = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const PACES = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]; // how fast Beta writes
function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY)) || {};
    return {
      ...readChoices(s),
      write: typeof s.write === 'boolean' ? s.write : WRITE_DEFAULT,
      beta: s.beta === true,
      coach: s.coach !== false,
      notes: s.notes === true,
      move: typeof s.move === 'boolean' ? s.move : WRITE_DEFAULT,
      pace: PACES.includes(s.pace) ? s.pace : 0.5,
      support: SUPPORT.some((l) => l.id === s.support) ? s.support : 'a',
      mode: s.mode === 'read' ? 'read' : 'pick',
      path: s.path === 'keep' ? 'keep' : 'clear',
    };
  } catch {
    return { ...readChoices(), write: WRITE_DEFAULT, beta: false, coach: true, notes: false, move: WRITE_DEFAULT, pace: 0.5, support: 'a', mode: 'pick', path: 'clear' };
  }
}
const settings = loadSettings();
const SEEN = 'es4-tray-seen'; // the tip about the tray shows once on each device
function firstVisit() {
  try {
    const first = !localStorage.getItem(SEEN);
    localStorage.setItem(SEEN, '1');
    return first;
  } catch { return true; } // private mode
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* private mode */ } };

equationForm($('equation-options'), settings, 'es', () => { save(); newEquation(); });

// How much the choices in "Pick each step" say. The same problem goes on, with new choices.
const supportHint = $('support-hint');
const showSupport = () => { supportHint.textContent = SUPPORT.find((l) => l.id === settings.support).about; };
$('support-chips').append(...SUPPORT.map(({ id, label }) => {
  const chip = document.createElement('label');
  chip.className = 'es-chip';
  const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'support', value: id, checked: settings.support === id });
  input.addEventListener('change', () => {
    settings.support = id;
    save();
    showSupport();
    if (!eq || reading() || finished) return;
    feedback = { text: '', kind: '' };
    newOptions();
    updateControls();
  });
  chip.append(input, label);
  return chip;
}));
showSupport();

const writeToggle = $('write-toggle');
const betaToggle = $('beta-toggle');
writeToggle.checked = settings.write;
betaToggle.checked = settings.beta;
const syncBetaToggle = () => { betaToggle.disabled = !settings.write; };
syncBetaToggle();
writeToggle.addEventListener('change', () => {
  settings.write = writeToggle.checked;
  save();
  syncBetaToggle();
  if (!settings.write) chalk.finishWriting();
  beta.sync();
});
betaToggle.addEventListener('change', () => {
  settings.beta = betaToggle.checked;
  save();
  beta.sync();
});
const coachToggle = $('coach-toggle');
coachToggle.checked = settings.coach;
coachToggle.addEventListener('change', () => {
  settings.coach = coachToggle.checked;
  save();
  showCoach();
  if (settings.coach && eq && delta.quiet) greet();
});
const moveToggle = $('move-toggle');
moveToggle.checked = settings.move;
moveToggle.addEventListener('change', () => {
  settings.move = moveToggle.checked;
  save();
  delta.sync();
  react('wave');
});

// Beta's speed: a slider on the ledge, and on phones, where the ledge has no room, one in the settings.
const paceInputs = [...document.querySelectorAll('.es-pace input')];
function showPace() {
  for (const input of paceInputs) {
    input.value = settings.pace;
    input.setAttribute('aria-valuetext', `${settings.pace.toFixed(1)} of full speed`);
    input.nextElementSibling.textContent = settings.pace.toFixed(1);
  }
}
for (const input of paceInputs) {
  input.addEventListener('input', () => {
    settings.pace = PACES[Math.round(input.value * 10) - 1];
    save();
    showPace();
  });
}
showPace();

// ---- The board, and the helpers on it (board/) ----
const beta = createBeta({
  stage: $('boardcol'),
  frame: $('frame'),
  strip: $('strip'),
  view: $('scroll'),
  shelf: $('shelf'),
  isOn: () => settings.write && settings.beta,
  canMove: () => settings.move,
  pace: () => settings.pace,
  onThought: goOn,
});
const chalk = createChalkboard({
  board,
  strip: $('strip'),
  scroller: $('scroll'),
  wrap: $('frame'),
  beta,
  isWriting: () => settings.write,
  ink: '.es-expr, .v4-wide, .v4-branch-head',
  marks: drawMarks,
  back: $('back'),
  isDone: () => (settings.mode === 'read' ? units > 0 && chalk.shown === units : finished),
  onShow: updateControls,
});
// The notes beside the steps: closed until the student opens them, and remembered.
createColumn({
  board,
  button: $('notes-toggle'),
  chalk,
  isOpen: () => settings.notes,
  setOpen: (open) => { settings.notes = open; save(); },
  onChange: () => { if (party) partyWhenWritten(party); },
});
const tray = createTray({ tray: $('tray'), menu: $('menu'), tip: $('tray-tip'), firstVisit: firstVisit() });
openWith($('settings-open'), $('settings'));
openWith($('rules-open'), $('rules'), { onOpen: () => drawKey($('rules')) });
fullscreenButton($('fullscreen'), $('fullscreen-label'));
createZoom({ board, dialog: $('zoom'), marks: drawMarks, leave: '.v4-more, .v4-switch', open: '.v4-details, .v4-why' });
const delta = createDelta({ margin: $('margin'), dock: $('dock'), transcript: $('transcript'), tab: $('notes-tab'), isOn: () => settings.coach, canMove: () => settings.move, onHint: giveHint });
const { hideBubble } = delta;
const say = (text, why, ...how) => delta.say(keepSigns(text), keepSigns(why), ...how);
// Both helpers do a move from board/moves.js. Beta finishes writing first.
function react(name) {
  delta.play(name);
  beta.play(name);
}
let partyTimer = 0;
let party = ''; // the move for when the last line is written
function partyWhenWritten(name) {
  clearTimeout(partyTimer);
  party = name;
  partyTimer = setTimeout(() => { party = ''; react(name); }, chalk.writingFor);
}
function showCoach() {
  delta.sync();
  if (eq) updateControls(); // with Delta off, the answer to a pick shows under the choices
}

// ---- The problem, and what is on the board ----
let eq = null;
let v = 'x';
let fractions = false; // whether the problem has fractions to keep or clear
let steps = []; // the steps on the board: in read mode the whole solution, in pick mode the moves picked so far (and, once solved, the answer and check)
let switchAt = null; // read mode, keeping the fractions: clear them after this many steps
let picked = []; // pick mode: the steps picked so far (Undo takes the last one off)
let options = []; // pick mode: the moves to choose from now
let asking = null; // support level C: the second list, such as what to add to both sides: { title, options }
const used = new Map(); // how often each kind of mistake has been a choice, so they keep changing
let finished = false; // pick mode: solved, with the answer and check written
let problemNo = 0;
let units = 0; // the last line on the board (line 0 is the problem)
let unitStep = []; // the step each line belongs to (-1 for the problem)
let hint = { key: '', level: 0 }; // how many hints Delta has given for the step to come
const hinted = new Set(); // steps a hint was given for
let tries = 0; // wrong picks on this step
let misses = 0; // wrong picks on this problem
let streak = 0; // steps in a row picked right the first time, with no hint

const reading = () => settings.mode === 'read';
const pickState = () => (picked.length ? picked.at(-1).after : { L: eq.left, R: eq.right });
// What a step was done with: fractions kept, or cleared.
function pathTag(i) {
  if (!fractions) return '';
  const cleared = steps.slice(0, i + 1).some((s) => s.id === 'clear');
  if (cleared) return steps[i].id === 'clear' ? 'Clearing the fractions' : 'Fractions cleared';
  if (reading() && settings.path === 'clear' && !switchAt) return '';
  return 'Keeping the fractions';
}

const wrapExpr = (h) => `<span class="es-expr">${h}</span>`;

function lineCells(ln, u, note) {
  const n = note ? '' : null;
  switch (ln.kind) {
    case 'verdict':
      chalk.cell('es-verdict', `<span>${ln.l}</span>`, u);
      return;
    case 'side':
      if (ln.wide) { chalk.cell('v4-side v4-wide', keepSigns(ln.wide), u); return; }
    // falls through
    case 'prod':
    case 'sum':
    case 'op': {
      const cls = { side: 'v4-side', sum: 'v4-side', prod: 'v4-prodrow', op: 'v4-oprow' }[ln.kind];
      chalk.cell(`es-l ${cls}`, wrapExpr(keepSigns(ln.l)), u);
      chalk.cell(`es-eq ${cls}`, ln.kind === 'prod' ? '=' : '', u);
      chalk.cell(`es-r ${cls}`, wrapExpr(keepSigns(ln.r)), u);
      break;
    }
    default: {
      const extra = ln.kind === 'check' ? ' es-checkline' : ln.kind === 'den' ? ' v4-denline' : ln.arrows ? ' v4-arrowline' : ln.cancel ? ' v4-cancelline' : '';
      const box = ln.answer ? ' es-box' : '';
      chalk.cell(`es-l${extra}${box}`, wrapExpr(ln.l), u);
      chalk.cell(`es-eq${extra}${box}`, '=', u);
      chalk.cell(`es-r${extra}${box}`, wrapExpr(ln.r) + (ln.done ? '<span class="es-tick" aria-label="checks">✓</span>' : ''), u);
    }
  }
  if (n !== null) chalk.cell('es-note', n, u);
}

function draw() {
  chalk.clear();
  unitStep = [-1];
  // The problem, pinned at the top of the board.
  const start = startLine(eq);
  chalk.pin('es-task v4-task', `<span class="v4-no">${problemNo}</span><span>${taskFor(eq).replace(/(\w)\.$/, '<i class="es-var">$1</i>.')}</span>`);
  chalk.pin('es-l', wrapExpr(start.l));
  chalk.pin('es-eq', '=');
  chalk.pin('es-r', wrapExpr(start.r));
  let u = 0;
  steps.forEach((s, i) => {
    const first = u + 1;
    chalk.startPart(i + 1);
    const branch = reading() && settings.path === 'keep' && s.after && !solvedState(s.after, v) && (switchAt === null || i < switchAt) && !steps.slice(0, i + 1).some((t) => t.id === 'clear')
      ? branchAfter(s) : null;
    const rows = 1 + s.lines.length + (branch ? 1 : 0);
    // The heading, with the summary beside the step's lines and the details behind More.
    const tag = s.check || s.solution ? '' : pathTag(i);
    const mark = s.picked ? `<span class="v4-picked${s.meh ? ' v4-meh' : ''}">You picked ${s.picked}${s.meh ? ': allowed, but not a help' : ''}</span>` : '';
    chalk.cell(s.check ? 'es-checkhead v4-head' : 'v4-head',
      `<span class="v4-stepno">${s.check ? '' : `Step ${i + 1}`}</span> ${keepSigns(s.title)}${tag ? ` <span class="v4-path">${tag}</span>` : ''}${mark}${zoomButton(s.check ? 'the check' : `step ${i + 1}`)}`, first);
    const sum = chalk.cell('es-note v4-sum', `<p>${keepSigns(s.summary)}</p>${s.details?.length
      ? `<button type="button" class="v4-more" aria-expanded="false">More</button><ul class="v4-details" hidden>${s.details.map((d) => `<li>${keepSigns(d)}</li>`).join('')}</ul>` : ''}`, first, rows);
    sum.dataset.fade = '';
    s.lines.forEach((ln, j) => {
      u = first + j;
      unitStep[u] = i;
      lineCells(ln, u, false);
    });
    if (branch) {
      chalk.cell('v4-branch', `<span class="v4-branch-head">Or clear the fractions here:</span> ${keepSigns(branch.html)} `
        + `<button type="button" class="v4-switch" data-after="${i + 1}">Clear the fractions from here</button>`, u);
    }
  });
  units = u;
  chalk.hideAfter(Math.min(chalk.shown, units));
  chalk.fit();
}

board.addEventListener('click', (e) => {
  const more = e.target.closest('.v4-more');
  if (more) {
    const list = more.nextElementSibling;
    list.hidden = !list.hidden;
    more.textContent = list.hidden ? 'More' : 'Less';
    more.setAttribute('aria-expanded', String(!list.hidden));
    chalk.drawMarks();
    return;
  }
  const signs = e.target.closest('.v4-signs');
  if (signs) {
    const rule = signs.nextElementSibling;
    rule.hidden = !rule.hidden;
    signs.setAttribute('aria-expanded', String(!rule.hidden));
    chalk.drawMarks();
    return;
  }
  const sw = e.target.closest('.v4-switch');
  if (sw) switchToClear(Number(sw.dataset.after));
});

let finishTimer = 0; // until there is nothing left to finish
function updateControls() {
  const read = reading();
  nextBtn.hidden = !read || chalk.shown === units;
  undoBtn.hidden = read;
  const done = read ? chalk.shown === units : finished;
  // Beta can be slow, so the last lines can be finished at once.
  const wait = done && settings.beta ? chalk.writingFor : 0;
  allBtn.textContent = done ? 'Finish writing' : read ? 'Show all' : 'Show the rest';
  allBtn.hidden = done && wait < 1000;
  clearTimeout(finishTimer);
  if (!allBtn.hidden && done) finishTimer = setTimeout(updateControls, wait - 900);
  hintBtn.hidden = done || !settings.coach;
  newBtn.classList.toggle('secondary', !done); // the one thing left to do
  if (read) {
    const total = steps.length;
    const at = unitStep[chalk.shown] ?? -1;
    count.textContent = chalk.shown === 0
      ? `${total} steps to go${eq.solution === 'one' ? ', counting the check' : ''}.`
      : chalk.shown === units ? (eq.solution === 'one' ? 'Solved and checked.' : 'Solved.') : `Step ${at + 1} of ${total}`;
    hideBtn.disabled = chalk.shown === 0;
  } else {
    count.textContent = finished ? (eq.solution === 'one' ? 'Solved and checked.' : 'Solved.') : `Step ${picked.length + 1}: ${asking ? asking.title : 'what would you do next?'}`;
    undoBtn.disabled = hideBtn.disabled = !picked.length;
  }
  // The helpers' bubbles do the same as the buttons.
  delta.offerHint(!done);
  chalkProp.disabled = done;
  chalkProp.setAttribute('aria-label', read ? 'Chalk: write the next line' : 'Chalk: pick a move');
  eraser.disabled = hideBtn.disabled;
  if (wiped && (chalk.shown || picked.length)) forgetWipe(); // the student went on
  beta.think(done ? '' : read ? 'Next' : 'Pick a move');
  renderPick();
}
// Beta's bubble and the chalk: the next line, or the way to the moves to pick from.
function goOn() {
  if (reading()) { nextBtn.click(); return; }
  pickBox.classList.remove('v4-look');
  void pickBox.offsetWidth;
  pickBox.classList.add('v4-look');
  pickBox.querySelector('.v4-opt')?.focus();
}

// ---- Pick each step ----
let feedback = { text: '', kind: '' };
function renderPick() {
  pickBox.hidden = reading() || finished;
  if (pickBox.hidden) return;
  const list = asking?.options ?? options;
  pickBox.innerHTML = `<div class="v4-opts${settings.support === 'c' ? ' v4-opts-many' : ''}">${list.map((o) => (
    `<button type="button" class="v4-opt${o.tried ? ' v4-tried' : ''}" data-key="${o.key}"><span class="v4-key">${o.key}</span><span>${keepSigns(o.label)}${o.tried ? '<span class="v4-hide"> (tried)</span>' : ''}</span></button>`)).join('')}`
    + `${asking ? '<button type="button" class="v4-opt v4-backtolist" data-back><span class="v4-key" aria-hidden="true">←</span><span>Back to the list</span></button>' : ''}</div>`
    + (feedback.text && !settings.coach ? `<p class="v4-fb v4-fb-${feedback.kind}" role="status">${keepSigns(feedback.text)}</p>` : '');
}
pickBox.addEventListener('click', (e) => {
  const b = e.target.closest('.v4-opt');
  if (!b) return;
  if ('back' in b.dataset) { ask(null); return; }
  choose((asking?.options ?? options).find((o) => o.key === b.dataset.key));
});
// Opens a second list of choices, or goes back to the first.
function ask(list) {
  asking = list;
  feedback = { text: '', kind: '' };
  updateControls();
  pickBox.querySelector('.v4-opt')?.focus({ preventScroll: true });
}
function newOptions() {
  asking = null;
  options = finished ? [] : choices(eq, pickState(), settings.support, { used });
}

function rebuild() {
  const st = pickState();
  finished = Boolean(solvedState(st, v));
  steps = finished ? finishSteps(eq, picked) : picked;
  newOptions();
  draw();
}

const plainText = plain;
function choose(c) {
  if (!c) return;
  tray.tuck();
  if (c.kind === 'ask') { ask(c.ask); return; }
  const name = plainText(c.tag ?? c.label);
  const why = c.tag ? `You picked ${name}` : `You picked ${c.key}: ${name}`;
  if (c.kind === 'early') {
    // Allowed, so it isn't a wrong pick, but there is something easier to do first.
    c.tried = true;
    feedback = { text: plainText(c.why), kind: 'meh' };
    renderPick();
    react('nod');
    say(answerEarly(c), why, 'think');
    return;
  }
  if (c.kind === 'wrong') {
    c.tried = true;
    feedback = { text: `${name}? Not quite. ${c.why} Pick again.`, kind: 'wrong' };
    tries++;
    misses++;
    streak = 0;
    renderPick();
    react('nod');
    say(answerPick(c, [], { tries }), why, 'happy');
    hintBtn.classList.toggle('v4-glow', tries > 1);
    return;
  }
  const others = [...new Set([...options, ...(asking?.options ?? [])].filter((o) => o.kind === 'good' && o.step.label !== c.step.label).map((o) => o.tag ?? o.label))];
  streak = c.kind === 'good' && !tries && !hinted.has(picked.length + 1) ? streak + 1 : 0;
  const answer = answerPick(c, others, { tries, streak });
  tries = 0;
  hintBtn.classList.remove('v4-glow');
  picked.push({ ...c.step, picked: c.tag ?? c.key, meh: c.kind === 'meh' });
  const before = chalk.shown;
  rebuild();
  feedback = c.kind === 'meh'
    ? { text: `${plainText(c.why)} Undo takes it back.`, kind: 'meh' }
    : { text: `Good move.${others.length ? ` ${others.map(plainText).join(' or ')} would also work.` : ''}`, kind: 'good' };
  chalk.hideAfter(before);
  chalk.show(units);
  react(c.kind === 'good' ? 'cheer' : 'nod');
  if (finished) {
    partyWhenWritten('party');
    say(solvedWords(steps.at(-1), misses), why, 'happy');
  } else say(answer, why, c.kind === 'meh' ? 'think' : 'happy', { fade: c.kind === 'good' && !hinted.has(picked.length) ? 8000 : 0 });
}

// After a long pause on a step, Delta offers a hint, once for each step.
const PAUSE = 60000;
let pauseTimer = 0;
let offered = '';
function waitForPause() {
  clearTimeout(pauseTimer);
  pauseTimer = setTimeout(() => {
    const now = `${problemNo} ${picked.length}`;
    if (reading() || finished || offered === now || hinted.has(picked.length + 1) || document.hidden || document.querySelector('dialog[open]')) return;
    offered = now;
    delta.play('wave');
    say(STILL_THERE, 'A quiet minute', 'happy');
  }, PAUSE);
}
for (const type of ['pointerdown', 'keydown', 'wheel']) window.addEventListener(type, waitForPause, { passive: true });

undoBtn.addEventListener('click', () => {
  if (!picked.length) return;
  picked.pop();
  clearTimeout(partyTimer);
  party = '';
  tries = 0;
  feedback = { text: '', kind: '' };
  chalk.finishWriting();
  rebuild();
  chalk.show(units, false);
  say(UNDONE, 'You pressed Undo', 'happy', { fade: 3000 });
});

// The rest of the moves, as the board would do them.
function finishForMe() {
  let st = pickState();
  for (let guard = 0; guard < 30 && !solvedState(st, v); guard++) {
    const move = nextMove(st, v, settings.path);
    const step = move && makeStep(st, v, move);
    if (!step) break;
    picked.push(step);
    st = step.after;
  }
  feedback = { text: '', kind: '' };
  rebuild();
}

// ---- Read the full solution ----
function readSolution() {
  steps = solveSteps(eq, settings.path === 'keep' ? 'keep' : 'clear', settings.path === 'keep' ? switchAt : null);
  draw();
}
function switchToClear(after) {
  switchAt = after;
  const keep = chalk.shown;
  readSolution();
  chalk.hideAfter(keep);
  chalk.show(keep + 1);
  say(SWITCHED, 'You chose to clear the fractions', 'happy', { fade: 5000 });
}

// ---- Delta's hints, for the step to come ----
function comingStep() {
  if (reading()) {
    const i = unitStep[chalk.shown + 1];
    return i === undefined ? null : { key: `r${i}`, step: steps[i], no: i + 1 };
  }
  if (finished) return null;
  const st = pickState();
  const move = nextMove(st, v, settings.path);
  const step = move && makeStep(st, v, move);
  return step ? { key: `p${picked.length}`, step, no: picked.length + 1 } : null;
}
function giveHint() {
  tray.tuck();
  const next = comingStep();
  if (!next) { say(ALL_DONE, 'You asked for a hint', 'happy'); return; }
  if (hint.key !== next.key) hint = { key: next.key, level: 0 };
  const hints = hintsFor(next.step);
  const why = `You asked for ${hint.level === 0 ? 'a hint' : 'another hint'} on step ${next.no}`;
  if (hint.level < hints.length) {
    say(hints[hint.level], why, hint.level === 0 ? 'think' : 'happy', { forward: true });
    hinted.add(next.no);
    hint.level++;
  } else say(OUT_OF_HINTS, why, 'think', { forward: true });
}

function greet() {
  const first = solveSteps(eq, settings.path)[0];
  say(greeting(eq, first, settings.mode, fractions), 'New problem', 'happy');
}

// ---- New problem, and starting over ----
function startProblem(enter) {
  chalk.reset();
  enter?.();
  switchAt = null;
  picked = [];
  feedback = { text: '', kind: '' };
  hint = { key: '', level: 0 };
  hinted.clear();
  tries = misses = streak = 0;
  hintBtn.classList.remove('v4-glow');
  clearTimeout(partyTimer);
  party = '';
  pathBox.hidden = !fractions;
  if (reading()) { finished = false; readSolution(); } else rebuild();
  chalk.show(0, 'write');
  if (!reading()) chalk.show(units, 'write');
}
function newEquation() {
  forgetWipe();
  eq = makeEquation(settings, Math.random, eq ? eq.text : '');
  v = eq.solveFor ?? 'x';
  fractions = fractionProblem(eq);
  problemNo = delta.startNotes(keepSigns(eq.text));
  startProblem(() => { beta.enter(); delta.enter(); beta.play('wave'); });
  waitForPause();
  greet();
}

nextBtn.addEventListener('click', () => {
  tray.tuck();
  chalk.show(chalk.shown + 1);
  const i = unitStep[chalk.shown];
  // A step just finished: a cheer for it, or the bubble goes so an old hint doesn't stay up.
  if (i !== undefined && unitStep[chalk.shown + 1] !== i) {
    const text = cheer(steps[i], hinted.has(i + 1), i + 1);
    if (text) say(text, `You pressed Next step (step ${i + 1})`, 'happy', { fade: 4000 });
    else hideBubble();
    if (chalk.shown === units) partyWhenWritten('cheer');
  }
});
allBtn.addEventListener('click', () => {
  tray.tuck();
  if (reading() ? chalk.shown === units : finished) {
    chalk.finishWriting();
    chalk.drawMarks();
    updateControls();
    if (party) partyWhenWritten(party);
    return;
  }
  if (!reading()) { const before = chalk.shown; finishForMe(); chalk.hideAfter(before); }
  chalk.show(units, 'write', 0.55);
  say(SHOW_ALL, `You pressed ${reading() ? 'Show all' : 'Show the rest'}`, 'happy');
});
// Starting over wipes the board, and keeps what was on it until the student goes on.
let wiped = null;
function forgetWipe() {
  wiped = null;
  if (document.activeElement === unwipe) $('scroll').focus({ preventScroll: true });
  unwipe.hidden = true;
}
function wipe(why) {
  const work = { picked, options, asking, switchAt, hint, hinted: [...hinted], shown: chalk.shown };
  startProblem();
  wiped = work;
  unwipe.hidden = false;
  unwipe.focus({ preventScroll: true });
  say(START_OVER, why, 'happy');
}
unwipe.addEventListener('click', () => {
  const work = wiped;
  forgetWipe();
  ({ picked, switchAt, hint } = work);
  for (const no of work.hinted) hinted.add(no);
  chalk.finishWriting();
  if (reading()) readSolution(); else rebuild();
  ({ options, asking } = work); // the same moves, in the same order
  chalk.show(work.shown, false);
  say(UNWIPED, 'You pressed Undo after wiping the board', 'happy', { fade: 3000 });
});
hideBtn.addEventListener('click', () => wipe('You pressed Start over'));
eraser.addEventListener('click', () => wipe('You tapped the eraser'));
chalkProp.addEventListener('click', goOn);
newBtn.addEventListener('click', newEquation);
hintBtn.addEventListener('click', giveHint);

// The mode, and the fractions path, chosen in the bar at the top.
const pathBox = $('path-choice');
for (const input of document.querySelectorAll('input[name="v4-mode"]')) {
  input.checked = input.value === settings.mode;
  input.addEventListener('change', () => { settings.mode = input.value; save(); forgetWipe(); startProblem(); greet(); });
}
for (const input of document.querySelectorAll('input[name="v4-path"]')) {
  input.checked = input.value === settings.path;
  input.addEventListener('change', () => {
    settings.path = input.value;
    save();
    if (reading()) { switchAt = null; readSolution(); chalk.show(chalk.shown, false); } else { draw(); chalk.show(units, false); }
  });
}

beta.sync();
showCoach();
newEquation();
