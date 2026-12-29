import {useState} from 'react';
import {DEV_SETTINGS} from './devSettings';
import {defaultStorage} from './saveSlots';

/**
 * What the player has unlocked for good, kept apart from the save slots, so it holds for every
 * slot and every new run. For now that's how many heroes they have hired (see HIRED_HEROES).
 */
const UNLOCKS_KEY = 'rogue-like-deck-builder/unlocks';

interface IUnlocks {
  readonly heroesHired: number;
}

export function readHeroesHired(storage = defaultStorage()): number {
  try {
    const unlocks: unknown = JSON.parse(storage?.getItem(UNLOCKS_KEY) ?? 'null');
    const hired = (unlocks as Partial<IUnlocks> | null)?.heroesHired;
    return typeof hired === 'number' && Number.isInteger(hired) && hired > 0 ? hired : 0;
  } catch {
    return 0;
  }
}

export function writeHeroesHired(heroesHired: number, storage = defaultStorage()): void {
  try {
    storage?.setItem(UNLOCKS_KEY, JSON.stringify({heroesHired} satisfies IUnlocks));
  } catch {
    // the hire still counts until the game is closed
  }
}

/**
 * How many heroes the player has hired, and a way to count one more. The dev settings can stand in
 * for what's saved: then a hire counts until a reload, and what's saved is left alone.
 */
export function useHeroesHired(override = DEV_SETTINGS.heroesHired): [number, () => void] {
  const [hired, setHired] = useState(() => override ?? readHeroesHired());
  const hireOne = () => {
    const next = hired + 1;
    if (override === undefined) { writeHeroesHired(next); }
    setHired(next);
  };
  return [hired, hireOne];
}
