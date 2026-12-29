import {expect, test} from 'vitest';
import {cashIn, IProfile, isNewBest, levelAt, levelCost, levelStart, newProfile, openTiers, runXp} from './profile';
import {IResult} from './run';
import {LATER_LEVEL_XP, LEVEL_XP, RUN_BOARDS, TIERS} from './tuning';

/** A run of this many boards, each with the same points and clean equations. */
const results = (points: number, cleanCount = 8, boards = RUN_BOARDS.length): IResult[] => (
  Array.from({length: boards}, (_, board) => ({board, points, cleanCount}))
);

test('each level opens one more tier, until all are open', () => {
  expect(LEVEL_XP).toHaveLength(TIERS.length - 1);
  expect(levelAt(0)).toBe(1);
  LEVEL_XP.forEach((_, k) => {
    const level = k + 2;
    expect(levelAt(levelStart(level) - 1)).toBe(level - 1);
    expect(levelAt(levelStart(level))).toBe(level);
    expect(openTiers(level)).toBe(level);
  });
  expect(levelCost(20)).toBe(LATER_LEVEL_XP);
  expect(openTiers(20)).toBe(TIERS.length);
});

test('a messy run on the last tier beats a perfect one on the first', () => {
  expect(runXp(7, results(900, 2))).toBeGreaterThan(runXp(0, results(2000)));
});

test('a run stopped early still gives its XP, but is never a best', () => {
  const profile = cashIn(newProfile(), 0, results(1000, 8, 2));
  expect(profile.xp).toBe(14);
  expect(profile.best[0]).toBeNull();
  expect(cashIn(profile, 0, [])).toEqual(profile);
});

test('a tier keeps its best score and its best medal, even from different runs', () => {
  const play = (profile: IProfile, points: number, clean: number) => cashIn(profile, 2, results(points, clean));
  const profile = play(play(newProfile(), 1000, 8), 1500, 4);
  expect(profile.best[2]).toEqual({score: 7500, medal: 'gold'});
  expect(play(play(newProfile(), 1500, 4), 1000, 8)).toEqual(profile);
  expect(profile.best.filter(Boolean)).toHaveLength(1);
});

test('only a finished run that beats the tier\'s best score is a new best', () => {
  expect(isNewBest(newProfile(), 2, results(1000))).toBe(true);
  expect(isNewBest(newProfile(), 2, results(1000, 8, 4))).toBe(false);
  const profile = cashIn(newProfile(), 2, results(1000));
  expect(isNewBest(profile, 2, results(1000))).toBe(false); // the same again
  expect(isNewBest(profile, 2, results(1001, 0))).toBe(true); // whatever its medal
  expect(isNewBest(profile, 3, results(500))).toBe(true); // another tier
});
