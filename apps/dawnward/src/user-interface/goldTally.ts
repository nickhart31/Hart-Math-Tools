import {useEffect, useState} from 'react';
import {reducedMotion} from './motion';
import {coinsSound, purchaseSound} from './sound';

/** How long the purse takes to count to new gold, up or down. The same for any amount: big sums just count faster. */
export const TALLY_MS = 800;

/** The count at t (0 to 1) of a tally from one amount to another. It eases out, slowing as it lands. */
export function tallyAt(from: number, to: number, t: number): number {
  const eased = 1 - (1 - Math.min(Math.max(t, 0), 1)) ** 3;
  return Math.round(from + (to - from) * eased);
}

export interface IGoldTally {
  /** The number the purse shows, which counts to the hero's gold after it changes. */
  shown: number;
  /** How many gains have come in, so the purse can replay its hop for each. */
  gains: number;
}

interface ITally {
  from: number;
  to: number;
  gains: number;
  spends: number;
}

/**
 * Counts the purse to the hero's gold each time it changes, over TALLY_MS whatever the amount:
 * up with the clink of coins dropping into it, down with the ka-ching of a till. When the player
 * asks for less motion the count jumps straight there, but the sounds still play.
 *
 * Use it where it lives across screens, since gold usually comes in as the screen changes:
 * a fight's reward on the way to the reward screen, a skipped card on the way back to the map.
 */
export function useGoldTally(gold: number): IGoldTally {
  const [tally, setTally] = useState<ITally>({from: gold, to: gold, gains: 0, spends: 0});
  const [shown, setShown] = useState(gold);
  if (gold !== tally.to) {
    const gained = gold > tally.to;
    // a change in the middle of a count carries on from where the count had got to
    setTally({from: shown, to: gold, gains: tally.gains + (gained ? 1 : 0), spends: tally.spends + (gained ? 0 : 1)});
    if (reducedMotion()) { setShown(gold); }
  }

  useEffect(() => {
    if (tally.gains) { coinsSound(); }
  }, [tally.gains]);

  useEffect(() => {
    if (tally.spends) { purchaseSound(); }
  }, [tally.spends]);

  useEffect(() => {
    const {from, to} = tally;
    if (from === to || reducedMotion()) { return undefined; }
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = (now - start) / TALLY_MS;
      setShown(tallyAt(from, to, t));
      if (t < 1) { frame = requestAnimationFrame(step); }
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [tally]);

  return {shown, gains: tally.gains};
}
