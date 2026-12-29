/**
 * The state of the one card being dragged, if any.
 *
 * Only one card may be dragged at a time: while a drag is active, every other
 * pointer (a second finger, another card) is ignored. Every function here is
 * pure so the rules can be tested without a browser.
 */
export interface ICardDrag {
  readonly cardId: number;
  readonly pointerId: number;
  /** Where the pointer is now, in viewport coordinates. */
  readonly x: number;
  readonly y: number;
  /** Where inside the card the pointer grabbed it, so the card does not jump. */
  readonly offsetX: number;
  readonly offsetY: number;
  /** The valid drop target under the pointer, if any. */
  readonly targetId?: number;
}

export type CardDragState = ICardDrag | undefined;

export interface IDragStart {
  readonly cardId: number;
  readonly pointerId: number;
  readonly x: number;
  readonly y: number;
  readonly offsetX: number;
  readonly offsetY: number;
}

export function startDrag(state: CardDragState, start: IDragStart): CardDragState {
  if (state) { return state; }
  return {...start};
}

export function isDragPointer(state: CardDragState, pointerId: number): state is ICardDrag {
  return !!state && state.pointerId === pointerId;
}

export function moveDrag(
  state: CardDragState,
  pointerId: number,
  x: number,
  y: number,
  targetId?: number,
): CardDragState {
  if (!isDragPointer(state, pointerId)) { return state; }
  return {...state, x, y, targetId};
}

/** Ends the drag held by this pointer. Pointers that are not dragging change nothing. */
export function endDrag(state: CardDragState, pointerId: number): CardDragState {
  return isDragPointer(state, pointerId) ? undefined : state;
}
