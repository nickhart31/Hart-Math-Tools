import {describe, expect, test} from 'vitest';
import {layoutTable, nearest} from './layout';

describe('layoutTable', () => {
  test.each([
    [320, 556], [390, 796], [768, 1016], [1280, 716], [1440, 896], [2560, 1356], [844, 390], [750, 340], [667, 331],
  ])('fits a %i×%i table with nothing overlapping', (width, height) => {
    const {bar, board, rack, actions, slots, slotSize, cell} = layoutTable(width, height);
    for (const box of [bar, board, rack, actions]) {
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width + 0.01);
      expect(box.y + box.height).toBeLessThanOrEqual(height + 0.01);
    }
    expect(bar.x >= board.x + board.width || bar.y + bar.height <= board.y).toBe(true);
    expect(rack.y).toBeGreaterThanOrEqual(bar.y + bar.height);
    expect(rack.x >= board.x + board.width || rack.y >= board.y + board.height).toBe(true);
    expect(actions.y).toBeGreaterThanOrEqual(rack.y + rack.height);
    expect(slots.every((s) => s.x - slotSize / 2 >= rack.x && s.x + slotSize / 2 <= rack.x + rack.width)).toBe(true);
    expect(cell).toBeGreaterThanOrEqual(36);
  });
});

test('on a phone on its side, the board fills the height', () => {
  for (const [width, height] of [[844, 390], [750, 340], [667, 331], [932, 430]]) {
    expect(layoutTable(width, height).board.height).toBeGreaterThan(height * 0.97);
  }
});

test('nearest finds the closest point within reach', () => {
  const points = [{x: 0, y: 0}, {x: 10, y: 0}];
  expect(nearest(points, {x: 7, y: 0}, 8)).toBe(1);
  expect(nearest(points, {x: 30, y: 0}, 8)).toBeUndefined();
});
