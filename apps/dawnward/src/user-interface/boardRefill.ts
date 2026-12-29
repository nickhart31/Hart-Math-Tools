import {useEffect, useState} from 'react';
import {reducedMotion} from './motion';
import {drumSound, tearSound} from './sound';

/**
 * Taking a cleared board down and pinning up a new one, in bounty-board.component.css: each poster
 * is torn off in turn, then each new one is slammed onto the board in turn.
 */
export const TEAR_GAP_MS = 220;
export const TEAR_MS = 450;
export const LAND_GAP_MS = 260;
export const LAND_MS = 380;
/** When in its landing a poster hits the board, and the drum sounds. */
const LAND_HIT = 0.75;

/** Where a board being swapped is: its posters coming down, or the new ones going up. */
export type RefillStep = 'tearing' | 'landing';

/**
 * Swaps the board's posters with a rip, rip, rip and a thud, thud, thud. It starts by itself while
 * `auto` holds, or when the returned function is called. Halfway, `post` is called to put up the
 * new board. `post` must stay the same function between renders. With reduced motion the new board
 * goes up at once, without a sound.
 */
export function useBoardRefill(posters: number, auto: boolean, post: () => void): [RefillStep | undefined, () => void] {
  const [asked, setAsked] = useState(false);
  const [landing, setLanding] = useState(false);
  const tearing = auto || asked;

  useEffect(() => {
    if (!tearing) { return undefined; }
    const still = reducedMotion();
    const tears = still ? [] : Array.from({length: posters}, (_, i) => window.setTimeout(tearSound, i * TEAR_GAP_MS));
    const done = window.setTimeout(() => {
      post();
      setAsked(false);
      setLanding(!still);
    }, still ? 0 : (posters - 1) * TEAR_GAP_MS + TEAR_MS);
    return () => { [...tears, done].forEach((timer) => window.clearTimeout(timer)); };
  }, [tearing, posters, post]);

  useEffect(() => {
    if (!landing) { return undefined; }
    const thuds = Array.from({length: posters}, (_, i) => window.setTimeout(drumSound, i * LAND_GAP_MS + LAND_MS * LAND_HIT));
    const done = window.setTimeout(() => setLanding(false), (posters - 1) * LAND_GAP_MS + LAND_MS);
    return () => { [...thuds, done].forEach((timer) => window.clearTimeout(timer)); };
  }, [landing, posters]);

  const step = tearing ? 'tearing' : landing ? 'landing' : undefined;
  return [step, () => setAsked(true)];
}
