import {defaultStorage} from './saveSlots';

/**
 * The player's best endless runs: the most bounties each hero has cleared in a run that went on
 * into endless mode. Kept apart from the save slots, so a record holds after its slot is reused.
 */
const RECORDS_KEY = 'rogue-like-deck-builder/records';

/** Most bounties cleared, by hero id. */
export type EndlessBests = {readonly [heroId: string]: number};

export function readEndlessBests(storage = defaultStorage()): EndlessBests {
  try {
    const records: unknown = JSON.parse(storage?.getItem(RECORDS_KEY) ?? 'null');
    const bests: unknown = (records as {endlessBests?: unknown} | null)?.endlessBests;
    if (typeof bests !== 'object' || bests === null) { return {}; }
    return Object.fromEntries(Object.entries(bests)
      .filter((entry): entry is [string, number] => Number.isInteger(entry[1]) && entry[1] > 0));
  } catch {
    return {};
  }
}

/** Keeps a run's count as the hero's best, if it beats the one kept. */
export function recordEndlessRun(heroId: string, cleared: number, storage = defaultStorage()): void {
  const bests = readEndlessBests(storage);
  if (cleared <= (bests[heroId] ?? 0)) { return; }
  try {
    storage?.setItem(RECORDS_KEY, JSON.stringify({endlessBests: {...bests, [heroId]: cleared}}));
  } catch {
    // the record is lost, but the run itself is saved
  }
}
