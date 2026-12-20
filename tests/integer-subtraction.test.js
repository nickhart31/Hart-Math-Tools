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

test('word problems: the answer is a − b, the right meaning and subtraction are marked, the text reads cleanly', async () => {
  const { wordProblem, missingNumberStory, LEVELS, SETTING_IDS } = await import('../site/integer-subtraction/js/lib/word-problems.js');
  let seed = 42;
  const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const seen = new Set();
  const signs = new Set();
  const minus = (n) => (n < 0 ? `−${-n}` : String(n));
  for (const level of LEVELS) {
    let previous;
    for (let i = 0; i < 400; i++) {
      const p = wordProblem(level, { rng, avoid: previous?.setting });
      assert.notEqual(p.setting, previous?.setting);
      previous = p;
      seen.add(p.setting);
      signs.add(Math.sign(p.answer));
      assert.equal(p.answer, p.a - p.b);
      assert.equal(p.meaning.options.length, 3);
      const meant = p.meaning.options[p.meaning.index];
      assert.ok(p.explain.includes(meant));
      if (level === 'hard') {
        const paren = (n) => (n < 0 ? `(${minus(n)})` : minus(n));
        assert.equal(p.expression.options[p.expression.index], `${paren(p.a)} − ${paren(p.b)}`);
      } else {
        assert.equal(p.expression, undefined);
      }
      assert.equal(p.showExpression, level === 'easy');
      for (const text of [p.story, p.question, p.explain, ...p.meaning.options]) {
        assert.doesNotMatch(text, /undefined|NaN|\.\.|\s-\d|\$-/, text);
      }
    }
  }
  assert.deepEqual([...seen].sort(), [...SETTING_IDS].sort());
  assert.deepEqual([...signs].sort(), [-1, 0, 1]);
  for (let i = 0; i < 300; i++) {
    const s = missingNumberStory(10, { rng });
    const values = s.equation.map((t) => (t === '☐' ? s.answer : Number(t.replace(/[()]/g, '').replace('−', '-'))));
    assert.equal(values[0] - values[1], values[2], JSON.stringify(s));
    assert.equal(s.equation.filter((t) => t === '☐').length, 1);
    assert.doesNotMatch(`${s.story} ${s.question}`, /undefined|NaN|\.\./);
  }
});

test('missing number equations are true and stay within the range', async () => {
  const { missingNumberEquation } = await import('../site/integer-subtraction/js/lib/missing-number.js');
  let previous;
  for (const max of [5, 10, 20]) {
    for (let i = 0; i < 300; i++) {
      const e = missingNumberEquation(max, { previous });
      previous = e;
      assert.equal(e.a - e.b, e.c);
      for (const v of [e.a, e.b, e.c]) assert.ok(Math.abs(v) <= max);
      assert.equal(e.answer, e.slot === 'first' ? e.a : e.b);
      assert.ok(e.hint.includes('☐') && e.explain.includes('Check'));
    }
  }
});

test('the Learn quiz: different words, one right choice each, and 100% to pass with no carry-over', async () => {
  const { vocabularyQuiz, VOCABULARY } = await import('../site/integer-subtraction/js/lib/vocabulary.js');
  const { recordQuiz, quizOf, quizStatus } = await import('../site/integer-subtraction/js/lib/progress.js');
  for (let n = 0; n < 50; n++) {
    const quiz = vocabularyQuiz(6);
    assert.equal(quiz.length, 6);
    assert.equal(new Set(quiz.map((q) => q.prompt)).size, 6);
    for (const q of quiz) {
      assert.equal(new Set(q.options).size, 4);
      const word = VOCABULARY.find((w) => w.term === q.prompt || w.definition === q.prompt);
      assert.equal(q.options[q.index], q.kind === 'word' ? word.term : word.definition);
    }
  }
  let data = {};
  assert.equal(quizStatus(quizOf(data, 'learn')), 'not-started');
  data = recordQuiz(data, 'learn', 83);
  assert.deepEqual(quizOf(data, 'learn'), { attempts: 1, last: 83, passed: false });
  assert.equal(quizStatus(quizOf(data, 'learn')), 'not-passed');
  data = recordQuiz(data, 'learn', 100);
  data = recordQuiz(data, 'learn', 50); // a later lower attempt doesn't undo the pass
  assert.deepEqual(quizOf(data, 'learn'), { attempts: 3, last: 50, passed: true });
  assert.equal(quizStatus(quizOf(data, 'learn')), 'passed');
});

test('word problems give number line tags and a scale', async () => {
  const { wordProblem, LEVELS } = await import('../site/integer-subtraction/js/lib/word-problems.js');
  for (const level of LEVELS) {
    for (let i = 0; i < 200; i++) {
      const p = wordProblem(level);
      assert.equal(p.tags.length, 2);
      assert.ok(p.tags.every((t) => typeof t === 'string' && t.length > 0));
      assert.ok(Number.isInteger(p.a / p.scale) && Number.isInteger(p.b / p.scale));
      if (p.expression) {
        assert.deepEqual(p.expression.pairs[p.expression.index], [p.a, p.b]);
        assert.equal(p.expression.pairs.filter((x) => x === null).length, 1);
      }
    }
  }
});
