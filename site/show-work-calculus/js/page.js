// Show Work Calculus: the student finds a derivative by picking a move and typing each step on the v4 chalkboard. The rules are in
// work.js. The board and the helpers are v4 Equation Steps' own files, so changes there reach this page too.
import { drawMarks } from '../../equation-steps-v4/js/marks.js';
import { createBeta } from '../../equation-steps-v4/js/board/beta.js';
import { createChalkboard } from '../../equation-steps-v4/js/board/chalkboard.js';
import { createColumn } from '../../equation-steps-v4/js/board/column.js';
import { createDelta } from '../../equation-steps-v4/js/board/delta.js';
import { createTray, fullscreenButton, openWith } from '../../equation-steps-v4/js/board/tray.js';
import { createZoom, zoomButton } from '../../equation-steps-v4/js/board/zoom.js';
import { MOVES, calcValue, check, isDone, newWork, noteHint, pickLike, pickMove, pickRule, place, rulesFor, scoreOf, stageOf, startOf, stepOf, tapInside, turnTo, typeBox, typeCalc } from './work.js';
import { FUNCTIONS, LEVELS, TYPES, makeProblem, readChoices, usesFunctions } from './make.js';
import { raise } from './read.js';
import { boardRows, exprHtml, isMinus, math, sameRows } from './view.js';
import { ALL_DONE, OUT_OF_HINTS, START_OVER, STILL_THERE, answerRight, answerWrong, greeting, hintBox, hintsFor, promptFor, solvedWords, taskFor } from './coach.js';
import { fillRules } from './rules.js';

const $ = (id) => document.getElementById(id);
const board = $('board');

// ---- Settings ----
const KEY = 'swc-settings';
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
    const first = !localStorage.getItem('swc-tray-seen');
    localStorage.setItem('swc-tray-seen', '1');
    return first;
  } catch { return true; }
}

const FUNCTION_HTML = { log: 'log<sub><i>b</i></sub> x', exp: 'b<sup>x</sup>', e: 'e<sup>x</sup>', x: 'x<sup>n</sup>' };
function chip(box, type, { id, label, eg }, checked, onChange) {
  const el = document.createElement('label');
  el.className = 'es-chip';
  const input = Object.assign(document.createElement('input'), { type, value: id, checked, name: `swc-${box.id}` });
  const words = document.createElement('span');
  words.innerHTML = label; // from make.js or FUNCTION_HTML, never typed
  el.append(input, words);
  if (eg) el.append(Object.assign(document.createElement('small'), { textContent: eg }));
  input.addEventListener('change', onChange);
  box.append(el);
}
const showFunctions = () => { $('functions').closest('fieldset').hidden = !usesFunctions(settings); };
/** A list of checkboxes where at least one stays on. */
function checks(name, list) {
  for (const item of list) {
    chip($(name), 'checkbox', item, settings[name].includes(item.id), (e) => {
      const on = [...$(name).querySelectorAll('input:checked')].map((i) => i.value);
      if (!on.length) { e.target.checked = true; return; }
      settings[name] = on;
      save();
      showFunctions();
      newProblem();
    });
  }
}
checks('types', TYPES);
checks('functions', FUNCTIONS.map(({ id, sample }) => ({ id, label: FUNCTION_HTML[id] ?? sample })));
for (const level of LEVELS) chip($('level'), 'radio', level, settings.level === level.id, () => { settings.level = level.id; save(); newProblem(); });
showFunctions();
fillRules($('rule-list'));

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
toggle('coach', () => { delta.sync(); updateControls(); if (settings.coach && delta.quiet) say(greeting(problem), 'New problem'); });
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
let problem = null;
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
  marks: (el, waitFor) => { fitMargins(); drawMarks(el, waitFor); },
  back: $('back'),
  isDone: () => Boolean(work && isDone(work)),
});
createColumn({
  board, button: $('notes-toggle'), chalk,
  isOpen: () => settings.notes,
  setOpen: (open) => { settings.notes = open; save(); },
});
const tray = createTray({ tray: $('tray'), menu: $('menu'), tip: $('tray-tip'), firstVisit: firstVisit() });
openWith($('settings-open'), $('settings'));
openWith($('rules-open'), $('rules'));
fullscreenButton($('fullscreen'), $('fullscreen-label'));
createZoom({ board, dialog: $('zoom'), marks: drawMarks });
const delta = createDelta({ margin: $('margin'), dock: $('dock'), transcript: $('transcript'), tab: $('notes-tab'), isOn: () => settings.coach, canMove: () => settings.move, onHint: giveHint });

function say(text, why, expr = 'happy', how = {}) {
  feedback = { text, kind: how.kind ?? 'good' };
  delta.say(text, why, expr, how);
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
// The work in the margin takes no height of its own, so it never spreads out the lines beside it. When it is longer than they
// are, the last of them makes room below it.
function fitMargins() {
  for (const c of board.querySelectorAll('.sw-fill')) { c.classList.remove('sw-fill'); c.style.paddingBottom = ''; }
  if (PHONE.matches) return;
  for (const m of board.querySelectorAll('.sw-margin:not([hidden])')) {
    const own = [...board.children].filter((c) => c.dataset.part === m.dataset.part && !c.hidden && !c.classList.contains('v4-sum'));
    const row = own.filter((c) => c.dataset.step === own.at(-1).dataset.step);
    const over = m.firstElementChild.getBoundingClientRect().bottom - Math.max(...row.map((c) => c.getBoundingClientRect().bottom));
    if (over <= 0) continue;
    for (const c of row) {
      c.classList.add('sw-fill');
      c.style.paddingBottom = `${Math.ceil(over + parseFloat(getComputedStyle(c).paddingBottom))}px`;
    }
  }
}
const PARTS = [['sw-pts-alg', 'Calculus', 'calculus'], ['sw-pts-num', 'Algebra', 'algebra']];
const pointsHtml = (score) => PARTS.map(([cls, name, side]) => (score[side].of ? `<span class="sw-pts ${cls}">${name} ${score[side].points} of ${score[side].of}</span>` : '')).join('');
// The handwriting font has no prime mark (as in f′), so primes are drawn in a plain font. Labels inside tags are left alone.
const primed = (html) => html.replace(/(f<\/i>|f)?′(?![^<]*>)/g, (_, f = '') => `${f}<span class="es-prime${f ? ' swc-clear' : ''}">′</span>`);
const expr = (html) => `<span class="es-expr">${primed(html)}</span>`;
function headHtml(row) {
  const { no, title, step, live } = row;
  let pill = '';
  if (step && !live) {
    const how = step.hinted ? 'With a hint' : step.tries ? `Got it on try ${step.tries + 1}` : 'First try';
    pill = `<span class="v4-picked${step.tries || step.hinted ? ' v4-meh' : ''}">${how}</span>${pointsHtml(scoreOf(work, [step]))}`;
  }
  const name = no ? `step ${no}` : row.final ? 'the answer' : 'the check';
  return `<span class="v4-stepno">${no ? `Step ${no}` : ''}</span> ${math(title)}${pill}${live ? '' : zoomButton(name)}`;
}
/** Draws the work. writes: whether the chalk writes the rows that are new, or they appear at once. */
function draw(writes = true) {
  const before = rows;
  rows = boardRows(work);
  chalk.clear();
  chalk.startPart(0);
  chalk.pin('es-task v4-task', `<span class="v4-no">${problemNo}</span><span>${primed(math(taskFor(problem)))}</span>`);
  chalk.pin('swc-problem', `<span class="es-expr"><i>${problem.name}</i>(<i class="es-var">x</i>) = ${exprHtml(startOf(problem))}</span>`);
  rows.forEach((row, i) => {
    const u = i + 1;
    chalk.startPart(row.part);
    if (row.kind === 'head') {
      chalk.cell(row.no ? 'v4-head' : 'es-checkhead v4-head', headHtml(row), u);
      const size = rows.filter((r) => r.part === row.part).length;
      // Beside the step, or on a phone under it, with its last line.
      const note = row.note ? `<p>${primed(row.note)}</p>` : '';
      const sum = chalk.cell(row.margin ? 'sw-margin v4-sum' : 'es-note v4-sum', row.margin ? `<div><div class="sw-mnote">${note}</div>${row.margin}</div>` : note, PHONE.matches ? i + size : u, size);
      if (!PHONE.matches || (writes && settings.write)) sum.dataset.fade = '';
      return;
    }
    if (row.kind === 'words') { chalk.cell('swc-words', expr(row.html), u); return; }
    const cls = `${row.answer ? ' es-box' : ''}${row.live ? ' sw-live' : ''}`;
    for (const [side, html] of [['l', expr(row.l)], ['eq', '='], ['r', expr(row.r)]]) {
      const c = chalk.cell(`es-${side}${cls}`, html, u);
      if (row.live) c.dataset.fade = ''; // boxes to type in appear at once
    }
  });
  for (const c of board.children) c.style.setProperty('--part', c.dataset.part);
  syncPad();
  chalk.hideAfter(writes ? sameRows(before, rows) : rows.length);
  chalk.fit();
  // The board scrolls far enough to show the boxes in the last line, and on a phone what is under it.
  const follow = () => {
    for (const c of board.querySelectorAll(`.sw-live${PHONE.matches ? ', .v4-sum' : ''}`)) if (c.getClientRects().length) delete c.dataset.fade;
  };
  const chalked = writes && settings.write;
  if (!chalked) follow();
  chalk.show(rows.length, writes ? 'write' : false);
  if (chalked) requestAnimationFrame(follow);
}

const slots = () => [...board.querySelectorAll('[data-slot]')];
const boxOf = (id) => stageOf(work)?.boxes?.find((b) => b.id === id);
/** Scrolls the board so what the student is on shows. */
function showWork(el) {
  const [view, at] = [$('scroll'), el].map((q) => q.getBoundingClientRect());
  $('scroll').scrollTop += Math.max(0, at.bottom + 28 - view.bottom) + Math.min(0, at.top - 12 - view.top);
}
/** Puts the keyboard in the first box marked wrong, or else where the student goes on. */
function focusBox() {
  const all = slots();
  const on = all.find((s) => s.hasAttribute('aria-invalid')) ?? all.find((s) => !s.value) ?? all[0];
  const to = on ?? (isDone(work) ? $('new') : document.querySelector('.swc-opts:not([hidden]) button:not([hidden])') ?? board.querySelector('[data-pick]'));
  to?.focus({ preventScroll: true });
  settle();
}
let settling = 0;
/** Once the board has its new size, and has stopped following the chalk, shows what the student is on. */
function settle() {
  cancelAnimationFrame(settling);
  let [was, still, left] = [-1, 0, 120];
  const look = () => {
    const at = $('scroll').scrollTop;
    still = at === was ? still + 1 : 0;
    was = at;
    if (still > 3 || !left--) keepInView(); else settling = requestAnimationFrame(look);
  };
  settling = requestAnimationFrame(look);
}
for (const type of ['wheel', 'touchmove']) $('scroll').addEventListener(type, () => cancelAnimationFrame(settling), { passive: true });
/** Keeps what the student is on in view: the box, with the numbers above it that can be tapped, or the line that is filled in by tapping. */
function keepInView() {
  const on = document.activeElement?.closest?.('.es-board [data-slot]');
  const to = on ?? (slots().length ? null : [...board.querySelectorAll('.es-r.sw-live')].at(-1));
  if (to) showWork(to);
  const above = on && board.querySelector('[data-give]');
  if (above) showWork(above);
}
// The board jumps to its last line when its size changes, such as when the number pad comes up.
if (window.ResizeObserver) new ResizeObserver(settle).observe($('scroll'));
function markWrong() {
  for (const s of slots()) s.toggleAttribute('aria-invalid', work.bad.includes(s.dataset.slot));
}

// ---- The controls ----
function option(box, { id, label, badge }, onPick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'v4-opt';
  b.dataset.move = id;
  b.innerHTML = `<span class="v4-key" aria-hidden="true">${badge}</span><span>${label}</span>`;
  b.addEventListener('click', onPick);
  box.append(b);
}
for (const m of MOVES) option($('moves'), m, () => attempt(() => pickMove(work, m.id), `You picked ${m.label}`));
function drawRules() {
  $('choices').replaceChildren();
  for (const rule of rulesFor(problem)) option($('choices'), rule, () => attempt(() => pickRule(work, rule.id), `You picked ${rule.label}`, true));
}

let finishTimer = 0; // until there is nothing left to finish
function updateControls() {
  const done = isDone(work);
  const stage = stageOf(work);
  const step = stepOf(work);
  const { tries, hinted } = step ?? work;
  $('count').textContent = `${done ? '' : `Step ${work.steps.length + (step ? 0 : 1)}: `}${promptFor(work)}`;
  $('moves').hidden = work.phase !== 'pick';
  // The moves for a function, and then the ones for its derivative.
  MOVES.forEach((m, i) => { $('moves').children[i].hidden = m.d !== null && m.d !== work.expr.d; });
  $('choices').hidden = stage?.kind !== 'rules';
  $('submit').hidden = stage?.kind !== 'boxes';
  $('submit').textContent = step && step.at < step.stages.length - 1 ? 'Next' : 'Check this step';
  $('undo').disabled = !history.length;
  $('hide').disabled = $('eraser').disabled = !work.steps.length;
  $('hint').hidden = !settings.coach || done;
  $('hint').classList.toggle('v4-glow', tries > 1 && !hinted);
  $('new').classList.toggle('secondary', !done);
  $('pad').hidden = !settings.pad || !board.querySelector('input[data-slot]');
  showScore(done);
  $('feedback').hidden = settings.coach || !feedback.text;
  $('feedback').textContent = feedback.text;
  $('feedback').className = `v4-fb v4-fb-${feedback.kind}`;
  // Beta can be slow, so the last lines can be finished at once.
  const wait = done && settings.beta ? chalk.writingFor : 0;
  $('finish').hidden = wait < 1000;
  clearTimeout(finishTimer);
  if (wait >= 1000) finishTimer = setTimeout(updateControls, wait - 900);
  $('chalk').disabled = done;
  $('chalk').setAttribute('aria-label', stage?.kind === 'boxes' ? 'Chalk: check what you typed' : 'Chalk: pick what comes next');
  delta.offerHint(!$('hint').hidden);
  beta.think(done ? '' : { rules: 'Which rule?', boxes: 'Check', build: 'Tap a piece', tap: 'Tap the inside', like: 'Tap like terms' }[stage?.kind] ?? 'Pick a move');
}
function showScore(done) {
  const score = scoreOf(work);
  $('score').hidden = done || !score.calculus.of;
  $('score').innerHTML = `<span>This problem:</span>${pointsHtml(score)}`;
  $('total').hidden = !done;
  if (!done) return;
  const all = { points: score.calculus.points + score.algebra.points, of: score.calculus.of + score.algebra.of };
  $('total-parts').innerHTML = [...PARTS.map(([cls, name, side]) => [cls, name, score[side]]), ['sw-pts-all', 'Overall', all]]
    .map(([cls, name, { points, of }]) => `<div class="${cls}"><dt>${name}</dt><dd>${of ? `<b>${Math.round((100 * points) / of)}%</b> <span>${points} of ${of} points</span>` : 'Nothing to score'}</dd></div>`).join('');
}
// Beta's bubble and the chalk do the one thing there is to do next.
function goOn() {
  if (!$('submit').hidden) { $('submit').click(); return; }
  const box = ['moves', 'choices'].map($).find((b) => !b.hidden);
  if (!box) { focusBox(); return; }
  box.classList.remove('v4-look');
  void box.offsetWidth;
  box.classList.add('v4-look');
  box.querySelector('button:not([hidden])')?.focus();
}
function refresh(writes = true) {
  draw(writes);
  updateControls();
  focusBox();
}

// ---- Doing the work ----
/** Does something to the work, and shows how it went. act returns whether it was right. tap: it may only change a line that is there. */
function attempt(act, why, tap = false) {
  tray.tuck();
  const before = structuredClone(work);
  const step = stepOf(work);
  const at = step?.at;
  const right = act();
  if (!right) {
    if (work.slip) say(work.msg, why, 'think', { kind: 'meh' });
    else {
      misses++;
      streak = 0;
      react('nod');
      say(answerWrong(work.msg, (stepOf(work) ?? work).tries), why, 'happy', { kind: 'wrong' });
    }
    markWrong();
    updateControls();
    if (work.bad.length) focusBox();
    return;
  }
  history.push(before);
  hush();
  if (isDone(work)) say(solvedWords(misses), why);
  else if (step?.to) {
    streak = step.tries || step.hinted ? 0 : streak + 1;
    react('cheer');
    say(answerRight(step, { tries: step.tries, streak }), why, 'happy', { fade: 6000 });
  }
  refresh(!tap || step.at !== at);
  if (isDone(work)) party();
}
$('submit').addEventListener('click', () => attempt(() => check(work), `Step ${work.steps.length}`));
$('undo').addEventListener('click', () => {
  clearTimeout(partyTimer);
  const old = work;
  work = history.pop();
  // What was wrong or needed a hint still counts.
  work.marks = old.marks;
  const to = stepOf(work) ?? work;
  const was = old.steps[work.steps.length - (stepOf(work) ? 1 : 0)] ?? old;
  Object.assign(to, { tries: Math.max(to.tries, was.tries), hinted: to.hinted || was.hinted });
  streak = 0;
  hush();
  refresh(false);
});
// A number that is tapped goes in the box the student is on, and then it is the next box's turn.
function giveNumber(text) {
  const to = padBox?.isConnected && padBox.dataset.slot ? padBox : slots().find((s) => !s.value) ?? slots()[0];
  if (!to) return;
  to.value = text;
  to.dispatchEvent(new Event('input', { bubbles: true }));
  (slots().find((s) => !s.value) ?? to).focus({ preventScroll: true });
}
function pickSign(el, sign = el.value === '+' ? '−' : '+') {
  const { slot } = el.dataset;
  work.vals[slot] = sign;
  work.bad = work.bad.filter((q) => q !== slot);
  Object.assign(el, { value: sign, textContent: sign });
  el.removeAttribute('aria-invalid');
  el.setAttribute('aria-label', el.getAttribute('aria-label').replace(/: [^:]*$/, `: ${sign === '+' ? 'plus' : 'minus'}`));
}
board.addEventListener('click', (e) => {
  const number = e.target.closest('[data-give]');
  if (number) { giveNumber(number.dataset.give); return; }
  const sign = e.target.closest('[data-sign]');
  if (sign) { pickSign(sign); return; }
  const to = e.target.closest('[data-pick]')?.dataset.pick;
  const kind = stageOf(work)?.kind;
  if (to === undefined || !kind) return;
  if (kind === 'rules') { turnTo(work, Number(to)); hush(); refresh(false); return; }
  if (kind === 'like') attempt(() => pickLike(work, Number(to)), 'You tapped a term', true);
  else if (kind === 'tap') attempt(() => tapInside(work, to), 'You tapped a piece');
  else attempt(() => place(work, to), 'You tapped a piece', true);
  if (stageOf(work)?.kind === kind) board.querySelector(`[data-pick="${to}"]`)?.focus({ preventScroll: true });
});
board.addEventListener('input', (e) => {
  const { slot, calc, part } = e.target.dataset;
  const id = slot ?? calc;
  const box = boxOf(id);
  if (!box) return;
  if (slot) {
    if (box.type === 'expr') {
      // Exponents are raised as they are typed.
      const { text, at } = raise(e.target.value, e.target.selectionStart);
      if (text !== e.target.value) { e.target.value = text; e.target.setSelectionRange(at, at); }
    }
    typeBox(work, box, e.target.value);
  } else typeCalc(work, box, e.target.value, part);
  const others = [$(`swc-${id}`), ...board.querySelectorAll(`[data-calc="${id}"]`)].filter((el) => el && el !== e.target);
  for (const el of others) el.value = el.dataset.calc ? calcValue(box, work.vals, el.dataset.part) : work.vals[id] ?? '';
  // The + in front of a box goes away for a negative.
  board.querySelector(`[data-join="${id}"]`)?.classList.toggle('sw-later', isMinus(work.vals[id]));
  work.bad = work.bad.filter((q) => q !== id);
  for (const el of [e.target, ...others]) el.removeAttribute('aria-invalid');
});
// Marks the box in the step and its work in the margin, while the student is on either one.
board.addEventListener('focusin', ({ target }) => {
  const id = target.dataset.slot ?? target.dataset.calc;
  for (const el of board.querySelectorAll('.sw-linked')) el.classList.remove('sw-linked');
  const sheets = id ? [...board.querySelectorAll(`[data-sheet="${id}"]`)] : [];
  if (sheets.length) for (const el of [...sheets, $(`swc-${id}`)]) el?.classList.add('sw-linked');
});
// Enter goes to the next empty box, then checks. From the margin it goes on from the box that its number is for.
board.addEventListener('keydown', (e) => {
  const id = e.target.dataset.slot ?? e.target.dataset.calc;
  if (id && 'sign' in e.target.dataset && ['+', '-'].includes(e.key)) { pickSign(e.target, e.key === '+' ? '+' : '−'); return; }
  if (e.key !== 'Enter' || !id) return;
  e.preventDefault();
  nextBox(id);
});
function nextBox(id) {
  const all = slots();
  const at = all.findIndex((s) => s.dataset.slot === id);
  const next = [...all.slice(at + 1), ...all.slice(0, at)].find((s) => !s.value.trim());
  if (next) { next.focus({ preventScroll: true }); showWork(next); } else goOn();
}

// ---- The number pad ----
const pad = $('pad');
let padBox = null; // the box the pad types in
board.addEventListener('focusin', (e) => {
  if (!e.target.matches('input')) return;
  padBox = e.target;
  syncKeys();
});
const NAMES = { '^': 'to the power of', '−': 'minus', '/': 'fraction bar', '⌫': 'Delete', '→': 'Next box', '(': 'open parenthesis', ')': 'close parenthesis' };
const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '−'];
// The functions that can come up with each kind of function in the problem.
const WORDS = { ln: ['ln'], log: ['ln', 'log'], e: ['e'], exp: ['ln'], sin: ['sin', 'cos'], cos: ['sin', 'cos'], tan: ['tan', 'sec'], csc: ['csc', 'cot'], sec: ['sec', 'tan'], cot: ['cot', 'csc'] };
/** The keys for the box the student is on: only numbers for a number, and the functions in the problem for the rest. */
function syncKeys() {
  const box = boxOf(padBox?.dataset.slot);
  const words = ['e', 'ln', 'log', 'sin', 'cos', 'tan', 'sec', 'csc', 'cot'].filter((q) => problem.functions.some((f) => WORDS[f]?.includes(q)));
  const keys = [...DIGITS, ...(box?.type === 'expr' ? [box.v ?? 'x', '^', ...(words.length ? ['/', '(', ')', ...words] : [])] : []), '⌫', '→'];
  if (pad.dataset.keys === keys.join(' ')) return;
  pad.dataset.keys = keys.join(' ');
  pad.replaceChildren(...keys.map((key) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: key === '^' ? 'xⁿ' : key });
    b.dataset.key = key;
    if (NAMES[key]) b.setAttribute('aria-label', NAMES[key]);
    return b;
  }));
}
function syncPad() {
  // With the pad on, a tablet's own keyboard stays away.
  for (const s of board.querySelectorAll('input')) s.inputMode = settings.pad ? 'none' : 'text';
  syncKeys();
}
pad.addEventListener('pointerdown', (e) => e.preventDefault()); // the box keeps the cursor
pad.addEventListener('click', (e) => {
  const key = e.target.closest('button')?.dataset.key;
  if (!key) return;
  const to = padBox?.isConnected ? padBox : slots()[0];
  if (!to) return;
  if (key === '→') { nextBox(to.dataset.slot ?? to.dataset.calc); return; }
  let [from, end] = [to.selectionStart, to.selectionEnd];
  if (key === '⌫' && from === end) from = Math.max(0, from - 1);
  // A space keeps a function apart from the x after it.
  const typed = key === '⌫' ? '' : key.length > 1 ? `${key} ` : key;
  if (typed && to.value.length - (end - from) + typed.length > to.maxLength) return;
  to.setRangeText(typed, from, end, 'end');
  to.dispatchEvent(new Event('input', { bubbles: true }));
  to.focus({ preventScroll: true });
});

// ---- Hints ----
function giveHint() {
  tray.tuck();
  if (isDone(work)) { say(ALL_DONE, 'You asked for a hint'); return; }
  const hints = hintsFor(work);
  const no = work.steps.length + (stepOf(work) ? 0 : 1);
  // What is being worked on: another part of the same step gets hints of its own.
  const key = `${problemNo} ${no} ${hints.join(' ')}`;
  if (hint.key !== key) hint = { key, level: 0 };
  const why = `You asked for ${hint.level ? 'another hint' : 'a hint'} on step ${no}`;
  if (hint.level < hints.length) {
    const box = hintBox(work);
    if (stageOf(work)?.kind !== 'boxes' || box) noteHint(work, box?.id);
    say(hints[hint.level], why, hint.level === hints.length - 1 ? 'happy' : 'think', { forward: true });
    hint.level++;
  } else say(OUT_OF_HINTS, why, 'think', { forward: true });
  updateControls();
}
$('hint').addEventListener('click', giveHint);
// After a long pause on a step, Delta offers a hint, once for each step.
let pauseTimer = 0;
let offered = '';
function waitForPause() {
  clearTimeout(pauseTimer);
  pauseTimer = setTimeout(() => {
    const now = `${problemNo} ${work.steps.length}`;
    if (isDone(work) || offered === now || document.hidden || document.querySelector('dialog[open]')) return;
    offered = now;
    delta.play('wave');
    say(STILL_THERE, 'A quiet minute');
  }, 60000);
}
for (const type of ['pointerdown', 'keydown', 'wheel']) window.addEventListener(type, waitForPause, { passive: true });

// ---- New problem, and starting over ----
function startWork() {
  chalk.reset();
  clearTimeout(partyTimer);
  work = newWork(problem);
  rows = [];
  streak = 0;
  hint = { key: '', level: 0 };
}
function newProblem() {
  problem = makeProblem(settings, Math.random, problem?.text);
  problemNo = delta.startNotes(problem.text);
  drawRules();
  padBox = null;
  history = [];
  misses = 0;
  startWork();
  draw(false);
  beta.enter();
  delta.enter();
  beta.play('wave');
  say(greeting(problem), 'New problem');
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
  const { marks } = work;
  history.push(work);
  startWork();
  work.marks = marks; // starting over doesn't win points back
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
  const steps = work.steps.filter((s) => s.to);
  const first = steps.filter((s) => !s.tries && !s.hinted).length;
  $('paper-tally').textContent = steps.length ? `${first} of ${steps.length} steps right the first time` : '';
});
$('print').addEventListener('click', () => window.print());

beta.sync();
delta.sync();
newProblem();
waitForPause();
