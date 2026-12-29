import {CSSProperties} from 'react';
import {findBounty} from '../engine/data/Bounties';
import {IRun} from '../engine/run/IRun';
import RunService from '../engine/run/RunService';
import {RefillStep} from './boardRefill';
import BossPortrait from './boss-portrait.component';
import Icon from './icon.component';
import {percentMore} from './difficultyText';
import {GoldAmount} from './purse.component';
import './bounty-board.component.css';
import bountiesSign from './signs/bounties.webp';
import {bountySound} from './sound';

/** The board's title: a wooden BOUNTIES sign hanging on chains from the top of the screen. */
export function BountiesSign() {
  return <h1 className='bounty-board-sign'><img src={bountiesSign} alt='Bounties' draggable={false}/></h1>;
}

/**
 * A quiet line under the posters once a bounty is cleared: word has spread, so foes
 * on the next map fight harder. Shows how much, from the run's difficulty tier.
 */
export function DangerNote({run}: {readonly run: IRun}) {
  if (!RunService.bountiesCleared(run)) { return null; }
  const tier = RunService.difficulty(run);
  return (
    <p className='bounty-board-danger'>
      Word of your deeds has spread. Foes fight harder: {percentMore(tier.health)} health, {percentMore(tier.damage)} damage.
    </p>
  );
}

interface IProps {
  readonly run: IRun;
  readonly onChoose: (bountyId: string) => void;
  /** While the board is being swapped for a new one, in endless mode. */
  readonly refill?: RefillStep;
}

/**
 * The tavern's bounty board, where a run starts and comes back to after each
 * boss: a wanted poster for every bounty, with its boss and payout. Cleared
 * ones stay pinned up, crossed out in red, to show how far the run has come.
 * In endless mode, a cleared board is torn down and a new one pinned up.
 */
export default function BountyBoard({run, onChoose, refill}: IProps) {
  return (
    <ul className={refill ? `bounty-board bounty-board-${refill}` : 'bounty-board'} inert={!!refill}>
      {run.bounties.map((posting, i) => {
        const bounty = findBounty(posting.id);
        if (!bounty) { return null; }
        return (
          // each poster comes down, or goes up, in its turn
          <li key={posting.id} style={{'--order': i} as CSSProperties}>
            {/* eslint-disable-next-line no-restricted-syntax -- one-off: a wanted poster pinned to the board */}
            <button
              className={posting.cleared ? 'bounty-poster bounty-poster-cleared' : 'bounty-poster'}
              disabled={posting.cleared}
              onClick={() => { bountySound(); onChoose(bounty.id); }}
              aria-label={`${posting.cleared ? 'Cleared' : 'Hunt'}: ${bounty.boss.name}, ${posting.gold} gold`}
            >
              <span className='bounty-poster-nail' aria-hidden='true'/>
              <strong className='bounty-poster-wanted'>Wanted</strong>
              <BossPortrait boss={bounty.boss} plain crossed={posting.cleared}/>
              {bounty.boss.hint && <span className='bounty-poster-hint'>{bounty.boss.hint}</span>}
              <span className='bounty-poster-reward'>
                <span>Reward</span>
                <GoldAmount amount={posting.gold}/>
              </span>
              {posting.cleared && (
                <span className='bounty-poster-stamp' aria-hidden='true'>
                  <Icon name='done'/> Collected
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
