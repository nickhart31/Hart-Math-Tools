// Beta, who does the writing on the board when she is on. She waits on the ledge in the margin (or
// at the end of the problem's strip on phones, which have no margin), walks along the ledge to pick
// up a piece of chalk, and writes with it. She holds the chalk out to her left, so she stands over
// the empty part of the board and never over what she has just written. She is drawn by the Meet the
// Helpers page (characters.js).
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
const HOP = 0.45; // seconds to get from the ledge to the board

/**
 * stage: the part of the page she moves in, around everything else here. strip: the problem's strip.
 * view: the part of the board that shows the work. margin: the wall kept free for the helpers. ledge
 * and stick: the ledge, and the chalk on it that she takes. isOn() says whether she is doing the
 * writing. onThought() runs when her thought bubble is tapped, which shows while she waits.
 */
export function createBeta({ stage, strip, view, margin, ledge, stick, isOn, onThought }) {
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
  let at = null; // where the top left corner of her drawing is
  let route = []; // pieces she is writing: { start, end, c } in performance.now() time
  let trip = []; // where she is walking: see walk.js
  let homeward = false; // whether the trip ends at home
  let holding = false; // whether she has the chalk
  let stageSize = '';
  let frame = 0;
  let calmTimer = 0;
  let calmUntil = 0;

  const box = (el) => {
    const r = el.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    return { left: r.left - s.left, right: r.right - s.left, top: r.top - s.top, bottom: r.bottom - s.top, width: r.width };
  };
  const scale = () => betaEl.offsetWidth / DRAWN.w;
  const hasMargin = () => margin.offsetWidth > 0;
  const upright = () => margin.offsetWidth > margin.offsetHeight * 2; // the margin is a band under the board
  const standing = () => box(ledge).top - FEET * scale();
  function home() {
    if (!hasMargin()) return { x: box(strip).right - DRAWN.w * scale() - 4, y: box(strip).bottom - (FEET + 8) * scale() };
    return { x: box(margin).right - betaEl.offsetWidth - (upright() ? 0 : 2), y: standing() };
  }
  const byChalk = () => ({ x: (box(stick).left + box(stick).right) / 2 - HAND * scale(), y: standing() });
  const busy = () => route.length > 0 || trip.length > 0;

  function take(on) {
    holding = on;
    betaEl.classList.toggle('es-holding', on);
    stick.classList.toggle('es-taken', on && hasMargin());
  }
  function place(reaching, writing, walking, now) {
    betaEl.style.transform = `translate(${at.x}px, ${at.y}px)`;
    betaEl.classList.toggle('writing', writing);
    turn(betaEl, 'arm-front', reaching ? REACH : 0);
    step(betaEl, walking, now);
  }
  function rest() { at = home(); trip = []; place(false, false, false, 0); showThought(); }

  // Her thought bubble shows only while she waits: over her head at the side of the board, and
  // beside her where there is no room above.
  function showThought() {
    thoughtEl.hidden = !isOn() || !thought || busy() || performance.now() < calmUntil;
    if (thoughtEl.hidden) return;
    thoughtEl.textContent = thought;
    const above = hasMargin() && !upright();
    thoughtEl.classList.toggle('es-thought-above', above);
    const her = { w: betaEl.offsetWidth, h: betaEl.offsetHeight };
    const { offsetWidth: w, offsetHeight: h } = thoughtEl;
    const m = box(margin);
    thoughtEl.style.left = `${above ? m.left + (m.width - w) / 2 : at.x - w - 18}px`;
    thoughtEl.style.top = `${above ? at.y - h - 14 : at.y + (her.h - h) / 2}px`;
  }

  // Where she stands to write a piece, a fraction f of the way along it. Measured when needed, so a
  // late font, a scroll or a resize can't leave her writing in the wrong place.
  function writingAt(piece, f, now) {
    const ink = contentRect(stage, piece);
    const v = box(view);
    const y = piece.classList.contains('es-seprow') ? (ink.top + ink.bottom) / 2 : ink.bottom - (ink.bottom - ink.top) * 0.2;
    const k = scale();
    return {
      x: Math.max(0, ink.left + (ink.right - ink.left) * f) - TIP.x * k,
      // A line that is scrolled out of view: she stays at the edge of the board.
      y: Math.max(box(strip).top, Math.min(y, v.bottom)) + Math.sin(now / 45) * 1.5 * (f > 0) - TIP.y * k,
    };
  }
  function goHome(now) {
    const end = home();
    const points = [{ ...at, at: now }];
    let t = now;
    const go = (x, y, seconds) => { t += seconds * 1000; points.push({ x, y, at: t }); };
    if (!hasMargin()) go(end.x, end.y, 0.4);
    else {
      // Down to the ledge, back along it, and the chalk goes back when the problem is done.
      go(at.x, end.y, at.y === end.y ? 0 : 0.3);
      if (!thought && holding) go(byChalk().x, end.y, walkTime(at.x - byChalk().x));
      go(end.x, end.y, walkTime(points.at(-1).x - end.x));
    }
    route = [];
    trip = points;
    homeward = true;
  }
  function move(now) {
    frame = 0;
    if (!isOn()) return;
    if (trip.length && now >= trip.at(-1).at) {
      const last = trip.at(-1);
      at = { x: last.x, y: last.y };
      trip = [];
      if (homeward) {
        if (!thought) take(false);
        rest();
        return;
      }
      take(true);
    }
    if (trip.length) {
      const { x, y, walking } = along(trip, now);
      at = { x, y };
      place(false, false, walking, now);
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
        at = { x: next.from.x + (to.x - next.from.x) * f, y: next.from.y + (to.y - next.from.y) * f };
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
      if (!isOn() || calm() || route.length) return 0;
      if (!busy()) at = home(); // the board may have just changed size
      if (holding || !hasMargin()) return HOP;
      return walkTime(at.x - byChalk().x) + 0.15 + HOP;
    },
    /** Pieces to write: [{ start, end, c }], in performance.now() time. */
    write(pieces) {
      if (!isOn() || !pieces.length) return;
      if (calm()) { // she stands still, and only her bubble waits for the writing
        calmUntil = pieces.at(-1).end;
        clearTimeout(calmTimer);
        calmTimer = setTimeout(showThought, calmUntil - performance.now() + 20);
        showThought();
        return;
      }
      if (!route.length) {
        const now = performance.now();
        const spot = byChalk();
        const there = now + walkTime(at.x - spot.x) * 1000;
        homeward = false;
        trip = [];
        if (!holding && hasMargin()) trip = [{ ...at, at: now }, { ...spot, at: there }, { ...spot, at: there + 150 }];
        else take(true);
      }
      route.push(...pieces);
      showThought();
      run();
    },
    /** Forgets what is left to write. */
    stop() {
      calmUntil = 0;
      if (route.length) { goHome(performance.now()); run(); }
    },
    /** Goes straight back to her place. */
    goHome() { route = []; rest(); },
    /** A new problem: she puts the chalk back and comes in from the edge of the window. */
    enter() {
      if (!isOn() || calm() || !hasMargin()) return;
      route = [];
      trip = [];
      take(false);
      at = { x: upright() ? stage.offsetWidth : -betaEl.offsetWidth, y: standing() };
      goHome(performance.now());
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
