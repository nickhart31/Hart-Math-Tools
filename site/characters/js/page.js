// Meet the Helpers: a stage where one character (or all three) walks, jumps, waves, thinks and
// talks in comic bubbles, so the look can be judged before the characters go into the other apps.
import {
  CHARACTERS, EXPRESSIONS, EPSILON_HAIR, DEFAULT_HAIR, CARROT, bitePose, carrotArm,
  characterSvg, findCharacter, setHair,
} from './characters.js';
import {
  PHRASES, JUMP_TIME, jumpPose, walkPose, idleBounce, phraseMood,
  cloudPath, speechPath, thoughtTrail, holdTime, pickPhrase,
} from './motion.js';
import { sounds, setMuted } from './audio.js';

const SVG_W = 200, SVG_H = 260, FEET = 250, HEAD = 6;
const FLOOR = 40;          // px from the stage's bottom edge to the characters' feet
const TYPE_RATE = 0.035;   // seconds per letter as a bubble's text appears
const STORE = 'hart-helpers';
const SIZES = { small: 0.72, medium: 1, large: 1.22 };
const THINK_TIME = 2.6, OOPS_TIME = 1.5, WAVE_TIME = 1.8;
// A bite, in seconds: lift the carrot, bring it in, chomp, a little tug, lower it, chew.
const BITE = { lift: 0.6, reach: 0.78, chomp: 0.8, tug: 0.98, lower: 1.65, chew: 2.05, end: 2.4 };

const stage = document.getElementById('stage');
const caption = document.getElementById('caption');
const said = document.getElementById('said');
const roamButton = document.getElementById('roam');
const biteButton = document.querySelector('[data-move="bite"]');

const prefersCalm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const saved = (() => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } })();
const settings = {
  who: 'delta', bubble: 'thought', roam: false, size: 'medium', view: 'wide',
  names: true, sound: true, calm: prefersCalm, hair: DEFAULT_HAIR,
  ...saved,
};
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(settings)); } catch { /* private mode */ } };

let clock = 0;
let actors = [];

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const calmOr = (calm, lively) => (settings.calm ? calm : lively);
const stageW = () => stage.clientWidth;
const stageH = () => stage.clientHeight;
const actorWidth = () => (stageW() < 520 ? 118 : 170) * (SIZES[settings.size] || 1);

class Actor {
  constructor(ch, x) {
    this.ch = ch;
    this.x = x;
    this.dir = 1;
    this.phase = 0;
    this.queue = [];
    this.action = null;
    this.expr = 'happy';
    this.nextBlink = clock + rand(1, 3);
    this.nextRoam = clock + rand(0.5, 1.5);
    this.talkUntil = 0;
    this.bubble = null;
    this.lastPhrase = '';
    this.pose = { y: 0, bob: 0 };
    this.wasAir = false;

    this.el = document.createElement('div');
    this.el.className = 'cs-actor';
    this.el.innerHTML = `${characterSvg(ch)}<span class="cs-name">${ch.symbol} ${ch.name}</span>`;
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
    this.mouthTalk = part('mouth-talk');
    this.armThink = part('arm-think');
    this.pencilTap = part('pencil-tap');
    this.faces = {};
    for (const expr of EXPRESSIONS) {
      const g = this.el.querySelector(`[data-expr="${expr}"]`);
      this.faces[expr] = { g, mouth: g.querySelector('[data-role="mouth"]') };
    }
    this.limbs = {};
    for (const name of ['leg-front', 'leg-back', 'arm-front', 'arm-back']) {
      const g = part(name);
      const [px, py] = pivot(g);
      // "up" is the turn that lifts this arm: arms on the left of the body lift clockwise.
      this.limbs[name] = { g, px, py, up: px < SVG_W / 2 ? 1 : -1 };
    }
    this.eyePivot = pivot(this.eyes)[1];
    // Epsilon's carrot: how many bites are gone, the arm that brings it up and the crumbs.
    if (ch.carrot) {
      this.carrot = { bites: 0, drawn: 0, arm: part('arm-bite'), crumbs: part('crumbs'), bits: [] };
      this.nextSnack = clock + rand(3, 6);
    }
    this.nameTag = this.el.querySelector('.cs-name');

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

  // Queue moves. A move button replaces what the character was doing, after `delay` seconds.
  play(moves, delay = 0) {
    this.interrupt();
    if (delay) this.queue.push({ kind: 'pause', time: delay });
    this.queue.push(...moves);
  }

  // Say something. A thinking or "oops" phrase brings its own face and pose along with it.
  say(text, delay = 0, { act = true } = {}) {
    if (delay) { setTimeout(() => this.say(text, 0, { act }), delay * 1000); return; }
    this.lastPhrase = text;
    this.removeBubble();
    this.bubble = new Bubble(this, text, settings.bubble);
    this.talkUntil = clock + text.length * TYPE_RATE;
    said.textContent = `${this.ch.name} says: ${text}`;
    sounds.pop();
    const mood = act ? phraseMood(text) : null;
    if (mood && this.action?.kind !== mood) this.play([{ kind: mood }]);
  }

  removeBubble() {
    if (this.bubble) { this.bubble.leave(); this.bubble = null; }
  }

  roam() {
    const r = Math.random();
    if (r < 0.42) {
      const x = rand(this.minX, this.maxX);
      if (Math.abs(x - this.x) > 40) this.queue.push({ kind: 'walk', to: x });
    } else if (r < 0.58) {
      this.queue.push({ kind: 'jump' });
    } else if (r < 0.68) {
      this.queue.push({ kind: 'wave' });
      if (Math.random() < 0.6) this.say(pickPhrase(this.lastPhrase));
    } else if (r < 0.76) {
      this.say(this.ch.catchphrase);
    } else if (r < 0.84) {
      this.say("Hmm… let's think.");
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
      if (this.action.kind === 'jump') sounds.jump(this.ch.voice / 330);
      if (this.action.kind === 'think') sounds.think(this.ch.voice);
      if (this.action.kind === 'oops') sounds.oops(this.ch.voice);
      if (this.action.kind === 'bite' && !this.carrot) this.action = null;
      if (this.action?.kind === 'bite' && this.carrot.bites >= CARROT.bites) this.carrot.bites = 0;
    }
    // Standing around, Epsilon has a bite of carrot now and then.
    if (this.carrot && !this.action && !this.queue.length && clock > this.nextSnack && clock > this.talkUntil) {
      this.queue.push({ kind: 'bite' });
      this.nextSnack = clock + rand(5, 10);
    }
    if (!this.action && settings.roam && clock > this.nextRoam) this.roam();

    const calm = settings.calm;
    const bounce = this.ch.bounce;
    // Start from the idle pose: a little bounce in place and a slow arm sway.
    const idle = idleBounce(clock + this.x * 0.01, bounce, calm);
    const sway = calm ? 0 : Math.sin(clock * 2.4) * 3;
    const pose = {
      y: 0, bob: idle.y * (this.w / 170), squash: idle.squash, expr: 'happy', think: false, look: 0,
      'leg-front': 0, 'leg-back': 0, 'arm-front': sway, 'arm-back': -sway,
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
        const before = Math.floor(this.phase / Math.PI);
        this.phase += dt * 10;
        if (Math.floor(this.phase / Math.PI) !== before) sounds.step();
        const wp = walkPose(this.phase);
        pose['leg-front'] = wp.leg; pose['leg-back'] = -wp.leg;
        pose['arm-front'] = wp.arm; pose['arm-back'] = -wp.arm;
        pose.bob = calm ? 0 : wp.bob * (this.w / 140) * Math.sqrt(bounce);
        pose.squash = 1;
        if (Math.abs(a.to - this.x) < 0.5) { this.phase = 0; this.action = null; }
      } else if (a.kind === 'jump') {
        const peak = this.w * (calm ? 0.3 : 0.55 * bounce ** 0.6);
        const jp = jumpPose(a.t, peak);
        pose.y = jp.y;
        pose.bob = 0;
        pose.squash = calm ? 1 : 1 - (1 - jp.squash) * Math.min(1.6, bounce);
        if (jp.air) {
          pose['leg-front'] = -20; pose['leg-back'] = 24;
          const lift = a.cheer ? 120 : 40;
          for (const name of ['arm-front', 'arm-back']) pose[name] = this.limbs[name].up * lift;
        }
        if (this.wasAir && !jp.air) sounds.land();
        this.wasAir = jp.air;
        if (jp.done || a.t >= JUMP_TIME) { this.action = null; this.wasAir = false; }
      } else if (a.kind === 'wave') {
        const name = this.ch.waveArm;
        const fade = Math.min(1, a.t / 0.2, (WAVE_TIME - a.t) / 0.2);
        pose[name] = this.limbs[name].up * (this.ch.waveLift + 22 * Math.sin(a.t * 13)) * Math.max(0, fade);
        if (a.t >= WAVE_TIME) this.action = null;
      } else if (a.kind === 'think') {
        pose.expr = 'think';
        pose.think = true;
        pose.look = -2.5;
        pose.bob = calm ? 0 : pose.bob * 0.3;
        pose.tap = Math.sin(a.t * 9) * 7;
        if (a.t >= THINK_TIME) this.action = null;
      } else if (a.kind === 'oops') {
        // A startled hop backward with the arms thrown up.
        pose.expr = 'oops';
        const hop = Math.min(a.t / 0.35, 1);
        pose.y = calm ? 0 : Math.sin(hop * Math.PI) * this.w * 0.12;
        if (a.t < 0.35) this.x = clamp(this.x - this.dir * this.w * 0.5 * dt, this.minX, this.maxX);
        const shake = calm || a.t > 0.8 ? 0 : 10 * Math.sin(a.t * 20);
        for (const name of ['arm-front', 'arm-back']) {
          pose[name] = this.limbs[name].up * ((name === this.ch.waveArm ? 70 : 30) + shake);
        }
        if (a.t >= OOPS_TIME) this.action = null;
      } else if (a.kind === 'bite') {
        this.biteStep(a, pose);
      }
    }
    this.pose = pose;
    this.updateCrumbs(dt);

    // Blink every few seconds.
    let eyeScale = 1;
    if (clock > this.nextBlink) {
      const bt = clock - this.nextBlink;
      eyeScale = bt < 0.14 ? 0.12 : 1;
      if (bt >= 0.14) this.nextBlink = clock + rand(2, 5);
    }
    // Talk: the mouth opens and closes while the bubble's words appear.
    const syllable = Math.floor(clock / 0.11);
    const talking = clock < this.talkUntil && syllable % 2 === 0;
    if (talking && syllable !== this.lastSyllable) sounds.blip(this.ch.voice);
    this.lastSyllable = talking ? syllable : -1;

    this.render(pose, eyeScale, talking);
    if (this.bubble) this.bubble.update(dt);
  }

  // One frame of a bite. The arm bends at the elbow and the forearm swings the carrot up to the
  // mouth, which opens as it comes; after the chomp there is a little tug, then the arm goes back
  // down while Epsilon chews with a pleased squint.
  biteStep(a, pose) {
    const c = this.carrot, t = a.t;
    if (!a.from) {
      a.bites = c.bites;
      a.from = CARROT.rest;
      a.to = bitePose(c.bites);
      // Just short of the mouth, so the last bit of the reach is slower, like taking aim.
      a.near = { ...a.to, fore: a.to.fore + 14 };
      a.tug = { ...a.to, fore: a.to.fore + 9, elbow: [a.to.elbow[0] + 2, a.to.elbow[1] + 2] };
    }
    const ease = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };
    const mix = (p, q, k) => ({
      elbow: [p.elbow[0] + (q.elbow[0] - p.elbow[0]) * k, p.elbow[1] + (q.elbow[1] - p.elbow[1]) * k],
      fore: p.fore + (q.fore - p.fore) * k,
      tilt: p.tilt + (q.tilt - p.tilt) * k,
    });
    let arm;
    if (t < BITE.lift) {
      const k = ease(t / BITE.lift);
      // The elbow lifts a little on the way, as an arm does when it raises food.
      arm = mix(a.from, a.near, k);
      arm.elbow[1] -= Math.sin(k * Math.PI) * 6;
    } else if (t < BITE.reach) arm = mix(a.near, a.to, ease((t - BITE.lift) / (BITE.reach - BITE.lift)));
    else if (t < BITE.chomp) arm = a.to;
    else if (t < BITE.tug) arm = mix(a.to, a.tug, ease((t - BITE.chomp) / (BITE.tug - BITE.chomp)));
    else arm = mix(a.tug, a.from, ease((t - BITE.tug) / (BITE.lower - BITE.tug)));
    pose.carrot = arm;

    if (!a.chomped && t >= BITE.chomp) {
      a.chomped = true;
      c.bites = a.bites + 1;
      sounds.crunch();
      const [mx, my] = CARROT.mouth;
      for (let i = 0; i < 5; i++) {
        c.bits.push({ x: mx + rand(-4, 6), y: my + rand(0, 4), vx: rand(-25, 35), vy: rand(-40, -5), spin: rand(-300, 300), t: 0 });
      }
    }
    // Eyes on the carrot as it comes up; the mouth opens just before it arrives.
    if (t < BITE.chomp) {
      pose.look = 1.5;
      pose.lookX = 2.5;
      pose.mouth = t > BITE.lift - 0.15 ? 'open' : null;
      pose.bob += t > BITE.lift ? -1.5 : 0;
    } else if (t < BITE.chew) {
      pose.mouth = Math.floor((t - BITE.chomp) / 0.13) % 2 ? 'chew' : 'shut';
      pose.squint = t < BITE.lower;
      pose.squash = calmOr(1, 1 - 0.012 * Math.sin((t - BITE.chomp) * 24));
    }
    if (t >= BITE.end) {
      this.action = null;
      if (c.bites >= CARROT.bites) {
        c.bites = 0;
        sounds.pop();
        this.say('Yum! Fresh carrot!', 0, { act: false });
      }
    }
  }

  // Bits of carrot that fall from the mouth after a bite.
  updateCrumbs(dt) {
    const c = this.carrot;
    if (!c || (!c.bits.length && !c.crumbsShown)) return;
    for (const b of c.bits) {
      b.t += dt; b.vy += 260 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    }
    c.bits = c.bits.filter((b) => b.t < 0.8);
    c.crumbsShown = c.bits.length > 0;
    c.crumbs.innerHTML = c.bits.map((b) => `<path d="M-2.6,-2 L3,-1.4 L1.6,2.6 L-2.2,1.8 Z" fill="#ff7a00" stroke="#5e2200" stroke-width="1"
      opacity="${(1 - b.t / 0.8).toFixed(2)}" transform="translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${(b.spin * b.t).toFixed(0)})"/>`).join('');
  }

  render(pose, eyeScale, talking) {
    const k = this.w / SVG_W;
    this.el.style.width = `${this.w}px`;
    this.el.style.height = `${this.h}px`;
    this.el.style.bottom = `${FLOOR - (SVG_H - FEET) * k}px`;
    this.el.style.transform = `translate(${this.x - this.w / 2}px, ${-(pose.y + pose.bob)}px)`;
    // The name tag stays on the floor.
    this.nameTag.style.transform = `translate(-50%, ${pose.y + pose.bob}px)`;
    // The letters are never mirrored (a backwards β is not a β): only the feet and eyes turn.
    const sq = pose.squash;
    const sx = 1 + (1 - sq) * 0.6;
    this.inner.setAttribute('transform', `translate(100 ${FEET}) scale(${sx.toFixed(3)} ${sq.toFixed(3)}) translate(-100 -${FEET})`);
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
    // Thinking swaps the front arm for one raised to the chin.
    this.limbs['arm-front'].g.style.display = pose.think ? 'none' : '';
    this.armThink.style.display = pose.think ? '' : 'none';
    if (this.pencilTap) {
      const [px, py] = this.pencilTap.dataset.pivot.split(',');
      this.pencilTap.setAttribute('transform', `rotate(${(pose.tap || 0).toFixed(2)} ${px} ${py})`);
    }
    if (this.carrot) this.renderCarrot(pose);
    this.pupils.forEach((g) => g.setAttribute('transform', `translate(${pose.lookX ?? this.dir * 1.6} ${pose.look})`));
    if (pose.squint) eyeScale = Math.min(eyeScale, 0.45);
    this.eyes.setAttribute('transform', `translate(0 ${this.eyePivot}) scale(1 ${eyeScale}) translate(0 -${this.eyePivot})`);
    // While eating, the mouth opens for the carrot, then chews: closed, half open, closed.
    const open = pose.mouth ? pose.mouth !== 'shut' : talking;
    for (const [expr, f] of Object.entries(this.faces)) {
      f.g.style.display = expr === pose.expr ? '' : 'none';
      f.mouth.style.display = open ? 'none' : '';
    }
    this.mouthTalk.style.display = open ? '' : 'none';
    if (pose.mouth === 'chew' || this.chewing) {
      this.chewing = pose.mouth === 'chew';
      const box = this.mouthBox || (this.mouthBox = this.mouthTalk.getBBox());
      this.mouthTalk.setAttribute('transform', this.chewing
        ? `translate(0 ${box.y}) scale(1 0.45) translate(0 ${-box.y})` : '');
    }
  }

  // The carrot arm: the resting arm (which also waves and walks) or, during a bite, the bending one.
  renderCarrot(pose) {
    const c = this.carrot, back = this.limbs['arm-back'].g;
    if (c.drawn !== c.bites) {
      back.innerHTML = carrotArm(CARROT.rest, c.bites, this.ch.carrot);
      c.drawn = c.bites;
    }
    back.style.display = pose.carrot ? 'none' : '';
    c.arm.style.display = pose.carrot ? '' : 'none';
    if (pose.carrot) c.arm.innerHTML = carrotArm(pose.carrot, c.bites, this.ch.carrot);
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
if (!choices.some((c) => c.id === settings.who)) settings.who = 'delta';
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

function cast(greet) {
  for (const a of actors) a.destroy();
  const chars = settings.who === 'all' ? CHARACTERS : [findCharacter(settings.who)];
  const W = stageW();
  actors = chars.map((ch, i) => new Actor(ch, (W * (i + 1)) / (chars.length + 1)));
  actors.forEach((a) => { a.x = clamp(a.x, a.minX, a.maxX); });
  // In a group, look toward the middle.
  actors.forEach((a, i) => { a.dir = i > (actors.length - 1) / 2 ? -1 : 1; });
  caption.textContent = chars.length === 1 ? `${chars[0].symbol} ${chars[0].name}: ${chars[0].blurb}` : 'Δ ε β · The whole crew';
  setHair(document.body, settings.hair);
  biteButton.hidden = !actors.some((a) => a.carrot);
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
      if (move === 'think') { a.play([{ kind: 'think' }], delay); a.say("Hmm… let's think.", delay * 4, { act: false }); }
      if (move === 'bite' && a.carrot) a.play([{ kind: 'bite' }], delay);
      if (move === 'oops') { a.play([{ kind: 'oops' }], delay); a.say('Oops!', delay * 4, { act: false }); }
      if (move === 'catchphrase') { a.play([{ kind: 'wave' }], delay * 6); a.say(a.ch.catchphrase, delay * 6); }
      if (move === 'cheer') {
        a.play([{ kind: 'jump', cheer: true }, { kind: 'jump', cheer: true }], delay);
        a.say(a.lastPhrase === 'Awesome!' ? 'Way to go!' : 'Awesome!', delay);
        if (!delay) sounds.cheer();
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

// Epsilon's hairstyles: one chip each, and Epsilon says something when the style changes.
if (!EPSILON_HAIR.some((h) => h.id === settings.hair)) settings.hair = DEFAULT_HAIR;
const hairOptions = document.getElementById('hair-options');
for (const h of EPSILON_HAIR) {
  const label = document.createElement('label');
  label.className = 'cs-chip';
  label.innerHTML = `<input type="radio" name="hair" value="${h.id}"> <span></span>`;
  label.lastElementChild.textContent = h.label;
  hairOptions.append(label);
}

// Radio groups that are saved as settings.
function radios(name, apply) {
  document.querySelectorAll(`input[name="${name}"]`).forEach((input) => {
    input.checked = input.value === settings[name];
    input.addEventListener('change', () => { settings[name] = input.value; save(); apply(); });
  });
}
radios('bubble', () => sayAll(pickPhrase()));
radios('hair', () => {
  setHair(document.body, settings.hair);
  actors.filter((a) => a.ch.id === 'epsilon').forEach((a) => a.say('New look!'));
});
radios('size', () => actors.forEach((a) => { a.x = clamp(a.x, a.minX, a.maxX); }));
radios('view', () => { applyView(); cast(false); });

function applyView() {
  stage.classList.toggle('cs-phone', settings.view === 'phone');
  stage.classList.toggle('cs-no-names', !settings.names);
  stage.classList.toggle('cs-calm', settings.calm);
  setMuted(!settings.sound);
}

// Checkboxes that are saved as settings.
for (const [id, key] of [['opt-names', 'names'], ['opt-sound', 'sound'], ['opt-calm', 'calm']]) {
  const input = document.getElementById(id);
  input.checked = settings[key];
  input.addEventListener('change', () => { settings[key] = input.checked; save(); applyView(); });
}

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

applyView();
setRoam(settings.roam);
cast(true);
requestAnimationFrame(frame);
