import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BIN, PILES, JAMS, SLOWEST, FASTEST, DEFAULTS, cleanSettings, targetsFor, newGame, deal, judge, bestBuild, build, buildGolden,
  late, hint, weightOf, starsFor, valueOf, maxSide,
} from '../site/block-factory/js/game.js';

function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}
const withPile = (size, bin = 0, settings = DEFAULTS) => {
  const game = newGame(settings, {}, seeded(1));
  Object.assign(game, { bin, pile: { size, tries: 0, hints: 0 } });
  return game;
};

test('settings: unknown values are replaced and one shape always stays on', () => {
  assert.deepEqual(cleanSettings(null), DEFAULTS);
  assert.deepEqual(cleanSettings({ squares: 0, cubes: 0, belt: 'stopped' }), { ...DEFAULTS, belt: 'stopped' });
  assert.deepEqual(cleanSettings({ squares: 20, cubes: 0, belt: 'x' }), { squares: 20, cubes: 0, belt: 'moving' });
  assert.deepEqual(cleanSettings({ squares: 99, cubes: '5' }), DEFAULTS);
});

test('targets go up to N squared and P cubed, and 64 is both', () => {
  const all = targetsFor(DEFAULTS);
  assert.equal(all.at(-1).value, 144);
  assert.deepEqual(all.find((t) => t.value === 64), { value: 64, square: 8, cube: 4 });
  assert.equal(all.length, 14);
});

test('the five things a frame can do', () => {
  assert.equal(judge(withPile(49), 'square', 7).kind, 'exact');
  assert.equal(judge(withPile(50), 'square', 7).kind, 'left');
  assert.equal(judge(withPile(47, 2), 'square', 7).kind, 'repair');
  assert.equal(judge(withPile(47, 1), 'square', 7).kind, 'short');
  assert.equal(judge(withPile(50, 5), 'square', 6).kind, 'spill');
  assert.equal(judge(withPile(27), 'cube', 3).kind, 'exact');
});

test('leftovers go in the bin and repairs take them out', () => {
  const game = withPile(50, 3);
  assert.match(build(game, 'square', 7).text, /1 block left over, so it goes/);
  assert.equal(game.bin, 4);
  game.pile = { size: 45, tries: 0, hints: 0 };
  const fixed = build(game, 'square', 7);
  assert.equal(game.bin, 0);
  assert.equal(game.repaired, 4);
  assert.equal(fixed.points, 10 + 35 + 20);
});

test('a miss says why, costs one jam per pile, and shows the answer the second time', () => {
  const game = withPile(47, 2);
  const first = build(game, 'square', 8);
  assert.equal(first.text, "8² = 64. The pile has 47 and the bin has 2, so you're 15 short. Try another frame.");
  assert.equal(first.done, false);
  assert.equal(game.bin, 2);
  const second = build(game, 'square', 6);
  assert.match(second.text, /leaves 11 over, and the bin only has room for 8\. 7² = 49 works: 47 and 2 from the bin\./);
  assert.equal(second.done, true);
  assert.equal(game.jams, 1);
  assert.equal(game.due[0].target.value, 49);
});

test('a perfect fit that was passed over is pointed out', () => {
  const game = withPile(125);
  assert.match(build(game, 'square', 11).text, /125 was also a perfect fit: 5³/);
});

test('a missed number comes back two piles later', () => {
  const game = newGame(DEFAULTS, {}, seeded(5));
  const { value } = game.targets.find((t) => t.value === bestBuild(game).value);
  late(game);
  deal(game, seeded(2));
  deal(game, seeded(3));
  assert.equal(game.pile.target.value, value);
});

test('golden piles: the other shape is a bonus and a miss is free', () => {
  const game = withPile(62, 2);
  assert.equal(build(game, 'square', 8).golden, true);
  assert.equal(game.golden.shape, 'cube');
  const { score, jams } = game;
  assert.equal(buildGolden(game, 4).text, '64 is both 8² and 4³!');
  assert.equal(game.score, score + 100);
  const other = withPile(64);
  build(other, 'cube', 4);
  assert.equal(buildGolden(other, 7).text, '7² = 49. 64 is both 8² and 4³.');
  assert.equal(other.jams, jams);
});

test('three jams shut a moving factory, and never a stopped one', () => {
  for (const belt of ['moving', 'stopped', 'practice']) {
    const game = newGame({ ...DEFAULTS, belt }, {}, seeded(9));
    let count = 0;
    do { late(game); count += 1; } while (!game.over && deal(game, seeded(count)));
    assert.equal(count, belt === 'moving' ? JAMS : PILES);
    assert.equal(starsFor(game), 0);
  }
});

test('hints halve the points and never give the answer', () => {
  const game = withPile(49);
  assert.equal(hint(game), 'Try a square. One of them is a perfect fit.');
  assert.equal(hint(game), '6² = 36 and 8² = 64. Which square is right for 49?');
  assert.equal(build(game, 'square', 7).points, Math.round(45 / 2));
});

test('missed numbers are likelier than built ones', () => {
  const t = { value: 49, square: 7, cube: 0 };
  assert.ok(weightOf(t, { s7: -2 }) > weightOf(t, {}));
  assert.ok(weightOf(t, {}) > weightOf(t, { s7: 3 }));
});

test('every pile can be built, at every size, however the student plays', () => {
  const sizes = [[5, 3], [12, 5], [30, 12], [0, 3], [0, 12], [5, 0], [30, 0], [8, 4]];
  const kinds = new Set();
  for (const [squares, cubes] of sizes) {
    for (let seed = 1; seed <= 60; seed += 1) {
      const rng = seeded(seed * 77);
      const game = newGame({ squares, cubes, belt: 'stopped' }, {}, rng);
      let piles = 0;
      do {
        piles += 1;
        const best = bestBuild(game);
        assert.ok(best, `${game.pile.size} with ${game.bin} in the bin`);
        assert.ok(game.pile.size >= 2);
        kinds.add(best.kind);
        if (rng() < 0.3) {
          const shape = squares ? 'square' : 'cube';
          build(game, shape, 2 + Math.floor(rng() * (maxSide(game.settings, shape) - 1)));
        } else {
          const { shape, side } = best;
          assert.equal(build(game, shape, side).value, valueOf(shape, side));
        }
        assert.ok(game.bin >= 0 && game.bin <= BIN);
        assert.ok(game.seconds <= SLOWEST && game.seconds >= FASTEST);
      } while (deal(game, rng));
      assert.equal(piles, PILES);
    }
  }
  assert.deepEqual([...kinds].sort(), ['exact', 'left', 'repair']);
});
