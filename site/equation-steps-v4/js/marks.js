// The marks: rings, boxes and arrows, drawn over the board in chalk. steps.js says where they go:
// data-ring on a piece circles it, and data-arrows lists the ids of the pieces its arrows point to.
const COLOURS = { m: '#ffa3a3', x: '#a8d8ff', n: '#ffc98a' };
const NS = 'http://www.w3.org/2000/svg';
function wobble(x, y, w, h, round) {
  // A hand-drawn loop: an ellipse (or a rounded box) that doesn't quite close.
  if (!round) {
    const r = 6;
    return `M${x + r},${y + 1} L${x + w - r},${y - 1} Q${x + w + 1},${y} ${x + w},${y + r} L${x + w + 1},${y + h - r} Q${x + w},${y + h + 1} ${x + w - r},${y + h}`
      + ` L${x + r},${y + h + 1} Q${x - 1},${y + h} ${x},${y + h - r} L${x - 1},${y + r} Q${x},${y - 1} ${x + r + 4},${y}`;
  }
  const cx = x + w / 2; const cy = y + h / 2; const rx = w / 2; const ry = h / 2;
  const pts = [];
  for (let k = 0; k <= 26; k++) {
    const a = -Math.PI * 0.62 + (k / 24) * Math.PI * 2;
    const f = 1 + 0.04 * Math.sin(k * 1.7);
    pts.push(`${(cx + rx * f * Math.cos(a)).toFixed(1)},${(cy + ry * f * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join(' L')}`;
}
/** The loop or box around a piece at rect { x, y, w, h }: its path and its colour. */
function around(el, { x, y, w, h }) {
  const ringed = el.dataset.ring;
  const pad = ringed ? 5 : 4;
  return { d: wobble(x - pad, y - pad / 2, w + 2 * pad, h + pad, Boolean(ringed)), colour: COLOURS[ringed ?? 'n'] };
}
/** The arrow from a circled number at rect r over to a term at rect q. */
function arrow(r, q) {
  const x1 = r.x + r.w / 2; const y1 = r.y - 3;
  const x2 = q.x + q.w / 2; const y2 = q.y + 2;
  const lift = 18 + Math.abs(x2 - x1) * 0.12;
  const cx = (x1 + x2) / 2; const cy = Math.min(y1, y2) - lift;
  // The arrowhead, along the curve's last stretch.
  const ang = Math.atan2(y2 - cy, x2 - cx);
  const hl = 8;
  const h1 = `${x2 - hl * Math.cos(ang - 0.45)},${y2 - hl * Math.sin(ang - 0.45)}`;
  const h2 = `${x2 - hl * Math.cos(ang + 0.45)},${y2 - hl * Math.sin(ang + 0.45)}`;
  return `M${x1},${y1} Q${cx},${cy} ${x2},${y2} M${h1} L${x2},${y2} L${h2}`;
}
/** The pieces that el's arrows point to. */
const targets = (el) => (el.dataset.arrows || '').split(' ').filter(Boolean).map((id) => document.getElementById(id)).filter(Boolean);
/** Draws the marks of the color key, the same way as on the board. Its pieces must be showing. */
export function drawKey(key) {
  for (const el of key.querySelectorAll('.v4-c')) {
    el.querySelector('svg')?.remove();
    const r = { x: 0, y: 0, w: el.offsetWidth, h: el.offsetHeight };
    const { d, colour } = around(el, r);
    const arrows = targets(el).map((t) => arrow(r, { x: t.offsetLeft - el.offsetLeft, y: t.offsetTop - el.offsetTop, w: t.offsetWidth }));
    el.insertAdjacentHTML('beforeend', `<svg class="v4-marks" width="1" height="1" aria-hidden="true">${[d, ...arrows].map((p) => `<path d="${p}" stroke="${colour}"/>`).join('')}</svg>`);
  }
}
/** waitFor(cell) is how long until the chalk has finished writing a cell, in milliseconds. */
export function drawMarks(board, waitFor) {
  let svg = board.querySelector('.v4-marks');
  if (!svg) {
    svg = document.createElementNS(NS, 'svg');
    svg.classList.add('v4-marks');
    svg.setAttribute('aria-hidden', 'true');
  }
  board.append(svg); // last, so it sits on top
  svg.replaceChildren();
  svg.setAttribute('width', board.scrollWidth);
  svg.setAttribute('height', board.scrollHeight);
  const b = board.getBoundingClientRect();
  const rel = (el) => { const r = el.getBoundingClientRect(); return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height }; };
  const path = (d, colour, owner, arrow = false) => {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('stroke', colour);
    p.setAttribute('pathLength', '1');
    p.dataset.of = owner.dataset.part;
    if (arrow) p.classList.add('v4-arrow');
    const wait = waitFor(owner);
    if (wait > -50) { p.classList.add('v4-ink'); p.style.animationDelay = `${Math.max(0, wait) / 1000}s`; }
    svg.append(p);
  };
  for (const el of board.querySelectorAll('.v4-c')) {
    const owner = el.closest('[data-step]');
    if (!owner || owner.hidden) continue;
    const r = rel(el);
    const mark = around(el, r);
    path(mark.d, mark.colour, owner);
    for (const t of targets(el)) path(arrow(r, rel(t)), COLOURS.m, owner, true);
  }
}
