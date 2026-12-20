import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PHRASES, JUMP_TIME, jumpHeight, jumpPose, walkPose, cloudPath, speechPath, thoughtTrail, holdTime, pickPhrase,
} from '../site/characters/js/motion.js';
import { CHARACTERS, characterSvg, findCharacter } from '../site/characters/js/characters.js';

test('the phrases Hart asked for are there', () => {
  for (const p of ['Great!', 'Awesome!', 'Let me help you!']) assert.ok(PHRASES.includes(p));
});

test('a jump starts and ends on the floor and peaks halfway', () => {
  assert.equal(jumpHeight(0, 0.5, 80), 0);
  assert.equal(jumpHeight(0.5, 0.5, 80), 0);
  assert.equal(jumpHeight(0.25, 0.5, 80), 80);
  assert.equal(jumpPose(0, 80).y, 0);
  assert.ok(jumpPose(0.05, 80).squash < 1, 'crouches before take-off');
  assert.ok(jumpPose(0.3, 80).air);
  assert.equal(jumpPose(JUMP_TIME + 0.01, 80).done, true);
});

test('walking swings the legs both ways', () => {
  assert.ok(walkPose(Math.PI / 2).leg > 20);
  assert.ok(walkPose(-Math.PI / 2).leg < -20);
  assert.ok(walkPose(Math.PI / 2).arm < 0);
});

test('bubble outlines are closed paths that fit their box', () => {
  for (const [w, h] of [[120, 60], [260, 110]]) {
    const d = cloudPath(w, h, 6);
    assert.match(d, /^M[\d.]+,[\d.]+( A[^A]+)+ Z$/);
    const nums = d.match(/-?[\d.]+/g).map(Number);
    assert.ok(nums.every((n) => n >= 0 && n <= Math.max(w, h)));
    assert.ok((d.match(/A/g) || []).length >= 8);
  }
  const s = speechPath(200, 60, 90, 100, 30);
  assert.match(s, /L100,90/, 'the tail points at the tip');
  assert.ok(s.endsWith('Z'));
  const dots = thoughtTrail(100, 80, 120, 130);
  assert.equal(dots.length, 3);
  assert.ok(dots[0].r > dots[2].r, 'dots get smaller toward the head');
});

test('longer phrases stay up longer, up to a limit', () => {
  assert.ok(holdTime('Let me help you!') > holdTime('Great!'));
  assert.ok(holdTime('x'.repeat(200)) <= 4.5);
});

test('a picked phrase is never the last one', () => {
  for (let i = 0; i < 50; i++) assert.notEqual(pickPhrase('Great!'), 'Great!');
});

test('each character draws every moving part', () => {
  assert.deepEqual(CHARACTERS.map((c) => c.symbol), ['Δ', 'ε', 'β']);
  for (const ch of CHARACTERS) {
    const svg = characterSvg(ch);
    for (const part of ['inner', 'shadow', 'leg-front', 'leg-back', 'arm-front', 'arm-back', 'eyes', 'mouth-open', 'mouth-closed', 'pupil']) {
      assert.ok(svg.includes(`data-part="${part}"`), `${ch.name} has ${part}`);
    }
    assert.ok(['arm-front', 'arm-back'].includes(ch.waveArm));
  }
  assert.equal(findCharacter('beta').name, 'Beta');
  assert.equal(findCharacter('nobody').name, 'Delta');
});
