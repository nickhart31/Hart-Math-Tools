/** The tutorial: one fixed board, mostly filled in, and what to say at each step. */
import {lineStates} from './board';
import {Fruits} from './fruit';
import {IGame} from './game';
import {IPuzzle} from './generator';

/** A tier 1 board, picked because its sums are easy and one of them needs × before +. */
export const TUTORIAL_PUZZLE: IPuzzle = {
  tier: 0,
  seed: 0,
  givens: [
    [null, 10, 7, 9], // 6 + 10 − 7 = 9
    [2, 3, 2, null], //  2 + 3 × 2 = 8
    [1, null, 1, 2], //  1 × 3 − 1 = 2
    [null, 4, null, 5], // 5 = 4 − 4 + 5
  ],
  mods: Array.from({length: 4}, () => [null, null, null, null]),
  rowOps: [['+', '-', '='], ['+', '*', '='], ['*', '-', '='], ['=', '-', '+']],
  colOps: [['=', '-', '+'], ['=', '+', '+'], ['=', '+', '+'], ['=', '/', '+']],
  blanks: [[0, 0], [1, 3], [2, 1], [3, 0], [3, 2]],
  tiles: [3, 4, 5, 6, 8],
};

/** The wrong guess squashes the cherries, and the orange on the last blank is still there to win. */
export const TUTORIAL_FRUITS: Fruits = [null, null, 'cherries', null, 'orange'];

export interface ILesson {
  /** Keep it short: it has to fit two lines on a small phone. */
  readonly note: string;
  /** The only tile that can be moved, and the only blank it can go on. Left out when the player is on their own. */
  readonly move?: {readonly tile: number; readonly blank: number};
}

/** The guided moves, in order. The third is wrong on purpose, and the fourth mends it. */
const GUIDED: readonly ILesson[] = [
  {note: 'Make the math work in every row and column. Drag the 6 into place.', move: {tile: 3, blank: 0}},
  {note: '2 + 3 × 2 is 8, since × and ÷ go before + and −.', move: {tile: 4, blank: 1}},
  {note: 'You can guess. See what a wrong one does: try the 5.', move: {tile: 2, blank: 2}},
  {note: 'Red is wrong, and it squashed the cherries! Swap in the 3.', move: {tile: 0, blank: 2}},
];

/** What to tell the player now. Each guided move adds one to the history, and there is no undo here, so that counts the steps. */
export function tutorialLesson({puzzle, placement, history}: IGame): ILesson {
  const guided = GUIDED[history.length];
  if (guided) { return guided; }
  const states = lineStates(puzzle, placement);
  if (states.every((state) => state === 'ok')) { return {note: 'Every row and column is correct!'}; }
  if (states.includes('bad')) { return {note: 'Not quite. Move or swap your tiles until nothing is red.'}; }
  if (history.length === GUIDED.length) { return {note: 'Fixed, but only lines never wrong score points. Now finish it.'}; }
  return {note: 'Win the orange by getting its row and column right first time.'};
}
