import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LENGTHS, LARGEST, waterCells, opText, applyOp, makeNumbers, makePath, makeMaze, verifyMaze, mazeKey, makeNewMaze, parseAnswer,
} from '../site/number-maze/js/maze.js';
import { MODES, SPEED, rideSvg, nextMode } from '../site/number-maze/js/rides.js';

// A repeatable random number generator, so a failure can be run again.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('operation text and math', () => {
  assert.equal(opText({ op: '*', n: 7 }), '×7');
  assert.equal(opText({ op: '-', n: 12 }), '−12');
  assert.equal(opText({ op: '+', n: 26 }), '+26');
  assert.equal(opText({ op: '/', n: 5 }), '÷5');
  assert.equal(applyOp(30, { op: '/', n: 5 }), 6);
  assert.equal(applyOp(6, { op: '*', n: 7 }), 42);
});

test('the first puzzle from the picture checks out', () => {
  const ops = [['*', 2], ['+', 26], ['/', 5], ['*', 7], ['-', 12], ['/', 5], ['*', 5], ['-', 6], ['/', 4], ['*', 3], ['-', 4], ['/', 7], ['*', 6], ['-', 8]];
  const answers = [4, 30, 6, 42, 30, 6, 30, 24, 6, 18, 14, 2, 12];
  const cells = [{ row: 0, col: 0, kind: 'start', value: 2 }];
  ops.forEach(([op, n], i) => {
    cells.push({ row: 0, col: cells.length, kind: 'op', op: { op, n }, text: opText({ op, n }) });
    cells.push(i < answers.length
      ? { row: 0, col: cells.length, kind: 'blank', answer: answers[i] }
      : { row: 0, col: cells.length, kind: 'end', value: 4 });
  });
  const result = verifyMaze({ rows: 1, cols: cells.length, cells }, 50);
  assert.deepEqual(result.problems, []);
  assert.deepEqual(result.solution, [...answers, 4]);
});

test('numbers are whole, from 1 to the largest, and follow × ± ÷', () => {
  const rand = seeded(1);
  for (const largest of LARGEST) {
    for (let i = 0; i < 500; i++) {
      const { start, ops, values } = makeNumbers(14, largest, rand);
      let v = start;
      ops.forEach((op, j) => {
        assert.equal(op.op, ['*', '+-', '/'][j % 3].includes(op.op) ? op.op : 'bad');
        v = applyOp(v, op);
        assert.ok(Number.isInteger(v) && v >= 1 && v <= largest, `step ${j} gave ${v}`);
        assert.equal(values[j], v);
      });
    }
  }
});

test('paths fill the grid and never touch themselves', () => {
  const rand = seeded(2);
  for (const { steps, rows, cols } of Object.values(LENGTHS)) {
    for (let i = 0; i < 200; i++) {
      const path = makePath(rows, cols, steps * 2 + 1, rand);
      assert.equal(path.length, steps * 2 + 1);
      const at = new Map(path.map(([r, c], j) => [`${r},${c}`, j]));
      assert.equal(at.size, path.length);
      path.forEach(([r, c], j) => {
        for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
          const k = at.get(`${r + dr},${c + dc}`);
          if (k !== undefined) assert.equal(Math.abs(k - j), 1);
        }
      });
    }
  }
});

test('every maze verifies, and a broken one does not', () => {
  const rand = seeded(3);
  for (const length of Object.keys(LENGTHS)) {
    for (const largest of LARGEST) {
      for (let i = 0; i < 200; i++) {
        const maze = makeMaze({ length, largest }, rand);
        const result = verifyMaze(maze, largest);
        assert.ok(result.ok, result.problems.join('; '));
        assert.equal(result.solution.at(-1), maze.cells.at(-1).value);
      }
    }
  }
  const maze = makeMaze({ length: 'short', largest: 50 }, rand);
  maze.cells[2].answer += 1;
  assert.equal(verifyMaze(maze, 50).ok, false);
  const moved = makeMaze({ length: 'short', largest: 50 }, rand);
  moved.cells.at(-1).value += 1;
  assert.equal(verifyMaze(moved, 50).ok, false);
});

test('a new maze is never one already seen', () => {
  const rand = seeded(4);
  const seen = new Set();
  for (let i = 0; i < 300; i++) {
    const maze = makeNewMaze({ length: 'short', largest: 50 }, seen, rand);
    const key = mazeKey(maze);
    assert.ok(!seen.has(key));
    seen.add(key);
  }
});

test('typed answers', () => {
  assert.equal(parseAnswer(' 42 '), 42);
  assert.equal(parseAnswer(''), null);
  assert.equal(parseAnswer('4.5'), null);
  assert.equal(parseAnswer('abc'), null);
});

test('open water is every grid cell off the path', () => {
  const maze = makeMaze({ length: 'short', largest: 50 }, seeded(5));
  const water = waterCells(maze);
  assert.equal(water.length, maze.rows * maze.cols - maze.cells.length);
  const path = new Set(maze.cells.map((c) => `${c.row},${c.col}`));
  for (const [r, c] of water) assert.ok(!path.has(`${r},${c}`));
});

test('every ride draws the character, and the next ride is always a different one', () => {
  for (const mode of MODES) {
    const svg = rideSvg('<g id="who"/>', mode);
    assert.ok(svg.startsWith('<svg') && svg.includes('id="who"'), mode);
    assert.ok(mode in SPEED);
  }
  const rand = seeded(6);
  for (const mode of MODES) for (let i = 0; i < 20; i++) assert.notEqual(nextMode(mode, rand), mode);
  for (const mode of MODES) assert.ok(SPEED[mode] > 0, `${mode} keeps moving`);
});
