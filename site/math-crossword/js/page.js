// The Math Crossword page: draws the board and the tile rack, places tiles by dragging, tapping or
// typing, and checks the answers.
import { LEVELS, KINDS, MODS, DEFAULT_SETTINGS, SYMBOLS, makeNewPuzzle, puzzleKey, parseAnswer } from './crossword.js';

const SETTINGS_KEY = 'mc-settings';
const SEEN_KEY = 'mc-seen';
const SEEN_LIMIT = 2000; // puzzles remembered so none comes back

const $ = (id) => document.getElementById(id);
const grid = $('grid');
const bank = $('bank');
const feedback = $('feedback');
const levelSelect = $('level');
const kindSelect = $('kind');
const rack = $('rack');
const panel = document.querySelector('.mc-panel');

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
if (!KINDS[settings.kind]) settings.kind = DEFAULT_SETTINGS.kind;
let puzzle = null;
let inputs = []; // the blank boxes, row by row (the Tab order)
let answers = []; // the hidden answer of each blank, used only by check()
let tiles = [];
let selected = null; // the picked tile's number, waiting for a square
let squareBeforeTap = null;
let lastPointer = 'mouse';

for (const [value, { label }] of Object.entries(LEVELS)) levelSelect.add(new Option(label, value));
levelSelect.value = String(settings.level);
for (const [value, { label }] of Object.entries(KINDS)) kindSelect.add(new Option(label, value));
kindSelect.value = settings.kind;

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
      input.setAttribute('aria-label', `Empty square, row ${row}, column ${col}`);
      const index = inputs.length;
      input.addEventListener('input', () => {
        input.value = input.value.replace(/\D/g, '');
        refresh();
      });
      input.addEventListener('keydown', (e) => {
        if (selected !== null && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          place(input, selected);
          return;
        }
        if (e.key === 'Escape') select(null);
        if (e.key !== 'Enter') return;
        const next = inputs[index + 1];
        if (next) {
          e.preventDefault();
          next.focus();
        }
      });
      // The whole square answers a tap, not just the input (which is small next to a power or root).
      box.addEventListener('pointerdown', (e) => {
        if (selected !== null) {
          // A tile was picked first: this square takes it, without opening the keyboard.
          e.preventDefault();
          place(input, selected);
          return;
        }
        if (input.value !== '') startDrag(e, { from: input, value: input.value, handle: box });
      });
      box.addEventListener('click', (e) => {
        if (e.target !== input && selected === null) input.focus();
      });
      inputs.push(input);
      answers.push(cell.answer);
      box.append(input);
      addMod(box, cell.mod);
      if (cell.mod) input.setAttribute('aria-label', `Empty square with ${modWords(cell.mod)}, row ${row}, column ${col}`);
    } else if (cell.kind === 'num') {
      const n = document.createElement('span');
      n.className = 'mc-n';
      n.textContent = String(cell.value);
      box.append(n);
      addMod(box, cell.mod);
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
    tile.setAttribute('aria-label', `Tile ${value}`);
    tile.addEventListener('pointerdown', (e) => {
      // A square that had the focus just before this tap is where the tile goes.
      const before = document.activeElement;
      squareBeforeTap = inputs.includes(before) ? before : null;
      lastPointer = e.pointerType;
      startDrag(e, { tile, value: String(value), handle: tile });
    });
    tile.addEventListener('click', () => {
      if (tile.dataset.dragged) {
        delete tile.dataset.dragged;
        return;
      }
      tapTile(tile, squareBeforeTap);
      squareBeforeTap = null;
    });
    bank.append(tile);
    return tile;
  });
  select(null);
  refresh();
}

const modWords = (mod) => ({ sq: 'squared', cube: 'cubed', root: 'square root' })[mod];

/** Level B: the small ² or ³ after the number, or the √ in front of it. */
function addMod(box, mod) {
  if (!mod) return;
  box.classList.add('mod', `mod-${mod}`);
  const mark = document.createElement('span');
  mark.className = 'mc-mod';
  mark.textContent = MODS[mod].text;
  mark.setAttribute('aria-hidden', 'true');
  if (mod === 'root') box.prepend(mark);
  else box.append(mark);
  if (box.classList.contains('num')) {
    const n = box.querySelector('.mc-n').textContent;
    box.setAttribute('aria-label', mod === 'root' ? `square root of ${n}` : `${n} ${modWords(mod)}`);
  }
}

/**
 * After any change: a filled square shows as a tile, every tile whose number is on the board
 * leaves the rack (and comes back once its square is cleared), and the old marks go.
 */
function refresh() {
  const used = new Set(inputs.map((input) => parseAnswer(input.value)));
  inputs.forEach((input) => input.parentElement.classList.toggle('placed', input.value !== ''));
  for (const tile of tiles) tile.classList.toggle('used', used.has(Number(tile.dataset.value)));
  if (selected !== null && used.has(Number(selected))) select(null);
  rack.classList.toggle('empty', tiles.every((tile) => tile.classList.contains('used')));
  clearMarks();
}

function place(input, value) {
  input.value = String(value);
  select(null);
  refresh();
}

/** Picks a tile (or none), so the next square tapped takes it. */
function select(value) {
  selected = value;
  tiles.forEach((tile) => tile.classList.toggle('selected', tile.dataset.value === value));
  panel.classList.toggle('picking', value !== null);
}

/**
 * A tapped tile goes into the square that had the focus, if there was one, and the focus moves
 * on to the next empty square. Otherwise the tile is picked, and the next square tapped takes it.
 */
function tapTile(tile, square) {
  const value = tile.dataset.value;
  if (square) {
    place(square, value);
    const index = inputs.indexOf(square);
    const next = inputs.slice(index + 1).concat(inputs.slice(0, index)).find((input) => input.value === '');
    // A finger tap would bring up the keyboard on a phone or tablet, so only move the focus for a mouse or keys.
    if (lastPointer !== 'touch') (next ?? square).focus();
    return;
  }
  select(selected === value ? null : value);
}

// Dragging a tile with a mouse, finger or pen: from the rack to a square, from a square to another
// square (the two swap), or from a square back to the rack. A press that hardly moves is a tap.
let drag = null;

function startDrag(e, source) {
  if (e.button > 0) return;
  drag = { ...source, x: e.clientX, y: e.clientY, ghost: null, over: null, id: e.pointerId };
}

function dropAt(x, y) {
  const el = document.elementFromPoint(x, y);
  const box = el?.closest('.mc-cell.blank');
  if (box && grid.contains(box)) return box;
  if (drag.from && el?.closest('#rack')) return rack;
  return null;
}

function moveDrag(e) {
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.ghost) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    drag.ghost = document.createElement('div');
    drag.ghost.className = 'mc-tile mc-ghost';
    drag.ghost.textContent = drag.value;
    drag.ghost.style.display = 'flex';
    drag.ghost.style.alignItems = 'center';
    drag.ghost.style.justifyContent = 'center';
    document.body.append(drag.ghost);
    try {
      drag.handle.setPointerCapture(drag.id);
    } catch {
      // The pointer is already gone.
    }
    if (drag.from) {
      drag.from.blur();
      window.getSelection()?.removeAllRanges();
      drag.from.parentElement.classList.add('dragging');
    }
    drag.tile?.classList.add('dragging');
  }
  e.preventDefault();
  drag.ghost.style.left = `${e.clientX}px`;
  drag.ghost.style.top = `${e.clientY}px`;
  const over = dropAt(e.clientX, e.clientY);
  if (over !== drag.over) {
    drag.over?.classList.remove('drop-target');
    over?.classList.add('drop-target');
    drag.over = over;
  }
}

function endDrag(e, dropped) {
  if (!drag || e.pointerId !== drag.id) return;
  const { tile, from, value, ghost, over } = drag;
  drag = null;
  if (!ghost) return; // a tap: the click handler does the rest
  if (tile) {
    tile.dataset.dragged = '1'; // so the click that follows a drag does nothing
    setTimeout(() => delete tile.dataset.dragged, 0);
    tile.classList.remove('dragging');
  }
  from?.parentElement.classList.remove('dragging');
  ghost.remove();
  over?.classList.remove('drop-target');
  if (!dropped || !over) return;
  if (over === rack) {
    from.value = '';
    refresh();
    return;
  }
  const input = over.querySelector('input');
  if (input === from) return;
  if (from) from.value = input.value; // swap with what was there (or empty it)
  place(input, value);
}

document.addEventListener('pointermove', moveDrag, { passive: false });
document.addEventListener('pointerup', (e) => endDrag(e, true));
document.addEventListener('pointercancel', (e) => endDrag(e, false));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') select(null);
});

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
    feedback.textContent = `You solved it! All ${total} squares are right.`;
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
for (const select of [levelSelect, kindSelect]) {
  select.addEventListener('change', () => {
    settings.level = Number(levelSelect.value);
    settings.kind = kindSelect.value;
    save(SETTINGS_KEY, settings);
    newPuzzle();
  });
}

newPuzzle();
