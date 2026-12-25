// Beta, who does the writing on the board when she is on. She is drawn by the Meet the Helpers page
// (characters.js) and moves so that the tip of her pencil follows the chalk as it writes each piece.
import { characterSvg, findCharacter } from '../../../characters/js/characters.js';
import { contentRect } from './ink.js';

const DRAWN = { w: 200, h: 260 }; // the size of her drawing; the styles say how wide she is
const TIP = { x: 171.5, y: 224 }; // the pencil tip, in her drawing's units

/**
 * Puts Beta in wrap, the board's frame, over the work. She waits in the strip at the top. isOn()
 * says whether she is doing the writing. onThought() runs when her thought bubble is tapped, which
 * shows beside her while she waits.
 */
export function createBeta({ wrap, strip, isOn, onThought }) {
  const betaEl = document.createElement('div');
  betaEl.className = 'es-beta';
  betaEl.setAttribute('aria-hidden', 'true');
  betaEl.innerHTML = characterSvg(findCharacter('beta'));
  wrap.append(betaEl);
  const thoughtEl = document.createElement('button');
  thoughtEl.type = 'button';
  thoughtEl.className = 'es-thought';
  thoughtEl.hidden = true;
  thoughtEl.addEventListener('click', () => onThought());
  wrap.append(thoughtEl);
  let thought = '';
  // The bubble shows only while she waits in the strip.
  function showThought() {
    thoughtEl.hidden = !isOn() || !thought || route.length > 0 || restAt !== null;
    if (thoughtEl.hidden) return;
    thoughtEl.textContent = thought;
    thoughtEl.style.top = `${strip.offsetTop + (strip.offsetHeight - thoughtEl.offsetHeight) / 2}px`;
  }
  const scale = () => (betaEl.offsetWidth || 72) / DRAWN.w;
  let betaAt = null; // { x, y } where the pencil tip is resting
  let route = []; // pieces she is writing: { start, end, x0, x1, y } in performance.now() time
  let betaFrame = 0;
  let restAt = null; // where she is stepping to after writing

  function showBeta() {
    betaEl.hidden = !isOn();
    wrap.classList.toggle('es-with-beta', isOn());
    if (betaEl.hidden) { route = []; showThought(); return; }
    if (!betaAt) restBeta();
    placeBeta(betaAt.x, betaAt.y, false);
    showThought();
  }
  function placeBeta(x, y, writing) {
    const k = scale();
    const cx = Math.min(Math.max(x, TIP.x * k), wrap.clientWidth - (DRAWN.w - TIP.x) * k - 4);
    betaEl.style.transform = `translate(${cx - TIP.x * k}px, ${y - TIP.y * k}px)`;
    betaEl.classList.toggle('writing', writing);
  }
  // Where she waits: at the right end of the strip with the problem, above the work. She walks
  // down only to write, then comes back up here.
  function homeSpot() {
    const k = scale();
    return { x: wrap.clientWidth - (DRAWN.w - TIP.x) * k - 8, y: strip.offsetTop + strip.offsetHeight - (DRAWN.h - TIP.y) * k };
  }
  function restBeta() { betaAt = homeSpot(); }
  // Where the pencil goes along a piece: measured when needed, so a late font or a resize can't
  // leave her writing in the wrong place.
  function inkLine(seg) {
    const ink = contentRect(wrap, seg.c);
    const y = seg.c.classList.contains('es-seprow') ? (ink.top + ink.bottom) / 2 : ink.bottom - (ink.bottom - ink.top) * 0.2;
    return { x0: ink.left, x1: ink.right, y };
  }
  function moveBeta(now) {
    betaFrame = 0;
    if (!isOn()) return;
    route = route.filter((seg, i) => seg.end > now - 1000 || i === route.length - 1);
    let pos = betaAt;
    let writing = false;
    const next = route.find((seg) => seg.end > now);
    if (next) {
      restAt = null;
      const line = inkLine(next);
      if (now >= next.start) {
        const f = (now - next.start) / (next.end - next.start);
        pos = { x: line.x0 + (line.x1 - line.x0) * f, y: line.y + Math.sin(now / 45) * 1.5 };
        writing = true;
      } else {
        // Walking to the next piece: go there in the gap before it starts.
        if (!next.from) next.from = { ...betaAt, at: now };
        const f = Math.min(1, (now - next.from.at) / Math.max(1, next.start - next.from.at));
        pos = { x: next.from.x + (line.x0 - next.from.x) * f, y: next.from.y + (line.y - next.from.y) * f };
      }
      betaFrame = requestAnimationFrame(moveBeta);
    } else if (route.length) {
      // Done: go back up to her corner, so she doesn't stand over the work or Delta's bubble.
      restAt = homeSpot();
      route = [];
    }
    if (!route.length && restAt) {
      pos = { x: pos.x + (restAt.x - pos.x) * 0.15, y: pos.y + (restAt.y - pos.y) * 0.15 };
      if (Math.abs(restAt.x - pos.x) + Math.abs(restAt.y - pos.y) < 0.5) { pos = restAt; restAt = null; showThought(); }
      else betaFrame = requestAnimationFrame(moveBeta);
    }
    betaAt = pos;
    placeBeta(pos.x, pos.y, writing);
  }

  return {
    isOn,
    /** Shows or hides her, after her switch changes. */
    sync: showBeta,
    /** Pieces to write: [{ start, end, c }], in performance.now() time. */
    write(pieces) {
      route.push(...pieces);
      showThought();
      if (isOn() && route.length && !betaFrame) betaFrame = requestAnimationFrame(moveBeta);
    },
    /** Forgets what is left to write. */
    stop() {
      if (route.length) { route = []; restAt = homeSpot(); betaFrame ||= requestAnimationFrame(moveBeta); }
    },
    /** Goes straight back to her corner. */
    goHome() { route = []; restAt = null; restBeta(); placeBeta(betaAt.x, betaAt.y, false); showThought(); },
    /** What her thought bubble says while she waits, or '' for no bubble. */
    think(text) { thought = text; showThought(); },
    /** The board changed size: moves her corner, unless she is busy. */
    resize() { if (isOn() && !route.length && !restAt) { restBeta(); placeBeta(betaAt.x, betaAt.y, false); showThought(); } },
  };
}
