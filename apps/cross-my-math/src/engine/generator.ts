/**
 * Makes boards. Ported from Nick Hart's Math Crossword (https://github.com/nickhart31/Hart-Math-Tools),
 * with one change: a board may have more than one solution.
 *
 * Boards are made with stricter rules than play is judged by, so they are pleasant to work out by
 * hand: every step is a whole number from 0 up, and × and ÷ stay within the times tables.
 */
import {applyMod, Mod, Op} from './equation';
import {Random, seededRandom, shuffle} from './random';
import {TIERS} from './tuning';

export const SIZE = 4;
export const BLANK_COUNT = 8;
/** One of the two numbers in a × or ÷ step is at most this. */
const TABLES = 12;

type Nums = (number | null)[];

export interface IPuzzle {
  readonly tier: number;
  readonly seed: number;
  /** The number printed on each square, and null on a blank. 4 rows of 4. */
  readonly givens: readonly (readonly (number | null)[])[];
  readonly mods: readonly (readonly Mod[])[];
  readonly rowOps: readonly (readonly Op[])[];
  readonly colOps: readonly (readonly Op[])[];
  /** [row, column] of each blank, in reading order. */
  readonly blanks: readonly (readonly [number, number])[];
  /** The numbers on the tiles, smallest first, then the mystery tile if there is one. A tile's id is its index here. */
  readonly tiles: readonly number[];
}

/** One side of a line under the board-making rules, as far as its known numbers go. */
function strictSide(nums: Nums, ops: Op[], cap: number): number | 'open' | 'bad' {
  let sum = 0;
  let sumOp: Op = '+';
  let i = 0;
  for (;;) {
    let v = nums[i];
    if (v === null) { return 'open'; }
    let j = i;
    while (j < ops.length && (ops[j] === '*' || ops[j] === '/')) {
      const n: number | null = nums[j + 1];
      if (n === null) { return 'open'; }
      if (ops[j] === '*') {
        if (Math.min(v, n) > TABLES) { return 'bad'; }
        v *= n;
      } else {
        if (n === 0 || v % n !== 0 || (n > TABLES && v / n > TABLES)) { return 'bad'; }
        v /= n;
      }
      if (v > cap) { return 'bad'; }
      j++;
    }
    sum = sumOp === '+' ? sum + v : sum - v;
    if (sum < 0 || sum > cap) { return 'bad'; }
    if (j === ops.length) { return sum; }
    sumOp = ops[j];
    i = j + 1;
  }
}

function strictLine(nums: Nums, ops: Op[], cap: number): 'open' | 'ok' | 'bad' {
  const e = ops.indexOf('=');
  const left = strictSide(nums.slice(0, e + 1), ops.slice(0, e), cap);
  if (left === 'bad') { return 'bad'; }
  const right = strictSide(nums.slice(e + 1), ops.slice(e + 1), cap);
  if (right === 'bad') { return 'bad'; }
  if (left === 'open' || right === 'open') { return 'open'; }
  return left === right ? 'ok' : 'bad';
}

/** Every set of three signs a line can have: one "=" and two of + − × ÷. */
const SIGN_SETS: Op[][] = (['+', '-', '*', '/'] as const).flatMap((a) => (['+', '-', '*', '/'] as const).flatMap((b) => (
  [0, 1, 2].map((e) => {
    const ops: Op[] = [a, b];
    ops.splice(e, 0, '=');
    return ops;
  })
)));

/** Three random signs, with + and − a little more often than × and ÷. */
function makeSigns(random: Random): Op[] {
  const pool: Op[] = ['+', '+', '+', '-', '-', '-', '*', '*', '/', '/'];
  const pick = () => pool[Math.floor(random() * pool.length)];
  const ops: Op[] = [pick(), pick()];
  ops.splice(Math.floor(random() * 3), 0, '=');
  return ops;
}

const range = (max: number) => Array.from({length: max}, (_, k) => k + 1);

/** Four numbers from 1 to max that make a line with these signs true, or null. */
function makeLine(ops: Op[], max: number, cap: number, random: Random): number[] | null {
  for (let t = 0; t < 400; t++) {
    const nums: Nums = [null, null, null, null];
    let ok = true;
    for (let k = 0; k < 3 && ok; k++) {
      nums[k] = 1 + Math.floor(random() * max);
      ok = strictLine(nums, ops, cap) !== 'bad';
    }
    if (!ok) { continue; }
    for (const last of shuffle(range(max), random)) {
      nums[3] = last;
      if (strictLine(nums, ops, cap) === 'ok') { return nums as number[]; }
    }
  }
  return null;
}

/** Enough different numbers, few 1s, and enough big numbers for the tier. */
function isLively(numbers: number[][], max: number, big: number): boolean {
  const flat = numbers.flat();
  const ones = flat.filter((v) => v === 1).length;
  const bigOnes = new Set(flat.filter((v) => v > big)).size;
  return new Set(flat).size > BLANK_COUNT && ones <= (max <= 10 ? 2 : 1) && bigOnes >= 4;
}

/**
 * A full 4×4 set of numbers with all eight equations true. The first three rows are made on their
 * own; then every way to finish each column is listed, and the last row is picked from those.
 */
function fillGrid(max: number, big: number, random: Random): {numbers: number[][]; rowOps: Op[][]; colOps: Op[][]} | null {
  const cap = max * TABLES;
  const rowOps = [0, 1, 2].map(() => makeSigns(random));
  const top: number[][] = [];
  for (const ops of rowOps) {
    const line = makeLine(ops, max, cap, random);
    if (!line) { return null; }
    top.push(line);
  }
  // for each column: the last numbers that finish it, each with signs that allow it
  const endings = [0, 1, 2, 3].map((j) => {
    const byValue = new Map<number, Op[]>();
    for (const ops of shuffle(SIGN_SETS, random)) {
      const column: Nums = [top[0][j], top[1][j], top[2][j], null];
      if (strictLine(column, ops, cap) === 'bad') { continue; }
      for (const v of range(max)) {
        column[3] = v;
        if (!byValue.has(v) && strictLine(column, ops, cap) === 'ok') { byValue.set(v, ops); }
      }
    }
    return byValue;
  });
  const choices = endings.map((m) => shuffle([...m.keys()], random));
  for (const ops of shuffle(SIGN_SETS, random)) {
    const last: Nums = [null, null, null, null];
    const pick = (j: number): boolean => {
      if (j === SIZE) { return true; }
      for (const v of choices[j]) {
        last[j] = v;
        if (strictLine(last, ops, cap) !== 'bad' && pick(j + 1)) { return true; }
      }
      last[j] = null;
      return false;
    };
    if (!pick(0)) { continue; }
    const full = last as number[];
    const numbers = [...top, full];
    if (!isLively(numbers, max, big)) { return null; }
    return {numbers, rowOps: [...rowOps, ops], colOps: full.map((v, j) => endings[j].get(v)!)};
  }
  return null;
}

const spots = (): [number, number][] => range(SIZE * SIZE).map((n) => [(n - 1) >> 2, (n - 1) & 3]);

/** Marks 2 to 4 squares with a power or root that a tile from 2 to max can fill, or null if too few can. */
function addMods(numbers: number[][], max: number, random: Random): Mod[][] | null {
  const mods: Mod[][] = numbers.map((row) => row.map(() => null));
  const want = 2 + Math.floor(random() * 3);
  let count = 0;
  for (const [i, j] of shuffle(spots(), random)) {
    if (count === want) { break; }
    const v = numbers[i][j];
    const options: Mod[] = [];
    if (v >= 4 && Number.isInteger(Math.sqrt(v))) { options.push('sq'); }
    if (v >= 8 && Math.round(Math.cbrt(v)) ** 3 === v) { options.push('cube'); }
    if (v >= 2 && v * v <= max) { options.push('root'); }
    if (!options.length) { continue; }
    mods[i][j] = options[Math.floor(random() * options.length)];
    count++;
  }
  return count >= 2 ? mods : null;
}

/** The tile that counts as `value` on a square with this mark: 3 for 9 with ², 49 for 7 with √. */
function tileFor(mod: Mod, value: number): number {
  if (mod === 'sq') { return Math.round(Math.sqrt(value)); }
  if (mod === 'cube') { return Math.round(Math.cbrt(value)); }
  return mod === 'root' ? value * value : value;
}

/** Picks the blanks: all different tiles, and at least one in every row and column. */
function pickBlanks(shown: number[][], mods: Mod[][], big: number, powers: boolean, random: Random): [number, number][] | null {
  const blanks: [number, number][] = [];
  const taken = new Set<number>();
  for (const [i, j] of shuffle(spots(), random)) {
    if (blanks.length === BLANK_COUNT) { break; }
    if (taken.has(shown[i][j])) { continue; }
    taken.add(shown[i][j]);
    blanks.push([i, j]);
  }
  const good = blanks.length === BLANK_COUNT
    && new Set(blanks.map(([i]) => i)).size === SIZE
    && new Set(blanks.map(([, j]) => j)).size === SIZE
    && [...taken].filter((v) => v > big).length >= 2
    && (!powers || blanks.some(([i, j]) => mods[i][j]));
  return good ? blanks.sort((a, b) => a[0] - b[0] || a[1] - b[1]) : null;
}

/** Makes a board. The same tier (an index into TIERS) and seed always give the same one. */
export function makePuzzle(tier: number, seed: number): IPuzzle {
  const {max, big, powers} = TIERS[tier];
  const random = seededRandom(seed);
  for (let attempt = 0; attempt < 20000; attempt++) {
    const grid = fillGrid(max, big, random);
    if (!grid) { continue; }
    const {numbers, rowOps, colOps} = grid;
    const mods = powers ? addMods(numbers, max, random) : numbers.map((row) => row.map((): Mod => null));
    if (!mods) { continue; }
    const shown = numbers.map((row, i) => row.map((v, j) => tileFor(mods[i][j], v)));
    for (let pick = 0; pick < 60; pick++) {
      const blanks = pickBlanks(shown, mods, big, powers, random);
      if (!blanks) { continue; }
      const givens: Nums[] = shown.map((row) => [...row]);
      for (const [i, j] of blanks) { givens[i][j] = null; }
      const tiles = blanks.map(([i, j]) => shown[i][j]).sort((a, b) => a - b);
      return {tier, seed, givens, mods, rowOps, colOps, blanks, tiles};
    }
  }
  throw new Error('Could not make a board');
}

/** What a printed number counts as, or null on a blank. */
export function givenValue(puzzle: IPuzzle, i: number, j: number): number | null {
  const v = puzzle.givens[i][j];
  return v === null ? null : applyMod(puzzle.mods[i][j], v);
}
