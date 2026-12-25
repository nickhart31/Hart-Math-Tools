// The chalkboard: pieces of work in a grid, shown one line at a time and written in chalk. It knows
// nothing about equations. A page adds pieces, says how far to show them, and draws anything of its
// own (such as rings and arrows) from the marks hook. Beta (beta.js) can do the writing. Styles:
// css/chalkboard.css.
//
// The pieces of a line share a number, data-step (line 0 is the problem). A piece with data-fade
// fades in beside its line instead of being written.
import { contentRect, schedule, writeTime } from './ink.js';

/**
 * board: the grid of work. wrap: the frame around it. beta: from createBeta. isWriting() says
 * whether lines are written in chalk or appear at once. ink: a selector for the parts of a piece
 * that count as writing. marks(board, waitFor) draws the page's own marks. onShow() runs after
 * the lines showing change.
 */
export function createChalkboard({ board, wrap, beta, isWriting, ink = '.es-expr', marks, onShow }) {
  const inkAt = new WeakMap(); // when each piece finishes being written (performance.now() time)
  let chalkFreeAt = 0; // when the chalk finishes the last piece
  let shown = 0; // the last line showing
  const pieces = () => [...board.children].filter((c) => 'step' in c.dataset && !c.classList.contains('es-boxdraw'));
  const waitFor = (el) => (inkAt.get(el) ?? 0) - performance.now();

  // A box around the answer line, from the x to the number.
  function boxAnswer() {
    const old = board.querySelector('.es-boxdraw');
    const l = board.querySelector('.es-l.es-box');
    const r = board.querySelector('.es-r.es-box');
    if (!l || l.hidden) { old?.remove(); return; }
    const b = board.getBoundingClientRect();
    const a = l.querySelector('.es-expr').getBoundingClientRect();
    const z = r.querySelector('.es-expr').getBoundingClientRect();
    const pad = 10;
    const box = old || document.createElement('div');
    if (!old) {
      box.className = 'es-boxdraw';
      const wait = waitFor(r);
      if (wait > -50) {
        box.classList.add('es-write');
        box.style.setProperty('--delay', `${Math.max(0, wait) / 1000}s`);
        box.style.setProperty('--dur', '0.6s');
      }
    }
    box.dataset.step = l.dataset.step;
    Object.assign(box.style, {
      left: `${a.left - b.left - pad}px`,
      top: `${Math.min(a.top, z.top) - b.top - pad / 2}px`,
      width: `${z.right - a.left + 2 * pad}px`,
      height: `${Math.max(a.bottom, z.bottom) - Math.min(a.top, z.top) + pad}px`,
    });
    if (!old) board.append(box);
  }

  function drawMarks() {
    marks?.(board, waitFor);
    boxAnswer();
  }

  // Seconds of writing in a piece.
  const pieceTime = (el) => writeTime([...el.querySelectorAll(ink)].reduce((s, e) => s + e.textContent.trim().length, 0)
    || el.textContent.trim().length);

  const api = {
    get shown() { return shown; },
    drawMarks,
    /** Empties the board. The lines showing stay the same until show or hideAfter. */
    clear() { board.innerHTML = ''; },
    /** Adds a piece to line u, over that many rows. */
    cell(cls, html, u, rows = 0) {
      const d = document.createElement('div');
      d.className = cls;
      d.innerHTML = html;
      d.dataset.step = u;
      d.hidden = u > shown;
      if (rows > 1) d.style.gridRow = `span ${rows}`;
      board.append(d);
      return d;
    },
    /** Hides every line after n, without writing anything. */
    hideAfter(n) {
      shown = n;
      for (const c of pieces()) c.hidden = Number(c.dataset.step) > n;
    },
    /** Shows everything that is still being written, at once. */
    finishWriting() {
      for (const c of board.children) { c.classList.remove('es-write', 'es-new'); inkAt.delete(c); }
      chalkFreeAt = 0;
      beta.stop();
    },
    /**
     * Shows the lines up to n. mode 'write' writes the new ones in chalk when that is on; false
     * shows them at once. A speed under 1 writes faster.
     */
    show(n, mode = 'write', speed = 1) {
      const writing = mode === 'write' && isWriting();
      const now = performance.now();
      shown = Math.max(0, n);
      const fresh = [];
      for (const c of pieces()) {
        const appears = c.hidden && Number(c.dataset.step) <= shown;
        c.hidden = Number(c.dataset.step) > shown;
        if (!appears) continue;
        c.classList.remove('es-new', 'es-write');
        if (writing) fresh.push(c); else inkAt.delete(c);
      }
      const times = fresh.map((c) => ('fade' in c.dataset ? 0 : pieceTime(c) * speed));
      const wait = Math.max(0, (chalkFreeAt - now) / 1000);
      // With Beta on, there is time for her to walk over to each piece.
      const { at, end } = schedule(times, wait, beta.isOn() ? 0.18 * speed : 0);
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
      else if (beta.isOn()) beta.goHome();
      drawMarks();
      // The chalk starts where each piece's ink starts, not at the edge of its cell.
      for (const { c } of written) {
        const box = c.getBoundingClientRect();
        const inked = contentRect(wrap, c);
        const cellLeft = box.left - wrap.getBoundingClientRect().left + wrap.scrollLeft - wrap.clientLeft;
        const from = box.width ? Math.max(0, Math.min(100, ((inked.left - cellLeft) / box.width) * 100)) : 0;
        c.style.setProperty('--from', `${from}%`);
      }
      if (beta.isOn()) beta.write(written.map(({ c, t, dur }) => ({ start: now + t * 1000, end: now + (t + dur) * 1000, c })));
      onShow?.();
    },
  };

  window.addEventListener('resize', () => { drawMarks(); beta.resize(); });
  // The board changes size when the handwriting font arrives: draw the marks again.
  if (window.ResizeObserver) new ResizeObserver(drawMarks).observe(board);
  document.fonts?.addEventListener?.('loadingdone', drawMarks);
  document.fonts?.ready.then(drawMarks);
  return api;
}
