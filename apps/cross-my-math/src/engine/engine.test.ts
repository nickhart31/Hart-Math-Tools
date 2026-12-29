import {describe, expect, test} from 'vitest';
import {emptyPlacement, isSolved, judgeBoard, linesOf, lineStates, Placement} from './board';
import {pickFruits} from './fruit';
import {applyMod, checkLine, Op} from './equation';
import {gameReducer, IGame, newGame, scoreGame} from './game';
import {BLANK_COUNT, IPuzzle, makePuzzle} from './generator';
import {findHint, findSolutions} from './hint';
import {MYSTERY} from './mystery';
import {seededRandom, shuffle} from './random';
import {clearBoard, IRun, makeRunBoard, nextBoard, runMedal, runTotal, startRun} from './run';
import {RUN_BOARDS, TIERS} from './tuning';

/** A usual pair. */
const PAIR = ['orange', 'grapes'] as const;

/** Two blanks in row 1 and two in row 2 that can trade tiles: 2 + 3 = 1 + 4 every way round. */
const twoWays: IPuzzle = (() => {
  const ops: Op[] = ['+', '=', '+'];
  const all = [ops, ops, ops, ops];
  return {
    tier: 0, seed: 0,
    givens: [[null, null, 1, 4], [null, null, 4, 1], [1, 4, 2, 3], [4, 1, 3, 2]],
    mods: [0, 1, 2, 3].map(() => [null, null, null, null]),
    rowOps: all, colOps: all,
    blanks: [[0, 0], [0, 1], [1, 0], [1, 1]],
    tiles: [2, 2, 3, 3],
  };
})();
const values = (puzzle: IPuzzle, placement: Placement) => placement.map((tile) => (tile === null ? null : puzzle.tiles[tile]));

describe('equations', () => {
  test('are judged as plain math, once full', () => {
    expect(checkLine([8, 9, 4, 5], ['=', '+', '-'])).toBe('ok');
    expect(checkLine([5, 3, 8, 4], ['-', '=', '/'])).toBe('ok');
    expect(checkLine([5, 3, 8, 2], ['-', '=', '/'])).toBe('bad');
    expect(checkLine([2, 7, 9, 4], ['-', '+', '='])).toBe('ok'); // goes below 0 on the way
    expect(checkLine([3, 2, 6, 4], ['/', '=', '/'])).toBe('ok'); // fractions on both sides
    expect(checkLine([3, 2, 6, 1], ['/', '=', '/'])).toBe('bad');
    expect(checkLine([3, null, 6, 1], ['/', '=', '/'])).toBe('open');
  });

  test('powers and roots', () => {
    expect([applyMod('sq', 7), applyMod('cube', 2), applyMod('root', 49), applyMod(null, 5)]).toEqual([49, 8, 7, 5]);
    expect(checkLine([Math.sqrt(8), 1, 2, 1], ['=', '+', '-'])).toBe('bad');
  });
});

describe('boards', () => {
  test.each(TIERS.map((tier, index) => ({...tier, index})))('$name: good boards, all solvable', ({index, max, big, powers}) => {
    for (let seed = 0; seed < 60; seed++) {
      const puzzle = makePuzzle(index, seed);
      expect(puzzle.tiles).toHaveLength(BLANK_COUNT);
      expect(new Set(puzzle.tiles).size).toBe(BLANK_COUNT);
      expect(puzzle.tiles.every((v) => Number.isInteger(v) && v >= 1 && v <= max)).toBe(true);
      expect(puzzle.tiles.filter((v) => v > big).length).toBeGreaterThanOrEqual(2);
      expect(lineStates(puzzle, emptyPlacement(puzzle))).toEqual(Array(8).fill('open'));
      expect(puzzle.blanks.some(([i, j]) => puzzle.mods[i][j])).toBe(powers);
      expect(findSolutions(puzzle, emptyPlacement(puzzle)).length).toBeGreaterThanOrEqual(1);
    }
  });

  test('the same seed gives the same board', () => {
    expect(makePuzzle(3, 42)).toEqual(makePuzzle(3, 42));
    expect(makePuzzle(3, 42)).not.toEqual(makePuzzle(3, 43));
  });

  test('every solution wins', () => {
    const solutions = findSolutions(twoWays, emptyPlacement(twoWays));
    const different = new Set(solutions.map((s) => values(twoWays, s).join()));
    expect(different).toEqual(new Set(['2,3,3,2', '3,2,2,3']));
    expect(solutions.every((s) => isSolved(twoWays, s))).toBe(true);
  });
});

describe('hints', () => {
  test('head for whichever solution fits what is placed', () => {
    // 2 first leads to one solution, and 3 first to the other: neither tile is wrong
    for (const first of [0, 2]) {
      const hint = findHint(twoWays, [first, null, null, null], [])!;
      expect(hint.lift).toEqual([]);
      const next = [first, null, null, null].map((tile, k) => (k === hint.blank ? hint.tile : tile));
      expect(findSolutions(twoWays, next).length).toBeGreaterThan(0);
    }
  });

  test('from any mess, leave a board that can be finished, and enough hints finish it', () => {
    for (let seed = 0; seed < 150; seed++) {
      const random = seededRandom(seed);
      const puzzle = makePuzzle(seed % TIERS.length, seed);
      const count = Math.floor(random() * (BLANK_COUNT + 1));
      const tiles = shuffle(puzzle.tiles.map((_, tile) => tile), random);
      let game: IGame = {...newGame(puzzle, 99), placement: tiles.map((tile, k) => (k < count ? tile : null))};
      for (let turn = 0; !isSolved(puzzle, game.placement); turn++) {
        expect(turn).toBeLessThan(BLANK_COUNT);
        const hint = findHint(puzzle, game.placement, game.pinned)!;
        expect(hint.lift.some((blank) => game.pinned.includes(blank))).toBe(false);
        game = gameReducer(gameReducer(game, {type: 'hintLift', hint}), {type: 'hintPlace', hint});
        expect(new Set(game.placement.filter((t) => t !== null)).size).toBe(game.placement.filter((t) => t !== null).length);
        expect(findSolutions(puzzle, game.placement).length).toBeGreaterThan(0);
      }
    }
  });

  test('lift nothing that could stay', () => {
    const puzzle = makePuzzle(0, 5);
    const [solution] = findSolutions(puzzle, emptyPlacement(puzzle));
    const placement = solution.map((tile, blank) => (blank < 3 ? tile : null));
    expect(findHint(puzzle, placement, [])!.lift).toEqual([]);
    expect(findHint(puzzle, solution, [])).toBeNull();
  });
});

describe('hints and fruit', () => {
  test('a hint leaves the last tile of a line with a fruit to the player, unless every square is one', () => {
    let avoided = 0;
    let forced = 0;
    for (let seed = 0; seed < 150; seed++) {
      const random = seededRandom(seed);
      const puzzle = makePuzzle(seed % TIERS.length, seed);
      const fruits = pickFruits(puzzle, PAIR);
      const [solution] = findSolutions(puzzle, emptyPlacement(puzzle));
      const filled = shuffle(solution.map((_, blank) => blank), random).slice(0, 1 + Math.floor(random() * (BLANK_COUNT - 1)));
      const placement = solution.map((tile, blank) => (filled.includes(blank) ? tile : null));
      const fruitLines = fruits.flatMap((fruit, blank) => (fruit ? linesOf(puzzle, blank) : []));
      const finishes = (blank: number) => linesOf(puzzle, blank).some((line) => (
        fruitLines.includes(line) && placement.filter((tile, k) => tile === null && linesOf(puzzle, k).includes(line)).length === 1
      ));
      const open = placement.flatMap((tile, blank) => (tile === null ? [blank] : []));
      const hint = findHint(puzzle, placement, [], fruits)!;
      if (open.every(finishes)) { forced++; } else {
        expect(finishes(hint.blank)).toBe(false);
        if (finishes(findHint(puzzle, placement, [])!.blank)) { avoided++; }
      }
    }
    // both cases really came up
    expect(avoided).toBeGreaterThan(10);
    expect(forced).toBeGreaterThan(0);
  });
});

describe('fruit', () => {
  test('sit on blanks that share no line, the same for a seed', () => {
    let full = 0;
    for (let seed = 0; seed < 200; seed++) {
      const puzzle = makePuzzle(seed % TIERS.length, seed);
      const fruits = pickFruits(puzzle, PAIR);
      const blanks = fruits.flatMap((fruit, blank) => (fruit ? [blank] : []));
      const lines = blanks.flatMap((blank) => linesOf(puzzle, blank));
      expect(new Set(lines).size).toBe(lines.length);
      expect(blanks.length).toBeGreaterThan(0);
      expect(pickFruits(puzzle, PAIR)).toEqual(fruits);
      if (blanks.length === PAIR.length) { full++; }
    }
    expect(full).toBeGreaterThan(190);
  });

  test('is lost as soon as either of its lines is wrong', () => {
    const puzzle = makePuzzle(0, 1);
    const game = newGame(puzzle, 3, puzzle.blanks.map((_, blank) => (blank === 0 ? 'grapes' as const : null)));
    expect(scoreGame(game, 0, 0)).toMatchObject({fruits: ['grapes'], fruit: 300});
    const [row, column] = linesOf(puzzle, 0);
    const spoil = (...lines: number[]) => ({...game, spoiled: game.spoiled.map((_, line) => lines.includes(line))});
    expect(scoreGame(spoil(row), 0, 0)).toMatchObject({fruits: [], fruit: 0});
    expect(scoreGame(spoil(column), 0, 0).fruit).toBe(0);
    expect(scoreGame(spoil((row + 1) % 4), 0, 0).fruit).toBe(300);
  });
});

describe('playing', () => {
  const puzzle = makePuzzle(0, 1);
  const start = newGame(puzzle, 3);
  const place = (game: IGame, tile: number, blank: number) => gameReducer(game, {type: 'place', tile, blank});

  test('place, swap, bump to the rack, return, recall and undo', () => {
    let game = place(place(start, 0, 0), 1, 1);
    game = place(game, 0, 1);
    expect(game.placement.slice(0, 2)).toEqual([1, 0]); // swapped
    game = place(game, 5, 0);
    expect(game.placement.slice(0, 2)).toEqual([5, 0]); // 1 went back to the rack
    game = gameReducer(game, {type: 'return', tile: 0});
    expect(game.placement.slice(0, 2)).toEqual([5, null]);
    game = gameReducer(game, {type: 'recall'});
    expect(game.placement).toEqual(emptyPlacement(puzzle));
    for (let i = 0; i < 6; i++) { game = gameReducer(game, {type: 'undo'}); }
    expect(game.placement).toEqual(start.placement);
    expect(gameReducer(game, {type: 'undo'})).toBe(game);
  });

  test('a line that ever showed invalid stays spoiled, even after undo', () => {
    let game: IGame = newGame(twoWays, 3);
    game = place(place(game, 0, 0), 1, 1); // 2 + 2 = 1 + 4
    expect(lineStates(twoWays, game.placement)[0]).toBe('bad');
    game = gameReducer(game, {type: 'undo'});
    expect(lineStates(twoWays, game.placement)[0]).toBe('open');
    expect(game.spoiled).toEqual([true, false, false, false, false, false, false, false]);
  });

  test('a hinted tile stays put', () => {
    const hint = findHint(puzzle, start.placement, [])!;
    const game = gameReducer(start, {type: 'hintPlace', hint});
    expect(gameReducer(game, {type: 'return', tile: hint.tile})).toBe(game);
    expect(gameReducer(game, {type: 'recall'})).toBe(game);
    expect(gameReducer(game, {type: 'undo'})).toBe(game);
    expect(place(game, (hint.tile + 1) % 8, hint.blank)).toBe(game);
    expect(game.hintsUsed).toBe(1);
  });

  test('time only ever adds points, and a hint always costs some', () => {
    const at = (seconds: number) => scoreGame(start, seconds, 0).total;
    expect(at(0)).toBe(2300);
    for (const seconds of [0, 60, 300, 600]) { expect(at(seconds + 30)).toBeLessThan(at(seconds)); }
    expect(scoreGame(start, 100_000, 0).time).toBeGreaterThan(0);
  });

  test('the time bonus is half at the tier\'s pace, which is longer on harder tiers', () => {
    [[0, 180], [7, 540]].forEach(([tier, pace]) => {
      expect(scoreGame(newGame(makePuzzle(tier, 1), 0), pace, 0).time).toBe(750);
      expect(scoreGame(newGame(makePuzzle(tier, 1), 0), pace * 3, 0).time).toBe(375);
    });
  });

  test('only lines that were never wrong score', () => {
    const spoiled = start.spoiled.map((_, line) => line < 3);
    expect(scoreGame({...start, spoiled}, 0, 0)).toMatchObject({cleanCount: 5, clean: 500, total: 2000});
    expect(scoreGame({...start, spoiled: spoiled.map(() => true)}, 0, 0)).toMatchObject({cleanCount: 0, clean: 0, total: 1500});
  });
});

describe('runs', () => {
  const scoreWith = (cleanCount: number) => {
    const game = newGame(makePuzzle(0, 1), 0);
    return scoreGame({...game, spoiled: game.spoiled.map((_, line) => line >= cleanCount)}, 60, 0);
  };
  const play = (cleanCounts: number[]): IRun => cleanCounts.reduce((run, clean, k) => (
    clearBoard(k ? nextBoard(run) : run, scoreWith(clean))
  ), startRun(0, 1));

  test('every board has all its fruits, on every tier', () => {
    for (let seed = 0; seed < 160; seed++) {
      RUN_BOARDS.forEach(({fruits: wanted}, board) => {
        const {fruits} = makeRunBoard(seed % TIERS.length, seed, board);
        expect(fruits.filter(Boolean).sort()).toEqual([...wanted].sort());
      });
    }
  });

  test('boards follow from the first seed, and each is a new one', () => {
    const boards = play([8, 8, 8, 8, 8]);
    expect(play([8, 8, 8, 8, 8])).toEqual(boards);
    expect(boards.board).toBe(4);
    expect(boards.puzzle.seed).toBeGreaterThanOrEqual(5);
  });

  test('clean equations are worth more on each board, and the total adds the boards up', () => {
    const game = newGame(makePuzzle(0, 1), 0);
    const scores = RUN_BOARDS.map((_, board) => scoreGame(game, 60, board));
    expect(scores.map(({clean}) => clean)).toEqual([800, 1200, 1600, 2000, 2400]);
    expect(new Set(scores.map(({time}) => time)).size).toBe(1);
    const run = clearBoard(nextBoard(clearBoard(startRun(0, 1), scores[0])), scores[1]);
    expect(runTotal(run.results)).toBe(scores[0].total + scores[1].total);
  });

  test('medals are for finished runs, by clean equations', () => {
    expect(runMedal(play([8, 8, 8, 8]).results)).toBeUndefined();
    expect(runMedal(play([8, 8, 8, 8, 8]).results)).toBe('gold');
    expect(runMedal(play([8, 8, 8, 8, 7]).results)).toBe('silver');
    expect(runMedal(play([8, 8, 8, 8, 2]).results)).toBe('silver');
    expect(runMedal(play([8, 8, 8, 8, 1]).results)).toBe('bronze');
  });
});

describe('the mystery tile', () => {
  // each row and column of blanks adds up to 5
  const puzzle: IPuzzle = {...twoWays, tiles: [2, 3, 3, MYSTERY]};
  const judge = (...placement: (number | null)[]) => {
    const {states, mystery} = judgeBoard(puzzle, placement);
    return {mystery, row: states[0], column: states[5]};
  };

  test('turns into the number its line needs, once the others are in', () => {
    expect(judge(null, 3, null, null)).toEqual({mystery: null, row: 'open', column: 'open'});
    expect(judge(0, 3, null, null)).toEqual({mystery: 3, row: 'ok', column: 'open'});
    expect(judge(1, 3, null, null)).toEqual({mystery: 2, row: 'ok', column: 'open'});
  });

  test('has to suit both lines, or neither is true', () => {
    expect(judge(1, 3, null, 2)).toEqual({mystery: 2, row: 'ok', column: 'ok'});
    expect(judge(0, 3, null, 1)).toEqual({mystery: null, row: 'bad', column: 'bad'});
  });

  test('can only be a number the tier has', () => {
    const far: IPuzzle = {...puzzle, givens: [[null, null, 10, 4], ...puzzle.givens.slice(1)]};
    const {states, mystery} = judgeBoard(far, [0, 3, null, null]); // 2 + ? = 14
    expect([states[0], mystery]).toEqual(['bad', null]);
  });

  test('is on board 5 only, last on the rack, and leaves a board that can be solved', () => {
    for (let seed = 0; seed < 80; seed++) {
      const tier = seed % TIERS.length;
      const {tiles, ...rest} = makeRunBoard(tier, seed, 4).puzzle;
      expect(tiles).toHaveLength(BLANK_COUNT);
      expect(tiles.indexOf(MYSTERY)).toBe(BLANK_COUNT - 1);
      expect(findSolutions({...rest, tiles}, emptyPlacement({...rest, tiles})).length).toBeGreaterThan(0);
      expect(makeRunBoard(tier, seed, 3).puzzle.tiles).not.toContain(MYSTERY);
    }
  });
});
