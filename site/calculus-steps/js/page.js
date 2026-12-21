// The Calculus Steps page: makes a derivative problem and writes its solution on the board, one
// line at a time. It started as a copy of the Equation Steps page; the two can change on their own.
import { DERIVATIVE_TYPES, LEVELS, makeDerivative } from './derivatives.js';
import { FUNCTION_TYPES } from './functions.js';
import { INTEGRAL_TYPES, INTEGRAL_FORMS, makeIntegral } from './integrals.js';
import { graphSvg } from './graph.js';
import { characterSvg, findCharacter } from '../../characters/js/characters.js';
import { hintsFor, taskFor, greeting, cheer, OUT_OF_HINTS, ALL_DONE, SHOW_ALL, START_OVER } from './coach.js';

const $ = (id) => document.getElementById(id);
const board = $('board');
const count = $('count');
const nextBtn = $('next');
const allBtn = $('all');
const hideBtn = $('hide');
const newBtn = $('new');
const hintBtn = $('hint');

const KEY = 'cs-settings';
// The kinds of problem, in groups (integrals can be a second group).
const GROUPS = [['Derivatives', DERIVATIVE_TYPES], ['Integrals', INTEGRAL_TYPES]];
const ALL_TYPES = GROUPS.flatMap(([, list]) => list);
// Writing each line out in chalk starts on, unless the device asks for less motion.
const WRITE_DEFAULT = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY)) || {};
    return {
      type: ALL_TYPES.some((t) => t.id === s.type) ? s.type : 'power',
      level: LEVELS.some((l) => l.id === s.level) ? s.level : 'easy',
      write: typeof s.write === 'boolean' ? s.write : WRITE_DEFAULT,
      beta: s.beta === true,
      coach: s.coach !== false,
      form: INTEGRAL_FORMS.some((f) => f.id === s.form) ? s.form : 'indefinite',
      functions: Array.isArray(s.functions) && s.functions.some((f) => FUNCTION_TYPES.some((t) => t.id === f))
        ? s.functions.filter((f) => FUNCTION_TYPES.some((t) => t.id === f)) : ['x'],
    };
  } catch {
    return { type: 'power', level: 'easy', write: WRITE_DEFAULT, beta: false, coach: true, functions: ['x'], form: 'indefinite' };
  }
}
const settings = loadSettings();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* private mode */ } };

function chips(box, name, list, current, onPick) {
  if (typeof box === 'string') box = $(box);
  for (const item of list) {
    const label = document.createElement('label');
    label.className = 'es-chip';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = name;
    input.value = item.id;
    input.checked = item.id === current;
    input.addEventListener('change', () => onPick(item.id));
    label.append(input, item.label);
    box.append(label);
  }
}
// The kinds of problem, in groups when there is more than one (such as derivatives and integrals).
for (const [title, list] of GROUPS) {
  if (GROUPS.length === 1) {
    chips('type-options', 'type', list, settings.type, (id) => { settings.type = id; save(); newEquation(); });
    continue;
  }
  const group = document.createElement('div');
  group.className = 'es-group';
  const head = document.createElement('span');
  head.className = 'es-group-name';
  head.textContent = title;
  const row = document.createElement('div');
  row.className = 'es-chips';
  group.append(head, row);
  $('type-options').append(group);
  chips(row, 'type', list, settings.type, (id) => { settings.type = id; save(); syncForm(); newEquation(); });
}
// The functions to use: any of them, at least one.
const FN_HTML = { log: 'log<sub><i>b</i></sub> <i>x</i>', exp: '<i>b</i><sup><i>x</i></sup>', e: 'e<sup><i>x</i></sup>', x: '<i>x</i><sup><i>n</i></sup>' };
for (const fn of FUNCTION_TYPES) {
  const label = document.createElement('label');
  label.className = 'es-chip es-fnchip';
  label.title = fn.label;
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.value = fn.id;
  input.checked = settings.functions.includes(fn.id);
  input.addEventListener('change', () => {
    const on = [...$('function-options').querySelectorAll('input:checked')].map((i) => i.value);
    if (!on.length) { input.checked = true; return; } // keep at least one
    settings.functions = on;
    save();
    if (settings.type !== 'power') newEquation();
  });
  const text = document.createElement('span');
  text.innerHTML = FN_HTML[fn.id] || fn.sample.replace(/ x$/, ' <i>x</i>');
  label.append(input, text);
  $('function-options').append(label);
}
// Definite or indefinite: only for integrals.
chips('form-options', 'form', INTEGRAL_FORMS, settings.form, (id) => { settings.form = id; save(); newEquation(); });
const isIntegral = () => INTEGRAL_TYPES.some((t) => t.id === settings.type);
function syncForm() { $('form-fieldset').hidden = !isIntegral(); }
syncForm();
chips('level-options', 'level', LEVELS, settings.level, (id) => { settings.level = id; save(); newEquation(); });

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
  if (settings.coach && eq && !notes.at(-1)?.entries.length) say(greeting(eq), 'New problem', 'happy');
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
let hint = { step: -1, level: 0 }; // how many hints Delta has given for the step to come
const hinted = new Set(); // steps a hint was given for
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
const stepName = (i) => `step ${i} of ${eq.steps.length - 1}`;
function giveHint() {
  const next = shown + 1;
  if (next >= eq.steps.length) { say(ALL_DONE, 'You asked for a hint', 'happy'); return; }
  if (hint.step !== next) hint = { step: next, level: 0 };
  const hints = hintsFor(eq, next);
  const why = `You asked for ${hint.level === 0 ? 'a hint' : 'another hint'} on ${stepName(next)}`;
  if (hint.level < hints.length) {
    // The first hint is a question to think about; the next one gives the move and why.
    say(hints[hint.level], why, hint.level === 0 ? 'think' : 'happy');
    hinted.add(next);
    hint.level++;
  } else {
    say(OUT_OF_HINTS, why, 'think');
  }
}
// After the Next step button: a short cheer for the answer, the check, or a step a hint was
// asked for, which then goes away. Otherwise the bubble goes, so an old hint doesn't stay up.
function afterStep(i) {
  const text = cheer(eq, i, hinted.has(i));
  if (text) say(text, `You pressed Next step (${stepName(i)})`, 'happy', { fade: 4000 });
  else hideBubble();
}

let eq = null;
let shown = 0; // the last step on the board

function cell(cls, html, step) {
  const d = document.createElement('div');
  d.className = cls;
  d.innerHTML = html;
  d.dataset.step = step;
  d.hidden = true;
  board.append(d);
  return d;
}
// The handwriting font has no prime mark (as in f′), so primes are drawn in a plain font.
const expr = (w) => `<span class="es-expr">${w.html.replace(/′/g, '<span class="es-prime">′</span>')}</span>`;

function draw() {
  board.innerHTML = '';
  // What the problem asks for, at the top of the board.
  cell('es-task', taskFor(eq).replace(/\bx\b/, '<i class="es-var">x</i>'), 0);
  // A definite integral: a sketch of the graph with the area shaded, before the work.
  if (eq.kind === 'integral' && eq.limits) {
    const [a, b] = eq.limits;
    cell('es-graph', graphSvg(eq.f, a.v, b.v, a.text, b.text), 0);
  }
  let checkStarted = false;
  eq.steps.forEach((s, i) => {
    if (s.kind === 'op') {
      // An operation with a dotted line under it, or for a division, a fraction bar with the
      // number under it.
      const den = s.op.style === 'den';
      const cls = den ? 'es-oprow es-denrow' : 'es-oprow';
      // A division gets a dotted line under the number too, before the 1x line.
      const opHtml = `<span class="es-op">${s.op.html}</span><span class="es-rule"></span>`
        + (den ? '<span class="es-rule es-rule-under"></span>' : '');
      const l = cell(`es-l ${cls}`, opHtml, i);
      l.dataset.under = s.op.under;
      cell(`es-eq ${cls}`, '', i);
      const r = cell(`es-r ${cls}`, opHtml, i);
      r.dataset.under = s.op.under;
      cell('es-note es-opnote', s.note, i);
    }
    if (s.sep) {
      // A dotted line under the line above, then the same line tidied up.
      const rule = '<span class="es-rule"></span>';
      cell('es-l es-oprow es-seprow', rule, i).dataset.under = 'line';
      cell('es-eq es-oprow es-seprow', '', i);
      cell('es-r es-oprow es-seprow', rule, i).dataset.under = 'line';
      cell('es-note es-seprow', '', i);
    }
    if (s.kind === 'check' && !checkStarted) {
      checkStarted = true;
      cell('es-checkhead', 'Check', i);
    }
    const extra = s.kind === 'check' ? ' es-checkline' : s.rule ? ' es-ruleline' : '';
    const box = s.answer ? ' es-box' : '';
    cell(`es-l${extra}${box}`, expr(s.left), i);
    cell(`es-eq${extra}${box}`, '=', i);
    cell(`es-r${extra}${box}`, expr(s.right) + (s.done ? '<span class="es-tick" aria-label="checks">✓</span>' : ''), i);
    const note = s.kind === 'op' ? '' : s.note;
    const noteCls = s.done ? ' es-done-note' : s.answer ? ' es-answer-note' : '';
    cell(`es-note${noteCls}`, s.answer && !note ? 'The answer' : note, i);
  });
}

// A long problem is written smaller, so the whole solution (notes too) fits on the board.
// Measured with every line showing, so the size doesn't change as the lines are written.
function fitBoard() {
  board.classList.remove('es-small', 'es-smaller');
  board.classList.add('es-measure');
  for (const cls of ['es-small', 'es-smaller']) {
    if (wrap.scrollWidth <= wrap.clientWidth + 2) break;
    board.classList.add(cls);
  }
  board.classList.remove('es-measure');
}

// Writes each operation right under the term it works on, with a line under the side.
function placeOps(animate = false) {
  const cells = [...board.children];
  cells.forEach((c, idx) => {
    if (!c.classList.contains('es-oprow') || !c.dataset.under || c.hidden) return;
    // The same side of the line above: four cells back (or five, past a check heading).
    let above = null;
    for (let j = idx - 1; j >= 0; j--) {
      const cand = cells[j];
      const sameCol = c.classList.contains('es-l') ? cand.classList.contains('es-l') : cand.classList.contains('es-r');
      if (sameCol && !cand.classList.contains('es-oprow')) { above = cand.querySelector('.es-expr'); break; }
    }
    const op = c.querySelector('.es-op');
    const rule = c.querySelector('.es-rule');
    if (!above) return;
    c.classList.add('measured');
    const pad = parseFloat(getComputedStyle(c).paddingLeft);
    const base = c.getBoundingClientRect().left + pad;
    const e = above.getBoundingClientRect();
    if (!op) {
      // Just a dotted line, as wide as the side above.
      rule.style.left = `${e.left - base + pad}px`;
      rule.style.width = `${e.width}px`;
      return;
    }
    op.style.marginLeft = '0px';
    const terms = [...above.querySelectorAll(':scope > .es-t')].filter((t) => t.dataset.k === c.dataset.under);
    const w = op.getBoundingClientRect().width;
    let left;
    if (c.dataset.under === 'all') left = e.left + e.width / 2 - w / 2;
    else if (terms.length) left = terms.at(-1).getBoundingClientRect().right - w;
    else left = c.classList.contains('es-l') ? e.right - w : e.right + 8;
    left = Math.max(left - base, 0);
    op.style.marginLeft = `${left}px`;
    const start = Math.min(e.left - base, left);
    const end = Math.max(e.right - base, left + w);
    for (const r of c.querySelectorAll('.es-rule')) {
      r.style.left = `${start + pad}px`;
      r.style.width = `${end - start}px`;
    }
  });
  boxAnswer(animate);
}

// A box around the answer line, from the x to the number.
function boxAnswer(animate) {
  const old = board.querySelector('.es-boxdraw');
  const l = board.querySelector('.es-l.es-box');
  const r = board.querySelector('.es-r.es-box');
  if (!l || l.hidden) { old?.remove(); return; }
  const b = board.getBoundingClientRect();
  const a = l.querySelector('.es-expr').getBoundingClientRect();
  const z = r.querySelector('.es-expr').getBoundingClientRect();
  const pad = 10;
  // An answer box already drawn is only moved, so a resize can't restart its drawing.
  const box = old || document.createElement('div');
  if (!old) box.className = 'es-boxdraw';
  if (animate && !old) {
    box.classList.add(animate === 'write' ? 'es-write' : 'es-new');
    // Drawn just after the answer line's last piece is written.
    const after = r.classList.contains('es-write')
      ? parseFloat(r.style.getPropertyValue('--delay')) + parseFloat(r.style.getPropertyValue('--dur'))
      : writeEnd;
    box.style.setProperty('--delay', `${after}s`);
    box.style.setProperty('--dur', '0.6s');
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
  const n = el.textContent.trim().length + el.querySelectorAll('.es-rule').length * 3;
  return n === 0 ? 0 : Math.min(0.12 + n * 0.055, 1.3);
};

// When the chalk finishes the piece it is writing (performance.now() time), so new pieces wait
// their turn instead of being written on top of each other.
let chalkFreeAt = 0;
let writeEnd = 0; // when the last new piece is done, in seconds from now

// Shows everything that is still being written, at once.
function finishWriting() {
  for (const c of board.children) c.classList.remove('es-write', 'es-new');
  chalkFreeAt = 0;
  route = [];
}

// mode 'write' writes the new lines in chalk when the toggle is on (otherwise they appear at
// once); false shows them at once.
function show(n, mode = 'write', speed = 1) {
  if (mode === 'write' && !settings.write) mode = false;
  shown = Math.max(0, Math.min(n, eq.steps.length - 1));
  let t = mode === 'write' ? Math.max(0, (chalkFreeAt - performance.now()) / 1000) : 0;
  const written = [];
  for (const c of board.children) {
    if (c.classList.contains('es-boxdraw')) continue;
    const step = Number(c.dataset.step);
    const appears = c.hidden && step <= shown;
    c.hidden = step > shown;
    if (!appears) {
      if (c.hidden) c.classList.remove('es-new', 'es-write');
      if (mode !== 'write') c.classList.remove('es-new', 'es-write');
      continue;
    }
    c.classList.remove('es-new', 'es-write');
    c.style.removeProperty('--delay');
    c.style.removeProperty('--dur');
    if (mode === 'write') {
      const dur = writeTime(c) * speed;
      if (dur === 0) continue;
      if (betaOn()) t += 0.18 * speed; // time for Beta to walk over to the next piece
      written.push({ c, t, dur });
      c.style.setProperty('--delay', `${t}s`);
      c.style.setProperty('--dur', `${dur}s`);
      void c.offsetWidth; // restart the animation
      c.classList.add('es-write');
      t += dur;
    }
  }
  writeEnd = t;
  if (mode === 'write') chalkFreeAt = performance.now() + t * 1000 + 600; // the answer box, if any
  if (betaOn() && mode !== 'write') { route = []; restBeta(); placeBeta(betaAt.x, betaAt.y, false); }
  placeOps(mode);
  // Now that the operations are in place: the chalk starts where each piece's ink starts, not
  // at the edge of its cell, and Beta's pencil follows the ink.
  const now = performance.now();
  for (const w of written) {
    const cell = w.c.getBoundingClientRect();
    const ink = contentRect(w.c);
    const wr = wrap.getBoundingClientRect();
    const cellLeft = cell.left - wr.left + wrap.scrollLeft - wrap.clientLeft;
    const from = cell.width ? Math.max(0, Math.min(100, ((ink.left - cellLeft) / cell.width) * 100)) : 0;
    w.c.style.setProperty('--from', `${from}%`);
    if (betaOn()) route.push({ start: now + w.t * 1000, end: now + (w.t + w.dur) * 1000, c: w.c });
  }
  if (betaOn() && route.length && !betaFrame) betaFrame = requestAnimationFrame(moveBeta);
  const last = eq.steps.length - 1;
  count.textContent = shown === 0
    ? `${last} steps to go.`
    : shown === last ? 'Done.' : `Step ${shown} of ${last}`;
  nextBtn.disabled = allBtn.disabled = shown === last;
  hideBtn.disabled = shown === 0;
}

function newEquation() {
  eq = isIntegral()
    ? makeIntegral(settings.level, Math.random, eq ? eq.text : '', settings.functions, settings.form)
    : makeDerivative(settings.type, settings.level, Math.random, eq ? eq.text : '', settings.functions);
  board.classList.add('es-deriv');
  draw();
  fitBoard();
  chalkFreeAt = 0;
  route = [];
  hint = { step: -1, level: 0 };
  hinted.clear();
  show(0, 'write');
  startNotes(eq.text);
  say(greeting(eq), 'New problem', 'happy');
}

nextBtn.addEventListener('click', () => { show(shown + 1); afterStep(shown); });
// Show all writes the rest a little faster, so a whole solution doesn't take too long.
allBtn.addEventListener('click', () => { show(eq.steps.length - 1, 'write', 0.55); say(SHOW_ALL, 'You pressed Show all', 'happy'); });
hideBtn.addEventListener('click', () => { finishWriting(); show(0, false); hint = { step: -1, level: 0 }; say(START_OVER, 'You pressed Start over', 'happy'); });
newBtn.addEventListener('click', newEquation);
hintBtn.addEventListener('click', giveHint);
window.addEventListener('resize', () => {
  fitBoard(); placeOps();
  if (betaOn() && !route.length && !restAt) { restBeta(); placeBeta(betaAt.x, betaAt.y, false); }
});
// The board changes size when the handwriting font arrives: put the operations and the answer
// box in place again.
if (window.ResizeObserver) new ResizeObserver(() => placeOps()).observe(board);
document.fonts?.addEventListener?.('loadingdone', () => { fitBoard(); placeOps(); }); // e.g. the bold answer font
document.fonts?.ready.then(() => { fitBoard(); placeOps(); });

showBeta();
showCoach();
newEquation();
