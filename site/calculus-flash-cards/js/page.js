// The Calculus Flash Cards page: build a deck, deal it one card at a time, and sum it up at the end.
import {
  TOPICS, LEVELS, DIRECTIONS, ALL_CARDS, cardById, cleanSettings, deckCards, choicesFor,
} from './lib/cards.js';
import {
  newSession, currentCardId, isDone, answer, stats, missedList, isValidSession,
} from './lib/session.js';

const SETTINGS_KEY = 'cf-settings';
const SESSION_KEY = 'cf-session';
const GROUP_TAG = { deriv: 'Derivative', integ: 'Integral', rules: 'Rule' };
const LEVEL_LABEL = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

function deckName(s) {
  const topic = s.topic === 'both' ? 'Derivatives and integrals' : TOPICS.find((t) => t.id === s.topic).label;
  const level = LEVELS.find((l) => l.id === s.level).label;
  return `${topic}, ${level.toLowerCase()}`;
}

const $ = (id) => document.getElementById(id);
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function load(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function save(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private browsing: nothing is kept between visits.
  }
}

function tex(el, source, display = false) {
  if (window.katex) {
    window.katex.render(source, el, { displayMode: display, throwOnError: false });
  } else {
    el.textContent = source;
  }
}

let settings = cleanSettings(load(SETTINGS_KEY));
let session = null;
let choices = [];
let answered = false;
let lastRight = false;

// ---------- Setup ----------

function chipRow(rowId, name, options, selected) {
  const row = $(rowId);
  row.replaceChildren();
  for (const o of options) {
    const label = document.createElement('label');
    label.className = 'cf-chip';
    label.innerHTML = `<input type="radio" name="${name}" value="${o.id}"> <span></span> <small></small>`;
    label.querySelector('span').textContent = o.label;
    label.querySelector('input').checked = selected === o.id;
    row.append(label);
  }
}

function drawSetup() {
  chipRow('topic-options', 'topic', TOPICS, settings.topic);
  chipRow('level-options', 'level', LEVELS, settings.level);
  chipRow('direction-options', 'direction', DIRECTIONS, settings.direction);
  updateSetup();
}

function readSetup() {
  const value = (name) => document.querySelector(`#setup input[name=${name}]:checked`)?.value;
  settings = cleanSettings({ topic: value('topic'), level: value('level'), direction: value('direction') });
}

function updateSetup() {
  const n = deckCards(settings).length;
  // Each difficulty chip shows how many cards it would deal for the chosen topic and direction.
  for (const label of document.querySelectorAll('#level-options label')) {
    const level = label.querySelector('input').value;
    label.querySelector('small').textContent = deckCards({ ...settings, level }).length;
  }
  const size = $('deck-size');
  size.textContent = `${deckName(settings)}: ${n} cards`;
  size.classList.toggle('empty', n === 0);
  $('start').disabled = n === 0;
  const dir = DIRECTIONS.find((d) => d.id === settings.direction);
  $('direction-note').textContent = dir.note
    ? `${dir.label}: ${dir.note}.`
    : 'Both: every pair is dealt both ways.';
  const saved = load(SESSION_KEY);
  const canResume = isValidSession(saved, (id) => !!cardById(id)) && !isDone(saved);
  $('resume').hidden = !canResume;
  if (canResume) $('resume').textContent = `Resume last deck (${stats(saved).left} left)`;
}

$('setup').addEventListener('change', () => {
  readSetup();
  save(SETTINGS_KEY, settings);
  updateSetup();
});

$('start').addEventListener('click', () => startSession(deckCards(settings).map((c) => c.id)));

$('resume').addEventListener('click', () => {
  session = load(SESSION_KEY);
  settings = cleanSettings(session.settings);
  showScreen('play');
  drawPiles();
  drawStats();
  dealCard();
});

function startSession(ids) {
  session = newSession(settings, ids);
  save(SESSION_KEY, session);
  showScreen('play');
  drawPiles();
  drawStats();
  dealCard();
}

function showScreen(name) {
  for (const id of ['setup', 'play', 'summary']) $(id).hidden = id !== name;
  if (name === 'setup') updateSetup();
  window.scrollTo({ top: 0 });
}

// ---------- Playing ----------

function drawStack(el, count) {
  el.replaceChildren();
  const layers = Math.min(count, 5);
  for (let i = 0; i < layers; i += 1) {
    const span = document.createElement('span');
    span.style.transform = `translate(${i * 2}px, ${-i * 2}px)`;
    el.append(span);
  }
  el.classList.toggle('empty', count === 0);
}

function drawPiles() {
  // While a card is on the table it is out of the deck: show the deck without it.
  const inDeck = session.deck.length - (currentCardId(session) && !answered ? 1 : 0);
  drawStack($('deck-stack'), inDeck);
  $('deck-count').textContent = inDeck;
  drawStack($('right-stack'), session.right.length);
  $('right-count').textContent = session.right.length;
  drawStack($('missed-stack'), session.missed.length);
  $('missed-count').textContent = session.missed.length;
}

function drawStats() {
  const s = stats(session);
  $('stat-answered').textContent = s.answered;
  $('stat-left').textContent = s.left;
  $('stat-accuracy').textContent = s.accuracy === null ? '–' : `${s.accuracy}%`;
  $('stat-streak').textContent = s.streak;
  $('progress-bar').style.width = `${session.total ? (s.done / session.total) * 100 : 0}%`;
  const note = $('round-note');
  note.hidden = s.round === 1;
  note.textContent = `Round ${s.round}: your missed cards, dealt again`;
}

function dealCard() {
  const card = cardById(currentCardId(session));
  answered = false;
  const el = $('card');
  el.className = 'cf-card';
  $('card-tag').textContent = `${GROUP_TAG[card.group]} · ${LEVEL_LABEL[card.level]}`;
  $('card-tag').className = `cf-tag ${card.group}`;
  $('card-prompt').textContent = card.prompt;
  tex($('card-math'), card.tex, true);
  const note = $('card-note');
  if (card.note) tex(note, card.note);
  else note.replaceChildren();
  el.querySelector('.cf-back').setAttribute('aria-hidden', 'true');
  el.querySelector('.cf-front').removeAttribute('aria-hidden');

  $('answer-label').textContent = card.answerLabel ? `Pick ${card.answerLabel.replace(' =', '')}:` : 'Pick the answer:';
  choices = choicesFor(card);
  const box = $('answers');
  box.replaceChildren();
  box.classList.remove('answered');
  choices.forEach((choice, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cf-answer${card.textAnswers ? ' text' : ''}`;
    btn.innerHTML = `<span class="cf-key">${i + 1}</span><span class="cf-answer-math"></span>`;
    const math = btn.querySelector('.cf-answer-math');
    if (card.textAnswers) math.textContent = choice;
    else tex(math, choice);
    btn.addEventListener('click', () => pick(i));
    box.append(btn);
  });

  $('hint').hidden = true;
  $('hint').textContent = card.hint;
  $('hint-button').hidden = false;
  $('next').hidden = true;
  drawPiles();

  if (!reducedMotion()) {
    void el.offsetWidth; // restart the deal animation
    el.classList.add('deal');
  }
}

function pick(i) {
  if (answered) return;
  answered = true;
  const card = cardById(currentCardId(session));
  lastRight = choices[i] === card.answer;
  session = answer(session, lastRight);
  save(SESSION_KEY, isDone(session) ? null : session);

  const buttons = [...$('answers').children];
  $('answers').classList.add('answered');
  buttons.forEach((b, j) => {
    b.disabled = true;
    if (choices[j] === card.answer) b.classList.add('is-right');
    else if (j === i) b.classList.add('is-wrong');
  });

  const el = $('card');
  el.classList.remove('deal');
  el.classList.add(lastRight ? 'right' : 'wrong');
  $('card-verdict').textContent = lastRight ? 'Right!' : 'Not quite. Here is the rule:';
  tex($('card-identity'), card.identity, true);
  const backNote = $('card-back-note');
  backNote.textContent = card.name ? card.name : card.hint;
  el.querySelector('.cf-front').setAttribute('aria-hidden', 'true');
  el.querySelector('.cf-back').removeAttribute('aria-hidden');
  el.classList.add('flipped');

  $('hint-button').hidden = true;
  $('hint').hidden = true;
  $('next').hidden = false;
  $('next').textContent = isDone(session) ? 'See my results' : 'Next card';
  $('next').focus({ preventScroll: true });
  drawStats();
}

function afterAnimation(el, className, done) {
  if (reducedMotion()) {
    done();
    return;
  }
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    el.removeEventListener('animationend', finish);
    done();
  };
  el.addEventListener('animationend', finish);
  setTimeout(finish, 600);
  el.classList.add(className);
}

let moving = false;
function nextCard() {
  if (!answered || moving) return;
  moving = true;
  const pile = lastRight ? document.querySelector('.cf-right') : document.querySelector('.cf-missed');
  afterAnimation($('card'), lastRight ? 'to-right' : 'to-missed', () => {
    moving = false;
    pile.classList.remove('bump');
    void pile.offsetWidth;
    pile.classList.add('bump');
    if (isDone(session)) {
      showSummary(false);
      return;
    }
    answered = false;
    dealCard();
  });
}

$('next').addEventListener('click', nextCard);

$('hint-button').addEventListener('click', () => {
  $('hint').hidden = false;
});

$('quit').addEventListener('click', () => {
  if (!window.confirm('End this deck now? You will see your results so far.')) return;
  save(SESSION_KEY, null);
  showSummary(true);
});

document.addEventListener('keydown', (e) => {
  if ($('play').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  if (!answered && /^[1-4]$/.test(e.key)) {
    const i = Number(e.key) - 1;
    if (i < choices.length) pick(i);
  } else if (!answered && (e.key === 'h' || e.key === 'H')) {
    $('hint').hidden = false;
  } else if (answered && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight')) {
    if (document.activeElement === $('next') && e.key !== 'ArrowRight') return; // the button handles it
    e.preventDefault();
    nextCard();
  }
});

// ---------- Summary ----------

function formatTime(ms) {
  const secs = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(secs / 60);
  return `${m}:${String(secs % 60).padStart(2, '0')}`;
}

function showSummary(endedEarly) {
  const s = stats(session);
  $('summary-title').textContent = `${endedEarly ? 'Deck ended' : 'Deck complete!'} (${deckName(settings)})`;
  const items = [
    ['Cards', endedEarly ? `${s.done} of ${session.total}` : session.total],
    ['Right first try', `${s.firstTryPct ?? 0}%`],
    ['Accuracy', s.accuracy === null ? '–' : `${s.accuracy}%`],
    ['Rounds', s.round],
    ['Best streak', s.bestStreak],
    ['Time', formatTime((session.finishedAt || Date.now()) - session.startedAt)],
  ];
  const dl = $('summary-stats');
  dl.replaceChildren();
  for (const [label, value] of items) {
    const div = document.createElement('div');
    div.innerHTML = '<dt></dt><dd></dd>';
    div.querySelector('dt').textContent = label;
    div.querySelector('dd').textContent = value;
    dl.append(div);
  }

  const missed = missedList(session);
  const review = $('review');
  review.replaceChildren();
  review.className = 'cf-review';
  if (missed.length === 0) {
    const p = document.createElement('p');
    p.className = 'cf-perfect';
    p.textContent = s.answered ? 'Every card right on the first try!' : 'No cards answered.';
    review.append(p);
  } else {
    const h = document.createElement('h3');
    h.textContent = `Cards to review (${missed.length})`;
    const ul = document.createElement('ul');
    for (const { id, times } of missed) {
      const card = cardById(id);
      const li = document.createElement('li');
      li.innerHTML = '<span class="cf-review-kind"></span><span class="cf-review-math"></span><span class="cf-review-times"></span>';
      const kind = card.name || GROUP_TAG[card.group];
      li.querySelector('.cf-review-kind').textContent = `${kind}, ${card.dir}`;
      tex(li.querySelector('.cf-review-math'), `\\displaystyle ${card.identity}`);
      li.querySelector('.cf-review-times').textContent = `missed ${times}×`;
      ul.append(li);
    }
    review.append(h, ul);
  }
  $('practice-missed').hidden = missed.length === 0;
  showScreen('summary');
}

$('deal-again').addEventListener('click', () => startSession(deckCards(settings).map((c) => c.id)));
$('practice-missed').addEventListener('click', () => startSession(missedList(session).map((m) => m.id)));
$('change-deck').addEventListener('click', () => {
  drawSetup();
  showScreen('setup');
});

drawSetup();
