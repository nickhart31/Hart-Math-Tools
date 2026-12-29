// Math Crossword: the puzzles. No DOM here, so the tests can run it in Node.
//
// A puzzle is a 7×7 grid. The numbers sit where the row and the column are both even (a 4×4 set
// of numbers), the signs sit between them, and the cells where both are odd are gray. Rows 1, 3,
// 5 and 7 and columns 1, 3, 5 and 7 are equations: four numbers and three signs, one of them "=",
// such as 8 = 9 + 4 − 5 or 5 − 3 = 8 ÷ 4. They follow the order of operations (× and ÷ first,
// then + and − from left to right), and every step on the way is a whole number from 0 up.
//
// Some numbers are blank, and the bank holds each blank's number once. The blanks are picked so
// that only one way of placing the bank numbers makes all eight equations true.

export const MINUS = '\u2212';

export const LEVELS = {
  1: { max: 10, big: 0, label: 'Up to 10' },
  2: { max: 25, big: 10, label: 'Up to 25' },
  3: { max: 50, big: 25, label: 'Up to 50' },
  4: { max: 99, big: 50, label: 'Up to 99' },
};

export const DEFAULT_SETTINGS = { level: 1, kind: 'A' };

/**
 * Level A uses + − × ÷. Level B also puts powers and square roots on some numbers: a small ² or ³
 * after a number, or √ in front of it, such as 7², 2³ or √49. They work in the row and the column
 * the number is in, and they come first, before × and ÷.
 */
export const KINDS = {
  A: { label: 'Level A: + − × ÷' },
  B: { label: 'Level B: adds powers and √' },
};

export const MODS = {
  sq: { text: '²', apply: (v) => v * v },
  cube: { text: '³', apply: (v) => v * v * v },
  root: { text: '√', apply: (v) => Math.sqrt(v) },
};

/** The number a tile counts as in its square: the tile itself, or its power or square root. */
export const applyMod = (mod, v) => (mod ? MODS[mod].apply(v) : v);

/** How many numbers are blank in each puzzle (out of 16). */
export const BLANKS = 8;

/** The largest factor in a × or ÷ step is kept to times-table size whenever the other is big. */
const TABLES = 12;

export const SYMBOLS = { '+': '+', '-': MINUS, '*': '×', '/': '÷', '=': '=' };

const shuffle = (list, rand) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** The largest number any step may reach on the way (a product before it is added to, say). */
export const capFor = (max) => max * TABLES;

/**
 * Works out one side of an equation (numbers and the signs between them, no "=") as far as its
 * known numbers go. A null number is not known yet. Returns { state: 'bad' } when a step breaks a
 * rule, { state: 'done', value } when every number is known, or { state: 'open' } otherwise.
 */
export function evalSide(nums, ops, cap) {
  let sum = 0;
  let sumOp = '+';
  let i = 0;
  for (;;) {
    let v = nums[i];
    if (v == null) return { state: 'open' };
    let j = i;
    // One × ÷ group, from left to right.
    while (j < ops.length && (ops[j] === '*' || ops[j] === '/')) {
      const n = nums[j + 1];
      if (n == null) return { state: 'open' };
      if (ops[j] === '*') {
        if (Math.min(v, n) > TABLES) return { state: 'bad' };
        v *= n;
      } else {
        if (n === 0 || v % n !== 0) return { state: 'bad' };
        if (n > TABLES && v / n > TABLES) return { state: 'bad' };
        v /= n;
      }
      if (v > cap) return { state: 'bad' };
      j++;
    }
    sum = sumOp === '+' ? sum + v : sum - v;
    if (sum < 0 || sum > cap) return { state: 'bad' };
    if (j === ops.length) return { state: 'done', value: sum };
    sumOp = ops[j];
    i = j + 1;
  }
}

/**
 * Checks one line (four numbers, three signs with one "="). Returns 'bad', 'open' (not all
 * known, nothing wrong yet) or 'ok' (all known and true).
 */
export function checkLine(nums, ops, cap) {
  const e = ops.indexOf('=');
  const left = evalSide(nums.slice(0, e + 1), ops.slice(0, e), cap);
  if (left.state === 'bad') return 'bad';
  const right = evalSide(nums.slice(e + 1), ops.slice(e + 1), cap);
  if (right.state === 'bad') return 'bad';
  if (left.state === 'done' && right.state === 'done') return left.value === right.value ? 'ok' : 'bad';
  return 'open';
}

/**
 * Works out one side exactly as plain math would, with fractions and numbers below 0 allowed
 * on the way: × and ÷ first, then + and − from left to right. Returns [numerator, denominator].
 */
function evalPlain(nums, ops) {
  let sumN = 0;
  let sumD = 1;
  let sign = 1;
  let i = 0;
  for (;;) {
    let n = nums[i];
    let d = 1;
    let j = i;
    while (j < ops.length && (ops[j] === '*' || ops[j] === '/')) {
      if (ops[j] === '*') n *= nums[j + 1];
      else d *= nums[j + 1];
      j++;
    }
    sumN = sumN * d + sign * n * sumD;
    sumD *= d;
    if (j === ops.length) return [sumN, sumD];
    sign = ops[j] === '+' ? 1 : -1;
    i = j + 1;
  }
}

/**
 * Checks one line the way a student could read it: true as plain math, whatever the steps on
 * the way. Returns 'open' until all four numbers are known, then 'ok' or 'bad'.
 */
export function checkLinePlain(nums, ops) {
  if (nums.some((v) => v == null)) return 'open';
  const e = ops.indexOf('=');
  const [ln, ld] = evalPlain(nums.slice(0, e + 1), ops.slice(0, e));
  const [rn, rd] = evalPlain(nums.slice(e + 1), ops.slice(e + 1));
  // A square root of a number that is not a square is not whole, so compare with a little room.
  return Math.abs(ln * rd - rn * ld) <= 1e-9 * Math.max(1, Math.abs(ln * rd)) ? 'ok' : 'bad';
}

/** A line's text, such as "8 = 9 + 4 − 5", with ? for a null number. */
export function lineText(nums, ops) {
  return nums.map((n, k) => (k ? `${SYMBOLS[ops[k - 1]]} ` : '') + (n ?? '?')).join(' ');
}

const rowOf = (grid, i) => grid[i];
const colOf = (grid, j) => grid.map((row) => row[j]);

/** Every set of three signs a line can have: one "=" somewhere and two of + − × ÷. */
export const SIGN_SETS = (() => {
  const sets = [];
  for (const a of ['+', '-', '*', '/']) {
    for (const b of ['+', '-', '*', '/']) {
      for (let e = 0; e < 3; e++) {
        const ops = [a, b];
        ops.splice(e, 0, '=');
        sets.push(ops);
      }
    }
  }
  return sets;
})();

/** Three random signs, with + and − a little more often than × and ÷. */
function makeSigns(rand) {
  const pool = ['+', '+', '+', '-', '-', '-', '*', '*', '/', '/'];
  const ops = [pool[Math.floor(rand() * pool.length)], pool[Math.floor(rand() * pool.length)]];
  ops.splice(Math.floor(rand() * 3), 0, '=');
  return ops;
}

/** True when the cell's row and column are still possible (or true, once full). */
function fits(grid, rowOps, colOps, i, j, cap) {
  return checkLine(rowOf(grid, i), rowOps[i], cap) !== 'bad' && checkLine(colOf(grid, j), colOps[j], cap) !== 'bad';
}

/** Four numbers from 1 to max that make one line with these signs true, or null. */
function makeLine(ops, max, cap, rand) {
  const nums = [null, null, null, null];
  for (let t = 0; t < 400; t++) {
    let ok = true;
    for (let k = 0; k < 3 && ok; k++) {
      nums[k] = 1 + Math.floor(rand() * max);
      ok = checkLine(nums, ops, cap) !== 'bad';
    }
    if (ok) {
      for (const d of shuffle(Array.from({ length: max }, (_, k) => k + 1), rand)) {
        nums[3] = d;
        if (checkLine(nums, ops, cap) === 'ok') return [...nums];
      }
    }
    nums.fill(null);
  }
  return null;
}

/**
 * A full 4×4 set of numbers (1 to max) with the signs of each row and column, so that all eight
 * equations are true. Returns { numbers, rowOps, colOps }.
 *
 * Rows 1 to 3 (of the 4) are made on their own. Then every way of finishing each column (its
 * signs and its last number) is listed, and the last row is picked from those: a set of signs
 * and one ending from each column that makes the last row true too.
 */
export function makeFilledGrid(max, rand = Math.random, big = 0) {
  const cap = capFor(max);
  const values = Array.from({ length: max }, (_, k) => k + 1);
  for (let attempt = 0; attempt < 2000; attempt++) {
    const rowOps = [0, 1, 2].map(() => makeSigns(rand));
    const top = rowOps.map((ops) => makeLine(ops, max, cap, rand));
    if (top.includes(null)) continue;
    // For each column: the last numbers that can finish it, each with the signs that allow it.
    const endings = [0, 1, 2, 3].map((j) => {
      const byValue = new Map();
      for (const ops of shuffle(SIGN_SETS, rand)) {
        const col = [top[0][j], top[1][j], top[2][j], null];
        if (checkLine(col, ops, cap) === 'bad') continue;
        for (const v of values) {
          col[3] = v;
          if (checkLine(col, ops, cap) === 'ok' && !byValue.has(v)) byValue.set(v, ops);
        }
      }
      return byValue;
    });
    if (endings.some((m) => m.size === 0)) continue;
    const choices = endings.map((m) => shuffle([...m.keys()], rand));
    for (const ops of shuffle(SIGN_SETS, rand)) {
      const last = [null, null, null, null];
      const pick = (j) => {
        if (j === 4) return true;
        for (const v of choices[j]) {
          last[j] = v;
          if (checkLine(last, ops, cap) !== 'bad' && pick(j + 1)) return true;
        }
        last[j] = null;
        return false;
      };
      if (!pick(0)) continue;
      const numbers = [...top, last];
      if (!isLively(numbers, max, big)) break;
      return { numbers, rowOps: [...rowOps, ops], colOps: last.map((v, j) => endings[j].get(v)) };
    }
  }
  throw new Error('Could not fill a grid');
}

/**
 * Keeps puzzles from leaning on 1s and repeats: enough different numbers to make a bank, and
 * enough numbers over the level below (`big`) that the level feels harder.
 */
function isLively(grid, max, big) {
  const flat = grid.flat();
  const ones = flat.filter((v) => v === 1).length;
  const bigOnes = new Set(flat.filter((v) => v > big)).size;
  return new Set(flat).size >= BLANKS + 1 && ones <= (max <= 10 ? 2 : 1) && bigOnes >= 4;
}

/**
 * How many ways there are to place the bank numbers in the blanks so that every equation is
 * true, stopping at `limit`. `numbers` has null in the blanks.
 *
 * This counts every placement that is true as plain math, even one whose steps break the rules
 * the puzzles are made with (a step below 0, a fraction on the way). A student could find such
 * an answer, and Check would call it wrong, so a puzzle must not have one.
 */
export function countSolutions(numbers, rowOps, colOps, bank, max, limit = 2, mods = null) {
  const grid = numbers.map((row, i) => row.map((v, j) => (v == null ? null : applyMod(mods?.[i][j], v))));
  const blanks = [];
  grid.forEach((row, i) => row.forEach((v, j) => v == null && blanks.push([i, j])));
  if (blanks.length !== bank.length) return 0;
  const used = bank.map(() => false);
  let count = 0;
  const place = (k) => {
    if (k === blanks.length) {
      count++;
      return;
    }
    const [i, j] = blanks[k];
    const tried = new Set();
    for (let b = 0; b < bank.length && count < limit; b++) {
      if (used[b] || tried.has(bank[b])) continue;
      tried.add(bank[b]);
      used[b] = true;
      grid[i][j] = applyMod(mods?.[i][j], bank[b]);
      if (checkLinePlain(rowOf(grid, i), rowOps[i]) !== 'bad' && checkLinePlain(colOf(grid, j), colOps[j]) !== 'bad') place(k + 1);
      used[b] = false;
    }
    grid[i][j] = null;
  };
  place(0);
  return count;
}

/**
 * A new puzzle for a level: { level, max, numbers, rowOps, colOps, blanks, bank, cells }.
 * `blanks` lists [i, j] of each blank number; `bank` is their numbers, smallest first.
 * `cells` is the 7×7 grid the page draws, row by row: { kind: 'num', value } for a given number,
 * { kind: 'blank', answer } for a blank, { kind: 'op', op } for a sign and { kind: 'block' }.
 */
export function makePuzzle(settings = DEFAULT_SETTINGS, rand = Math.random) {
  const level = LEVELS[settings.level] ? Number(settings.level) : DEFAULT_SETTINGS.level;
  const kind = KINDS[settings.kind] ? settings.kind : DEFAULT_SETTINGS.kind;
  const { max, big } = LEVELS[level];
  for (let attempt = 0; attempt < 400; attempt++) {
    const { numbers, rowOps, colOps } = makeFilledGrid(max, rand, big);
    // `numbers` is what each square counts as; `shown` is the number on its tile.
    let mods = null;
    let shown = numbers;
    if (kind === 'B') {
      mods = addMods(numbers, max, rand);
      if (!mods) continue;
      shown = numbers.map((row, i) => row.map((v, j) => tileFor(mods[i][j], v)));
    }
    const spots = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) spots.push([i, j]);
    for (let pick = 0; pick < 60; pick++) {
      // Blanks with different tiles, so each tile in the bank belongs to one blank.
      const blanks = [];
      const taken = new Set();
      for (const [i, j] of shuffle(spots, rand)) {
        if (blanks.length === BLANKS) break;
        if (taken.has(shown[i][j])) continue;
        taken.add(shown[i][j]);
        blanks.push([i, j]);
      }
      if (blanks.length < BLANKS) break;
      if (mods && !blanks.some(([i, j]) => mods[i][j])) continue; // Level B: a power or root to fill
      blanks.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const holed = shown.map((row) => [...row]);
      for (const [i, j] of blanks) holed[i][j] = null;
      const bank = blanks.map(([i, j]) => shown[i][j]).sort((a, b) => a - b);
      if (bank.filter((v) => v > big).length < 2) continue;
      if (countSolutions(holed, rowOps, colOps, bank, max, 2, mods) === 1) {
        return withCells({ level, kind, max, numbers, shown, mods, rowOps, colOps, blanks, bank });
      }
    }
  }
  throw new Error('Could not make a puzzle');
}

/** The tile that makes `value` with this power or root: 3 for 9 with ², 49 for 7 with √. */
function tileFor(mod, value) {
  if (mod === 'sq') return Math.round(Math.sqrt(value));
  if (mod === 'cube') return Math.round(Math.cbrt(value));
  if (mod === 'root') return value * value;
  return value;
}

/**
 * Level B: picks 2 to 4 numbers to show as a power or a square root, such as 36 as 6², 8 as 2³ or
 * 7 as √49. Every tile stays a whole number from 2 to max. Returns a 4×4 grid of null, 'sq',
 * 'cube' or 'root', or null when too few numbers can take one.
 */
function addMods(numbers, max, rand) {
  const options = (v) => {
    const out = [];
    const r = Math.round(Math.sqrt(v));
    if (v >= 4 && r * r === v) out.push('sq');
    const c = Math.round(Math.cbrt(v));
    if (v >= 8 && c * c * c === v) out.push('cube');
    if (v >= 2 && v * v <= max) out.push('root');
    return out;
  };
  const mods = numbers.map((row) => row.map(() => null));
  const want = 2 + Math.floor(rand() * 3);
  let count = 0;
  const spots = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) spots.push([i, j]);
  for (const [i, j] of shuffle(spots, rand)) {
    if (count === want) break;
    const choices = options(numbers[i][j]);
    if (!choices.length) continue;
    mods[i][j] = choices[Math.floor(rand() * choices.length)];
    count++;
  }
  return count >= 2 ? mods : null;
}

function withCells(puzzle) {
  const { shown, mods, rowOps, colOps, blanks } = puzzle;
  const blank = new Set(blanks.map(([i, j]) => `${i},${j}`));
  const cells = [];
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      const i = r >> 1;
      const j = c >> 1;
      if (r % 2 === 0 && c % 2 === 0) {
        const mod = mods?.[i][j] ?? null;
        cells.push(blank.has(`${i},${j}`) ? { kind: 'blank', answer: shown[i][j], mod } : { kind: 'num', value: shown[i][j], mod });
      } else if (r % 2 === 0) {
        cells.push({ kind: 'op', op: rowOps[i][j] });
      } else if (c % 2 === 0) {
        cells.push({ kind: 'op', op: colOps[j][i] });
      } else {
        cells.push({ kind: 'block' });
      }
    }
  }
  return { ...puzzle, cells };
}

/** Reads a typed answer: a whole number, or null when the box is empty or not a number. */
export function parseAnswer(text) {
  const t = String(text).trim();
  return /^\d{1,3}$/.test(t) ? Number(t) : null;
}

/** A short text that names one puzzle, so the page can tell whether it has shown it before. */
export function puzzleKey(puzzle) {
  const text = [
    puzzle.level,
    puzzle.numbers.flat().join(','),
    ...(puzzle.mods ? [puzzle.kind, puzzle.mods.flat().map((m) => m ?? '').join(',')] : []),
    puzzle.rowOps.flat().join(''),
    puzzle.colOps.flat().join(''),
    puzzle.blanks.map(([i, j]) => i * 4 + j).join(','),
  ].join('|');
  let hash = 0x811c9dc5; // FNV-1a, so the page can remember many puzzles in little space
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return (hash >>> 0).toString(36);
}

/**
 * Checks a puzzle from scratch: every number is from 1 to the level's largest, every equation
 * is true with the hidden numbers, the bank is the blanks' numbers once each, and only one way
 * of placing the bank makes every equation true. Returns { ok, problems }.
 */
export function verifyPuzzle(puzzle) {
  const problems = [];
  const { max, numbers, rowOps, colOps, blanks, bank } = puzzle;
  const mods = puzzle.mods ?? null;
  const shown = puzzle.shown ?? numbers;
  const cap = capFor(max);
  numbers.flat().forEach((v) => {
    if (!Number.isInteger(v) || v < 1 || v > max) problems.push(`${v} is not a number from 1 to ${max}`);
  });
  shown.forEach((row, i) => row.forEach((t, j) => {
    if (!Number.isInteger(t) || t < 1 || t > max) problems.push(`tile ${t} is not a number from 1 to ${max}`);
    if (applyMod(mods?.[i][j], t) !== numbers[i][j]) problems.push(`tile ${t} does not make ${numbers[i][j]}`);
  }));
  for (const ops of [...rowOps, ...colOps]) {
    if (ops.length !== 3 || ops.filter((o) => o === '=').length !== 1) problems.push(`bad signs ${ops.join('')}`);
  }
  if (problems.length) return { ok: false, problems };
  for (let k = 0; k < 4; k++) {
    if (checkLine(rowOf(numbers, k), rowOps[k], cap) !== 'ok') problems.push(`row ${k * 2 + 1} is not true: ${lineText(rowOf(numbers, k), rowOps[k])}`);
    if (checkLine(colOf(numbers, k), colOps[k], cap) !== 'ok') problems.push(`column ${k * 2 + 1} is not true: ${lineText(colOf(numbers, k), colOps[k])}`);
  }
  const answers = blanks.map(([i, j]) => shown[i][j]).sort((a, b) => a - b);
  if (answers.join() !== [...bank].sort((a, b) => a - b).join()) problems.push('the bank does not match the blanks');
  if (new Set(bank).size !== bank.length) problems.push('a bank number is there twice');
  if (!problems.length) {
    const holed = shown.map((row) => [...row]);
    for (const [i, j] of blanks) holed[i][j] = null;
    const n = countSolutions(holed, rowOps, colOps, bank, max, 2, mods);
    if (n !== 1) problems.push(`${n} ways to solve it`);
  }
  return { ok: problems.length === 0, problems };
}

/** A new puzzle that is not in `seen` (a Set of puzzleKey values) and that checks out. */
export function makeNewPuzzle(settings = DEFAULT_SETTINGS, seen = new Set(), rand = Math.random) {
  for (let i = 0; i < 50; i++) {
    const puzzle = makePuzzle(settings, rand);
    if (!seen.has(puzzleKey(puzzle)) && verifyPuzzle(puzzle).ok) return puzzle;
  }
  throw new Error('Could not make a new puzzle');
}
