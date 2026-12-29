// The Power Pop page: settings, dragging and tapping chains, naming the root, and the chart of what is found.
import {
  SIZE, NEIGHBORS, SQUARE_MAXES, CUBE_MAXES, cleanSettings, targetsFor, powerText, isChain, totalOf, checkTotal,
  newGame, isComplete, chartOf, hintFor, pop, checkRoot, packGame, unpackGame,
} from './game.js';
import { squareSvg, cubeSvg } from './shapes.js';

const SETTINGS_KEY = 'pp-settings';
const ROUND_KEY = 'pp-round';
const BEST_KEY = 'pp-bests';
const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });

function load(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private browsing: nothing is kept between visits.
  }
}

let settings = cleanSettings(load(SETTINGS_KEY));
const savedBest = load(BEST_KEY);
const bests = savedBest && typeof savedBest === 'object' ? savedBest : {};
const bestKey = () => `${settings.squares}-${settings.cubes}`;

let game = null;
let round = 0; // goes up with every game, so an animation from an ended game stops
let path = [];
let busy = false; // naming a number, or tiles are moving
let naming = null;
let hint = null; // { target, path, shown }
let shaky = new Set(); // totals named wrong: they score half until they are claimed
const tileNodes = new Map();

// ---------- Screens and settings ----------

function show(screen) {
  for (const id of ['setup', 'play', 'summary']) $(id).hidden = id !== screen;
  document.querySelector('main').classList.toggle('playing', screen === 'play');
  window.scrollTo(0, 0);
}

function fillSelect(id, maxes, power, off) {
  $(id).replaceChildren(...maxes.map((n) => new Option(`${n}${power} = ${(n ** (power === '²' ? 2 : 3)).toLocaleString('en-US')}`, n)), new Option(off, 0));
}

function showSettings() {
  $('squares').value = settings.squares;
  $('cubes').value = settings.cubes;
  const all = targetsFor(settings);
  $('range').textContent = `${all.length} numbers to find, from ${all[0].value} to ${all.at(-1).value.toLocaleString('en-US')}. The tiles get bigger as you go higher.`;
  const saved = unpackGame(load(ROUND_KEY));
  $('continue').hidden = !saved;
  if (saved) $('continue').textContent = `Continue my round (${foundText(saved)})`;
  const best = bests[bestKey()];
  $('best').textContent = best ? `Best score with these settings: ${best}` : '';
}

function changeSettings(event) {
  const next = { squares: Number($('squares').value), cubes: Number($('cubes').value) };
  // One of the two always stays on.
  if (!next.squares && !next.cubes) next[event.target.id === 'squares' ? 'cubes' : 'squares'] = event.target.id === 'squares' ? 5 : 12;
  settings = cleanSettings(next);
  save(SETTINGS_KEY, settings);
  showSettings();
}

// ---------- Drawing ----------

function drawBoard() {
  const cap = game.targets.at(-1).value;
  const live = new Set(game.board.map((t) => t.id));
  for (const [id, node] of tileNodes) {
    if (!live.has(id)) {
      node.remove();
      tileNodes.delete(id);
    }
  }
  const missing = Array(SIZE).fill(0);
  game.board.forEach((tile, i) => { if (!tileNodes.has(tile.id)) missing[i % SIZE] += 1; });
  game.board.forEach((tile, i) => {
    const [r, c] = [Math.floor(i / SIZE), i % SIZE];
    let node = tileNodes.get(tile.id);
    if (!node) {
      node = document.createElement('button');
      node.type = 'button';
      node.tabIndex = -1;
      const face = document.createElement('span');
      face.textContent = tile.n;
      node.append(face);
      const share = tile.n / cap;
      node.className = `pp-tile b${share < 0.08 ? 1 : share < 0.2 ? 2 : share < 0.4 ? 3 : 4}${tile.n > 999 ? ' long' : ''}`;
      node.style.left = `${(c * 100) / SIZE}%`;
      node.style.top = `${((r - missing[c]) * 100) / SIZE}%`;
      tileNodes.set(tile.id, node);
      $('board').append(node);
      void node.offsetWidth; // start above the board, then fall
    }
    node.dataset.cell = i;
    node.style.top = `${(r * 100) / SIZE}%`;
  });
  game.board.forEach((tile, i) => { tileNodes.get(tile.id).tabIndex = i === 0 ? 0 : -1; });
  drawChain();
}

const nodeAt = (cell) => tileNodes.get(game.board[cell].id);

function drawChain() {
  const total = totalOf(game.board, path);
  game.board.forEach((tile, i) => {
    const node = tileNodes.get(tile.id);
    node.classList.toggle('on', path.includes(i));
    node.classList.toggle('tip', !!hint && hint.path.slice(0, hint.shown).includes(i) && !path.includes(i));
    node.setAttribute('aria-pressed', path.includes(i));
  });
  const points = path.map((i) => `${(i % SIZE) + 0.5},${Math.floor(i / SIZE) + 0.5}`).join(' ');
  $('board').querySelector('svg')?.remove();
  $('board').insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 ${SIZE} ${SIZE}" aria-hidden="true"><polyline class="pp-line" points="${points}"/></svg>`);
  const line = $('total');
  const sumText = path.map((i) => game.board[i].n).join(' + ');
  // A long sum would run onto a second line and move the board.
  line.textContent = !path.length ? 'Connect tiles to add them up' : sumText.length > 26 ? `${path.length} tiles` : sumText;
  if (path.length) {
    if (path.length > 1) line.append(' =');
    else line.textContent = 'Total';
    const sum = document.createElement('b');
    sum.textContent = total;
    line.append(sum);
  }
  $('check').disabled = busy || !path.length;
  $('clear').disabled = busy || !path.length;
  $('hint').disabled = busy;
}

function foundText(round) {
  const { squares, cubes } = chartOf(round);
  const all = [...squares, ...cubes];
  return `${all.filter((e) => e.found).length} of ${all.length} found`;
}

function drawStats() {
  $('score').textContent = game.score;
  $('found').textContent = foundText(game);
}

/**
 * The chart: every value shows from the start. A found one is highlighted and gets its root, which
 * stays hidden until then. `reveal` shows the roots of the missed ones too.
 */
function drawChart(box, fresh = 0, reveal = false) {
  const { squares, cubes } = chartOf(game);
  const row = (title, cls, mark, entries) => {
    if (!entries.length) return '';
    const items = entries.map(({ root, value, found }) => {
      const state = found ? `got${value === fresh ? ' new' : ''}` : reveal ? 'missed' : '';
      const said = found ? `${root}${mark} = ${value}, found` : reveal ? `${root}${mark} = ${value}, missed` : `${value}, not found yet`;
      const power = `${root}<sup>${mark === '²' ? 2 : 3}</sup>`;
      return `<li class="${state}" aria-label="${said}"><b>${value}</b>${found || reveal ? `<small>${power}</small>` : ''}</li>`;
    });
    return `<h3>${title} <span>${entries.filter((e) => e.found).length} of ${entries.length}</span></h3><ul class="${cls}">${items.join('')}</ul>`;
  };
  // How many boxes go in a row on a phone, and how many rows that takes, so the board can fit under them.
  const across = squares.length === 11 || squares.length === 12 ? 12 : 10;
  $('play').style.setProperty('--across', across);
  $('play').style.setProperty('--rows', Math.ceil(squares.length / across) + Math.ceil(cubes.length / 10));
  box.innerHTML = row('Squares', 'pp-squares', '²', squares) + row('Cubes', 'pp-cubes', '³', cubes);
}

function say(text, good = false) {
  $('message').textContent = text;
  $('message').classList.toggle('good', good);
}

// ---------- Chains ----------

/** Add a cell to the chain, or go back to it when it is already there. Returns whether it changed. */
function reach(cell) {
  const at = path.indexOf(cell);
  if (at === path.length - 1 && at >= 0) return false;
  if (at >= 0) path = path.slice(0, at + 1);
  else if (path.length && NEIGHBORS[path.at(-1)].includes(cell)) path = [...path, cell];
  else return false;
  drawChain();
  return true;
}

/** A tap, or Enter on a tile: add it, take the chain back to it, or start again from it. */
function tap(cell) {
  if (busy) return;
  say('');
  if (path.at(-1) === cell) {
    path = path.slice(0, -1);
    drawChain();
  } else if (!reach(cell)) {
    path = [cell];
    drawChain();
  }
}

function clearChain() {
  path = [];
  drawChain();
}

/** Check the total. After a miss, a tapped chain stays so it can be fixed; a dragged one is let go. */
function submit(dragged = false) {
  if (busy || !isChain(path)) return;
  const total = totalOf(game.board, path);
  const result = checkTotal(total, game.targets, settings);
  if (result.hit) {
    startNaming(result.target);
    return;
  }
  say(result.text);
  $('board').classList.remove('miss');
  void $('board').offsetWidth;
  $('board').classList.add('miss');
  if (dragged) clearChain();
}

// Where the finger is, in cells. Only the middle of a tile counts, so diagonals are easy to hit.
function cellAt(x, y) {
  const box = $('board').getBoundingClientRect();
  const [c, r] = [((x - box.left) / box.width) * SIZE, ((y - box.top) / box.height) * SIZE];
  if (c < 0 || r < 0 || c >= SIZE || r >= SIZE) return -1;
  if (Math.hypot(c - Math.floor(c) - 0.5, r - Math.floor(r) - 0.5) > 0.4) return -1;
  return Math.floor(r) * SIZE + Math.floor(c);
}

let drag = null; // { id, start, x, y, moved }

$('board').addEventListener('pointerdown', (event) => {
  const tile = event.target.closest('.pp-tile');
  if (!tile || busy || drag || event.button) return;
  event.preventDefault();
  $('board').setPointerCapture(event.pointerId);
  const cell = Number(tile.dataset.cell);
  drag = { id: event.pointerId, start: cell, x: event.clientX, y: event.clientY, moved: false };
  tap(cell);
});

$('board').addEventListener('pointermove', (event) => {
  if (drag?.id !== event.pointerId) return;
  // A fast drag can jump over a tile between two events, so walk the line between them.
  const [dx, dy] = [event.clientX - drag.x, event.clientY - drag.y];
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 8));
  for (let i = 1; i <= steps; i += 1) {
    const cell = cellAt(drag.x + (dx * i) / steps, drag.y + (dy * i) / steps);
    if (cell >= 0 && (cell !== drag.start || drag.moved)) {
      // Dragging off a tile that the press just took away starts from that tile again.
      if (!drag.moved && path.at(-1) !== drag.start) path = [drag.start];
      drag.moved = true;
      reach(cell);
    }
  }
  drag.x = event.clientX;
  drag.y = event.clientY;
});

function endDrag(event) {
  if (drag?.id !== event.pointerId) return;
  const { moved } = drag;
  drag = null;
  if (!moved) return;
  if (event.type === 'pointerup' && path.length > 1) submit(true);
  else clearChain();
}
$('board').addEventListener('pointerup', endDrag);
$('board').addEventListener('pointercancel', endDrag);
// Screen readers click without a pointer.
$('board').addEventListener('click', (event) => {
  const tile = event.target.closest('.pp-tile');
  if (tile && event.detail === 0) tap(Number(tile.dataset.cell));
});

const STEPS = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
$('board').addEventListener('keydown', (event) => {
  const tile = event.target.closest('.pp-tile');
  if (!tile || busy) return;
  if (event.key.toLowerCase() === 'c' && !event.ctrlKey && !event.metaKey) submit();
  if (event.key === 'Escape') clearChain();
  const step = STEPS[event.key];
  if (!step) return;
  event.preventDefault();
  const cell = Number(tile.dataset.cell);
  const [r, c] = [Math.floor(cell / SIZE) + step[0], (cell % SIZE) + step[1]];
  if (r < 0 || c < 0 || r >= SIZE || c >= SIZE) return;
  tile.tabIndex = -1;
  nodeAt(r * SIZE + c).tabIndex = 0;
  nodeAt(r * SIZE + c).focus();
});

// ---------- Naming ----------

function startNaming(target) {
  busy = true;
  const asks = [...(target.square ? [[target.square, 2]] : []), ...(target.cube ? [[target.cube, 3]] : [])];
  naming = { target, asks, step: 0, tries: 0, typed: '' };
  $('name').hidden = false;
  say('');
  drawChain();
  ask();
  $('pad').querySelector('.go').focus({ preventScroll: true });
}

function ask() {
  const [, power] = naming.asks[naming.step];
  naming.tries = 0;
  naming.typed = '';
  const word = power === 2 ? 'square' : 'cube';
  $('name-title').textContent = naming.step ? `Yes! It's also a perfect ${word}. Name that too:` : `${naming.target.value} is a perfect ${word}! Name it to pop it:`;
  $('power').textContent = power === 2 ? '²' : '³';
  $('value').textContent = naming.target.value;
  $('name-note').textContent = '';
  $('root').textContent = '?';
}

function typeKey(key) {
  if (!naming) return;
  if (key === 'del') naming.typed = naming.typed.slice(0, -1);
  else if (naming.typed.length < 3) naming.typed += key;
  $('root').textContent = naming.typed || '?';
}

function closeNaming() {
  naming = null;
  $('name').hidden = true;
}

function nameIt() {
  if (!naming?.typed) return;
  const { target } = naming;
  const [root, power] = naming.asks[naming.step];
  const result = checkRoot(target.value, power, Number(naming.typed));
  if (result.right) {
    naming.step += 1;
    if (naming.step < naming.asks.length) {
      ask();
      return;
    }
    closeNaming();
    popChain(target);
    return;
  }
  shaky.add(target.value);
  naming.tries += 1;
  naming.typed = '';
  $('root').textContent = '?';
  $('name-note').textContent = `${result.text} Try once more.`;
  if (naming.tries < 2) return;
  closeNaming();
  busy = false;
  clearChain();
  say(`${result.text} ${Array(power).fill(root).join(' × ')} = ${target.value}, so it's ${root}${power === 2 ? '²' : '³'}. The tiles stay on the board.`);
  nodeAt(0).focus({ preventScroll: true });
}

$('pad').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-key="${n}">${n}</button>`).join('')
  + '<button type="button" data-key="del" aria-label="Delete">⌫</button><button type="button" data-key="0">0</button><button type="submit" class="go">Pop!</button>';
$('pad').addEventListener('click', (event) => {
  const { key } = event.target.dataset;
  if (key) typeKey(key);
});
$('name').addEventListener('submit', (event) => {
  event.preventDefault();
  nameIt();
});
document.addEventListener('keydown', (event) => {
  if (!naming || event.ctrlKey || event.metaKey || event.altKey) return;
  if (/^\d$/.test(event.key)) typeKey(event.key);
  else if (event.key === 'Backspace') typeKey('del');
  else if (event.key === 'Enter') nameIt();
  else return;
  event.preventDefault();
});

// ---------- Popping ----------

function pointsText({ target, extra, blast, again, halved, total }) {
  if (again) return 'You already found this one, so it scores no more points.';
  const parts = [`${target} for the number`];
  if (extra) parts.push(`${extra} for a long chain`);
  if (blast) parts.push(`${blast} for the blast`);
  return `+${total} points: ${parts.join(', ')}${halved ? ', then half for the help' : ''}`;
}

async function popChain(target) {
  const now = round;
  const helped = hint?.target.value === target.value;
  const chain = path;
  const result = pop(game, chain, { halved: helped || shaky.has(target.value) });
  shaky.delete(target.value);
  hint = null;

  for (const cell of result.cleared) nodeAt(cell).classList.add(chain.includes(cell) ? 'pop' : 'blast');
  await wait(result.cleared.size > chain.length ? 500 : 340);
  if (now !== round) return;
  const pictures = (target.square ? squareSvg(target.square) : '') + (target.cube ? cubeSvg(target.cube) : '');
  $('shape').innerHTML = `<div>${pictures}</div><p>${powerText(target).replace(' and ', ' = ')} = ${target.value}</p><p class="pp-points">${pointsText(result.points)}</p>`;
  $('shape').hidden = false;
  path = [];
  game = result.game;
  drawStats();
  drawChart($('chart'), result.points.again ? 0 : target.value);
  save(ROUND_KEY, isComplete(game) ? null : packGame(game));
  await wait(1900);
  if (now !== round) return;
  $('shape').hidden = true;
  if (isComplete(game)) {
    finish();
    return;
  }
  drawBoard();
  drawStats();
  say(result.points.again ? `You already found ${target.value}.` : `Found ${target.value}! +${result.points.total}`, true);
  await wait(380);
  if (now !== round) return;
  busy = false;
  drawChain();
  nodeAt(0).focus({ preventScroll: true });
}

$('hint').addEventListener('click', () => {
  if (busy) return;
  hint ??= { ...hintFor(game), shown: 0 };
  hint.shown = Math.min(hint.shown + 1, hint.path.length);
  const glow = hint.shown === 1 ? 'The glowing tile is' : `The ${hint.shown} glowing tiles are`;
  say(hint.shown === hint.path.length
    ? hint.shown === 1 ? 'The glowing tile is a square or a cube all by itself.' : `The ${hint.shown} glowing tiles add up to a square or a cube.`
    : `${glow} part of a square or a cube worth half points.`);
  drawChain();
});
$('check').addEventListener('click', () => submit());
$('clear').addEventListener('click', clearChain);

// ---------- Games ----------

/** Play a new round, or go on with a saved one. */
function start(saved = null) {
  round += 1;
  game = saved ?? newGame(settings);
  settings = game.settings;
  path = [];
  hint = null;
  busy = false;
  shaky = new Set();
  closeNaming();
  resetQuit();
  $('shape').hidden = true;
  $('board').replaceChildren();
  tileNodes.clear();
  save(ROUND_KEY, packGame(game));
  show('play');
  say('');
  drawBoard();
  drawStats();
  drawChart($('chart'));
}

function finish() {
  round += 1;
  closeNaming();
  save(ROUND_KEY, null);
  const all = isComplete(game);
  const before = bests[bestKey()] ?? 0;
  if (game.score > before) {
    bests[bestKey()] = game.score;
    save(BEST_KEY, bests);
  }
  $('summary-title').textContent = all ? 'You found them all!' : foundText(game);
  $('final').textContent = `${game.score} points`;
  $('summary-note').textContent = [
    all ? `It took ${game.pops} pops.` : 'The dashed red ones are the ones you missed.',
    before && game.score > before ? 'That is your new best score!' : before ? `Your best score is ${before}.` : '',
  ].join(' ');
  drawChart($('summary-chart'), 0, true);
  show('summary');
  $('summary-title').focus({ preventScroll: true });
}

// Giving up takes two presses, so one slip doesn't end the round.
let sure = false;
function resetQuit() {
  sure = false;
  $('quit').textContent = 'Give up';
}
$('quit').addEventListener('click', () => {
  if (sure) {
    finish();
    return;
  }
  sure = true;
  $('quit').textContent = 'Really give up?';
});
$('quit').addEventListener('blur', resetQuit);

$('start').addEventListener('click', () => start());
$('again').addEventListener('click', () => start());
$('continue').addEventListener('click', () => start(unpackGame(load(ROUND_KEY))));
$('change').addEventListener('click', () => {
  showSettings();
  show('setup');
});
$('squares').addEventListener('change', changeSettings);
$('cubes').addEventListener('change', changeSettings);

fillSelect('squares', SQUARE_MAXES, '²', 'No squares');
fillSelect('cubes', CUBE_MAXES, '³', 'No cubes');
showSettings();
show('setup');
