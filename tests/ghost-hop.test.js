import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  WORLDS, fmt, fmtHop, hopsToReach, status, solutions, meeting, lineRange, starsFor, teamHint, buriedHint, makeLevel,
} from '../site/ghost-hop/js/game.js';
import { LEVELS } from '../site/ghost-hop/js/levels.js';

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

test('numbers and hops as text', () => {
  assert.equal(fmt(12), '12');
  assert.equal(fmt(-3), '−3');
  assert.equal(fmt(0, 4), '0');
  assert.equal(fmt(6, 4), '1½');
  assert.equal(fmt(3, 4), '¾');
  assert.equal(fmt(-1, 2), '−½');
  assert.equal(fmt(10, 6), '1⅔');
  assert.equal(fmtHop(4), '+4');
  assert.equal(fmtHop(-3, 4), '−¾');
});

test('every fraction a level can use has a symbol', () => {
  for (const den of [2, 3, 4, 6]) for (let n = 1; n < den; n++) assert.match(fmt(n, den), /^[½⅓⅔¼¾⅙⅚]$/);
});

test('reaching the treasure', () => {
  assert.equal(hopsToReach(0, 4, 12), 3);
  assert.equal(hopsToReach(0, 5, 12), null);
  assert.equal(hopsToReach(0, -4, 12), null);
  assert.equal(hopsToReach(6, -3, -9), 5);
  assert.equal(status(0, 4, 2, 12), 'going');
  assert.equal(status(0, 4, 3, 12), 'on');
  assert.equal(status(0, 5, 3, 12), 'past');
  assert.equal(status(0, -2, 1, 12), 'away');
  assert.equal(status(4, -5, 2, -4), 'past');
});

test('two ghosts meet where a step by step walk says they do', () => {
  assert.deepEqual(meeting([{ start: 0, hop: 4 }, { start: 6, hop: 2 }]), { at: 12, beats: 3 });
  assert.equal(meeting([{ start: 0, hop: 2 }, { start: 6, hop: 2 }]), null);
  assert.equal(meeting([{ start: 0, hop: 2 }, { start: 6, hop: 4 }]), null);
});

function checkLevel(level, name) {
  const { min, max } = lineRange(level);
  assert.ok(max - min <= 34, `${name}: the line is too long`);
  if (level.ghosts) {
    const met = meeting(level.ghosts);
    assert.ok(met && met.beats >= 2, name);
    // Walk it: they are together on that hop and never before.
    const [a, b] = level.ghosts;
    for (let k = 0; k <= met.beats; k++) assert.equal(a.start + a.hop * k === b.start + b.hop * k, k === met.beats, name);
    assert.ok(met.at > min && met.at < max, name);
    assert.doesNotMatch(buriedHint(level, 0) + buriedHint(level, 1), /undefined|NaN/);
    return;
  }
  // Try every set of hops by walking it, separately from the solver.
  let wins = 0;
  const all = level.runs.reduce((sets, r) => sets.flatMap((s) => r.hops.map((h) => [...s, h])), [[]]);
  for (const set of all) {
    for (let k = 1; k <= 40; k++) if (set.every((h, i) => level.runs[i].start + h * k === level.treasure)) wins++;
  }
  assert.equal(wins, 1, `${name}: one answer`);
  const [answer] = solutions(level);
  const trap = level.runs[0].hops.some((h) => h !== answer.hops[0] && hopsToReach(level.runs[0].start, h, level.treasure));
  assert.ok(trap, `${name}: a first hop to think about`);
  level.runs.forEach((_, i) => {
    for (const asked of [0, 1]) assert.doesNotMatch(teamHint(level, answer.hops.slice(0, i), asked), /undefined|NaN|null/);
  });
}

test('every level has exactly one answer', () => {
  for (const { id } of WORLDS) {
    assert.equal(LEVELS[id].length, 6);
    LEVELS[id].forEach((level, i) => checkLevel(level, `${id} ${i + 1}`));
  }
});

test('so does every surprise level', () => {
  const random = seeded(11);
  for (const { id } of WORLDS) for (let i = 0; i < 300; i++) checkLevel(makeLevel(id, random), `${id} surprise ${i}`);
});

test('a ghost that cannot be matched gets that hint', () => {
  const level = LEVELS.first[1];
  assert.match(teamHint(level, [3]), /Erase a ghost/);
  assert.match(teamHint(level, [4]), /3 hops to go 6/);
});

test('stars', () => {
  assert.deepEqual([0, 1, 2, 3].map(starsFor), [3, 2, 2, 1]);
});
