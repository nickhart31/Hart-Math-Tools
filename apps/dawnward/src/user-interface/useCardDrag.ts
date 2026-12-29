import React, {useCallback, useEffect, useRef, useState} from 'react';
import {CardDragState, endDrag, isDragPointer, moveDrag, startDrag} from './cardDrag';

/** Characters (and the battlefield) mark themselves as drop targets with this attribute, holding their id. */
export const DROP_TARGET_ATTRIBUTE = 'data-drop-target';
/** Areas where a drop never plays the card, such as the hand. */
export const NO_DROP_ATTRIBUTE = 'data-no-drop';

export type IsValidTarget = (cardId: number, targetId: number) => boolean;

export interface ICardDragHandlers {
  readonly onPointerDown: (e: React.PointerEvent<HTMLElement>) => void;
  readonly onPointerMove: (e: React.PointerEvent<HTMLElement>) => void;
  readonly onPointerUp: (e: React.PointerEvent<HTMLElement>) => void;
  readonly onPointerCancel: (e: React.PointerEvent<HTMLElement>) => void;
  readonly onLostPointerCapture: (e: React.PointerEvent<HTMLElement>) => void;
}

/**
 * Looks through everything under the pointer, top first, for a target this card
 * can be played on. An enemy under the pointer wins over the battlefield behind it.
 */
function findDropTarget(x: number, y: number, cardId: number, isValidTarget: IsValidTarget): number | undefined {
  // elementsFromPoint is missing in some test environments
  const elements = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [];
  for (const element of elements) {
    if (element.hasAttribute(NO_DROP_ATTRIBUTE)) { return undefined; }
    const value = element.getAttribute(DROP_TARGET_ATTRIBUTE);
    if (value === null) { continue; }
    const id = Number(value);
    if (isValidTarget(cardId, id)) { return id; }
  }
  return undefined;
}

/**
 * Drags cards with pointer events, so mouse, touch and pen share one code path.
 * The grabbed card captures its pointer, so moves and the release reach it even
 * when the pointer leaves the card.
 */
export function useCardDrag(
  cardIds: number[],
  isValidTarget: IsValidTarget,
  onDrop: (cardId: number, targetId: number) => void,
  /** False while cards can't be played, such as while the last card is resolving. */
  enabled = true,
) {
  // The ref is the source of truth, updated synchronously: two fingers landing in
  // the same frame must not both start a drag before React re-renders.
  const dragRef = useRef<CardDragState>(undefined);
  const [drag, setDrag] = useState<CardDragState>(undefined);

  const update = useCallback((next: CardDragState) => {
    if (next === dragRef.current) { return; }
    dragRef.current = next;
    setDrag(next);
  }, []);

  // If the dragged card leaves the hand some other way, drop the drag.
  const cardKey = cardIds.join(',');
  useEffect(() => {
    const current = dragRef.current;
    if (current && !cardKey.split(',').includes(String(current.cardId))) {
      update(undefined);
    }
  }, [cardKey, update]);

  const handlersFor = (cardId: number): ICardDragHandlers => ({
    onPointerDown: (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) { return; }
      if (!enabled) { return; }
      const rect = e.currentTarget.getBoundingClientRect();
      const next = startDrag(dragRef.current, {
        cardId,
        offsetX: e.clientX - rect.left,
        offsetY: e.clientY - rect.top,
        pointerId: e.pointerId,
        x: e.clientX,
        y: e.clientY,
      });
      if (next === dragRef.current) { return; }
      e.preventDefault();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      update(next);
    },
    onPointerMove: (e) => {
      if (!isDragPointer(dragRef.current, e.pointerId)) { return; }
      const targetId = findDropTarget(e.clientX, e.clientY, dragRef.current.cardId, isValidTarget);
      update(moveDrag(dragRef.current, e.pointerId, e.clientX, e.clientY, targetId));
    },
    onPointerUp: (e) => {
      const current = dragRef.current;
      if (!isDragPointer(current, e.pointerId)) { return; }
      const targetId = findDropTarget(e.clientX, e.clientY, current.cardId, isValidTarget);
      update(endDrag(current, e.pointerId));
      if (targetId !== undefined) {
        onDrop(current.cardId, targetId);
      }
    },
    onPointerCancel: (e) => update(endDrag(dragRef.current, e.pointerId)),
    onLostPointerCapture: (e) => update(endDrag(dragRef.current, e.pointerId)),
  });

  return {drag, handlersFor};
}
