// Beta, who does the writing on the board when she is on. She waits on a shelf beside the
// board (or at the end of the problem's strip on phones, which have no room beside it), hops down to
// the ledge for a piece of chalk, and writes with it. She holds the chalk out to her left, so she stands over
// the empty part of the board and never over what she has just written. She is drawn by the Meet the
// Helpers page (characters.js). Her switch starts off, so whoever turns it on is asking to see her
// write: she does, even on a device set to reduce motion. There she skips only her walk on for a new
// problem.
import { characterSvg, findCharacter } from '../../../characters/js/characters.js';
import { contentRect } from './ink.js';
import { along, calm, step, turn, walkTime } from './walk.js';

// In her drawing's units: its size, her feet, her hand when it hangs down, and the end of the chalk
// when she reaches out with it.
const DRAWN = { w: 200, h: 260 };
const FEET = 250;
const HAND = 23;
const REACH = 80; // degrees her arm turns to write
const TIP = { x: -33, y: 133 };
const ON_BOARD = 0.7; // how big she is at the board and the ledge, next to on her shelf, so she covers less of the work
const HOP = 0.45; // seconds to get from one place to another through the air

/**
 * stage: the part of the page she moves in, around everything else here. strip: the problem's strip.
 * view: the part of the board that shows the work. shelf: where she waits, halfway up the wall. ledge
 * and stick: the ledge, and the chalk on it that she takes. isOn() says whether she is doing the
 * writing. onThought() runs when her thought bubble is tapped, which shows while she waits.
 */
export function createBeta({ stage, strip, view, shelf, ledge, stick, isOn, onThought }) {
  const betaEl = document.createElement('div');
  betaEl.className = 'es-beta';
  betaEl.setAttribute('aria-hidden', 'true');
  betaEl.innerHTML = characterSvg(findCharacter('beta'));
  betaEl.querySelector('[data-part="arm-front"]').insertAdjacentHTML('beforeend',
    '<path class="es-held" d="M20,206 L8,231" fill="none" stroke="#fff1a8" stroke-width="8" stroke-linecap="round"/>');
  const thoughtEl = document.createElement('button');
  thoughtEl.type = 'button';
  thoughtEl.className = 'es-thought';
  thoughtEl.hidden = true;
  thoughtEl.addEventListener('click', () => onThought());
  stage.append(betaEl, thoughtEl);

  let thought = '';
  let at = null; // where the top left corner of her drawing is, and how big she is: { x, y, s }
  let route = []; // pieces she is writing: { start, end, c } in performance.now() time
  let trip = []; // where she is walking: see walk.js
  let homeward = false; // whether the trip ends at home
  let holding = false; // whether she has the chalk
  let stageSize = '';
  let frame = 0;

  const box = (el) => {
    const r = el.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    return { left: r.left - s.left, right: r.right - s.left, top: r.top - s.top, bottom: r.bottom - s.top, width: r.width };
  };
  const scale = (s = 1) => (betaEl.offsetWidth / DRAWN.w) * s;
  const hasShelf = () => shelf.offsetWidth > 0;
  const small = () => (hasShelf() ? ON_BOARD : 1);
  function home() {
    if (!hasShelf()) return { x: box(strip).right - DRAWN.w * scale() - 4, y: box(strip).bottom - (FEET + 8) * scale(), s: 1 };
    return { x: (box(shelf).left + box(shelf).right - betaEl.offsetWidth) / 2, y: box(shelf).top - FEET * scale(), s: 1 };
  }
  const byChalk = () => ({ x: (box(stick).left + box(stick).right) / 2 - HAND * scale(ON_BOARD), y: box(ledge).top - FEET * scale(ON_BOARD), s: ON_BOARD });
  const busy = () => route.length > 0 || trip.length > 0;

  function take(on) {
    holding = on;
    betaEl.classList.toggle('es-holding', on);
    stick.classList.toggle('es-taken', on && hasShelf());
  }
  function place(reaching, writing, walking, now) {
    betaEl.style.transform = `translate(${at.x}px, ${at.y}px) scale(${at.s})`;
    betaEl.classList.toggle('writing', writing);
    turn(betaEl, 'arm-front', reaching ? REACH : 0);
    step(betaEl, walking, now);
  }
  function rest() { at = home(); trip = []; place(false, false, false, 0); showThought(); }

  // Her thought bubble shows only while she waits: over her head on the shelf, and on
  // phones beside her head, above the problem.
  function showThought() {
    thoughtEl.hidden = !isOn() || !thought || busy();
    if (thoughtEl.hidden) return;
    thoughtEl.textContent = thought;
    const above = hasShelf();
    thoughtEl.classList.toggle('es-thought-above', above);
    const { offsetWidth: w, offsetHeight: h } = thoughtEl;
    const m = box(shelf);
    thoughtEl.style.left = `${above ? m.left + (m.width - w) / 2 : at.x - w - 18}px`;
    thoughtEl.style.top = `${above ? at.y - h - 14 : box(strip).top + 5}px`;
  }

  // Where she stands to write a piece, a fraction f of the way along it. Measured when needed, so a
  // late font, a scroll or a resize can't leave her writing in the wrong place.
  function writingAt(piece, f, now) {
    const ink = contentRect(stage, piece);
    const v = box(view);
    const y = piece.classList.contains('es-seprow') ? (ink.top + ink.bottom) / 2 : ink.bottom - (ink.bottom - ink.top) * 0.2;
    const s = small();
    const k = scale(s);
    return {
      x: Math.max(0, ink.left + (ink.right - ink.left) * f) - TIP.x * k,
      // A line that is scrolled out of view: she stays at the edge of the board.
      y: Math.max(box(strip).top, Math.min(y, v.bottom)) + Math.sin(now / 45) * 1.5 * (f > 0) - TIP.y * k,
      s,
    };
  }
  function goHome(now) {
    const end = home();
    const points = [{ ...at, at: now }];
    let t = now;
    const go = (to) => { t += HOP * 1000; points.push({ ...to, at: t }); };
    // The chalk goes back on the ledge when the problem is done.
    if (hasShelf() && !thought && holding) go(byChalk());
    go(end);
    route = [];
    trip = points;
    homeward = true;
  }
  function move(now) {
    frame = 0;
    if (!isOn()) return;
    if (trip.length && now >= trip.at(-1).at) {
      at = trip.at(-1);
      trip = [];
      if (homeward) {
        if (!thought) take(false);
        rest();
        return;
      }
      take(true);
    }
    if (trip.length) {
      at = along(trip, now);
      place(false, false, at.walking, now);
    } else {
      const next = route.find((seg) => seg.end > now);
      if (!next) { if (route.length) { goHome(now); frame = requestAnimationFrame(move); } return; }
      if (now >= next.start) {
        at = writingAt(next.c, (now - next.start) / (next.end - next.start), now);
        place(true, true, false, now);
      } else {
        // On to the next piece in the gap before it starts.
        next.from ??= { ...at, at: now };
        const to = writingAt(next.c, 0, now);
        const f = Math.min(1, (now - next.from.at) / Math.max(1, next.start - next.from.at));
        at = { x: next.from.x + (to.x - next.from.x) * f, y: next.from.y + (to.y - next.from.y) * f, s: next.from.s + (to.s - next.from.s) * f };
        place(true, false, false, now);
      }
    }
    frame = requestAnimationFrame(move);
  }
  const run = () => { frame ||= requestAnimationFrame(move); };

  return {
    isOn,
    /** Shows or hides her, after her switch changes. */
    sync() {
      const on = isOn();
      betaEl.hidden = !on;
      stage.classList.toggle('es-with-beta', on);
      route = [];
      if (on) rest(); else { trip = []; take(false); showThought(); }
    },
    /** Seconds she needs to get to the board, before she can write. */
    lead() {
      if (!isOn() || route.length) return 0;
      if (!busy()) at = home(); // the board may have just changed size
      if (holding || !hasShelf()) return HOP;
      return HOP + 0.15 + HOP;
    },
    /** Pieces to write: [{ start, end, c }], in performance.now() time. */
    write(pieces) {
      if (!isOn() || !pieces.length) return;
      if (!route.length) {
        const now = performance.now();
        const spot = byChalk();
        const there = now + HOP * 1000;
        homeward = false;
        trip = [];
        if (!holding && hasShelf()) trip = [{ ...at, at: now }, { ...spot, at: there }, { ...spot, at: there + 150 }];
        else take(true);
      }
      route.push(...pieces);
      showThought();
      run();
    },
    /** Forgets what is left to write. */
    stop() {
      if (route.length) { goHome(performance.now()); run(); }
    },
    /** Goes straight back to her place. */
    goHome() { route = []; rest(); },
    /** A new problem: she puts the chalk back and walks in along her shelf. */
    enter() {
      if (!isOn() || !hasShelf()) return;
      route = [];
      trip = [];
      take(false);
      if (calm()) { rest(); return; } // already in her place
      const end = home();
      const now = performance.now();
      at = { ...end, x: -betaEl.offsetWidth };
      trip = [{ ...at, at: now }, { ...end, at: now + walkTime(end.x - at.x) * 1000 }];
      homeward = true;
      showThought();
      run();
    },
    /** What her thought bubble says while she waits, or '' for no bubble. */
    think(text) { thought = text; showThought(); },
    /** The board changed size: moves her place, unless she is writing. */
    resize() {
      const size = `${stage.offsetWidth} ${stage.offsetHeight}`;
      if (isOn() && (!busy() || (homeward && trip.length && size !== stageSize))) rest();
      stageSize = size;
    },
  };
}
