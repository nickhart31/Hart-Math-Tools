import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MODES, ROOMS, findMode, findLevel, solutions, mismatch, nests, readingFor, pairsByTotal, makeCase, combine, equation, starsFor,
} from '../site/imposter-numbers/js/game.js';
import { guestSvg, costumeCount } from '../site/imposter-numbers/js/guests.js';
import { SPOTS } from '../site/imposter-numbers/js/board.js';
import { sceneSvg } from '../site/imposter-numbers/js/scenes.js';

const [add, sub, mul, div] = MODES;
const imposters = (mode, numbers) => [...new Set(solutions(mode, numbers).map((s) => s.imposter))];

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

// What a pair makes, worked out here on its own so a mistake in the game's rules shows up.
const makes = {
  add: (a, b) => a + b,
  sub: (a, b) => Math.abs(a - b),
  mul: (a, b) => a * b,
  div: (a, b) => { const q = Math.abs(a) > Math.abs(b) ? a / b : b / a; return Number.isInteger(q) && Math.abs(q) > 1 ? q : null; },
};
// Tries every way to pair everyone up.
function canPair(make, numbers, total) {
  if (!numbers.length) return true;
  const [first, ...rest] = numbers;
  return rest.some((n, i) => {
    const made = make(first, n);
    return made !== null && (total === undefined || made === total) && canPair(make, rest.filter((_, j) => j !== i), made);
  });
}
const slowSuspects = (mode, numbers) => numbers.filter((_, i) => canPair(makes[mode.id], numbers.filter((_, j) => j !== i)));

test('example rooms', () => {
  assert.deepEqual(solutions(add, [6, 13, 10, 4, 9, 2, 11]), [{ imposter: 10, total: 15, pairs: [[2, 13], [4, 11], [6, 9]] }]);
  assert.deepEqual(imposters(mul, [2, 12, 3, 8, 4, 6, 5]), [5]);
  assert.deepEqual(imposters(mul, [-2, -12, 3, 8, -6, -4, 5]), [5]);
  assert.deepEqual(imposters(div, [3, 12, -5, -20, 7]), [7]);
});

test('pairs as they are written', () => {
  assert.equal(equation(mul, [3, 8]), '3 × 8 = 24');
  assert.equal(equation(add, [-9, 4]), '−9 + 4 = −5');
  assert.equal(equation(add, [4, -9]), '4 + (−9) = −5');
  assert.equal(equation(sub, [-3, 5]), '5 − (−3) = 8');
  assert.equal(equation(sub, [-9, -2]), '−2 − (−9) = 7');
  assert.equal(equation(div, [-3, 12]), '12 ÷ (−3) = −4');
  assert.equal(equation(div, [3, -12]), '−12 ÷ 3 = −4');
  assert.equal(combine(div, 7, 3), null);
  assert.equal(combine(div, 5, -5), null);
});

test('a room with two imposters is noticed', () => {
  // Without 5: 1 + 4 and 2 + 3. Without 1: 2 + 5 and 3 + 4. Without 3: 1 + 5 and 2 + 4.
  assert.deepEqual(imposters(add, [1, 2, 3, 4, 5]), [1, 3, 5]);
});

test('a difference can be read two ways, and the page follows the student', () => {
  const room = { total: 3, readings: solutions(sub, [2, 5, 9, 12, 20]) };
  assert.deepEqual(room.readings.map((r) => [r.imposter, r.total]), [[20, 3], [20, 7]]);
  assert.equal(readingFor(sub, room).total, 3);
  assert.equal(readingFor(sub, room, [[2, 9]]).total, 7);
  assert.equal(readingFor(sub, room, [[2, 20]]).total, 3);
});

test('pairs for a secret number', () => {
  assert.deepEqual(pairsByTotal(mul, findLevel(mul, 'medium')).get(36), [[2, 18], [3, 12], [4, 9]]);
  assert.ok(pairsByTotal(div, findLevel(div, 'easy', true), true).get(-3).some(([a, b]) => a === -12 && b === 4));
});

for (const mode of MODES) {
  for (const negatives of [false, true]) {
    test(`every room has exactly one imposter: ${mode.name}${negatives ? ' with negatives' : ''}`, () => {
      for (const { id } of mode.levels) {
        const level = findLevel(mode, id, negatives);
        for (let seed = 1; seed <= 150; seed++) {
          const rooms = makeCase(mode.id, id, { negatives, random: seeded(seed) });
          assert.equal(rooms.length, ROOMS + 1);
          rooms.forEach((room, i) => {
            const label = `${id} ${seed} room ${i + 1}: ${room.numbers}`;
            assert.equal(room.numbers.length, i === ROOMS ? ROOMS : level.size, label);
            assert.equal(new Set(room.numbers).size, room.numbers.length, label);
            assert.ok(room.numbers.every((n) => Number.isInteger(n) && Math.abs(n) <= level.max && (negatives || n > 0)), label);
            assert.ok(!negatives || (room.numbers.some((n) => n < 0) && room.numbers.some((n) => n > 0)), label);
            assert.deepEqual(slowSuspects(mode, room.numbers), [room.imposter], label);
            const { pairs, total } = readingFor(mode, room);
            assert.equal(total, room.total, label);
            assert.deepEqual([...pairs.flat(), room.imposter].sort((a, b) => a - b), [...room.numbers].sort((a, b) => a - b), label);
            for (const [a, b] of pairs) assert.equal(makes[mode.id](a, b), total, label);
            for (const n of room.numbers) {
              const wrong = mismatch(mode, room.numbers, n);
              if (n === room.imposter || !nests(mode, room.numbers)) assert.equal(wrong, null, label);
              else assert.notEqual(combine(mode, ...wrong[0]), combine(mode, ...wrong[1]), label);
            }
          });
          assert.deepEqual(rooms.slice(0, ROOMS).map((r) => r.imposter), rooms[ROOMS].numbers, 'the imposters meet in the last room');
          if (mode !== div) assert.equal(new Set(rooms.map((r) => r.total)).size, rooms.length, 'every room has its own secret number');
        }
      }
    });
  }
}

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

test('a petal has a spot for each number, and no two numbers can touch', () => {
  for (const mode of MODES) {
    for (const { size } of mode.levels) {
      const { at, box, size: type } = SPOTS[size];
      assert.equal(at.length, size);
      at.forEach(([x, y], i) => at.slice(i + 1).forEach(([a, b]) => {
        // The widest number is a sign and two digits, just under two letters wide.
        assert.ok(Math.abs(x - a) >= type * 1.9 || Math.abs(y - b) >= type, `${size}: ${[x, y]} and ${[a, b]}`);
        assert.ok(Math.hypot(x - a, y - b) >= box * 0.9);
      }));
    }
  }
});
