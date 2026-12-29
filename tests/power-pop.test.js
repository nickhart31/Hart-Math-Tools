import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  SIZE, DEFAULTS, NEIGHBORS, cleanSettings, targetsFor, powerText, isPick, totalOf, findMoves,
  checkTotal, clearedBy, pointsFor, newGame, movesOn, missingFrom, isComplete,
  chartOf, packGame, unpackGame, hintFor, pop, checkRoot, dropTiles,
} from '../site/power-pop/js/game.js';

function seeded(seed = 1) {
  let s = seed;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}
const find = (settings, value) => targetsFor(settings).find((t) => t.value === value);

test('settings: N and P are kept, unknown ones fall back, and never both off', () => {
  assert.deepEqual(cleanSettings({ squares: 20, cubes: 10 }), { squares: 20, cubes: 10 });
  assert.deepEqual(cleanSettings({ squares: 15, cubes: 0 }), { squares: 15, cubes: 0 });
  assert.deepEqual(cleanSettings({ squares: 0, cubes: 0 }), DEFAULTS);
  assert.deepEqual(cleanSettings({ squares: 999, cubes: 'x' }), DEFAULTS);
  assert.deepEqual(cleanSettings(null), DEFAULTS);
});

test('targets go up to N squared and P cubed, and 64 is both', () => {
  const t = targetsFor({ squares: 12, cubes: 5 });
  assert.deepEqual(t.filter((x) => x.square).map((x) => x.value), [4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144]);
  assert.deepEqual(t.filter((x) => x.cube).map((x) => x.value), [8, 27, 64, 125]);
  const both = find({ squares: 12, cubes: 5 }, 64);
  assert.equal(powerText(both), '8² and 4³');
  assert.ok(targetsFor({ squares: 0, cubes: 5 }).every((x) => x.cube && !x.square));
});

test('a pick is two or more different tiles, anywhere on the board', () => {
  assert.ok(isPick([0, 1]));
  assert.ok(isPick([35, 0, 14]), 'the tiles do not have to touch');
  assert.ok(!isPick([0]));
  assert.ok(!isPick([0, 1, 0]));
  assert.ok(!isPick([0, SIZE * SIZE]));
});

test('moves are found across the board, with the fewest tiles', () => {
  const board = Array.from({ length: SIZE * SIZE }, (_, i) => ({ id: i, n: 1000 }));
  board[0].n = 20;
  board[35].n = 5;
  board[14].n = 11;
  assert.deepEqual(findMoves(board, (n) => n < 1000), new Map([[31, [0, 14]], [36, [0, 14, 35]], [25, [0, 35]], [16, [14, 35]]]));
});

test('near misses say how far off and from what', () => {
  const s = { squares: 12, cubes: 5 };
  const text = (n, settings = s) => checkTotal(n, targetsFor(settings), settings).text;
  assert.equal(text(38), '38 is 2 more than 36 (6²).');
  assert.equal(text(26), '26 is 1 more than 25 (5²) and 1 less than 27 (3³).');
  assert.equal(text(169), '169 is 13², but this game stops at 12².');
  assert.equal(text(216), '216 is 6³, but this game stops at 5³.');
  assert.equal(checkTotal(49, targetsFor(s), s).target.square, 7);
});

test('a square clears its tiles, a cube the tiles around them too, both the whole board', () => {
  const s = { squares: 12, cubes: 5 };
  assert.deepEqual([...clearedBy([0, 1], find(s, 25))], [0, 1]);
  assert.deepEqual([...clearedBy([0, 1], find(s, 27))].sort((a, b) => a - b), [0, 1, 2, SIZE, SIZE + 1, SIZE + 2]);
  assert.equal(clearedBy([0, 1], find(s, 64)).size, SIZE * SIZE);
});

test('points: more tiles and bigger targets score more, hints less, repeats nothing', () => {
  const s = { squares: 12, cubes: 5 };
  const points = (value, rest) => pointsFor({ target: find(s, value), tiles: 2, ...rest }).total;
  assert.ok(points(36, { tiles: 4 }) > points(9));
  assert.ok(points(144) > points(121));
  assert.equal(points(144, { tiles: 20 }), points(144, { tiles: 6 }), 'extra tiles stop paying at 6');
  assert.equal(points(49), 70);
  assert.equal(points(49, { again: true, tiles: 5 }), 0);
  assert.equal(points(49, { halved: true }), 35);
});

test('tiles above a gap fall, keep their order, and new ones fill the top', () => {
  const board = Array.from({ length: SIZE * SIZE }, (_, i) => ({ id: -i - 1, n: i + 1 }));
  const { board: next, fresh } = dropTiles(board, new Set([2 * SIZE]), targetsFor(DEFAULTS), seeded(4));
  assert.deepEqual(fresh, [0]);
  assert.equal(next[SIZE], board[0]);
  assert.equal(next[2 * SIZE], board[SIZE]);
  assert.equal(next[3 * SIZE], board[3 * SIZE]);
  assert.equal(next[1], board[1]);
});

test('naming: a wrong root shows what it really makes', () => {
  assert.ok(checkRoot(49, 2, 7).right);
  assert.equal(checkRoot(49, 2, 6).text, "6 × 6 = 36. That's too small.");
  assert.equal(checkRoot(27, 3, 9).text, "9 × 9 × 9 = 729. That's too big.");
});

test('a whole round, at every size: the board can always make a missing number, until all are found', () => {
  const sizes = [DEFAULTS, { squares: 5, cubes: 0 }, { squares: 0, cubes: 3 }, { squares: 5, cubes: 3 },
    { squares: 30, cubes: 12 }, { squares: 0, cubes: 12 }, { squares: 20, cubes: 0 }, { squares: 5, cubes: 12 }];
  for (const settings of sizes) {
    for (let seed = 1; seed <= 4; seed += 1) {
      const rng = seeded(seed * 97);
      let game = newGame(settings, rng);
      while (!isComplete(game)) {
        const missing = missingFrom(game);
        const hint = hintFor(game, rng);
        assert.ok(hint && missing.includes(hint.target), JSON.stringify(settings));
        assert.ok(isPick(hint.path) && totalOf(game.board, hint.path) === hint.target.value);
        assert.ok(game.board.every((t) => Number.isInteger(t.n) && t.n >= 1));
        assert.equal(new Set(game.board.map((t) => t.id)).size, SIZE * SIZE);
        assert.deepEqual(unpackGame(JSON.parse(JSON.stringify(packGame(game)))).found, game.found);
        // Now and then make one that was found before: it pops, and nothing is lost.
        const old = rng() < 0.3 && movesOn(game.board, game.targets).find((m) => !missing.includes(m.target));
        const result = pop(game, (old || hint).path, {}, rng);
        assert.equal(result.points.total === 0, !!old);
        assert.equal(missingFrom(result.game).length, missing.length - (old ? 0 : 1));
        game = result.game;
      }
      const chart = chartOf(game);
      assert.ok([...chart.squares, ...chart.cubes].every((e) => e.found));
    }
  }
});

test('the chart starts with only 1² and 1³ found, and 64 marks off both 8² and 4³', () => {
  const roots = (row) => row.filter((e) => e.found).map((e) => e.root);
  const start = chartOf({ settings: DEFAULTS, found: [] });
  assert.deepEqual([start.squares.length, start.cubes.length], [12, 5]);
  assert.deepEqual([roots(start.squares), roots(start.cubes)], [[1], [1]]);
  const after = chartOf({ settings: DEFAULTS, found: [64] });
  assert.deepEqual([roots(after.squares), roots(after.cubes)], [[1, 8], [1, 4]]);
});

test('a saved round that makes no sense is dropped', () => {
  const good = packGame(newGame(DEFAULTS, seeded(2)));
  assert.ok(unpackGame(good));
  for (const bad of [null, {}, { ...good, tiles: [1, 2] }, { ...good, found: [50] }, { ...good, score: 'x' }]) assert.equal(unpackGame(bad), null);
});

test('neighbors: corners touch 3 tiles, the middle 8', () => {
  assert.equal(NEIGHBORS[0].length, 3);
  assert.equal(NEIGHBORS[SIZE + 1].length, 8);
});
