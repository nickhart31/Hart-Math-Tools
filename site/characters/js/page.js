// Meet the Helpers: a stage where one character (or all three) walks, jumps, waves and talks in
// comic bubbles, so the look can be judged before the characters go into the other apps.
import { CHARACTERS, characterSvg, findCharacter } from './characters.js';
import {
  PHRASES, JUMP_TIME, jumpPose, walkPose, cloudPath, speechPath, thoughtTrail, holdTime, pickPhrase,
} from './motion.js';

const SVG_W = 200, SVG_H = 260, FEET = 250, HEAD = 14;
const FLOOR = 30;          // px from the stage's bottom edge to the characters' feet
const TYPE_RATE = 0.035;   // seconds per letter as a bubble's text appears
const STORE = 'hart-helpers';

const stage = document.getElementById('stage');
const caption = document.getElementById('caption');
const said = document.getElementById('said');
const roamButton = document.getElementById('roam');

const saved = (() => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } })();
const settings = { who: saved.who || 'delta', bubble: saved.bubble || 'thought', roam: !!saved.roam };
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(settings)); } catch { /* private mode */ } };

let clock = 0;
let actors = [];

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const stageW = () => stage.clientWidth;
const stageH = () => stage.clientHeight;
const actorWidth = () => (stageW() < 520 ? 112 : 170);

class Actor {
  constructor(ch, x) {
    this.ch = ch;
    this.x = x;
    this.dir = 1;
    this.phase = 0;
    this.queue = [];
    this.action = null;
    this.nextBlink = clock + rand(1, 3);
    this.nextRoam = clock + rand(0.5, 1.5);
    this.talkUntil = 0;
    this.bubble = null;
    this.lastPhrase = '';
    this.pose = { y: 0 };

    this.el = document.createElement('div');
    this.el.className = 'cs-actor';
    this.el.innerHTML = characterSvg(ch);
    this.el.setAttribute('role', 'button');
    this.el.setAttribute('tabindex', '0');
    this.el.setAttribute('aria-label', `${ch.name}: tap to make ${ch.name} jump and talk`);
    stage.append(this.el);

    const part = (name) => this.el.querySelector(`[data-part="${name}"]`);
    const pivot = (g) => g.dataset.pivot.split(',').map(Number);
    this.inner = part('inner');
    this.shadow = part('shadow');
    this.eyes = part('eyes');
    this.pupils = [...this.el.querySelectorAll('[data-part="pupil"]')];
    this.mouthOpen = part('mouth-open');
    this.mouthClosed = part('mouth-closed');
    this.limbs = {};
    for (const name of ['leg-front', 'leg-back', 'arm-front', 'arm-back']) {
      const g = part(name);
      const [px, py] = pivot(g);
      // "up" is the turn that lifts this arm: arms on the left of the body lift clockwise.
      this.limbs[name] = { g, px, py, up: px < SVG_W / 2 ? 1 : -1 };
    }
    this.eyePivot = pivot(this.eyes)[1];

    this.el.addEventListener('click', (e) => { e.stopPropagation(); this.tapped(); });
    this.el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.tapped(); }
    });
  }

  get w() { return actorWidth(); }
  get h() { return this.w * (SVG_H / SVG_W); }
  get minX() { return this.w / 2 + 8; }
  get maxX() { return stageW() - this.w / 2 - 8; }

  tapped() {
    this.interrupt();
    this.queue.push({ kind: 'jump' });
    this.say(pickPhrase(this.lastPhrase));
  }

  interrupt() {
    this.queue = [];
    this.action = null;
  }

  // Queue a move. A move button replaces what the character was doing, after `delay` seconds.
  play(moves, delay = 0) {
    this.interrupt();
    if (delay) this.queue.push({ kind: 'pause', time: delay });
    this.queue.push(...moves);
  }

  say(text, delay = 0) {
    if (delay) { setTimeout(() => this.say(text), delay * 1000); return; }
    this.lastPhrase = text;
    this.removeBubble();
    this.bubble = new Bubble(this, text, settings.bubble);
    this.talkUntil = clock + text.length * TYPE_RATE;
    said.textContent = `${this.ch.name} says: ${text}`;
  }

  removeBubble() {
    if (this.bubble) { this.bubble.leave(); this.bubble = null; }
  }

  roam() {
    const r = Math.random();
    if (r < 0.5) {
      const x = rand(this.minX, this.maxX);
      if (Math.abs(x - this.x) > 40) this.queue.push({ kind: 'walk', to: x });
    } else if (r < 0.68) {
      this.queue.push({ kind: 'jump' });
    } else if (r < 0.8) {
      this.queue.push({ kind: 'wave' });
      if (Math.random() < 0.6) this.say(pickPhrase(this.lastPhrase));
    } else {
      this.say(pickPhrase(this.lastPhrase));
      this.queue.push({ kind: 'pause', time: 1.2 });
    }
    this.nextRoam = clock + rand(0.6, 1.8);
  }

  update(dt) {
    if (!this.action && this.queue.length) {
      this.action = { ...this.queue.shift(), t: 0 };
      if (this.action.kind === 'walk') this.action.to = clamp(this.action.to, this.minX, this.maxX);
    }
    if (!this.action && settings.roam && clock > this.nextRoam) this.roam();

    // Start from the idle pose: a slow breath and a little arm sway.
    const pose = {
      y: 0, bob: Math.sin(clock * 2.4 + this.x) * 1.2, squash: 1,
      'leg-front': 0, 'leg-back': 0,
      'arm-front': Math.sin(clock * 2.4) * 3, 'arm-back': -Math.sin(clock * 2.4) * 3,
    };
    const a = this.action;
    if (a) {
      a.t += dt;
      if (a.kind === 'pause') {
        if (a.t >= a.time) this.action = null;
      } else if (a.kind === 'walk') {
        const speed = this.w * 0.95;
        const dx = a.to - this.x;
        this.dir = Math.sign(dx) || this.dir;
        const step = Math.min(Math.abs(dx), speed * dt);
        this.x += this.dir * step;
        this.phase += dt * 10;
        const wp = walkPose(this.phase);
        pose['leg-front'] = wp.leg; pose['leg-back'] = -wp.leg;
        pose['arm-front'] = wp.arm; pose['arm-back'] = -wp.arm;
        pose.bob = wp.bob * (this.w / 140);
        if (Math.abs(a.to - this.x) < 0.5) { this.phase = 0; this.action = null; }
      } else if (a.kind === 'jump') {
        const jp = jumpPose(a.t, this.w * 0.62);
        pose.y = jp.y; pose.squash = jp.squash;
        if (jp.air) {
          pose['leg-front'] = -20; pose['leg-back'] = 24;
          const lift = a.cheer ? 120 : 40;
          for (const name of ['arm-front', 'arm-back']) pose[name] = this.limbs[name].up * lift;
        }
        if (jp.done || a.t >= JUMP_TIME) this.action = null;
      } else if (a.kind === 'wave') {
        const name = this.ch.waveArm;
        const fade = Math.min(1, a.t / 0.2, (1.8 - a.t) / 0.2);
        pose[name] = this.limbs[name].up * (this.ch.waveLift + 22 * Math.sin(a.t * 13)) * Math.max(0, fade);
        if (a.t >= 1.8) this.action = null;
      }
    }
    this.pose = pose;

    // Blink every few seconds.
    let eyeScale = 1;
    if (clock > this.nextBlink) {
      const bt = clock - this.nextBlink;
      eyeScale = bt < 0.14 ? 0.12 : 1;
      if (bt >= 0.14) this.nextBlink = clock + rand(2, 5);
    }
    // Talk: the mouth opens and closes while the bubble's words appear.
    const talking = clock < this.talkUntil && Math.floor(clock / 0.11) % 2 === 0;

    this.render(pose, eyeScale, talking);
    if (this.bubble) this.bubble.update(dt);
  }

  render(pose, eyeScale, talking) {
    const k = this.w / SVG_W;
    this.el.style.width = `${this.w}px`;
    this.el.style.height = `${this.h}px`;
    this.el.style.bottom = `${FLOOR - (SVG_H - FEET) * k}px`;
    this.el.style.transform = `translate(${this.x - this.w / 2}px, ${-(pose.y + pose.bob)}px)`;
    const sq = pose.squash;
    // The letters are never mirrored (a backwards β is not a β): only the feet and eyes turn.
    const sx = 1 + (1 - sq) * 0.6;
    this.inner.setAttribute('transform', `translate(100 ${FEET}) scale(${sx} ${sq}) translate(-100 -${FEET})`);
    // The shadow stays on the floor and shrinks as the character goes up.
    const floorY = FEET + 1 + (pose.y + pose.bob) / k;
    const s = Math.max(0.45, 1 - pose.y / (this.w * 1.2));
    this.shadow.setAttribute('cy', floorY.toFixed(1));
    this.shadow.setAttribute('transform', `translate(100 ${floorY}) scale(${s.toFixed(3)} 1) translate(-100 -${floorY})`);
    this.shadow.setAttribute('opacity', (0.15 * s).toFixed(3));
    for (const [name, l] of Object.entries(this.limbs)) {
      const turn = `rotate(${(pose[name] * (name.startsWith('leg') ? this.dir : 1)).toFixed(2)} ${l.px} ${l.py})`;
      const flip = name.startsWith('leg') && this.dir < 0 ? ` translate(${2 * l.px} 0) scale(-1 1)` : '';
      l.g.setAttribute('transform', turn + flip);
    }
    this.pupils.forEach((g) => g.setAttribute('transform', `translate(${this.dir * 1.6} 0)`));
    this.eyes.setAttribute('transform', `translate(0 ${this.eyePivot}) scale(1 ${eyeScale}) translate(0 -${this.eyePivot})`);
    this.mouthOpen.style.display = talking ? '' : 'none';
    this.mouthClosed.style.display = talking ? 'none' : '';
  }

  // Where the top of the head is, in stage pixels.
  head() {
    const k = this.w / SVG_W;
    const feetY = stageH() - FLOOR;
    return { x: this.x, y: feetY - (FEET - HEAD) * k - this.pose.y - this.pose.bob };
  }

  destroy() {
    this.removeBubble();
    this.el.remove();
  }
}

class Bubble {
  constructor(actor, text, style) {
    this.actor = actor;
    this.text = text;
    this.style = style;
    this.t = 0;
    this.shown = 0;
    this.leaving = false;

    this.el = document.createElement('div');
    this.el.className = `cs-bubble cs-${style}`;
    this.el.innerHTML = '<svg aria-hidden="true"><g class="cs-trail"></g><path class="cs-shape"/></svg><p><span class="cs-ghost"></span><span class="cs-typed"></span></p>';
    this.el.querySelector('.cs-ghost').textContent = text;
    this.typed = this.el.querySelector('.cs-typed');
    this.svg = this.el.querySelector('svg');
    this.shape = this.el.querySelector('.cs-shape');
    this.trail = this.el.querySelector('.cs-trail');
    stage.append(this.el);

    const p = this.el.querySelector('p');
    // offsetWidth ignores the pop-in scale that is running on the bubble.
    const pw = p.offsetWidth + 2, ph = p.offsetHeight;
    const cloud = style === 'thought';
    this.w = Math.round(pw + (cloud ? 70 : 36));
    this.h = Math.round(ph + (cloud ? 50 : 26));
    this.el.style.width = `${this.w}px`;
    this.el.style.height = `${this.h}px`;
    p.style.position = 'absolute';
    p.style.left = `${(this.w - pw) / 2}px`;
    p.style.top = `${(this.h - ph) / 2}px`;
    p.style.width = `${pw}px`;
    this.svg.setAttribute('width', this.w);
    this.svg.setAttribute('height', this.h);
    if (cloud) this.shape.setAttribute('d', cloudPath(this.w, this.h, 6));
    this.hold = holdTime(text);
    this.place();
  }

  // Keep the bubble above the head, inside the stage, with its trail or tail pointing at the head.
  place() {
    const head = this.actor.head();
    const gap = this.style === 'thought' ? 44 : 30;
    const left = clamp(head.x - this.w / 2 + this.actor.dir * this.actor.w * 0.18, 6, stageW() - this.w - 6);
    const top = Math.max(6, head.y - gap - this.h);
    this.el.style.left = `${left}px`;
    this.el.style.top = `${top}px`;
    const tipX = clamp(head.x - left, 10, this.w - 10);
    const tipY = Math.max(this.h + 8, head.y - top - 4);
    this.el.style.setProperty('--tip-x', `${tipX}px`);
    if (this.style === 'thought') {
      const sx = clamp(tipX, this.w * 0.3, this.w * 0.7);
      const dots = thoughtTrail(sx, this.h - 4, tipX, tipY);
      this.trail.innerHTML = dots
        .map((d) => `<circle class="cs-shape" cx="${d.x}" cy="${d.y}" r="${d.r}"/>`).join('');
    } else {
      this.shape.setAttribute('d', speechPath(this.w, this.h, tipX - 11, tipX, tipY - this.h));
    }
  }

  update(dt) {
    this.t += dt;
    const n = Math.min(this.text.length, Math.floor(this.t / TYPE_RATE) + 1);
    if (n !== this.shown) { this.shown = n; this.typed.textContent = this.text.slice(0, n); }
    this.place();
    if (!this.leaving && this.t > this.text.length * TYPE_RATE + this.hold) {
      this.actor.removeBubble();
    }
  }

  leave() {
    this.leaving = true;
    this.el.classList.add('leaving');
    setTimeout(() => this.el.remove(), 260);
  }
}

// ---- Choosing who is on stage ----

const characterOptions = document.getElementById('character-options');
const choices = [...CHARACTERS.map((c) => ({ id: c.id, label: `${c.name} ${c.symbol}`, chars: [c] })),
  { id: 'all', label: 'All three', chars: CHARACTERS }];
for (const choice of choices) {
  const label = document.createElement('label');
  label.className = 'cs-chip';
  label.innerHTML = `<input type="radio" name="who" value="${choice.id}"><span class="cs-thumb">${choice.chars.map(characterSvg).join('')}</span><span></span>`;
  label.lastElementChild.textContent = choice.label;
  const input = label.querySelector('input');
  input.checked = choice.id === settings.who;
  input.addEventListener('change', () => { settings.who = choice.id; save(); cast(true); });
  characterOptions.append(label);
}
if (!choices.some((c) => c.id === settings.who)) settings.who = 'delta';

function cast(greet) {
  for (const a of actors) a.destroy();
  const chars = settings.who === 'all' ? CHARACTERS : [findCharacter(settings.who)];
  const W = stageW();
  actors = chars.map((ch, i) => new Actor(ch, (W * (i + 1)) / (chars.length + 1)));
  // In a group, look toward the middle.
  actors.forEach((a, i) => { a.dir = i > (actors.length - 1) / 2 ? -1 : 1; });
  caption.textContent = chars.length === 1 ? `${chars[0].symbol} ${chars[0].name}: ${chars[0].blurb}` : 'Δ ε β · The whole crew';
  actors.forEach((a) => a.update(0));
  if (greet) actors.forEach((a, i) => a.say(`Hi, I'm ${a.ch.name}!`, i * 1.1));
}

// ---- Controls ----

const each = (fn) => actors.forEach((a, i) => fn(a, i * 0.18));

document.querySelectorAll('[data-move]').forEach((button) => {
  button.addEventListener('click', () => {
    const move = button.dataset.move;
    each((a, delay) => {
      const stride = Math.max(120, a.w * 1.2);
      if (move === 'left') a.play([{ kind: 'walk', to: a.x - stride }], delay);
      if (move === 'right') a.play([{ kind: 'walk', to: a.x + stride }], delay);
      if (move === 'jump') a.play([{ kind: 'jump' }], delay);
      if (move === 'wave') a.play([{ kind: 'wave' }], delay);
      if (move === 'cheer') {
        a.play([{ kind: 'jump', cheer: true }, { kind: 'jump', cheer: true }], delay);
        a.say(a.lastPhrase === 'Awesome!' ? 'Way to go!' : 'Awesome!', delay);
      }
    });
  });
});

function setRoam(on) {
  settings.roam = on;
  roamButton.setAttribute('aria-pressed', String(on));
  roamButton.textContent = on ? 'Stop roaming' : 'Roam on its own';
  if (!on) actors.forEach((a) => a.interrupt());
  save();
}
roamButton.addEventListener('click', () => setRoam(!settings.roam));

const phrases = document.getElementById('phrases');
for (const text of PHRASES) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = text;
  b.addEventListener('click', () => sayAll(text));
  phrases.append(b);
}
function sayAll(text) {
  actors.forEach((a, i) => a.say(text, i * 1.2));
}

document.getElementById('say-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('say-text');
  const text = input.value.trim();
  if (text) sayAll(text);
});

document.querySelectorAll('input[name="bubble"]').forEach((input) => {
  input.checked = input.value === settings.bubble;
  input.addEventListener('change', () => { settings.bubble = input.value; save(); sayAll(pickPhrase()); });
});

// Tap the floor: the nearest character walks there.
stage.addEventListener('click', (e) => {
  if (!actors.length) return;
  const x = e.clientX - stage.getBoundingClientRect().left;
  const nearest = actors.reduce((best, a) => (Math.abs(a.x - x) < Math.abs(best.x - x) ? a : best));
  nearest.play([{ kind: 'walk', to: x }]);
});

window.addEventListener('resize', () => actors.forEach((a) => { a.x = clamp(a.x, a.minX, a.maxX); }));

// ---- Animation loop ----

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  clock += dt;
  for (const a of actors) a.update(dt);
  requestAnimationFrame(frame);
}

// Testing hook: step the clock by hand (used for screenshots).
window.helpers = {
  get actors() { return actors; },
  step(seconds, fps = 60) { for (let i = 0; i < seconds * fps; i++) { clock += 1 / fps; for (const a of actors) a.update(1 / fps); } },
};

setRoam(settings.roam);
cast(true);
requestAnimationFrame(frame);
