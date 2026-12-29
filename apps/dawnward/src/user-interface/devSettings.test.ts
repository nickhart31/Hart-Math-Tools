import {RunScreen} from '../engine/run/IRun';
import RunService, {MAX_GOLD} from '../engine/run/RunService';
import {devStart, readDevSettings} from './devSettings';

describe('dev settings', () => {
  it('reads whole numbers and true flags from the VITE_DEV_* variables, and leaves out anything else', () => {
    expect(readDevSettings({})).toEqual({});
    expect(readDevSettings({
      VITE_DEV_HEROES_HIRED: '2', VITE_DEV_START_BOUNTIES_CLEARED: ' 3 ', VITE_DEV_START_GOLD: '500',
      VITE_DEV_TIME_TRAVEL: 'true',
    })).toEqual({heroesHired: 2, startBountiesCleared: 3, startGold: 500, timeTravel: true});
    expect(readDevSettings({
      VITE_DEV_HEROES_HIRED: 'all', VITE_DEV_START_GOLD: '-5', VITE_DEV_TIME_TRAVEL: 'false',
    })).toEqual({});
  });

  it('starts a new run as they say: with their gold and bounties cleared, finished when all of them are', () => {
    const run = RunService.create(1);
    expect(devStart(run, {})).toEqual(run);
    const two = devStart(run, {startBountiesCleared: 2, startGold: 300});
    expect(two.gold).toBe(300);
    expect(two.bounties.map((posting) => posting.cleared)).toEqual([true, true, false]);
    expect(two.screen).toBe(RunScreen.BOARD);
    expect(devStart(run, {startBountiesCleared: 3}).screen).toBe(RunScreen.WON);
    expect(devStart(run, {startGold: 5000}).gold).toBe(MAX_GOLD);
  });
});
