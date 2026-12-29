// Runs the Ghost Hop page: picking levels, taking runs, turning them into ghosts, digging.
import { CHARACTERS, findCharacter } from '../../characters/js/characters.js';
import { sounds, setMuted } from '../../characters/js/audio.js';
import {
  WORLDS, fmt, fmtHop, hopsToReach, status, solutions, meeting, lineRange, starsFor, teamHint, buriedHint, makeLevel,
} from './game.js';
import { LEVELS } from './levels.js';
import { createStage, TINTS, HERO_TINT } from './stage.js';

const $ = (id) => document.getElementById(id);
const stage = createStage($('stage'));

// ---- What is saved ----
const KEY = 'gh-progress';
const saved = { stars: {}, surprise: {}, hero: 'epsilon', sound: true, at: ['first', 0] };
try {
  const old = JSON.parse(localStorage.getItem(KEY));
  if (old && typeof old === 'object') Object.assign(saved, old);
} catch { /* start fresh */ }
if (!saved.stars || typeof saved.stars !== 'object') saved.stars = {};
if (!saved.surprise || typeof saved.surprise !== 'object') saved.surprise = {};
if (!CHARACTERS.some((c) => c.id === saved.hero)) saved.hero = 'epsilon';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* private window */ } };
const starsOf = (world, i) => Math.min(3, Math.max(0, Number(saved.stars[`${world}-${i}`]) || 0));

// ---- The level being played ----
const SURPRISE = 6;
let world = 'first';
let index = 0;
let level, target;
let picks = [];      // the hops of the finished runs
let ghosts = [];     // their runners on the stage
let me = null;
let hop = null;      // the hop picked for this run
let beat = 0;
let phase = 'pick';  // pick, run, landed, missed, won (and dig for buried treasure)
let busy = false;
let again = false;   // the button was pressed during a hop: hop once more after it
let misses = 0;
let asked = 0;
let spot = null;
let turn = 0;        // goes up with every new level, so an old animation can't finish into it

const buried = () => Boolean(level.ghosts);
const f = (n) => fmt(n, level.den);
const h = (n) => fmtHop(n, level.den);
const runCount = () => level.runs.length;
const many = (k) => `${k} ${k === 1 ? 'hop' : 'hops'}`;
const say = (text, mood = '', math = []) => {
  $('say').className = `gh-say ${mood}`;
  $('say').textContent = text;
  math.forEach((line) => {
    const span = document.createElement('span');
    span.className = 'gh-math';
    span.textContent = line;
    $('say').append(span);
  });
};
const voice = () => findCharacter(saved.hero).voice;
const button = (label, press) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.addEventListener('click', press);
  return b;
};

function load(newWorld, newIndex, fresh = true) {
  turn++;
  world = newWorld;
  index = newIndex;
  if (fresh) level = index === SURPRISE ? makeLevel(world) : LEVELS[world][index];
  saved.at = [world, index];
  save();
  target = buried() ? meeting(level.ghosts) : { at: level.treasure };
  picks = [];
  ghosts = [];
  me = null;
  hop = null;
  beat = 0;
  misses = 0;
  asked = 0;
  spot = null;
  busy = false;
  again = false;
  phase = buried() ? 'dig' : 'pick';
  const starts = buried() ? level.ghosts.map((g) => g.start) : level.runs.map((r) => r.start);
  stage.setLevel({ ...lineRange(level), den: level.den, starts }, buried() ? null : level.treasure);
  if (buried()) {
    ghosts = level.ghosts.map((g, i) => stage.add({ hero: saved.hero, start: g.start, ghost: true, tint: TINTS[i], tag: `${i + 1}: ${h(g.hop)}` }));
    say('Your ghosts got loose! Work out the number where they will land together, and put the X there.');
  } else {
    newRunner();
    say(world === 'first' && index === 0
      ? 'Pick a hop, then hop to the treasure. Look at run 2 before you choose!'
      : 'Pick a hop for run 1. It has to work with your next runs too.');
  }
  draw();
}

// A level the student picked: on small screens, bring the board up so the buttons under it show too.
function open(newWorld, newIndex) {
  load(newWorld, newIndex);
  if ($('go').getBoundingClientRect().bottom > window.innerHeight) $('goal').scrollIntoView({ block: 'start' });
}

function newRunner() {
  me = stage.add({ hero: saved.hero, start: level.runs[picks.length].start, tint: HERO_TINT, tag: 'You' });
}

// ---- The parts of the page around the stage ----
function drawMenus() {
  $('worlds').replaceChildren(...WORLDS.map((w) => {
    const b = button(w.name, () => open(w.id, Math.max(0, LEVELS[w.id].findIndex((_, i) => !starsOf(w.id, i)))));
    const count = document.createElement('span');
    count.className = 'gh-count';
    count.textContent = `${LEVELS[w.id].reduce((n, _, i) => n + starsOf(w.id, i), 0)}★`;
    b.append(count);
    b.title = w.about;
    b.setAttribute('aria-pressed', w.id === world);
    return b;
  }));
  const levels = LEVELS[world].map((_, i) => {
    const stars = starsOf(world, i);
    const b = button(String(i + 1), () => open(world, i));
    b.setAttribute('aria-label', `Level ${i + 1}${stars ? `, ${stars} of 3 stars` : ''}`);
    b.append(Object.assign(document.createElement('span'), { className: 'gh-stars', textContent: '★'.repeat(stars) }));
    return b;
  });
  const extra = button('Surprise', () => open(world, SURPRISE));
  const done = Number(saved.surprise[world]) || 0;
  extra.append(Object.assign(document.createElement('span'), { className: 'gh-stars', textContent: done ? `${done} opened` : '' }));
  levels.push(extra);
  levels.forEach((b, i) => { if (i === index) b.setAttribute('aria-current', 'true'); });
  $('levels').replaceChildren(...levels);
  $('heroes').replaceChildren(Object.assign(document.createElement('span'), { textContent: 'Play as' }), ...CHARACTERS.map((c) => {
    const b = button(c.name, () => {
      if (saved.hero === c.id) return;
      saved.hero = c.id;
      save();
      load(world, index, false);
    });
    b.setAttribute('aria-pressed', c.id === saved.hero);
    return b;
  }));
}

function drawGoal() {
  if (buried()) {
    $('goal').textContent = `${WORLDS.find((w) => w.id === world).name}: where do Ghost 1 and Ghost 2 land together?`;
    return;
  }
  const run = Math.min(picks.length + 1, runCount());
  $('goal').textContent = `Treasure on ${f(level.treasure)} · needs ${runCount()} of you on the same hop · Run ${run} of ${runCount()}`;
}

function drawCards() {
  const cards = $('cards');
  $('dig').hidden = !buried();
  if (buried()) {
    cards.replaceChildren();
    $('dig-spot').textContent = spot === null ? '?' : f(spot);
    return;
  }
  const run = level.runs[Math.min(picks.length, runCount() - 1)];
  const shut = busy || phase !== 'pick';
  // Keep the same buttons while a run goes on, so the keyboard focus stays put.
  const key = `${turn}/${picks.length}`;
  if (cards.dataset.key !== key) {
    cards.dataset.key = key;
    cards.replaceChildren(...run.hops.map((n) => {
      const b = button(h(n), () => {
        hop = n;
        sounds.pop();
        stage.dress(me, { tag: h(n) });
        draw();
      });
      b.dataset.hop = n;
      return b;
    }));
  }
  cards.querySelectorAll('button').forEach((b) => {
    b.disabled = shut;
    b.setAttribute('aria-pressed', Number(b.dataset.hop) === hop);
  });
}

function goLabel() {
  if (phase === 'won') return index === SURPRISE ? 'Another surprise' : index === SURPRISE - 1 ? 'Try a surprise' : 'Next level';
  if (phase === 'landed') return '⏪ Rewind';
  if (phase === 'missed') return buried() ? 'Try again' : '⏪ Try again';
  return buried() ? 'Dig here!' : 'Hop!';
}

function drawButtons() {
  const go = $('go');
  go.textContent = goLabel();
  // While a run's hops play, the button stays on: a quick second press means one more hop.
  go.disabled = (busy && phase !== 'run') || (phase === 'pick' && hop === null) || (phase === 'dig' && spot === null);
  $('hint').disabled = busy || !['pick', 'dig'].includes(phase);
  $('erase').hidden = buried() || !picks.length || phase === 'won';
  $('erase').disabled = busy;
  $('restart').hidden = phase === 'won' || (buried() ? true : !picks.length && phase === 'pick');
  $('dig-less').disabled = $('dig-more').disabled = busy || phase !== 'dig';
  $('stage').classList.toggle('digging', phase === 'dig' && !busy);
}

// The table: where everyone is after each hop, and the runs still to come.
function drawTable() {
  const rows = [];
  if (buried()) level.ghosts.forEach((g, i) => rows.push({ name: `Ghost ${i + 1}`, tint: i, start: g.start, hop: g.hop, upTo: beat }));
  else {
    picks.forEach((p, i) => rows.push({ name: `Ghost ${i + 1}`, tint: i, start: level.runs[i].start, hop: p, upTo: hopsToReach(level.runs[i].start, p, level.treasure) }));
    if (picks.length < runCount()) rows.push({ name: 'You', tint: 3, start: level.runs[picks.length].start, hop, upTo: beat });
  }
  const last = Math.max(...rows.map((r) => r.upTo), 0);
  const cell = (tag, text, cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls });
  const table = cell('table', '', 'gh-table');
  const head = document.createElement('tr');
  head.append(cell('th', ''), cell('th', 'Start'), ...Array.from({ length: last }, (_, k) => cell('th', `Hop ${k + 1}`)));
  table.append(document.createElement('thead'), document.createElement('tbody'));
  table.tHead.append(head);
  const body = table.tBodies[0];
  const goal = buried() ? (phase === 'won' ? target.at : null) : level.treasure;
  rows.forEach((r) => {
    const tr = document.createElement('tr');
    tr.style.setProperty('--who', `var(--gh-r${r.tint})`);
    tr.append(cell('th', r.hop === null ? r.name : `${r.name} (${h(r.hop)})`));
    for (let k = 0; k <= last; k++) {
      const pos = r.start + (r.hop || 0) * k;
      tr.append(cell('td', k <= r.upTo ? f(pos) : '', k <= r.upTo && k > 0 && pos === goal ? 'hit' : ''));
    }
    body.append(tr);
  });
  if (!buried()) {
    level.runs.slice(picks.length + 1).forEach((r, i) => {
      const tr = cell('tr', '', 'next');
      tr.append(cell('th', `Run ${picks.length + 2 + i}`), cell('td', f(r.start)));
      const td = cell('td', `hops: ${r.hops.map(h).join('  ')}`, 'wide');
      td.colSpan = Math.max(1, last);
      tr.append(td);
      body.append(tr);
    });
  }
  $('log').replaceChildren(table);
}

function draw() {
  drawMenus();
  drawGoal();
  drawCards();
  drawButtons();
  drawTable();
  stage.beat(beat ? `Hop ${beat}` : '');
}

// ---- Playing ----

function win(math) {
  phase = 'won';
  const stars = starsFor(misses);
  if (index === SURPRISE) saved.surprise[world] = (Number(saved.surprise[world]) || 0) + 1;
  else saved.stars[`${world}-${index}`] = Math.max(stars, starsOf(world, index));
  save();
  sounds.cheer();
  const praise = stars === 3 ? 'Perfect teamwork, first try!' : 'You did it together!';
  say(`${index === SURPRISE ? '' : `${'★'.repeat(stars)} `}${praise}`, 'good', math);
}
// "0 + 3 × 4 = 12"
const story = (start, by, k, at) => `${f(start)} ${by < 0 ? '−' : '+'} ${k} × ${f(Math.abs(by))} = ${f(at)}`;

async function hopOnce() {
  const now = turn;
  busy = true;
  phase = 'run';
  beat++;
  const run = level.runs[picks.length];
  const moves = [];
  ghosts.forEach((g, i) => {
    const total = hopsToReach(level.runs[i].start, picks[i], level.treasure);
    if (beat <= total) moves.push([g, g.start + picks[i] * beat]);
    else if (beat === total + 1) stage.fade(g);
  });
  moves.push([me, run.start + hop * beat]);
  draw();
  sounds.jump(0.8 + beat * 0.09);
  await stage.hop(moves);
  if (now !== turn) return;
  busy = false;

  const pos = run.start + hop * beat;
  const where = status(run.start, hop, beat, level.treasure);
  if (where === 'going') {
    if (again) { again = false; hopOnce(); return; }
    draw();
    return;
  }
  again = false;
  if (where === 'on') landed();
  else {
    miss(where === 'past'
      ? `You hopped right over the treasure! Hop ${beat} put you on ${f(pos)}.`
      : `That hop takes you away from the treasure. You're on ${f(pos)}, and it's on ${f(level.treasure)}.`);
  }
  draw();
}

function landed() {
  const first = picks.length ? hopsToReach(level.runs[0].start, picks[0], level.treasure) : beat;
  if (beat !== first) {
    const who = picks.length > 1 ? 'Your ghosts land' : 'Your ghost lands';
    miss(`So close! You landed on hop ${beat}. ${who} on hop ${first}. You need to be there on the same hop.`);
    return;
  }
  if (picks.length + 1 < runCount()) {
    phase = 'landed';
    sounds.land();
    const left = runCount() - picks.length - 1;
    say(`You landed on ${f(level.treasure)} on hop ${beat}! The chest needs ${left} more of you. Rewind to turn this run into a ghost.`, 'good');
    return;
  }
  const all = [...picks, hop];
  win(all.map((p, i) => `${i < picks.length ? `Ghost ${i + 1}` : 'You'}: ${story(level.runs[i].start, p, beat, level.treasure)}`));
  stage.openChest(level.treasure);
}

function miss(text) {
  phase = 'missed';
  misses++;
  sounds.oops(voice());
  say(text, 'miss');
}

async function rewind() {
  const now = turn;
  const kept = phase === 'landed';
  busy = true;
  draw();
  if (kept) {
    const i = picks.length;
    stage.dress(me, { ghost: true, tint: TINTS[i], tag: `${i + 1}: ${h(hop)}` });
  }
  await stage.rewind(() => sounds.step());
  if (now !== turn) return;
  if (kept) {
    ghosts.push(me);
    picks.push(hop);
    newRunner();
    sounds.pop();
    const beats = hopsToReach(level.runs[0].start, picks[0], level.treasure);
    say(`${picks.length > 1 ? 'Your ghosts land' : 'Your ghost lands'} on hop ${beats}. Now it's your turn from ${f(me.start)}: be there on hop ${beats} too!`);
  } else {
    stage.dress(me, { tag: 'You' });
    say(picks.length && !solutions(level, picks).length && misses > 2
      ? 'Hmm… maybe it is not this run. Would your ghost work better with a different hop?'
      : 'Pick a different hop and go again.');
  }
  hop = null;
  beat = 0;
  asked = 0;
  phase = 'pick';
  busy = false;
  draw();
}

async function dig() {
  const now = turn;
  busy = true;
  phase = 'run';
  draw();
  say(`Digging at ${f(spot)}. Here come the ghosts…`);
  for (;;) {
    beat++;
    const places = level.ghosts.map((g) => g.start + g.hop * beat);
    draw();
    sounds.jump(0.8 + beat * 0.09);
    await stage.hop(ghosts.map((g, i) => [g, places[i]]));
    if (now !== turn) return;
    const [a, b] = places;
    if (a === b) {
      busy = false;
      if (a === spot) {
        win(level.ghosts.map((g, i) => `Ghost ${i + 1}: ${story(g.start, g.hop, beat, a)}`));
        stage.openChest(a);
      } else miss(`The ghosts landed together on ${f(a)}, on hop ${beat}. You dug at ${f(spot)}.`);
      break;
    }
    const lost = level.ghosts.findIndex((g) => status(g.start, g.hop, beat, spot) !== 'going');
    if (lost >= 0) {
      busy = false;
      const how = status(level.ghosts[lost].start, level.ghosts[lost].hop, beat, spot);
      const why = how === 'on' ? `Ghost ${lost + 1} got to ${f(spot)} on hop ${beat}, but Ghost ${2 - lost} was on ${f(places[1 - lost])}.`
        : `Ghost ${lost + 1} ${how === 'past' ? `hopped past ${f(spot)}` : `is hopping away from ${f(spot)}`}. After ${many(beat)} the ghosts are on ${f(a)} and ${f(b)}.`;
      miss(why);
      break;
    }
  }
  draw();
}

async function buriedAgain() {
  const now = turn;
  busy = true;
  draw();
  await stage.rewind(() => sounds.step());
  if (now !== turn) return;
  beat = 0;
  phase = 'dig';
  busy = false;
  say('Move the X and dig again.');
  draw();
}

$('go').addEventListener('click', () => {
  if (busy) { if (phase === 'run' && !buried()) again = true; return; }
  if (phase === 'won') {
    // The next level that has a place of its own; the last one leads to surprises.
    open(world, Math.min(index + 1, SURPRISE));
  } else if (phase === 'landed') rewind();
  else if (phase === 'missed') (buried() ? buriedAgain : rewind)();
  else if (buried()) dig();
  else hopOnce();
});

$('hint').addEventListener('click', () => {
  say(buried() ? buriedHint(level, asked) : teamHint(level, picks, asked));
  asked++;
});

$('erase').addEventListener('click', () => {
  if (busy || !picks.length) return;
  stage.reset();
  stage.remove(me);
  stage.remove(ghosts.pop());
  picks.pop();
  misses++;
  hop = null;
  beat = 0;
  asked = 0;
  phase = 'pick';
  newRunner();
  say(`Ghost ${picks.length + 1} is gone. Pick a new hop for run ${picks.length + 1}.`);
  $('cards').dataset.key = '';
  draw();
});

$('restart').addEventListener('click', () => {
  // The misses stay, so starting over isn't a way back to three stars. Picking the level again is.
  const kept = misses;
  load(world, index, false);
  misses = kept;
});

function moveSpot(to) {
  if (busy || phase !== 'dig') return;
  const { min, max } = lineRange(level);
  spot = Math.max(min, Math.min(max, to));
  stage.setMark(spot);
  draw();
}
$('dig-less').addEventListener('click', () => moveSpot((spot ?? 0) - 1));
$('dig-more').addEventListener('click', () => moveSpot((spot ?? 0) + 1));
$('stage').addEventListener('pointerdown', (e) => { if (buried()) moveSpot(stage.numberAt(e.clientX)); });

$('sound').checked = saved.sound !== false;
setMuted(!$('sound').checked);
$('sound').addEventListener('change', () => {
  saved.sound = $('sound').checked;
  setMuted(!saved.sound);
  save();
});

const [w0, i0] = Array.isArray(saved.at) ? saved.at : [];
load(LEVELS[w0] ? w0 : 'first', Number.isInteger(i0) && i0 >= 0 && i0 <= SURPRISE ? i0 : 0);
