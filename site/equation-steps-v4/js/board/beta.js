// Beta, who does the writing on the board when she is on. She waits on a shelf beside the
// board (or at the end of the problem's strip on phones, which have no room beside it), and rides a
// swing (swing.js) to where she writes with her chalk holder. She holds it out to her left, so she stands over
// the empty part of the board and never over what she has just written. She is drawn by the Meet the
// Helpers page (characters.js). Her switch starts off, so whoever turns it on is asking to see her
// write: she does, even with the helpers' moves switched off. Then she skips only her walk on for a new
// problem, and her other moves (moves.js).
import { CHALK_TIP, characterSvg, findCharacter } from '../../../characters/js/characters.js';
import { contentRect } from './ink.js';
import { createMoves } from './moves.js';
import { strokeAt } from './strokes.js';
import { createSwing } from './swing.js';
import { along, step, turn, walkTime } from './walk.js';

// In her drawing's units: its size, her feet, the shoulder of the arm she writes with, and the end
// of the chalk when that arm is raised.
const DRAWN = { w: 200, h: 260 };
const FEET = 250;
const SHOULDER = { x: 46, y: 158 };
const REACH = 80; // degrees her arm turns to write
const TIP = (() => {
  const a = (REACH * Math.PI) / 180;
  const [x, y] = [CHALK_TIP.x - SHOULDER.x, CHALK_TIP.y - SHOULDER.y];
  return { x: SHOULDER.x + x * Math.cos(a) - y * Math.sin(a), y: SHOULDER.y + x * Math.sin(a) + y * Math.cos(a) };
})();
const ON_BOARD = 0.7; // how big she is at the board, next to on her shelf, so she covers less of the work
const HOP = 0.45; // seconds to get from her shelf to the board
const BACK = 0.8; // and back, when nothing waits for her
const PLANK = 118; // how wide her swing is, in her drawing's units

/**
 * stage: the part of the page she moves in, around everything else here. frame: the board's frame. strip: the problem's strip.
 * view: the part of the board that shows the work. shelf: where she waits, halfway up the wall. isOn() says whether she is doing the
 * writing, and canMove() whether she waves, jumps and walks on. onThought() runs when her thought bubble is tapped, which shows while she waits.
 */
export function createBeta({ stage, frame: boardFrame, strip, view, shelf, isOn, canMove, onThought }) {
  const betaEl = document.createElement('div');
  betaEl.className = 'es-beta';
  betaEl.setAttribute('aria-hidden', 'true');
  betaEl.innerHTML = characterSvg(findCharacter('beta'), 'chalk');
  const thoughtEl = document.createElement('button');
  thoughtEl.type = 'button';
  thoughtEl.className = 'es-thought';
  thoughtEl.hidden = true;
  thoughtEl.addEventListener('click', () => onThought());
  const swing = createSwing({ stage, frame: boardFrame });
  stage.append(betaEl, thoughtEl);
  const inner = betaEl.querySelector('[data-part="inner"]');

  const moves = createMoves(betaEl, 'beta');
  let waiting = ''; // a move for when she is home
  let thought = '';
  let at = null; // where the top left corner of her drawing is, and how big she is: { x, y, s }
  let route = []; // pieces she is writing: { start, end, c } in performance.now() time
  let trip = []; // where she is going, always home: see walk.js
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
  const busy = () => route.length > 0 || trip.length > 0;

  // Her hand while she writes: the arm turns at the shoulder and the hand at the wrist, so the end of
  // the chalk makes the strokes while the rest of her glides along the line.
  function writeStroke(piece, f, seconds) {
    const { x, y, lift } = strokeAt(piece.textContent, seconds, f);
    const ink = contentRect(stage, piece);
    const tall = Math.min((ink.bottom - ink.top) * 0.28, 12);
    const down = (y - lift * 0.4) * tall / scale(at.s); // in her drawing's units
    const deg = 180 / Math.PI;
    turn(betaEl, 'arm-front', REACH - (0.55 * down / 91) * deg);
    betaEl.querySelector('[data-part="hand-front"]').setAttribute('transform', `translate(0 ${-4 * x}) rotate(${-(0.45 * down / 52) * deg} 23 194)`);
  }
  // On her swing she leans with it, and moves over a little so the end of the chalk stays where it was.
  function ride(now) {
    if (!canMove()) return;
    const k = scale(at.s);
    const lean = swing.carry({ x: at.x + 113 * k, y: at.y + FEET * k, wide: PLANK * k }, now);
    inner.setAttribute('transform', `rotate(${lean} 113 ${FEET})`);
    const a = (lean * Math.PI) / 180;
    const [x, y] = [TIP.x - 113, TIP.y - FEET];
    const moved = { x: x * Math.cos(a) - y * Math.sin(a) - x, y: x * Math.sin(a) + y * Math.cos(a) - y };
    betaEl.style.transform = `translate(${at.x - moved.x * k}px, ${at.y - moved.y * k}px) scale(${at.s})`;
  }
  function getOff() {
    swing.leave();
    inner.removeAttribute('transform');
  }
  function place(reaching, writing, walking, now) {
    betaEl.style.transform = `translate(${at.x}px, ${at.y}px) scale(${at.s})`;
    betaEl.classList.toggle('writing', writing);
    turn(betaEl, 'arm-front', reaching ? REACH : 0);
    betaEl.querySelector('[data-part="hand-front"]').removeAttribute('transform');
    step(betaEl, walking, now);
  }
  function rest() { at = home(); trip = []; getOff(); place(false, false, false, 0); showThought(); playWaiting(); }
  function playWaiting() {
    if (waiting && isOn() && canMove()) moves.play(waiting);
    waiting = '';
  }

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
  function writingAt(piece, f) {
    const ink = contentRect(stage, piece);
    const v = box(view);
    const y = piece.classList.contains('es-seprow') || canMove() ? (ink.top + ink.bottom) / 2 : ink.bottom - (ink.bottom - ink.top) * 0.2;
    const s = small();
    const k = scale(s);
    return {
      x: Math.max(0, ink.left + (ink.right - ink.left) * f) - TIP.x * k,
      // A line that is scrolled out of view: she stays at the edge of the board.
      y: Math.max(box(strip).top, Math.min(y, v.bottom)) - TIP.y * k,
      s,
    };
  }
  function goHome(now) {
    route = [];
    trip = [{ ...at, at: now }, { ...home(), at: now + BACK * 1000 }];
  }
  const ease = (f) => f * f * (3 - 2 * f);
  function move(now) {
    frame = 0;
    if (!isOn()) return;
    if (trip.length && now >= trip.at(-1).at) { rest(); return; }
    if (trip.length) {
      // She walks on along her shelf at a steady pace, and rides back to it, slower at both ends.
      const [from, to] = [trip[0], trip.at(-1)];
      const riding = from.y !== to.y;
      at = along(trip, riding ? from.at + ease((now - from.at) / (to.at - from.at)) * (to.at - from.at) : now);
      place(false, false, at.walking, now);
      if (riding) ride(now);
    } else {
      const next = route.find((seg) => seg.end > now);
      if (!next) { if (route.length) { goHome(now); frame = requestAnimationFrame(move); } return; }
      if (now >= next.start) {
        const f = (now - next.start) / (next.end - next.start);
        at = writingAt(next.c, f);
        place(true, true, false, now);
        ride(now);
        if (canMove()) writeStroke(next.c, f, (next.end - next.start) / 1000);
      } else {
        // On to the next piece in the gap before it starts.
        next.from ??= { ...at, at: now };
        const to = writingAt(next.c, 0);
        const f = ease(Math.min(1, (now - next.from.at) / Math.max(1, next.start - next.from.at)));
        at = { x: next.from.x + (to.x - next.from.x) * f, y: next.from.y + (to.y - next.from.y) * f, s: next.from.s + (to.s - next.from.s) * f };
        place(true, false, false, now);
        ride(now);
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
      if (on) rest(); else { trip = []; moves.stop(); getOff(); showThought(); }
    },
    /** Seconds she needs to get to the board, before she can write. */
    lead() {
      if (!isOn() || route.length) return 0;
      if (!busy()) at = home(); // the board may have just changed size
      return HOP;
    },
    /** Pieces to write: [{ start, end, c }], in performance.now() time. */
    write(pieces) {
      if (!isOn() || !pieces.length) return;
      trip = [];
      moves.stop();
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
    /** A new problem: she walks in along her shelf. */
    enter() {
      if (!isOn() || !hasShelf()) return;
      route = [];
      moves.stop();
      if (!canMove()) { rest(); return; } // already in her place
      getOff();
      const end = home();
      const now = performance.now();
      at = { ...end, x: -betaEl.offsetWidth };
      trip = [{ ...at, at: now }, { ...end, at: now + walkTime(end.x - at.x) * 1000 }];
      showThought();
      run();
    },
    /** Plays a move from moves.js, once she is back if she is writing. */
    play(name) {
      waiting = name;
      if (!busy()) playWaiting();
    },
    /** What her thought bubble says while she waits, or '' for no bubble. */
    think(text) { thought = text; showThought(); },
    /** The board changed size: moves her place, unless she is writing. */
    resize() {
      const size = `${stage.offsetWidth} ${stage.offsetHeight}`;
      if (isOn() && (!busy() || (trip.length && size !== stageSize))) rest();
      stageSize = size;
    },
  };
}
