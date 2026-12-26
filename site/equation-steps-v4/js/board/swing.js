// Beta's swing: a plank on two ropes, hung from a pulley that rolls along the top of the board's frame,
// the way a window washer gets around. The pulley pulls Beta along, so the ropes slant a little and
// then hang straight again. Only the picture is here; beta.js says where Beta is.
const NS = 'http://www.w3.org/2000/svg';
const PULL = 70; // how hard the pulley and the plank pull on each other
const DRAG = 14; // how soon the sway dies down
const TILT = 2; // degrees the plank can lean

/** Moves a pulley at x with speed v on by dt seconds, toward the place it hangs over. */
export function roll({ x, v }, over, dt) {
  // Small steps, so a slow frame can't make it fly off.
  const steps = Math.max(1, Math.ceil(dt / 0.01));
  for (let i = 0; i < steps; i++) {
    v += ((over - x) * PULL - v * DRAG) * (dt / steps);
    x += v * (dt / steps);
  }
  return { x, v };
}
/** How far the plank leans, in degrees, when it hangs that far to the side of the pulley and that far down. */
export const tilt = (side, down) => TILT * Math.tanh(((-Math.atan2(side, Math.max(down, 60)) * 180) / Math.PI) * 0.2 / TILT);

/** stage: the part of the page Beta moves in. frame: the board's frame, with the pulley on its top edge. */
export function createSwing({ stage, frame }) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'es-swing');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = '<path class="es-ropes"/><g class="es-plank"><rect rx="2.5"/></g>'
    + '<g class="es-pulley"><path d="M0,0 V13"/><circle r="8"/><circle r="2.5"/></g>';
  stage.append(svg);
  const [ropes, plank, pulley] = svg.children;
  const wood = plank.firstElementChild;
  let at = null; // the pulley: { x, v }
  let last = 0;
  return {
    /** Hangs the plank with its middle at (x, y), that wide. Returns how far it leans, in degrees. */
    carry({ x, y, wide }, now) {
      const s = stage.getBoundingClientRect();
      const f = frame.getBoundingClientRect();
      const [left, right, top] = [f.left - s.left + 14, f.right - s.left - 14, f.top - s.top + 6];
      const over = Math.max(left, Math.min(right, x));
      at = at ? roll(at, over, Math.min(0.1, (now - last) / 1000)) : { x: over, v: 0 };
      last = now;
      at.x = Math.max(left, Math.min(right, at.x));
      const lean = tilt(x - at.x, y - top);
      const a = (lean * Math.PI) / 180;
      const [dx, dy] = [(Math.cos(a) * wide) / 2, (Math.sin(a) * wide) / 2];
      ropes.setAttribute('d', `M${at.x - 4},${top + 11} L${x - dx},${y - dy} M${at.x + 4},${top + 11} L${x + dx},${y + dy}`);
      wood.setAttribute('width', wide + 8);
      wood.setAttribute('height', 6);
      wood.setAttribute('x', -wide / 2 - 4);
      plank.setAttribute('transform', `translate(${x} ${y}) rotate(${lean})`);
      pulley.setAttribute('transform', `translate(${at.x} ${top})`);
      svg.classList.add('es-riding');
      return lean;
    },
    /** Beta got off. */
    leave() { at = null; svg.classList.remove('es-riding'); },
  };
}
