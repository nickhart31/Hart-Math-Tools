import {IRun} from '../engine/run/IRun';
import RunService from '../engine/run/RunService';

/** A difficulty multiplier as the extra it adds: 1.4 reads +40%. */
export const percentMore = (multiplier: number) => `+${Math.round((multiplier - 1) * 100)}%`;

/** The battle's difficulty tooltip: how much tougher a run's foes are, and why. */
export function difficultyHelp(run: IRun): string {
  const cleared = RunService.bountiesCleared(run);
  const tier = RunService.difficulty(run);
  const bounties = cleared === 1 ? '1 bounty' : `${cleared} bounties`;
  const climb = run.endless
    ? ' In the endless hunt it climbs with every bounty, with no cap.'
    : ' It climbs with every bounty you clear.';
  return `Word of your deeds has spread. You've cleared ${bounties}, so foes have ${percentMore(tier.health)} health`
    + ` and deal ${percentMore(tier.damage)} damage.${climb}`;
}
