import {useEffect, useRef, useState} from 'react';
import {ICard} from '../engine/battle/ICard';
import {IBounty} from '../engine/data/Bounties';
import {MAX_DECK_SIZE, RARE_SKIP_GOLD} from '../engine/run/RunService';
import BossPortrait from './boss-portrait.component';
import './bounty-payout.component.css';
import CardFace from './card-face.component';
import {cardClass} from './cardLook';
import GameButton from './game-button.component';
import {BOUNTY_ART} from './goldArt';
import Icon from './icon.component';
import {reducedMotion} from './motion';
import {GoldAmount} from './purse.component';
import {clickSound, crossOutSound, pickSound} from './sound';
import {useModal} from './useModal';

/** When each stroke of the red X starts to be drawn, matching bounty-payout.component.css. */
const STROKES_START_MS = [200, 600];
/** How long the boss stays on show, crossed out, before the payout opens. */
export const CROSS_OUT_MS = 1600;

interface IProps {
  readonly bounty: IBounty;
  /** The boss's arena, behind his portrait. */
  readonly background?: string;
  readonly gold: number;
  readonly cards: readonly ICard[];
  /** The deck is full, so a card can only be taken after removing one. */
  readonly deckFull: boolean;
  /** Cards that can still be removed for free. */
  readonly removalsLeft: number;
  /** Takes a card, or none, and goes back to the board. */
  readonly onCollect: (card?: ICard) => void;
  /** Opens the deck to pick a card to remove. */
  readonly onRemoveCards: () => void;
}

/**
 * The payout: a dialog over the boss's crossed-out portrait with the bounty's
 * gold and a choice of rare cards. Picking one, or passing for a little more
 * gold, collects the bounty. Before that, a few cards can be removed for free.
 * The game opens it on its own, so its first button takes focus without the ring.
 */
function Payout({bounty, gold, cards, deckFull, removalsLeft, onCollect, onRemoveCards}: Omit<IProps, 'background'>) {
  const ref = useRef<HTMLDivElement>(null);
  useModal(ref, {quiet: true});
  return (
    <div ref={ref} className='bounty-payout' role='dialog' aria-modal='true' aria-labelledby='bounty-payout-title'>
      <div className='bounty-payout-panel'>
        <div className='bounty-payout-header'>
          <img className='bounty-payout-art' src={BOUNTY_ART} alt='' draggable={false}/>
          <div>
            <h2 id='bounty-payout-title'>Bounty collected</h2>
            <p className='bounty-payout-gold'>
              The bounty on {bounty.boss.name} pays <GoldAmount amount={gold}/> gold
            </p>
          </div>
        </div>
        {deckFull
          ? (
            <p className='bounty-payout-note'>
              Your deck is full. It can hold at most {MAX_DECK_SIZE} cards. Remove a card to make room, or pass on the card.
            </p>
          )
          : <p className='bounty-payout-note'>Choose a rare card to add to your deck</p>}
        <div className={deckFull ? 'reward-choices bounty-payout-cards reward-choices-full' : 'reward-choices bounty-payout-cards'}>
          {cards.map((card) => (
            // eslint-disable-next-line no-restricted-syntax -- one-off: a reward card
            <button
              key={card.name}
              className='reward-card'
              disabled={deckFull}
              onClick={() => { pickSound(); onCollect(card); }}
            >
              <div className={cardClass(card)}><CardFace card={card}/></div>
            </button>
          ))}
        </div>
        <div className='bounty-payout-buttons'>
          <GameButton disabled={removalsLeft === 0} onClick={() => { clickSound(); onRemoveCards(); }}>
            <Icon name='remove'/> Remove a card ({removalsLeft} free left)
          </GameButton>
          <GameButton onClick={() => { clickSound(); onCollect(); }}>
            Pass on the card <GoldAmount amount={RARE_SKIP_GOLD} sign/>
          </GameButton>
        </div>
      </div>
    </div>
  );
}

/**
 * A bounty's boss has fallen: his portrait, in his arena, is crossed out in red,
 * then the payout opens over it.
 */
export default function BountyCleared(props: IProps) {
  const {bounty, background} = props;
  const [paying, setPaying] = useState(false);
  useEffect(() => {
    const still = reducedMotion();
    // the marker scratching out each stroke as it is drawn
    const strokes = still ? [] : STROKES_START_MS.map((ms) => window.setTimeout(crossOutSound, ms));
    const open = window.setTimeout(() => setPaying(true), still ? CROSS_OUT_MS / 3 : CROSS_OUT_MS);
    return () => { [...strokes, open].forEach((timer) => window.clearTimeout(timer)); };
  }, []);
  return (
    <>
      <h1 className='bounty-cleared-title'>{bounty.boss.name} is defeated!</h1>
      <div className='bounty-cleared-portrait'>
        <BossPortrait boss={bounty.boss} background={background} plain crossed/>
      </div>
      {paying && <Payout {...props}/>}
    </>
  );
}
