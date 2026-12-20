// The Math Crossword page: draws a puzzle and its number bank, fills the boxes by typing, tapping
// or dragging, and checks the answers.
import { LEVELS, DEFAULT_SETTINGS, SYMBOLS, makeNewPuzzle, puzzleKey, parseAnswer } from './crossword.js';

const SETTINGS_KEY = 'mc-settings';
const SEEN_KEY = 'mc-seen';
const SEEN_LIMIT = 2000; // puzzles remembered so none comes back

const $ = (id) => document.getElementById(id);
const grid = $('grid');
const bank = $('bank');
const feedback = $('feedback');
const levelSelect = $('level');

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private browsing: settings just don't stick.
  }
}

const settings = { ...DEFAULT_SETTINGS, ...load(SETTINGS_KEY, {}) };
if (!LEVELS[settings.level]) settings.level = DEFAULT_SETTINGS.level;
let puzzle = null;
let inputs = []; // the blank boxes, row by row (the Tab order)
let answers = []; // the hidden answer of each blank, used only by check()
let tiles = [];
let active = 0; // the box a tapped bank number goes into

for (const [value, { label }] of Object.entries(LEVELS)) levelSelect.add(new Option(label, value));
levelSelect.value = String(settings.level);

function newPuzzle() {
  const seenList = load(SEEN_KEY, []);
  puzzle = makeNewPuzzle(settings, new Set(seenList));
  seenList.push(puzzleKey(puzzle));
  save(SEEN_KEY, seenList.slice(-SEEN_LIMIT));
  draw();
}

function clearMarks() {
  inputs.forEach((input) => input.parentElement.classList.remove('right', 'wrong'));
  feedback.textContent = '';
  feedback.className = 'mc-feedback';
}

function draw() {
  grid.replaceChildren();
  inputs = [];
  answers = [];
  puzzle.cells.forEach((cell, k) => {
    const box = document.createElement('div');
    box.className = `mc-cell ${cell.kind}`;
    const row = Math.floor(k / 7) + 1;
    const col = (k % 7) + 1;
    if (cell.kind === 'blank') {
      const input = document.createElement('input');
      input.type = 'text';
      input.inputMode = 'numeric';
      input.maxLength = 2;
      input.setAttribute('aria-label', `Empty box, row ${row}, column ${col}`);
      const index = inputs.length;
      input.addEventListener('focus', () => { active = index; });
      input.addEventListener('input', () => {
        input.value = input.value.replace(/\D/g, '');
        clearMarks();
        updateBank();
      });
      input.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        const next = inputs[index + 1];
        if (next) {
          e.preventDefault();
          next.focus();
        }
      });
      inputs.push(input);
      answers.push(cell.answer);
      box.append(input);
    } else if (cell.kind === 'num') {
      box.textContent = String(cell.value);
    } else if (cell.kind === 'op') {
      box.textContent = SYMBOLS[cell.op];
      box.setAttribute('aria-label', { '+': 'plus', '-': 'minus', '*': 'times', '/': 'divided by', '=': 'equals' }[cell.op]);
    } else {
      box.setAttribute('aria-hidden', 'true');
    }
    grid.append(box);
  });

  bank.replaceChildren();
  tiles = puzzle.bank.map((value) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'mc-tile';
    tile.textContent = String(value);
    tile.dataset.value = String(value);
    tile.addEventListener('pointerdown', (e) => startDrag(e, tile));
    tile.addEventListener('click', () => {
      if (tile.dataset.dragged) {
        delete tile.dataset.dragged;
        return;
      }
      tapTile(value);
    });
    bank.append(tile);
    return tile;
  });
  active = 0;
  clearMarks();
  updateBank();
}

/** Grays out every bank number that is already in a box. */
function updateBank() {
  const used = new Set(inputs.map((input) => parseAnswer(input.value)));
  for (const tile of tiles) {
    const isUsed = used.has(Number(tile.dataset.value));
    tile.disabled = isUsed;
    tile.setAttribute('aria-label', `${tile.dataset.value}${isUsed ? ', used' : ''}`);
  }
}

function place(input, value) {
  input.value = String(value);
  clearMarks();
  updateBank();
}

/** A tapped (or clicked) bank number goes into the selected box, then the next empty box is selected. */
function tapTile(value) {
  let target = inputs[active];
  if (!target || target.value !== '') target = inputs.find((input) => input.value === '') ?? target;
  if (!target) return;
  place(target, value);
  const after = inputs.slice(inputs.indexOf(target) + 1).concat(inputs).find((input) => input.value === '');
  active = inputs.indexOf(after ?? target);
}

// Dragging a bank number with a mouse, finger or pen. A press that hardly moves is a tap.
let drag = null;

function startDrag(e, tile) {
  if (tile.disabled || e.button > 0) return;
  drag = { tile, x: e.clientX, y: e.clientY, ghost: null, over: null, id: e.pointerId };
  tile.setPointerCapture(e.pointerId);
}

function boxAt(x, y) {
  const el = document.elementFromPoint(x, y);
  const box = el?.closest('.mc-cell.blank');
  return box && grid.contains(box) ? box : null;
}

function moveDrag(e) {
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.ghost) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    drag.ghost = drag.tile.cloneNode(true);
    drag.ghost.classList.add('mc-ghost');
    drag.ghost.removeAttribute('aria-label');
    document.body.append(drag.ghost);
    drag.tile.classList.add('dragging');
  }
  drag.ghost.style.left = `${e.clientX}px`;
  drag.ghost.style.top = `${e.clientY}px`;
  const over = boxAt(e.clientX, e.clientY);
  if (over !== drag.over) {
    drag.over?.classList.remove('drop-target');
    over?.classList.add('drop-target');
    drag.over = over;
  }
}

function endDrag(e, dropped) {
  if (!drag || e.pointerId !== drag.id) return;
  const { tile, ghost, over } = drag;
  drag = null;
  if (!ghost) return; // a tap: the click handler fills the box
  tile.dataset.dragged = '1'; // so the click that follows a drag does nothing
  setTimeout(() => delete tile.dataset.dragged, 0);
  ghost.remove();
  tile.classList.remove('dragging');
  over?.classList.remove('drop-target');
  if (dropped && over) {
    const input = over.querySelector('input');
    place(input, tile.dataset.value);
    active = inputs.indexOf(input);
  }
}

document.addEventListener('pointermove', moveDrag);
document.addEventListener('pointerup', (e) => endDrag(e, true));
document.addEventListener('pointercancel', (e) => endDrag(e, false));

// The hidden answers are only used here, to mark each box right or wrong.
function check() {
  let right = 0;
  let empty = 0;
  inputs.forEach((input, i) => {
    const box = input.parentElement;
    box.classList.remove('right', 'wrong');
    if (input.value.trim() === '') {
      empty++;
      return;
    }
    const ok = parseAnswer(input.value) === answers[i];
    if (ok) right++;
    box.classList.add(ok ? 'right' : 'wrong');
  });
  const total = inputs.length;
  if (right === total) {
    feedback.textContent = `You solved it! All ${total} boxes are right.`;
    feedback.className = 'mc-feedback correct';
    return;
  }
  const wrong = total - right - empty;
  const parts = [`${right} of ${total} right`];
  if (wrong) parts.push(`${wrong} to fix`);
  if (empty) parts.push(`${empty} still empty`);
  feedback.textContent = `${parts.join(', ')}.`;
  feedback.className = 'mc-feedback try';
}

$('puzzle-form').addEventListener('submit', (e) => {
  e.preventDefault();
  check();
});
$('clear').addEventListener('click', () => {
  draw();
  inputs[0]?.focus();
});
$('new-puzzle').addEventListener('click', () => {
  newPuzzle();
  inputs[0]?.focus();
});
levelSelect.addEventListener('change', () => {
  settings.level = Number(levelSelect.value);
  save(SETTINGS_KEY, settings);
  newPuzzle();
});

newPuzzle();
