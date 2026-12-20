// The Word Flash Cards page: make cards (word, categories, chosen definitions) and practice them.
import {
  PARTS_OF_SPEECH, STORE_KEY, UNSORTED, emptyData, cleanData, cleanWord, cleanCategory, uniqueCategories,
  categoryChoices, categoryColor, withCategoryColors, lookUp, definitionsByPos, findCardByWord, saveCard,
  deleteCard, mergeImport, practiceCategories, deckFor, newPractice, markCard, practiceDone, newId,
  currentCard, roundOver, nextRound, practiceStats, missedList, choicesFor, canMultipleChoice, CHOICES,
} from './lib/words.js';

const $ = (id) => document.getElementById(id);
const el = (tag, className, text) => {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text !== undefined) e.textContent = text;
  return e;
};

function loadData() {
  try {
    return cleanData(JSON.parse(localStorage.getItem(STORE_KEY)));
  } catch {
    return emptyData();
  }
}

function storeData() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(data));
  } catch {
    // Private browsing or a full disk: the cards last until the page is closed.
  }
}

let data = loadData();

// ---------- Drawing a card ----------

function setColors(node, name, d = data) {
  const [light, dark] = categoryColor(d, name);
  node.style.setProperty('--c-light', light);
  node.style.setProperty('--c-dark', dark);
}

// The card's edge: an equal slice of the border for each category, in its color.
function setEdge(node, categories, d = data) {
  if (categories.length === 0) {
    node.style.removeProperty('--edge-light');
    node.style.removeProperty('--edge-dark');
    return;
  }
  for (const [mode, i] of [['light', 0], ['dark', 1]]) {
    const step = 360 / categories.length;
    const stops = categories.map((c, k) => `${categoryColor(d, c)[i]} ${k * step}deg ${(k + 1) * step}deg`);
    node.style.setProperty(`--edge-${mode}`, `conic-gradient(from -45deg, ${stops.join(', ')})`);
  }
}

function edgeLabels(categories, d = data, allTop = false) {
  const top = el('div', 'wf-edge top');
  const bottom = el('div', 'wf-edge bottom');
  const half = allTop || categories.length <= 3 ? categories.length : Math.ceil(categories.length / 2);
  categories.forEach((name, i) => {
    const label = el('span', 'wf-label', name);
    label.title = name;
    setColors(label, name, d);
    (i < half ? top : bottom).append(label);
  });
  return [top, bottom];
}

function definitionsBlock(definitions) {
  const body = el('div', 'wf-back-body');
  if (definitions.length === 0) {
    body.append(el('p', 'wf-back-empty', 'Pick a definition and it shows here.'));
    return body;
  }
  for (const group of definitionsByPos(definitions)) {
    body.append(el('p', 'wf-back-pos', group.pos));
    const ol = el('ol');
    for (const d of group.items) {
      const li = el('li', '', d.text);
      if (d.example) li.append(el('em', '', `“${d.example}”`));
      ol.append(li);
    }
    body.append(ol);
  }
  return body;
}

function wordBlock(card, placeholder) {
  const wrap = el('div');
  wrap.append(el('div', `wf-word${card.word ? '' : ' placeholder'}`, card.word || placeholder));
  if (card.phonetic) wrap.append(el('div', 'wf-phonetic', card.phonetic));
  return wrap;
}

// Fills a .wf-card-inner with the two faces. defFirst puts the definitions on the front.
function drawCard(inner, card, { defFirst = false, d = data } = {}) {
  const front = el('div', 'wf-face wf-front');
  const back = el('div', 'wf-face wf-back');
  back.setAttribute('aria-hidden', 'true');
  setEdge(front, card.categories, d);
  setEdge(back, card.categories, d);
  front.append(...edgeLabels(card.categories, d));

  if (defFirst) {
    front.classList.add('wf-defs-face');
    front.append(definitionsBlock(card.definitions));
    back.append(wordBlock(card, ''));
  } else {
    front.append(wordBlock(card, 'your word'));
    if (card.categories.length === 0) front.append(el('div', 'wf-front-hint', 'No categories yet'));
    back.classList.add('wf-defs-face');
    back.append(el('p', 'wf-back-word', card.word), definitionsBlock(card.definitions));
  }
  inner.replaceChildren(front, back);
  inner.parentElement.classList.toggle('def-first', defFirst);
}

function flipper(cardEl, onFlip, canFlip = () => true) {
  const flip = () => {
    if (!canFlip()) return;
    cardEl.classList.toggle('flipped');
    const flipped = cardEl.classList.contains('flipped');
    const [front, back] = cardEl.querySelectorAll('.wf-face');
    front?.setAttribute('aria-hidden', String(flipped));
    back?.setAttribute('aria-hidden', String(!flipped));
    onFlip?.(flipped);
  };
  cardEl.addEventListener('click', flip);
  cardEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); flip(); }
  });
  return flip;
}

// ---------- Tabs ----------

function showTab(name) {
  const make = name === 'make';
  $('make').hidden = !make;
  $('practice').hidden = make;
  $('tab-make').setAttribute('aria-selected', String(make));
  $('tab-practice').setAttribute('aria-selected', String(!make));
  if (!make && !playing()) drawSetup();
  if (location.hash !== `#${name}`) history.replaceState(null, '', `#${name}`);
}
$('tab-make').addEventListener('click', () => showTab('make'));
$('tab-practice').addEventListener('click', () => showTab('practice'));

// ---------- Making a card ----------

const maker = {
  editingId: null,
  word: '',
  phonetic: '',
  categories: [],
  options: [], // { key, pos, text, example, source, checked }
  optionsWord: '', // the word the options were found for
  lookupToken: 0,
  extraCategories: [], // typed in this time but not on a saved card yet
  expanded: false, // all the suggestions shown, not just the top two
};
const TOP_SUGGESTIONS = 2;

let keyCounter = 0;
const optionKey = () => `o${(keyCounter += 1)}`;

function draftCard() {
  return {
    word: cleanWord($('word').value),
    phonetic: maker.phonetic,
    categories: maker.categories,
    definitions: [...(ownDefinition() ? [ownDefinition()] : []), ...maker.options.filter((o) => o.checked)],
  };
}

// The blank row at the top of the list: the student's own definition, used when it's checked.
function ownDefinition() {
  const text = $('own-text').value.trim();
  if (!$('own-check').checked || !text) return null;
  return { pos: $('own-pos').value, text, example: $('own-example').value.trim(), source: '' };
}

function resetOwn() {
  $('own-text').value = '';
  $('own-example').value = '';
  $('own-pos').value = 'noun';
  $('own-check').checked = false;
  $('own-row').classList.remove('checked');
}

// The draft's categories may be new: give them a color for the preview without saving anything.
function draftData() {
  return withCategoryColors(data, [...maker.extraCategories, ...maker.categories]);
}

function drawPreview() {
  const card = draftCard();
  drawCard($('preview-inner'), card, { d: draftData() });
}

function drawCategoryChips() {
  const d = draftData();
  const row = $('category-chips');
  row.replaceChildren();
  const names = uniqueCategories([...maker.extraCategories, ...categoryChoices(data), ...maker.categories]);
  for (const name of names) {
    const chip = el('button', 'wf-chip');
    chip.type = 'button';
    chip.setAttribute('aria-pressed', String(maker.categories.includes(name)));
    const isNew = !Object.keys(d.categories).includes(name);
    if (isNew) chip.classList.add('new');
    chip.append(el('span', 'wf-dot'), el('span', '', name));
    if (!isNew) setColors(chip, name, d);
    chip.addEventListener('click', () => {
      if (maker.categories.includes(name)) maker.categories = maker.categories.filter((c) => c !== name);
      else maker.categories = [...maker.categories, name];
      drawCategoryChips();
      drawPreview();
    });
    row.append(chip);
  }
  $('no-chips').hidden = names.length > 0;
}

$('category-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = cleanCategory($('new-category').value);
  if (!name) return;
  const known = categoryChoices(data).concat(maker.extraCategories)
    .find((c) => c.toLowerCase() === name.toLowerCase());
  const use = known ?? name;
  if (!known) maker.extraCategories.push(use);
  if (!maker.categories.includes(use)) maker.categories = [...maker.categories, use];
  $('new-category').value = '';
  drawCategoryChips();
  drawPreview();
});

function setStatus(text, kind = '') {
  const s = $('lookup-status');
  s.textContent = text;
  s.className = `wf-status${kind ? ` ${kind}` : ''}`;
}

// One definition to pick: a checkbox and the text, and an Edit button that turns the row into a
// small form (part of speech, definition, example), so any definition can be reworded.
function optionRow(o) {
  const row = el('div', 'wf-def');
  const box = el('input');
  box.type = 'checkbox';
  box.checked = o.checked;
  box.id = `def-${o.key}`;
  box.addEventListener('change', () => {
    o.checked = box.checked;
    row.classList.toggle('checked', o.checked);
    drawPreview();
    $('save-error').hidden = true;
  });
  row.classList.toggle('checked', o.checked);
  const label = el('label', 'wf-def-text');
  label.append(el('i', 'wf-def-pos', o.pos), ' ', o.text);
  label.htmlFor = box.id;
  if (o.example) label.append(el('em', '', `“${o.example}”`));
  const edit = el('button', 'wf-def-edit secondary', 'Edit');
  edit.type = 'button';
  edit.setAttribute('aria-label', `Edit the definition: ${o.text}`);
  edit.addEventListener('click', () => row.replaceWith(optionEditor(o)));
  row.append(box, label, edit);
  return row;
}

function optionEditor(o) {
  const form = el('form', 'wf-def wf-def-editing');
  form.autocomplete = 'off';
  const pos = el('select');
  pos.setAttribute('aria-label', 'Part of speech');
  pos.replaceChildren(...PARTS_OF_SPEECH.map((p) => {
    const opt = el('option', '', p);
    opt.value = p;
    return opt;
  }));
  pos.value = o.pos;
  const text = el('textarea');
  text.rows = 3;
  text.maxLength = 600;
  text.value = o.text;
  text.setAttribute('aria-label', 'Definition');
  const example = el('input');
  example.maxLength = 400;
  example.value = o.example || '';
  example.placeholder = 'Example sentence (optional)';
  example.setAttribute('aria-label', 'Example sentence');
  const done = el('button', '', 'Done');
  done.type = 'submit';
  const cancel = el('button', 'secondary', 'Cancel');
  cancel.type = 'button';
  const remove = el('button', 'secondary danger', 'Remove');
  remove.type = 'button';
  const buttons = el('div', 'wf-def-edit-actions');
  buttons.append(remove, cancel, done);
  form.append(pos, text, example, buttons);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const t = text.value.trim();
    if (!t) { text.focus(); return; }
    Object.assign(o, { pos: pos.value, text: t, example: example.value.trim(), checked: true });
    drawOptions();
    drawPreview();
    $('save-error').hidden = true;
  });
  cancel.addEventListener('click', () => drawOptions());
  remove.addEventListener('click', () => {
    maker.options = maker.options.filter((x) => x !== o);
    drawOptions();
    drawPreview();
  });
  text.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); }
  });
  form.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); drawOptions(); } });
  setTimeout(() => { text.focus(); text.setSelectionRange(text.value.length, text.value.length); });
  return form;
}

// The suggestions: the top two, plus any the student checked; the rest behind "Show more".
function drawOptions() {
  const list = $('definition-list');
  list.replaceChildren();
  const shown = maker.expanded ? maker.options
    : maker.options.filter((o, i) => i < TOP_SUGGESTIONS || o.checked);
  for (const o of shown) list.append(optionRow(o));
  const hidden = maker.options.length - shown.length;
  const more = $('more-defs');
  more.hidden = maker.options.length <= TOP_SUGGESTIONS || (!maker.expanded && hidden === 0);
  more.textContent = maker.expanded ? 'Show fewer' : `Show ${hidden} more definition${hidden === 1 ? '' : 's'}`;
  more.setAttribute('aria-expanded', String(maker.expanded));
}

$('more-defs').addEventListener('click', () => {
  maker.expanded = !maker.expanded;
  drawOptions();
});

function sameWord(a, b) {
  return cleanWord(a).toLowerCase() === cleanWord(b).toLowerCase();
}

// A new word throws away the definitions found for the old one.
function resetOptionsIfNewWord(word) {
  if (!sameWord(word, maker.optionsWord)) {
    maker.options = [];
    maker.phonetic = '';
    maker.optionsWord = word;
  }
}

async function fetchJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
    if (res.status === 404) return null; // no entry for this word
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

$('word-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const word = cleanWord($('word').value);
  if (!word) {
    setStatus('Type a word first.', 'error');
    $('word').focus();
    return;
  }
  resetOptionsIfNewWord(word);
  const token = (maker.lookupToken += 1);
  setStatus(`Looking up “${word}”…`, 'busy');
  $('find').disabled = true;
  let result;
  try {
    result = await lookUp(word, fetchJson);
  } catch {
    result = { definitions: [], phonetic: '', failed: 3 };
  }
  if (token !== maker.lookupToken) return;
  $('find').disabled = false;
  if (!sameWord($('word').value, word)) return; // typed something else meanwhile
  if (result.phonetic) maker.phonetic = result.phonetic;
  const have = new Set(maker.options.map((o) => `${o.pos}|${o.text.toLowerCase()}`));
  let added = 0;
  for (const d of result.definitions) {
    const k = `${d.pos}|${d.text.toLowerCase()}`;
    if (have.has(k)) continue;
    have.add(k);
    maker.options.push({ ...d, key: optionKey(), checked: false });
    added += 1;
  }
  // Pick the first definition so a quick card still has a back; the student can change it.
  if (maker.options.length > 0 && !maker.options.some((o) => o.checked) && !ownDefinition()) maker.options[0].checked = true;
  maker.expanded = false;
  // The blank row starts on the word's most likely part of speech.
  if (!$('own-text').value.trim() && maker.options[0]) $('own-pos').value = maker.options[0].pos;
  drawOptions();
  drawPreview();
  const n = result.definitions.length;
  if (n === 0 && result.failed === 3) {
    setStatus('The dictionaries could not be reached. Check the internet connection and try again, or write your own definition above.', 'error');
  } else if (n === 0) {
    setStatus(`No definitions found for “${word}”. Check the spelling, or write your own here.`, 'error');
    $('own-text').focus();
  } else {
    const parts = definitionsByPos(result.definitions).length;
    const tail = editingCard() && added < n ? ` (${n - added} already on the card)` : '';
    setStatus(`Found ${n} definition${n === 1 ? '' : 's'} in ${parts} part${parts === 1 ? '' : 's'} of speech${tail}. Check the ones you want on the back, or write your own.`);
  }
});

$('word').addEventListener('input', () => {
  $('save-error').hidden = true;
  const word = cleanWord($('word').value);
  const dup = word && findCardByWord(data, word, maker.editingId);
  const note = $('dup-note');
  note.hidden = !dup;
  if (dup) {
    note.replaceChildren(`You already have a card for “${dup.word}”. `);
    const edit = el('button', 'link', 'Edit that card');
    edit.type = 'button';
    edit.addEventListener('click', () => startEdit(dup.id));
    note.append(edit);
  }
  if (!maker.editingId && maker.options.length > 0 && !sameWord(word, maker.optionsWord)) {
    setStatus('The word changed. Press Find definitions to look it up.');
  }
  drawPreview();
});

$('own-pos').replaceChildren(...PARTS_OF_SPEECH.map((p) => {
  const o = el('option', '', p);
  o.value = p;
  return o;
}));

// Typing in the blank row checks it; emptying it unchecks it.
const ownChanged = () => {
  $('own-row').classList.toggle('checked', $('own-check').checked);
  drawPreview();
  $('save-error').hidden = true;
};
$('own-text').addEventListener('input', () => {
  $('own-check').checked = $('own-text').value.trim() !== '';
  ownChanged();
});
$('own-check').addEventListener('change', () => {
  if ($('own-check').checked && !$('own-text').value.trim()) $('own-text').focus();
  ownChanged();
});
$('own-pos').addEventListener('change', ownChanged);
$('own-example').addEventListener('input', ownChanged);

function editingCard() {
  return maker.editingId ? data.cards.find((c) => c.id === maker.editingId) : null;
}

function resetMaker() {
  maker.editingId = null;
  maker.phonetic = '';
  maker.categories = [];
  maker.options = [];
  maker.optionsWord = '';
  maker.extraCategories = [];
  maker.expanded = false;
  maker.lookupToken += 1;
  resetOwn();
  $('find').disabled = false;
  $('word').value = '';
  $('dup-note').hidden = true;
  $('save-error').hidden = true;
  $('maker-title').textContent = 'New card';
  $('save-card').textContent = 'Save card';
  $('cancel-edit').hidden = true;
  $('clear-form').hidden = false;
  $('preview-card').classList.remove('flipped');
  setStatus('Type a word and press Find definitions.');
  drawCategoryChips();
  drawOptions();
  drawPreview();
}

function startEdit(id) {
  const card = data.cards.find((c) => c.id === id);
  if (!card) return;
  resetMaker();
  maker.editingId = id;
  maker.phonetic = card.phonetic;
  maker.categories = [...card.categories];
  maker.optionsWord = card.word;
  maker.options = card.definitions.map((d) => ({ ...d, key: optionKey(), checked: true }));
  $('word').value = card.word;
  $('maker-title').textContent = `Edit “${card.word}”`;
  $('save-card').textContent = 'Save changes';
  $('cancel-edit').hidden = false;
  $('clear-form').hidden = true;
  setStatus('These are the definitions on the card. Press Find definitions to see more.');
  drawCategoryChips();
  drawOptions();
  drawPreview();
  showTab('make');
  $('maker').scrollIntoView({ behavior: 'smooth', block: 'start' });
  $('word').focus({ preventScroll: true });
}

$('cancel-edit').addEventListener('click', resetMaker);
$('clear-form').addEventListener('click', () => { resetMaker(); $('word').focus(); });

$('save-card').addEventListener('click', () => {
  const card = draftCard();
  const error = (text) => { $('save-error').textContent = text; $('save-error').hidden = false; };
  if (!card.word) { error('Type the word first.'); $('word').focus(); return; }
  if (findCardByWord(data, card.word, maker.editingId)) { error(`You already have a card for “${card.word}”.`); return; }
  if (card.definitions.length === 0) {
    error(maker.options.length ? 'Check at least one definition, or write your own, for the back of the card.'
      : 'Write your own definition, or press Find definitions and check one, for the back of the card.');
    return;
  }
  if (!maker.editingId && maker.options.some((o) => o.checked) && !sameWord(card.word, maker.optionsWord)) {
    error('The word changed after the definitions were found. Press Find definitions again.');
    return;
  }
  const id = maker.editingId ?? newId();
  const wasEditing = Boolean(maker.editingId);
  // The extra categories go in first so they keep the colors the preview showed.
  data = saveCard(withCategoryColors(data, maker.extraCategories.filter((c) => card.categories.includes(c))),
    { ...card, id });
  storeData();
  resetMaker();
  drawLibrary();
  flash(id, wasEditing ? 'Saved' : 'Card made');
  $('word').focus();
});

// ---------- My cards ----------

// The category toggles above My cards: All (every card), or any mix of categories.
let libraryFilter = [];

function categoryChip(name, count, pressed, onClick) {
  const chip = el('button', `wf-chip${name === null ? ' all' : ''}`);
  chip.type = 'button';
  chip.setAttribute('aria-pressed', String(pressed));
  const label = name === null ? 'All' : name === UNSORTED ? 'No category' : name;
  chip.append(el('span', 'wf-dot'), el('span', '', label), el('small', '', String(count)));
  if (name === UNSORTED) {
    chip.style.setProperty('--c-light', 'var(--muted)');
    chip.style.setProperty('--c-dark', 'var(--muted)');
  } else if (name !== null) {
    setColors(chip, name);
  }
  chip.addEventListener('click', onClick);
  return chip;
}

function drawLibraryToggles() {
  const cats = practiceCategories(data);
  libraryFilter = libraryFilter.filter((c) => cats.some((x) => x.name === c));
  const row = $('library-toggles');
  row.replaceChildren(categoryChip(null, data.cards.length, libraryFilter.length === 0, () => {
    libraryFilter = [];
    drawLibrary();
  }));
  for (const c of cats) {
    row.append(categoryChip(c.name, c.count, libraryFilter.includes(c.name), () => {
      libraryFilter = libraryFilter.includes(c.name) ? libraryFilter.filter((x) => x !== c.name) : [...libraryFilter, c.name];
      drawLibrary();
    }));
  }
  row.hidden = data.cards.length === 0;
}

function drawLibrary() {
  drawLibraryToggles();
  const shown = new Set(deckFor(data, libraryFilter, 'any'));
  const query = $('search').value.trim().toLowerCase();
  const list = $('card-list');
  list.replaceChildren();
  const cards = [...data.cards].reverse().filter((c) => shown.has(c.id)).filter((c) => !query || c.word.toLowerCase().includes(query)
    || c.categories.some((k) => k.toLowerCase().includes(query)));
  for (const card of cards) {
    const li = el('li', 'wf-mini');
    li.dataset.id = card.id;
    setEdge(li, card.categories);
    // Room for two labels on the small card; the rest are counted in a "+2" label.
    const shown = card.categories.length > 3 ? card.categories.slice(0, 2) : card.categories;
    const [top] = edgeLabels(shown, data, true);
    if (shown.length < card.categories.length) {
      const more = el('span', 'wf-label wf-more', `+${card.categories.length - shown.length}`);
      more.title = card.categories.slice(2).join(', ');
      top.append(more);
    }
    li.append(top, el('div', 'wf-mini-word', card.word));
    const first = card.definitions[0];
    li.append(el('p', 'wf-mini-def', `${first.pos}: ${first.text}`));
    const actions = el('div', 'wf-mini-actions');
    const edit = el('button', 'secondary', 'Edit');
    edit.type = 'button';
    edit.addEventListener('click', () => startEdit(card.id));
    const del = el('button', 'secondary danger', 'Delete');
    del.type = 'button';
    del.setAttribute('aria-label', `Delete ${card.word}`);
    del.addEventListener('click', () => {
      if (!window.confirm(`Delete the card for “${card.word}”?`)) return;
      data = deleteCard(data, card.id);
      storeData();
      if (maker.editingId === card.id) resetMaker();
      drawLibrary();
      drawCategoryChips();
    });
    actions.append(edit, del);
    li.append(actions);
    list.append(li);
  }
  const n = data.cards.length;
  $('library-count').textContent = n;
  $('tab-count').textContent = n;
  $('library-empty').hidden = n > 0;
  $('library-empty').textContent = n === 0 ? 'No cards yet. Make your first one above.' : '';
  if (n > 0 && cards.length === 0) {
    $('library-empty').hidden = false;
    $('library-empty').textContent = query ? 'No cards match that search.' : 'No cards in those categories.';
  }
  $('search').hidden = n === 0;
  $('export').disabled = n === 0;
}

function flash(id, text) {
  const li = document.querySelector(`.wf-mini[data-id="${id}"]`);
  $('file-note').textContent = '';
  if (!li) return;
  li.animate([{ transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 400, easing: 'ease-out' });
  const word = li.querySelector('.wf-mini-word')?.textContent ?? '';
  setStatus(`${text}: “${word}”. Type the next word.`);
}

$('search').addEventListener('input', drawLibrary);

$('export').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = el('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'word-flash-cards.json';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  $('file-note').textContent = `Saved ${data.cards.length} card${data.cards.length === 1 ? '' : 's'}.`;
});

$('import').addEventListener('click', () => $('import-file').click());
$('import-file').addEventListener('change', async () => {
  const file = $('import-file').files[0];
  $('import-file').value = '';
  if (!file) return;
  try {
    const result = mergeImport(data, JSON.parse(await file.text()));
    data = result.data;
    storeData();
    drawLibrary();
    drawCategoryChips();
    $('file-note').textContent = `Added ${result.added} card${result.added === 1 ? '' : 's'}`
      + (result.skipped ? `, skipped ${result.skipped} already here.` : '.');
  } catch {
    $('file-note').textContent = 'That file is not a Word Flash Cards file.';
  }
});

flipper($('preview-card'));

// ---------- Practice ----------
// Dealt like the Calculus Flash Cards: a deck on the left, the card in the middle, and the right and
// missed piles on the right. Flip the card, then mark it; it flies to its pile and the next is dealt.
// The missed pile can be opened at any time to look through its cards.

const prac = {
  chosen: [], match: 'any', defFirst: false, mc: false, run: null, ids: [], flipped: false, moving: false,
  choices: [], answered: null, // multiple choice: the four answers, and whether the pick was right
};
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function playing() {
  return !$('play').hidden;
}

function chosenDeck() {
  return deckFor(data, prac.chosen, prac.match);
}

function drawSetup() {
  $('play').hidden = true;
  $('summary').hidden = true;
  $('setup').hidden = false;
  const cats = practiceCategories(data);
  $('setup-empty').hidden = data.cards.length > 0;
  $('setup-body').hidden = data.cards.length === 0;
  prac.chosen = prac.chosen.filter((c) => cats.some((x) => x.name === c));

  const row = $('practice-toggles');
  row.replaceChildren();
  const all = el('button', 'wf-chip all');
  all.type = 'button';
  all.setAttribute('aria-pressed', String(prac.chosen.length === 0));
  all.append(el('span', 'wf-dot'), el('span', '', 'All cards'), el('small', '', String(data.cards.length)));
  all.addEventListener('click', () => { prac.chosen = []; drawSetup(); });
  row.append(all);
  for (const c of cats) {
    const chip = el('button', 'wf-chip');
    chip.type = 'button';
    chip.setAttribute('aria-pressed', String(prac.chosen.includes(c.name)));
    chip.append(el('span', 'wf-dot'), el('span', '', c.name === UNSORTED ? 'No category' : c.name), el('small', '', String(c.count)));
    if (c.name === UNSORTED) {
      chip.style.setProperty('--c-light', 'var(--muted)');
      chip.style.setProperty('--c-dark', 'var(--muted)');
    } else {
      setColors(chip, c.name);
    }
    chip.addEventListener('click', () => {
      prac.chosen = prac.chosen.includes(c.name) ? prac.chosen.filter((x) => x !== c.name) : [...prac.chosen, c.name];
      drawSetup();
    });
    row.append(chip);
  }
  $('match-options').hidden = prac.chosen.length < 2;
  const n = chosenDeck().length;
  const size = $('deck-size');
  size.textContent = n === 0 ? 'No card is in all of those categories.' : `${n} card${n === 1 ? '' : 's'} in this deck`;
  size.classList.toggle('empty', n === 0);
  $('start').disabled = n === 0;
  const mcOk = canMultipleChoice(data);
  if (!mcOk) prac.mc = false;
  $('mc-toggle').checked = prac.mc;
  $('mc-toggle').disabled = !mcOk;
  $('mc-note').textContent = mcOk
    ? 'Four answers to pick from. The wrong ones come from your other cards, the most alike ones first.'
    : `Multiple choice needs at least ${CHOICES} cards (you have ${data.cards.length}).`;
}

document.querySelectorAll('input[name=match]').forEach((r) => r.addEventListener('change', () => {
  prac.match = document.querySelector('input[name=match]:checked').value;
  drawSetup();
}));
$('mc-toggle').addEventListener('change', () => { prac.mc = $('mc-toggle').checked; });
document.querySelectorAll('input[name=first]').forEach((r) => r.addEventListener('change', () => {
  prac.defFirst = document.querySelector('input[name=first]:checked').value === 'definition';
}));

function startRun(ids) {
  if (ids.length === 0) return;
  prac.ids = ids;
  prac.run = newPractice(ids);
  prac.moving = false;
  $('setup').hidden = true;
  $('summary').hidden = true;
  $('play').hidden = false;
  dealCard();
  $('play-card').focus({ preventScroll: true });
}

$('start').addEventListener('click', () => startRun(chosenDeck()));

const cardById = (id) => data.cards.find((c) => c.id === id);

function drawStack(node, count) {
  node.replaceChildren();
  for (let i = 0; i < Math.min(count, 5); i += 1) {
    const span = el('span');
    span.style.transform = `translate(${i * 2}px, ${-i * 2}px)`;
    node.append(span);
  }
  node.classList.toggle('empty', count === 0);
}

function drawTable() {
  const run = prac.run;
  // The card on the table is out of the deck.
  const inDeck = Math.max(0, run.deck.length - (currentCard(run) ? 1 : 0));
  drawStack($('deck-stack'), inDeck);
  $('deck-count').textContent = inDeck;
  drawStack($('right-stack'), run.right.length);
  $('right-count').textContent = run.right.length;
  drawStack($('missed-stack'), run.missed.length);
  $('missed-count').textContent = run.missed.length;
  $('missed-pile').disabled = run.missed.length === 0;
  $('missed-tip').hidden = run.missed.length === 0;

  const s = practiceStats(run);
  $('stat-answered').textContent = s.answered;
  $('stat-left').textContent = s.left;
  $('stat-accuracy').textContent = s.accuracy === null ? '–' : `${s.accuracy}%`;
  $('stat-streak').textContent = s.streak;
  $('progress-bar').style.width = `${run.total ? (s.done / run.total) * 100 : 0}%`;
  $('round-note').hidden = s.round === 1;
  $('round-note').textContent = `Round ${s.round}: your missed cards, dealt again`;
}

function setJudging(on) {
  $('got-it').disabled = !on;
  $('still-learning').disabled = !on;
}

function dealCard() {
  const run = prac.run;
  // A card deleted in the other tab is skipped.
  while (currentCard(run) && !cardById(currentCard(run))) run.deck.shift();
  drawTable();
  const cardEl = $('play-card');
  cardEl.classList.remove('flipped', 'deal', 'to-right', 'to-missed');
  prac.flipped = false;
  setJudging(false);
  if (practiceDone(run)) { drawSummary(false); return; }
  if (roundOver(run)) { showBetween(); return; }
  $('between').hidden = true;
  $('judge').hidden = prac.mc;
  $('choices').hidden = !prac.mc;
  $('next').hidden = true;
  cardEl.hidden = false;
  drawCard($('play-inner'), cardById(currentCard(run)), { defFirst: prac.defFirst });
  void cardEl.offsetWidth;
  if (!reducedMotion()) cardEl.classList.add('deal');
  if (prac.mc) {
    drawChoices();
    $('flip-hint').textContent = prac.defFirst ? 'Which word is it? Pick one of the four.'
      : 'What does it mean? Pick one of the four.';
  } else {
    $('flip-hint').textContent = prac.defFirst ? 'What word is it? Tap the card (or press Space) to flip it.'
      : 'What does it mean? Tap the card (or press Space) to flip it.';
  }
}

// ---------- Multiple choice ----------

function drawChoices() {
  prac.answered = null;
  prac.choices = choicesFor(data, currentCard(prac.run), prac.defFirst ? 'word' : 'definition');
  const box = $('choices');
  box.replaceChildren();
  box.classList.remove('answered');
  box.classList.toggle('words', prac.defFirst);
  prac.choices.forEach((c, i) => {
    const b = el('button', 'wf-choice');
    b.type = 'button';
    b.append(el('span', 'wf-choice-key', String(i + 1)));
    const body = el('span', 'wf-choice-text');
    if (!prac.defFirst) body.append(el('i', 'wf-choice-pos', c.pos), ' ');
    body.append(c.text);
    b.append(body);
    b.addEventListener('click', () => choose(i));
    box.append(b);
  });
}

function choose(i) {
  if (!prac.mc || prac.answered !== null || prac.moving || !prac.choices[i]) return;
  const pick = prac.choices[i];
  prac.answered = pick.right;
  const buttons = [...$('choices').children];
  $('choices').classList.add('answered');
  buttons.forEach((b, k) => {
    b.disabled = true;
    if (prac.choices[k].right) b.classList.add('is-right');
  });
  if (!pick.right) {
    buttons[i].classList.add('is-wrong');
    // Say whose definition (or which word) the wrong pick was.
    const other = cardById(pick.id);
    if (other && !prac.defFirst) buttons[i].querySelector('.wf-choice-text').append(el('small', 'wf-choice-whose', `That's “${other.word}”.`));
  }
  $('play-card').classList.add('flipped');
  prac.flipped = true;
  $('flip-hint').textContent = pick.right ? 'Right!' : 'Not this time. The right answer is in green.';
  $('flip-hint').className = `wf-flip-hint ${pick.right ? 'right' : 'wrong'}`;
  $('next').hidden = false;
  $('next').focus({ preventScroll: true });
}

$('next').addEventListener('click', () => {
  if (prac.answered === null) return;
  $('flip-hint').className = 'wf-flip-hint';
  moveCard(prac.answered);
});

// The deck ran out with cards in the missed pile: a pause to look through them before they come again.
function showBetween() {
  const n = prac.run.missed.length;
  $('play-card').hidden = true;
  $('judge').hidden = true;
  $('choices').hidden = true;
  $('next').hidden = true;
  $('between').hidden = false;
  $('between-title').textContent = `Round ${prac.run.round} done`;
  $('between-text').textContent = `${n} card${n === 1 ? '' : 's'} in the missed pile. Click the pile to look through `
    + `${n === 1 ? 'it' : 'them'}, then deal ${n === 1 ? 'it' : 'them'} again.`;
  $('flip-hint').textContent = '';
  $('deal-missed').focus({ preventScroll: true });
}

$('deal-missed').addEventListener('click', () => {
  prac.run = nextRound(prac.run);
  dealCard();
  $('play-card').focus({ preventScroll: true });
});

flipper($('play-card'), (flipped) => {
  if (prac.moving || prac.mc) return;
  if (flipped) prac.flipped = true;
  if (prac.flipped) {
    setJudging(true);
    $('flip-hint').textContent = 'Did you get it right?';
  }
}, () => !prac.mc || prac.answered !== null);

function judge(knewIt) {
  if (!playing() || prac.mc || !prac.flipped || prac.moving || !currentCard(prac.run)) return;
  moveCard(knewIt);
}

// Marks the card on the table and sends it flying to the right or missed pile.
function moveCard(knewIt) {
  if (prac.moving || !currentCard(prac.run)) return;
  prac.moving = true;
  setJudging(false);
  prac.run = markCard(prac.run, knewIt);
  const cardEl = $('play-card');
  const pile = document.querySelector(knewIt ? '.wf-right' : '.wf-missed');
  const land = () => {
    prac.moving = false;
    pile.classList.remove('bump');
    void pile.offsetWidth;
    pile.classList.add('bump');
    dealCard();
    if (!$('play-card').hidden) $('play-card').focus({ preventScroll: true });
  };
  if (reducedMotion()) { land(); return; }
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    land();
  };
  cardEl.addEventListener('animationend', finish, { once: true });
  setTimeout(finish, 600);
  cardEl.classList.remove('deal');
  cardEl.classList.add(knewIt ? 'to-right' : 'to-missed');
}
$('got-it').addEventListener('click', () => judge(true));
$('still-learning').addEventListener('click', () => judge(false));
$('end').addEventListener('click', () => {
  if (prac.run.answers > 0 && !window.confirm('End this deck now? You will see your results so far.')) return;
  drawSummary(true);
});

// ---------- Looking through the missed pile ----------

const review = { ids: [], at: 0 };

function openReview() {
  if (!playing() || prac.run.missed.length === 0) return;
  review.ids = [...prac.run.missed];
  review.at = 0;
  drawReview();
  $('review-dialog').showModal();
  $('review-card').focus();
}

function drawReview() {
  const card = cardById(review.ids[review.at]);
  $('review-card').classList.remove('flipped');
  if (card) drawCard($('review-inner'), card, { defFirst: prac.defFirst });
  $('review-count').textContent = `Card ${review.at + 1} of ${review.ids.length}`;
  $('review-prev').disabled = review.at === 0;
  $('review-next').disabled = review.at === review.ids.length - 1;
}

function stepReview(by) {
  const at = review.at + by;
  if (at < 0 || at >= review.ids.length) return;
  review.at = at;
  drawReview();
}

$('missed-pile').addEventListener('click', openReview);
$('review-prev').addEventListener('click', () => stepReview(-1));
$('review-next').addEventListener('click', () => stepReview(1));
$('review-close').addEventListener('click', () => $('review-dialog').close());
$('review-dialog').addEventListener('click', (e) => { if (e.target === $('review-dialog')) $('review-dialog').close(); });
$('review-dialog').addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') stepReview(-1);
  if (e.key === 'ArrowRight') stepReview(1);
});
$('review-dialog').addEventListener('close', () => {
  const target = $('play-card').hidden ? $('deal-missed') : $('play-card');
  target.focus({ preventScroll: true });
});
flipper($('review-card'));

document.addEventListener('keydown', (e) => {
  if (!playing() || $('review-dialog').open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.closest('input, select, textarea')) return;
  if (e.key === ' ' && e.target !== $('play-card') && !$('play-card').hidden && !e.target.closest('button')) {
    e.preventDefault();
    $('play-card').click();
  }
  if (prac.mc) {
    if (/^[1-4]$/.test(e.key) && prac.answered === null) choose(Number(e.key) - 1);
    if (e.key === 'Enter' && prac.answered !== null && e.target !== $('next')) { e.preventDefault(); $('next').click(); }
  } else {
    if (e.key === '1') judge(false);
    if (e.key === '2') judge(true);
  }
  if (e.key === 'm' || e.key === 'M') openReview();
});

// ---------- End of the deck ----------

function drawSummary(endedEarly) {
  $('play').hidden = true;
  $('summary').hidden = false;
  const run = prac.run;
  const s = practiceStats(run);
  $('summary-title').textContent = endedEarly ? 'Practice ended' : 'Deck done!';
  const stats = $('summary-stats');
  stats.replaceChildren();
  for (const [label, value] of [
    ['Cards', run.total], ['Right first try', `${s.firstTry} of ${run.total}`],
    ['Score', s.accuracy === null ? '–' : `${s.accuracy}%`], ['Best streak', s.bestStreak],
  ]) {
    const div = el('div');
    div.append(el('dt', '', label), el('dd', '', String(value)));
    stats.append(div);
  }
  const missed = missedList(run).filter((m) => cardById(m.id));
  $('summary-text').textContent = missed.length === 0
    ? (endedEarly ? '' : `You got all ${run.total} right the first time!`)
    : 'Missed at least once:';
  const list = $('review');
  list.replaceChildren();
  for (const { id, times } of missed) {
    const li = el('li', '', cardById(id).word);
    li.append(' ', el('small', '', `×${times}`));
    list.append(li);
  }
  $('again-learning').hidden = missed.length === 0;
}

$('again').addEventListener('click', () => startRun(prac.ids.filter(cardById)));
$('again-learning').addEventListener('click', () => startRun(missedList(prac.run).map((m) => m.id).filter(cardById)));
$('change').addEventListener('click', drawSetup);

// ---------- Start ----------

resetMaker();
drawLibrary();
showTab(location.hash === '#practice' || (location.hash !== '#make' && data.cards.length > 0) ? 'practice' : 'make');
window.addEventListener('hashchange', () => {
  if (location.hash === '#make' || location.hash === '#practice') showTab(location.hash.slice(1));
});
