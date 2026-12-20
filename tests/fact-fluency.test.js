import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  OP_IDS, MODES, modeById, solve, factNumbers, pickMissing, makeProblem, equationParts, factText, parseAnswer, show, term,
} from '../site/fact-fluency/js/lib/facts.js';
import {
  cleanSettings, DEFAULTS, loadSettings, saveSettings, loadScores, recordAnswer, resetScores, totalOf, accuracy, cleanScores,
} from '../site/fact-fluency/js/lib/store.js';

function memoryStorage() {
  const items = new Map();
  return { getItem: (k) => (items.has(k) ? items.get(k) : null), setItem: (k, v) => items.set(k, String(v)) };
}

// A seeded random number generator, so the sweeps below are repeatable.
function seeded(seed = 1) {
  let s = seed;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}

test('modes: each operation, the two pairs, then all four', () => {
  assert.deepEqual(MODES.map((m) => m.id), ['add', 'sub', 'mul', 'div', 'add-sub', 'mul-div', 'all']);
  assert.deepEqual(modeById('mul-div').ops, ['mul', 'div']);
  assert.deepEqual(modeById('all').ops, OP_IDS);
  assert.equal(modeById('nonsense').id, 'add');
});

test('positive only: + and − stay 1 to 49 and subtraction never goes below 0', () => {
  const rng = seeded(3);
  for (let i = 0; i < 3000; i += 1) {
    for (const op of ['add', 'sub']) {
      const [a, b] = factNumbers(op, { negatives: false }, rng);
      for (const n of [a, b]) assert.ok(n >= 1 && n <= 49, `${op} ${n}`);
      if (op === 'sub') assert.ok(a - b >= 0);
    }
  }
});

test('× and ÷: factors stay within the setting and division is always whole', () => {
  for (const factorMax of [12, 25]) {
    const rng = seeded(factorMax);
    let biggest = 0;
    for (let i = 0; i < 3000; i += 1) {
      const [x, y] = factNumbers('mul', { factorMax }, rng);
      assert.ok(x >= 1 && x <= factorMax && y >= 1 && y <= factorMax);
      biggest = Math.max(biggest, x, y);
      const [a, b] = factNumbers('div', { factorMax }, rng);
      const q = a / b;
      assert.ok(Number.isInteger(q) && q >= 1 && q <= factorMax && b <= factorMax);
    }
    assert.equal(biggest, factorMax);
  }
});

test('negatives: either number, both or neither can be negative', () => {
  for (const op of OP_IDS) {
    const rng = seeded(7);
    const seen = new Set();
    for (let i = 0; i < 500; i += 1) {
      const [a, b] = factNumbers(op, { negatives: true, factorMax: 12 }, rng);
      seen.add(`${a < 0}${b < 0}`);
      const size = op === 'add' || op === 'sub' ? 49 : 144;
      assert.ok(Math.abs(a) >= 1 && Math.abs(a) <= size && Math.abs(b) >= 1);
      if (op === 'div') assert.ok(Number.isInteger(a / b));
    }
    assert.equal(seen.size, 4, op);
  }
});

test('missing numbers: off asks for the answer; all hides the first or second number', () => {
  const rng = seeded(11);
  const seen = { off: new Set(), some: new Set(), all: new Set() };
  for (let i = 0; i < 200; i += 1) for (const m of Object.keys(seen)) seen[m].add(pickMissing(m, rng));
  assert.deepEqual([...seen.off], ['result']);
  assert.deepEqual([...seen.all].sort(), ['first', 'second']);
  assert.deepEqual([...seen.some].sort(), ['first', 'result', 'second']);
});

test('a problem\'s answer is the hidden number, and the fact checks out', () => {
  const rng = seeded(5);
  for (let i = 0; i < 2000; i += 1) {
    const op = OP_IDS[i % 4];
    const p = makeProblem(op, { negatives: i % 2 === 0, factorMax: 25, missing: 'some' }, rng);
    assert.equal(solve(op, p.a, p.b), p.c);
    assert.equal(p.answer, { first: p.a, second: p.b, result: p.c }[p.missing]);
  }
  const p = { op: 'mul', a: 7, b: 8, c: 56, missing: 'first' };
  assert.deepEqual(equationParts(p), ['☐', '×', '8', '56']);
  assert.deepEqual(equationParts({ op: 'sub', a: 6, b: -4, c: 10, missing: 'result' }), ['6', '−', '(−4)', '☐']);
  assert.equal(factText({ op: 'div', a: -56, b: 7, c: -8 }), '(−56) ÷ 7 = −8');
});

test('the same fact never comes twice in a row', () => {
  const settings = { factorMax: 12 };
  let previous = null;
  const rng = seeded(9);
  for (let i = 0; i < 500; i += 1) {
    const p = makeProblem('mul', settings, rng, previous);
    if (previous) assert.ok(!(p.a === previous.a && p.b === previous.b));
    previous = p;
  }
});

test('formatting and typed answers', () => {
  assert.equal(show(-5), '−5');
  assert.equal(term(-5), '(−5)');
  assert.equal(term(5), '5');
  assert.equal(parseAnswer(' −12 '), -12);
  assert.equal(parseAnswer('-3'), -3);
  assert.equal(parseAnswer('+4'), 4);
  assert.equal(parseAnswer('4.5'), null);
  assert.equal(parseAnswer(''), null);
});

test('settings: defaults, cleaning and saving', () => {
  assert.deepEqual(cleanSettings(null), { ...DEFAULTS });
  assert.deepEqual(cleanSettings({ negatives: 'yes', factorMax: 20, missing: 'x' }), { ...DEFAULTS });
  const storage = memoryStorage();
  saveSettings({ negatives: true, factorMax: 25, missing: 'all' }, storage);
  assert.deepEqual(loadSettings(storage), { negatives: true, factorMax: 25, missing: 'all' });
  storage.setItem('ff-settings', '{broken');
  assert.deepEqual(loadSettings(storage), { ...DEFAULTS });
});

test('scores: each operation counts on its own, with a total and accuracy', () => {
  const storage = memoryStorage();
  recordAnswer('add', true, storage);
  recordAnswer('add', false, storage);
  recordAnswer('mul', true, storage);
  recordAnswer('div', true, storage);
  const scores = loadScores(storage);
  assert.deepEqual(scores.add, { done: 2, right: 1 });
  assert.deepEqual(scores.sub, { done: 0, right: 0 });
  assert.deepEqual(totalOf(scores), { done: 4, right: 3 });
  assert.deepEqual(totalOf(scores, ['mul', 'div']), { done: 2, right: 2 });
  assert.equal(accuracy(totalOf(scores)), 75);
  assert.equal(accuracy({ done: 0, right: 0 }), null);
  assert.equal(accuracy({ done: 300, right: 299 }), 99); // never rounds up to 100
  assert.equal(accuracy({ done: 300, right: 1 }), 1); // never rounds down to 0
  resetScores(['add'], storage);
  assert.deepEqual(loadScores(storage).add, { done: 0, right: 0 });
  assert.deepEqual(loadScores(storage).mul, { done: 1, right: 1 });
  resetScores(undefined, storage);
  assert.deepEqual(totalOf(loadScores(storage)), { done: 0, right: 0 });
  assert.deepEqual(cleanScores({ add: { done: 2, right: 5 } }).add, { done: 2, right: 2 });
});
