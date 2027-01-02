// Showing Work v2: the student solves an equation by picking a move and typing each step on the v4
// chalkboard. The rules are the first version's (../../showing-work/js/work.js). The board, the helpers
// and most equation settings are v4 Equation Steps' own files, so changes there reach this page too.
import { keepSigns, taskFor } from '../../equation-steps-v4/js/coach.js';
import { drawKey, drawMarks } from '../../equation-steps-v4/js/marks.js';
import { createBeta } from '../../equation-steps-v4/js/board/beta.js';
import { createChalkboard } from '../../equation-steps-v4/js/board/chalkboard.js';
import { createColumn } from '../../equation-steps-v4/js/board/column.js';
import { createDelta } from '../../equation-steps-v4/js/board/delta.js';
import { createTray, fullscreenButton, openWith } from '../../equation-steps-v4/js/board/tray.js';
import { createZoom, zoomButton } from '../../equation-steps-v4/js/board/zoom.js';
import { current, isolated, newWork } from '../../showing-work/js/work.js';
import { canType, finishSplit, splitSoFar, splitStep, stageOf } from './build.js';
import { createCross } from './cross.js';
import { settingsForm } from './form.js';
import { makeEquation, readChoices } from './make.js';
import {
  ENDINGS, MOVES, WORK_OUT, leftAlone, askPlace, askSplit, askZero, choosing, couldSplit, cross, endWith, fixStep, isSum, isWaiting, needsTap, openSimplify, pickTerm, review, saySimple, setMode, sheetsOf, simplifyChoices, split, startMove, stepBack, submitStep, swapMove, swapsOf, tally, tapSplits, tapWork, typeAnswer, typeInstead, typeWork,
} from './steps.js';
import { allBoxes } from './sums.js';
import { finished, look, newRecord, noteHint, noteMove, notePick, noteReview, noteVerdict, noteWrong, scoreNow } from './record.js';
import { percent, pointsText, scoreOf } from './score.js';
import { askName } from './student.js';
import { createAdaptive } from './adaptive-page.js';
import { boardOf, checkOf, lookAt } from './look.js';
import { loadBoard, problemsOf, saveBoard, saveProblem } from './store.js';
import { pickWork, scoresOf } from './report.js';
import { boardRows, isMinus, sameRows, sheetLines, sideHtml } from './view.js';
import {
  ALL_DONE, OUT_OF_HINTS, START_OVER, STILL_THERE, UNWIPED, answerRight, answerWrong, greeting, hintsFor, solvedWords,
} from './coach.js';

const $ = (id) => document.getElementById(id);
const board = $('board');

// ---- Settings ----
const KEY = 'sw2-settings';
const CALM = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
const TOUCH = Boolean(window.matchMedia?.('(pointer: coarse)').matches);
const PACES = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]; // how fast Beta writes
function loadSettings() {
  let s = {};
  // The first visit starts with the equations picked in the first version.
  try { s = JSON.parse(localStorage.getItem(KEY) ?? localStorage.getItem('sw-settings')) || {}; } catch { /* nothing saved, or private mode */ }
  const flag = (name, start) => (typeof s[name] === 'boolean' ? s[name] : start);
  return {
    ...readChoices(s),
    board: s.board === 'white' ? 'white' : 'black',
    mode: s.mode === 'end' ? 'end' : 'step',
    write: flag('write', !CALM), beta: flag('beta', false), coach: flag('coach', true), move: flag('move', !CALM), pad: flag('pad', TOUCH), notes: flag('notes', false),
    pace: PACES.includes(s.pace) ? s.pace : 0.5,
  };
}
const settings = loadSettings();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* private mode */ } };
function firstVisit() {
  try {
    const first = !localStorage.getItem('sw2-tray-seen');
    localStorage.setItem('sw2-tray-seen', '1');
    return first;
  } catch { return true; }
}
settingsForm($('kind-options'), $('equation-options'), settings, () => { save(); adaptive.stop(); newProblem(); });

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
toggle('coach', () => { delta.sync(); updateControls(); if (settings.coach && delta.quiet) say(greeting(eq), 'New problem'); });
toggle('move', () => { delta.sync(); react('wave'); });
// The color of the board: white writing on black, or the other way around.
const showBoard = () => { document.querySelector('.sw-app').dataset.board = settings.board; };
for (const input of document.querySelectorAll('input[name="sw-board"]')) {
  input.checked = input.value === settings.board;
  input.addEventListener('change', () => { settings.board = input.value; save(); showBoard(); });
}
showBoard();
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
for (const input of paceInputs) {
  input.addEventListener('input', () => { settings.pace = PACES[Math.round(input.value * 10) - 1]; save(); showPace(); });
}
showPace();

// ---- The board, and the helpers on it ----
let eq = null;
let work = null;
let check = null; // the lines that put the answer back in the problem
let rows = []; // what is on the board (view.js); row 1 is line 1, and line 0 is the problem
let problemNo = 0;
let tries = 0; // wrong tries on this step
let hinted = false; // whether a hint was given for this step
let misses = 0; // wrong tries on this problem
let streak = 0; // steps in a row that were right the first time
let hint = { key: '', level: 0 };
let record = null; // what is kept of this problem for the scores (record.js)
let seen = null; // the finished problems there are to look back at, until that changes
let looking = null; // a finished problem that is on the board to look at (look.js). The work above waits as it is
let feedback = { text: '', kind: '' }; // what Delta said, shown over the moves while Delta is off

// The columns are sized before the board fits its writing, which it also does when its font arrives.
document.fonts?.addEventListener?.('loadingdone', alignColumns);
document.fonts?.ready.then(alignColumns);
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
  marks: (el, waitFor) => { fitMargins(); marksOf(el, waitFor); },
  back: $('back'),
  isDone: () => Boolean(looking) || work?.phase === 'solved',
  ink: '.es-expr',
});
// The notes beside the steps: closed until the student opens them, and remembered.
createColumn({
  board, button: $('notes-toggle'), chalk,
  isOpen: () => settings.notes,
  setOpen: (open) => { settings.notes = open; save(); },
  onChange: () => {
    alignColumns();
    if (party) partyWhenWritten(party);
  },
});
const tray = createTray({ tray: $('tray'), menu: $('menu'), tip: $('tray-tip'), firstVisit: firstVisit() });
openWith($('settings-open'), $('settings'));
// The videos play over the settings, and nothing of them loads until they are opened.
const playDemo = (b) => {
  const video = $('demo-video');
  for (const o of $('demo-list').children) o.setAttribute('aria-current', o === b);
  $('demo-title').textContent = b.querySelector('b').textContent;
  $('demo-error').hidden = true;
  video.poster = `demos/${b.dataset.demo}.jpg`;
  video.src = `demos/${b.dataset.demo}.mp4`;
  video.play().catch(() => {}); // where it can't start by itself, its play button does
};
$('demos-open').addEventListener('click', () => { $('demo').showModal(); playDemo($('demo-list').firstElementChild); });
$('demo-list').addEventListener('click', (e) => { const b = e.target.closest('[data-demo]'); if (b) playDemo(b); });
$('demo-video').addEventListener('error', () => { $('demo-error').hidden = !$('demo').open; });
$('demo').addEventListener('close', () => { $('demo-video').removeAttribute('src'); $('demo-video').load(); });
$('demo').addEventListener('click', (e) => { if (e.target === $('demo') || e.target.closest('[data-close]')) $('demo').close(); });
openWith($('rules-open'), $('rules'), { onOpen: () => drawKey($('rules')) });
fullscreenButton($('fullscreen'), $('fullscreen-label'));
createZoom({ board, dialog: $('zoom'), marks: marksOf, open: '.v4-why' });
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
let party = ''; // the move for when the last line is written
function partyWhenWritten(name) {
  clearTimeout(partyTimer);
  party = name;
  partyTimer = setTimeout(() => { party = ''; react(name); }, chalk.writingFor);
}

// ---- Drawing the work ----

// The box at the outside end of what is left can be wider than the term over it, without pushing anything over.
const outer = (s, cols) => (s.classList.contains('sw-out-l') ? cols[0] : s.classList.contains('sw-out-r') ? cols.at(-1) : null);
// Makes the columns of a step as wide in every row, so each term stays over what is written under it.
// In em, so they still fit when the board makes its writing smaller.
function alignColumns() {
  // A box goes under its group, unless each side of the groups has a line of its own.
  const apart = PHONE.matches || board.classList.contains('es-stack');
  const all = [...board.querySelectorAll('.sw-side')];
  if (apart) for (const s of all) if (s.classList.contains('sw-under')) s.style.gridTemplateColumns = '';
  const groups = all.filter((s) => !(apart && s.classList.contains('sw-under'))).reduce((m, s) => m.set(s.dataset.cols, [...(m.get(s.dataset.cols) ?? []), s]), new Map());
  board.classList.add('es-measure'); // hidden lines have a size while this is on
  for (const sides of groups.values()) {
    const wide = [];
    for (const s of sides) {
      s.style.gridTemplateColumns = s.style.paddingLeft = s.style.paddingRight = '';
      if (s.classList.contains('sw-hang')) continue;
      const em = parseFloat(getComputedStyle(s).fontSize);
      const cols = [...s.querySelectorAll('[data-col]')];
      for (const c of cols) {
        if (c === outer(s, cols)) continue;
        c.style.justifySelf = 'start';
        wide[c.dataset.col] = Math.max(wide[c.dataset.col] ?? 0, c.offsetWidth / em);
        c.style.justifySelf = '';
      }
    }
    const template = Array.from(wide, (w) => `minmax(max-content, ${(w ?? 0).toFixed(3)}em)`).join(' ');
    for (const s of sides) {
      s.style.gridTemplateColumns = template;
      if (!s.matches('.sw-hang, .sw-out')) continue;
      // What is added can be wider than the terms from there to the end of the side: make room there.
      const [own, ...cells] = [s, ...s.children].map((el) => el.getBoundingClientRect());
      const left = s.matches('.sw-hang-l, .sw-out-l');
      const over = Math.max(0, ...cells.map((c) => (left ? own.left - c.left : c.right - own.right)));
      if (over) s.style[left ? 'paddingLeft' : 'paddingRight'] = `${(over / parseFloat(getComputedStyle(s).fontSize)).toFixed(3)}em`;
    }
  }
  board.classList.remove('es-measure');
}

// The work in the margin takes no height of its own, so it never spreads out the lines beside it. When it is longer than
// they are, the last of them makes room below it.
function fitMargins() {
  for (const c of board.querySelectorAll('.sw-fill')) { c.classList.remove('sw-fill'); c.style.paddingBottom = ''; }
  if (PHONE.matches) return;
  for (const m of board.querySelectorAll('.sw-margin:not([hidden])')) {
    const own = [...board.children].filter((c) => c.dataset.part === m.dataset.part && !c.hidden && !('fade' in c.dataset && c.classList.contains('v4-sum')) && !c.classList.contains('sw-later'));
    const step = own.at(-1)?.dataset.step;
    const row = own.filter((c) => c.dataset.step === step);
    const over = m.firstElementChild.getBoundingClientRect().bottom - Math.max(...row.map((c) => c.getBoundingClientRect().bottom));
    if (over <= 0) continue;
    for (const c of row) {
      c.classList.add('sw-fill');
      c.style.paddingBottom = `${Math.ceil(over + parseFloat(getComputedStyle(c).paddingBottom))}px`;
    }
  }
}

function headHtml(row) {
  let pill = '';
  if (row.marked) pill = '<span class="v4-picked sw-again">Look at this step again</span>';
  else if (row.graded) {
    const how = row.hinted ? 'With a hint' : row.tries ? `Got it on try ${row.tries + 1}` : 'First try';
    pill = `<span class="v4-picked${row.tries || row.hinted ? ' v4-meh' : ''}">${how}</span>`;
  }
  const w = looking?.work ?? work;
  const name = row.no ? `step ${row.no}` : row.check ? 'the check' : 'the answer';
  return `<span class="v4-stepno">${row.no ? `Step ${row.no}` : ''}</span> ${row.move ? `<span class="sw-sign-key" aria-hidden="true">${badgeOf[row.move]}</span> <span class="sw-line">${keepSigns(row.title)}</span>` : keepSigns(row.title)}${pill}${row.live ? '' : stepPoints(row.plain ? w.lines.length : row.no)}${row.live ? '' : zoomButton(name)}`;
}

// Every piece of a step says which move it is, so its chalk, its sign and its line are the ones on that move's button.
const badgeOf = Object.fromEntries(MOVES.map((m) => [m.id, m.badge]));
function marksOf(el, waitFor) {
  drawMarks(el, waitFor);
  for (const path of el.querySelectorAll('.v4-marks path')) path.dataset.did = el.querySelector(`[data-part="${path.dataset.of}"]`)?.dataset.did ?? '';
}

const PHONE = window.matchMedia('(max-width: 640px)');
/** Draws the work. writes: whether the chalk writes the rows that are new, or they appear at once. */
function draw(writes = true) {
  const before = rows;
  rows = looking?.rows ?? boardRows(work, check);
  const { left, right, solveFor } = looking ?? { left: sideHtml(eq.left), right: sideHtml(eq.right), solveFor: eq.solveFor };
  crossing.drop();
  chalk.clear();
  chalk.startPart(0);
  chalk.pin('es-task v4-task', `<span class="v4-no">${looking?.no ?? problemNo}</span><span>${(solveFor ? taskFor({ solveFor }) : 'Your work').replace(/(\w)\.$/, '<i class="es-var">$1</i>.')}</span>`);
  chalk.pin('es-l', `<span class="es-expr">${left}</span>`);
  chalk.pin('es-eq', '=');
  chalk.pin('es-r', `<span class="es-expr">${right}</span>`);
  rows.forEach((row, i) => {
    const u = i + 1;
    chalk.startPart(row.part);
    if (row.kind === 'head') {
      chalk.cell(row.check || row.final ? 'es-checkhead v4-head' : 'v4-head', headHtml(row), u);
      const size = rows.filter((r) => r.part === row.part).length;
      // Beside the step, or on a phone under it, with its last line.
      const note = row.summary ? `<p>${keepSigns(row.summary)}</p>` : '';
      const sum = chalk.cell(row.margin ? 'sw-margin v4-sum' : 'es-note v4-sum', row.margin ? `<div><div class="sw-mnote">${note}</div>${row.margin}</div>` : note, PHONE.matches ? i + size : u, size);
      if (!PHONE.matches || (writes && settings.write)) sum.dataset.fade = '';
      return;
    }
    if (row.kind === 'verdict') { chalk.cell(`es-verdict${row.ask ? ' sw-ask' : ''}`, `<span>${row.html}</span>`, u); return; }
    const cls = `${row.kind === 'op' ? ' v4-oprow' : ''}${row.prod ? ' v4-prodrow' : ''}${row.kind === 'check' ? ' es-checkline' : ''}${row.arrows ? ' v4-arrowline' : ''}${row.answer ? ' es-box' : ''}${row.bad ? ' sw-bad' : ''}${row.live ? ' sw-live' : ''} sw-own`;
    const l = chalk.cell(`es-l${cls}`, row.l, u);
    chalk.cell(`es-eq${cls}`, row.kind === 'op' ? '' : '=', u);
    const r = chalk.cell(`es-r${cls}`, row.r + (row.done ? '<span class="es-tick" aria-label="checks">✓</span>' : ''), u);
    if (row.live) l.dataset.fade = r.dataset.fade = ''; // boxes to type in appear at once
    if (row.room) {
      for (const [side, html] of [['l', row.room.l], ['eq', '='], ['r', row.room.r]]) {
        const c = chalk.cell(`es-${side} v4-prodrow sw-later`, html, u);
        c.dataset.fade = '';
        c.inert = true;
        c.setAttribute('aria-hidden', 'true');
      }
    }
  });
  const did = Object.fromEntries(rows.filter((q) => q.move).map((q) => [q.part, q.move]));
  for (const c of board.children) {
    c.style.setProperty('--part', c.dataset.part);
    if (did[c.dataset.part]) c.dataset.did = did[c.dataset.part];
  }
  syncPad();
  alignColumns();
  const same = sameRows(before, rows);
  chalk.hideAfter(writes ? same : rows.length);
  chalk.fit();
  if (board.classList.contains('es-stack')) { alignColumns(); chalk.fit(); }
  // The board scrolls far enough to show the boxes in the last line, and on a phone what is under it. A note that isn't
  // on the page has no place to scroll to.
  const follow = () => {
    for (const c of board.querySelectorAll(`.sw-live${PHONE.matches ? ', .v4-sum' : ''}`)) if (c.getClientRects().length) delete c.dataset.fade;
  };
  const chalked = writes && settings.write;
  if (!chalked) follow();
  chalk.show(rows.length, writes ? 'write' : false);
  if (chalked) requestAnimationFrame(follow);
}

// The boxes in the margin, of one sheet or of them all.
const workBoxes = (id = '') => [...board.querySelectorAll(id ? `[data-work^="${id}"]` : '[data-work]')];
const slots = () => [...board.querySelectorAll('.sw-slot:not([hidden]) [data-slot]')];
/** Puts the cursor in the first box marked wrong, or else the first empty one. */
function focusBox() {
  const all = slots();
  // Under both sides, the side that was tapped comes first.
  const tapped = work.phase === 'place' && work.tap && all.find((s) => !s.value && s.dataset.slot === (isSum(work.move) ? work.tap : `${work.tap[0]}0`));
  // The work in the margin comes first: what is wrong there, and then a box that is still empty.
  const wrong = work.offs?.find((q) => !q.slip); // what Delta is talking about
  const mine = near && workBoxes(`${near}:`).findLast((b) => !b.value.trim()); // in the fraction that was just split
  const to = (wrong && board.querySelector(`[data-work="${wrong.id}:${wrong.i}${wrong.key}"]`)) ?? workBoxes().find((b) => b.hasAttribute('aria-invalid')) ?? all.find((s) => s.hasAttribute('aria-invalid')) ?? (mine || emptyWork()) ?? (tapped || all.find((s) => !s.value)) ?? workBoxes().find((b) => b.dataset.work.endsWith('r') && !b.value.trim()) ?? all[0] ?? board.querySelector('[data-pick], [data-token]');
  to?.focus({ preventScroll: true });
  return Boolean(to);
}
/** The first empty box in the margin of a group that has no answer yet. */
function emptyWork() {
  const waiting = sheetsOf(work).find((q) => isWaiting(work, q));
  return waiting && workBoxes(`${waiting.id}:`).find((b) => !b.value.trim());
}
function markWrong() {
  for (const b of workBoxes()) b.toggleAttribute('aria-invalid', (work.offs ?? []).some((q) => b.dataset.work === `${q.id}:${q.i}${q.key}`));
  for (const s of slots()) {
    if (work.bad.includes(s.dataset.slot)) s.setAttribute('aria-invalid', 'true'); else s.removeAttribute('aria-invalid');
  }
}

// ---- The controls ----
function moveButton(id, label, badge, onPick, cls = '') {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `v4-opt${cls}`;
  b.innerHTML = `<span class="v4-key" aria-hidden="true">${badge}</span><span class="sw-line">${label}</span>`;
  b.dataset.move = id;
  b.addEventListener('click', onPick);
  $('moves').append(b);
}
for (const m of MOVES) moveButton(m.id, m.label, m.badge, () => pickMove(m.id));
for (const [id, label] of Object.entries(ENDINGS)) moveButton(id, label, { one: '1', none: '∅', all: '∞' }[id], () => pickVerdict(id), ' sw-verdict');

// What the line under the board says after a wrong try, while Delta says what was wrong.
const TRY_AGAIN = {
  one: 'What number is hiding there?', share: 'What is being multiplied?', like: 'Which terms are alike?', spread: 'Every term needs it.',
  cut: 'What cancels?', place: 'Do the same thing to both sides.', result: 'What is left?',
};
function tryAgain() {
  const stage = stageOf(work);
  if (sheetsOf(work).length && !stage?.splitting) return WORK_OUT;
  if (work.phase === 'place' && isSum(work.move) && work.tap && !work.zero) return askZero(work);
  return stage?.splitting ? `What times what makes ${stage.splitting.n}?` : TRY_AGAIN[canType(stage) ? 'result' : stage?.kind ?? work.phase];
}
// What to do instead of multiplying or dividing when that doesn't help, and the ways to work out a fraction.
function drawChoices() {
  // A number picked up to cross out can be split instead.
  const n = crossing?.held ? couldSplit(work, crossing.held) : 0;
  const list = n ? [{ kind: crossing.held, id: 'split', label: `Split ${n} instead`, badge: '\u00b7' }] : [...swapsOf(work), ...simplifyChoices(work)];
  $('choices').hidden = !list.length;
  $('choices').replaceChildren(...list.map(({ id, kind = '', label, badge }) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'v4-opt';
    Object.assign(b.dataset, { sign: id, kind });
    const key = document.createElement('span');
    key.className = 'v4-key';
    key.setAttribute('aria-hidden', 'true');
    key.textContent = badge;
    const words = document.createElement('span');
    words.textContent = label;
    b.append(key, words);
    return b;
  }));
}
/** What to do now. Fractions with different bottoms say what goes in their boxes while the student is on them. */
function lead() {
  const key = document.activeElement?.dataset?.work?.split(':')[1] ?? '';
  return work.msg === WORK_OUT && /^\d+[nd]\d/.test(key) ? 'Write both fractions with the same bottom number.' : work.msg;
}
board.addEventListener('focusin', (e) => { if (e.target.dataset.work && work && !looking) updateControls(); });
const stepNo = () => work.lines.filter((q) => q.op).length + 1;
let finishTimer = 0; // until there is nothing left to finish
function updateControls() {
  showLooking();
  if (looking) return;
  const { phase } = work;
  const typing = ['place', 'result'].includes(phase);
  const done = phase === 'solved';
  const last = choosing(work);
  const ready = work.mode === 'end' && phase === 'pick' && Boolean(current(work).verdict || isolated(current(work), work.v));
  const count = typing ? `Step ${work.lines.length}: ${work.tone === 'err' ? tryAgain() : lead()}`
    : phase === 'review' ? 'One step needs another look.' : done ? (current(work).verdict ? 'Solved.' : 'Solved and checked.')
      : ready ? 'Ready to check your work?' : last ? 'Final step: how many solutions does it have?' : `Step ${stepNo()}: what would you do next?`;
  $('count').textContent = keepSigns(count);
  drawChoices();
  $('moves').hidden = phase !== 'pick' || ready;
  // Once the variable is gone, there is only the final step left: saying how many solutions there are.
  for (const b of $('moves').children) b.hidden = b.classList.contains('sw-verdict') !== last;
  // The in-between lines that are only tapped or crossed out go on by themselves.
  const typed = Object.values(work.vals).some((v) => String(v).trim());
  const tapping = needsTap(work) || Boolean(stageOf(work) && !stageOf(work).vals && !canType(stageOf(work)));
  $('submit').hidden = !typing || tapping || (phase === 'place' && !work.hidden && !typed);
  $('submit').textContent = phase === 'result' && work.mode === 'step' && (!stageOf(work) || canType(stageOf(work))) ? 'Check this step' : 'Next';
  // It fills in once there is nothing left to type.
  $('submit').classList.toggle('sw-unready', [...slots()].some((s) => 'required' in s.dataset && !s.value.trim()));
  $('tile-key').hidden = !['split', 'match'].map((k) => {
    const on = phase === 'result' && Boolean(board.querySelector(`[data-${k}]`));
    $(`key-${k}`).hidden = !on;
    return on;
  }).some(Boolean);
  $('empty').hidden = phase !== 'pick' || work.lines.length > 1 || ready;
  $('review').hidden = !ready;
  $('fix').hidden = phase !== 'review';
  $('undo').hidden = phase === 'review';
  $('undo').disabled = phase === 'pick' && work.lines.length === 1 && !current(work).verdict;
  $('hide').disabled = $('eraser').disabled = phase === 'pick' && work.lines.length === 1;
  $('hint').hidden = !settings.coach || done || phase === 'review';
  showLink();
  showScore();
  $('hint').classList.toggle('v4-glow', tries > 1 && !hinted);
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
  $('chalk').setAttribute('aria-label', typing ? 'Chalk: check what you typed' : 'Chalk: pick a move');
  delta.offerHint(!$('hint').hidden);
  beta.think(done ? '' : phase === 'review' ? 'Fix it' : tapping ? ({ cut: 'What cancels?', like: 'Tap like terms' }[stageOf(work)?.kind] ?? 'Tap it') : ready || typing ? 'Check' : last ? 'How many?' : 'Pick a move');
}
// Beta's bubble and the chalk do the one thing there is to do next.
function goOn() {
  if (looking) return;
  const main = ['submit', 'review', 'fix'].map($).find((b) => !b.hidden);
  if (main) { main.click(); return; }
  if (work.phase === 'result') { submitWork(); return; }
  $('moves').classList.remove('v4-look');
  void $('moves').offsetWidth;
  $('moves').classList.add('v4-look');
  $('moves').querySelector('.v4-opt:not([hidden])')?.focus();
}
/** Shows the work after something was done to it, and puts the keyboard where the student needs it next. */
function refresh(writes = true) {
  draw(writes);
  updateControls();
  if (focusBox()) {
    // Once the board has its new size, and again when it has stopped following the chalk.
    const box = document.activeElement;
    const show = () => { if (document.activeElement === box) showWork(box); };
    afterResize(show);
    setTimeout(show, chalk.writingFor + FOLLOWS);
    return;
  }
  // The moves as a group: a ring around the first one would look like the answer.
  const next = { pick: $('review').hidden ? $('moves') : $('review'), review: $('fix'), solved: $('new') }[work.phase];
  next?.focus({ preventScroll: true });
}

// ---- The score, and keeping the work for the report ----
const student = askName({
  dialog: $('who'), button: $('who-open'),
  // Without a username nothing is saved, so there is no report.
  onName: (name) => { $('report-open').hidden = !name; past = seen = null; if (work) { showLooking(); showScore(); } },
  // Someone else has their own problems, so theirs starts new.
  onChange: () => { if (work) newProblem(); },
});
const adaptive = createAdaptive({ bar: $('adaptive-bar'), button: $('adaptive'), next: $('new'), newProblem: () => { tray.tuck(); newProblem(); }, name: () => student.name });
const reportOf = (name) => `report.html#${encodeURIComponent(name)}`;
$('report-open').addEventListener('click', () => window.open(reportOf(student.name), '_blank', 'noopener'));
let full = false; // whether the browser had no room, which is said once
/** Saves the problem for the report once it is solved. One that isn't finished is never saved. */
function keep() {
  const isNew = !record.done;
  past = seen = null;
  const problem = finished(record, work, new Date().toISOString());
  if (!isNew || !problem || !student.name) return;
  if (saveProblem(student.name, problem)) { saveBoard(problem, boardOf(eq, work)); return; }
  if (full) return;
  full = true;
  $('save-note').hidden = false;
}
const outOf = ({ points, of }) => `${pointsText(points)} of ${of}`;
/** The scores of the problem that is on the board. */
const scores = () => (looking ? { items: looking.problem.items, ...scoreOf(looking.problem.items) } : scoreNow(record, work));
/** What the finished step with a number earned, for its heading. */
function stepPoints(no) {
  const { algebra, number } = scoreOf(scores().items.filter((q) => q.step === no));
  const part = (cls, name, side) => (side.of ? `<span class="sw-pts ${cls}">${name} ${outOf(side)}</span>` : '');
  return part('sw-pts-alg', 'Algebra', algebra) + part('sw-pts-num', 'Number', number);
}
let past = null; // the scores of what is saved, until something changes that
/** The scores of every problem that is saved, the same as at the top of the report: { count, how, algebra, number, all }, or null. */
function soFar() {
  if (past) return past.count ? past : null;
  const saved = student.name ? problemsOf(student.name) : [];
  // The report keeps work that was only checked at the end by itself, so this has the kind that is being done now.
  const modes = ['step', 'end'].filter((m) => saved.some((p) => p.mode === m));
  const mode = modes.includes(work.mode) ? work.mode : modes[0];
  const picked = pickWork(saved, { mode });
  const { algebra, number } = scoresOf(picked);
  past = { count: picked.problems.length, how: modes.length < 2 ? 'solved so far' : mode === 'end' ? 'checked only at the end' : 'checked after each step', algebra, number, all: { points: algebra.points + number.points, of: algebra.of + number.of } };
  return soFar();
}
const PARTS = [['sw-pts-alg', 'Algebra', 'algebra'], ['sw-pts-num', 'Number operations', 'number'], ['sw-pts-all', 'Overall', 'all']];
/** The score of this problem as it goes, and the three boxes: this problem once it is solved, and until then every problem before it. */
function showScore() {
  const now = scores();
  const done = Boolean(looking) || (Boolean(record.done) && work.phase === 'solved');
  const saved = done ? null : soFar();
  // Nothing to show until something is scored.
  $('score').hidden = done || (work.mode === 'step' && !now.algebra.of && !now.number.of);
  $('score').innerHTML = work.mode === 'end' && !record.done ? 'Your score shows after your work is checked.'
    : (saved ? '<span>This problem:</span>' : '') + PARTS.slice(0, 2).map(([cls, name, side]) => `<span class="sw-pts ${cls}">${name} ${now[side].of ? outOf(now[side]) : '\u2013'}</span>`).join('');
  $('total').hidden = !done && !saved;
  if (!done && !saved) return;
  const score = saved ?? now;
  $('total').classList.toggle('sw-sofar', !done);
  $('total-of').textContent = done ? 'This problem' : saved.count === 1 ? `1 problem ${saved.how}` : `All ${saved.count} problems ${saved.how}`;
  $('total-parts').innerHTML = PARTS.map(([cls, name, part]) => {
    const side = score[part];
    return `<div class="${cls}"><dt>${name}</dt><dd>${side.of ? `<b>${percent(side)}%</b> <span>${outOf(side)} ${side.of === 1 ? 'point' : 'points'}</span>` : 'Nothing to score'}</dd>${part === 'all' && student.name ? `<dd class="sw-to-report"><a href="${reportOf(student.name)}" target="_blank" rel="noopener" title="Opens in a new tab">My report</a></dd>` : ''}</div>`;
  }).join('');
}

// ---- Doing the work ----
let near = ''; // the box of the fraction that was split or crossed out last
function newStep() { tries = 0; hinted = false; near = ''; }

function pickMove(id) {
  if (work.phase !== 'pick') return;
  tray.tuck();
  forgetWipe();
  const { label } = MOVES.find((m) => m.id === id);
  startMove(work, id);
  if (work.tone === 'err') {
    noteMove(record, work, id);
    react('nod');
    say(`${work.msg} Pick another move.`, `You picked ${label}`, 'think', { kind: 'meh' });
    updateControls();
    return;
  }
  hush();
  refresh();
}
function pickVerdict(id) {
  if (work.phase !== 'pick') return;
  tray.tuck();
  forgetWipe();
  endWith(work, id);
  if (work.tone === 'err') {
    noteVerdict(record, work, id);
    wrong(`You said ${ENDINGS[id].toLowerCase()}`);
    return;
  }
  hush();
  finishIfSolved(`You said ${ENDINGS[id].toLowerCase()}`);
  refresh();
}
function wrong(why) {
  if (work.slip) say(work.msg, why, 'think', { kind: 'meh' });
  else {
    tries++;
    misses++;
    streak = 0;
    react('nod');
    say(answerWrong(work.msg, tries), why, 'happy', { kind: 'wrong' });
  }
  markWrong();
  updateControls();
  if (slots().length && focusBox() && document.activeElement.dataset.work) {
    document.activeElement.select();
    afterResize(() => showWork(document.activeElement));
  }
}
function finishIfSolved(why) {
  if (work.phase !== 'solved') return false;
  keep();
  adaptive.solved(record.done);
  check = checkOf(eq, work);
  // Once the board has been drawn, so it waits for the chalk.
  setTimeout(() => { if (work.phase === 'solved' && !looking) { partyWhenWritten('party'); updateControls(); } });
  const other = /You could also write it as .*$/.exec(work.msg)?.[0] ?? '';
  const last = work.mode === 'step' ? extraWords(work.lines.findLast((q) => q.op)) : [];
  say([...(last.length ? ['Solved and checked!', ...last] : [solvedWords(work, misses)]), other].filter(Boolean).join(' '), why);
  return true;
}
/** Why a step that was right didn't earn every point. */
function extraWords(line) {
  if (!line) return [];
  const out = leftAlone(work, line).map(({ from, to }) => `${from} can be simpler, so I wrote it as ${to}. Simplify it yourself to earn that point.`);
  const { rate, points } = scores().items.find((q) => q.step === work.lines.indexOf(line) + 1 && q.side === 'algebra') ?? {};
  if (points && rate === 'detour') out.push('It was a longer way around, so it earned half a point.');
  if (points && rate === 'early') out.push('Another move first would keep the numbers simpler, so it earned half a point.');
  return out;
}
function submitWork() {
  if (!['place', 'result'].includes(work.phase)) return;
  forgetWipe();
  const line = current(work);
  const phase = work.phase;
  const was = look(work);
  const finished = submitStep(work);
  if (work.tone === 'err') {
    noteWrong(record, work, was);
    if (work.zero && !was.zero) draw(false); // the side that was right is written in chalk
    wrong(`Step ${work.lines.length}`);
    return;
  }
  if (!finished) {
    if (work.praise) say(work.praise, 'You made 0'); else hush();
    refresh();
    return;
  }
  Object.assign(line, { tries, hinted });
  const why = `You finished step ${work.lines.indexOf(line) + 1}`;
  if (work.mode === 'step') {
    streak = tries || hinted ? 0 : streak + 1;
    const answer = answerRight(line, { tries, streak });
    if (!finishIfSolved(why)) {
      react('cheer');
      say([answer, ...extraWords(line)].join(' '), why, 'happy', { fade: 8000 });
    }
  } else if (phase === 'result') hush();
  newStep();
  refresh();
}
$('submit').addEventListener('click', submitWork);

// ---- The work in the margin ----
/** Scrolls the board so what the student is on shows: a box or a term in the step, or the row it is in in the margin. */
function showWork(el) {
  const row = el?.isConnected && (el.closest('.sw-mrow, .sw-mask') ?? el.closest('[data-slot], [data-pick], [data-token]'));
  if (!row) return;
  const [view, at] = [$('scroll'), row].map((el) => el.getBoundingClientRect());
  $('scroll').scrollTop += Math.max(0, at.bottom + 28 - view.bottom) + Math.min(0, at.top - 12 - view.top);
}
// Delta's words can make a phone's board shorter, and it scrolls to its last line when that happens.
const FOLLOWS = 900; // ms the board can still be moving after the last line
const afterResize = (then) => requestAnimationFrame(() => requestAnimationFrame(then));
/** Marks the box in the step that the work in the margin is for, while the student is on either one. */
function showLink() {
  const { slot, work: at } = board.contains(document.activeElement) ? document.activeElement.dataset : {};
  const id = at?.split(':')[0] ?? slot;
  const on = id && board.querySelector(`[data-sheet="${id}"]`) ? id : '';
  for (const el of board.querySelectorAll('.sw-linked')) el.classList.remove('sw-linked');
  if (on) for (const el of [$(`sw-${on}`), board.querySelector(`[data-sheet="${on}"]`)]) el?.classList.add('sw-linked');
}
board.addEventListener('focusin', showLink);
// The numbers to tap go away once the student is past their line, and come back while they are on it.
function showLines() {
  const on = document.activeElement?.closest?.('.sw-mline');
  for (const el of board.querySelectorAll('.sw-mline')) el.classList.toggle('sw-past', el !== on && Boolean(el.nextElementSibling));
}
board.addEventListener('focusin', (e) => {
  if (!e.target.dataset.work) return;
  showLines();
  fitMargins();
});
/** Draws the lines of a sheet again from line i, after something changed in it, and copies its answer into the step. */
function redrawSheet(sheet, i) {
  const el = board.querySelector(`[data-sheet="${sheet.id}"]`);
  const lines = sheetLines(work, sheet);
  const old = [...el.querySelectorAll('.sw-mline')];
  lines.forEach((html, n) => {
    if (n < i) return;
    const at = old[n] ?? document.createElement('div');
    if (!old[n]) { at.className = 'sw-mline'; at.dataset.line = `${sheet.id}:${n}`; el.append(at); }
    at.innerHTML = html;
  });
  for (const gone of old.slice(lines.length)) gone.remove();
  syncPad();
  if (old.length !== lines.length) {
    showLines();
    chalk.fit(); // there is a line more, or one less
    showWork(document.activeElement);
  }
}
/** Shows or takes away what an answer that can be simplified has beside it and under it. The cursor stays in its box. */
function redrawHelp(sheet, i, box) {
  const now = document.createElement('div');
  now.innerHTML = sheetLines(work, sheet)[i];
  const line = box.closest('.sw-mline');
  let changed = false;
  for (const part of ['.sw-more', '.sw-help']) {
    const [was, is] = [line, now].map((el) => el.querySelector(part));
    if (!was || !is || was.innerHTML === is.innerHTML) continue;
    was.replaceWith(is);
    changed = true;
  }
  if (!changed) return;
  crossing.drop();
  syncPad();
  chalk.fit();
}
/** Shows in the step what the margin says its answer is. */
function copyAnswer({ id }) {
  const box = $(`sw-${id}`);
  if (!box) return; // the board is being erased
  const text = work.vals[id] ?? '';
  box.toggleAttribute('aria-invalid', work.bad.includes(id));
  if (box.value === text) return;
  box.value = text;
  showSign(id, text);
}
/** The + in front of a box goes away for a negative. */
const showSign = (id, text) => board.querySelector(`[data-join="${id}"]`)?.classList.toggle('sw-later', isMinus(text));
/** The sheet, the line and the box (or the number to tap) of something in the margin: L1:0c, or L1:0:2. */
function workAt(text) {
  const [, id, i, rest] = /^(\w+):(\d+):?(\w+)$/.exec(text ?? '') ?? [];
  return { sheet: id && sheetsOf(work).find((q) => q.id === id), i: Number(i), rest };
}
board.addEventListener('input', (e) => {
  const { sheet, i, rest: key } = workAt(e.target.dataset.work);
  if (!sheet) return;
  typeWork(work, sheet, i, key, e.target.value);
  for (const b of workBoxes(`${sheet.id}:`)) b.removeAttribute('aria-invalid');
  if (key === 'c') redrawHelp(sheet, i, e.target);
  if (['c', 'r'].includes(key) || sheet.lines[i].over) redrawSheet(sheet, i + 1);
  else {
    // The cursor stays in its box, so this line is only brought up to date.
    const now = document.createElement('div');
    now.innerHTML = sheetLines(work, sheet)[i];
    const line = e.target.closest('.sw-mline');
    for (const part of ['.sw-mask', '.sw-same']) line.querySelector(part).replaceWith(now.querySelector(part));
    line.querySelector('[data-work$="c"]').value = sheet.lines[i].c;
    redrawSheet(sheet, i + 1);
  }
  copyAnswer(sheet);
  updateControls();
  afterResize(() => showWork(document.activeElement)); // a button to simplify can make a phone's board shorter
});
board.addEventListener('click', (e) => {
  const { sheet, i, rest: n } = workAt(e.target.closest('[data-num]')?.dataset.num);
  if (!sheet) return;
  forgetWipe();
  tapWork(work, sheet, i, Number(n));
  redrawSheet(sheet, i);
  copyAnswer(sheet);
  updateControls();
  const mine = workBoxes(`${sheet.id}:${i}`);
  (mine.find((b) => !b.value.trim()) ?? mine.at(-1)).focus({ preventScroll: true });
  afterResize(() => showWork(document.activeElement));
});
board.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || !e.target.dataset.work) return;
  e.preventDefault();
  nextWork(e.target);
});
/** Goes to the next empty box in the margin. When there are none, the step is checked. */
function nextWork(box) {
  const all = workBoxes();
  const at = all.indexOf(box);
  // From 30/6 to what it simplifies to.
  const more = box.dataset.work.endsWith('c') && workBoxes(box.dataset.work.replace(/c$/, 'r'))[0];
  if (more && !more.value.trim()) { more.focus({ preventScroll: true }); return; }
  const next = [...all.slice(at + 1), ...all.slice(0, at)].find((b) => !b.value.trim() && isWaiting(work, workAt(b.dataset.work).sheet));
  if (next) next.focus({ preventScroll: true });
  else if (box.value.trim()) nextBox();
}

$('review').addEventListener('click', () => {
  forgetWipe();
  review(work);
  if (work.phase === 'review') noteReview(record, work);
  if (work.phase === 'review') { misses++; react('nod'); say(work.msg, 'You checked your work', 'think', { kind: 'wrong' }); }
  else finishIfSolved('You checked your work');
  refresh();
});
$('fix').addEventListener('click', () => {
  fixStep(work);
  newStep();
  tries = 1; // checked once already
  say(work.msg, 'You went back to fix a step', 'think', { kind: 'wrong' });
  refresh();
});
$('undo').addEventListener('click', () => {
  const typing = ['place', 'result'].includes(work.phase);
  clearTimeout(partyTimer);
  party = '';
  stepBack(work);
  check = null;
  if (!typing) { newStep(); streak = 0; }
  hush();
  refresh(false);
});

// Boxes in the in-between work keep what is typed with it (b:); the rest is the first version's.
board.addEventListener('input', (e) => {
  const { slot } = e.target.dataset;
  if (!slot) return;
  e.target.removeAttribute('aria-invalid');
  const stage = stageOf(work);
  if (slot.startsWith('b:') && stage) {
    const longer = e.target.value.length > String(stage.vals[slot.slice(2)] ?? '').length;
    stage.vals[slot.slice(2)] = e.target.value;
    work.bad = work.bad.filter((id) => id !== slot);
    if (stage.splitting) {
      // The cursor stays, so a number can have more digits.
      const { open } = splitSoFar(stage);
      board.querySelectorAll('.sw-split .sw-slot').forEach((s, k) => { s.hidden = k >= open; });
      alignColumns();
      askSplit(work);
      updateControls();
      const now = longer && splitStep(stage, Number(slot.slice(3)));
      if (now === 'done') { submitWork(); return; }
      if (now === 'next') slots().find((s) => s.dataset.slot === `b:f${Number(slot.slice(3)) + 1}`)?.focus({ preventScroll: true });
    }
  } else {
    typeAnswer(work, slot, e.target.value);
    const sheet = sheetsOf(work).find((q) => q.id === slot);
    if (sheet) redrawSheet(sheet, 0); // the last line in the margin says the same
  }
  showSign(slot, e.target.value);
  if (work.phase === 'result' && (!stage || canType(stage))) updateControls(); // a fraction can be simplified as soon as it is typed
  if (work.phase === 'place' && !work.hidden) {
    // The other boxes for like terms go away, and come back when this one is emptied.
    if (isSum(work.move)) for (const { id, hidden } of allBoxes(work)) $(`sw-${id}`)?.closest('.sw-slot').toggleAttribute('hidden', hidden);
    askPlace(work);
    updateControls();
  }
});
const crossing = createCross({ board, onPair: crossOff, onHold: drawChoices, onTap: (id) => tapSplits(work, id) && splitUp(id) });
/** The box a number in a fraction belongs to: L0 for L0t1, and for L0rt0 in a fraction under an answer. */
const nearOf = (id) => id.replace(/r?[tb]\d+$/, '');
/** Opens the boxes to split a number, or says why it can't be. */
function splitUp(id) {
  forgetWipe();
  near = nearOf(id);
  const why = split(work, id);
  if (why) say(why, 'You tapped a number to split it', 'think', { kind: 'meh' });
  else { hush(); refresh(false); }
  return true;
}
/** Crosses out two numbers, or says why they don't cancel. */
function crossOff(one, two) {
  if (work.phase !== 'result') return;
  forgetWipe();
  near = nearOf(one);
  const why = cross(work, one, two);
  if (why) {
    // Trying two is how you find out, so it isn't counted as a wrong answer.
    react('nod');
    say(why, 'You crossed out two things', 'think', { kind: 'meh' });
    updateControls();
    return;
  }
  hush();
  refresh();
}
board.addEventListener('click', (e) => {
  if (e.target.closest('.es-zoom')) return;
  const term = e.target.closest('[data-pick]')?.dataset.pick;
  if (term) {
    forgetWipe();
    const was = look(work);
    const why = pickTerm(work, term);
    if (why) {
      notePick(record, work, was, term);
      react('nod');
      say(why, 'You tapped a term', 'think', { kind: 'meh' });
    } else hush();
    refresh(false);
    board.querySelector(`[data-pick="${term}"]`)?.focus({ preventScroll: true });
    const show = () => showWork(document.activeElement);
    afterResize(show);
    setTimeout(show, FOLLOWS);
    return;
  }
});
$('choices').addEventListener('click', (e) => {
  const { sign, kind } = e.target.closest('button')?.dataset ?? {};
  if (sign === 'split') { splitUp(kind); return; }
  if (sign === 'simple') {
    const why = saySimple(work);
    if (why) { say(why, 'You said it is simplified', 'think', { kind: 'meh' }); return; }
  } else if (sign === 'type') typeInstead(work);
  else if (sign === 'open') openSimplify(work, kind);
  if (['simple', 'type', 'open'].includes(sign)) { hush(); refresh(false); return; }
  if (!sign) return;
  swapMove(work, sign);
  hush();
  refresh();
});
// Enter goes to the next box that has to be filled, then checks.
board.addEventListener('keydown', (e) => {
  if (!e.target.dataset.slot) return;
  // Tab leaves the box either way, and says so if its number can't work.
  const stage = stageOf(work);
  if (e.key === 'Tab' && !e.shiftKey && stage?.splitting && splitSoFar(stage).off) {
    say(finishSplit(stage).msg, 'You typed a number', 'think', { kind: 'meh' });
  }
  if (e.key !== 'Enter') return;
  e.preventDefault();
  nextBox();
});
function nextBox() {
  const next = slots().find((s) => 'required' in s.dataset && !s.value.trim());
  // A split that can't work is explained before another box is asked for.
  const stage = stageOf(work);
  if (next && !(stage?.splitting && (splitSoFar(stage).off || next === document.activeElement))) next.focus({ preventScroll: true });
  else submitWork();
}

// ---- The number pad ----
const pad = $('pad');
let padBox = null; // the box the pad types in
board.addEventListener('focusin', (e) => {
  if (!e.target.dataset.slot && !e.target.dataset.work) return;
  padBox = e.target;
  // The longest lines are wider than a phone's board: bring the box into view.
  const [view, box] = [$('scroll'), e.target].map((el) => el.getBoundingClientRect());
  if (box.right > view.right - 12) $('scroll').scrollLeft += box.right - view.right + 12;
  else if (box.left < view.left + 24) $('scroll').scrollLeft -= view.left + 24 - box.left;
  showWork(e.target);
});
function syncPad() {
  // With the pad on, a tablet's own keyboard stays away.
  for (const s of [...slots(), ...workBoxes()]) s.inputMode = settings.pad ? 'none' : 'text';
  if (!work) return;
  const literal = work.letters.length > 1;
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '.', '−', '/', ...work.letters, ...(literal ? ['(', ')', '^'] : []), '⌫', '→'];
  if (pad.dataset.keys === keys.join('')) return;
  pad.dataset.keys = keys.join('');
  const names = { '−': 'minus', '/': 'fraction bar', '⌫': 'Delete', '→': 'Next box', '.': 'decimal point', '^': 'to the power of' };
  pad.replaceChildren(...keys.map((key) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = key;
    b.dataset.key = key;
    if (names[key]) b.setAttribute('aria-label', names[key]);
    return b;
  }));
}
pad.addEventListener('pointerdown', (e) => e.preventDefault()); // the box keeps the cursor
pad.addEventListener('click', (e) => {
  const key = e.target.closest('button')?.dataset.key;
  if (!key) return;
  const all = slots();
  const to = padBox?.isConnected ? padBox : all[0];
  if (!to) return;
  if (key === '→' && stageOf(work)?.splitting) { to.focus({ preventScroll: true }); nextBox(); return; }
  if (key === '→' && to.dataset.work) { nextWork(to); return; }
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
  if (looking) return;
  tray.tuck();
  if (work.phase === 'solved') { say(ALL_DONE, 'You asked for a hint'); return; }
  if (work.phase === 'review') return;
  const hints = hintsFor(work);
  // What is being worked on: another box in the same step gets hints of its own.
  const key = `${work.lines.length} ${work.phase} ${hints.join(' ')}`;
  if (hint.key !== key) hint = { key, level: 0 };
  const why = `You asked for ${hint.level ? 'another hint' : 'a hint'} on step ${work.phase === 'pick' ? stepNo() : work.lines.length}`;
  if (hint.level < hints.length) {
    if (!hint.level) noteHint(record, work);
    hinted = true;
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
    const now = `${problemNo} ${work.lines.length}`;
    if (looking || work.phase === 'solved' || offered === now || hinted || document.hidden || document.querySelector('dialog[open]')) return;
    offered = now;
    delta.play('wave');
    say(STILL_THERE, 'A quiet minute');
    updateControls();
  }, 60000);
}
for (const type of ['pointerdown', 'keydown', 'wheel']) window.addEventListener(type, waitForPause, { passive: true });

// ---- New problem, and starting over ----
function startWork() {
  chalk.reset();
  clearTimeout(partyTimer);
  party = '';
  work = newWork(eq, settings.mode);
  check = null;
  rows = [];
  newStep();
  misses = streak = 0;
  hint = { key: '', level: 0 };
}
function newProblem() {
  past = looking = seen = null;
  forgetWipe();
  eq = adaptive.equation(eq?.text) ?? makeEquation(settings, Math.random, eq?.text);
  record = newRecord(eq, `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`);
  problemNo = delta.startNotes(keepSigns(eq.text));
  startWork();
  draw(false);
  beta.enter();
  delta.enter();
  beta.play('wave');
  waitForPause();
  say(greeting(eq), 'New problem');
  updateControls();
}
$('new').addEventListener('click', () => { newProblem(); $('moves').focus({ preventScroll: true }); });
$('finish').addEventListener('click', () => {
  chalk.finishWriting();
  chalk.show(rows.length, false); // and down to the last line
  updateControls();
  if (party) partyWhenWritten(party);
});

// Starting over wipes the board, and keeps what was on it until the student goes on.
let wiped = null;
function forgetWipe() {
  wiped = null;
  $('unwipe').hidden = true;
}
function wipe(why) {
  const kept = { work, check, tries, hinted, misses, streak, hint };
  startWork();
  draw(false);
  wiped = kept;
  $('unwipe').hidden = false;
  say(START_OVER, why);
  updateControls();
  $('unwipe').focus({ preventScroll: true });
}
$('unwipe').addEventListener('click', () => {
  ({ work, check, tries, hinted, misses, streak, hint } = wiped);
  forgetWipe();
  setMode(work, settings.mode); // it may have been changed since
  say(UNWIPED, 'You pressed Undo after wiping the board', 'happy', { fade: 3000 });
  refresh(false);
});
$('hide').addEventListener('click', () => wipe('You pressed Start over'));
$('eraser').addEventListener('click', () => wipe('You tapped the eraser'));
$('chalk').addEventListener('click', goOn);

for (const input of document.querySelectorAll('input[name="sw-mode"]')) {
  input.checked = input.value === settings.mode;
  input.addEventListener('change', () => {
    settings.mode = input.value;
    save();
    looking = null; // back to the work it is about
    setMode(work, settings.mode);
    past = null;
    if (work.phase === 'review') noteReview(record, work);
    if (work.phase === 'review') say(work.msg, 'You turned on checking each step', 'think', { kind: 'wrong' });
    else finishIfSolved('You checked your work');
    draw();
    updateControls();
  });
}

// ---- Looking back at finished problems ----
// The work that isn't finished stays as it is underneath: nothing here changes it, its scores or what is saved.
/** The finished problems there are to look at, oldest first. The one that is still on the board is not one to go back to. */
const finishedOnes = () => (student.name ? problemsOf(student.name) : []).map((p, i, all) => ({ p, no: i + 1, of: all.length })).filter(({ p }) => p.id !== record?.id);
/** Goes back (-1) or forward (1) from what is on the board. After the newest finished problem comes the student's own work. */
function turnTo(by) {
  const list = finishedOnes();
  const from = looking ? list.findIndex(({ p }) => p.id === looking.problem.id) : list.length;
  const to = list[from + by];
  if (!to && by < 0) return;
  chalk.finishWriting();
  clearTimeout(partyTimer);
  party = '';
  tray.tuck();
  delta.hideBubble();
  looking = to ? { ...lookAt(to.p, loadBoard(to.p)), no: to.no, of: to.of } : null;
  chalk.reset();
  rows = [];
  if (looking) {
    draw(false);
    updateControls();
    // From its first step, also once the board has its new size.
    const top = () => { if (looking) $('scroll').scrollTop = 0; };
    top();
    afterResize(top);
  } else refresh(false);
  if (looking) (by < 0 && !$('before').disabled ? $('before') : $('after')).focus({ preventScroll: true });
}
/** The two buttons, and what is put away while a finished problem is on the board. */
function showLooking() {
  seen ??= finishedOnes();
  const on = Boolean(looking);
  $('before').disabled = !seen.length || (on && looking.problem.id === seen[0].p.id);
  $('after').disabled = !on;
  $('before').hidden = $('after').hidden = !seen.length;
  const newest = on && looking.problem.id === seen.at(-1)?.p.id;
  $('after').querySelector('span').textContent = newest ? 'My problem' : 'Forward';
  $('look-note').hidden = !on || looking.whole;
  for (const id of ['hide', 'new']) $(id).hidden = on;
  $('unwipe').hidden = on || !wiped;
  if (!on) return;
  const day = new Date(looking.problem.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  $('empty').hidden = $('tile-key').hidden = true;
  $('count').textContent = `Finished problem ${looking.no} of ${looking.of}, ${day}`;
  for (const id of ['hint', 'finish', 'undo', 'moves', 'choices', 'pad', 'submit', 'review', 'fix', 'feedback']) $(id).hidden = true;
  $('chalk').disabled = $('eraser').disabled = true;
  clearTimeout(finishTimer);
  delta.offerHint(false);
  beta.think('');
  showScore();
}
$('before').addEventListener('click', () => turnTo(-1));
$('after').addEventListener('click', () => turnTo(1));

// ---- On paper ----
window.addEventListener('beforeprint', () => {
  chalk.finishWriting();
  const { steps, first, hints } = tally(looking?.work ?? work);
  $('paper-name').textContent = student.name;
  $('paper-tally').textContent = !steps || (looking?.work ?? work).mode === 'end' ? '' : `${first} of ${steps} steps right the first time${hints ? `, ${hints} with a hint` : ''}`;
});
$('print').addEventListener('click', () => window.print());

beta.sync();
delta.sync();
newProblem();
student.ask();
