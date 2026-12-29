/**
 * Game-styled tooltips. Put data-tip on any element (and data-tip-title for a
 * bold heading); the single TooltipLayer shows it right away on hover, focus,
 * or a long press on touch screens.
 */
export const TIP_ATTRIBUTE = 'data-tip';
export const TIP_TITLE_ATTRIBUTE = 'data-tip-title';
/** Present when the tooltip has the clean badge. */
export const TIP_CLEAN_ATTRIBUTE = 'data-tip-clean';
/** Set to 'side' to put the tooltip beside an element instead of above it. */
export const TIP_PLACE_ATTRIBUTE = 'data-tip-place';
/** A selector for an ancestor the tooltip should sit beside, such as the whole card. */
export const TIP_ANCHOR_ATTRIBUTE = 'data-tip-anchor';

export interface ITipOptions {
  /** 'side': to the right of the anchor, or to the left when there is no room. */
  readonly place?: 'above' | 'side';
  /** A selector for an ancestor to keep clear of, such as '.card'. */
  readonly anchor?: string;
  /** Show the clean badge beside the text. */
  readonly clean?: boolean;
}

/** Spread onto an element to give it a tooltip. */
export function tip(text: string, title?: string, options: ITipOptions = {}): {[attribute: string]: string} {
  const attributes: {[attribute: string]: string} = {[TIP_ATTRIBUTE]: text};
  if (title) { attributes[TIP_TITLE_ATTRIBUTE] = title; }
  if (options.place) { attributes[TIP_PLACE_ATTRIBUTE] = options.place; }
  if (options.anchor) { attributes[TIP_ANCHOR_ATTRIBUTE] = options.anchor; }
  if (options.clean) { attributes[TIP_CLEAN_ATTRIBUTE] = 'true'; }
  return attributes;
}

export interface IRect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export const TIP_GAP = 8;
export const TIP_MARGIN = 6;

/**
 * Where to put a tooltip of the given size: centered above the target, or
 * below it when there is no room above, and kept inside the viewport.
 */
export function placeTip(
  target: IRect, tipWidth: number, tipHeight: number, viewportWidth: number, viewportHeight: number,
): {left: number; top: number; below: boolean} {
  const centered = target.left + target.width / 2 - tipWidth / 2;
  const left = Math.min(Math.max(centered, TIP_MARGIN), Math.max(TIP_MARGIN, viewportWidth - tipWidth - TIP_MARGIN));
  const above = target.top - TIP_GAP - tipHeight;
  if (above >= TIP_MARGIN) {
    return {left, top: above, below: false};
  }
  const below = target.top + target.height + TIP_GAP;
  return {left, top: Math.min(below, Math.max(TIP_MARGIN, viewportHeight - tipHeight - TIP_MARGIN)), below: true};
}

/**
 * Where to put a tooltip beside an anchor (such as a whole card) so it never
 * covers it: to the right, or to the left when the right has no room. It is
 * lined up with the hovered row, and kept inside the viewport.
 */
export function placeTipBeside(
  anchor: IRect, row: IRect, tipWidth: number, tipHeight: number, viewportWidth: number, viewportHeight: number,
): {left: number; top: number; side: 'right' | 'left'} {
  const centered = row.top + row.height / 2 - tipHeight / 2;
  const top = Math.min(Math.max(centered, TIP_MARGIN), Math.max(TIP_MARGIN, viewportHeight - tipHeight - TIP_MARGIN));
  const right = anchor.left + anchor.width + TIP_GAP;
  if (right + tipWidth <= viewportWidth - TIP_MARGIN) {
    return {left: right, top, side: 'right'};
  }
  return {left: Math.max(TIP_MARGIN, anchor.left - TIP_GAP - tipWidth), top, side: 'left'};
}
