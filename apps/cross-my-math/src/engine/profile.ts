/** What the player has earned: XP, the level it adds up to, and the best run on each tier. */
import {IResult, Medal, runMedal, runTotal} from './run';
import {LATER_LEVEL_XP, LEVEL_XP, POINTS_PER_XP, TIERS} from './tuning';

export interface IBest {
  readonly score: number;
  readonly medal: Medal;
}

export interface IProfile {
  /** All the XP ever earned. It never goes down. */
  readonly xp: number;
  /** For each tier, the best score and the best medal, which may be from different runs. */
  readonly best: readonly (IBest | null)[];
}

const MEDALS: readonly Medal[] = ['bronze', 'silver', 'gold'];

export const newProfile = (): IProfile => ({xp: 0, best: TIERS.map(() => null)});

/** The XP needed to get from this level to the next. Levels count from 1. */
export const levelCost = (level: number): number => LEVEL_XP[level - 1] ?? LATER_LEVEL_XP;

/** All the XP it takes to reach a level. */
export function levelStart(level: number): number {
  let xp = 0;
  for (let k = 1; k < level; k++) { xp += levelCost(k); }
  return xp;
}

export function levelAt(xp: number): number {
  let level = 1;
  while (xp >= levelStart(level + 1)) { level++; }
  return level;
}

/** How many tiers are open at a level: one more for each, until there are no more. */
export const openTiers = (level: number): number => Math.min(level, TIERS.length);

/** What a run's cleared boards are worth. */
export const runXp = (tier: number, results: readonly IResult[]): number => (
  Math.round(runTotal(results) / POINTS_PER_XP * TIERS[tier].xpWeight)
);

/** Whether a run that hasn't been cashed in yet beats the tier's best score. A tier's first finished run does. */
export const isNewBest = (profile: IProfile, tier: number, results: readonly IResult[]): boolean => (
  runMedal(results) !== undefined && runTotal(results) > (profile.best[tier]?.score ?? 0)
);

/** Adds an ended run to the profile. Its XP always counts, but only a finished run can be a best. */
export function cashIn(profile: IProfile, tier: number, results: readonly IResult[]): IProfile {
  const xp = profile.xp + runXp(tier, results);
  const medal = runMedal(results);
  if (!medal) { return {...profile, xp}; }
  const before = profile.best[tier];
  const best = {
    score: Math.max(runTotal(results), before?.score ?? 0),
    medal: before && MEDALS.indexOf(before.medal) > MEDALS.indexOf(medal) ? before.medal : medal,
  };
  return {xp, best: profile.best.map((old, k) => (k === tier ? best : old))};
}
