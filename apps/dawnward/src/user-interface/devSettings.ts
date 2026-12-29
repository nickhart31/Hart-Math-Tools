import {IRun, RunScreen} from '../engine/run/IRun';
import {MAX_GOLD} from '../engine/run/RunService';

/**
 * Shortcuts to states that take a lot of play to reach, and developer tools, for trying the game out with `npm start`.
 * Each is read from a VITE_DEV_* variable, set in a `.env.development.local` file (see README.md).
 * A production build never reads them.
 */
export interface IDevSettings {
  /** How many heroes count as hired, in place of what this browser has saved. Hiring more lasts until a reload. */
  readonly heroesHired?: number;
  /** Gold a new run starts with, up to what the purse holds. */
  readonly startGold?: number;
  /** How many of the board's bounties a new run starts with cleared, in order. All of them starts it with every bounty cleared. */
  readonly startBountiesCleared?: number;
  /** Shows the battle's time travel panel, for rewinding and replaying a fight. Players never see it. */
  readonly timeTravel?: boolean;
}

type Env = Readonly<Record<string, unknown>>;

/** A whole number 0 or more, or undefined when the variable is unset or isn't one. */
function count(env: Env, name: string): number | undefined {
  const value = env[name];
  if (typeof value !== 'string' || !/^\d+$/.test(value.trim())) { return undefined; }
  return Number(value);
}

/** True when the variable is `true`, otherwise undefined. */
function flag(env: Env, name: string): true | undefined {
  const value = env[name];
  return typeof value === 'string' && value.trim() === 'true' ? true : undefined;
}

export function readDevSettings(env: Env): IDevSettings {
  return {
    heroesHired: count(env, 'VITE_DEV_HEROES_HIRED'),
    startBountiesCleared: count(env, 'VITE_DEV_START_BOUNTIES_CLEARED'),
    startGold: count(env, 'VITE_DEV_START_GOLD'),
    timeTravel: flag(env, 'VITE_DEV_TIME_TRAVEL'),
  };
}

/** This session's settings: only while running from Vite's dev server. */
export const DEV_SETTINGS: IDevSettings = import.meta.env.DEV ? readDevSettings(import.meta.env) : {};

/** A new run as the dev settings start it: with their gold, and their bounties cleared. */
export function devStart(run: IRun, settings: IDevSettings = DEV_SETTINGS): IRun {
  const cleared = settings.startBountiesCleared ?? 0;
  const bounties = run.bounties.map((posting, i) => ({...posting, cleared: i < cleared}));
  return {
    ...run,
    bounties,
    gold: Math.min(MAX_GOLD, settings.startGold ?? run.gold),
    screen: bounties.every((posting) => posting.cleared) ? RunScreen.WON : run.screen,
  };
}
