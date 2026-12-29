// Draws Ghost Hop: the night scene, the number line, the chest, the runners and their hops.
// It knows where things are and how they move, but not the rules.
import { characterSvg, findCharacter } from '../../characters/js/characters.js';
import { jumpPose, JUMP_TIME } from '../../characters/js/motion.js';
import { fmt } from './game.js';

const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
export const TINTS = ['#7fdcff', '#ffa9ea', '#a4f0a0', '#ffd34d'];
export const HERO_TINT = '#ffd34d';

// Stars that stay in the same place every time (as shares of the stage).
const STARS = Array.from({ length: 34 }, (_, i) => [(i * 0.618034) % 1, ((i * 0.7548777) % 1) * 0.55, 0.7 + ((i * 7) % 5) * 0.28]);

function sceneSvg(w, h, ground) {
  const stars = STARS.map(([x, y, r]) => `<circle cx="${(x * w).toFixed(1)}" cy="${(y * h).toFixed(1)}" r="${r.toFixed(1)}" fill="#fff" opacity="0.75"/>`).join('');
  const hill = (base, up, fill) => `<path d="M0,${base} Q${w * 0.2},${base - up} ${w * 0.42},${base - up * 0.3} T${w * 0.8},${base - up * 0.5} T${w},${base - up * 0.2} V${h} H0 Z" fill="${fill}"/>`;
  return `${stars}
    <circle cx="${w * 0.12}" cy="48" r="25" fill="#fff4cf"/><circle cx="${w * 0.12 + 11}" cy="41" r="21" fill="#1e2050"/>
    ${hill(ground - 14, 56, '#33296a')}${hill(ground + 2, 26, '#2a2158')}`;
}

const chestSvg = (s, open) => `<g transform="scale(${s})">
  ${open ? '<ellipse cx="0" cy="-20" rx="34" ry="20" fill="#ffe89a" opacity="0.55"/>' : ''}
  <g transform="${open ? 'translate(0 -9) rotate(-14 -19 -14)' : ''}">
    <path d="M-20,-15 V-20 Q-20,-31 -8,-31 H8 Q20,-31 20,-20 V-15 Z" fill="#b9722f" stroke="#4a2608" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M-12,-31 V-15 M12,-31 V-15" stroke="#ffd34d" stroke-width="4"/>
  </g>
  ${open ? '<path d="M-17,-15 Q-10,-25 -3,-18 Q3,-27 9,-18 Q15,-22 17,-15 Z" fill="#ffd34d" stroke="#a86f00" stroke-width="1.5"/>' : ''}
  <path d="M-20,-16 H20 V0 H-20 Z" fill="#a45f22" stroke="#4a2608" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M-12,-15 V-1 M12,-15 V-1" stroke="#ffd34d" stroke-width="4"/>
  <rect x="-5" y="-19" width="10" height="11" rx="2" fill="#ffe89a" stroke="#4a2608" stroke-width="2"/>
  <path d="M0,-15 v4" stroke="#4a2608" stroke-width="2.4" stroke-linecap="round"/>
</g>`;

export function createStage(el) {
  el.innerHTML = '<svg class="gh-scene" aria-hidden="true"></svg><div class="gh-cast" aria-hidden="true"></div><div class="gh-beat"></div>';
  const svg = el.querySelector('svg');
  const cast = el.querySelector('.gh-cast');
  const beatEl = el.querySelector('.gh-beat');

  let view = { min: 0, max: 10, den: 1, starts: [] };
  let chest = null;  // { at, open }
  let mark = null;   // where the student wants to dig
  let runners = [];
  let trips = 0;     // a new level or a restart stops whatever was still moving
  let W = 800, H = 320, line = 220, size = 60;

  const x = (n) => {
    const edge = size * 0.55 + 6;
    return edge + ((n - view.min) / (view.max - view.min)) * (W - 2 * edge);
  };
  // Hops off the end of the line stop at the edge of the stage.
  const seenX = (n) => Math.max(size * 0.3, Math.min(W - size * 0.3, x(n)));
  const chestScale = () => size / 52;
  const chestTop = () => 30 * chestScale();

  function measure() {
    W = el.clientWidth || 800;
    H = el.clientHeight || 320;
    line = H - 58;
    size = Math.max(42, Math.min(64, W * 0.09));
  }

  // Which ticks get a number: all of them if they fit, otherwise every 2nd, 5th or 10th whole one.
  function labels() {
    const gap = x(view.min + 1) - x(view.min);
    const { den, min, max } = view;
    const keys = new Set([...view.starts, ...(chest && !chest.hidden ? [chest.at] : []), ...(mark === null ? [] : [mark]), 0]);
    const need = den > 1 ? 27 : 25;
    const every = [1, ...(den % 2 === 0 && den > 2 ? [den / 2] : []), den, den * 2, den * 5, den * 10].find((s) => s * gap >= need) || den * 10;
    const out = [];
    for (let n = min; n <= max; n++) {
      const key = keys.has(n);
      if (!key && n % every) continue;
      // A key number pushes out plain neighbours that would touch it.
      if (!key && [...keys].some((k) => k !== n && Math.abs(k - n) * gap < need)) continue;
      out.push([n, key]);
    }
    return out;
  }

  function draw() {
    const { min, max, den } = view;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    let s = sceneSvg(W, H, line);
    s += `<line class="gh-line" x1="8" x2="${W - 8}" y1="${line}" y2="${line}"/>
      <path class="gh-line" fill="none" d="M15,${line - 6} L8,${line} L15,${line + 6} M${W - 15},${line - 6} L${W - 8},${line} L${W - 15},${line + 6}"/>`;
    for (let n = min; n <= max; n++) {
      const t = n === 0 ? 11 : n % den ? 5 : 8;
      s += `<line class="gh-tick${n % den ? ' small' : ''}" x1="${x(n)}" x2="${x(n)}" y1="${line - t}" y2="${line + t}"/>`;
    }
    for (const [n, key] of labels()) {
      const kind = (chest && !chest.hidden && n === chest.at) || n === mark ? 'key' : key && view.starts.includes(n) ? 'from' : n % den ? 'small' : '';
      s += `<text class="gh-num ${kind}" x="${x(n)}" y="${line + 30}">${fmt(n, den)}</text>`;
    }
    for (const r of runners) for (const [a, b] of r.trail) s += arc(r, a, b);
    if (mark !== null && !(chest && !chest.hidden)) {
      const m = x(mark);
      s += `<path class="gh-x" d="M${m - 9},${line - 9} L${m + 9},${line + 9} M${m + 9},${line - 9} L${m - 9},${line + 9}"/>`;
    }
    if (chest && !chest.hidden) s += `<g transform="translate(${x(chest.at)} ${line})">${chestSvg(chestScale(), chest.open)}</g>`;
    svg.innerHTML = s;
  }

  const rise = (n) => (chest && !chest.hidden && n === chest.at ? chestTop() : 0);
  const peakFor = (a, b) => Math.max(22, Math.min(line - size * 1.3 - chestTop() - 26, 16 + Math.abs(seenX(b) - seenX(a)) * 0.42));

  function arc(r, a, b) {
    const x1 = seenX(a), x2 = seenX(b), y1 = line - rise(a), y2 = line - rise(b);
    const top = Math.min(y1, y2) - peakFor(a, b);
    return `<path class="gh-arc${r.ghost ? ' ghost' : ''}" stroke="${r.tint}" d="M${x1},${y1} Q${(x1 + x2) / 2},${top * 2 - (y1 + y2) / 2} ${x2},${y2}"/>`;
  }

  function place(r, px, lift, squash = 1) {
    r.el.style.width = `${size}px`;
    r.el.style.transform = `translate(${px - size / 2}px, ${line - lift - size * 1.25}px)`;
    r.body.style.transform = `scaleY(${squash})`;
  }
  // Runners on the same number stand side by side.
  function fan(r, at) {
    const same = runners.filter((o) => !o.gone && o.pos === at);
    const i = same.indexOf(r);
    return i < 0 || same.length < 2 ? 0 : (i - (same.length - 1) / 2) * size * 0.62;
  }
  function settle() {
    runners.forEach((r) => {
      place(r, seenX(r.pos) + fan(r, r.pos), rise(r.pos));
      // Side by side, every other name tag goes a line higher so they don't cover each other.
      const i = runners.filter((o) => !o.gone && o.pos === r.pos).indexOf(r);
      r.el.querySelector('.gh-tag').style.marginBottom = i % 2 === 1 ? '1.4rem' : '';
    });
  }

  function tween(ms, step) {
    const trip = trips;
    return new Promise((done) => {
      const t0 = performance.now();
      const frame = (now) => {
        if (trip !== trips) return; // stopped: whoever was waiting is gone too
        const u = Math.min(1, Math.max(0, (now - t0) / ms));
        step(u);
        if (u < 1) requestAnimationFrame(frame); else done();
      };
      requestAnimationFrame(frame);
    });
  }

  measure();
  new ResizeObserver(() => { measure(); draw(); settle(); }).observe(el);

  return {
    /** A new level: { min, max, den, starts }, and the chest's place (null while it is buried). */
    setLevel(next, chestAt) {
      trips++;
      view = next;
      chest = chestAt === null ? null : { at: chestAt, open: false };
      mark = null;
      runners.forEach((r) => r.el.remove());
      runners = [];
      cast.replaceChildren();
      beatEl.textContent = '';
      measure();
      draw();
    },
    stop() { trips++; settle(); },

    add({ hero, start, ghost = false, tint = HERO_TINT, tag = '' }) {
      const node = document.createElement('div');
      node.innerHTML = `<span class="gh-tag"></span><span class="gh-body">${characterSvg(findCharacter(hero))}</span>`;
      const r = { el: node, body: node.querySelector('.gh-body'), start, pos: start, trail: [], ghost, tint, gone: false };
      cast.append(node);
      runners.push(r);
      this.dress(r, { ghost, tint, tag });
      settle();
      return r;
    },
    dress(r, { ghost = r.ghost, tint = r.tint, tag }) {
      r.ghost = ghost;
      r.tint = tint;
      r.el.className = `gh-runner${ghost ? ' ghost' : ''}${r.gone ? ' gone' : ''}`;
      r.el.style.setProperty('--tint', tint);
      if (tag !== undefined) r.el.querySelector('.gh-tag').textContent = tag;
      draw();
    },
    remove(r) {
      r.el.remove();
      runners = runners.filter((o) => o !== r);
      draw();
      settle();
    },
    fade(r) { r.gone = true; r.el.classList.add('gone'); },

    beat(text) { beatEl.textContent = text; },

    /** Everyone in `moves` ([runner, to]) hops at the same time. */
    async hop(moves) {
      const from = moves.map(([r]) => ({ px: seenX(r.pos) + fan(r, r.pos), up: rise(r.pos), at: r.pos }));
      moves.forEach(([r, to]) => { r.pos = to; });
      const goal = moves.map(([r, to]) => ({ px: seenX(to) + fan(r, to), up: rise(to) }));
      await tween(calm() ? 380 : 560, (u) => {
        const pose = jumpPose(u * JUMP_TIME, 1);
        const go = Math.min(1, Math.max(0, (u * JUMP_TIME - 0.12) / 0.5));
        moves.forEach(([r, to], i) => {
          const a = from[i], b = goal[i];
          const peak = peakFor(a.at, to) * (calm() ? 0.5 : 1);
          place(r, a.px + (b.px - a.px) * go, a.up + (b.up - a.up) * go + pose.y * peak, pose.squash);
        });
      });
      moves.forEach(([r, to], i) => r.trail.push([from[i].at, to]));
      draw();
      settle();
    },

    /** Everyone goes back the way they came, all the way to their starts. */
    async rewind(onHop) {
      runners.forEach((r) => { r.gone = false; r.el.classList.remove('gone'); });
      const longest = Math.max(0, ...runners.map((r) => r.trail.length));
      for (let k = longest; k > 0; k--) {
        onHop?.(k);
        const moving = runners.filter((r) => r.trail.length === k);
        const legs = moving.map((r) => r.trail[k - 1]);
        await tween(Math.max(90, 480 / longest), (u) => moving.forEach((r, i) => {
          const [to, a] = legs[i];
          const x1 = seenX(a), x2 = seenX(to);
          place(r, x1 + (x2 - x1) * u, rise(a) * (1 - u) + 4 * peakFor(a, to) * 0.6 * u * (1 - u));
        }));
        moving.forEach((r, i) => { r.trail.pop(); [r.pos] = legs[i]; });
        draw();
      }
      settle();
    },
    /** The same, at once. */
    reset() {
      trips++;
      runners.forEach((r) => { r.trail = []; r.pos = r.start; r.gone = false; r.el.classList.remove('gone'); });
      draw();
      settle();
    },

    setMark(n) { mark = n; draw(); },
    /** The number nearest a tap. */
    numberAt(clientX) {
      const px = clientX - el.getBoundingClientRect().left;
      const n = view.min + ((px - x(view.min)) / (x(view.max) - x(view.min))) * (view.max - view.min);
      return Math.max(view.min, Math.min(view.max, Math.round(n))) || 0;
    },

    /** The chest opens (coming up out of the ground first if it was buried), gems fly, everyone jumps for joy. */
    async openChest(at) {
      chest = { at, open: true };
      mark = null;
      draw();
      settle();
      const winners = runners.filter((r) => r.pos === at);
      const gems = calm() ? [] : Array.from({ length: 26 }, (_, i) => {
        const g = document.createElement('i');
        g.className = 'gh-gem';
        g.style.background = [...TINTS, '#ff8a80'][i % 5];
        cast.append(g);
        return { g, vx: (Math.random() - 0.5) * 420, vy: -230 - Math.random() * 230 };
      });
      await tween(calm() ? 500 : 1500, (u) => {
        const t = u * 1.5;
        gems.forEach(({ g, vx, vy }) => {
          g.style.transform = `translate(${x(at) + vx * t}px, ${line - 34 + vy * t + 330 * t * t}px) rotate(${t * 400}deg)`;
          g.style.opacity = u < 0.7 ? 1 : (1 - u) / 0.3;
        });
        if (!calm()) winners.forEach((r, i) => place(r, seenX(at) + fan(r, at), rise(at) + Math.abs(Math.sin(t * 6.3 + i * 0.7)) * 24 * (1 - u)));
      });
      gems.forEach(({ g }) => g.remove());
      settle();
    },
  };
}
