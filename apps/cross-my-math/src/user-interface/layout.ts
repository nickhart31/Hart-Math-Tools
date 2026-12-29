import {Mod} from '../engine/equation';

/**
 * Where everything on the table goes, for a table of a given size. Tiles are moved by these numbers,
 * so a tile slides between the rack and the board whatever sent it there.
 */
export interface IPoint {
  readonly x: number;
  readonly y: number;
}

export interface IBox extends IPoint {
  readonly width: number;
  readonly height: number;
}

export interface ILayout {
  /** A phone on its side: the board on the left, and everything else on the right. */
  readonly sideways: boolean;
  /** Where the title, clock and round buttons go. */
  readonly bar: IBox;
  /** The side of one square. */
  readonly cell: number;
  readonly board: IBox;
  /** The width of the frame around the squares, where the line studs sit. */
  readonly frame: number;
  readonly rack: IBox;
  /** The middle of each rack slot. */
  readonly slots: readonly IPoint[];
  readonly slotSize: number;
  readonly actions: IBox;
}

const SQUARES = 7;
const FRAME = 0.6;
/** Thinner on a phone on its side, where height is precious. */
const FRAME_SIDEWAYS = 0.48;
const EDGE = 4;
/** The height of the bar with the clock. */
const BAR = 56;
const MARGIN = 8;
const GAP = 12;
/** Room for the buttons: one row, or two where they don't fit side by side. */
const ACTIONS = 58;
const ACTIONS_WRAPPED = 108;
const ACTIONS_WIDTH = 350;
const MAX_CELL = 96;
const SLOTS = 8;

/** A tile's side, as a share of its square. */
export const TILE = 0.88;

export function layoutTable(width: number, height: number): ILayout {
  // a phone on its side: too short to stack
  return height < 500 && width > height * 1.3 ? sideBySide(width, height) : stacked(width, height);
}

/** The bar, the board, the rack and the buttons, from top to bottom. */
function stacked(width: number, height: number): ILayout {
  const actionsHeight = width < ACTIONS_WIDTH ? ACTIONS_WRAPPED : ACTIONS;
  const squares = SQUARES + 2 * FRAME;
  const room = height - BAR;
  const cell = Math.max(24, Math.min(
    MAX_CELL,
    (width - 2 * MARGIN) / squares,
    (room - actionsHeight - 2 * GAP - MARGIN) / (squares + 1.3),
  ));
  const side = cell * squares;
  const slotSize = Math.min(cell, (width - 2 * MARGIN) / (SLOTS + 0.5));
  const rackWidth = slotSize * (SLOTS + 0.5);
  const rackHeight = slotSize * 1.3;
  const top = BAR + Math.max(0, (room - side - rackHeight - actionsHeight - 2 * GAP) / 2);
  const rack = {x: (width - rackWidth) / 2, y: top + side + GAP, width: rackWidth, height: rackHeight};
  return {
    cell, rack, slotSize, sideways: false,
    frame: cell * FRAME,
    bar: {x: 0, y: 0, width, height: BAR},
    board: {x: (width - side) / 2, y: top, width: side, height: side},
    slots: rackSlots(rack, slotSize, SLOTS),
    actions: {x: 0, y: rack.y + rackHeight + GAP, width, height: actionsHeight},
  };
}

/** The board gets the whole height, and everything else goes in a column to its right. */
function sideBySide(width: number, height: number): ILayout {
  const squares = SQUARES + 2 * FRAME_SIDEWAYS;
  const cell = Math.max(24, Math.min((height - 2 * EDGE) / squares, (width * 0.58) / squares));
  const side = cell * squares;
  const x = MARGIN + side + GAP;
  const column = width - x - MARGIN;
  const actionsHeight = column < ACTIONS_WIDTH ? ACTIONS_WRAPPED : ACTIONS;
  const perRow = SLOTS / 2;
  const slotSize = Math.min(cell * 1.2, column / (perRow + 0.5), (height - BAR - actionsHeight - GAP - EDGE) / 2.3);
  const rackWidth = slotSize * (perRow + 0.5);
  const rackHeight = slotSize * 2.3;
  const rack = {
    x: x + (column - rackWidth) / 2,
    y: BAR + (height - BAR - rackHeight - GAP - actionsHeight) / 2,
    width: rackWidth, height: rackHeight,
  };
  return {
    cell, rack, slotSize, sideways: true,
    frame: cell * FRAME_SIDEWAYS,
    bar: {x, y: 0, width: column, height: BAR},
    board: {x: MARGIN, y: (height - side) / 2, width: side, height: side},
    slots: rackSlots(rack, slotSize, perRow),
    actions: {x, y: rack.y + rackHeight + GAP, width: column, height: actionsHeight},
  };
}

const rackSlots = (rack: IBox, slotSize: number, perRow: number): IPoint[] => Array.from({length: SLOTS}, (_, k) => ({
  x: rack.x + slotSize * (0.75 + (k % perRow)),
  y: rack.y + slotSize * (0.62 + Math.floor(k / perRow)),
}));

/** The middle of a square, by its row and column on the 7×7 board. */
export function squareCentre({board, frame, cell}: ILayout, row: number, column: number): IPoint {
  return {x: board.x + frame + (column + 0.5) * cell, y: board.y + frame + (row + 0.5) * cell};
}

/**
 * Where a tile sits in a blank, in squares from the middle, and its size. Beside a power or under a
 * root it is smaller and moved over, leaving room for the ² or the √.
 */
export function tileSpot(mod: Mod): {readonly dx: number; readonly dy: number; readonly scale: number} {
  if (mod === 'root') { return {dx: 0.1, dy: 0.08, scale: 0.77}; }
  return mod ? {dx: -0.1, dy: 0.08, scale: 0.77} : {dx: 0, dy: 0, scale: 1};
}

/** The nearest of these points, if it's within reach. Generous, so a drop needn't be exact. */
export function nearest(points: readonly IPoint[], at: IPoint, reach: number): number | undefined {
  let best: number | undefined;
  let bestDistance = reach;
  points.forEach((point, index) => {
    const distance = Math.hypot(point.x - at.x, point.y - at.y);
    if (distance < bestDistance) {
      best = index;
      bestDistance = distance;
    }
  });
  return best;
}

export const inside = (box: IBox, at: IPoint): boolean => (
  at.x >= box.x && at.x <= box.x + box.width && at.y >= box.y && at.y <= box.y + box.height
);
