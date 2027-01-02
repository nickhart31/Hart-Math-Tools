// Draws a whole case at once, with numbers only: as a flower (a petal for each room, the last room in the middle)
// or as a staircase (a stair for each room, the last room on the floor). It knows what things look like, not the rules.
import { ROOMS, fmt } from './game.js';

export const LOOKS = [
  { id: 'flower', name: 'Flower', place: 'petal', end: 'middle' },
  { id: 'stairs', name: 'Staircase', place: 'stair', end: 'floor' },
  { id: 'party', name: 'Party' },
];

const INK = '#1b1440';
const PETALS = ['#ffd23f', '#6cc5f0', '#ff9f45', '#f7f3ff', '#7ed9b0'];
const STAIRS = [['#0b5fa5', '#fff'], ['#fff', INK], ['#c23d15', '#fff'], ['#9adcf7', INK], ['#5b2a86', '#fff']];

// One petal, pointing up from the middle of the flower. The flower is drawn in a 760 × 724 box.
const PETAL = 'M0,0 C-20,-80 -135,-150 -132,-262 C-128,-335 -58,-368 8,-364 C88,-358 128,-300 116,-226 C102,-150 34,-90 0,0 Z';
const FLOWER = { w: 760, h: 724, x: 380, y: 378 };
// Where the numbers go on that petal, for rooms of 5, 7 and 9, and how big their buttons and digits are.
export const SPOTS = {
  5: { box: 72, size: 48, at: [[-62, -296], [44, -302], [-78, -214], [60, -216], [-8, -164]] },
  7: { box: 68, size: 34, at: [[-36, -320], [38, -320], [-78, -254], [-3, -255], [72, -250], [-38, -186], [36, -186]] },
  9: { box: 58, size: 26, at: [[-32, -326], [32, -326], [-90, -266], [-31, -268], [28, -268], [86, -262], [-60, -206], [-1, -206], [58, -206]] },
};
const turn = (x, y, r) => {
  const a = (r * 2 * Math.PI) / ROOMS;
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
};

const petalsSvg = (s, here) => `<svg class="in-petals" aria-hidden="true" width="${FLOWER.w * s}" height="${FLOWER.h * s}" viewBox="0 0 ${FLOWER.w} ${FLOWER.h}">
  ${PETALS.map((c, r) => `<path d="${PETAL}" fill="${c}" transform="translate(${FLOWER.x} ${FLOWER.y}) rotate(${r * 72})"/>`).join('')}
  ${here >= 0 && here < ROOMS ? `<path d="${PETAL}" fill="none" stroke="#fff" stroke-width="12" transform="translate(${FLOWER.x} ${FLOWER.y}) rotate(${here * 72})"/><path d="${PETAL}" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="14 10" transform="translate(${FLOWER.x} ${FLOWER.y}) rotate(${here * 72})"/>` : ''}
  <circle cx="${FLOWER.x}" cy="${FLOWER.y}" r="124" fill="${INK}" ${here === ROOMS ? 'stroke="#fff" stroke-width="8"' : ''}/>
</svg>`;

export function createBoard(el, { tap, open }) {
  let now = null;

  el.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-key]');
    if (!b || b.getAttribute('aria-disabled') === 'true') return;
    const [kind, r, n] = b.dataset.key.split(':');
    if (kind === 'open') open(Number(r));
    else tap(Number(r), Number(n));
  });

  // A number the student can accuse.
  function number(r, n, style = '') {
    const { rooms, got, wrong, look } = now;
    const done = got.has(r);
    const caught = done && n === rooms[r].imposter;
    const no = !done && wrong[r].has(n);
    const where = r === ROOMS ? `in the ${look.end}` : `${look.place} ${r + 1}`;
    const label = `${fmt(n)}, ${where}${caught ? ', caught' : no ? ', has a partner' : ''}`;
    return `<button type="button" class="in-num${caught ? ' caught' : ''}${no ? ' no' : ''}${done ? ' done' : ''}" data-key="n:${r}:${n}"
      aria-label="${label}" aria-disabled="${done || no}" style="${style}">${caught && r < ROOMS ? '' : fmt(n)}</button>`;
  }

  // The places where the caught imposters go. They can be tapped once all five are there.
  function slot(r, style = '') {
    const { rooms, got, wrong, look } = now;
    const last = rooms[ROOMS];
    const n = last.numbers[r];
    if (!got.has(r)) return `<span class="in-slot" style="${style}"><span aria-hidden="true">?</span><span class="in-sr">${look.place} ${r + 1} not solved yet</span></span>`;
    const ready = got.size >= ROOMS;
    const boss = got.has(ROOMS) && n === last.imposter;
    const no = wrong[ROOMS].has(n) && !got.has(ROOMS);
    const key = `n:${ROOMS}:${n}`;
    return `<button type="button" class="in-slot full${ready && !got.has(ROOMS) ? ' ready' : ''}${boss ? ' boss' : ''}${no ? ' no' : ''}" data-key="${key}"
      aria-label="${fmt(n)}, in the ${look.end}${boss ? ', the mastermind' : no ? ', has a partner' : ''}" aria-disabled="${!ready || got.has(ROOMS) || no}" style="${style}">${fmt(n)}</button>`;
  }

  const place = (x, y, box, s) => `left:${((FLOWER.x + x) * s - (box * s) / 2).toFixed(1)}px;top:${((FLOWER.y + y) * s - (box * s) / 2).toFixed(1)}px;width:${(box * s).toFixed(1)}px;height:${(box * s).toFixed(1)}px;`;

  function flower(width) {
    const { rooms, here } = now;
    const s = Math.min(width / FLOWER.w, 1, Math.max(0.86, (window.innerHeight - 230) / FLOWER.h));
    const spots = SPOTS[rooms[0].numbers.length];
    const numbers = rooms.slice(0, ROOMS).map((room, r) => `<div role="group" aria-label="Petal ${r + 1}">${room.numbers.map((n, k) => {
      const [x, y] = turn(...spots.at[k], r);
      return number(r, n, `${place(x, y, spots.box, s)}font-size:${(spots.size * s).toFixed(1)}px`);
    }).join('')}</div>`).join('');
    const middle = rooms[ROOMS].numbers.map((_, r) => {
      const [x, y] = turn(0, -77, r);
      return slot(r, `${place(x, y, 66, s)}font-size:${(27 * s).toFixed(1)}px`);
    }).join('');
    return `<div class="in-stage" style="width:${FLOWER.w * s}px;height:${FLOWER.h * s}px">${petalsSvg(s, here)}${numbers}<div role="group" aria-label="The middle">${middle}</div></div>`;
  }

  // On a phone: a small flower to choose a petal from, with that petal opened up under it.
  function smallFlower(width) {
    const { rooms, got, at } = now;
    const s = Math.min(width, 290) / FLOWER.w;
    const buttons = PETALS.map((_, r) => {
      const [x, y] = turn(0, -242, r);
      const done = got.has(r);
      return `<button type="button" class="in-petal${done ? ' full' : ''}" data-key="open:${r}" aria-pressed="${at === r}"
        aria-label="Petal ${r + 1}${done ? `, caught ${fmt(rooms[r].imposter)}` : ''}" style="${place(x, y, 150, s)}">${done ? fmt(rooms[r].imposter) : '?'}</button>`;
    }).join('');
    const ready = got.size >= ROOMS;
    const middle = `<button type="button" class="in-petal in-heart" data-key="open:${ROOMS}" aria-pressed="${at === ROOMS}" aria-disabled="${!ready}"
      aria-label="The middle${ready ? '' : ', opens when all five petals are solved'}" style="${place(0, 0, 200, s)}">${got.has(ROOMS) ? fmt(rooms[ROOMS].imposter) : ready ? '?' : `${got.size} of ${ROOMS}`}</button>`;
    const isLast = at === ROOMS;
    return `<div class="in-stage" style="width:${FLOWER.w * s}px;height:${FLOWER.h * s}px">${petalsSvg(s, at)}${buttons}${middle}</div>
      <div class="in-open${isLast ? ' last' : ''}" data-count="${rooms[at].numbers.length}" role="group" aria-label="${isLast ? 'The middle' : `Petal ${at + 1}`}" style="background:${isLast ? INK : PETALS[at]}">
        ${isLast ? rooms[ROOMS].numbers.map((_, r) => slot(r)).join('') : rooms[at].numbers.map((n) => number(at, n)).join('')}</div>`;
  }

  function stairs() {
    const { rooms, here } = now;
    return `<div class="in-steps" data-count="${rooms[0].numbers.length}">${rooms.slice(0, ROOMS).map((room, r) => `<div class="in-step" style="--r:${r}">
        <div class="in-strip${here === r ? ' here' : ''}" role="group" aria-label="Stair ${r + 1}" style="background:${STAIRS[r][0]};color:${STAIRS[r][1]}">${room.numbers.map((n) => number(r, n)).join('')}</div></div>`).join('')}</div>
      <div class="in-floor${here === ROOMS ? ' here' : ''}" role="group" aria-label="The floor"><span>Who is the mastermind?</span><div>${rooms[ROOMS].numbers.map((_, r) => slot(r)).join('')}</div></div>`;
  }

  const small = () => el.clientWidth < 600;

  function paint() {
    const width = el.clientWidth;
    if (!now || !width) return;
    const key = el.contains(document.activeElement) ? document.activeElement.dataset.key : null;
    const flat = now.look.id === 'flower';
    el.className = `in-board in-${now.look.id}${small() ? ' small' : ''}`;
    el.innerHTML = flat ? (small() ? smallFlower(width - 16) : flower(width - 16)) : stairs();
    if (key) el.querySelector(`[data-key="${key}"]`)?.focus({ preventScroll: true });
  }

  let seen = 0;
  new ResizeObserver(() => {
    if (el.clientWidth !== seen) paint();
    seen = el.clientWidth;
  }).observe(el);

  return {
    // look, rooms, got: the solved rooms, wrong: the cleared numbers of each room, at: the room being worked on,
    // here: the room to outline (−1 for none).
    draw(state) { now = state; paint(); },
    // Whether only one petal is open at a time.
    oneAtATime: () => now?.look.id === 'flower' && small(),
  };
}
