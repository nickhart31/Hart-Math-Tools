/** The rack: 8 slots the player can arrange freely. Which tiles are on it follows from the board. */
import {Placement} from '../engine/board';
import {Random, shuffle} from '../engine/random';

export interface IRack {
  /** The tile in each slot, or null. */
  readonly slots: readonly (number | null)[];
  /** The slot each tile was last in, so a tile that comes back by itself goes there if it can. */
  readonly last: readonly number[];
}

export const fullRack = (count: number): IRack => {
  const slots = Array.from({length: count}, (_, k) => k);
  return {slots, last: slots};
};

const remember = (slots: IRack['slots'], last: readonly number[]): IRack => (
  {slots, last: last.map((slot, tile) => (slots.includes(tile) ? slots.indexOf(tile) : slot))}
);

/** Puts a tile in a slot. If one is there, the tiles from there to the nearest gap shuffle along by one. */
export function moveToSlot(rack: IRack, tile: number, slot: number): IRack {
  const slots = rack.slots.map((t) => (t === tile ? null : t));
  if (slots[slot] !== null) {
    const gaps = slots.flatMap((t, k) => (t === null ? [k] : []));
    if (!gaps.length) { return rack; }
    const gap = gaps.reduce((a, b) => (Math.abs(b - slot) < Math.abs(a - slot) ? b : a));
    const step = gap < slot ? 1 : -1;
    for (let k = gap; k !== slot; k += step) { slots[k] = slots[k + step]; }
  }
  slots[slot] = tile;
  return remember(slots, rack.last);
}

/** Puts the tiles on the rack in a new random order, closing up any gaps. */
export function shuffleRack(rack: IRack, random: Random = Math.random): IRack {
  const tiles = rack.slots.filter((tile) => tile !== null);
  let mixed = shuffle(tiles, random);
  // a shuffle that changes nothing looks like a broken button
  while (tiles.length > 1 && mixed.every((tile, k) => tile === tiles[k])) { mixed = shuffle(tiles, random); }
  return remember(rack.slots.map((_, k) => mixed[k] ?? null), rack.last);
}

/** Matches the rack to the board: placed tiles leave their slots, and tiles sent back find one. */
export function syncRack(rack: IRack, placement: Placement): IRack {
  const slots = rack.slots.map((tile) => (tile !== null && placement.includes(tile) ? null : tile));
  const homeless = rack.last.flatMap((_, tile) => (placement.includes(tile) || slots.includes(tile) ? [] : [tile]));
  const waiting = homeless.filter((tile) => {
    if (slots[rack.last[tile]] !== null) { return true; }
    slots[rack.last[tile]] = tile;
    return false;
  });
  waiting.forEach((tile) => { slots[slots.indexOf(null)] = tile; });
  return remember(slots, rack.last);
}
