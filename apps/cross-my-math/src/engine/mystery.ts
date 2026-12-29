/** The mystery tile: a "?" that turns into the number its lines need, once the other numbers are in. */
import {IPuzzle} from './generator';
import {seededRandom} from './random';

/** What a mystery tile's number is in `IPuzzle.tiles`. No real tile is 0. */
export const MYSTERY = 0;

/** Hides one of the tiles, picked at random. It goes last, since its place among the sorted numbers would be a clue. */
export function withMysteryTile(puzzle: IPuzzle): IPuzzle {
  // its own random source, as the fruits have
  const hidden = Math.floor(seededRandom(puzzle.seed ^ 0x3157)() * puzzle.tiles.length);
  return {...puzzle, tiles: [...puzzle.tiles.filter((_, tile) => tile !== hidden), MYSTERY]};
}
