import {linesOf} from './board';
import {IPuzzle} from './generator';
import {seededRandom, shuffle} from './random';
import {Fruit, FRUIT_POINTS} from './tuning';

/** The fruit on each blank, or null. It's won if both lines through its blank are never wrong. */
export type Fruits = readonly (Fruit | null)[];

/**
 * Picks which blanks get these fruits. No two share a row or column, so one mistake in a line
 * never costs more than one of them.
 * A board with too little room for them all gets as many as fit, the most valuable first.
 */
export function pickFruits(puzzle: IPuzzle, wanted: readonly Fruit[]): Fruits {
  // its own random source, so changing the fruits never changes the board a seed gives
  const random = seededRandom(puzzle.seed ^ 0x5eed);
  const open = shuffle(puzzle.blanks.map((_, blank) => blank), random);
  let best: number[] = [];
  const search = (chosen: number[], from: number) => {
    if (chosen.length > best.length) { best = chosen; }
    for (let k = from; k < open.length && best.length < wanted.length; k++) {
      const taken = chosen.flatMap((blank) => linesOf(puzzle, blank));
      if (linesOf(puzzle, open[k]).some((line) => taken.includes(line))) { continue; }
      search([...chosen, open[k]], k + 1);
    }
  };
  search([], 0);
  const fruits: (Fruit | null)[] = puzzle.blanks.map(() => null);
  [...wanted].sort((a, b) => FRUIT_POINTS[b] - FRUIT_POINTS[a]).slice(0, best.length).forEach((fruit, k) => { fruits[best[k]] = fruit; });
  return fruits;
}
