import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  entry, percentOf, statusOf, addProblem, addPoints, resetIds, loadProgress, saveProgress, updateProgress,
} from '../site/integer-subtraction/js/lib/progress.js';
import { cleanSettings, DEFAULTS, loadSettings, saveSettings } from '../site/integer-subtraction/js/lib/settings.js';
import { MODULES, scoreIds } from '../site/integer-subtraction/js/lib/modules.js';
import { show, term, parseAnswer } from '../site/integer-subtraction/js/lib/format.js';

function memoryStorage() {
  const items = new Map();
  return { getItem: (k) => (items.has(k) ? items.get(k) : null), setItem: (k, v) => items.set(k, String(v)) };
}

test('status: not started, in progress, proficient, master', () => {
  assert.equal(statusOf({ count: 0, points: 0 }), 'not-started');
  assert.equal(statusOf({ count: 14, points: 14 }), 'in-progress'); // 100% but under 15 problems
  assert.equal(statusOf({ count: 15, points: 12 }), 'in-progress'); // exactly 80% is not over 80%
  assert.equal(statusOf({ count: 15, points: 12.5 }), 'proficient');
  assert.equal(statusOf({ count: 39, points: 39 }), 'proficient'); // 100% but under 40 problems
  assert.equal(statusOf({ count: 40, points: 38 }), 'master'); // exactly 95%
  assert.equal(statusOf({ count: 40, points: 37.9 }), 'proficient');
});

test('scores add up every problem, and resets clear only the ids given', () => {
  let data = {};
  data = addProblem(data, 'full-problem', 0); // wrong on the first try
  data = addPoints(data, 'full-problem', 0.5); // right on the second
  data = addProblem(data, 'full-problem', 1);
  data = addProblem(data, 'word-problems:easy', 1);
  assert.deepEqual(entry(data, 'full-problem'), { count: 2, points: 1.5 });
  assert.equal(percentOf(entry(data, 'full-problem')), 75);
  assert.equal(percentOf(entry(data, 'learn')), null);
  data = resetIds(data, ['full-problem']);
  assert.deepEqual(entry(data, 'full-problem'), { count: 0, points: 0 });
  assert.deepEqual(entry(data, 'word-problems:easy'), { count: 1, points: 1 });
});

test('progress is saved and loaded, and bad saved data is ignored', () => {
  const storage = memoryStorage();
  assert.deepEqual(loadProgress(storage), {});
  updateProgress((d) => addProblem(d, 'place', 1), storage);
  assert.deepEqual(entry(loadProgress(storage), 'place'), { count: 1, points: 1 });
  storage.setItem('is-progress', 'not json');
  assert.deepEqual(loadProgress(storage), {});
  saveProgress({ place: { count: 'x' } }, storage);
  assert.deepEqual(entry(loadProgress(storage), 'place'), { count: 0, points: 0 });
});

test('settings fall back to the defaults, and keep known values', () => {
  assert.deepEqual(cleanSettings(null), cleanSettings(DEFAULTS));
  const s = cleanSettings({ full: { numberSize: 7, problemTypes: ['nope'], steps: { sign: false } }, basicRange: 10, wordLevels: ['hard'] });
  assert.equal(s.full.numberSize, 20);
  assert.equal(s.full.problemTypes.length, 4);
  assert.deepEqual(s.full.steps, { compare: true, sign: false, sum: true });
  assert.equal(s.basicRange, 10);
  assert.deepEqual(s.wordLevels, ['hard']);
  const storage = memoryStorage();
  saveSettings({ ...DEFAULTS, basicRange: 5 }, storage);
  assert.equal(loadSettings(storage).basicRange, 5);
});

test('modules 0 to 7, with a score for each word problem level', () => {
  assert.deepEqual(MODULES.map((m) => m.number), [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(scoreIds(MODULES[6]), ['word-problems:easy', 'word-problems:medium', 'word-problems:hard']);
  assert.deepEqual(scoreIds(MODULES[5]), ['full-problem']);
});

test('numbers are shown with a true minus and parentheses by setting', () => {
  assert.equal(show(-5), '−5');
  assert.equal(term(-5), '(−5)');
  assert.equal(term(5, 'all'), '(5)');
  assert.equal(term(-5, 'none'), '−5');
  assert.equal(parseAnswer(' −12 '), -12);
  assert.equal(parseAnswer('+9'), 9);
  assert.equal(parseAnswer('4.5'), null);
});

test('modules 1 to 4 problems stay within the number range', async () => {
  globalThis.localStorage = memoryStorage();
  const { subtractionWithin, numberWithin } = await import('../site/integer-subtraction/js/shared/problems.js');
  for (const range of [5, 10, 15, 20]) {
    let p; let n;
    for (let i = 0; i < 200; i++) {
      p = subtractionWithin(range, p);
      for (const v of [p.a, p.b, p.difference]) assert.ok(Math.abs(v) <= range);
      const before = n;
      n = numberWithin(range, n);
      assert.ok(Math.abs(n) <= range && n !== before);
    }
  }
  delete globalThis.localStorage;
});
