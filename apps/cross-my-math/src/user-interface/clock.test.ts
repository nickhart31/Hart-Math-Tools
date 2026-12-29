import {expect, test} from 'vitest';
import {clockDigits, clockText} from './clock';

test('the clock face always has four digits', () => {
  expect(clockDigits(0)).toEqual([0, 0, 0, 0]);
  expect(clockDigits(83.9)).toEqual([0, 1, 2, 3]);
  expect(clockDigits(99 * 60 + 59)).toEqual([9, 9, 5, 9]);
});

test('past 99:59 the face starts over, but the real time is kept', () => {
  expect(clockDigits(100 * 60 + 1)).toEqual([0, 0, 0, 1]);
  expect(clockDigits(101 * 60)).toEqual([0, 1, 0, 0]);
  expect(clockText(101 * 60)).toBe('101:00');
});
