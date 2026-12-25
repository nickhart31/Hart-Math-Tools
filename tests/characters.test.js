import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PHRASES, JUMP_TIME, jumpHeight, phraseMood, idleBounce, jumpPose, walkPose, cloudPath, speechPath, thoughtTrail, holdTime, pickPhrase,
} from '../site/characters/js/motion.js';
import {
  CHARACTERS, EXPRESSIONS, EPSILON_HAIR, DEFAULT_HAIR, CARROT, bitePose, carrotArm, carrotHold, characterSvg, findCharacter,
} from '../site/characters/js/characters.js';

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
    for (const part of ['inner', 'shadow', 'leg-front', 'leg-back', 'arm-front', 'arm-back', 'arm-think', 'eyes', 'mouth-talk', 'pupil']) {
      assert.ok(svg.includes(`data-part="${part}"`), `${ch.name} has ${part}`);
    }
    for (const expr of EXPRESSIONS) assert.ok(svg.includes(`data-expr="${expr}"`), `${ch.name} has a ${expr} face`);
    assert.ok(ch.catchphrase.length > 0);
    assert.ok(ch.bounce > 0 && ch.voice > 0);
    assert.ok(['arm-front', 'arm-back'].includes(ch.waveArm));
  }
  assert.equal(findCharacter('beta').name, 'Beta');
  assert.equal(findCharacter('nobody').name, 'Delta');
});

test('thinking and slip-up phrases bring the matching face', () => {
  assert.equal(phraseMood("Hmm… let's think."), 'think');
  assert.equal(phraseMood('Oops!'), 'oops');
  assert.equal(phraseMood('Try that one again!'), 'oops');
  assert.equal(phraseMood('Great!'), null);
});

test('the idle bounce stops with calm motion and is bigger for a bouncier character', () => {
  assert.deepEqual(idleBounce(0.5, 1.5, true), { y: 0, squash: 1 });
  assert.ok(idleBounce(0.5, 1.5).y > idleBounce(0.5, 1).y);
});

test('Epsilon carries every hairstyle, with only the default showing', () => {
  const svg = characterSvg(findCharacter('epsilon'));
  assert.ok(EPSILON_HAIR.length >= 3);
  assert.ok(EPSILON_HAIR.some((h) => h.id === DEFAULT_HAIR));
  for (const h of EPSILON_HAIR) {
    const tag = svg.match(new RegExp(`<g data-hair="${h.id}"[^>]*>`))[0];
    assert.equal(tag.includes('display:none'), h.id !== DEFAULT_HAIR, h.id);
  }
  assert.ok(!characterSvg(findCharacter('beta')).includes('data-hair'));
});

test('Epsilon holds a carrot and has an arm for bringing it to the mouth', () => {
  const svg = characterSvg(findCharacter('epsilon'));
  assert.match(svg, /data-part="arm-back"[^>]*>[\s\S]*#ff7a00/);
  assert.match(svg, /data-part="arm-bite" style="display:none"/);
  assert.match(svg, /data-part="crumbs"/);
  for (const id of ['delta', 'beta']) assert.ok(!findCharacter(id).carrot);
});

test('every bite brings the shorter carrot right to the mouth', () => {
  const [mx, my] = CARROT.mouth;
  for (let bites = 0; bites < CARROT.bites; bites++) {
    const { tip } = carrotHold(bitePose(bites), bites);
    assert.ok(Math.hypot(tip[0] - mx, tip[1] - my) < 4, `bite ${bites} misses by too much`);
  }
});

test('a bitten carrot shows its cut end and fewer ridges', () => {
  const line = { color: '#f07f2a', line: '#7a3510' };
  assert.doesNotMatch(carrotArm(CARROT.rest, 0, line), /#ffd39a/);
  assert.match(carrotArm(CARROT.rest, 2, line), /#ffd39a/);
});

test('v4 Equation Steps draws Delta and Beta its own way, and every other page keeps the first drawing', () => {
  const [delta, , beta] = CHARACTERS;
  for (const [ch, look] of [[delta, 'coach'], [beta, 'chalk']]) {
    const first = characterSvg(ch);
    const second = characterSvg(ch, look);
    assert.notEqual(first, second, ch.name);
    for (const part of ['leg-front', 'leg-back', 'arm-front', 'arm-back', 'arm-think']) {
      assert.equal(second.split(`data-part="${part}"`).length, 2, `${ch.name} has one ${part}`);
    }
  }
  // The clipboard's arm is in front of Delta's body.
  const order = (svg) => svg.indexOf('data-part="arm-back"') > svg.indexOf('data-part="body"');
  assert.equal(order(characterSvg(delta)), false);
  assert.equal(order(characterSvg(delta, 'coach')), true);
});
