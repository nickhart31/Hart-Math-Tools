/** One board in play, as plain data and pure functions. */
import {emptyPlacement, isSolved, linesOf, lineStates, Placement} from './board';
import {Fruits} from './fruit';
import {IPuzzle} from './generator';
import {IHint} from './hint';
import {Fruit, FRUIT_POINTS, PACE_HINTS, RUN_BOARDS, TIERS, TIME_MAX} from './tuning';

export interface IGame {
  readonly puzzle: IPuzzle;
  readonly placement: Placement;
  /** Earlier placements, for undo. */
  readonly history: readonly Placement[];
  /** Blanks filled by a hint. Their tiles can't be moved. */
  readonly pinned: readonly number[];
  /** For each line, whether it has ever shown invalid. Nothing clears it, undo included. */
  readonly spoiled: readonly boolean[];
  readonly hintsUsed: number;
  readonly hintsAllowed: number;
  readonly fruits: Fruits;
}

export type GameAction =
  /** Put a tile on a blank. A tile already there swaps places with it. */
  | {readonly type: 'place'; readonly tile: number; readonly blank: number}
  /** Send one tile back to the rack. */
  | {readonly type: 'return'; readonly tile: number}
  | {readonly type: 'undo'}
  | {readonly type: 'recall'}
  /** A hint happens in two steps, so the screen can show clashing tiles leave before the new one lands. */
  | {readonly type: 'hintLift'; readonly hint: IHint}
  | {readonly type: 'hintPlace'; readonly hint: IHint};

export function newGame(puzzle: IPuzzle, hintsAllowed: number, fruits: Fruits = puzzle.blanks.map(() => null)): IGame {
  return {
    puzzle, hintsAllowed, fruits, placement: emptyPlacement(puzzle), history: [], pinned: [], hintsUsed: 0,
    spoiled: Array.from({length: 8}, () => false),
  };
}

function withPlacement(game: IGame, placement: Placement, history: readonly Placement[]): IGame {
  const states = lineStates(game.puzzle, placement);
  return {...game, placement, history, spoiled: game.spoiled.map((was, line) => was || states[line] === 'bad')};
}

const move = (game: IGame, placement: Placement) => withPlacement(game, placement, [...game.history, game.placement]);

export function gameReducer(game: IGame, action: GameAction): IGame {
  if (isSolved(game.puzzle, game.placement)) { return game; }
  const {placement, pinned} = game;
  switch (action.type) {
    case 'place': {
      const from = placement.indexOf(action.tile);
      if (from === action.blank || pinned.includes(action.blank) || pinned.includes(from)) { return game; }
      const next = [...placement];
      if (from >= 0) { next[from] = placement[action.blank]; }
      next[action.blank] = action.tile;
      return move(game, next);
    }
    case 'return': {
      const from = placement.indexOf(action.tile);
      if (from < 0 || pinned.includes(from)) { return game; }
      return move(game, placement.map((tile, blank) => (blank === from ? null : tile)));
    }
    case 'undo': {
      const before = game.history.at(-1);
      return before ? withPlacement(game, before, game.history.slice(0, -1)) : game;
    }
    case 'recall': {
      const next = placement.map((tile, blank) => (pinned.includes(blank) ? tile : null));
      return next.every((tile, blank) => tile === placement[blank]) ? game : move(game, next);
    }
    // a hint can't be undone, so it also clears the history
    case 'hintLift':
      return withPlacement(game, placement.map((tile, blank) => (action.hint.lift.includes(blank) ? null : tile)), []);
    case 'hintPlace': {
      const {blank, tile} = action.hint;
      const next = placement.map((old, k) => (k === blank ? tile : old));
      return {...withPlacement(game, next, []), pinned: [...pinned, blank], hintsUsed: game.hintsUsed + 1};
    }
  }
}

/** The fruits still to be won. One is lost for good, undo included, as soon as either of its lines is wrong. */
export const liveFruits = (game: IGame): Fruits => game.fruits.map((fruit, blank) => (
  linesOf(game.puzzle, blank).some((line) => game.spoiled[line]) ? null : fruit
));

export interface IScore {
  /** How many of the 8 equations were never wrong. Only those score. */
  readonly cleanCount: number;
  readonly clean: number;
  /** The fruits won, the least valuable first. */
  readonly fruits: readonly Fruit[];
  readonly fruit: number;
  readonly time: number;
  readonly total: number;
}

/**
 * The score of a solved board. `seconds` includes what hints added, and `board` is its place in the
 * run, counting from 0. The time bonus shrinks forever without reaching 0, so solving a board always
 * earns something, and a hint always costs something.
 */
export function scoreGame(game: IGame, seconds: number, board: number): IScore {
  const cleanCount = game.spoiled.filter((spoiled) => !spoiled).length;
  const clean = cleanCount * RUN_BOARDS[board].clean;
  const fruits = liveFruits(game).filter((fruit) => fruit !== null).sort((a, b) => FRUIT_POINTS[a] - FRUIT_POINTS[b]);
  const fruit = fruits.reduce((sum, won) => sum + FRUIT_POINTS[won], 0);
  const pace = TIERS[game.puzzle.tier].hintSeconds * PACE_HINTS;
  const time = Math.ceil(TIME_MAX * pace / (pace + seconds));
  return {cleanCount, clean, fruits, fruit, time, total: clean + fruit + time};
}
