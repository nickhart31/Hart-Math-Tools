// Problems for the short modules, all within the number range from Configurations.
import { integerSubtractionProblem, nextSubtractionType, randomInt } from '../../../js/lib/math.js';
import { loadSettings } from '../lib/settings.js';

/** The number range for modules 1 to 4: numbers and answers stay within −range..range. */
export const basicRange = () => loadSettings().basicRange;

/** A subtraction a − b of a random sign set-up, never the same set-up twice in a row. */
export function subtractionWithin(range, previous) {
  return integerSubtractionProblem(nextSubtractionType(previous?.type), range);
}

/** A whole number from −range to range, not the same as `previous`. */
export function numberWithin(range, previous) {
  for (;;) {
    const n = randomInt(-range, range);
    if (n !== previous) return n;
  }
}
