// Factoring: the student factors a quadratic on the v4 chalkboard, one step at a time. The rules are in
// factor.js. The board and the helpers are v4 Equation Steps' own files, so changes there reach this page too.
import { keepSigns } from '../../equation-steps-v4/js/coach.js';
import { createBeta } from '../../equation-steps-v4/js/board/beta.js';
import { createChalkboard } from '../../equation-steps-v4/js/board/chalkboard.js';
import { createColumn } from '../../equation-steps-v4/js/board/column.js';
import { createDelta } from '../../equation-steps-v4/js/board/delta.js';
import { createTray, fullscreenButton, openWith } from '../../equation-steps-v4/js/board/tray.js';
import { checkStep, current, newWork, noCommon, openBoxes, pickPair, polyText } from './factor.js';
import { KINDS, SIGNS, fromAddress, makeQuadratic, readChoices } from './make.js';
import { boardRows, math, sameRows } from './view.js';
import { ALL_DONE, OUT_OF_HINTS, START_OVER, answerRight, answerWrong, greeting, hintsFor, promptFor, solvedWords } from './coach.js';

const $ = (id) => document.getElementById(id);
const board = $('board');

// ---- Settings ----
const KEY = 'fa-settings';
const CALM = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
const TOUCH = Boolean(window.matchMedia?.('(pointer: coarse)').matches);
function loadSettings() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* nothing saved, or private mode */ }
  const flag = (name, start) => (typeof s[name] === 'boolean' ? s[name] : start);
  return {
    ...readChoices(s),
    write: flag('write', !CALM), beta: flag('beta', false), coach: flag('coach', true), move: flag('move', !CALM),
    pad: flag('pad', TOUCH), notes: flag('notes', false), pace: s.pace >= 0.1 && s.pace <= 1 ? s.pace : 0.5,
  };
}
const settings = loadSettings();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* private mode */ } };
function firstVisit() {
  try {
    const first = !localStorage.getItem('fa-tray-seen');
    localStorage.setItem('fa-tray-seen', '1');
    return first;
  } catch { return true; }
}

function chip(box, type, value, label, checked, onChange) {
  const el = document.createElement('label');
  el.className = 'es-chip';
  const input = Object.assign(document.createElement('input'), { type, value, checked, name: `fa-${box.id}` });
  const words = document.createElement('span');
  words.textContent = label;
  el.append(input, words);
  input.addEventListener('change', onChange);
  box.append(el);
}
const picked = (id) => [...$(id).querySelectorAll('input:checked')].map((i) => i.value);
for (const [id, label] of Object.entries(KINDS)) {
  chip($('kinds'), 'checkbox', id, label, settings.kinds.includes(id), (e) => {
    if (!picked('kinds').length) { e.target.checked = true; return; } // one kind is always on
    settings.kinds = picked('kinds');
    save();
    newProblem();
  });
}
for (const [id, label] of Object.entries(SIGNS)) {
  chip($('signs'), 'radio', id, label, settings.signs === id, () => { settings.signs = id; save(); newProblem(); });
}

/** A switch in the settings that saves itself. */
function toggle(name, onChange) {
  const input = $(`${name}-toggle`);
  input.checked = settings[name];
  input.addEventListener('change', () => { settings[name] = input.checked; save(); onChange(); });
}
toggle('write', () => {
  $('beta-toggle').disabled = !settings.write;
  if (!settings.write) chalk.finishWriting();
  beta.sync();
});
$('beta-toggle').disabled = !settings.write;
toggle('beta', () => { beta.sync(); updateControls(); });
toggle('coach', () => { delta.sync(); updateControls(); if (settings.coach && delta.quiet) say(greeting(poly), 'New problem'); });
toggle('move', () => { delta.sync(); react('wave'); });
toggle('pad', () => { syncPad(); updateControls(); });
// Beta's speed: a slider on the ledge, and on phones, where the ledge has no room, one in the settings.
const paceInputs = [...document.querySelectorAll('.es-pace input')];
function showPace() {
  for (const input of paceInputs) {
    input.value = settings.pace;
    input.setAttribute('aria-valuetext', `${settings.pace.toFixed(1)} of full speed`);
    input.nextElementSibling.textContent = settings.pace.toFixed(1);
  }
}
for (const input of paceInputs) input.addEventListener('input', () => { settings.pace = Number(input.value); save(); showPace(); });
showPace();

// ---- The board, and the helpers on it ----
let poly = null;
let work = null;
let history = []; // the work before each thing the student did, for Undo
let rows = []; // what is on the board (view.js); row 1 is line 1, and line 0 is the problem
let problemNo = 0;
let misses = 0;
let streak = 0; // steps in a row that were right the first time
let hint = { key: '', level: 0 };
let feedback = { text: '', kind: '' }; // what Delta said, shown over the buttons while Delta is off

const beta = createBeta({
  stage: $('boardcol'), frame: $('frame'), strip: $('strip'), view: $('scroll'), shelf: $('shelf'),
  isOn: () => settings.write && settings.beta,
  canMove: () => settings.move,
  pace: () => settings.pace,
  onThought: goOn,
});
const chalk = createChalkboard({
  board, strip: $('strip'), scroller: $('scroll'), wrap: $('frame'), beta,
  isWriting: () => settings.write,
  back: $('back'),
  isDone: () => Boolean(work?.done),
});
createColumn({
  board, button: $('notes-toggle'), chalk,
  isOpen: () => settings.notes,
  setOpen: (open) => { settings.notes = open; save(); },
});
const tray = createTray({ tray: $('tray'), menu: $('menu'), tip: $('tray-tip'), firstVisit: firstVisit() });
openWith($('settings-open'), $('settings'));
fullscreenButton($('fullscreen'), $('fullscreen-label'));
const delta = createDelta({ margin: $('margin'), dock: $('dock'), transcript: $('transcript'), tab: $('notes-tab'), isOn: () => settings.coach, canMove: () => settings.move, onHint: giveHint });

function say(text, why, expr = 'happy', how = {}) {
  feedback = { text, kind: how.kind ?? 'good' };
  delta.say(keepSigns(text), why, expr, how);
}
function hush() {
  feedback = { text: '', kind: '' };
  delta.hideBubble();
}
function react(name) {
  delta.play(name);
  beta.play(name);
}
let partyTimer = 0;
/** Celebrates once the last line is written. */
function party() {
  clearTimeout(partyTimer);
  partyTimer = setTimeout(() => react('party'), chalk.writingFor);
}

// ---- Drawing the work ----
const PHONE = window.matchMedia('(max-width: 640px)');
function headHtml({ no, title, step, live }) {
  let pill = '';
  if (step && !live) {
    const how = step.hinted ? 'With a hint' : step.tries ? `Got it on try ${step.tries + 1}` : 'First try';
    pill = `<span class="v4-picked${step.tries || step.hinted ? ' v4-meh' : ''}">${how}</span>`;
  }
  return `<span class="v4-stepno">${no ? `Step ${no}` : ''}</span> ${title}${pill}`;
}
/** Draws the work. writes: whether the chalk writes the rows that are new, or they appear at once. */
function draw(writes = true) {
  const before = rows;
  rows = boardRows(work);
  chalk.clear();
  chalk.startPart(0);
  chalk.pin('es-task v4-task', `<span class="v4-no">${problemNo}</span><span>Factor.</span>`);
  chalk.pin('', `<span class="es-expr">${math(polyText(poly))}</span>`);
  rows.forEach((row, i) => {
    const u = i + 1;
    chalk.startPart(row.part);
    if (row.kind === 'head') {
      chalk.cell(row.check ? 'es-checkhead v4-head' : 'v4-head', headHtml(row), u);
      const size = rows.filter((r) => r.part === row.part).reduce((n, r) => n + (r.live && r.kind !== 'head' ? 2 : 1), 0);
      // Beside the step, or on a phone under it, with its last line.
      const sum = chalk.cell('es-note v4-sum', row.note ? `<p>${row.note}</p>` : '', PHONE.matches ? i + rows.filter((r) => r.part === row.part).length : u, size);
      sum.dataset.fade = '';
      return;
    }
    const cell = chalk.cell(`fa-line${row.words ? ' fa-words' : ''}${row.key.endsWith(':goal') ? ' fa-goal' : ''}`, `<span class="es-expr">${row.html}</span>`, u);
    if (row.live) {
      cell.dataset.fade = ''; // boxes to type in appear at once
      // The board scrolls to what is written, not to what fades in, so this marks where the boxes end.
      chalk.cell('fa-end', '', u).setAttribute('aria-hidden', 'true');
    }
  });
  for (const c of board.children) c.style.setProperty('--part', c.dataset.part);
  syncPad();
  chalk.hideAfter(writes ? sameRows(before, rows) : rows.length);
  chalk.fit();
  chalk.show(rows.length, writes ? 'write' : false);
}

const slots = () => [...board.querySelectorAll('.sw-slot:not([hidden]) [data-slot]')].filter((s) => !s.closest('[hidden]'));
/** Puts the cursor in the first box marked wrong, or else the first empty one. */
function focusBox() {
  const all = slots();
  const to = all.find((s) => s.hasAttribute('aria-invalid')) ?? all.find((s) => !s.value) ?? all[0] ?? board.querySelector('[data-pair]') ?? (work.done ? $('new') : null);
  to?.focus({ preventScroll: true });
}
function markWrong() {
  for (const s of slots()) {
    if (work.bad.includes(s.dataset.slot)) s.setAttribute('aria-invalid', 'true'); else s.removeAttribute('aria-invalid');
  }
}

let finishTimer = 0; // until there is nothing left to finish
function updateControls() {
  const { done } = work;
  const step = current(work);
  $('count').textContent = keepSigns(`${done ? '' : `Step ${work.steps.length}: `}${promptFor(work)}`);
  $('submit').hidden = done || !openBoxes(work).length;
  $('submit').textContent = step.kind === 'pairs' ? 'Check this pair' : 'Check this step';
  $('none').hidden = done || step.kind !== 'common' || Boolean(step.g);
  $('undo').disabled = !history.length;
  $('hide').disabled = $('eraser').disabled = work.steps.length === 1 && !step.g;
  $('hint').hidden = !settings.coach || done;
  $('hint').classList.toggle('v4-glow', step.tries > 1 && !step.hinted);
  $('new').classList.toggle('secondary', !done);
  $('pad').hidden = !settings.pad || !slots().length;
  $('feedback').hidden = settings.coach || !feedback.text;
  $('feedback').textContent = keepSigns(feedback.text);
  $('feedback').className = `v4-fb v4-fb-${feedback.kind}`;
  // Beta can be slow, so the last lines can be finished at once.
  const wait = done && settings.beta ? chalk.writingFor : 0;
  $('finish').hidden = wait < 1000;
  clearTimeout(finishTimer);
  if (wait >= 1000) finishTimer = setTimeout(updateControls, wait - 900);
  $('chalk').disabled = done;
  $('chalk').setAttribute('aria-label', 'Chalk: check what you typed');
  delta.offerHint(!$('hint').hidden);
  beta.think(done ? '' : 'Check');
}
function goOn() { if (!$('submit').hidden) $('submit').click(); }
function refresh(writes = true) {
  draw(writes);
  updateControls();
  focusBox();
}

// ---- Doing the work ----
/** Does something to the work, and shows how it went. act returns whether it was right. */
function attempt(act, why) {
  tray.tuck();
  const before = structuredClone(work);
  const at = work.steps.length - 1;
  const right = act();
  const step = work.steps[at];
  if (!right) {
    if (work.slip) say(work.msg, why, 'think', { kind: 'meh' });
    else {
      misses++;
      streak = 0;
      react('nod');
      say(answerWrong(work.msg, step.tries), why, 'happy', { kind: 'wrong' });
    }
    markWrong();
    updateControls();
    if (work.bad.length) focusBox();
    return;
  }
  history.push(before);
  hush();
  if (work.done) say(solvedWords(misses), why);
  else if (step.done) {
    streak = step.tries || step.hinted ? 0 : streak + 1;
    react('cheer');
    say(answerRight(step, { tries: step.tries, streak }), why, 'happy', { fade: 6000 });
  }
  refresh();
  if (work.done) party();
}
$('submit').addEventListener('click', () => attempt(() => checkStep(work), `Step ${work.steps.length}`));
$('none').addEventListener('click', () => attempt(() => noCommon(work), 'You said there is no common factor'));
$('undo').addEventListener('click', () => {
  clearTimeout(partyTimer);
  // Tries and hints on the step still count.
  const { tries, hinted } = work.steps[history.at(-1).steps.length - 1] ?? { tries: 0, hinted: false };
  work = history.pop();
  Object.assign(current(work), { tries: Math.max(tries, current(work).tries), hinted: hinted || current(work).hinted });
  streak = 0;
  hush();
  refresh(false);
});
board.addEventListener('click', (e) => {
  const pair = e.target.closest('[data-pair]')?.dataset.pair;
  if (pair) attempt(() => pickPair(work, Number(pair)), 'You tapped a pair');
});
board.addEventListener('input', (e) => {
  const { slot } = e.target.dataset;
  if (!slot) return;
  work.vals[slot] = e.target.value;
  work.bad = work.bad.filter((id) => id !== slot);
  e.target.removeAttribute('aria-invalid');
  if (current(work).kind === 'primes') {
    // Another box opens until the primes make the number.
    const open = openBoxes(work).length;
    board.querySelectorAll('.fa-prime:has([data-slot])').forEach((p, k) => { p.hidden = k >= open; });
    chalk.fit();
  }
});
// Enter goes to the next box that has to be filled, then checks.
board.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || !e.target.dataset.slot) return;
  e.preventDefault();
  const next = slots().find((s) => !s.value.trim());
  if (next && next !== e.target) next.focus({ preventScroll: true }); else goOn();
});

// ---- The number pad ----
const pad = $('pad');
let padBox = null; // the box the pad types in
board.addEventListener('focusin', (e) => {
  if (!e.target.dataset.slot) return;
  padBox = e.target;
  // The longest lines are wider than a phone's board: bring the box into view.
  const [view, box] = [$('scroll'), e.target].map((el) => el.getBoundingClientRect());
  if (box.right > view.right - 12) $('scroll').scrollLeft += box.right - view.right + 12;
  else if (box.left < view.left + 24) $('scroll').scrollLeft -= view.left + 24 - box.left;
});
const PAD = { '+': 'plus', '−': 'minus', '⌫': 'Delete', '→': 'Next box' };
for (const key of ['1', '2', '3', '4', '5', '+', 'x', '⌫', '6', '7', '8', '9', '0', '−', '→']) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = key;
  b.dataset.key = key;
  if (PAD[key]) b.setAttribute('aria-label', PAD[key]);
  if (key === '→') b.style.gridColumn = 'span 2';
  pad.append(b);
}
function syncPad() {
  // With the pad on, a tablet's own keyboard stays away.
  for (const s of slots()) s.inputMode = settings.pad ? 'none' : 'text';
}
pad.addEventListener('pointerdown', (e) => e.preventDefault()); // the box keeps the cursor
pad.addEventListener('click', (e) => {
  const key = e.target.closest('button')?.dataset.key;
  if (!key) return;
  const all = slots();
  const to = padBox?.isConnected ? padBox : all[0];
  if (!to) return;
  if (key === '→') { all[(all.indexOf(to) + 1) % all.length].focus({ preventScroll: true }); return; }
  let [from, end] = [to.selectionStart, to.selectionEnd];
  if (key === '⌫' && from === end) from = Math.max(0, from - 1);
  if (key !== '⌫' && to.value.length - (end - from) >= to.maxLength) return;
  to.setRangeText(key === '⌫' ? '' : key, from, end, 'end');
  to.dispatchEvent(new Event('input', { bubbles: true }));
  to.focus({ preventScroll: true });
});

// ---- Hints ----
function giveHint() {
  tray.tuck();
  if (work.done) { say(ALL_DONE, 'You asked for a hint'); return; }
  const hints = hintsFor(work);
  // What is being worked on: another part of the same step gets hints of its own.
  const key = `${problemNo} ${work.steps.length} ${hints[0]}`;
  if (hint.key !== key) hint = { key, level: 0 };
  const why = `You asked for ${hint.level ? 'another hint' : 'a hint'} on step ${work.steps.length}`;
  if (hint.level < hints.length) {
    current(work).hinted = true;
    say(hints[hint.level], why, hint.level ? 'happy' : 'think', { forward: true });
    hint.level++;
  } else say(OUT_OF_HINTS, why, 'think', { forward: true });
  updateControls();
}
$('hint').addEventListener('click', giveHint);

// ---- New problem, and starting over ----
function startWork() {
  chalk.reset();
  clearTimeout(partyTimer);
  work = newWork(poly);
  rows = [];
  streak = 0;
  hint = { key: '', level: 0 };
}
function newProblem(first = null) {
  poly = first ?? makeQuadratic(settings, Math.random, poly);
  problemNo = delta.startNotes(polyText(poly));
  history = [];
  misses = 0;
  startWork();
  draw(false);
  beta.enter();
  delta.enter();
  beta.play('wave');
  say(greeting(poly), 'New problem');
  updateControls();
}
$('new').addEventListener('click', () => { newProblem(); focusBox(); });
$('finish').addEventListener('click', () => {
  chalk.finishWriting();
  chalk.show(rows.length, false); // and down to the last line
  updateControls();
  party();
});
function wipe(why) {
  history.push(structuredClone(work));
  startWork();
  draw(false);
  say(START_OVER, why);
  updateControls();
  focusBox();
}
$('hide').addEventListener('click', () => wipe('You pressed Start over'));
$('eraser').addEventListener('click', () => wipe('You tapped the eraser'));
$('chalk').addEventListener('click', goOn);

// ---- On paper ----
window.addEventListener('beforeprint', () => {
  chalk.finishWriting();
  const steps = work.steps.filter((s) => s.done);
  const first = steps.filter((s) => !s.tries && !s.hinted).length;
  $('paper-tally').textContent = steps.length ? `${first} of ${steps.length} steps right the first time` : '';
});
$('print').addEventListener('click', () => window.print());

beta.sync();
delta.sync();
newProblem(fromAddress(window.location.search));
