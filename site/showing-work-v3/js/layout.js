// Where things are in Showing Work v3: the card with the moves, the tabs at the top, the menu, and the helpers, whose eyes
// peek over the bottom edge until they have something to do. css/layout.css has the rest of it.
const $ = (id) => document.getElementById(id);
const app = document.querySelector('.sw-app');

// ---- What to do now ----

/**
 * pick, solved and look put a card over the board, and work a row under it, so the board is clear while the student works.
 */
export function showMode(mode) { if (app.dataset.mode !== mode) app.dataset.mode = mode; }

let asked = '';
/** The question for the step, with its number over it: "Step 2: what would you do next?" */
export function ask(text) {
  if (text === asked) return; // it is read out when it changes
  asked = text;
  const [, step, rest] = /^(Step \d+|Final step): (.+)$/.exec(text) ?? [null, '', text];
  const words = document.createElement('span');
  words.className = 'sw3-ask';
  words.textContent = rest[0].toUpperCase() + rest.slice(1);
  if (!step) { $('count').replaceChildren(words); return; }
  const no = document.createElement('span');
  no.className = 'sw3-kick';
  no.textContent = step;
  $('count').replaceChildren(no, ' ', words);
}

// The card and what Delta says make a phone's board shorter. If its last line was showing, it still does.
const view = $('scroll');
let atEnd = true;
const end = () => view.scrollHeight - view.clientHeight;
view.addEventListener('scroll', () => { atEnd = view.scrollTop > end() - 8; }, { passive: true });
new ResizeObserver(() => { if (atEnd) view.scrollTop = end(); }).observe(view);

// ---- The top, and the menu ----

function showTabs() {
  const on = app.classList.contains('rx-on') ? 'reports' : app.dataset.adaptive ? 'adaptive' : 'practice';
  for (const id of ['practice', 'adaptive', 'reports']) $(`tab-${id}`).setAttribute('aria-pressed', id === on);
}
new MutationObserver(showTabs).observe(app, { attributes: true, attributeFilter: ['class', 'data-adaptive'] });

const closeMenu = () => { if (!$('tray').hidden) $('menu').click(); };
document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#tray, #menu')) closeMenu(); });
$('tray').addEventListener('click', (e) => { if (e.target.closest('button:not(#look-next)')) closeMenu(); });
app.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || $('tray').hidden || e.target.closest('dialog')) return;
  closeMenu();
  $('menu').focus();
});

// ---- The helpers ----

// An eye looking up at the board. The lid comes down to blink, and stays halfway while the helper is off.
const eye = (x, y, r, iris, lid) => `<g transform="translate(${x} ${y})">
    <circle r="${r}" fill="#fff" stroke="#1c1726" stroke-width="2.5"/>
    <g class="sw3-look"><circle cy="${-r * 0.14}" r="${r * 0.6}" fill="${iris}"/><circle cy="${-r * 0.14}" r="${r * 0.36}" fill="#14101c"/><circle cx="${r * 0.22}" cy="${-r * 0.42}" r="${r * 0.2}" fill="#fff"/></g>
    <path class="sw3-half" d="M${-r},1 A${r},${r} 0 0 1 ${r},1 Z" fill="${lid}" stroke="#1c1726" stroke-width="2.5" stroke-linejoin="round"/>
    <g class="sw3-lid"><circle r="${r}" fill="${lid}" stroke="#1c1726" stroke-width="2.5"/><path d="M${-r * 0.7},${r * 0.35} Q0,${r * 0.95} ${r * 0.7},${r * 0.35}" fill="none" stroke="#1c1726" stroke-width="3" stroke-linecap="round"/></g>
  </g>`;
// Delta is a triangle in a cowboy hat, and Beta has round glasses and a hair bow, as in ../../characters/js/characters.js.
const DELTA = `<svg viewBox="0 0 130 92" aria-hidden="true">
  <path d="M65,-6 L134,118 L-4,118 Z" fill="#3dbfae" stroke="#164a44" stroke-width="4" stroke-linejoin="round"/>
  <path d="M65,-6 L134,118 L108,118 Z" fill="#1f8174" opacity="0.45"/>
  ${eye(43, 62, 21, '#2b8a7c', '#6fd6c8')}${eye(87, 62, 21, '#2b8a7c', '#6fd6c8')}
  <g transform="translate(5 -10) rotate(-5 65 30) scale(0.92)"><path d="M40,34 C41,18 45,4 52,1 C58,-1 61,5 65,6 C69,5 72,-1 78,1 C85,4 89,18 90,34 Z" fill="#a9713c" stroke="#4a2c14" stroke-width="3" stroke-linejoin="round"/>
  <path d="M41,25 Q65,31 89,25 L90,35 Q65,40 40,35 Z" fill="#2fb3a3" stroke="#164a44" stroke-width="2.2"/>
  <path d="M15,22 C22,34 44,33 65,36 C86,33 108,34 115,22 C121,38 94,47 65,47 C36,47 9,38 15,22 Z" fill="#b87d45" stroke="#4a2c14" stroke-width="3" stroke-linejoin="round"/></g>
</svg>`;
const BETA = `<svg viewBox="0 0 130 92" aria-hidden="true">
  <path d="M14,112 V56 C14,2 116,2 116,56 V112 Z" fill="#8b52dd" stroke="#3a1772" stroke-width="4"/>
  <path d="M25,64 C24,34 40,21 58,18" fill="none" stroke="#c9adf7" stroke-width="5" stroke-linecap="round"/>
  ${eye(43, 57, 20, '#6a3fc0', '#b996f5')}${eye(87, 57, 20, '#6a3fc0', '#b996f5')}
  <g fill="none" stroke="#24104a" stroke-width="4.5" stroke-linecap="round"><circle cx="43" cy="57" r="22"/><circle cx="87" cy="57" r="22"/><path d="M26,41 l-6,-5 M35,35 l-3,-7 M104,41 l6,-5 M95,35 l3,-7" stroke-width="3"/></g>
  <g transform="translate(104 14) rotate(28)" fill="#e53935" stroke="#7f1414" stroke-width="2.6" stroke-linejoin="round"><path d="M0,0 L-19,-11 V11 Z M0,0 L19,-11 V11 Z"/><circle r="5.5"/></g>
</svg>`;

/** Draws the eyes on button, with the helper's sign and name under them, and keeps them up to date with whether it is on. */
function peek(button, drawing, sign, name, toggle, says) {
  button.innerHTML = `${drawing}<span class="sw3-tag"><b aria-hidden="true">${sign}</b> ${name}</span>`;
  const show = () => {
    const on = toggle.checked && !toggle.disabled;
    button.dataset.awake = on;
    button.setAttribute('aria-label', `${name}: ${says[Number(on)]}`);
    button.title = says[Number(on)];
  };
  show();
  toggle.addEventListener('change', show);
  return show;
}

const shown = new Map();
/** A helper pops up from the corner for a moment. */
export function popUp(el, ms = 2600) {
  clearTimeout(shown.get(el));
  el.classList.add('sw3-up');
  shown.set(el, setTimeout(() => el.classList.remove('sw3-up'), ms));
}

/** How long Delta stays up, in ms: long enough to read text. 0 is until it is closed, for a hint or something to fix. */
export function tuckAfter(text, { forward, stay, kind } = {}) {
  return forward || stay || ['wrong', 'meh'].includes(kind) ? 0 : 5000 + 60 * text.length;
}

/** Tapping Delta's eyes gives a hint, or turns Delta on. */
export function wakeDelta({ isOn, turnOn, onTap }) {
  peek($('peek-delta'), DELTA, 'Δ', 'Delta', $('coach-toggle'), ['resting. Tap to turn the coach on.', 'your coach. Tap for a hint.']);
  $('peek-delta').addEventListener('click', () => { if (isOn()) onTap(); else turnOn(); });
}

/**
 * Beta (beta is from createBeta), who is only seen in full while she writes or celebrates. Tapping her eyes, or her switch
 * in the settings, turns her on and off.
 */
export function peekingBeta(beta, toggleHer) {
  const stage = $('boardcol');
  const says = $('beta');
  const show = peek($('peek-beta'), BETA, 'β', 'Beta', $('beta-toggle'), ['resting. Tap, and she writes your lines on the board.', 'writing your lines. Tap to turn her off.']);
  $('write-toggle').addEventListener('change', show);
  $('peek-beta').addEventListener('click', () => {
    if ($('beta-toggle').disabled) $('write-toggle').click(); // she needs the chalk
    toggleHer();
  });
  let quiet = 0;
  $('beta-toggle').addEventListener('change', () => {
    clearTimeout(quiet);
    says.hidden = !$('beta-toggle').checked;
    says.textContent = 'I\'m Beta. Solve a step, and I\'ll write it on the board.';
    quiet = setTimeout(() => { says.hidden = true; }, 6000);
    if ($('beta-toggle').checked) { up(4000); beta.play('wave'); }
  });
  let until = 0;
  let timer = 0;
  function up(ms) {
    until = Math.max(until, performance.now() + ms);
    stage.classList.add('sw3-beta-up');
    clearTimeout(timer);
    timer = setTimeout(() => { until = 0; stage.classList.remove('sw3-beta-up'); }, until - performance.now());
  }
  const back = () => 1400 * beta.slow() + 300; // the ride back to her corner
  return {
    ...beta,
    write(lines) {
      if (beta.isOn() && lines.length) up(lines.at(-1).end - performance.now() + back());
      beta.write(lines);
    },
    play(name) {
      if (beta.isOn() && ['cheer', 'party'].includes(name)) up(3600);
      beta.play(name);
    },
  };
}
