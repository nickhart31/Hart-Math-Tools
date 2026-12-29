import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LEVELS, BLANKS, SIGN_SETS, capFor, evalSide, checkLine, lineText, countSolutions, makeFilledGrid, makePuzzle,
  verifyPuzzle, puzzleKey, makeNewPuzzle, parseAnswer, checkLinePlain, applyMod, KINDS,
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

// Reads a grid as the page shows it (49 texts, ? for a blank) back into numbers and signs.
function fromText(text) {
  const sign = { '+': '+', '−': '-', '×': '*', '÷': '/', '=': '=' };
  const at = (r, c) => text[r * 7 + c];
  const numbers = [0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => (at(i * 2, j * 2) === '?' ? null : Number(at(i * 2, j * 2)))));
  const rowOps = [0, 1, 2, 3].map((i) => [0, 1, 2].map((k) => sign[at(i * 2, k * 2 + 1)]));
  const colOps = [0, 1, 2, 3].map((j) => [0, 1, 2].map((k) => sign[at(k * 2 + 1, j * 2)]));
  return { numbers, rowOps, colOps };
}

test('a line that is true as plain math counts, even with a step below 0', () => {
  assert.equal(checkLinePlain([2, 7, 9, 4], ['-', '+', '=']), 'ok'); // 2 − 7 + 9 = 4
  assert.equal(checkLine([2, 7, 9, 4], ['-', '+', '='], capFor(10)), 'bad');
  assert.equal(checkLinePlain([3, 2, 6, 1], ['/', '=', '/']), 'bad'); // 3 ÷ 2 is not 6 ÷ 1
  assert.equal(checkLinePlain([3, 2, 6, 4], ['/', '=', '/']), 'ok'); // 3 ÷ 2 = 6 ÷ 4
  assert.equal(checkLinePlain([3, null, 6, 4], ['/', '=', '/']), 'open');
});

test('puzzles the first version let through with a second, plain-math answer are caught', () => {
  // Two of the puzzles a batch of 10,000 found: each has another answer that is true as plain
  // math but has a step below 0 or a fraction, so Check would have marked a right answer wrong.
  const found = [
    { text: ['9','=','?','+','2','÷','2','−','','=','','×','','=','?','−','?','+','?','=','5','+','','÷','','=','','−','7','−','3','=','4','÷','1','=','','×','','×','','×','?','=','?','×','?','+','?'], bank: [1,2,3,4,6,7,8,9] },
    { text: ['?','=','17','+','?','+','14','+','','−','','+','','=','?','+','?','+','14','=','?','−','','+','','=','','+','?','+','?','=','43','−','11','=','','=','','−','','−','46','−','18','+','?','=','43'], bank: [5,6,14,15,26,27,45,46] },
  ];
  for (const { text, bank } of found) {
    const { numbers, rowOps, colOps } = fromText(text);
    assert.equal(countSolutions(numbers, rowOps, colOps, bank, 50), 2);
  }
});

test('Level B: powers and square roots', () => {
  assert.equal(applyMod('sq', 7), 49);
  assert.equal(applyMod('cube', 2), 8);
  assert.equal(applyMod('root', 49), 7);
  assert.equal(applyMod(null, 5), 5);
  assert.deepEqual(Object.keys(KINDS), ['A', 'B']);
  // √ of a tile that is not a square never makes a line true by accident.
  assert.equal(checkLinePlain([Math.sqrt(8), 1, 2, 1], ['=', '+', '-']), 'bad');
  const rand = seeded(21);
  for (const level of Object.keys(LEVELS)) {
    const { max } = LEVELS[level];
    for (let k = 0; k < 40; k++) {
      const puzzle = makePuzzle({ level, kind: 'B' }, rand);
      const result = verifyPuzzle(puzzle);
      assert.ok(result.ok, `level ${level} B: ${result.problems.join('; ')}`);
      const mods = puzzle.mods.flat().filter(Boolean);
      assert.ok(mods.length >= 2 && mods.length <= 4, 'two to four powers or roots');
      assert.ok(puzzle.blanks.some(([i, j]) => puzzle.mods[i][j]), 'a power or root to fill in');
      assert.ok(puzzle.bank.every((v) => Number.isInteger(v) && v >= 1 && v <= max));
      puzzle.shown.forEach((row, i) => row.forEach((t, j) => assert.equal(applyMod(puzzle.mods[i][j], t), puzzle.numbers[i][j])));
      const cellMods = puzzle.cells.filter((c) => c.mod).length;
      assert.equal(cellMods, mods.length);
    }
  }
});

test('Level A has no powers or roots', () => {
  const puzzle = makePuzzle({ level: 3, kind: 'A' }, seeded(5));
  assert.equal(puzzle.mods, null);
  assert.ok(puzzle.cells.every((c) => !c.mod));
});

test('a power or root on a blank counts in the uniqueness check', () => {
  // Every row and column is "a = b × c × d", true with a 4 in the top left corner.
  const grid = [[null, 2, 2, 1], [2, 2, 1, 1], [2, 1, 2, 1], [1, 1, 1, 1]];
  const ops = [0, 1, 2, 3].map(() => ['=', '*', '*']);
  const mod = (m) => [[m, null, null, null], [null, null, null, null], [null, null, null, null], [null, null, null, null]];
  assert.equal(countSolutions(grid, ops, ops, [4], 25), 1);
  assert.equal(countSolutions(grid, ops, ops, [2], 25, 2, mod('sq')), 1); // 2² = 4
  assert.equal(countSolutions(grid, ops, ops, [4], 25, 2, mod('sq')), 0); // 4² is not 4
  assert.equal(countSolutions(grid, ops, ops, [16], 25, 2, mod('root')), 1); // √16 = 4
});
