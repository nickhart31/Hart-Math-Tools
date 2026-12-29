/**
 * One line of the board: four numbers and three signs, one of them "=", such as 8 = 9 + 4 − 5.
 * × and ÷ come before + and −.
 *
 * Ported from Nick Hart's Math Crossword (https://github.com/nickhart31/Hart-Math-Tools).
 */
export type Op = '+' | '-' | '*' | '/' | '=';
/** A small mark on a square that changes the number in it: ², ³ or √. */
export type Mod = 'sq' | 'cube' | 'root' | null;

export const MODS = {
  sq: {text: '²', apply: (v: number) => v * v},
  cube: {text: '³', apply: (v: number) => v * v * v},
  root: {text: '√', apply: (v: number) => Math.sqrt(v)},
};

export const SYMBOLS: Record<Op, string> = {'+': '+', '-': '−', '*': '×', '/': '÷', '=': '='};

/** What a tile counts as on a square with this mark. */
export const applyMod = (mod: Mod, v: number): number => (mod ? MODS[mod].apply(v) : v);

/** 'open': some number is missing. 'ok': true. 'bad': full, and not true. */
export type LineState = 'open' | 'ok' | 'bad';

/** One side of a line as a fraction, [top, bottom], exactly as plain math gives it. */
function evalSide(nums: readonly number[], ops: readonly Op[]): [number, number] {
  let sumTop = 0;
  let sumBottom = 1;
  let sign = 1;
  let i = 0;
  for (;;) {
    let top = nums[i];
    let bottom = 1;
    let j = i;
    while (j < ops.length && (ops[j] === '*' || ops[j] === '/')) {
      if (ops[j] === '*') { top *= nums[j + 1]; } else { bottom *= nums[j + 1]; }
      j++;
    }
    sumTop = sumTop * bottom + sign * top * sumBottom;
    sumBottom *= bottom;
    if (j === ops.length) { return [sumTop, sumBottom]; }
    sign = ops[j] === '+' ? 1 : -1;
    i = j + 1;
  }
}

/**
 * Judges a line as plain math. Steps below 0 and fractions on the way are fine, since a player
 * could find such an answer and it would be right.
 */
export function checkLine(nums: readonly (number | null)[], ops: readonly Op[]): LineState {
  if (nums.some((n) => n === null)) { return 'open'; }
  const full = nums as readonly number[];
  const e = ops.indexOf('=');
  const [leftTop, leftBottom] = evalSide(full.slice(0, e + 1), ops.slice(0, e));
  const [rightTop, rightBottom] = evalSide(full.slice(e + 1), ops.slice(e + 1));
  const a = leftTop * rightBottom;
  const b = rightTop * leftBottom;
  // the square root of a number that isn't a square isn't whole, so compare with a little room
  return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a)) ? 'ok' : 'bad';
}
