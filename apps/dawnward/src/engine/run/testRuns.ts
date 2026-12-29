import {BOUNTIES, BOUNTY_PAYOUTS} from '../data/Bounties';
import {HEROES, IHero} from '../data/Heroes';
import {IRun} from './IRun';
import RunService from './RunService';

/**
 * For tests: the run with these bounties on its board, in this order, paying the payouts in order.
 * Left out, the first bounties of the pool.
 */
export function onBoard(run: IRun, ids: readonly string[] = BOUNTIES.slice(0, BOUNTY_PAYOUTS.length).map((b) => b.id)): IRun {
  return {...run, bounties: ids.map((id, i) => ({cleared: false, gold: BOUNTY_PAYOUTS[i], id}))};
}

/** For tests: a new run on a board with just this bounty, which it has taken: at the start of its map. */
export function huntingBounty(seed: number, bountyId: string, hero: IHero = HEROES[0]): IRun {
  return RunService.chooseBounty(onBoard(RunService.create(seed, hero), [bountyId]), bountyId);
}

/** For tests: a new run whose board starts with the pool's first bounty, which it has taken: at the start of its map. */
export function huntingRun(seed: number, hero: IHero = HEROES[0], name?: string): IRun {
  return RunService.chooseBounty(onBoard(RunService.create(seed, hero, name)), BOUNTIES[0].id);
}
