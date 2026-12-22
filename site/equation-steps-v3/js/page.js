// v3 Equation Steps: makes an equation and writes its solution on the board in named steps, the
// way it is written by hand. Pick each step from a few moves, or read the full solution.
// (This page started as a copy of Equation Steps, which stays as it was.)
import { makeEquation, readChoices } from './make.js';
import { equationForm } from './form.js';
import { characterSvg, findCharacter } from '../../characters/js/characters.js';
import { solveSteps, finishSteps, choices, makeStep, nextMove, fractionProblem, branchAfter, solvedState, startLine } from './steps.js';
import {
  hintsFor, taskFor, greeting, plain, answerPick, cheer, OUT_OF_HINTS, ALL_DONE, SHOW_ALL, START_OVER, UNDONE, SWITCHED,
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

const KEY = 'es3-settings';
// Writing each line out in chalk starts on, unless the device asks for less motion.
const WRITE_DEFAULT = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY)) || {};
    return {
      ...readChoices(s),
      write: typeof s.write === 'boolean' ? s.write : WRITE_DEFAULT,
      beta: s.beta === true,
      coach: s.coach !== false,
      mode: s.mode === 'read' ? 'read' : 'pick',
      path: s.path === 'keep' ? 'keep' : 'clear',
    };
  } catch {
    return { ...readChoices(), write: WRITE_DEFAULT, beta: false, coach: true, mode: 'pick', path: 'clear' };
  }
}
const settings = loadSettings();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* private mode */ } };

equationForm($('equation-options'), settings, 'es', () => { save(); newEquation(); });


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
  if (!settings.write) finishWriting();
  showBeta();
});
betaToggle.addEventListener('change', () => {
  settings.beta = betaToggle.checked;
  save();
  showBeta();
});
const coachToggle = $('coach-toggle');
coachToggle.checked = settings.coach;
coachToggle.addEventListener('change', () => {
  settings.coach = coachToggle.checked;
  save();
  showCoach();
  if (settings.coach && eq && !notes.at(-1)?.entries.length) greet();
});

// ---- Beta, who does the writing when her switch is on ----
// She is drawn by the Meet the Helpers page (characters.js) and moves so that the tip of her
// pencil follows the chalk as it writes each piece.
const wrap = board.parentElement;
const betaEl = document.createElement('div');
betaEl.className = 'es-beta';
betaEl.setAttribute('aria-hidden', 'true');
betaEl.innerHTML = characterSvg(findCharacter('beta'));
wrap.append(betaEl);
const BETA_W = 92; // px; her drawing is 200 x 260
const BETA_SCALE = BETA_W / 200;
const TIP = { x: 171.5, y: 224 }; // the pencil tip, in her drawing's units
let betaAt = null; // { x, y } where the pencil tip is resting
let route = []; // pieces she is writing: { start, end, x0, x1, y } in performance.now() time
let betaFrame = 0;
let restAt = null; // where she is stepping to after writing

const betaOn = () => settings.write && settings.beta;
function showBeta() {
  betaEl.hidden = !betaOn();
  wrap.classList.toggle('es-with-beta', betaOn());
  if (betaEl.hidden) { route = []; return; }
  if (!betaAt) restBeta();
  placeBeta(betaAt.x, betaAt.y, false);
}
function placeBeta(x, y, writing) {
  const maxX = wrap.scrollWidth - BETA_W + TIP.x * BETA_SCALE - 4;
  const cx = Math.min(Math.max(x, TIP.x * BETA_SCALE), maxX);
  betaEl.style.transform = `translate(${cx - TIP.x * BETA_SCALE}px, ${y - TIP.y * BETA_SCALE}px)`;
  betaEl.classList.toggle('writing', writing);
}
// Where she waits: in the top right corner, above the work and away from Delta's bubble. She
// walks down only to write, then comes back up here.
function homeSpot() {
  return { x: wrap.scrollLeft + wrap.clientWidth - BETA_W + TIP.x * BETA_SCALE - 10, y: TIP.y * BETA_SCALE + 4 };
}
function restBeta() { betaAt = homeSpot(); }
// A piece's ink, relative to the board's frame (so it scrolls with the board).
function contentRect(el) {
  const range = document.createRange();
  range.selectNodeContents(el);
  const r = range.getBoundingClientRect();
  const w = wrap.getBoundingClientRect();
  const left = r.left - w.left + wrap.scrollLeft - wrap.clientLeft;
  const top = r.top - w.top + wrap.scrollTop - wrap.clientTop;
  return { left, right: left + r.width, top, bottom: top + r.height, width: r.width };
}
// Where the pencil goes along a piece: measured when needed, so a late font or a resize can't
// leave her writing in the wrong place.
function inkLine(seg) {
  const ink = contentRect(seg.c);
  const y = seg.c.classList.contains('es-seprow') ? (ink.top + ink.bottom) / 2 : ink.bottom - (ink.bottom - ink.top) * 0.2;
  return { x0: ink.left, x1: ink.right, y };
}
function moveBeta(now) {
  betaFrame = 0;
  if (!betaOn()) return;
  route = route.filter((seg, i) => seg.end > now - 1000 || i === route.length - 1);
  let pos = betaAt;
  let writing = false;
  const next = route.find((seg) => seg.end > now);
  if (next) {
    restAt = null;
    const line = inkLine(next);
    if (now >= next.start) {
      const f = (now - next.start) / (next.end - next.start);
      pos = { x: line.x0 + (line.x1 - line.x0) * f, y: line.y + Math.sin(now / 45) * 1.5 };
      writing = true;
    } else {
      // Walking to the next piece: go there in the gap before it starts.
      if (!next.from) next.from = { ...betaAt, at: now };
      const f = Math.min(1, (now - next.from.at) / Math.max(1, next.start - next.from.at));
      pos = { x: next.from.x + (line.x0 - next.from.x) * f, y: next.from.y + (line.y - next.from.y) * f };
    }
    betaFrame = requestAnimationFrame(moveBeta);
  } else if (route.length) {
    // Done: go back up to her corner, so she doesn't stand over the work or Delta's bubble.
    restAt = homeSpot();
    route = [];
  }
  if (!route.length && restAt) {
    pos = { x: pos.x + (restAt.x - pos.x) * 0.15, y: pos.y + (restAt.y - pos.y) * 0.15 };
    if (Math.abs(restAt.x - pos.x) + Math.abs(restAt.y - pos.y) < 0.5) { pos = restAt; restAt = null; }
    else betaFrame = requestAnimationFrame(moveBeta);
  }
  betaAt = pos;
  placeBeta(pos.x, pos.y, writing);
}

// ---- Delta, the coach ----
// Stands in the lower left corner of the board with a speech bubble. Gives a hint for the next
// step when asked (a question first, then the move and why), greets each new problem and cheers
// the answer. Everything Delta says goes in the notes beside the board, with what prompted it.
const boardcol = $('boardcol');
const transcript = $('transcript');
const log = $('log');
const deltaEl = document.createElement('div');
deltaEl.className = 'es-delta';
deltaEl.innerHTML = `<div class="es-delta-fig" aria-hidden="true">${characterSvg(findCharacter('delta'))}</div>`
  + '<p class="es-bubble" role="status" aria-live="polite"></p>';
boardcol.append(deltaEl);
const bubble = deltaEl.querySelector('.es-bubble');
const deltaFig = deltaEl.querySelector('.es-delta-fig');
// The bubble can be tapped away, so it doesn't sit over the work.
bubble.addEventListener('click', () => { bubble.hidden = true; });
let bubbleTimer = 0;
let talkTimer = 0;

function showCoach() {
  deltaEl.hidden = transcript.hidden = hintBtn.hidden = !settings.coach;
  wrap.classList.toggle('es-with-delta', settings.coach);
  boardcol.parentElement.classList.toggle('es-coached', settings.coach);
  boardcol.closest('.es-panel').classList.toggle('es-coached-panel', settings.coach);
  if (!settings.coach) stopTalking();
}
function face(expr) {
  for (const g of deltaFig.querySelectorAll('[data-expr]')) g.style.display = g.dataset.expr === expr ? '' : 'none';
}
function stopTalking() {
  clearInterval(talkTimer);
  talkTimer = 0;
  const talk = deltaFig.querySelector('[data-part="mouth-talk"]');
  if (talk) talk.style.display = 'none';
  for (const m of deltaFig.querySelectorAll('[data-role="mouth"]')) m.style.display = '';
  deltaEl.classList.remove('talking');
}
// Delta's mouth opens and shuts for a moment, longer for more to say.
function talk(text) {
  stopTalking();
  const talkMouth = deltaFig.querySelector('[data-part="mouth-talk"]');
  const mouths = deltaFig.querySelectorAll('[data-role="mouth"]');
  let open = false;
  let left = Math.min(14, 4 + Math.round(text.length / 18));
  deltaEl.classList.add('talking');
  talkTimer = setInterval(() => {
    open = !open && left > 1;
    if (talkMouth) talkMouth.style.display = open ? '' : 'none';
    for (const m of mouths) m.style.display = open ? 'none' : '';
    if (--left <= 0) stopTalking();
  }, 140);
}
const when = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

// Delta's notes, one list per problem (the last 30). The arrows above the notes go back to an
// earlier problem's notes; anything new Delta says brings the notes back to this problem.
const notes = []; // { no, title, entries: [<li>] }
let problemNo = 0;
let viewing = -1;
function startNotes(title) {
  notes.push({ no: ++problemNo, title, entries: [] });
  while (notes.length > 30) notes.shift();
  viewing = notes.length - 1;
  renderNotes();
}
function renderNotes() {
  const p = notes[viewing];
  log.replaceChildren(...(p ? p.entries : []));
  $('notes-title').textContent = p ? (viewing === notes.length - 1 ? `Problem ${p.no} (this one)` : `Problem ${p.no}`) : '';
  $('notes-problem').textContent = p ? p.title : '';
  $('notes-prev').disabled = viewing <= 0;
  $('notes-next').disabled = viewing >= notes.length - 1;
  $('notes-now').hidden = viewing >= notes.length - 1;
  log.scrollTop = log.scrollHeight;
}
$('notes-prev').addEventListener('click', () => { if (viewing > 0) { viewing--; renderNotes(); } });
$('notes-next').addEventListener('click', () => { if (viewing < notes.length - 1) { viewing++; renderNotes(); } });
$('notes-now').addEventListener('click', () => { viewing = notes.length - 1; renderNotes(); });
function hideBubble() {
  clearTimeout(bubbleTimer);
  bubble.hidden = true;
}

/**
 * Delta says something: in the bubble, and in the notes with what prompted it. With fade, the
 * bubble goes away again after that many milliseconds (a short cheer).
 */
function say(text, why, expr = 'happy', { fade = 0 } = {}) {
  if (!settings.coach || !text) return;
  clearTimeout(bubbleTimer);
  if (fade) bubbleTimer = setTimeout(hideBubble, fade);
  bubble.textContent = text;
  bubble.hidden = false;
  bubble.classList.remove('es-pop');
  void bubble.offsetWidth;
  bubble.classList.add('es-pop');
  face(expr);
  talk(text);
  const li = document.createElement('li');
  li.className = `es-entry es-entry-${expr}`;
  const head = document.createElement('span');
  head.className = 'es-why';
  head.textContent = `${why} · ${when()}`;
  const body = document.createElement('p');
  body.textContent = text;
  li.append(head, body);
  if (!notes.length) startNotes('');
  notes.at(-1).entries.push(li);
  if (viewing !== notes.length - 1) { viewing = notes.length - 1; renderNotes(); return; }
  log.append(li);
  log.scrollTop = log.scrollHeight;
}

// ---- The problem, and what is on the board ----
let eq = null;
let v = 'x';
let fractions = false; // whether the problem has fractions to keep or clear
let steps = []; // the steps on the board: in read mode the whole solution, in pick mode the moves picked so far (and, once solved, the answer and check)
let switchAt = null; // read mode, keeping the fractions: clear them after this many steps
let picked = []; // pick mode: the steps picked so far (Undo takes the last one off)
let options = []; // pick mode: the moves to choose from now
let finished = false; // pick mode: solved, with the answer and check written
let units = 0; // the last line on the board (line 0 is the problem)
let shown = 0; // the last line showing
let unitStep = []; // the step each line belongs to (-1 for the problem)
const inkAt = new WeakMap(); // when each piece finishes being written (performance.now() time)
let hint = { key: '', level: 0 }; // how many hints Delta has given for the step to come
const hinted = new Set(); // steps a hint was given for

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

function cell(cls, html, u, rows = 0) {
  const d = document.createElement('div');
  d.className = cls;
  d.innerHTML = html;
  d.dataset.step = u;
  d.hidden = u > shown;
  if (rows > 1) d.style.gridRow = `span ${rows}`;
  board.append(d);
  return d;
}
const wrapExpr = (h) => `<span class="es-expr">${h}</span>`;

function lineCells(ln, u, note) {
  const n = note ? '' : null;
  switch (ln.kind) {
    case 'verdict':
      cell('es-verdict', `<span>${ln.l}</span>`, u);
      return;
    case 'side':
      if (ln.wide) { cell('v3-side v3-wide', ln.wide, u); return; }
    // falls through
    case 'prod':
    case 'op': {
      const cls = { side: 'v3-side', prod: 'v3-prodrow', op: 'v3-oprow' }[ln.kind];
      cell(`es-l ${cls}`, wrapExpr(ln.l || ''), u);
      cell(`es-eq ${cls}`, '', u);
      cell(`es-r ${cls}`, wrapExpr(ln.r || ''), u);
      break;
    }
    default: {
      const extra = ln.kind === 'check' ? ' es-checkline' : ln.kind === 'den' ? ' v3-denline' : ln.arrows ? ' v3-arrowline' : '';
      const box = ln.answer ? ' es-box' : '';
      cell(`es-l${extra}${box}`, wrapExpr(ln.l), u);
      cell(`es-eq${extra}${box}`, '=', u);
      cell(`es-r${extra}${box}`, wrapExpr(ln.r) + (ln.done ? '<span class="es-tick" aria-label="checks">✓</span>' : ''), u);
    }
  }
  if (n !== null) cell('es-note', n, u);
}

function draw() {
  board.innerHTML = '';
  unitStep = [-1];
  cell('es-task v3-task', `<span class="v3-no">${problemNo}</span>${taskFor(eq).replace(/(\w)\.$/, '<i class="es-var">$1</i>.')}`, 0);
  const start = startLine(eq);
  lineCells(start, 0, false);
  cell('es-note', 'The problem, as it is written.', 0);
  let u = 0;
  steps.forEach((s, i) => {
    const first = u + 1;
    const branch = reading() && settings.path === 'keep' && s.after && !solvedState(s.after, v) && (switchAt === null || i < switchAt) && !steps.slice(0, i + 1).some((t) => t.id === 'clear')
      ? branchAfter(s) : null;
    const rows = 1 + s.lines.length + (branch ? 1 : 0);
    // The heading, with the summary beside the step's lines and the details behind More.
    const tag = s.check || s.solution ? '' : pathTag(i);
    const mark = s.picked ? `<span class="v3-picked${s.meh ? ' v3-meh' : ''}">You picked ${s.picked}${s.meh ? ': allowed, but not a help' : ''}</span>` : '';
    cell(s.check ? 'es-checkhead v3-head' : 'v3-head',
      `<span class="v3-stepno">${s.check ? '' : `Step ${i + 1}`}</span> ${s.title}${tag ? ` <span class="v3-path">${tag}</span>` : ''}${mark}`, first);
    const sum = cell('es-note v3-sum', `<p>${s.summary}</p>${s.details?.length
      ? `<button type="button" class="v3-more" aria-expanded="false">More</button><ul class="v3-details" hidden>${s.details.map((d) => `<li>${d}</li>`).join('')}</ul>` : ''}`, first, rows);
    sum.dataset.sum = '1';
    s.lines.forEach((ln, j) => {
      u = first + j;
      unitStep[u] = i;
      lineCells(ln, u, false);
    });
    if (branch) {
      cell('v3-branch', `<span class="v3-branch-head">Or clear the fractions here:</span> ${branch.html} `
        + `<button type="button" class="v3-switch" data-after="${i + 1}">Clear the fractions from here</button>`, u);
    }
  });
  units = u;
  shown = Math.min(shown, units);
  for (const c of board.children) c.hidden = Number(c.dataset.step) > shown;
}

board.addEventListener('click', (e) => {
  const more = e.target.closest('.v3-more');
  if (more) {
    const list = more.nextElementSibling;
    list.hidden = !list.hidden;
    more.textContent = list.hidden ? 'More' : 'Less';
    more.setAttribute('aria-expanded', String(!list.hidden));
    drawMarks();
    return;
  }
  const sw = e.target.closest('.v3-switch');
  if (sw) switchToClear(Number(sw.dataset.after));
});

// ---- The marks: rings, boxes and arrows, drawn over the board in chalk ----
const COLOURS = { m: '#ffa3a3', x: '#a8d8ff', n: '#ffc98a' };
const NS = 'http://www.w3.org/2000/svg';
function wobble(x, y, w, h, round) {
  // A hand-drawn loop: an ellipse (or a rounded box) that doesn't quite close.
  if (!round) {
    const r = 6;
    return `M${x + r},${y + 1} L${x + w - r},${y - 1} Q${x + w + 1},${y} ${x + w},${y + r} L${x + w + 1},${y + h - r} Q${x + w},${y + h + 1} ${x + w - r},${y + h}`
      + ` L${x + r},${y + h + 1} Q${x - 1},${y + h} ${x},${y + h - r} L${x - 1},${y + r} Q${x},${y - 1} ${x + r + 4},${y}`;
  }
  const cx = x + w / 2; const cy = y + h / 2; const rx = w / 2; const ry = h / 2;
  const pts = [];
  for (let k = 0; k <= 26; k++) {
    const a = -Math.PI * 0.62 + (k / 24) * Math.PI * 2;
    const f = 1 + 0.04 * Math.sin(k * 1.7);
    pts.push(`${(cx + rx * f * Math.cos(a)).toFixed(1)},${(cy + ry * f * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join(' L')}`;
}
function drawMarks() {
  let svg = board.querySelector('.v3-marks');
  if (!svg) {
    svg = document.createElementNS(NS, 'svg');
    svg.classList.add('v3-marks');
    svg.setAttribute('aria-hidden', 'true');
  }
  board.append(svg); // last, so it sits on top
  svg.replaceChildren();
  svg.setAttribute('width', board.scrollWidth);
  svg.setAttribute('height', board.scrollHeight);
  const b = board.getBoundingClientRect();
  const now = performance.now();
  const rel = (el) => { const r = el.getBoundingClientRect(); return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height }; };
  const path = (d, colour, owner, arrow = false) => {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('stroke', colour);
    p.setAttribute('pathLength', '1');
    if (arrow) p.classList.add('v3-arrow');
    const wait = (inkAt.get(owner) ?? 0) - now;
    if (wait > -50) { p.classList.add('v3-ink'); p.style.animationDelay = `${Math.max(0, wait) / 1000}s`; }
    svg.append(p);
  };
  for (const el of board.querySelectorAll('.v3-c')) {
    const owner = el.closest('[data-step]');
    if (!owner || owner.hidden) continue;
    const r = rel(el);
    const ringed = el.dataset.ring;
    const colour = COLOURS[ringed ?? 'n'];
    const pad = ringed ? 5 : 4;
    path(wobble(r.x - pad, r.y - pad / 2, r.w + 2 * pad, r.h + pad, Boolean(ringed)), colour, owner);
    for (const id of (el.dataset.arrows || '').split(' ').filter(Boolean)) {
      const t = document.getElementById(id);
      if (!t) continue;
      const q = rel(t);
      const x1 = r.x + r.w / 2; const y1 = r.y - 3;
      const x2 = q.x + q.w / 2; const y2 = q.y + 2;
      const lift = 18 + Math.abs(x2 - x1) * 0.12;
      const cx = (x1 + x2) / 2; const cy = Math.min(y1, y2) - lift;
      // The arrowhead, along the curve's last stretch.
      const ang = Math.atan2(y2 - cy, x2 - cx);
      const hl = 8;
      const h1 = `${x2 - hl * Math.cos(ang - 0.45)},${y2 - hl * Math.sin(ang - 0.45)}`;
      const h2 = `${x2 - hl * Math.cos(ang + 0.45)},${y2 - hl * Math.sin(ang + 0.45)}`;
      path(`M${x1},${y1} Q${cx},${cy} ${x2},${y2} M${h1} L${x2},${y2} L${h2}`, COLOURS.m, owner, true);
    }
  }
  boxAnswer();
}

// A box around the answer line, from the x to the number.
function boxAnswer() {
  const old = board.querySelector('.es-boxdraw');
  const l = board.querySelector('.es-l.es-box');
  const r = board.querySelector('.es-r.es-box');
  if (!l || l.hidden) { old?.remove(); return; }
  const b = board.getBoundingClientRect();
  const a = l.querySelector('.es-expr').getBoundingClientRect();
  const z = r.querySelector('.es-expr').getBoundingClientRect();
  const pad = 10;
  const box = old || document.createElement('div');
  if (!old) {
    box.className = 'es-boxdraw';
    const wait = (inkAt.get(r) ?? 0) - performance.now();
    if (wait > -50) {
      box.classList.add('es-write');
      box.style.setProperty('--delay', `${Math.max(0, wait) / 1000}s`);
      box.style.setProperty('--dur', '0.6s');
    }
  }
  box.dataset.step = l.dataset.step;
  Object.assign(box.style, {
    left: `${a.left - b.left - pad}px`,
    top: `${Math.min(a.top, z.top) - b.top - pad / 2}px`,
    width: `${z.right - a.left + 2 * pad}px`,
    height: `${Math.max(a.bottom, z.bottom) - Math.min(a.top, z.top) + pad}px`,
  });
  if (!old) board.append(box);
}

// How long chalk takes to write a piece: longer for more to write.
const writeTime = (el) => {
  const n = [...el.querySelectorAll('.es-expr, .v3-wide, .v3-branch-head')].reduce((s, e) => s + e.textContent.trim().length, 0)
    || el.textContent.trim().length;
  return n === 0 ? 0 : Math.min(0.12 + n * 0.045, 1.6);
};
let chalkFreeAt = 0;

// Shows everything that is still being written, at once.
function finishWriting() {
  for (const c of board.children) c.classList?.remove('es-write', 'es-new');
  chalkFreeAt = 0;
  route = [];
  for (const c of board.children) inkAt.delete(c);
}

// Shows lines up to n. mode 'write' writes the new ones in chalk when the toggle is on; false
// shows them at once.
function show(n, mode = 'write', speed = 1) {
  if (mode === 'write' && !settings.write) mode = false;
  const now = performance.now();
  shown = Math.max(0, Math.min(n, units));
  let t = mode === 'write' ? Math.max(0, (chalkFreeAt - now) / 1000) : 0;
  const written = [];
  for (const c of board.children) {
    if (c.classList.contains('es-boxdraw') || c.classList.contains('v3-marks')) continue;
    const step = Number(c.dataset.step);
    const appears = c.hidden && step <= shown;
    c.hidden = step > shown;
    if (!appears) continue;
    c.classList.remove('es-new', 'es-write');
    if (mode !== 'write') { inkAt.delete(c); continue; }
    if (c.dataset.sum) { c.style.setProperty('--delay', `${t}s`); c.classList.add('es-new'); continue; } // the summary fades in as its step starts
    const dur = writeTime(c) * speed;
    if (dur === 0) continue;
    if (betaOn()) t += 0.18 * speed; // time for Beta to walk over to the next piece
    written.push({ c, t, dur });
    c.style.setProperty('--delay', `${t}s`);
    c.style.setProperty('--dur', `${dur}s`);
    void c.offsetWidth; // restart the animation
    c.classList.add('es-write');
    t += dur;
    inkAt.set(c, now + t * 1000);
  }
  if (mode === 'write') chalkFreeAt = now + t * 1000 + 400;
  if (betaOn() && mode !== 'write') { route = []; restBeta(); placeBeta(betaAt.x, betaAt.y, false); }
  drawMarks();
  for (const w of written) {
    const box = w.c.getBoundingClientRect();
    const ink = contentRect(w.c);
    const wr = wrap.getBoundingClientRect();
    const cellLeft = box.left - wr.left + wrap.scrollLeft - wrap.clientLeft;
    const from = box.width ? Math.max(0, Math.min(100, ((ink.left - cellLeft) / box.width) * 100)) : 0;
    w.c.style.setProperty('--from', `${from}%`);
    if (betaOn()) route.push({ start: now + w.t * 1000, end: now + (w.t + w.dur) * 1000, c: w.c });
  }
  if (betaOn() && route.length && !betaFrame) betaFrame = requestAnimationFrame(moveBeta);
  updateControls();
}

function updateControls() {
  const read = reading();
  nextBtn.hidden = !read;
  undoBtn.hidden = read;
  allBtn.textContent = read ? 'Show all' : 'Show the rest';
  if (read) {
    const total = steps.length;
    const at = unitStep[shown] ?? -1;
    count.textContent = shown === 0
      ? `${total} steps to go${eq.solution === 'one' ? ', counting the check' : ''}.`
      : shown === units ? (eq.solution === 'one' ? 'Solved and checked.' : 'Solved.') : `Step ${at + 1} of ${total}`;
    nextBtn.disabled = allBtn.disabled = shown === units;
    hideBtn.disabled = shown === 0;
  } else {
    count.textContent = finished ? (eq.solution === 'one' ? 'Solved and checked.' : 'Solved.') : `Step ${picked.length + 1}: pick a move.`;
    allBtn.disabled = finished;
    undoBtn.disabled = hideBtn.disabled = !picked.length;
  }
  renderPick();
}

// ---- Pick each step ----
let feedback = { text: '', kind: '' };
function renderPick() {
  pickBox.hidden = reading() || finished;
  if (pickBox.hidden) return;
  const n = picked.length + 1;
  pickBox.innerHTML = `<p class="v3-ask">Step ${n}: what would you do next?</p><div class="v3-opts">${options.map((o) => (
    `<button type="button" class="v3-opt" data-key="${o.key}"><span class="v3-key">${o.key}</span><span>${o.label}</span></button>`)).join('')}</div>`
    + (feedback.text ? `<p class="v3-fb v3-fb-${feedback.kind}" role="status">${feedback.text}</p>` : '');
}
pickBox.addEventListener('click', (e) => {
  const b = e.target.closest('.v3-opt');
  if (b) choose(options.find((o) => o.key === b.dataset.key));
});

function rebuild() {
  const st = pickState();
  finished = Boolean(solvedState(st, v));
  steps = finished ? finishSteps(eq, picked) : picked;
  options = finished ? [] : choices(eq, st);
  draw();
}

const plainText = plain;
function choose(c) {
  if (!c) return;
  const why = `You picked ${c.key}: ${plainText(c.label)}`;
  if (c.kind === 'wrong') {
    feedback = { text: `${plainText(c.label)}? Not quite. ${c.why} Pick again.`, kind: 'wrong' };
    renderPick();
    say(answerPick(c, []), why, 'think');
    return;
  }
  const others = options.filter((o) => o.kind === 'good' && o !== c).map((o) => o.label);
  picked.push({ ...c.step, picked: c.key, meh: c.kind === 'meh' });
  const before = shown;
  rebuild();
  feedback = c.kind === 'meh'
    ? { text: `${plainText(c.why)} Undo takes it back.`, kind: 'meh' }
    : { text: `Good move.${others.length ? ` ${others.map(plainText).join(' or ')} would also work.` : ''}`, kind: 'good' };
  shown = before;
  show(units);
  const end = steps.at(-1);
  if (finished) say(cheer(end, false, 0) || ALL_DONE, why, 'happy', { fade: 6000 });
  else say(answerPick(c, others), why, c.kind === 'meh' ? 'think' : 'happy', { fade: c.kind === 'good' && !hinted.has(picked.length) ? 5000 : 0 });
}

undoBtn.addEventListener('click', () => {
  if (!picked.length) return;
  picked.pop();
  feedback = { text: '', kind: '' };
  finishWriting();
  rebuild();
  show(units, false);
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
  const keep = shown;
  readSolution();
  shown = keep;
  for (const c of board.children) if (!c.classList.contains('v3-marks')) c.hidden = Number(c.dataset.step) > shown;
  show(shown + 1);
  say(SWITCHED, 'You chose to clear the fractions', 'happy', { fade: 5000 });
}

// ---- Delta's hints, for the step to come ----
function comingStep() {
  if (reading()) {
    const i = unitStep[shown + 1];
    return i === undefined ? null : { key: `r${i}`, step: steps[i], no: i + 1 };
  }
  if (finished) return null;
  const st = pickState();
  const move = nextMove(st, v, settings.path);
  const step = move && makeStep(st, v, move);
  return step ? { key: `p${picked.length}`, step, no: picked.length + 1 } : null;
}
function giveHint() {
  const next = comingStep();
  if (!next) { say(ALL_DONE, 'You asked for a hint', 'happy'); return; }
  if (hint.key !== next.key) hint = { key: next.key, level: 0 };
  const hints = hintsFor(next.step);
  const why = `You asked for ${hint.level === 0 ? 'a hint' : 'another hint'} on step ${next.no}`;
  if (hint.level < hints.length) {
    say(hints[hint.level], why, hint.level === 0 ? 'think' : 'happy');
    hinted.add(next.no);
    hint.level++;
  } else say(OUT_OF_HINTS, why, 'think');
}

function greet() {
  const first = solveSteps(eq, settings.path)[0];
  say(greeting(eq, first, settings.mode, fractions), 'New problem', 'happy');
}

// ---- New problem, and starting over ----
function startProblem() {
  finishWriting();
  shown = 0;
  switchAt = null;
  picked = [];
  feedback = { text: '', kind: '' };
  hint = { key: '', level: 0 };
  hinted.clear();
  pathBox.hidden = !fractions;
  if (reading()) { finished = false; readSolution(); } else rebuild();
  show(0, 'write');
  if (!reading()) show(units, 'write');
}
function newEquation() {
  eq = makeEquation(settings, Math.random, eq ? eq.text : '');
  v = eq.solveFor ?? 'x';
  fractions = fractionProblem(eq);
  route = [];
  startNotes(eq.text);
  startProblem();
  greet();
}

nextBtn.addEventListener('click', () => {
  show(shown + 1);
  const i = unitStep[shown];
  // A step just finished: a cheer for it, or the bubble goes so an old hint doesn't stay up.
  if (i !== undefined && unitStep[shown + 1] !== i) {
    const text = cheer(steps[i], hinted.has(i + 1), i + 1);
    if (text) say(text, `You pressed Next step (step ${i + 1})`, 'happy', { fade: 4000 });
    else hideBubble();
  }
});
allBtn.addEventListener('click', () => {
  if (!reading()) { const before = shown; finishForMe(); shown = before; }
  show(units, 'write', 0.55);
  say(SHOW_ALL, `You pressed ${reading() ? 'Show all' : 'Show the rest'}`, 'happy');
});
hideBtn.addEventListener('click', () => {
  startProblem();
  say(START_OVER, 'You pressed Start over', 'happy');
});
newBtn.addEventListener('click', newEquation);
hintBtn.addEventListener('click', giveHint);

// The mode, and the fractions path, chosen above the board.
const pathBox = $('path-choice');
for (const input of document.querySelectorAll('input[name="v3-mode"]')) {
  input.checked = input.value === settings.mode;
  input.addEventListener('change', () => { settings.mode = input.value; save(); startProblem(); greet(); });
}
for (const input of document.querySelectorAll('input[name="v3-path"]')) {
  input.checked = input.value === settings.path;
  input.addEventListener('change', () => {
    settings.path = input.value;
    save();
    if (reading()) { switchAt = null; const keep = shown; readSolution(); shown = Math.min(keep, units); show(shown, false); } else { draw(); show(units, false); }
  });
}

window.addEventListener('resize', () => {
  drawMarks();
  if (betaOn() && !route.length && !restAt) { restBeta(); placeBeta(betaAt.x, betaAt.y, false); }
});
// The board changes size when the handwriting font arrives: draw the marks again.
if (window.ResizeObserver) new ResizeObserver(() => drawMarks()).observe(board);
document.fonts?.addEventListener?.('loadingdone', () => drawMarks());
document.fonts?.ready.then(() => drawMarks());

showBeta();
showCoach();
newEquation();
