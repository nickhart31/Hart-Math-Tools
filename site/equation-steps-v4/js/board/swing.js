// Beta's swing: a plank on two ropes, hung from a pulley that rolls along the top of the board's frame,
// the way a window washer gets around. It never sways: the pulley stays right over the plank, unless
// Beta is past the end of the frame. Only the picture is here; beta.js says where Beta is. Its parts are only
// ever moved (CSS transforms), so the browser doesn't have to paint anything again as Beta rides.

/** Where a rope goes from (x1, y1) to (x2, y2), as a transform for a line one pixel tall that hangs down. */
export function hang(x1, y1, x2, y2) {
  const [dx, dy] = [x2 - x1, y2 - y1];
  return `translate(${x1}px, ${y1}px) rotate(${Math.atan2(-dx, dy)}rad) scaleY(${Math.hypot(dx, dy)})`;
}

/** stage: the part of the page Beta moves in. frame: the board's frame, with the pulley on its top edge. */
export function createSwing({ stage, frame }) {
  const el = document.createElement('div');
  el.className = 'es-swing';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<i class="es-rope"></i><i class="es-rope"></i><i class="es-plank"></i>'
    + '<svg class="es-pulley" viewBox="-10 -10 20 26" width="20" height="26"><path d="M0,0 V13"/><circle r="8"/><circle r="2.5"/></svg>';
  stage.append(el);
  const [ropeL, ropeR, plank, pulley] = el.children;
  return {
    /** Hangs the plank with its middle at (x, y), that wide. */
    carry({ x, y, wide }) {
      const s = stage.getBoundingClientRect();
      const f = frame.getBoundingClientRect();
      const top = f.top - s.top + 6;
      const over = Math.max(f.left - s.left + 14, Math.min(f.right - s.left - 14, x));
      ropeL.style.transform = hang(over - 4, top + 11, x - wide / 2, y);
      ropeR.style.transform = hang(over + 4, top + 11, x + wide / 2, y);
      plank.style.width = `${wide + 8}px`;
      plank.style.transform = `translate(${x - wide / 2 - 4}px, ${y}px)`;
      pulley.style.transform = `translate(${over - 10}px, ${top - 10}px)`;
      el.classList.add('es-riding');
    },
    /** Beta got off. */
    leave() { el.classList.remove('es-riding'); },
  };
}
