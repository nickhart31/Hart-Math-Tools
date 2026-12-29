// The hand-drawn box around the answer line, from the x to the number.

/** Draws the box in root, the board or a copy of part of it. waitFor(cell) is how long until it is written. */
export function boxAnswer(root, waitFor) {
  const old = root.querySelector('.es-boxdraw');
  const l = root.querySelector('.es-l.es-box');
  const r = root.querySelector('.es-r.es-box');
  if (!l || l.hidden) { old?.remove(); return; }
  const b = root.getBoundingClientRect();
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
  if (!old) root.append(box);
}
