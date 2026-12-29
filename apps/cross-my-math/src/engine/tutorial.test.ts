import {expect, test} from 'vitest';
import {emptyPlacement, isSolved, lineStates} from './board';
import {gameReducer, liveFruits, newGame} from './game';
import {findSolutions} from './hint';
import {TUTORIAL_FRUITS, TUTORIAL_PUZZLE, tutorialLesson} from './tutorial';

test('the tutorial board can be solved in one way only', () => {
  expect(findSolutions(TUTORIAL_PUZZLE, emptyPlacement(TUTORIAL_PUZZLE))).toEqual([[3, 4, 0, 2, 1]]);
});

test('the guided moves do what their notes say, and leave two tiles to place', () => {
  let game = newGame(TUTORIAL_PUZZLE, 0, TUTORIAL_FRUITS);
  const follow = () => {
    game = gameReducer(game, {type: 'place', ...tutorialLesson(game).move!});
    return lineStates(TUTORIAL_PUZZLE, game.placement);
  };
  expect(follow()[0]).toBe('ok');
  expect(follow()[1]).toBe('ok');
  expect(liveFruits(game)).toEqual(TUTORIAL_FRUITS);
  const wrong = follow();
  expect([wrong[2], wrong[5]]).toEqual(['bad', 'bad']);
  const mended = follow();
  expect([mended[2], mended[5]]).toEqual(['ok', 'ok']);
  expect(mended).not.toContain('bad');
  expect(tutorialLesson(game).move).toBeUndefined();
  expect(liveFruits(game)).toEqual([null, null, null, null, 'orange']); // the wrong guess squashed the cherries
  // on their own: the wrong tile first, then both right
  game = gameReducer(game, {type: 'place', tile: 1, blank: 3});
  expect(tutorialLesson(game).note).toContain('Not quite');
  game = gameReducer(game, {type: 'place', tile: 2, blank: 3});
  expect(tutorialLesson(game).note).toContain('orange');
  game = gameReducer(game, {type: 'place', tile: 1, blank: 4});
  expect(isSolved(TUTORIAL_PUZZLE, game.placement)).toBe(true);
});
