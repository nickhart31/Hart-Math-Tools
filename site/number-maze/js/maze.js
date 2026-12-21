// Number Maze: the path and the numbers. No DOM here, so the tests can run it in Node.
//
// A maze is a winding path of boxes on a grid: the start number, then an operation box and a
// blank box, again and again, ending in the final number. The operations go × then + or −
// then ÷, over and over, and every step lands on a whole number from 1 to the largest number,
// so each blank has exactly one right answer and the last step always gives the final number.

export const LENGTHS = {
  short: { steps: 8, rows: 5, cols: 7, label: 'Short (8 steps)' },
  medium: { steps: 11, rows: 5, cols: 7, label: 'Medium (11 steps)' },
  long: { steps: 14, rows: 5, cols: 9, label: 'Long (14 steps)' },
};

export const LARGEST = [50, 100];

export const DEFAULT_SETTINGS = { length: 'long', largest: 50 };

export const MINUS = '\u2212';

const pick = (list, rand) => list[Math.floor(rand() * list.length)];

/** The operation box's text, such as ×7, +26, −12 or ÷5. */
export function opText({ op, n }) {
  return { '*': '×', '/': '÷', '+': '+', '-': MINUS }[op] + n;
}

/** The number one operation gives. */
export function applyOp(value, { op, n }) {
  switch (op) {
    case '+': return value + n;
    case '-': return value - n;
    case '*': return value * n;
    case '/': return value / n;
    default: throw new Error(`Unknown operation ${op}`);
  }
}

/**
 * The numbers of one maze: { start, ops, values } where values[i] is the number after ops[i]
 * (so the last value is the final number). Factors stay from 2 to 9, like the times tables.
 */
export function makeNumbers(steps, largest = 50, rand = Math.random) {
  const factors = [2, 3, 4, 5, 6, 7, 8, 9];
  const start = 2 + Math.floor(rand() * 9); // 2 to 10
  let value = start;
  let divisor = 2;
  const ops = [];
  const values = [];
  for (let i = 0; i < steps; i++) {
    let step;
    const kind = i % 3;
    if (kind === 0) {
      // × something that stays within the largest number.
      const fits = factors.filter((k) => value * k <= largest);
      step = fits.length ? { op: '*', n: pick(fits, rand) } : null;
    }
    if (kind === 1 || (kind === 0 && !step)) {
      // + or − onto a multiple of the next divisor (a times table answer).
      const targets = [];
      for (const d of factors) {
        for (let q = 1; q <= 10 && d * q <= largest; q++) {
          if (d * q !== value) targets.push([d, d * q]);
        }
      }
      const [d, t] = pick(targets, rand);
      divisor = d;
      step = t > value ? { op: '+', n: t - value } : { op: '-', n: value - t };
    }
    if (kind === 2) {
      // ÷ the divisor the last + or − set up, so it comes out whole.
      step = { op: '/', n: divisor };
    }
    value = applyOp(value, step);
    ops.push(step);
    values.push(value);
  }
  return { start, ops, values };
}

const DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]];

/**
 * A winding path of `length` cells (an odd number) on a rows × cols grid (odd sizes), as
 * [row, col] pairs. The turns sit on the even rows and columns and a box joins each pair of
 * them, so two cells of the path only touch side by side when they are next to each other on
 * the path: the way through is never in doubt, and there is a gap between the rows of the path.
 * It spreads over the whole grid.
 */
export function makePath(rows, cols, length, rand = Math.random) {
  const nodeRows = (rows + 1) / 2;
  const nodeCols = (cols + 1) / 2;
  const nodes = (length + 1) / 2;
  for (let attempt = 0; attempt < 200; attempt++) {
    const walk = nodeWalk(nodeRows, nodeCols, nodes, rand);
    if (!walk) continue;
    const path = [];
    walk.forEach(([r, c], i) => {
      if (i > 0) {
        const [pr, pc] = walk[i - 1];
        path.push([pr + r, pc + c]); // the box between two turns
      }
      path.push([r * 2, c * 2]);
    });
    if (spansGrid(path, rows, cols)) return path;
  }
  throw new Error(`No path of ${length} cells fits in ${rows} × ${cols}`);
}

function spansGrid(path, rows, cols) {
  const rs = path.map(([r]) => r);
  const cs = path.map(([, c]) => c);
  return Math.min(...rs) === 0 && Math.max(...rs) === rows - 1 && Math.min(...cs) === 0 && Math.max(...cs) === cols - 1;
}

// A random walk of `count` points on a small grid that never visits a point twice.
function nodeWalk(rows, cols, count, rand) {
  const used = new Set();
  const key = (r, c) => r * cols + c;
  const start = [Math.floor(rand() * rows), Math.floor(rand() * cols)];
  const walk = [start];
  used.add(key(...start));
  let budget = 5000;
  const step = (dir) => {
    if (walk.length === count) return true;
    if (--budget < 0) return false;
    const [r, c] = walk[walk.length - 1];
    let order = [0, 1, 2, 3].sort(() => rand() - 0.5);
    // Keep going straight more often than not, like the long runs of a maze.
    if (dir >= 0 && rand() < 0.6) order = [dir, ...order.filter((i) => i !== dir)];
    for (const i of order) {
      const nr = r + DIRS[i][0];
      const nc = c + DIRS[i][1];
      if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || used.has(key(nr, nc))) continue;
      used.add(key(nr, nc));
      walk.push([nr, nc]);
      if (step(i)) return true;
      walk.pop();
      used.delete(key(nr, nc));
    }
    return false;
  };
  return step(-1) ? walk : null;
}

/**
 * One whole maze. cells[i] is { row, col, kind, ... } in path order: kind 'start' and 'end'
 * carry value, 'op' carries op and text, 'blank' carries the answer.
 */
export function makeMaze(settings = DEFAULT_SETTINGS, rand = Math.random) {
  const size = LENGTHS[settings.length] || LENGTHS[DEFAULT_SETTINGS.length];
  const largest = LARGEST.includes(Number(settings.largest)) ? Number(settings.largest) : DEFAULT_SETTINGS.largest;
  const path = makePath(size.rows, size.cols, size.steps * 2 + 1, rand);
  const { start, ops, values } = makeNumbers(size.steps, largest, rand);
  const cells = path.map(([row, col], i) => {
    if (i === 0) return { row, col, kind: 'start', value: start };
    if (i % 2 === 1) {
      const op = ops[(i - 1) / 2];
      return { row, col, kind: 'op', op, text: opText(op) };
    }
    const value = values[i / 2 - 1];
    return i === path.length - 1 ? { row, col, kind: 'end', value } : { row, col, kind: 'blank', answer: value };
  });
  return { rows: size.rows, cols: size.cols, cells };
}

/** Reads a typed answer: a whole number, or null when the box is empty or not a number. */
export function parseAnswer(text) {
  const t = String(text).trim().replace(MINUS, '-');
  return /^-?\d+$/.test(t) ? Number(t) : null;
}

/** A short text that names one maze, so the page can tell whether it has shown it before. */
export function mazeKey(maze) {
  const text = maze.cells.map((c) => `${c.row},${c.col}:${c.kind === 'op' ? c.text : c.value ?? ''}`).join('|');
  let hash = 0x811c9dc5; // FNV-1a, so the page can remember many mazes in little space
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return (hash >>> 0).toString(36);
}

/**
 * Solves a maze from its start number and operations alone, and checks that the solution is
 * there and fits: the path is one connected line that never touches itself, every step is a
 * whole number from 1 to `largest`, every blank's hidden answer matches, and the last step lands
 * on the final number. Returns { ok, solution, problems }.
 */
export function verifyMaze(maze, largest = 100) {
  const problems = [];
  const { cells } = maze;
  const at = new Map(cells.map((c, i) => [`${c.row},${c.col}`, i]));
  if (at.size !== cells.length) problems.push('two boxes share a place');
  cells.forEach((c, i) => {
    if (c.row < 0 || c.col < 0 || c.row >= maze.rows || c.col >= maze.cols) problems.push(`box ${i} is off the grid`);
    for (const [dr, dc] of DIRS) {
      const j = at.get(`${c.row + dr},${c.col + dc}`);
      if (j !== undefined && Math.abs(j - i) > 1) problems.push(`boxes ${i} and ${j} touch`);
    }
    if (i > 0) {
      const p = cells[i - 1];
      if (Math.abs(p.row - c.row) + Math.abs(p.col - c.col) !== 1) problems.push(`box ${i} is not next to box ${i - 1}`);
    }
    const want = i === 0 ? 'start' : i === cells.length - 1 ? 'end' : i % 2 ? 'op' : 'blank';
    if (c.kind !== want) problems.push(`box ${i} should be ${want}`);
  });
  if (problems.length) return { ok: false, solution: [], problems };

  let value = cells[0].value;
  const solution = [];
  for (let i = 1; i < cells.length; i += 2) {
    value = applyOp(value, cells[i].op);
    const box = cells[i + 1];
    if (!Number.isInteger(value) || value < 1 || value > largest) problems.push(`step ${(i + 1) / 2} gives ${value}`);
    if (box.kind === 'blank' && box.answer !== value) problems.push(`box ${i + 1} should be ${value}`);
    if (box.kind === 'end' && box.value !== value) problems.push(`the path ends at ${value}, not ${box.value}`);
    solution.push(value);
  }
  return { ok: problems.length === 0, solution, problems };
}

/**
 * A new maze that is not in `seen` (a Set of mazeKey values) and whose solution checks out.
 * The answers stay in the cells for checking; the page never shows them.
 */
export function makeNewMaze(settings = DEFAULT_SETTINGS, seen = new Set(), rand = Math.random) {
  for (let i = 0; i < 50; i++) {
    const maze = makeMaze(settings, rand);
    if (!seen.has(mazeKey(maze)) && verifyMaze(maze, Number(settings.largest) || DEFAULT_SETTINGS.largest).ok) return maze;
  }
  throw new Error('Could not make a new maze');
}

/** The grid cells the path does not use: open water, as [row, col] pairs. */
export function waterCells(maze) {
  const used = new Set(maze.cells.map((c) => `${c.row},${c.col}`));
  const out = [];
  for (let row = 0; row < maze.rows; row++) {
    for (let col = 0; col < maze.cols; col++) if (!used.has(`${row},${col}`)) out.push([row, col]);
  }
  return out;
}
