import {expect, test} from 'vitest';
import {fullRack, moveToSlot, shuffleRack, syncRack} from './rack';

test('tiles can be put in any order, and the others shuffle along', () => {
  const rack = fullRack(5);
  expect(moveToSlot(rack, 0, 3).slots).toEqual([1, 2, 3, 0, 4]);
  expect(moveToSlot(rack, 4, 1).slots).toEqual([0, 4, 1, 2, 3]);
  expect(moveToSlot(rack, 2, 2).slots).toEqual([0, 1, 2, 3, 4]);
});

test('a tile from the board pushes others into the nearest gap only', () => {
  const rack = syncRack(fullRack(5), [1, 4, null]);
  expect(rack.slots).toEqual([0, null, 2, 3, null]);
  expect(moveToSlot(rack, 1, 3).slots).toEqual([0, null, 2, 1, 3]);
  expect(moveToSlot(rack, 1, 4).slots).toEqual([0, null, 2, 3, 1]);
});

test('tiles sent back go where they were, or to a free slot if that is taken', () => {
  const away = syncRack(fullRack(4), [1, 2]);
  expect(syncRack(away, [null, null]).slots).toEqual([0, 1, 2, 3]);
  const moved = moveToSlot(away, 0, 1);
  expect(moved.slots).toEqual([null, 0, null, 3]);
  expect(syncRack(moved, [null, null]).slots).toEqual([1, 0, 2, 3]);
});

test('shuffling always changes the order, and keeps every tile', () => {
  const rack = syncRack(fullRack(5), [1, 4]);
  for (let k = 0; k < 50; k++) {
    const {slots} = shuffleRack(rack);
    expect(slots.slice(0, 3)).not.toEqual([0, 2, 3]);
    expect([...slots.slice(0, 3)].sort()).toEqual([0, 2, 3]);
    expect(slots.slice(3)).toEqual([null, null]);
  }
});
