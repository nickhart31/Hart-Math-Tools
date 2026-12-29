/** A run of up to 5 boards, as plain data and pure functions. */
import {Fruits, pickFruits} from './fruit';
import {IScore} from './game';
import {IPuzzle, makePuzzle} from './generator';
import {withMysteryTile} from './mystery';
import {MEDAL_CLEAN, RUN_BOARDS} from './tuning';

/** A cleared board. */
export interface IResult {
  /** Which board of the run it was, counting from 0. */
  readonly board: number;
  readonly cleanCount: number;
  readonly points: number;
}

export interface IRun {
  /** The board in play, counting from 0. */
  readonly board: number;
  readonly puzzle: IPuzzle;
  readonly fruits: Fruits;
  readonly results: readonly IResult[];
}

export type Medal = 'gold' | 'silver' | 'bronze';

/** Makes one board of a run. If its fruits don't all fit, the next seed is tried, so each run gets the same number. */
export function makeRunBoard(tier: number, seed: number, board: number): {puzzle: IPuzzle; fruits: Fruits} {
  const {fruits: wanted, mystery} = RUN_BOARDS[board];
  for (let next = seed; ; next++) {
    const puzzle = makePuzzle(tier, next);
    const fruits = pickFruits(puzzle, wanted);
    if (fruits.filter((fruit) => fruit !== null).length === wanted.length) {
      return {puzzle: mystery ? withMysteryTile(puzzle) : puzzle, fruits};
    }
  }
}

/** Runs start on the first board. Only testing starts later. */
export function startRun(tier: number, seed: number, board = 0): IRun {
  return {board, ...makeRunBoard(tier, seed, board), results: []};
}

export function clearBoard(run: IRun, score: IScore): IRun {
  const result = {board: run.board, cleanCount: score.cleanCount, points: score.total};
  return {...run, results: [...run.results, result]};
}

/** Whether the board in play has been cleared, so its result is in. */
export const isCleared = (run: IRun): boolean => run.results.some(({board}) => board === run.board);

export const isLastBoard = (board: number): boolean => board === RUN_BOARDS.length - 1;

/** The seed follows from the last one, so a run's first seed decides all its boards. */
export function nextBoard(run: IRun): IRun {
  const board = run.board + 1;
  return {...run, board, ...makeRunBoard(run.puzzle.tier, run.puzzle.seed + 1, board)};
}

export const runTotal = (results: readonly IResult[]): number => results.reduce((sum, {points}) => sum + points, 0);
export const runClean = (results: readonly IResult[]): number => results.reduce((sum, {cleanCount}) => sum + cleanCount, 0);

/** Only a finished run earns a medal. */
export function runMedal(results: readonly IResult[]): Medal | undefined {
  if (results.length < RUN_BOARDS.length) { return undefined; }
  const clean = runClean(results);
  if (clean >= MEDAL_CLEAN.gold) { return 'gold'; }
  return clean >= MEDAL_CLEAN.silver ? 'silver' : 'bronze';
}
