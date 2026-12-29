import {useContext} from 'react';
import {createPortal} from 'react-dom';
import {IdentifiedCard} from '../engine/battle/ICard';
import CardFace from './card-face.component';
import {cardClass, ICardContext, teamworkReady} from './cardLook';
import './card.component.css';
import {ICardDrag} from './cardDrag';
import {StageScaleContext} from './stageScale';
import {ICardDragHandlers} from './useCardDrag';

interface IProps {
  card: IdentifiedCard;
  dragHandlers: ICardDragHandlers;
  /** Set while this card is being dragged. */
  drag?: ICardDrag;
  /** False when the card costs more energy than is left, or it is not the player's turn. */
  playable?: boolean;
  /** In a fight: what scaling cards count and the hero's statuses, so the card shows its real numbers. */
  context?: ICardContext;
}

export default function CardComponent({card, dragHandlers, drag, playable = true, context}: IProps) {
  const scale = useContext(StageScaleContext);
  const classes = [cardClass(card)];
  if (drag) { classes.push('card-dragging'); }
  if (!playable) { classes.push('card-unplayable'); }
  // a duo's card that Teamwork adds to if it's played now glows
  if (teamworkReady(card, context)) { classes.push('card-teamwork'); }
  return (
    <>
      <div
        className={classes.join(' ')}
        data-card-id={card.id}
        {...dragHandlers}
      >
        <CardFace card={card} context={context}/>
      </div>
      {drag && createPortal(
        <div
          className={drag.targetId !== undefined ? cardClass(card, 'card-ghost', 'on-target') : cardClass(card, 'card-ghost')}
          style={{left: drag.x - drag.offsetX, top: drag.y - drag.offsetY, transform: `scale(${scale})`}}
        >
          <CardFace card={card} context={context}/>
        </div>,
        document.body,
      )}
    </>
  );
}
