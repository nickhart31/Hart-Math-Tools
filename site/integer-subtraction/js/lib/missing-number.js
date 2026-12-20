// Module 7 equations: a subtraction with one number missing, ☐ − b = c or a − ☐ = c. Every number
// stays within −max..max. Pure, with an optional random source, so it can be tested.
import { randomInt } from '../../../js/lib/math.js';
import { show, term } from './format.js';

/**
 * { slot: 'first' | 'second', a, b, c, answer, hint, explain } where a − b = c and the missing
 * number is a (slot 'first') or b (slot 'second').
 */
export function missingNumberEquation(max, { rng = Math.random, previous } = {}) {
  for (;;) {
    const a = randomInt(-max, max, rng);
    const b = randomInt(-max, max, rng);
    const c = a - b;
    if (Math.abs(c) > max || (a === 0 && b === 0)) continue;
    const slot = rng() < 0.5 ? 'first' : 'second';
    const answer = slot === 'first' ? a : b;
    if (previous && previous.answer === answer && previous.slot === slot) continue;
    const steps = (n) => `${Math.abs(n)} step${Math.abs(n) === 1 ? '' : 's'}`;
    if (slot === 'first') {
      return {
        slot, a, b, c, answer,
        hint: `Undo the subtraction: ☐ = ${term(c)} + ${term(b)}. On the number line, start at ${show(b)} and move `
          + (c === 0 ? 'nowhere.' : `${steps(c)} to the ${c > 0 ? 'right' : 'left'}.`),
        explain: `☐ − ${term(b)} = ${show(c)}, so ☐ = ${term(c)} + ${term(b)} = ${show(a)}. Check: ${term(a)} − ${term(b)} = ${show(c)}.`,
      };
    }
    return {
      slot, a, b, c, answer,
      hint: `☐ is what you take away from ${show(a)} to get ${show(c)}: ☐ = ${term(a)} − ${term(c)}. On the number line, it is `
        + (c === 0 ? `${show(a)} itself.` : `${steps(c)} to the ${c > 0 ? 'left' : 'right'} of ${show(a)}.`),
      explain: `${term(a)} − ☐ = ${show(c)}, so ☐ = ${term(a)} − ${term(c)} = ${show(b)}. Check: ${term(a)} − ${term(b)} = ${show(c)}.`,
    };
  }
}
