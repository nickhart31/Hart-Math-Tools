import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanPos, stripHtml, fromFreeDictionary, fromWiktionary, fromDatamuse, phoneticFrom, mergeDefinitions,
  lookUp, lookupUrls, definitionsByPos, emptyData, cleanData, saveCard, deleteCard, findCardByWord,
  categoryChoices, categoryColor, mergeImport, practiceCategories, deckFor, UNSORTED, newPractice, markCard,
  practiceDone, roundOver, nextRound, currentCard, practiceStats, missedList,
} from '../site/word-flash-cards/js/lib/words.js';

const FREE_DICTIONARY = [{
  word: 'serene',
  phonetic: '/səˈɹiːn/',
  meanings: [
    { partOfSpeech: 'adjective', definitions: [
      { definition: 'Without worry, stress or disquiet; tranquil.', example: 'a serene smile' },
      { definition: 'fair and unclouded' },
    ] },
    { partOfSpeech: 'noun', definitions: [{ definition: 'Serenity; tranquility.' }] },
  ],
}];

const WIKTIONARY = {
  en: [
    { partOfSpeech: 'Adjective', language: 'English', definitions: [
      { definition: 'Without <a href="/wiki/worry">worry</a>, stress or disquiet; <a>tranquil</a>.' },
      { definition: '<span>Fair &amp; unclouded</span>', parsedExamples: [{ example: '<i>a serene sky</i>' }] },
    ] },
    { partOfSpeech: 'Verb', language: 'English', definitions: [{ definition: 'To make serene.' }, { definition: '' }] },
  ],
  fr: [{ partOfSpeech: 'Adjective', language: 'French', definitions: [{ definition: 'serein' }] }],
};

const DATAMUSE = [
  { word: 'serene', score: 1, defs: ['adj\tnot agitated; without losing self-possession', 'adj\tcompletely clear and fine'] },
  { word: 'serenely', score: 1, defs: ['adv\tin a serene manner'] },
];

test('parts of speech are tidied up', () => {
  assert.equal(cleanPos('Adjective'), 'adjective');
  assert.equal(cleanPos('n'), 'noun');
  assert.equal(cleanPos('adv'), 'adverb');
  assert.equal(cleanPos('Proper noun'), 'noun');
  assert.equal(cleanPos('gibberish'), 'other');
  assert.equal(cleanPos(undefined), 'other');
});

test('HTML from Wiktionary turns into plain text', () => {
  assert.equal(stripHtml('<b>calm</b> &amp; <i>quiet</i>&#39;s &#x2014; yes'), "calm & quiet's — yes");
});

test('each dictionary is read into the same shape', () => {
  const fd = fromFreeDictionary(FREE_DICTIONARY);
  assert.equal(fd.length, 3);
  assert.deepEqual(fd[0], {
    pos: 'adjective', text: 'Without worry, stress or disquiet; tranquil.', example: 'a serene smile', source: 'Free Dictionary',
  });
  assert.equal(fd[1].text, 'Fair and unclouded.', 'capital letter and full stop added');
  assert.equal(phoneticFrom(FREE_DICTIONARY), '/səˈɹiːn/');

  const wk = fromWiktionary(WIKTIONARY);
  assert.equal(wk.length, 3, 'English only, empty definitions dropped');
  assert.equal(wk[1].text, 'Fair & unclouded.');
  assert.equal(wk[1].example, 'a serene sky');
  assert.equal(wk[2].pos, 'verb');

  const dm = fromDatamuse(DATAMUSE, 'Serene');
  assert.deepEqual(dm.map((d) => d.pos), ['adjective', 'adjective'], 'only the exact word, not serenely');
  assert.equal(dm[0].text, 'Not agitated; without losing self-possession.');

  for (const bad of [null, {}, 'x', [{}], [{ meanings: [{}] }]]) {
    assert.deepEqual(fromFreeDictionary(bad), []);
    assert.deepEqual(fromWiktionary(bad), []);
    assert.deepEqual(fromDatamuse(bad, 'x'), []);
  }
});

test('definitions from several dictionaries are merged without repeats, grouped by part of speech', () => {
  const merged = mergeDefinitions([fromFreeDictionary(FREE_DICTIONARY), fromWiktionary(WIKTIONARY), fromDatamuse(DATAMUSE, 'serene')]);
  assert.deepEqual(merged.map((d) => d.pos), ['adjective', 'adjective', 'adjective', 'adjective', 'noun', 'verb']);
  const texts = merged.map((d) => d.text);
  assert.equal(new Set(texts.map((t) => t.toLowerCase().replace(/[^a-z ]/g, ''))).size, texts.length);
  assert.ok(texts.includes('Completely clear and fine.'));
});

test('lookUp asks all three dictionaries and survives one failing', async () => {
  const urls = lookupUrls('Serene');
  const asked = [];
  const result = await lookUp('Serene', async (url) => {
    asked.push(url);
    if (url === urls.freeDictionary) return FREE_DICTIONARY;
    if (url === urls.wiktionary) throw new Error('offline');
    return DATAMUSE;
  });
  assert.equal(asked.length, 3);
  assert.ok(urls.freeDictionary.endsWith('/serene'));
  assert.ok(urls.wiktionary.endsWith('/Serene'));
  assert.equal(result.failed, 1);
  assert.equal(result.phonetic, '/səˈɹiːn/');
  assert.equal(result.definitions.length, 5);

  const none = await lookUp('zzqx', async () => null);
  assert.deepEqual(none, { definitions: [], phonetic: '', failed: 0 });
  assert.ok(lookupUrls('ice cream').wiktionary.endsWith('/ice_cream'));
});

test('the back of a card groups definitions under their part of speech', () => {
  const groups = definitionsByPos([
    { pos: 'noun', text: 'a' }, { pos: 'verb', text: 'b' }, { pos: 'noun', text: 'c' },
  ]);
  assert.deepEqual(groups.map((g) => [g.pos, g.items.map((i) => i.text)]), [['noun', ['a', 'c']], ['verb', ['b']]]);
});

const def = (text, pos = 'noun') => ({ pos, text });

test('saving, editing and deleting cards', () => {
  let data = emptyData();
  data = saveCard(data, { id: 'a', word: '  Serene ', categories: ['Vocabulary', 'vocabulary', 'SAT / ACT'], definitions: [def('Calm.', 'adjective')] });
  assert.equal(data.cards.length, 1);
  assert.equal(data.cards[0].word, 'Serene');
  assert.deepEqual(data.cards[0].categories, ['Vocabulary', 'SAT / ACT'], 'repeats dropped');
  assert.deepEqual(Object.keys(data.categories), ['Vocabulary', 'SAT / ACT']);
  assert.notDeepEqual(categoryColor(data, 'Vocabulary'), categoryColor(data, 'SAT / ACT'));

  // A card with no word or no definition is not saved.
  assert.equal(saveCard(data, { word: 'x', definitions: [] }).cards.length, 1);
  assert.equal(saveCard(data, { word: ' ', definitions: [def('y')] }).cards.length, 1);

  // A category's spelling stays the one it was first saved with.
  data = saveCard(data, { id: 'b', word: 'gregarious', categories: ['vocabulary'], definitions: [def('Sociable.', 'adjective')] });
  assert.deepEqual(data.cards[1].categories, ['Vocabulary']);
  assert.equal(findCardByWord(data, 'GREGARIOUS').id, 'b');
  assert.equal(findCardByWord(data, 'gregarious', 'b'), null);

  // Editing keeps the id and the place; a category nobody uses any more is dropped.
  data = saveCard(data, { id: 'a', word: 'serene', categories: ['Science'], definitions: [def('Calm.', 'adjective')] });
  assert.equal(data.cards[0].id, 'a');
  assert.deepEqual(Object.keys(data.categories).sort(), ['Science', 'Vocabulary']);

  data = deleteCard(data, 'b');
  assert.deepEqual(data.cards.map((c) => c.id), ['a']);
  assert.deepEqual(Object.keys(data.categories), ['Science']);
});

test('the category choices are only the student\'s own, most used first', () => {
  let data = emptyData();
  assert.deepEqual(categoryChoices(data), [], 'none preset');
  data = saveCard(data, { word: 'a', categories: ['Spanish', 'Science'], definitions: [def('x')] });
  data = saveCard(data, { word: 'b', categories: ['Science'], definitions: [def('x')] });
  const choices = categoryChoices(data);
  assert.deepEqual(choices, ['Science', 'Spanish']);
  assert.equal(choices.filter((c) => c === 'Science').length, 1);
});

test('saved data is checked when it is read back', () => {
  assert.deepEqual(cleanData(null), emptyData());
  assert.deepEqual(cleanData('junk'), emptyData());
  const data = cleanData({
    cards: [
      { id: 'x', word: 'one', categories: ['A'], definitions: [def('d')] },
      { id: 'x', word: 'two', categories: ['b', 7], definitions: [def('d'), { text: '' }] },
      { word: 'no definitions', definitions: [] },
      'junk',
    ],
    categories: { A: 3, B: 4, Unused: 1, bad: -1 },
  });
  assert.equal(data.cards.length, 2);
  assert.notEqual(data.cards[0].id, data.cards[1].id);
  assert.deepEqual(data.cards[1].categories, ['B', '7'], 'spelled like the saved category');
  assert.equal(data.cards[1].definitions.length, 1);
  assert.deepEqual(Object.keys(data.categories).sort(), ['7', 'A', 'B']);
  assert.equal(data.categories.A, 3);
});

test('importing a file adds new words and skips ones already there', () => {
  let data = saveCard(emptyData(), { word: 'serene', categories: ['Vocabulary'], definitions: [def('Calm.')] });
  const file = {
    cards: [
      { word: 'Serene', categories: [], definitions: [def('Other.')] },
      { word: 'aloof', categories: ['Vocabulary', 'Hard words'], definitions: [def('Distant.')] },
    ],
    categories: { 'Hard words': 6 },
  };
  const result = mergeImport(data, file);
  assert.equal(result.added, 1);
  assert.equal(result.skipped, 1);
  assert.equal(result.data.cards.length, 2);
  assert.equal(result.data.categories['Hard words'], 6);
});

test('practice decks by category: any or all of the chosen ones', () => {
  let data = emptyData();
  data = saveCard(data, { id: '1', word: 'a', categories: ['Science', 'SAT / ACT'], definitions: [def('x')] });
  data = saveCard(data, { id: '2', word: 'b', categories: ['Science'], definitions: [def('x')] });
  data = saveCard(data, { id: '3', word: 'c', categories: ['History'], definitions: [def('x')] });
  data = saveCard(data, { id: '4', word: 'd', categories: [], definitions: [def('x')] });

  assert.deepEqual(practiceCategories(data), [
    { name: 'History', count: 1 }, { name: 'SAT / ACT', count: 1 }, { name: 'Science', count: 2 }, { name: UNSORTED, count: 1 },
  ]);
  assert.deepEqual(deckFor(data, []), ['1', '2', '3', '4']);
  assert.deepEqual(deckFor(data, ['Science']), ['1', '2']);
  assert.deepEqual(deckFor(data, ['Science', 'History']), ['1', '2', '3']);
  assert.deepEqual(deckFor(data, ['Science', 'SAT / ACT'], 'all'), ['1']);
  assert.deepEqual(deckFor(data, ['History', 'SAT / ACT'], 'all'), []);
  assert.deepEqual(deckFor(data, [UNSORTED, 'History']), ['3', '4']);
});

test('a practice run deals the missed pile again, round by round, until every card is right', () => {
  let r = 0.42;
  const rng = () => { r = (r * 9301 + 49297) % 1; return r; };
  let run = newPractice(['a', 'b', 'c', 'd'], rng);
  assert.equal(run.deck.length, 4);
  const first = currentCard(run);
  run = markCard(run, false);
  assert.deepEqual(run.missed, [first]);
  run = markCard(run, true);
  run = markCard(run, true);
  assert.ok(!roundOver(run));
  run = markCard(run, false);
  assert.ok(roundOver(run));
  assert.ok(!practiceDone(run));
  let s = practiceStats(run);
  assert.deepEqual([s.answered, s.left, s.done, s.accuracy, s.streak, s.bestStreak, s.round], [4, 2, 2, 50, 0, 2, 1]);
  assert.equal(markCard(run, true), run, 'nothing to mark between rounds');

  run = nextRound(run, rng);
  assert.equal(run.round, 2);
  assert.equal(run.deck.length, 2);
  assert.deepEqual(run.missed, []);
  run = markCard(run, true);
  run = markCard(run, false);
  run = nextRound(run, rng);
  assert.equal(run.round, 3);
  run = markCard(run, true);
  assert.ok(practiceDone(run));
  assert.equal(nextRound(run), run);
  s = practiceStats(run);
  assert.equal(s.firstTry, 2);
  assert.equal(missedList(run)[0].times, 2);
  assert.deepEqual([...run.right].sort(), ['a', 'b', 'c', 'd']);
});

test('multiple choice: the right answer and three distractors, alike ones first', async () => {
  const { choicesFor, canMultipleChoice } = await import('../site/word-flash-cards/js/lib/words.js');
  let data = emptyData();
  const add = (id, word, pos, cats, text = `${word} means this.`) => {
    data = saveCard(data, { id, word, categories: cats, definitions: [{ pos, text }] });
  };
  add('1', 'serene', 'adjective', ['Vocab']);
  add('2', 'aloof', 'adjective', ['Vocab']);
  add('3', 'gregarious', 'adjective', []);
  assert.ok(!canMultipleChoice(data));
  add('4', 'mitochondria', 'noun', ['Science']);
  add('5', 'tranquil', 'adjective', ['Vocab']);
  add('6', 'osmosis', 'noun', ['Vocab']);
  assert.ok(canMultipleChoice(data));

  for (let seed = 1; seed < 30; seed += 1) {
    let s = seed / 31;
    const rng = () => { s = (s * 9301 + 49297) % 1; return s; };
    const choices = choicesFor(data, '1', 'definition', rng);
    assert.equal(choices.length, 4);
    assert.equal(choices.filter((c) => c.right).length, 1);
    assert.equal(choices.find((c) => c.right).text, 'serene means this.');
    assert.equal(new Set(choices.map((c) => c.id)).size, 4);
    // The three other adjectives always beat the nouns.
    assert.deepEqual(choices.filter((c) => !c.right).map((c) => c.id).sort(), ['2', '3', '5']);
  }
  const words = choicesFor(data, '4', 'word');
  assert.deepEqual(words.map((c) => c.text).sort().includes('mitochondria'), true);
  assert.ok(words.some((c) => c.id === '6'), 'the other noun is offered');

  // Two cards with the same definition never show it twice.
  add('7', 'calm', 'adjective', [], 'serene means this.');
  for (let i = 0; i < 10; i += 1) {
    const texts = choicesFor(data, '1').map((c) => c.text);
    assert.equal(new Set(texts).size, texts.length);
  }
});
