// The Number Maze page: draws a maze, moves between the boxes, checks the answers.
import { createRiver } from './river.js';
import { LENGTHS, LARGEST, DEFAULT_SETTINGS, MINUS, makeNewMaze, mazeKey, parseAnswer } from './maze.js';

const SETTINGS_KEY = 'nm-settings';
const SEEN_KEY = 'nm-seen';
const SEEN_LIMIT = 2000; // mazes remembered so none comes back

const $ = (id) => document.getElementById(id);
const grid = $('grid');
const river = createRiver({ river: $('river'), grid });
const feedback = $('feedback');
const problem = $('problem');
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
let current = 0; // the box whose problem shows at the top
let solved = false; // once solved, the last step stays at the top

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
  solved = false;
  grid.replaceChildren();
  $('river').style.setProperty('--rows', maze.rows);
  $('river').style.setProperty('--cols', maze.cols);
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
      input.addEventListener('focus', () => showProblem(inputs.indexOf(input)));
      input.addEventListener('input', () => {
        box.classList.remove('right', 'wrong');
        if (inputs.indexOf(input) === current - 1) showProblem(current);
        feedback.textContent = '';
        feedback.className = 'nm-feedback';
      });
      // Epsilon hops onto a stone once its answer is in.
      input.addEventListener('change', () => {
        if (input.value.trim() !== '') river.hopTo(i);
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
  showProblem(0);
  river.reset(maze);
}

const SYMBOLS = { '*': '×', '/': '÷', '+': '+', '-': MINUS };

// Writes the problem for box `index` at the top, such as "36 ÷ 6 = ?". The first number is the
// box before it: the start number, or what the student typed there.
function showProblem(index) {
  const input = inputs[index];
  if (!input || solved) return;
  current = index;
  const cellIndex = Array.prototype.indexOf.call(grid.children, input.parentElement);
  const before = maze.cells[cellIndex - 2];
  const op = maze.cells[cellIndex - 1];
  const typed = before.kind === 'start' ? String(before.value) : inputs[index - 1].value.trim();
  const first = typed === '' ? '?' : typed;
  problem.replaceChildren();
  const label = document.createElement('span');
  label.className = 'nm-problem-label';
  label.textContent = `Box ${index + 1}:`;
  const eq = document.createElement('span');
  eq.className = 'nm-problem-eq';
  eq.textContent = `${first} ${SYMBOLS[op.op.op]} ${op.op.n} = ?`;
  problem.append(label, eq);
  if (typed === '') {
    const note = document.createElement('span');
    note.className = 'nm-problem-note';
    note.textContent = 'Fill in the box before this one first.';
    problem.append(note);
  }
  grid.querySelectorAll('.nm-current').forEach((el) => el.classList.remove('nm-current'));
  grid.children[cellIndex - 1].classList.add('nm-current');
}

// The maze is solved: the last step lands on the END number, Epsilon hops there, and the boxes
// lock until Clear or New puzzle.
function finish() {
  solved = true;
  const cells = maze.cells;
  const op = cells[cells.length - 2];
  const before = cells[cells.length - 3];
  const end = cells[cells.length - 1];
  problem.replaceChildren();
  const eq = document.createElement('span');
  eq.className = 'nm-problem-eq';
  eq.textContent = `${before.answer} ${SYMBOLS[op.op.op]} ${op.op.n} = ${end.value}`;
  const note = document.createElement('span');
  note.className = 'nm-problem-done';
  note.textContent = 'You reached the end!';
  problem.append(eq, note);
  grid.querySelectorAll('.nm-current').forEach((el) => el.classList.remove('nm-current'));
  grid.querySelector('.nm-cell.end')?.classList.add('right');
  inputs.forEach((input) => { input.readOnly = true; });
  river.finish();
  $('new-maze').focus();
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
    finish();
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
