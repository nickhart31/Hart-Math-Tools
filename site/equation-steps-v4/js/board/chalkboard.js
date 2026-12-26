// The chalkboard: pieces of work in a grid, shown one line at a time and written in chalk. It knows
// nothing about equations. A page adds pieces, says how far to show them, and draws anything of its
// own (such as rings and arrows) from the marks hook; data-of on a mark says which step it belongs to. Beta (beta.js) can do the writing. Styles:
// css/chalkboard.css.
//
// The problem is pinned in a strip at the top, and the work scrolls under it to follow the chalk.
//
// The pieces of a line share a number, data-step (line 0 is the problem). A piece with data-fade
// fades in beside its line instead of being written.
import { boxAnswer } from './box.js';
import { atLine, followTop } from './follow.js';
import { contentRect, schedule, sweep, writeTime } from './ink.js';
import { createReading } from './reading.js';

const AHEAD = 350; // ms the board starts to move before a line is written
const SMALLEST = 19; // px: writing that shrinks to fit a wide board stops here

/**
 * board: the grid of work. strip: where the problem is pinned. scroller: what scrolls the board.
 * wrap: the frame around them all. beta: from createBeta. isWriting() says
 * whether lines are written in chalk or appear at once. ink: a selector for the parts of a piece
 * that count as writing. marks(board, waitFor) draws the page's own marks. onShow() runs after
 * the lines showing change. back: the button that goes back to the current step after the student
 * scrolls up. isDone() says whether the work is finished, so nothing is muted.
 */
export function createChalkboard({ board, strip, scroller, wrap, beta, isWriting, ink = '.es-expr', marks, onShow, back, isDone = () => false }) {
  const inkAt = new WeakMap(); // when each piece finishes being written (performance.now() time)
  let chalkFreeAt = 0; // when the chalk finishes the last piece
  let shown = 0; // the last line showing
  let part = 0; // the step that pieces are being added to
  const reading = createReading();
  const pieces = () => [...strip.children, ...board.children].filter((c) => 'step' in c.dataset && !c.classList.contains('es-boxdraw'));
  const waitFor = (el) => (inkAt.get(el) ?? 0) - performance.now();

  function drawMarks() {
    marks?.(board, waitFor);
    boxAnswer(board, waitFor);
    if (board.children.length) showState();
  }

  // A long line is written smaller, so the work fits across the board. Measured with every line
  // showing, so the size doesn't change as the lines are written.
  function shrink(el, box) {
    el.classList.add('es-measure');
    el.style.setProperty('--es-fit', 1);
    const full = parseFloat(getComputedStyle(el).fontSize);
    // The last sizes are for wide boards, where the writing starts out larger.
    const fits = [1, 0.92, 0.84, 0.76, 0.68, 0.6, 0.52].filter((size) => size >= 0.68 || full * size >= SMALLEST).some((size) => {
      el.style.setProperty('--es-fit', size);
      return box.scrollWidth <= box.clientWidth + 1;
    });
    el.classList.remove('es-measure');
    return fits;
  }
  function fit() {
    // A problem too long for one row goes under what it asks for.
    strip.classList.remove('es-strip-tall');
    if (!shrink(strip, strip)) {
      strip.classList.add('es-strip-tall');
      shrink(strip, strip);
    }
    // Work too wide even when small: the page's styles can put the two sides of a long line one above the other.
    board.classList.remove('es-stack');
    if (!shrink(board, scroller)) {
      board.classList.add('es-stack');
      shrink(board, scroller);
    }
    drawMarks();
    if (keptTop !== null) { scroller.scrollTop = keptTop; keptTop = null; }
  }

  let keptTop = null; // where the board was scrolled when it was emptied, to go back to

  // ---- Following the chalk: the board scrolls so the line being written is in view ----
  const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let trail = []; // lines to follow: { line, start }, in performance.now() time
  let trailEnd = 0;
  let followFrame = 0;
  // Where to scroll to for a line, from the pieces written on it (not the summary beside it).
  function lineBox(line) {
    const on = [...board.children].filter((c) => c.dataset.step === String(line) && !c.hidden && !('fade' in c.dataset) && !c.classList.contains('es-boxdraw'));
    const b = board.offsetTop;
    return {
      at: scroller.scrollTop,
      view: scroller.clientHeight,
      top: on.length ? b + Math.min(...on.map((c) => c.offsetTop)) : 0,
      bottom: on.length ? b + Math.max(...on.map((c) => c.offsetTop + c.offsetHeight)) : 0,
      max: scroller.scrollHeight - scroller.clientHeight,
      under: parseFloat(getComputedStyle(scroller).paddingBottom), // more with Beta on the ledge
    };
  }
  const lineTop = (line) => followTop(lineBox(line));
  const currentLine = () => trail[0]?.line ?? shown;

  // ---- The reading states: finished steps are muted, unless the student has scrolled back ----
  function showState() {
    const on = [...board.children].filter((c) => 'part' in c.dataset);
    const now = Math.max(0, ...on.filter((c) => Number(c.dataset.step) <= currentLine()).map((c) => Number(c.dataset.part)));
    const muting = !reading.reviewing && !(isDone() && !trail.length);
    for (const c of on) c.classList.toggle('es-muted', muting && Number(c.dataset.part) < now);
    for (const m of board.querySelectorAll('[data-of]')) m.classList.toggle('es-muted-mark', muting && Number(m.dataset.of) < now);
    const hadFocus = document.activeElement === back;
    back.hidden = !reading.reviewing;
    back.classList.toggle('es-back-new', reading.newLine);
    back.textContent = reading.newLine ? 'New line: back to current' : 'Back to current';
    if (hadFocus && back.hidden) scroller.focus({ preventScroll: true });
  }
  const touched = () => reading.touch(performance.now());
  for (const type of ['wheel', 'touchmove']) scroller.addEventListener(type, touched, { passive: true });
  scroller.addEventListener('pointerdown', (e) => { if (e.target === scroller && e.pointerType === 'mouse') dragging = true; }); // the scroll bar
  window.addEventListener('pointerup', () => { dragging = false; });
  scroller.addEventListener('keydown', (e) => {
    if (e.target === scroller && ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) touched();
  });
  let dragging = false;
  scroller.addEventListener('scroll', () => {
    if (dragging) touched();
    const was = reading.reviewing;
    reading.scrolled(performance.now(), atLine(lineBox(currentLine())));
    if (reading.reviewing !== was) showState();
  });
  back.addEventListener('click', () => {
    reading.back();
    showState();
    followLines([{ line: shown, start: 0 }], trailEnd);
  });

  function follow(now) {
    followFrame = 0;
    if (!trail.length) return;
    const was = trail[0].line;
    while (trail.length > 1 && trail[1].start <= now + AHEAD) trail.shift();
    if (trail[0].line !== was) { reading.wrote(); showState(); }
    if (reading.reviewing || dragging || reading.busy(now)) {
      // The student is scrolling, or reading further up: leave the view alone.
      if (trail.length === 1 && now > trailEnd && !dragging && !reading.busy(now)) { trail = []; showState(); return; }
      followFrame = requestAnimationFrame(follow);
      return;
    }
    const at = scroller.scrollTop;
    const gap = lineTop(trail[0].line) - at;
    const last = trail.length === 1 && now > trailEnd;
    if (Math.abs(gap) > 1) scroller.scrollTop = calm?.matches ? at + gap : at + (Math.abs(gap) < 7 ? Math.sign(gap) : gap * 0.16);
    else if (last) { trail = []; showState(); return; }
    followFrame = requestAnimationFrame(follow);
  }
  function followLines(lines, end) {
    trail.push(...lines); // after any lines the chalk hasn't got to yet
    trailEnd = end;
    if (!followFrame) followFrame = requestAnimationFrame(follow);
  }
  // Straight to the last line, without the scroll.
  function jump() {
    trail = [];
    if (!reading.reviewing) scroller.scrollTop = lineTop(shown);
    showState();
  }

  // Seconds of writing in a piece: none if the page's styles leave it out at this size.
  const pieceTime = (el) => (el.getClientRects().length === 0 ? 0 : 1) * writeTime([...el.querySelectorAll(ink)].reduce((s, e) => s + e.textContent.trim().length, 0)
    || el.textContent.trim().length);

  const api = {
    get shown() { return shown; },
    drawMarks,
    /**
     * Empties the board, so the page can draw it again and then call fit. The lines
     * showing stay the same until show or hideAfter, and any that were still being written come
     * back finished.
     */
    clear() { keptTop ??= scroller.scrollTop; api.finishWriting(); board.innerHTML = ''; strip.innerHTML = ''; },
    fit,
    /** Makes a change to the board's layout, with the piece at the top of the view staying where it is. */
    keepPlace(change) {
      const top = () => scroller.getBoundingClientRect().top;
      const at = pieces().find((c) => board.contains(c) && !('fade' in c.dataset) && c.getBoundingClientRect().bottom > top());
      const was = at && at.getBoundingClientRect().top - top();
      change();
      fit();
      if (at) scroller.scrollTop += at.getBoundingClientRect().top - top() - was;
    },
    /** The pieces added after this belong to step n. Finished steps are muted. */
    startPart(n) { part = n; },
    /** Starts again: nothing showing, and the view back at the current step. */
    reset() {
      api.finishWriting();
      reading.back();
      api.hideAfter(0);
    },
    /** Adds a piece to the strip at the top, as part of the problem (line 0). */
    pin(cls, html) {
      const d = api.cell(cls, html, 0);
      delete d.dataset.part;
      strip.append(d);
      return d;
    },
    /** Adds a piece to line u, over that many rows. */
    cell(cls, html, u, rows = 0) {
      const d = document.createElement('div');
      d.className = cls;
      d.innerHTML = html;
      d.dataset.step = u;
      d.dataset.part = part;
      d.hidden = u > shown;
      if (rows > 1) d.style.gridRow = `span ${rows}`;
      board.append(d);
      return d;
    },
    /** Milliseconds until the chalk is done writing. */
    get writingFor() { return Math.max(0, chalkFreeAt - performance.now()); },
    /** Hides every line after n, without writing anything. */
    hideAfter(n) {
      shown = n;
      for (const c of pieces()) c.hidden = Number(c.dataset.step) > n;
    },
    /** Shows everything that is still being written, at once. */
    finishWriting() {
      for (const c of [...strip.children, ...board.children]) { c.classList.remove('es-write', 'es-new'); inkAt.delete(c); }
      chalkFreeAt = 0;
      trail = [];
      beta.stop();
    },
    /**
     * Shows the lines up to n. mode 'write' writes the new ones in chalk when that is on; false
     * shows them at once. A speed under 1 writes faster.
     */
    show(n, mode = 'write', speed = 1) {
      const writing = mode === 'write' && isWriting();
      const wrote = beta.isOn();
      // Beta can be slow, so going on finishes what she is still writing.
      if (writing && wrote && n > shown) api.finishWriting();
      const slow = wrote ? speed * beta.slow() : speed;
      const now = performance.now();
      shown = Math.max(0, n);
      const fresh = []; // pieces to write
      let added = false;
      for (const c of pieces()) {
        const appears = c.hidden && Number(c.dataset.step) <= shown;
        c.hidden = Number(c.dataset.step) > shown;
        if (!appears) continue;
        added = true;
        c.classList.remove('es-new', 'es-write');
        if (writing) fresh.push(c); else inkAt.delete(c);
      }
      const times = fresh.map((c) => ('fade' in c.dataset ? 0 : pieceTime(c) * slow));
      const wait = Math.max(times.some(Boolean) ? beta.lead() : 0, (chalkFreeAt - now) / 1000);
      let { at, end } = schedule(times, wait);
      let runs = [];
      if (wrote && times.some(Boolean)) {
        // She crosses each line at one steady speed, then swings back to the start of the next.
        const inked = fresh.map((c, i) => i).filter((i) => times[i]);
        const glides = sweep(inked.map((i) => contentRect(wrap, fresh[i])), inked.map((i) => times[i]), wait, slow);
        inked.forEach((i, j) => { at[i] = glides.at[j]; times[i] = glides.lasts[j]; });
        end = glides.end;
        // What fades in starts with the piece written after it.
        for (let i = fresh.length - 1, next = end; i >= 0; i--) { if (times[i]) next = at[i]; else at[i] = next; }
        runs = glides.runs.map((r) => ({ start: now + r.start * 1000, end: now + r.end * 1000, pieces: r.items.map((j) => {
          const i = inked[j];
          return { c: fresh[i], start: now + at[i] * 1000, end: now + (at[i] + times[i]) * 1000 };
        }) }));
      }
      const written = [];
      fresh.forEach((c, i) => {
        if ('fade' in c.dataset) { // fades in as its line starts
          c.style.setProperty('--delay', `${at[i]}s`);
          c.classList.add('es-new');
          return;
        }
        if (!times[i]) return;
        written.push({ c, t: at[i], dur: times[i] });
        c.style.setProperty('--delay', `${at[i]}s`);
        c.style.setProperty('--dur', `${times[i]}s`);
        void c.offsetWidth; // restart the animation
        c.classList.add('es-write');
        inkAt.set(c, now + (at[i] + times[i]) * 1000);
      });
      if (writing) chalkFreeAt = now + end * 1000 + 400;
      else if (wrote) beta.goHome();
      if (added) reading.wrote();
      drawMarks();
      if (writing && fresh.length) {
        const lines = [];
        const next = (c, start) => {
          const line = Number(c.dataset.step);
          if (line !== lines.at(-1)?.line) lines.push({ line, start });
        };
        // With Beta, the board moves as she swings to the next line, so she only ever goes down to it.
        if (runs.length) runs.forEach((r, i) => next(r.pieces[0].c, i ? runs[i - 1].end + AHEAD : now));
        else fresh.forEach((c, i) => next(c, now + at[i] * 1000));
        followLines(lines, now + end * 1000);
      } else if (added && mode === 'write') followLines([{ line: shown, start: now }], now);
      else if (!writing) jump();
      showState();
      // The chalk goes from where each piece's ink starts to where it ends, not from edge to edge of its cell.
      for (const { c } of written) {
        const box = c.getBoundingClientRect();
        const inked = contentRect(wrap, c);
        const cellLeft = box.left - wrap.getBoundingClientRect().left + wrap.scrollLeft - wrap.clientLeft;
        const part = (x, none) => (box.width ? Math.max(0, Math.min(100, ((x - cellLeft) / box.width) * 100)) : none);
        c.style.setProperty('--from', `${part(inked.left, 0)}%`);
        c.style.setProperty('--to', `${part(inked.right, 100)}%`);
      }
      if (wrote) beta.write(runs);
      onShow?.();
    },
  };

  window.addEventListener('resize', () => { fit(); beta.resize(); });
  // The controls under the board can change height: keep the last line in view.
  if (window.ResizeObserver) new ResizeObserver(() => { if (!trail.length) jump(); beta.resize(); }).observe(scroller);
  // The board changes size when the handwriting font arrives: draw the marks again.
  if (window.ResizeObserver) new ResizeObserver(drawMarks).observe(board);
  document.fonts?.addEventListener?.('loadingdone', fit);
  document.fonts?.ready.then(fit);
  return api;
}
