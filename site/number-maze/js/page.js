// The Number Maze page: draws a maze, moves between the boxes, checks the answers.
import { LENGTHS, LARGEST, DEFAULT_SETTINGS, makeNewMaze, mazeKey, parseAnswer } from './maze.js';

const SETTINGS_KEY = 'nm-settings';
const SEEN_KEY = 'nm-seen';
const SEEN_LIMIT = 2000; // mazes remembered so none comes back

const $ = (id) => document.getElementById(id);
const grid = $('grid');
const feedback = $('feedback');
const lengthSelect = $('length');
const largestSelect = $('largest');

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
let maze = null;
let inputs = [];

for (const [value, { label }] of Object.entries(LENGTHS)) lengthSelect.add(new Option(label, value));
for (const n of LARGEST) largestSelect.add(new Option(String(n), String(n)));
lengthSelect.value = settings.length;
largestSelect.value = String(settings.largest);

function newMaze() {
  const seenList = load(SEEN_KEY, []);
  maze = makeNewMaze(settings, new Set(seenList));
  seenList.push(mazeKey(maze));
  save(SEEN_KEY, seenList.slice(-SEEN_LIMIT));
  draw();
}

function draw() {
  grid.replaceChildren();
  // Even tracks hold number boxes, odd tracks the links between them.
  const tracks = (n) => Array.from({ length: n }, (_, i) => (i % 2 ? 'var(--link)' : 'var(--cell)')).join(' ');
  grid.style.setProperty('--col-tracks', tracks(maze.cols));
  grid.style.setProperty('--row-tracks', tracks(maze.rows));
  grid.style.setProperty('--units', (maze.cols + 1) / 2 + ((maze.cols - 1) / 2) * 0.8);
  inputs = [];
  // The boxes go in path order, so Tab moves along the path, wherever the boxes sit.
  maze.cells.forEach((cell, i) => {
    const box = document.createElement('div');
    box.className = `nm-cell ${cell.kind}`;
    if (cell.kind === 'op') box.classList.add(cell.row % 2 ? 'down' : 'across');
    box.style.gridRow = cell.row + 1;
    box.style.gridColumn = cell.col + 1;
    if (cell.kind === 'blank') {
      const input = document.createElement('input');
      input.type = 'text';
      input.inputMode = 'numeric';
      input.maxLength = 4;
      input.setAttribute('aria-label', `Box ${inputs.length + 1}: after ${maze.cells[i - 1].text}`);
      input.addEventListener('input', () => {
        box.classList.remove('right', 'wrong');
        feedback.textContent = '';
        feedback.className = 'nm-feedback';
      });
      input.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        const next = inputs[inputs.indexOf(input) + 1];
        if (next) {
          e.preventDefault();
          next.focus();
        }
      });
      inputs.push(input);
      box.append(input);
    } else if (cell.kind === 'op') {
      box.textContent = cell.text;
      box.setAttribute('aria-label', cell.text);
    } else {
      const tag = document.createElement('span');
      tag.className = 'nm-tag';
      tag.textContent = cell.kind === 'start' ? 'Start' : 'End';
      box.append(tag, String(cell.value));
    }
    grid.append(box);
  });
  feedback.textContent = '';
  feedback.className = 'nm-feedback';
}

// The hidden solution is only used here, to mark each box right or wrong.
function check() {
  let right = 0;
  let empty = 0;
  maze.cells.filter((c) => c.kind === 'blank').forEach((cell, i) => {
    const input = inputs[i];
    const box = input.parentElement;
    box.classList.remove('right', 'wrong');
    const value = parseAnswer(input.value);
    if (input.value.trim() === '') {
      empty++;
      return;
    }
    const ok = value === cell.answer;
    if (ok) right++;
    box.classList.add(ok ? 'right' : 'wrong');
  });
  const total = inputs.length;
  if (right === total) {
    feedback.textContent = `You solved the maze! All ${total} boxes are right.`;
    feedback.className = 'nm-feedback correct';
    return;
  }
  const wrong = total - right - empty;
  const parts = [`${right} of ${total} right`];
  if (wrong) parts.push(`${wrong} to fix`);
  if (empty) parts.push(`${empty} still empty`);
  feedback.textContent = `${parts.join(', ')}.`;
  feedback.className = 'nm-feedback try';
  const first = inputs.find((input) => !input.parentElement.classList.contains('right'));
  first?.focus();
}

$('maze-form').addEventListener('submit', (e) => {
  e.preventDefault();
  check();
});
$('clear').addEventListener('click', () => {
  draw();
  inputs[0]?.focus();
});
$('new-maze').addEventListener('click', () => {
  newMaze();
  inputs[0]?.focus();
});
for (const select of [lengthSelect, largestSelect]) {
  select.addEventListener('change', () => {
    settings.length = lengthSelect.value;
    settings.largest = Number(largestSelect.value);
    save(SETTINGS_KEY, settings);
    newMaze();
  });
}

newMaze();
