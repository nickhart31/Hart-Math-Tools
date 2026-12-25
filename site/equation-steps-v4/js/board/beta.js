// Beta, who does the writing on the board when she is on. She is drawn by the Meet the Helpers page
// (characters.js) and moves so that the tip of her pencil follows the chalk as it writes each piece.
import { characterSvg, findCharacter } from '../../../characters/js/characters.js';
import { contentRect } from './ink.js';

const BETA_W = 92; // px; her drawing is 200 x 260
const BETA_SCALE = BETA_W / 200;
const TIP = { x: 171.5, y: 224 }; // the pencil tip, in her drawing's units

/** Puts Beta in wrap, the board's frame. isOn() says whether she is doing the writing. */
export function createBeta(wrap, isOn) {
  const betaEl = document.createElement('div');
  betaEl.className = 'es-beta';
  betaEl.setAttribute('aria-hidden', 'true');
  betaEl.innerHTML = characterSvg(findCharacter('beta'));
  wrap.append(betaEl);
  let betaAt = null; // { x, y } where the pencil tip is resting
  let route = []; // pieces she is writing: { start, end, x0, x1, y } in performance.now() time
  let betaFrame = 0;
  let restAt = null; // where she is stepping to after writing

  function showBeta() {
    betaEl.hidden = !isOn();
    wrap.classList.toggle('es-with-beta', isOn());
    if (betaEl.hidden) { route = []; return; }
    if (!betaAt) restBeta();
    placeBeta(betaAt.x, betaAt.y, false);
  }
  function placeBeta(x, y, writing) {
    const maxX = wrap.scrollWidth - BETA_W + TIP.x * BETA_SCALE - 4;
    const cx = Math.min(Math.max(x, TIP.x * BETA_SCALE), maxX);
    betaEl.style.transform = `translate(${cx - TIP.x * BETA_SCALE}px, ${y - TIP.y * BETA_SCALE}px)`;
    betaEl.classList.toggle('writing', writing);
  }
  // Where she waits: in the top right corner, above the work and away from Delta's bubble. She
  // walks down only to write, then comes back up here.
  function homeSpot() {
    return { x: wrap.scrollLeft + wrap.clientWidth - BETA_W + TIP.x * BETA_SCALE - 10, y: TIP.y * BETA_SCALE + 4 };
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
      if (Math.abs(restAt.x - pos.x) + Math.abs(restAt.y - pos.y) < 0.5) { pos = restAt; restAt = null; }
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
      if (isOn() && route.length && !betaFrame) betaFrame = requestAnimationFrame(moveBeta);
    },
    /** Forgets what is left to write. */
    stop() { route = []; },
    /** Goes straight back to her corner. */
    goHome() { route = []; restBeta(); placeBeta(betaAt.x, betaAt.y, false); },
    /** The board changed size: moves her corner, unless she is busy. */
    resize() { if (isOn() && !route.length && !restAt) { restBeta(); placeBeta(betaAt.x, betaAt.y, false); } },
  };
}
