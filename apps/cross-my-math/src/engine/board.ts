import {applyMod, checkLine, LineState} from './equation';
import {givenValue, IPuzzle} from './generator';
import {MYSTERY} from './mystery';
import {TIERS} from './tuning';

/** For each blank, the id of the tile on it, or null. */
export type Placement = readonly (number | null)[];

/** Lines 0 to 3 are the rows, and 4 to 7 the columns. */
export const LINE_COUNT = 8;

export const emptyPlacement = (puzzle: IPuzzle): Placement => puzzle.blanks.map(() => null);

/** The row line and the column line through a blank. */
export const linesOf = (puzzle: IPuzzle, blank: number): [number, number] => [puzzle.blanks[blank][0], 4 + puzzle.blanks[blank][1]];

export interface IJudged {
  /** The state of each line. */
  readonly states: LineState[];
  /** The number a mystery tile on the board has turned into, or null while it's still a "?". */
  readonly mystery: number | null;
}

/**
 * Judges the board as it stands. It judges equations, never tiles: a line is 'bad' only when all its
 * numbers are there and it isn't true.
 *
 * A mystery tile becomes the number that makes its full lines true: a whole number a tile of this
 * tier could have. If no single number does, those lines are bad and it stays a "?".
 */
export function judgeBoard(puzzle: IPuzzle, placement: Placement): IJudged {
  const values = puzzle.givens.map((row, i) => row.map((_, j) => givenValue(puzzle, i, j)));
  let hidden: number | undefined;
  placement.forEach((tile, blank) => {
    if (tile === null) { return; }
    if (puzzle.tiles[tile] === MYSTERY) {
      hidden = blank;
      return;
    }
    const [i, j] = puzzle.blanks[blank];
    values[i][j] = applyMod(puzzle.mods[i][j], puzzle.tiles[tile]);
  });
  const check = (line: number) => (line < 4
    ? checkLine(values[line], puzzle.rowOps[line])
    : checkLine(values.map((row) => row[line - 4]), puzzle.colOps[line - 4]));
  const checkAll = () => Array.from({length: LINE_COUNT}, (_, line) => check(line));
  if (hidden === undefined) { return {states: checkAll(), mystery: null}; }

  const [i, j] = puzzle.blanks[hidden];
  const lines = linesOf(puzzle, hidden);
  values[i][j] = 1; // any number, to see which of its lines are full without it
  const full = lines.filter((line) => check(line) !== 'open');
  if (full.length) {
    for (let number = 1; number <= TIERS[puzzle.tier].max; number++) {
      values[i][j] = applyMod(puzzle.mods[i][j], number);
      if (full.every((line) => check(line) === 'ok')) { return {states: checkAll(), mystery: number}; }
    }
  }
  values[i][j] = null;
  return {states: checkAll().map((state, line) => (full.includes(line) ? 'bad' : state)), mystery: null};
}

export const lineStates = (puzzle: IPuzzle, placement: Placement): LineState[] => judgeBoard(puzzle, placement).states;

/** Any arrangement that makes all 8 lines true wins, whether or not it's the one the board was made with. */
export const isSolved = (puzzle: IPuzzle, placement: Placement): boolean => (
  lineStates(puzzle, placement).every((state) => state === 'ok')
);
