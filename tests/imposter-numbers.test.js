import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MODES, ROOMS, findMode, suspects, outerPairs, pairsWithout, mismatch, allPairs, makeCase, combine, equation, starsFor,
} from '../site/imposter-numbers/js/game.js';
import { guestSvg, costumeCount } from '../site/imposter-numbers/js/guests.js';
import { sceneSvg } from '../site/imposter-numbers/js/scenes.js';

const [add, mul] = MODES;

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Tries every way to pair everyone up, without the shortcut the game uses.
function canPair(mode, numbers, total) {
  if (!numbers.length) return true;
  const [first, ...rest] = numbers;
  return rest.some((n, i) => {
    const made = combine(mode, first, n);
    return (total === undefined || made === total) && canPair(mode, rest.filter((_, j) => j !== i), made);
  });
}
const slowSuspects = (mode, numbers) => numbers.filter((_, i) => canPair(mode, numbers.filter((_, j) => j !== i)));

test('the example room', () => {
  assert.deepEqual(suspects(add, [6, 13, 10, 4, 9, 2, 11]), [10]);
  assert.deepEqual(suspects(mul, [2, 12, 3, 8, 4, 6, 5]), [5]);
  assert.deepEqual(outerPairs([6, 13, 4, 9, 2, 11]), [[2, 13], [4, 11], [6, 9]]);
  assert.equal(equation(mul, [3, 8]), '3 × 8 = 24');
});

test('a room with two answers is noticed', () => {
  // Without 5: 1 + 4 and 2 + 3. Without 1: 2 + 5 and 3 + 4. Without 3: 1 + 5 and 2 + 4.
  assert.deepEqual(suspects(add, [1, 2, 3, 4, 5]), [1, 3, 5]);
});

test('pairs for a total', () => {
  assert.deepEqual(allPairs(add, 8, 6), [[2, 6], [3, 5]]);
  assert.deepEqual(allPairs(mul, 36, 30), [[2, 18], [3, 12], [4, 9]]);
});

test('every room of every case has exactly one imposter', () => {
  for (const mode of MODES) {
    for (const level of mode.levels) {
      for (let seed = 1; seed <= 300; seed++) {
        const rooms = makeCase(mode.id, level.id, seeded(seed));
        assert.equal(rooms.length, ROOMS + 1);
        rooms.forEach((room, i) => {
          const label = `${mode.id} ${level.id} ${seed} room ${i + 1}: ${room.numbers}`;
          assert.equal(room.numbers.length, i === ROOMS ? ROOMS : level.size, label);
          assert.equal(new Set(room.numbers).size, room.numbers.length, label);
          assert.ok(room.numbers.every((n) => Number.isInteger(n) && n >= 1 && n <= level.max), label);
          assert.deepEqual(slowSuspects(mode, room.numbers), [room.imposter], label);
          for (const p of pairsWithout(room.numbers, room.imposter)) assert.equal(combine(mode, ...p), room.total, label);
          for (const n of room.numbers) {
            const wrong = mismatch(mode, room.numbers, n);
            if (n === room.imposter) assert.equal(wrong, null, label);
            else assert.notEqual(combine(mode, ...wrong[0]), combine(mode, ...wrong[1]), label);
          }
        });
        assert.deepEqual(rooms.slice(0, ROOMS).map((r) => r.imposter), rooms[ROOMS].numbers, 'the imposters meet in the last room');
        assert.equal(new Set(rooms.map((r) => r.total)).size, rooms.length, 'every room has its own secret number');
      }
    }
  }
});

test('every room has its own scene and enough different costumes', () => {
  const biggest = Math.max(...MODES.flatMap((m) => m.levels.map((l) => l.size)));
  const scenes = new Set();
  for (let room = 0; room <= ROOMS; room++) {
    assert.ok(costumeCount(room) >= (room === ROOMS ? ROOMS : biggest), `room ${room + 1}`);
    const drawings = Array.from({ length: costumeCount(room) }, (_, c) => guestSvg(42, room, c));
    assert.equal(new Set(drawings).size, drawings.length);
    for (const w of [280, 330, 800]) {
      const svg = sceneSvg(room, w, 420);
      scenes.add(svg);
      assert.doesNotMatch(svg, /NaN|undefined/);
    }
    for (const svg of drawings) {
      assert.match(svg, />42<\/text>/);
      assert.doesNotMatch(svg, /NaN|undefined/);
    }
  }
  assert.equal(scenes.size, (ROOMS + 1) * 3);
});

test('stars and unknown settings', () => {
  assert.deepEqual([0, 1, 2, 3].map(starsFor), [3, 2, 2, 1]);
  assert.equal(findMode('nope'), add);
});
