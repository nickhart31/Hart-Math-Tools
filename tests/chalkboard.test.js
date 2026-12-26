import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { atLine, followTop } from '../site/equation-steps-v4/js/board/follow.js';
import { runsOf, schedule, sweep, writeTime } from '../site/equation-steps-v4/js/board/ink.js';
import { createReading } from '../site/equation-steps-v4/js/board/reading.js';
import { placeZoom } from '../site/equation-steps-v4/js/board/place.js';
import { along, glide, walkTime } from '../site/equation-steps-v4/js/board/walk.js';
import { ARMS, MOVE_TIME, movePose } from '../site/equation-steps-v4/js/board/moves.js';
import { strokeAt } from '../site/equation-steps-v4/js/board/strokes.js';
import { roll, tilt } from '../site/equation-steps-v4/js/board/swing.js';
import { createNotes } from '../site/equation-steps-v4/js/board/notes.js';

test('writing takes longer for more to write, up to a limit', () => {
  assert.equal(writeTime(0), 0);
  assert.ok(writeTime(3) < writeTime(10));
  assert.equal(writeTime(500), 1.6);
});

test('pieces are written one after another, with time to walk between them', () => {
  assert.deepEqual(schedule([1, 2, 1]), { at: [0, 1, 3], end: 4 });
  assert.deepEqual(schedule([1, 2], 5, 0.5), { at: [5.5, 7], end: 9 });
});

test('a piece with nothing to write takes no time and no walk', () => {
  assert.deepEqual(schedule([1, 0, 1], 0, 0.5), { at: [0.5, 1.5, 2], end: 3 });
  assert.deepEqual(schedule([], 2), { at: [], end: 2 });
});

test('notes start fresh for each problem, and the arrows go back to earlier ones', () => {
  const n = createNotes();
  assert.equal(n.current, null);
  assert.equal(n.start('x + 1 = 2'), 1);
  n.add('hello');
  assert.equal(n.start('x + 2 = 3'), 2);
  assert.deepEqual(n.current.entries, []);
  assert.ok(n.atNewest && !n.atOldest);
  n.back();
  n.back();
  assert.deepEqual([n.current.no, n.current.entries, n.atOldest], [1, ['hello'], true]);
  n.forward();
  n.forward();
  assert.equal(n.current.no, 2);
});

test('a new note brings the notes back to the newest problem', () => {
  const n = createNotes();
  n.start('a');
  n.start('b');
  n.back();
  n.add('hint');
  assert.equal(n.current.title, 'b');
  assert.deepEqual(n.current.entries, ['hint']);
});

test('only the last problems are kept, and their numbers go on', () => {
  const n = createNotes(3);
  for (let i = 1; i <= 5; i++) assert.equal(n.start(`p${i}`), i);
  while (!n.atOldest) n.back();
  assert.equal(n.current.no, 3);
});

// The board is meant to be shared, so it can't depend on the equations.
test('the board files import only each other and the helper characters', () => {
  const dir = new URL('../site/equation-steps-v4/js/board/', import.meta.url);
  for (const file of readdirSync(dir)) {
    for (const [, from] of readFileSync(new URL(file, dir), 'utf8').matchAll(/^import .* from '(.*)';/gm)) {
      assert.match(from, /^\.\/|characters\/js\/(characters|motion)\.js$/, `${file} imports ${from}`);
    }
  }
});

test('the board scrolls just far enough to show the line being written', () => {
  const view = { at: 0, view: 300, max: 1000 };
  assert.equal(followTop({ ...view, top: 100, bottom: 140 }), 0); // already in view
  assert.equal(followTop({ ...view, top: 400, bottom: 440 }), 156); // at the bottom, with room under it
  assert.equal(followTop({ ...view, at: 600, top: 400, bottom: 440 }), 384); // above the view
  assert.equal(followTop({ ...view, top: 400, bottom: 900 }), 384); // taller than the view: its start
  assert.equal(followTop({ ...view, top: 1290, bottom: 1300 }), 1000); // no further than the end
});

test('the student scrolling up starts a review, and scrolling back down ends it', () => {
  const r = createReading();
  r.touch(0);
  r.scrolled(10, false);
  assert.equal(r.reviewing, true);
  r.scrolled(200, false); // a flick, still going
  r.scrolled(400, true);
  assert.equal(r.reviewing, false);
});

test("the app's own scrolling never starts or ends a review", () => {
  const r = createReading();
  r.scrolled(1000, false);
  assert.equal(r.reviewing, false);
  r.touch(2000);
  r.scrolled(2010, false);
  r.scrolled(9000, true);
  assert.equal(r.reviewing, true);
});

test('a line written during a review is marked, and the view stays put', () => {
  const r = createReading();
  assert.equal(r.wrote(), true);
  assert.equal(r.newLine, false);
  r.touch(0);
  r.scrolled(1, false);
  assert.equal(r.wrote(), false);
  assert.equal(r.newLine, true);
  r.back();
  assert.deepEqual([r.reviewing, r.newLine, r.busy(2)], [false, false, false]);
});

test('the current line counts as in view when its end shows, or nearly', () => {
  assert.equal(atLine({ at: 100, view: 300, bottom: 390 }), true);
  assert.equal(atLine({ at: 100, view: 300, bottom: 420 }), true);
  assert.equal(atLine({ at: 100, view: 300, bottom: 500 }), false);
});

// Small writing needs 4.5:1. The board is a little lighter where the old chalk is smudged.
test('muted writing can still be read on the board', () => {
  const lum = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  for (const file of ['chalkboard.css', 'app.css']) {
    const css = readFileSync(new URL(`../site/equation-steps-v4/css/${file}`, import.meta.url), 'utf8');
    const rule = css.match(/^\.es-muted \{(.*)\}/m)[1];
    const colours = [...rule.matchAll(/(--[\w-]+): (#\w{6})/g)];
    assert.ok(colours.length > 3);
    for (const [, name, hex] of colours) {
      const ratio = (lum(hex) + 0.05) / (lum('#2c463a') + 0.05);
      assert.ok(ratio >= 4.5, `${name} is ${ratio.toFixed(2)}:1`);
    }
  }
});

test('a zoomed step opens beside its writing, and never leaves the window', () => {
  const step = { left: 50, right: 400, top: 200 };
  const win = { w: 1366, h: 768 };
  assert.deepEqual(placeZoom(step, { w: 600, h: 400 }, win), { left: 412, top: 200 }); // room beside it
  assert.deepEqual(placeZoom(step, { w: 1100, h: 700 }, win), { left: 254, top: 56 }); // moved in
  assert.deepEqual(placeZoom({ ...step, top: -90 }, { w: 600, h: 400 }, win), { left: 412, top: 12 }); // heading scrolled off
  assert.deepEqual(placeZoom(step, { w: 366, h: 820 }, { w: 390, h: 844 }), { left: 12, top: 12 }); // a phone
});

test('a helper walks through each point on time, and stops at the last', () => {
  // s is how big the helper is: smaller at the board than on the shelf.
  const trip = [{ x: 0, y: 50, s: 1, at: 100 }, { x: 40, y: 50, s: 1, at: 200 }, { x: 40, y: 50, s: 1, at: 250 }, { x: 40, y: 0, s: 0.7, at: 300 }];
  assert.deepEqual(along(trip, 0), { x: 0, y: 50, s: 1, walking: false });
  assert.deepEqual(along(trip, 150), { x: 20, y: 50, s: 1, walking: true });
  assert.deepEqual(along(trip, 225), { x: 40, y: 50, s: 1, walking: false }); // picking up the chalk
  assert.deepEqual(along(trip, 275), { x: 40, y: 25, s: 0.85, walking: false }); // up to the board
  assert.deepEqual(along(trip, 999), { x: 40, y: 0, s: 0.7, walking: false });
  assert.equal(walkTime(0), 0);
  assert.equal(walkTime(-5000), 0.8); // never a long wait
});

test('the newest line can have more room left under it', () => {
  const line = { at: 0, view: 300, max: 1000, top: 400, bottom: 440 };
  assert.equal(followTop({ ...line, under: 100 }), 240);
});

test('the helpers\' moves are short, start and end standing still, and only celebrating has stars', () => {
  for (const arms of Object.values(ARMS)) {
    for (const name of ['wave', 'cheer', 'nod', 'party']) {
      assert.ok(MOVE_TIME[name] < 2.5, name);
      for (const t of [0, MOVE_TIME[name] - 1e-6]) {
        const pose = movePose(name, t, arms);
        assert.ok(Math.abs(pose.y) < 0.1 && Math.abs(pose.squash - 1) < 0.01 && Math.abs(pose.lean) < 0.1, `${name} at ${t}`);
        for (const degrees of Object.values(pose.arms)) assert.ok(Math.abs(degrees) < 0.1, `${name} at ${t}`);
      }
      assert.equal(movePose(name, MOVE_TIME[name], arms), null);
      assert.equal(movePose(name, 0.4, arms).stars > 0, name === 'party');
    }
    assert.ok(movePose('cheer', 0.37, arms).y > 25, 'off the ground');
    assert.equal(movePose('nod', 0.3, arms).y, 0, 'no jump after a wrong pick');
  }
});

test('a hand writes with strokes up and down, lifts between them, and stays by the line', () => {
  const at = Array.from({ length: 200 }, (_, i) => strokeAt('7x + 14', 0.6, i / 200));
  assert.ok(at.every(({ x, y, lift }) => Math.abs(x) <= 1 && Math.abs(y) <= 1 && lift >= 0 && lift <= 1));
  assert.ok(Math.min(...at.map((p) => p.y)) < -0.7 && Math.max(...at.map((p) => p.y)) > 0.7);
  const lifts = at.filter((p, i) => p.lift > 0 && !(at[i - 1]?.lift > 0)).length;
  assert.equal(lifts, 3); // one for each stroke, about four a second
  for (const f of [0, 1]) assert.deepEqual(strokeAt('7x', 0.3, f), { x: 0, y: 0, lift: 0 });
  assert.deepEqual(strokeAt('', 0.3, 0.5), { x: 0, y: 0, lift: 0 });
  // It never jumps: nothing moves far between two moments.
  for (let i = 2; i < at.length - 1; i++) assert.ok(Math.hypot(at[i].x - at[i - 1].x, at[i].y - at[i - 1].y) < 0.5, `at ${i}`);
});

test('the swing catches up and settles without a wobble, however slow the frames are', () => {
  for (const dt of [1 / 60, 0.1]) {
    let at = { x: 0, v: 0 };
    let furthest = 0;
    for (let t = 0; t < 3; t += dt) { at = roll(at, 400, dt); furthest = Math.max(furthest, at.x); }
    assert.ok(furthest < 415, `swings past by ${furthest - 400}`);
    assert.ok(Math.abs(at.x - 400) < 1, 'and stops over the plank');
  }
  assert.equal(Math.abs(tilt(0, 200)), 0);
  assert.ok(tilt(60, 200) < 0 && tilt(-60, 200) > 0, 'leans in toward the pulley');
  assert.ok(Math.abs(tilt(900, 10)) <= 2);
});

test('Beta writes a line in one glide at a steady speed, then swings back for the next', () => {
  const box = (left, right, top, bottom = top + 30) => ({ left, right, top, bottom });
  // Two sides with an = between them, one of them a tall fraction, then a line under it.
  const boxes = [box(100, 200, 0), box(220, 240, 0), box(260, 400, -20, 50), box(150, 400, 90)];
  assert.deepEqual(runsOf(boxes).map((r) => [r.items, r.left, r.right]), [[[0, 1, 2], 100, 400], [[3], 150, 400]]);
  const { runs, at, lasts, end } = sweep(boxes, [0.5, 0.2, 0.8, 1], 0.6);
  assert.equal(runs[0].start, 0.6);
  assert.ok(Math.abs(runs[0].end - 2.1) < 1e-9, 'a line takes as long as its pieces');
  for (const i of [0, 1, 2]) {
    assert.ok(Math.abs((boxes[i].right - boxes[i].left) / lasts[i] - 200) < 1e-6, 'the same speed all the way');
    assert.ok(Math.abs(at[i] - (0.6 + (boxes[i].left - 100) / 200)) < 1e-9);
  }
  const back = runs[1].start - runs[0].end;
  assert.ok(back > 0.45 && back <= 0.9, `${back}s to swing back`);
  assert.equal(end, runs[1].end);
  // One side above the other, as on phones, is two lines.
  assert.equal(runsOf([box(100, 200, 0), box(100, 200, 40)]).length, 2);
});

test('a swing back starts and ends at the speed of the writing, with no jolt', () => {
  const x = (f) => glide(400, 200, 150, 250, 0.5, f);
  assert.ok(Math.abs(x(0) - 400) < 1e-9 && Math.abs(x(1) - 150) < 1e-9);
  assert.ok(Math.abs((x(1e-5) - x(0)) / 0.5e-5 - 200) < 1, 'still going right at first');
  assert.ok(Math.abs((x(1) - x(1 - 1e-5)) / 0.5e-5 - 250) < 1, 'already going right at the end');
  for (let f = 0; f <= 1; f += 0.01) assert.ok(x(f) < 417 && x(f) > 133, `only a little past the ends, at ${f}`);
});
