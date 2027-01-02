// Runs the Imposter Numbers page: the menus, pairing guests, accusing, and moving from room to room.
import { sounds, setMuted } from '../../characters/js/audio.js';
import { characterSvg, findCharacter } from '../../characters/js/characters.js';
import {
  MODES, ROOMS, findMode, findLevel, fmt, expression, equation, nests, mismatch, readingFor, makeCase, shuffle, starsFor,
} from './game.js';
import { guestSvg, costumeCount } from './guests.js';
import { sceneSvg } from './scenes.js';

const $ = (id) => document.getElementById(id);
const NAMES = ['The ballroom', 'The kitchen', 'The library', 'The garden', 'The attic', 'The secret room'];
const detective = findCharacter('delta');

// ---- What is saved ----
const KEY = 'in-progress';
const saved = { stars: {}, sound: true, mode: 'add', level: 'easy', negatives: false };
try {
  const old = JSON.parse(localStorage.getItem(KEY));
  if (old && typeof old === 'object') Object.assign(saved, old);
} catch { /* start fresh */ }
if (!saved.stars || typeof saved.stars !== 'object') saved.stars = {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* private window */ } };

// ---- The case being solved ----
let mode, level, negatives, rooms;
let at = 0;          // the room we are in; ROOMS is the last one
let misses = 0;      // over the whole case
let guests = [];     // { n, el, cleared }
let couples = [];    // [guest, guest]
let picked = null;
let asked = 0;
let solved = false;

const room = () => rooms[at];
const last = () => at === ROOMS;
const partnerOf = (g) => couples.find((c) => c.includes(g));
const starKey = (levelId) => `${mode.id}-${levelId}${negatives ? '-neg' : ''}`;
const reading = () => readingFor(mode, room(), couples.map((c) => c.map((g) => g.n)));
const villain = () => (last() ? 'mastermind' : 'imposter');
const starText = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);

function say(text, mood = '', math = []) {
  $('say').className = `in-say ${mood}`;
  $('say').textContent = text;
  for (const line of math) {
    const span = document.createElement('span');
    span.className = 'in-math';
    span.textContent = line;
    $('say').append(span);
  }
}

function button(label, press) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.addEventListener('click', press);
  return b;
}

function drawMenus() {
  $('modes').replaceChildren(...MODES.map((m) => {
    const b = button(`${m.sign} ${m.name}`, () => { if (m !== mode) start(m.id, level.id, negatives); });
    b.setAttribute('aria-label', m.name);
    b.dataset.id = m.id;
    b.setAttribute('aria-pressed', m === mode);
    return b;
  }));
  $('levels').replaceChildren(...(negatives ? mode.negatives : mode.levels).map((l) => {
    const best = Math.min(3, Math.max(0, Number(saved.stars[starKey(l.id)]) || 0));
    const b = button(l.name, () => { if (l !== level) start(mode.id, l.id, negatives); });
    b.dataset.id = l.id;
    b.setAttribute('aria-pressed', l === level);
    const s = document.createElement('span');
    s.className = 'in-stars';
    s.textContent = starText(best);
    s.setAttribute('aria-label', `best: ${best} of 3 stars`);
    s.setAttribute('role', 'img');
    b.append(s);
    return b;
  }));
  $('signs').replaceChildren(...[[false, 'Positive'], [true, 'With negatives']].map(([on, name]) => {
    const b = button(name, () => { if (on !== negatives) start(mode.id, level.id, on); });
    b.setAttribute('aria-pressed', on === negatives);
    return b;
  }));
}

function start(modeId, levelId, withNegatives) {
  // The menus are drawn again, so put the keyboard back on the button that was pressed.
  const menu = document.activeElement?.parentElement?.id;
  mode = findMode(modeId);
  negatives = withNegatives === true;
  level = findLevel(mode, levelId, negatives);
  Object.assign(saved, { mode: mode.id, level: level.id, negatives });
  save();
  rooms = makeCase(mode.id, level.id, { negatives });
  misses = 0;
  drawMenus();
  enter(0);
  if (['modes', 'levels', 'signs'].includes(menu)) $(menu).querySelector('[aria-pressed="true"]').focus();
}

// On small screens, bring the room up so the buttons under it show too.
function show() {
  if ($('hint').getBoundingClientRect().bottom > window.innerHeight) $('room').scrollIntoView({ block: 'start' });
}

const scene = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
scene.setAttribute('class', 'in-scene');
scene.setAttribute('aria-hidden', 'true');
let drawn = '';
function drawScene() {
  const { clientWidth: w, clientHeight: h } = $('party');
  const now = `${at} ${w} ${h}`;
  if (now === drawn || !w) return;
  drawn = now;
  scene.setAttribute('viewBox', `0 0 ${w} ${h}`);
  scene.innerHTML = sceneSvg(at, w, h);
}
new ResizeObserver(drawScene).observe($('party'));

function enter(i) {
  at = i;
  couples = [];
  picked = null;
  asked = 0;
  solved = false;
  const looks = shuffle(Array.from({ length: costumeCount(at) }, (_, k) => k));
  guests = room().numbers.map((n, k) => {
    const g = { n, cleared: false };
    g.el = button('', () => tap(g));
    g.el.className = 'in-guest';
    g.el.style.setProperty('--i', k);
    g.el.innerHTML = guestSvg(fmt(n), at, looks[k]);
    return g;
  });
  $('party').dataset.count = guests.length;
  $('party').replaceChildren(scene, ...guests.map((g) => g.el));
  drawScene();
  $('room').textContent = last() ? NAMES[at] : `Room ${at + 1} of ${ROOMS}: ${NAMES[at].toLowerCase()}`;
  $('rule').textContent = last()
    ? `The imposters are a gang. Their pairs ${mode.rule} too. Who is the mastermind with no partner?`
    : `Partners ${mode.rule}. Who has no partner?`;
  if (at === 0) say('Tap two guests to pair them up. Found the one nobody matches? Tap that guest, then Accuse.');
  else if (last()) say('You caught all five! Now find the mastermind.');
  else say('New room, new secret number.');
  draw();
}

function draw() {
  for (const g of guests) {
    const couple = partnerOf(g);
    const isIt = solved && g.n === room().imposter;
    g.el.classList.toggle('paired', Boolean(couple) && !solved);
    g.el.classList.toggle('picked', g === picked);
    g.el.classList.toggle('cleared', g.cleared && !solved);
    g.el.classList.toggle('caught', isIt);
    g.el.disabled = solved;
    g.el.setAttribute('aria-pressed', g === picked);
    const other = couple && couple.find((o) => o !== g);
    g.el.setAttribute('aria-label', isIt ? `${fmt(g.n)}, the ${villain()}` : `${fmt(g.n)}${other ? `, paired with ${fmt(other.n)}` : ''}${g.cleared ? `, not the ${villain()}` : ''}`);
  }

  // Before the room is solved the pairs are only the student's idea, so no totals are shown.
  $('couples').replaceChildren(...(solved
    ? reading().pairs.map((p) => Object.assign(document.createElement('span'), { className: 'in-couple', textContent: equation(mode, p) }))
    : couples.map((c) => {
      const b = button(expression(mode, c.map((g) => g.n)), () => {
        const after = c[0].el;
        split(c);
        after.focus();
      });
      b.className = 'in-couple';
      b.setAttribute('aria-label', `Split up ${fmt(c[0].n)} and ${fmt(c[1].n)}`);
      b.insertAdjacentHTML('beforeend', '<span aria-hidden="true">✕</span>');
      return b;
    })));

  const free = guests.filter((g) => !partnerOf(g));
  const who = picked || (free.length === 1 ? free[0] : null);
  const go = $('accuse');
  go.hidden = solved;
  go.disabled = !who || who.cleared;
  go.textContent = !who ? 'Accuse' : who.cleared ? `Not ${fmt(who.n)}` : `Accuse ${fmt(who.n)}`;
  $('next').hidden = !solved;
  $('next').textContent = last() ? 'New case' : at === ROOMS - 1 ? 'Open the secret room' : 'Next room';
  $('hint').disabled = solved;

  // The gang so far.
  $('gang').replaceChildren(...rooms.map((r, i) => {
    const li = document.createElement('li');
    const known = i < at || (i === at && solved);
    li.className = `${known ? 'known' : ''}${i === at ? ' here' : ''}${i === ROOMS ? ' boss' : ''}`;
    li.textContent = known ? fmt(r.imposter) : '?';
    li.setAttribute('aria-label', i === ROOMS ? `Mastermind: ${known ? fmt(r.imposter) : 'not found yet'}` : `Room ${i + 1}: ${known ? fmt(r.imposter) : 'not found yet'}`);
    return li;
  }));
}

function split(couple) {
  couples = couples.filter((c) => c !== couple);
  sounds.step();
  draw();
}

function tap(g) {
  if (solved) return;
  const couple = partnerOf(g);
  if (couple) return split(couple);
  if (picked === g) picked = null;
  else if (picked) {
    couples.push([picked, g]);
    picked = null;
    sounds.jump(1.3);
    draw();
    return;
  } else picked = g;
  sounds.pop();
  draw();
}

function accuse() {
  const free = guests.filter((g) => !partnerOf(g));
  const who = picked || (free.length === 1 ? free[0] : null);
  if (!who || who.cleared || solved) return;
  if (who.n !== room().imposter) {
    misses++;
    who.cleared = true;
    picked = null;
    sounds.oops(detective.voice);
    const n = fmt(who.n);
    const pair = mismatch(mode, room().numbers, who.n);
    if (pair) say(`Not ${n}. Take ${n} away, pair the smallest with the biggest and keep going. The pairs don't match:`, 'miss', [`${equation(mode, pair[0])}, but ${equation(mode, pair[1])}`]);
    else say(`Not ${n}. Without ${n}, the others can't all pair up to make the same number. ${strategy()}`, 'miss');
    draw();
    return;
  }
  solved = true;
  picked = null;
  sounds.cheer();
  if (last()) {
    const stars = starsFor(misses);
    const key = starKey(level.id);
    saved.stars[key] = Math.max(Number(saved.stars[key]) || 0, stars);
    save();
    drawMenus();
    say(`Case closed! ${fmt(who.n)} is the mastermind. ${starText(stars)}`, 'good', [misses ? `Wrong guesses: ${misses}` : 'No wrong guesses. Perfect detective work!']);
  } else say(`You got it! ${fmt(who.n)} is the imposter. Everyone else pairs up to make ${fmt(reading().total)}.`, 'good');
  draw();
  $('next').focus({ preventScroll: true });
}

// How to look for pairs, without giving one away.
function strategy() {
  const numbers = room().numbers;
  if (nests(mode, numbers)) return 'Put the numbers in order in your head. The smallest goes with the biggest, unless one of those two is the imposter.';
  if (mode.id === 'sub') return 'Think of a number line. The two numbers in a pair are always the same distance apart.';
  // With ÷, a room's two readings can have different signs. Then there is nothing to say about them.
  const above = room().readings.filter((r) => r.total > 0).length;
  const signs = !negatives || (above && above < room().readings.length) ? '' : above
    ? ' Here the secret number is positive, so partners have the same sign.'
    : ' Here the secret number is negative, so partners have different signs.';
  if (mode.id === 'mul') return `Look at the signs first.${signs}`;
  return `${negatives ? 'Forget the signs for a moment: in' : 'In'} each pair, the bigger number is the smaller one times the same number.${signs}`;
}

function hint() {
  asked++;
  sounds.think(detective.voice);
  if (asked === 1) {
    say(strategy());
    return;
  }
  const { pairs: [pair], total } = reading();
  if (asked === 2) say(`${fmt(pair[0])} and ${fmt(pair[1])} are partners. What is ${expression(mode, pair)}?`);
  else say(`${equation(mode, pair)}, so every pair can make ${fmt(total)}. Who is left over?`);
}

$('detective').innerHTML = characterSvg(detective);
$('accuse').addEventListener('click', accuse);
$('hint').addEventListener('click', hint);
$('next').addEventListener('click', () => {
  if (last()) start(mode.id, level.id, negatives);
  else enter(at + 1);
  guests[0].el.focus({ preventScroll: true });
  show();
});
$('restart').addEventListener('click', () => start(mode.id, level.id, negatives));
$('sound').checked = saved.sound !== false;
setMuted(!$('sound').checked);
$('sound').addEventListener('change', () => {
  saved.sound = $('sound').checked;
  setMuted(!saved.sound);
  save();
});
start(saved.mode, saved.level, saved.negatives);
