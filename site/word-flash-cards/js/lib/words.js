// Word Flash Cards: the cards, the categories, the dictionary lookups and practice decks.
// No DOM here, so the tests can run it in Node.

// Colors for the categories, in the order new categories get them. Each pair is the light and the
// dark mode color; both are readable with white (light) or near-black (dark) label text.
export const CATEGORY_COLORS = [
  ['#2f5bea', '#7c9bff'],
  ['#c8372f', '#ff8a80'],
  ['#2e9d4f', '#4cc073'],
  ['#6a3fb8', '#a585f0'],
  ['#d9731a', '#f0a050'],
  ['#2e7f9d', '#5fb8d6'],
  ['#b8327a', '#f07ab8'],
  ['#7a6a12', '#d8c45a'],
  ['#3d4f6e', '#9fb2d4'],
  ['#8a4a2a', '#d99a78'],
];

export const PARTS_OF_SPEECH = [
  'noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction', 'interjection',
  'phrase', 'idiom', 'prefix', 'suffix', 'abbreviation', 'other',
];

const POS_ALIASES = {
  n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb', u: 'other', 'proper noun': 'noun',
  'phrasal verb': 'verb', 'prepositional phrase': 'phrase', determiner: 'other', article: 'other',
  numeral: 'other', number: 'other', particle: 'other', symbol: 'other', letter: 'other',
  contraction: 'other', 'initialism': 'abbreviation', acronym: 'abbreviation', proverb: 'phrase',
};

export function cleanPos(pos) {
  const p = String(pos ?? '').trim().toLowerCase();
  if (PARTS_OF_SPEECH.includes(p)) return p;
  return POS_ALIASES[p] ?? (p ? 'other' : 'other');
}

// ---------- Words and categories ----------

export function cleanWord(word) {
  return String(word ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
}

export function cleanCategory(name) {
  return String(name ?? '').replace(/\s+/g, ' ').trim().slice(0, 30);
}

const sameText = (a, b) => a.toLocaleLowerCase() === b.toLocaleLowerCase();

// The list of categories with no repeats (case ignored, the first spelling kept).
export function uniqueCategories(names) {
  const out = [];
  for (const n of names) {
    const c = cleanCategory(n);
    if (c && !out.some((o) => sameText(o, c))) out.push(c);
  }
  return out;
}

// Categories to offer on the card maker: only the ones the student has made, most used first.
// None are preset.
export function categoryChoices(data) {
  const counts = new Map();
  for (const card of data.cards) {
    for (const c of card.categories) counts.set(c, (counts.get(c) || 0) + 1);
  }
  const own = Object.keys(data.categories).sort((a, b) => (counts.get(b) || 0) - (counts.get(a) || 0)
    || a.localeCompare(b));
  return uniqueCategories(own);
}

// Gives a category a color if it has none yet: the first color no category uses, or the least used.
export function withCategoryColors(data, names) {
  const categories = { ...data.categories };
  for (const name of names) {
    const existing = Object.keys(categories).find((k) => sameText(k, name));
    if (existing) continue;
    const uses = CATEGORY_COLORS.map(() => 0);
    for (const i of Object.values(categories)) uses[i % uses.length] += 1;
    const least = Math.min(...uses);
    categories[name] = uses.indexOf(least);
  }
  return { ...data, categories };
}

export function categoryColor(data, name) {
  const key = Object.keys(data.categories).find((k) => sameText(k, name));
  return CATEGORY_COLORS[(key === undefined ? 0 : data.categories[key]) % CATEGORY_COLORS.length];
}

// Drops categories no card uses any more, so the practice toggles stay tidy.
export function pruneCategories(data) {
  const used = new Set(data.cards.flatMap((c) => c.categories));
  const categories = {};
  for (const [k, v] of Object.entries(data.categories)) if (used.has(k)) categories[k] = v;
  return { ...data, categories };
}

// ---------- Definitions from the dictionaries ----------

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…' };

export function stripHtml(html) {
  return String(html ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
      if (e[0] === '#') {
        const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : m;
      }
      return ENTITIES[e.toLowerCase()] ?? m;
    })
    .replace(/\s+/g, ' ')
    .trim();
}

function tidyDefinition(text) {
  let t = stripHtml(text);
  if (t && !/[.!?)…"']$/.test(t)) t += '.';
  return t ? t[0].toUpperCase() + t.slice(1) : '';
}

// Free Dictionary API (api.dictionaryapi.dev): an array of entries, each with meanings by part of speech.
export function fromFreeDictionary(json) {
  const out = [];
  if (!Array.isArray(json)) return out;
  for (const entry of json) {
    for (const meaning of entry?.meanings ?? []) {
      for (const d of meaning?.definitions ?? []) {
        out.push({
          pos: cleanPos(meaning.partOfSpeech), text: tidyDefinition(d?.definition),
          example: stripHtml(d?.example ?? ''), source: 'Free Dictionary',
        });
      }
    }
  }
  return out.filter((d) => d.text);
}

// The first phonetic spelling the Free Dictionary gives, such as /səˈɹiːn/.
export function phoneticFrom(json) {
  if (!Array.isArray(json)) return '';
  for (const entry of json) {
    if (entry?.phonetic) return String(entry.phonetic);
    const p = (entry?.phonetics ?? []).find((x) => x?.text);
    if (p) return String(p.text);
  }
  return '';
}

// Wiktionary's REST API (/api/rest_v1/page/definition/<word>): definitions by language, in HTML.
// Only the English ones are kept.
export function fromWiktionary(json) {
  const out = [];
  for (const group of json?.en ?? []) {
    for (const d of group?.definitions ?? []) {
      const example = d?.parsedExamples?.[0]?.example ?? d?.examples?.[0] ?? '';
      out.push({
        pos: cleanPos(group.partOfSpeech), text: tidyDefinition(d?.definition),
        example: stripHtml(example), source: 'Wiktionary',
      });
    }
  }
  return out.filter((d) => d.text && d.text.length > 2);
}

// Datamuse (api.datamuse.com/words?sp=<word>&md=d): WordNet definitions such as "adj\tcalm and quiet".
export function fromDatamuse(json, word) {
  const out = [];
  if (!Array.isArray(json)) return out;
  const hit = json.find((w) => sameText(String(w?.word ?? ''), word)) ?? null;
  for (const def of hit?.defs ?? []) {
    const [pos, ...rest] = String(def).split('\t');
    out.push({ pos: cleanPos(pos), text: tidyDefinition(rest.join(' ')), example: '', source: 'WordNet' });
  }
  return out.filter((d) => d.text);
}

const normal = (t) => t.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9 ]+/g, '').replace(/\s+/g, ' ').trim();

// All the definitions with repeats dropped, grouped by part of speech in a fixed order
// (the order each part of speech first appeared in), keeping each source's order inside a group.
export function mergeDefinitions(lists) {
  const seen = new Set();
  const all = [];
  for (const list of lists) {
    for (const d of list) {
      const key = `${d.pos}|${normal(d.text)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      all.push(d);
    }
  }
  const order = [];
  for (const d of all) if (!order.includes(d.pos)) order.push(d.pos);
  return order.flatMap((pos) => all.filter((d) => d.pos === pos));
}

export function lookupUrls(word) {
  const w = encodeURIComponent(cleanWord(word));
  const lower = encodeURIComponent(cleanWord(word).toLowerCase());
  return {
    freeDictionary: `https://api.dictionaryapi.dev/api/v2/entries/en/${lower}`,
    wiktionary: `https://en.wiktionary.org/api/rest_v1/page/definition/${w.replace(/%20/g, '_')}`,
    datamuse: `https://api.datamuse.com/words?sp=${lower}&md=d&max=5`,
  };
}

// Looks a word up in all three dictionaries at once. `fetchJson(url)` resolves to parsed JSON or
// rejects; a dictionary that fails or has no entry just adds nothing.
// Resolves to { definitions, phonetic, failed } where failed counts the dictionaries that errored.
export async function lookUp(word, fetchJson) {
  const urls = lookupUrls(word);
  const [fd, wk, dm] = await Promise.allSettled([
    fetchJson(urls.freeDictionary), fetchJson(urls.wiktionary), fetchJson(urls.datamuse),
  ]);
  const value = (r) => (r.status === 'fulfilled' ? r.value : null);
  const definitions = mergeDefinitions([
    fromFreeDictionary(value(fd)), fromWiktionary(value(wk)), fromDatamuse(value(dm), cleanWord(word)),
  ]);
  return {
    definitions,
    phonetic: phoneticFrom(value(fd)),
    failed: [fd, wk, dm].filter((r) => r.status === 'rejected').length,
  };
}

// The back of a card: the chosen definitions under their part of speech, in the order chosen.
export function definitionsByPos(definitions) {
  const groups = [];
  for (const d of definitions) {
    let g = groups.find((x) => x.pos === d.pos);
    if (!g) { g = { pos: d.pos, items: [] }; groups.push(g); }
    g.items.push(d);
  }
  return groups;
}

// ---------- Saved data ----------

export const STORE_KEY = 'wf-cards';

export function emptyData() {
  return { version: 1, cards: [], categories: {} };
}

function cleanDefinition(d) {
  const text = String(d?.text ?? '').trim().slice(0, 600);
  if (!text) return null;
  return {
    pos: cleanPos(d.pos), text,
    example: String(d?.example ?? '').trim().slice(0, 400),
    source: String(d?.source ?? '').slice(0, 40),
  };
}

export function cleanCard(c) {
  const word = cleanWord(c?.word);
  const definitions = (Array.isArray(c?.definitions) ? c.definitions : []).map(cleanDefinition).filter(Boolean);
  if (!word || definitions.length === 0) return null;
  return {
    id: String(c?.id || newId()),
    word,
    phonetic: String(c?.phonetic ?? '').slice(0, 60),
    categories: uniqueCategories(Array.isArray(c?.categories) ? c.categories : []).slice(0, 12),
    definitions,
    created: Number.isFinite(c?.created) ? c.created : Date.now(),
  };
}

// Anything read back from localStorage or an imported file goes through here.
export function cleanData(raw) {
  const data = emptyData();
  if (!raw || typeof raw !== 'object') return data;
  const ids = new Set();
  for (const c of Array.isArray(raw.cards) ? raw.cards : []) {
    const card = cleanCard(c);
    if (!card) continue;
    while (ids.has(card.id)) card.id = newId();
    ids.add(card.id);
    data.cards.push(card);
  }
  if (raw.categories && typeof raw.categories === 'object') {
    for (const [k, v] of Object.entries(raw.categories)) {
      const name = cleanCategory(k);
      if (name && Number.isInteger(v) && v >= 0) data.categories[name] = v % CATEGORY_COLORS.length;
    }
  }
  // Every category a card uses has a color, spelled the same way everywhere.
  for (const card of data.cards) {
    card.categories = card.categories.map((c) => Object.keys(data.categories).find((k) => sameText(k, c)) ?? c);
  }
  return pruneCategories(withCategoryColors(data, data.cards.flatMap((c) => c.categories)));
}

let idCounter = 0;
export function newId() {
  idCounter += 1;
  return `w${Date.now().toString(36)}${idCounter.toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
}

export function findCardByWord(data, word, exceptId = null) {
  const w = cleanWord(word);
  return data.cards.find((c) => c.id !== exceptId && sameText(c.word, w)) ?? null;
}

// Adds a new card, or replaces the card with the same id. Returns the new data.
export function saveCard(data, card) {
  const clean = cleanCard(card);
  if (!clean) return data;
  const withColors = withCategoryColors(data, clean.categories);
  clean.categories = clean.categories.map((c) => Object.keys(withColors.categories).find((k) => sameText(k, c)));
  const i = data.cards.findIndex((c) => c.id === clean.id);
  const cards = [...data.cards];
  if (i >= 0) cards[i] = { ...clean, created: data.cards[i].created };
  else cards.push(clean);
  return pruneCategories({ ...withColors, cards });
}

export function deleteCard(data, id) {
  return pruneCategories({ ...data, cards: data.cards.filter((c) => c.id !== id) });
}

// Adds the cards of an imported file. A word already in the deck is skipped. Returns
// { data, added, skipped }.
export function mergeImport(data, imported) {
  const incoming = cleanData(imported);
  let next = data;
  let added = 0;
  let skipped = 0;
  for (const card of incoming.cards) {
    if (findCardByWord(next, card.word)) { skipped += 1; continue; }
    const color = (name) => incoming.categories[name];
    // Keep the file's colors for categories that are new here.
    const categories = { ...next.categories };
    for (const name of card.categories) {
      if (!Object.keys(categories).some((k) => sameText(k, name)) && color(name) !== undefined) {
        categories[name] = color(name);
      }
    }
    next = saveCard({ ...next, categories }, { ...card, id: newId() });
    added += 1;
  }
  return { data: next, added, skipped };
}

// ---------- Practice ----------

export const UNSORTED = '__none__';

// The categories to show as practice toggles, with how many cards each has.
export function practiceCategories(data) {
  const out = Object.keys(data.categories)
    .map((name) => ({ name, count: data.cards.filter((c) => c.categories.includes(name)).length }))
    .filter((c) => c.count > 0)
    .sort((a, b) => a.name.localeCompare(b.name));
  const none = data.cards.filter((c) => c.categories.length === 0).length;
  if (none > 0) out.push({ name: UNSORTED, count: none });
  return out;
}

// The cards for the chosen categories. match 'any': a card in at least one of them;
// match 'all': a card in every one of them. No category chosen means every card.
export function deckFor(data, chosen, match = 'any') {
  if (!chosen || chosen.length === 0) return data.cards.map((c) => c.id);
  const inCat = (card, name) => (name === UNSORTED ? card.categories.length === 0 : card.categories.includes(name));
  return data.cards
    .filter((card) => (match === 'all' ? chosen.every((n) => inCat(card, n)) : chosen.some((n) => inCat(card, n))))
    .map((c) => c.id);
}

export function shuffle(items, rng = Math.random) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// One run through a deck, dealt like the Calculus Flash Cards: the top card of the deck is shown,
// and the student marks it Got it (to the right pile) or Still learning (to the missed pile).
// When the deck runs out, the round is over; nextRound deals the missed pile again as a new deck,
// until every card has been marked Got it once.
export function newPractice(ids, rng = Math.random) {
  return {
    total: ids.length, round: 1, deck: shuffle(ids, rng), right: [], missed: [],
    answers: 0, correct: 0, streak: 0, bestStreak: 0, misses: {},
  };
}

export function currentCard(practice) {
  return practice.deck[0] ?? null;
}

export function markCard(practice, knewIt) {
  if (practice.deck.length === 0) return practice;
  const [id, ...deck] = practice.deck;
  const p = { ...practice, deck, answers: practice.answers + 1 };
  if (knewIt) {
    p.correct += 1;
    p.streak += 1;
    p.bestStreak = Math.max(p.bestStreak, p.streak);
    p.right = [...p.right, id];
  } else {
    p.streak = 0;
    p.missed = [...p.missed, id];
    p.misses = { ...p.misses, [id]: (p.misses[id] || 0) + 1 };
  }
  return p;
}

// The deck is empty but some cards were missed: time to deal them again.
export function roundOver(practice) {
  return practice.deck.length === 0 && practice.missed.length > 0;
}

export function nextRound(practice, rng = Math.random) {
  if (!roundOver(practice)) return practice;
  return { ...practice, round: practice.round + 1, deck: shuffle(practice.missed, rng), missed: [] };
}

export function practiceDone(practice) {
  return practice.deck.length === 0 && practice.missed.length === 0;
}

export function practiceStats(p) {
  return {
    answered: p.answers,
    left: p.deck.length + p.missed.length,
    done: p.right.length,
    accuracy: p.answers ? Math.round((p.correct / p.answers) * 100) : null,
    firstTry: p.total - Object.keys(p.misses).length,
    streak: p.streak,
    bestStreak: p.bestStreak,
    round: p.round,
  };
}

// The cards missed at least once, most missed first.
export function missedList(p) {
  return Object.entries(p.misses).sort((a, b) => b[1] - a[1]).map(([id, times]) => ({ id, times }));
}

// ---------- Multiple choice ----------

export const CHOICES = 4;

// Multiple choice needs a right answer and three others, all from different cards.
export function canMultipleChoice(data) {
  return data.cards.length >= CHOICES;
}

const choiceText = (card, answer) => (answer === 'word' ? card.word : card.definitions[0].text);

// Four answers for a card, shuffled: the right one and three distractors from the student's other
// cards (any of them, not just the deck being practiced). answer 'definition' (word shown first)
// offers each card's first definition; answer 'word' (definitions shown first) offers words.
// The best distractors are the hardest to rule out: the same part of speech first, then a shared
// category; ties are broken at random. Returns [{ id, text, pos, right }].
export function choicesFor(data, cardId, answer = 'definition', rng = Math.random) {
  const card = data.cards.find((c) => c.id === cardId);
  if (!card) return [];
  const pos = card.definitions[0].pos;
  const seen = new Set([normal(choiceText(card, answer))]);
  const scored = shuffle(data.cards.filter((c) => c.id !== cardId), rng)
    .map((c) => ({
      c,
      score: (c.definitions.some((d) => d.pos === pos) ? 2 : 0)
        + (c.categories.some((k) => card.categories.includes(k)) ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score);
  const picks = [];
  for (const { c } of scored) {
    if (picks.length === CHOICES - 1) break;
    const key = normal(choiceText(c, answer));
    if (!key || seen.has(key)) continue;
    seen.add(key);
    picks.push(c);
  }
  const option = (c, right) => ({ id: c.id, text: choiceText(c, answer), pos: c.definitions[0].pos, right });
  return shuffle([option(card, true), ...picks.map((c) => option(c, false))], rng);
}
