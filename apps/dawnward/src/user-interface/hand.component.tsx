import {useLayoutEffect, useRef} from 'react';
import {IdentifiedCard} from '../engine/battle/ICard';
import CardComponent from './card.component';
import {ICardContext} from './cardLook';
import {CardDragState} from './cardDrag';
import './hand.component.css';
import {cardSpacing} from './handLayout';
import {ICardDragHandlers, NO_DROP_ATTRIBUTE} from './useCardDrag';

interface IProps {
  hand: IdentifiedCard[];
  drag: CardDragState;
  handlersFor: (cardId: number) => ICardDragHandlers;
  isPlayable: (cardId: number) => boolean;
  /** True while the last card played is still resolving: the hand dims and can't be grabbed. */
  resolving?: boolean;
  /** What scaling cards count and the hero's statuses, so cards show their real numbers. */
  context?: ICardContext;
}

const SLIDE_MS = 250;

/**
 * The hand stays centered. When cards come or go, the cards that stay slide
 * from where they were to where they now are (a FLIP animation), and new cards
 * rise in, instead of everything snapping into place.
 */
export default function HandComponent({hand, drag, handlersFor, isPlayable, resolving = false, context}: IProps) {
  const slots = useRef(new Map<number, HTMLElement>());
  const lastLeft = useRef(new Map<number, number>());
  const handKey = hand.map((card) => card.id).join(',');

  useLayoutEffect(() => {
    const previous = lastLeft.current;
    const next = new Map<number, number>();
    slots.current.forEach((element, id) => {
      // offsetLeft is in stage pixels, so the stage's scale doesn't matter here
      const left = element.offsetLeft;
      next.set(id, left);
      if (typeof element.animate !== 'function') { return; }
      const before = previous.get(id);
      if (before === undefined) {
        element.animate(
          [{opacity: 0, transform: 'translateY(60px)'}, {opacity: 1, transform: 'none'}],
          {duration: SLIDE_MS, easing: 'ease-out'},
        );
      } else if (before !== left) {
        element.animate(
          [{transform: `translateX(${before - left}px)`}, {transform: 'none'}],
          {duration: SLIDE_MS, easing: 'ease-out'},
        );
      }
    });
    lastLeft.current = next;
  }, [handKey]);

  const spacing = cardSpacing(hand.length);
  return (
    <div className={resolving ? 'hand-container hand-resolving' : 'hand-container'} {...{[NO_DROP_ATTRIBUTE]: ''}}>
      <div className='hand' style={{gap: spacing}}>
        {hand.map((card) => (
          <span
            key={card.id}
            className='card-container'
            ref={(element) => {
              if (element) { slots.current.set(card.id, element); } else { slots.current.delete(card.id); }
            }}
          >
            <CardComponent
              card={card}
              dragHandlers={handlersFor(card.id)}
              drag={drag && drag.cardId === card.id ? drag : undefined}
              playable={isPlayable(card.id)}
              context={context}
            />
          </span>
        ))}
      </div>
    </div>
  );
}
