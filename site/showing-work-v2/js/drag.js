// Moving the pieces on the board: drag one to a spot with a finger, a pen or a mouse, or tap (or press Enter
// on) a piece and then a spot. It knows nothing about equations: a piece is anything with data-token and a
// place to put one is anything with data-spot. A piece that is also a spot can go on another one.
//
// Only a copy of the piece moves, as one element over the page, so the board isn't drawn again on the way.
const FAR = 6; // px a pointer moves before it is a drag and not a tap
const NEAR = 34; // px from a spot that still counts as on it

/** onTap(token) may use a tap on a piece for something else, and returns whether it did. onDrop(token, spot) puts a piece in a spot and returns whether it went. onHold(token) runs when a piece is picked up, or put down (''). */
export function createDrag({ board, onDrop, onHold = () => {}, onTap = () => false, isCalm = () => false }) {
  let held = ''; // the piece picked up with a tap
  let drag = null; // { token, el, x, y, ghost, left, top }
  let swallow = false; // the click that comes after a drag

  const spots = () => [...board.querySelectorAll('[data-spot]')];
  function show() {
    for (const el of board.querySelectorAll('[data-token]')) el.setAttribute('aria-pressed', String(el.dataset.token === held));
    board.classList.toggle('sw-holding', Boolean(held || drag?.ghost));
  }
  function hold(token) {
    held = token;
    show();
    onHold(token);
  }

  /** The spot under the pointer, or the nearest one within reach. */
  function spotAt(x, y, token) {
    let best = null;
    let far = NEAR;
    for (const el of spots()) {
      if (el.dataset.token === token || !el.getClientRects().length) continue; // itself, or a hidden one
      const r = el.getBoundingClientRect();
      const d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
      if (d < far) { best = el; far = d; }
    }
    return best;
  }
  function lift(e) {
    const r = drag.el.getBoundingClientRect();
    const ghost = document.createElement('div');
    ghost.className = 'sw-ghost';
    ghost.innerHTML = drag.el.innerHTML;
    ghost.style.font = getComputedStyle(drag.el).font;
    // A finger covers what is under it, so the copy rides above it.
    Object.assign(drag, { ghost, left: r.left, top: r.top, up: e.pointerType === 'touch' ? 34 : 0 });
    ghost.style.left = `${r.left}px`;
    ghost.style.top = `${r.top}px`;
    document.body.append(ghost);
    drag.el.classList.add('sw-lifted');
    if (held) hold('');
    show();
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < FAR) return;
      lift(e);
    }
    drag.ghost.style.transform = `translate3d(${e.clientX - drag.x}px, ${e.clientY - drag.y - drag.up}px, 0)`;
    const over = spotAt(e.clientX, e.clientY - drag.up / 2, drag.token);
    if (over !== drag.over) {
      drag.over?.classList.remove('sw-over');
      over?.classList.add('sw-over');
      drag.over = over;
    }
  }
  function goBack({ ghost, el }) {
    el.classList.remove('sw-lifted');
    if (isCalm()) { ghost.remove(); return; }
    ghost.classList.add('sw-back');
    ghost.style.transform = 'none';
    setTimeout(() => ghost.remove(), 260);
  }
  function end(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const was = drag;
    drag = null;
    if (!was.ghost) return; // a tap: the click does the rest
    was.over?.classList.remove('sw-over');
    swallow = true;
    setTimeout(() => { swallow = false; });
    show();
    if (e.type === 'pointerup' && was.over && onDrop(was.token, was.over.dataset.spot)) was.ghost.remove();
    else goBack(was);
  }

  board.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('[data-token]');
    if (!el || e.button || drag) return;
    drag = { id: e.pointerId, token: el.dataset.token, el, x: e.clientX, y: e.clientY, over: null };
  });
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
  board.addEventListener('dragstart', (e) => e.preventDefault());

  // Capture, so a piece in hand goes in a box or a spot before the page does anything else with the click.
  board.addEventListener('click', (e) => {
    if (swallow) { e.preventDefault(); e.stopPropagation(); return; }
    const piece = e.target.closest('[data-token]');
    const spot = e.target.closest('[data-spot]');
    if (held && spot && spot.dataset.token !== held) {
      e.preventDefault();
      e.stopPropagation();
      const token = held;
      hold('');
      onDrop(token, spot.dataset.spot);
    } else if (piece && !held && onTap(piece.dataset.token)) e.preventDefault();
    else if (piece) hold(held === piece.dataset.token ? '' : piece.dataset.token);
  }, true);
  board.addEventListener('keydown', (e) => { if (e.key === 'Escape' && held) hold(''); });

  return {
    get held() { return held; },
    /** Puts down what was picked up: the board has been drawn again. */
    drop() { held = ''; board.classList.remove('sw-holding'); },
  };
}
