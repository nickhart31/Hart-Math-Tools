import {manaDelay} from './manaStagger';

describe('manaDelay', () => {
  it('refills left to right', () => {
    expect([0, 1, 2].map((i) => manaDelay(i, 0, 3, 1))).toEqual([0, 1, 2]);
    expect([0, 1, 2].map((i) => manaDelay(i, 1, 3, 1))).toEqual([0, 0, 1]);
  });

  it('drains the rightmost full pill first', () => {
    expect([0, 1, 2].map((i) => manaDelay(i, 3, 1, 1))).toEqual([0, 1, 0]);
    expect([0, 1, 2].map((i) => manaDelay(i, 3, 0, 1))).toEqual([2, 1, 0]);
  });

  it('leaves pills that do not change alone', () => {
    expect([0, 1, 2].map((i) => manaDelay(i, 2, 2, 1))).toEqual([0, 0, 0]);
  });
});
