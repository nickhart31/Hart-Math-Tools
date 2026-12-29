/** Time between one energy pill starting to fill or drain and the next, in seconds. */
export const MANA_STAGGER = 0.15;

/**
 * How long pill i waits before animating when energy goes from `from` to `to`.
 * Refilling runs left to right; spending drains the rightmost full pill first.
 * Pills that don't change wait 0.
 */
export function manaDelay(i: number, from: number, to: number, step = MANA_STAGGER): number {
  if (to > from && i >= from && i < to) {
    return (i - from) * step;
  }
  if (to < from && i >= to && i < from) {
    return (from - 1 - i) * step;
  }
  return 0;
}
