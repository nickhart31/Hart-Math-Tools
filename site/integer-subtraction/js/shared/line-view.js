// A number line for one subtraction a − b, redrawn when its box changes size. Modules 2 to 4 use it.
import { show } from '../lib/format.js';
import { HEIGHT, makeView, defs, drawAxis, drawBar, drawArrow, drawPoint } from './number-line.js';

/** Draws into `svg` inside `wrap`. draw(a, b, { bar }) shows both points, and the bar and arrow when asked. */
export function createLineView(svg, wrap) {
  let last = null;
  let width = null;
  function draw(a, b, { bar = false } = {}) {
    last = { a, b, bar };
    width = Math.max(280, Math.round(wrap.clientWidth));
    const view = makeView(a, b, width);
    svg.setAttribute('viewBox', `0 0 ${view.width} ${HEIGHT}`);
    const title = svg.querySelector('title');
    title.textContent = `Number line from ${show(view.lo)} to ${show(view.hi)}, with ${show(a)} and ${show(b)} marked`
      + (bar ? `, and a bar and an arrow from ${show(a)} to ${show(b)}.` : '.');
    const parts = [title, defs(), ...(bar ? [drawBar(view, a, b)] : []), drawAxis(view),
      drawPoint(view, a, 'point-a', 0, '1st number', b), drawPoint(view, b, 'point-b', 1, '2nd number', a)];
    if (bar) parts.push(drawArrow(view, a, b));
    svg.replaceChildren(...parts);
  }
  new ResizeObserver(() => {
    if (last && Math.round(wrap.clientWidth) !== width) draw(last.a, last.b, { bar: last.bar });
  }).observe(wrap);
  return { draw };
}
