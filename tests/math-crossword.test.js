import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LEVELS, BLANKS, SIGN_SETS, capFor, evalSide, checkLine, lineText, countSolutions, makeFilledGrid, makePuzzle,
  verifyPuzzle, puzzleKey, makeNewPuzzle, parseAnswer,
} from '../site/math-crossword/js/crossword.js';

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

// The puzzle from the picture: rows and columns of the 4×4 numbers and their signs.
const PICTURE = {
  numbers: [[8, 9, 4, 5], [2, 6, 1, 3], [7, 2, 3, 8], [9, 6, 1, 4]],
  rowOps: [['=', '+', '-'], ['=', '-', '-'], ['-', '+', '='], ['-', '+', '=']],
  colOps: [['*', '-', '='], ['-', '/', '='], ['*', '-', '='], ['-', '=', '/']],
  blanks: [[0, 3], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2], [2, 3], [3, 3]],
  bank: [1, 2, 3, 4, 5, 6, 7, 8],
};

test('order of operations and whole steps', () => {
  const cap = capFor(10);
  assert.deepEqual(evalSide([9, 6, 2], ['-', '/'], cap), { state: 'done', value: 6 });
  assert.deepEqual(evalSide([8, 2, 7], ['*', '-'], cap), { state: 'done', value: 9 });
  assert.deepEqual(evalSide([6, 1, 3], ['-', '-'], cap), { state: 'done', value: 2 });
  assert.equal(evalSide([7, 2], ['/'], cap).state, 'bad'); // not whole
  assert.equal(evalSide([2, 7, 1], ['-', '+'], cap).state, 'bad'); // 2 − 7 goes below 0
  assert.equal(evalSide([9, null, 2], ['-', '/'], cap).state, 'open');
  assert.equal(evalSide([9, 4, null], ['/', '+'], cap).state, 'bad'); // 9 ÷ 4 is already wrong
  assert.equal(checkLine([5, 3, 8, 4], ['-', '=', '/'], cap), 'ok');
  assert.equal(checkLine([5, 3, 8, 2], ['-', '=', '/'], cap), 'bad');
  assert.equal(lineText([8, 9, 4, null], ['=', '+', '-']), '8 = 9 + 4 − ?');
  assert.equal(SIGN_SETS.length, 48);
});

test('the puzzle from the picture checks out and has one solution', () => {
  const puzzle = { level: 1, max: 10, ...PICTURE };
  assert.deepEqual(verifyPuzzle(puzzle), { ok: true, problems: [] });
  // A wrong number in the grid is caught.
  const broken = { ...puzzle, numbers: PICTURE.numbers.map((r) => [...r]) };
  broken.numbers[0][0] = 7;
  assert.equal(verifyPuzzle(broken).ok, false);
});

test('a puzzle with two solutions is caught', () => {
  // 2 + 3 = 1 + 4 in every row and column; leaving the 2 and 3 of row 1 blank lets them swap.
  const numbers = [[2, 3, 1, 4], [3, 2, 4, 1], [1, 4, 2, 3], [4, 1, 3, 2]];
  const ops = [['+', '=', '+'], ['+', '=', '+'], ['+', '=', '+'], ['+', '=', '+']];
  const holed = numbers.map((r) => [...r]);
  holed[0][0] = null;
  holed[0][1] = null;
  assert.equal(countSolutions(holed, ops, ops, [2, 3], 10), 1); // the columns pin them down
  const rowsOnly = [['+', '=', '+'], ['+', '=', '+'], ['+', '=', '+'], ['+', '=', '+']];
  holed[1][0] = null;
  holed[1][1] = null;
  assert.equal(countSolutions(holed, rowsOnly, rowsOnly, [2, 3, 3, 2], 10), 2);
});

test('every level makes good puzzles', () => {
  const rand = seeded(7);
  for (const level of Object.keys(LEVELS)) {
    const { max, big } = LEVELS[level];
    for (let k = 0; k < 40; k++) {
      const puzzle = makePuzzle({ level }, rand);
      const result = verifyPuzzle(puzzle);
      assert.ok(result.ok, `level ${level}: ${result.problems.join('; ')}`);
      assert.equal(puzzle.max, max);
      assert.equal(puzzle.bank.length, BLANKS);
      assert.ok(puzzle.bank.every((v) => v >= 1 && v <= max && v < 100));
      assert.ok(puzzle.bank.filter((v) => v > big).length >= 2, 'the bank uses the level\'s bigger numbers');
      assert.deepEqual(puzzle.bank, [...puzzle.bank].sort((a, b) => a - b));
      // The page's grid: 49 cells, the blanks hold the bank numbers, 9 gray boxes.
      assert.equal(puzzle.cells.length, 49);
      assert.equal(puzzle.cells.filter((c) => c.kind === 'block').length, 9);
      const blanks = puzzle.cells.filter((c) => c.kind === 'blank').map((c) => c.answer).sort((a, b) => a - b);
      assert.deepEqual(blanks, puzzle.bank);
      assert.equal(puzzle.cells.filter((c) => c.kind === 'op' && c.op === '=').length, 8);
    }
  }
});

test('a filled grid makes all eight equations true', () => {
  const rand = seeded(3);
  for (let k = 0; k < 50; k++) {
    const { numbers, rowOps, colOps } = makeFilledGrid(99, rand, 50);
    for (let i = 0; i < 4; i++) {
      assert.equal(checkLine(numbers[i], rowOps[i], capFor(99)), 'ok');
      assert.equal(checkLine(numbers.map((r) => r[i]), colOps[i], capFor(99)), 'ok');
    }
  }
});

test('new puzzles do not repeat', () => {
  const rand = seeded(11);
  const seen = new Set();
  for (let k = 0; k < 200; k++) {
    const puzzle = makeNewPuzzle({ level: 1 }, seen, rand);
    const key = puzzleKey(puzzle);
    assert.ok(!seen.has(key));
    seen.add(key);
  }
});

test('typed answers', () => {
  assert.equal(parseAnswer(' 42 '), 42);
  assert.equal(parseAnswer(''), null);
  assert.equal(parseAnswer('4a'), null);
});
