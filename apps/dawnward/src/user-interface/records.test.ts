// @vitest-environment jsdom
import {readEndlessBests, recordEndlessRun} from './records';

beforeEach(() => localStorage.clear());

describe('records', () => {
  it('keeps each hero\'s best endless run, only when it\'s beaten', () => {
    expect(readEndlessBests()).toEqual({});
    recordEndlessRun('fighter', 5);
    recordEndlessRun('rogue', 2);
    recordEndlessRun('fighter', 4);
    expect(readEndlessBests()).toEqual({fighter: 5, rogue: 2});
    recordEndlessRun('fighter', 7);
    expect(readEndlessBests()).toEqual({fighter: 7, rogue: 2});
  });

  it('reads anything broken as no records', () => {
    localStorage.setItem('rogue-like-deck-builder/records', '{oops');
    expect(readEndlessBests()).toEqual({});
    localStorage.setItem('rogue-like-deck-builder/records', '{"endlessBests": {"fighter": "lots", "rogue": 3}}');
    expect(readEndlessBests()).toEqual({rogue: 3});
  });
});
