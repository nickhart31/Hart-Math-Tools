import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { followTop } from '../site/equation-steps-v4/js/board/follow.js';
import { schedule, writeTime } from '../site/equation-steps-v4/js/board/ink.js';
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
      assert.match(from, /^\.\/|characters\/js\/characters\.js$/, `${file} imports ${from}`);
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
