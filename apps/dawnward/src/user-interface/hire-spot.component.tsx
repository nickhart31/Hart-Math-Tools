import {useEffect, useState} from 'react';
import {IHero} from '../engine/data/Heroes';
import {IRun, RunScreen} from '../engine/run/IRun';
import RunService, {HIRE_PRICE} from '../engine/run/RunService';
import GameButton from './game-button.component';
import HeroCrest from './hero-crest.component';
import {classAccent} from './heroArt';
import {hireLine} from './heroesForHire';
import Icon from './icon.component';
import {GoldAmount} from './purse.component';
import './hire-spot.component.css';
import SpeechBubble from './speech-bubble.component';
import {lineMs} from './speechBubble';

/** How long the hero waits, once the board is up, before saying their piece. */
export const HIRE_LINE_WAIT_MS = 600;

/** What the hero for hire says on arriving at the board, until it has been said. */
function useArrivalLine(line: string | undefined): string | undefined {
  const [said, setSaid] = useState(line);
  useEffect(() => {
    if (!said) { return undefined; }
    const timer = window.setTimeout(() => setSaid(undefined), HIRE_LINE_WAIT_MS + lineMs(said));
    return () => window.clearTimeout(timer);
  }, [said]);
  return said;
}

interface IProps {
  readonly run: IRun;
  /** The next hero the player can hire, or undefined once everyone has been. */
  readonly hero?: IHero;
  readonly onHire: () => void;
}

/**
 * Beside the bounty board, the next hero who could join the player for good: who they are, their fee,
 * and that they only work for a hero who clears every bounty. Each time the player comes back to the
 * board with a bounty cleared, they say what they think of it. Once every bounty is cleared they can be
 * hired, once a run. After that, or when there's no one left, the spot stands empty. A hero not hired
 * by the time the run goes on into endless mode gets tired of waiting and leaves.
 */
export default function HireSpot({run, hero, onHire}: IProps) {
  const cleared = run.bounties.filter((posting) => posting.cleared).length;
  const left = !!hero && !run.hiredHeroId && !!run.endless;
  const open = !!hero && !run.hiredHeroId && !run.endless;
  const line = useArrivalLine(open ? hireLine(hero.id, cleared) : undefined);

  if (!open) {
    return (
      <aside className='hire-spot hire-spot-empty' aria-label='Heroes for hire'>
        <span className='hire-spot-label'>For hire</span>
        <p>{left ? `The ${hero.title} got tired of waiting and moved on.` : 'No one else is looking for work.'}</p>
      </aside>
    );
  }

  const won = run.screen === RunScreen.WON;
  const short = HIRE_PRICE - run.gold;
  return (
    <aside className='hire-spot' style={classAccent(hero.id)} aria-label='Hero for hire'>
      <span className='hire-spot-label'>For hire</span>
      <p className='hire-spot-line' role='status'>
        {line && <SpeechBubble text={line} wait={HIRE_LINE_WAIT_MS}/>}
      </p>
      <HeroCrest heroId={hero.id}/>
      <span className='class-tag'>{hero.title}</span>
      <p className='hire-spot-about'>{hero.description}</p>
      <p className='hire-spot-terms'>
        {won ? 'Ready to join you for good.' : 'Works only for a hero who clears every bounty.'}
      </p>
      <span className='hire-spot-fee'>
        <span>Fee</span>
        <GoldAmount amount={HIRE_PRICE}/>
      </span>
      {won && (
        <>
          <GameButton
            variant='primary'
            className='hire-spot-button'
            disabled={!RunService.canHire(run)}
            // the purse's ka-ching is the sound of hiring
            onClick={onHire}
          >
            <Icon name='add'/> Hire
          </GameButton>
          {short > 0 && <p className='hire-spot-short'>You need {short} more gold.</p>}
        </>
      )}
    </aside>
  );
}
