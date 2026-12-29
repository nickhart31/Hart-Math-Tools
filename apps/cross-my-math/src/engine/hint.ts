import {isSolved, lineStates, linesOf, Placement} from './board';
import {Fruits} from './fruit';
import {IPuzzle} from './generator';

/**
 * Every way to finish the board, keeping the tiles in `fixed` where they are. Tries each tile on
 * each blank in turn, giving up on a branch as soon as a full line isn't true (about 1 ms).
 */
export function findSolutions(puzzle: IPuzzle, fixed: Placement): Placement[] {
  const found: Placement[] = [];
  const current = [...fixed];
  const used = new Set(fixed.filter((tile) => tile !== null));
  const fill = (blank: number) => {
    if (blank === current.length) {
      found.push([...current]);
      return;
    }
    if (fixed[blank] !== null) {
      fill(blank + 1);
      return;
    }
    for (let tile = 0; tile < puzzle.tiles.length; tile++) {
      if (used.has(tile)) { continue; }
      current[blank] = tile;
      used.add(tile);
      const states = lineStates(puzzle, current);
      if (linesOf(puzzle, blank).every((line) => states[line] !== 'bad')) { fill(blank + 1); }
      used.delete(tile);
      current[blank] = null;
    }
  };
  fill(0);
  return found.filter((solution) => isSolved(puzzle, solution));
}

export interface IHint {
  /** Blanks whose tiles go back to the rack, because no solution we are heading for has them there. */
  readonly lift: readonly number[];
  /** The tile to place, and where. */
  readonly blank: number;
  readonly tile: number;
}

/**
 * Works out a hint for the board as it stands.
 *
 * A board can have several solutions, so there is no single right place for a tile. Instead the
 * hint heads for the solution that keeps the most tiles already placed (then the one that keeps
 * the most equations already true). Tiles that clash with it are lifted, and one of its missing
 * tiles is placed. What is left can therefore always be finished with the tiles in the rack.
 *
 * Tiles from earlier hints are `pinned`: they come from a solution and can't move, so a later hint
 * never takes one back.
 *
 * `fruits` are the ones still to be won. Finishing one of their equations is the player's prize, so a
 * hint only does it when every open square would.
 */
export function findHint(
  puzzle: IPuzzle, placement: Placement, pinned: readonly number[], fruits: Fruits = puzzle.blanks.map(() => null),
): IHint | null {
  if (isSolved(puzzle, placement)) { return null; }
  const states = lineStates(puzzle, placement);
  const score = (solution: Placement) => {
    let kept = 0;
    let keptTrue = 0;
    solution.forEach((tile, blank) => {
      if (placement[blank] !== tile) { return; }
      kept++;
      keptTrue += linesOf(puzzle, blank).filter((line) => states[line] === 'ok').length;
    });
    return kept * 100 + keptTrue;
  };
  const fixed = placement.map((tile, blank) => (pinned.includes(blank) ? tile : null));
  let best: Placement | undefined;
  for (const solution of findSolutions(puzzle, fixed)) {
    if (!best || score(solution) > score(best)) { best = solution; }
  }
  if (!best) { return null; }

  const target = best;
  const lift = placement.flatMap((tile, blank) => (tile !== null && tile !== target[blank] ? [blank] : []));
  const after = placement.map((tile, blank) => (lift.includes(blank) ? null : tile));
  // place where it helps most: on the line closest to being finished
  const missing = (line: number) => after.filter((tile, blank) => tile === null && linesOf(puzzle, blank).includes(line)).length;
  const need = (blank: number) => {
    const [a, b] = linesOf(puzzle, blank).map(missing);
    return Math.min(a, b) * 10 + Math.max(a, b);
  };
  const fruitLines = fruits.flatMap((fruit, blank) => (fruit ? linesOf(puzzle, blank) : []));
  const finishesFruit = (blank: number) => linesOf(puzzle, blank).filter((line) => fruitLines.includes(line) && missing(line) === 1).length;
  const rank = (blank: number) => finishesFruit(blank) * 1000 + need(blank);
  const open = after.flatMap((tile, blank) => (tile === null ? [blank] : []));
  const blank = open.reduce((a, b) => (rank(b) < rank(a) ? b : a));
  return {lift, blank, tile: target[blank]!};
}
