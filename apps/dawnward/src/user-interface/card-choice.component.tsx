import {MouseEvent, useRef} from 'react';
import {ICard} from '../engine/battle/ICard';
import CardFace from './card-face.component';
import './card-choice.component.css';
import {cardClass} from './cardLook';
import GameButton from './game-button.component';
import {clickSound, pickSound} from './sound';
import {useModal} from './useModal';

interface IProps {
  readonly cards: readonly ICard[];
  readonly onChoose: (index: number) => void;
  /** Puts the card that offered the pick back in the hand, with its energy unspent. */
  readonly onCancel: () => void;
}

/**
 * Pick one of a few cards in the middle of a fight, such as Bag of Tricks. It's a modal
 * over the battle that waits for the pick. Cancel, Escape or a click away from the cards
 * puts the card back in the hand instead, so the player can look at the board first; it
 * offers the same cards when played again. The cards are the same one-off buttons as a
 * fight's reward cards.
 */
export default function CardChoice({cards, onChoose, onCancel}: IProps) {
  const ref = useRef<HTMLDivElement>(null);
  const cancel = () => { clickSound(); onCancel(); };
  useModal(ref, {onClose: cancel, quiet: true});
  // a click anywhere but a card or the Cancel button is a click away
  const onClickAway = (e: MouseEvent) => {
    if (e.target instanceof Element && !e.target.closest('button')) { cancel(); }
  };
  return (
    // the backdrop's click is a shortcut: Escape and the Cancel button do the same from the keyboard
    <div ref={ref} className='card-choice' role='dialog' aria-modal='true' aria-label='Pick a trick' onClick={onClickAway}>
      <h2 className='card-choice-title'>Pick a trick</h2>
      <p className='card-choice-help'>
        It goes into your hand. Tricks are Ethereal: gone once they leave your hand. Click away to put the bag back.
      </p>
      <div className='card-choice-cards'>
        {cards.map((card, i) => (
          // eslint-disable-next-line no-restricted-syntax -- one-off: a reward card
          <button key={i} className='reward-card' onClick={() => { pickSound(); onChoose(i); }}>
            <div className={cardClass(card)}><CardFace card={card}/></div>
          </button>
        ))}
      </div>
      <GameButton className='card-choice-cancel' onClick={cancel}>Cancel</GameButton>
    </div>
  );
}
