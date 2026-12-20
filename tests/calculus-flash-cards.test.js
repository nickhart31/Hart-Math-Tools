import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  DERIVATIVES, INTEGRALS, RULES, ALL_CARDS, LEVEL_OF, cardById, cleanSettings, deckCards, choicesFor, shuffle,
} from '../site/calculus-flash-cards/js/lib/cards.js';
import {
  newSession, currentCardId, isDone, answer, stats, missedList, isValidSession,
} from '../site/calculus-flash-cards/js/lib/session.js';

// The page loads KaTeX as a plain script; load the same file here (the repo's .js files are ES modules,
// so it can't be require()d).
function loadKatex() {
  const source = readFileSync(new URL('../site/calculus-flash-cards/vendor/katex/katex.min.js', import.meta.url), 'utf8');
  const module = { exports: {} };
  new Function('module', 'exports', source)(module, module.exports);
  return module.exports.default || module.exports;
}
const katex = loadKatex();

function seeded(seed = 1) {
  let s = seed;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}

test('the deck has every pair from the table, both ways', () => {
  assert.equal(DERIVATIVES.length, 16);
  assert.equal(INTEGRALS.length, 20);
  assert.equal(RULES.length, 6);
  assert.equal(ALL_CARDS.length, 84);
  assert.equal(new Set(ALL_CARDS.map((c) => c.id)).size, 84);
  assert.equal(cardById('d-sin:f').answer, '\\cos x');
  assert.equal(cardById('d-sin:r').answer, '\\sin x');
  assert.equal(cardById('r-product:r').answer, 'Product rule');
});

test('every card has an answer and at least three different wrong answers', () => {
  for (const card of ALL_CARDS) {
    const wrong = new Set(card.wrong);
    assert.ok(!wrong.has(card.answer), `${card.id} lists its answer as wrong`);
    assert.ok(wrong.size >= 3, `${card.id} needs three wrong answers`);
    assert.equal(wrong.size, card.wrong.length, `${card.id} repeats a wrong answer`);
  }
});

test('every integral answer ends in + c, and its wrong answers keep the + c except one on purpose', () => {
  for (const card of ALL_CARDS.filter((c) => c.group === 'integ' && c.dir === 'forward')) {
    assert.match(card.answer, /\+ c$/, card.id);
    const noC = card.wrong.filter((w) => !/\+ c$/.test(w));
    assert.ok(noC.length <= 1, `${card.id}: at most one "forgot + c" choice`);
    for (const w of noC) assert.equal(`${w} + c`, card.answer, `${card.id}: the no + c choice is the answer without it`);
  }
});

test('all the math renders with KaTeX', () => {
  const all = ALL_CARDS.flatMap((c) => [c.tex, c.identity, c.note, ...(c.textAnswers ? [] : [c.answer, ...c.wrong])]).filter(Boolean);
  for (const source of all) {
    assert.doesNotThrow(() => katex.renderToString(source, { throwOnError: true }), source);
  }
});

test('choices: four, the answer among them, no repeats', () => {
  const rng = seeded(7);
  for (let k = 0; k < 20; k += 1) {
    for (const card of ALL_CARDS) {
      const choices = choicesFor(card, rng);
      assert.equal(choices.length, 4);
      assert.equal(new Set(choices).size, 4);
      assert.ok(choices.includes(card.answer));
    }
  }
});

test('every pair has a level, and every card is in exactly one topic and level', () => {
  const ids = [...DERIVATIVES, ...INTEGRALS, ...RULES].map((p) => p.id);
  assert.deepEqual(Object.keys(LEVEL_OF).sort(), [...ids].sort());
  for (const card of ALL_CARDS) {
    assert.ok(['deriv', 'integ'].includes(card.topic), card.id);
    assert.ok(['easy', 'medium', 'hard'].includes(card.level), card.id);
  }
  assert.equal(cardById('r-parts:f').topic, 'integ');
  assert.equal(cardById('r-chain:f').topic, 'deriv');
});

test('deck choice: topic, difficulty and direction', () => {
  const size = (topic, level, direction = 'both') => deckCards({ topic, level, direction }).length;
  // Derivatives: 5 + 2 rules easy, 6 + 2 rules medium, 5 + 1 rule hard. Integrals: 5, 7 + by parts, 8.
  assert.deepEqual(['easy', 'medium', 'hard', 'all'].map((l) => size('deriv', l)), [14, 16, 12, 42]);
  assert.deepEqual(['easy', 'medium', 'hard', 'all'].map((l) => size('integ', l)), [10, 16, 16, 42]);
  assert.deepEqual(['easy', 'medium', 'hard', 'all'].map((l) => size('both', l)), [24, 32, 28, 84]);
  assert.equal(size('deriv', 'easy', 'forward'), 7);
  assert.equal(size('integ', 'hard', 'reverse'), 8);
  for (const topic of ['deriv', 'integ']) {
    for (const level of ['easy', 'medium', 'hard']) {
      for (const card of deckCards({ topic, level, direction: 'both' })) {
        assert.equal(card.topic, topic);
        assert.equal(card.level, level);
      }
    }
  }
  assert.equal(cleanSettings({ topic: 'both' }).topic, 'both');
  assert.deepEqual(cleanSettings({ topic: 'integ', level: 'hard', direction: 'reverse' }), { topic: 'integ', level: 'hard', direction: 'reverse' });
  assert.deepEqual(cleanSettings({ groups: ['rules'], direction: 'sideways' }), { topic: 'deriv', level: 'easy', direction: 'both' });
  assert.deepEqual(cleanSettings(null), { topic: 'deriv', level: 'easy', direction: 'both' });
});

test('shuffle keeps every card', () => {
  const ids = ALL_CARDS.map((c) => c.id);
  assert.deepEqual([...shuffle(ids, seeded(3))].sort(), [...ids].sort());
});

test('a perfect run: one round, 100%', () => {
  let s = newSession({}, ['a', 'b', 'c'], seeded(1), 0);
  assert.equal(stats(s).left, 3);
  while (!isDone(s)) s = answer(s, true, seeded(2), 5000);
  const st = stats(s);
  assert.deepEqual([st.answered, st.left, st.accuracy, st.round, st.firstTryPct, st.bestStreak], [3, 0, 100, 1, 100, 3]);
  assert.equal(s.finishedAt, 5000);
  assert.deepEqual(missedList(s), []);
});

test('missed cards are dealt again until every one is right', () => {
  const rng = seeded(4);
  let s = newSession({}, ['a', 'b', 'c', 'd'], rng);
  const missOnce = new Set(['b', 'd']);
  const missTwice = new Set(['d']);
  const seen = {};
  while (!isDone(s)) {
    const id = currentCardId(s);
    seen[id] = (seen[id] || 0) + 1;
    const right = !(missOnce.has(id) && seen[id] === 1) && !(missTwice.has(id) && seen[id] === 2);
    s = answer(s, right, rng);
  }
  assert.deepEqual(seen, { a: 1, b: 2, c: 1, d: 3 });
  const st = stats(s);
  assert.equal(st.round, 3);
  assert.equal(st.answered, 7);
  assert.equal(st.accuracy, Math.round((4 / 7) * 100));
  assert.equal(st.firstTry, 2);
  assert.deepEqual(missedList(s), [{ id: 'd', times: 2 }, { id: 'b', times: 1 }]);
});

test('answer leaves the old session alone, and does nothing once done', () => {
  const s = newSession({}, ['a'], seeded(1));
  const s2 = answer(s, true);
  assert.equal(s.deck.length, 1);
  assert.equal(answer(s2, false), s2);
});

test('a saved session is checked before it is resumed', () => {
  const known = (id) => !!cardById(id);
  let s = newSession({}, ['d-sin:f', 'd-cos:f', 'i-ln:r'], seeded(1));
  s = answer(s, false);
  const saved = JSON.parse(JSON.stringify(s));
  assert.ok(isValidSession(saved, known));
  assert.ok(!isValidSession({ ...saved, deck: [...saved.deck, 'made-up:f'], total: 4 }, known));
  assert.ok(!isValidSession({ ...saved, total: 9 }, known));
  assert.ok(!isValidSession(null, known));
});
