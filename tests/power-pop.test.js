import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  SIZE, POPS, DEFAULTS, NEIGHBORS, cleanSettings, targetsFor, powerText, chartKeys, isChain, totalOf, findMoves,
  fillsOrder, orderText, checkTotal, clearedBy, pointsFor, newGame, hintFor, pop, checkRoot, dropTiles,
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
  assert.deepEqual(chartKeys(both), ['s8', 'c4']);
  assert.ok(targetsFor({ squares: 0, cubes: 5 }).every((x) => x.cube && !x.square));
});

test('a chain is two or more different tiles, each touching the last', () => {
  assert.ok(isChain([0, 1, SIZE + 2]));
  assert.ok(!isChain([0]));
  assert.ok(!isChain([0, 2]));
  assert.ok(!isChain([0, 1, 0]));
  assert.ok(!isChain([SIZE - 1, SIZE]), 'the end of a row does not touch the start of the next');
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

test('a square clears its chain, a cube the tiles around it too, both the whole board', () => {
  const s = { squares: 12, cubes: 5 };
  assert.deepEqual([...clearedBy([0, 1], find(s, 25))], [0, 1]);
  assert.deepEqual([...clearedBy([0, 1], find(s, 27))].sort((a, b) => a - b), [0, 1, 2, SIZE, SIZE + 1, SIZE + 2]);
  assert.equal(clearedBy([0, 1], find(s, 64)).size, SIZE * SIZE);
});

test('points: longer chains and bigger targets score more, repeats and hints less', () => {
  const s = { squares: 12, cubes: 5 };
  const points = (value, rest) => pointsFor({ target: find(s, value), tiles: 2, ...rest }).total;
  assert.ok(points(36, { tiles: 4 }) > points(9));
  assert.ok(points(144) > points(121));
  assert.equal(points(49), 70);
  assert.equal(points(49, { repeats: 1 }), 35);
  assert.equal(points(49, { repeats: 9 }), points(49, { repeats: 2 }));
  assert.equal(points(49, { halved: true }), 35);
  assert.equal(points(49, { order: true }), 120);
});

test('orders read clearly', () => {
  assert.equal(orderText({ kind: 'square', min: 49, max: 49 }), 'Make 7 squared');
  assert.equal(orderText({ kind: 'cube', min: 125, max: 125 }), 'Make 5 cubed');
  assert.equal(orderText({ kind: 'square', min: 101, max: Infinity }), 'Make a square over 100');
  assert.equal(orderText({ kind: 'cube', min: 1, max: Infinity }), 'Make any cube');
  assert.equal(orderText({ kind: 'square', min: 40, max: 50 }), 'Make a square between 40 and 50');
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

test('every board, at every size of game, has a move that fills the order', () => {
  const sizes = [DEFAULTS, { squares: 5, cubes: 0 }, { squares: 0, cubes: 3 }, { squares: 5, cubes: 3 },
    { squares: 30, cubes: 12 }, { squares: 0, cubes: 12 }, { squares: 20, cubes: 0 }, { squares: 5, cubes: 12 }];
  for (const settings of sizes) {
    for (let seed = 1; seed <= 12; seed += 1) {
      const rng = seeded(seed * 97);
      let game = newGame(settings, new Set(), rng);
      while (game.popsLeft) {
        const hint = hintFor(game);
        assert.ok(hint, `${JSON.stringify(settings)} ${orderText(game.order)}`);
        assert.ok(isChain(hint.path) && totalOf(game.board, hint.path) === hint.value);
        assert.ok(game.board.every((t) => Number.isInteger(t.n) && t.n >= 1));
        assert.equal(new Set(game.board.map((t) => t.id)).size, SIZE * SIZE);
        // Half the time play some other move, so an order has to outlive pops that ignore it.
        const moves = [...findMoves(game.board, (n) => game.targets.some((t) => t.value === n)).values()];
        const path = rng() < 0.5 ? hint.path : moves[Math.floor(rng() * moves.length)];
        const before = game;
        const result = pop(game, path, {}, rng);
        game = result.game;
        assert.equal(game.score, before.score + result.points.total);
        assert.equal(result.filled, fillsOrder(before.order, game.targets.find((t) => t.value === totalOf(before.board, path))));
      }
      assert.equal(Object.values(game.made).reduce((a, b) => a + b, 0), POPS);
    }
  }
});

test('neighbors: corners touch 3 tiles, the middle 8', () => {
  assert.equal(NEIGHBORS[0].length, 3);
  assert.equal(NEIGHBORS[SIZE + 1].length, 8);
});
