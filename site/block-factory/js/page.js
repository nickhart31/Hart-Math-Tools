// The Block Factory page: settings, the turn from pile to pile, and the summary.
import {
  BIN, PILES, JAMS, SQUARE_MAXES, CUBE_MAXES, cleanSettings, newGame, deal, build, buildGolden, late, hint,
  maxSide, valueOf, power, keyOf, starsFor,
} from './game.js';
import { createStage } from './stage.js';
import { sounds, setMuted } from '../../characters/js/audio.js';

const $ = (id) => document.getElementById(id);
const num = (n) => n.toLocaleString('en-US');
const quiet = window.matchMedia('(prefers-reduced-motion: reduce)');

function load(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value && typeof value === 'object' ? value : {};
  } catch {
    return {};
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private browsing: nothing is kept between visits.
  }
}

const saved = load('bf-settings');
let settings = cleanSettings(saved);
let sound = saved.sound !== false;
let progress = { skill: {}, built: {}, best: {} };
for (const part of Object.keys(progress)) {
  for (const [key, value] of Object.entries(load('bf-progress')[part] ?? {})) if (Number.isFinite(value)) progress[part][key] = value;
}
const bestKey = () => `${settings.squares}-${settings.cubes}-${settings.belt}`;
const saveSettings = () => save('bf-settings', { ...settings, sound });

let game = null;
let shift = 0; // goes up with every shift, so the steps of an ended one stop
let ready = false; // the student can stretch and build
let next = null; // waiting for the student to press Next
let shape = 'square';
let side = 2;

const stage = createStage($('stage'), {
  onSide: (n) => setSide(n),
  onFrame: (dt) => ride(dt),
  still: () => quiet.matches,
});
const S = stage.state;

/** Wait on the stage's clock, so Pause holds everything. */
function wait(seconds) {
  const until = { left: seconds };
  return new Promise((done) => { until.done = done; waits.add(until); });
}
const waits = new Set();

// ---------- Screens and settings ----------

function show(screen) {
  for (const id of ['setup', 'play', 'summary']) $(id).hidden = id !== screen;
  document.querySelector('main').classList.toggle('playing', screen === 'play');
  window.scrollTo(0, 0);
}

function fillSelect(id, maxes, mark, off) {
  $(id).replaceChildren(...maxes.map((n) => new Option(`${n}${mark} = ${num(n ** (mark === '²' ? 2 : 3))}`, n)), new Option(off, 0));
}

function showSettings() {
  for (const id of ['squares', 'cubes', 'belt']) $(id).value = settings[id];
  const best = progress.best[bestKey()];
  $('best').textContent = best ? `Best score with these settings: ${num(best)}` : '';
}

function changeSettings(event) {
  const now = { squares: Number($('squares').value), cubes: Number($('cubes').value), belt: $('belt').value };
  // One of the two always stays on.
  if (!now.squares && !now.cubes) Object.assign(now, event.target.id === 'squares' ? { cubes: 5 } : { squares: 12 });
  settings = cleanSettings(now);
  saveSettings();
  showSettings();
}

// ---------- The frame ----------

function setSide(n) {
  if (!ready) return;
  const to = Math.max(2, Math.min(maxSide(settings, shape), n));
  if (to !== side) sounds.step();
  side = to;
  drawTools();
}

function setShape(to) {
  if (!ready || game.golden || !maxSide(settings, to)) return;
  shape = to;
  side = Math.min(side, maxSide(settings, to));
  drawTools();
}

function drawTools() {
  const max = maxSide(settings, shape);
  $('side').textContent = Array(shape === 'cube' ? 3 : 2).fill(side).join(' × ');
  $('side').classList.toggle('long', shape === 'cube');
  $('square').setAttribute('aria-pressed', shape === 'square');
  $('cube').setAttribute('aria-pressed', shape === 'cube');
  $('square').disabled = !ready || !!game.golden;
  $('cube').disabled = !ready || !!game.golden;
  $('less').disabled = !ready || side <= 2;
  $('more').disabled = !ready || side >= max;
  $('hint').disabled = !ready || !!game.golden || game.pile.hints > 1;
  $('pause').disabled = !ready && !S.paused;
  $('build').disabled = !ready && !next;
  $('build').textContent = next ? (game.over || game.dealt >= PILES ? 'Finish' : 'Next pile') : 'Build';
  if (!ready) return;
  Object.assign(S, { shape, side, canDrag: true, frame: true });
  if (settings.belt === 'practice') {
    // Blocks fill the frame as it stretches, from the pile first and then the bin.
    const value = valueOf(shape, side);
    const fromPile = Math.min(S.size, value);
    const fromBin = game.golden ? 0 : Math.min(game.bin, value - fromPile);
    Object.assign(S, { made: fromPile + fromBin, saved: fromBin, heap: S.size - fromPile, bin: game.bin - fromBin });
  }
}

function drawStats() {
  $('count').textContent = `${game.dealt}/${PILES}`;
  $('bin').textContent = `${game.bin}/${BIN}`;
  $('jams').textContent = settings.belt === 'moving' ? `${game.jams}/${JAMS}` : game.jams;
  $('score').textContent = num(game.score);
  S.jams = game.jams;
}

function say(text, mood = '') {
  $('message').textContent = text;
  $('message').className = `bf-message ${mood}`;
}

// ---------- A shift ----------

function start() {
  shift += 1;
  waits.clear();
  stage.stop();
  game = newGame(settings, progress.skill);
  shape = settings.squares ? 'square' : 'cube';
  next = null;
  ready = false;
  $('shapes').hidden = !settings.squares || !settings.cubes;
  $('pause').hidden = settings.belt !== 'moving';
  setPaused(false);
  Object.assign(S, { max: { square: settings.squares, cube: settings.cubes }, lamps: settings.belt === 'moving', bin: 0 });
  show('play');
  stage.resize();
  $('build').focus({ preventScroll: true });
  arrive(true);
}

/** Roll the pile in. On a moving belt the student can start right away. */
async function arrive(first = false) {
  const now = shift;
  side = 2;
  Object.assign(S, { size: game.pile.size, heap: game.pile.size, at: 0, bin: game.bin, mood: 'ok', made: 0, saved: 0, tag: '', missing: false, golden: false });
  drawStats();
  const count = `${num(game.pile.size)} blocks.`;
  if (first) say(`${count} Stretch the frame to fit them, then press Build.`);
  else if ($('message').classList.contains('good')) $('message').append(` Next: ${count}`);
  else say(count); // the student has read why the last one missed, and pressed Next
  if (settings.belt === 'moving') S.at = 0.22;
  else {
    drawTools();
    await stage.animate(0.7, (t) => { S.at = 0.62 * (1 - (1 - t / 0.7) ** 2); });
    if (now !== shift) return;
  }
  ready = true;
  drawTools();
}

/** Every frame: run the waits, and move the pile along a moving belt. */
function ride(dt) {
  for (const w of [...waits]) {
    w.left -= dt;
    if (w.left <= 0) { waits.delete(w); w.done(); }
  }
  if (!ready || !game || settings.belt !== 'moving' || game.golden || $('play').hidden) return;
  S.at += (dt * 0.78) / game.seconds;
  if (S.at >= 1) {
    S.at = 1;
    tooLate();
  }
}

const tick = (n, all) => sounds.jump(0.7 + (0.8 * n) / all);

/** Fly the blocks for a frame, whether it works or not. */
function flyIn(result, pileSize, bin) {
  const fromPile = Math.min(pileSize, result.value);
  return stage.build({ shape: result.shape, side: result.side, pile: fromPile, bin: Math.min(bin, result.value - fromPile), onGroup: tick });
}

const label = (r) => `${power(r.shape, r.side)} = ${num(r.value)}`;

async function press() {
  if (next) {
    const go = next;
    next = null;
    go();
    return;
  }
  if (!ready || S.paused) return;
  const now = shift;
  const gold = !!game.golden;
  const bin = game.bin;
  const { size } = S;
  const result = gold ? buildGolden(game, side) : build(game, shape, side);
  ready = false;
  drawTools();
  Object.assign(S, { bin, heap: size, mood: 'ok' });
  await flyIn(result, size, gold ? 0 : bin);
  if (now !== shift) return;
  S.tag = label(result);
  if (result.ok) await built(result, now);
  else await missed(result, { size, bin, gold }, now);
}

async function built(result, now) {
  S.mood = 'happy';
  sounds.cheer();
  progress.built[keyOf(result.shape, result.side)] = (progress.built[keyOf(result.shape, result.side)] ?? 0) + 1;
  keep();
  say(`${result.text} +${result.points}`, 'good');
  drawStats();
  if (result.kind === 'left') await stage.leftovers(result.extra, BIN);
  if (now !== shift) return;
  S.bin = game.bin;
  await wait(result.golden ? 1.4 : 1.3);
  if (now !== shift) return;
  if (result.golden) {
    offerGolden();
    return;
  }
  await advance(now);
}

/** The same blocks turn gold, and the student builds the other shape. */
function offerGolden() {
  const { value } = game.golden;
  shape = game.golden.shape;
  side = 2;
  Object.assign(S, { golden: true, size: value, heap: value, made: 0, saved: 0, tag: '', at: 0.62, mood: 'happy' });
  sounds.jump(1.5);
  say(`A golden pile! ${num(value)} is also a perfect ${shape}. Build it for +100.`, 'good');
  ready = true;
  drawTools();
}

async function missed(result, { size, bin, gold }, now) {
  S.mood = 'oops';
  S.missing = result.kind === 'short';
  sounds.oops(220);
  keep();
  say(result.text, 'bad');
  drawStats();
  if (result.kind === 'spill' && !gold) await stage.leftovers(result.extra, BIN - bin);
  if (now !== shift) return;
  await wait(1.8);
  if (now !== shift) return;
  Object.assign(S, { spill: [], bin, heap: size });
  if (!gold && !result.done) {
    // One more try, with some of the time back.
    Object.assign(S, { made: 0, saved: 0, missing: false, tag: '', at: Math.min(S.at, 0.45), mood: 'ok' });
    ready = true;
    drawTools();
    return;
  }
  if (gold) {
    await advance(now);
    return;
  }
  await reveal(result.best, size, bin, now);
}

async function tooLate() {
  const now = shift;
  const { size } = S;
  const { best, text } = late(game);
  ready = false;
  S.mood = 'oops';
  sounds.oops(220);
  keep();
  say(text, 'bad');
  drawStats();
  drawTools();
  Object.assign(S, { bin: game.bin, heap: size });
  await reveal(best, size, game.bin, now);
}

/** Show the build that works, then wait for Next so there is time to read. */
async function reveal(best, size, bin, now) {
  await flyIn(best, size, bin);
  if (now !== shift) return;
  S.tag = label(best);
  next = () => advance(shift);
  drawTools();
}

async function advance(now) {
  drawTools();
  S.frame = true;
  await stage.ship();
  if (now !== shift) return;
  S.bin = game.bin;
  if (game.over || !deal(game)) finish();
  else await arrive();
}

function setPaused(on) {
  S.paused = on;
  $('pause').textContent = on ? 'Resume' : 'Pause';
  $('controls').inert = on;
  if (on) $('build').disabled = true;
  else if (game?.pile) drawTools();
}

function keep() {
  progress.skill = { ...game.skill };
  save('bf-progress', progress);
}

// ---------- The end ----------

function finish() {
  shift += 1;
  ready = false;
  next = null;
  waits.clear();
  const shut = settings.belt === 'moving' && game.jams >= JAMS;
  const whole = !shut && !game.pile;
  const record = whole && game.score > (progress.best[bestKey()] ?? 0);
  if (record) progress.best[bestKey()] = game.score;
  keep();
  $('summary-title').textContent = shut ? 'The factory jammed up' : whole ? 'Shift finished' : 'Shift ended early';
  const stars = whole ? starsFor(game) : 0;
  $('stars').hidden = !whole;
  $('stars').innerHTML = `${'<b>★</b>'.repeat(stars)}${'★'.repeat(3 - stars)}`;
  $('stars').setAttribute('aria-label', `${stars} of 3 stars`);
  $('final').textContent = `Score ${num(game.score)}`;
  const n = game.built.length;
  const fixes = game.repaired ? ` You used ${game.repaired} saved block${game.repaired === 1 ? '' : 's'} to fix piles.` : '';
  $('summary-note').textContent = `You built ${n} shape${n === 1 ? '' : 's'}.${fixes}${record ? ' That is your best score with these settings!' : ''}`;
  const misses = [...new Map(game.missed.map((m) => [keyOf(m.shape, m.side), m])).values()].sort((a, b) => a.value - b.value);
  $('practice').hidden = !misses.length;
  $('practice-list').replaceChildren(...misses.map((m) => Object.assign(document.createElement('li'), { textContent: label(m) })));
  drawChart();
  show('summary');
  $('summary-title').focus({ preventScroll: true });
}

function drawChart() {
  let have = 0;
  let all = 0;
  const group = (kind, title) => {
    const cells = [];
    for (let n = 2; n <= maxSide(settings, kind); n += 1) {
      const got = progress.built[keyOf(kind, n)] > 0;
      have += got;
      all += 1;
      cells.push(`<li class="${got ? 'got' : ''}"><b>${got ? num(valueOf(kind, n)) : '?'}</b>${power(kind, n)}</li>`);
    }
    return cells.length ? `<ul class="bf-chart bf-${kind}s" aria-label="${title}">${cells.join('')}</ul>` : '';
  };
  $('chart').innerHTML = group('square', 'Squares') + group('cube', 'Cubes');
  $('warehouse-note').textContent = `You have built ${have} of the ${all} squares and cubes in this range.`;
}

// ---------- Buttons and keys ----------

fillSelect('squares', SQUARE_MAXES, '²', 'No squares');
fillSelect('cubes', CUBE_MAXES, '³', 'No cubes');
$('bin-size').textContent = BIN;
$('pile-count').textContent = PILES;
showSettings();
$('sound').checked = sound;
setMuted(!sound);

for (const id of ['squares', 'cubes', 'belt']) $(id).addEventListener('change', changeSettings);
$('start').addEventListener('click', start);
$('again').addEventListener('click', start);
$('change').addEventListener('click', () => { showSettings(); show('setup'); });
$('clear').addEventListener('click', () => {
  progress = { skill: {}, built: {}, best: progress.best };
  save('bf-progress', progress);
  drawChart();
});
$('square').addEventListener('click', () => setShape('square'));
$('cube').addEventListener('click', () => setShape('cube'));
$('less').addEventListener('click', () => setSide(side - 1));
$('more').addEventListener('click', () => setSide(side + 1));
$('build').addEventListener('click', press);
$('hint').addEventListener('click', () => { say(hint(game)); drawTools(); });
$('pause').addEventListener('click', () => setPaused(!S.paused));
$('quit').addEventListener('click', finish);
$('sound').addEventListener('change', () => { sound = $('sound').checked; setMuted(!sound); saveSettings(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden && ready && settings.belt === 'moving' && !$('play').hidden) setPaused(true);
});

let typed = '';
let typedAt = 0;
document.addEventListener('keydown', (event) => {
  if ($('play').hidden || S.paused || event.ctrlKey || event.metaKey || event.altKey) return;
  const { key } = event;
  if (/^\d$/.test(key)) {
    // Typing 1 then 2 quickly makes 12.
    typed = event.timeStamp - typedAt < 900 ? typed + key : key;
    typedAt = event.timeStamp;
    if (Number(typed) > maxSide(settings, shape)) typed = key;
    setSide(Number(typed));
  } else if (key === 'ArrowUp' || key === 'ArrowRight') setSide(side + 1);
  else if (key === 'ArrowDown' || key === 'ArrowLeft') setSide(side - 1);
  else if (key === 's' || key === 'S') setShape('square');
  else if (key === 'c' || key === 'C') setShape('cube');
  else if (key === 'Enter' && !event.target.closest('button, input')) press();
  else return;
  event.preventDefault();
});
