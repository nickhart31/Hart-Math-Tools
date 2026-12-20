// A number line to work a subtraction out on, like the one in Full problem: the two numbers with
// tags, the bar between them (green for a positive answer, red for a negative one), the arrow from
// the first number to the second, and a slider that splits the bar into two pieces whose lengths
// are shown. Adding the pieces gives the distance.
import { show } from '../lib/format.js';
import { make } from './dom.js';
import {
  BAR_TOP, LINE_Y, HEIGHT, makeView, defs, drawAxis, drawBar, drawArrow, drawPoint, drawSlider, wireSlider,
} from './number-line.js';

/**
 * Draws into `svg` inside `wrap`, with piece lengths in `piecesBox`. draw({ a, b, scale, tags })
 * shows a − b, where a and b are real values that are multiples of `scale` (each tick is worth
 * `scale`). tags are the two numbers' labels, like ['Denver', 'Fargo']. clear() empties it.
 */
export function createSliderLine(svg, wrap, piecesBox) {
  let state = null; // { a, b, scale, tags } in ticks
  let view;
  let slider = null;
  let moved = false;

  const lo = () => Math.min(state.a, state.b);
  const hi = () => Math.max(state.a, state.b);

  function drawPieces() {
    piecesBox.replaceChildren();
    if (!state || slider === null || !moved) return;
    const top = (BAR_TOP + LINE_Y) / 2;
    for (const [from, to] of [[lo(), slider], [slider, hi()]].filter(([f, t]) => t > f)) {
      const piece = make('span', { class: 'nl-piece' }, String((to - from) * state.scale));
      piece.style.left = `${(((view.x(from) + view.x(to)) / 2) / view.width) * 100}%`;
      piece.style.top = `${top}px`;
      piecesBox.append(piece);
    }
  }

  function draw() {
    if (!state) return;
    const { a, b, scale, tags } = state;
    view = makeView(a, b, Math.max(280, Math.round(wrap.clientWidth)), scale);
    svg.setAttribute('viewBox', `0 0 ${view.width} ${HEIGHT}`);
    const title = svg.querySelector('title');
    title.textContent = `Number line with ${show(a * scale)} and ${show(b * scale)} marked, a bar between them and an arrow`
      + ` from ${show(a * scale)} to ${show(b * scale)}. Move the slider to split the bar into two pieces.`;
    const parts = [title, defs(), drawBar(view, a, b), drawAxis(view),
      drawPoint(view, a, 'point-a', 0, tags[0], b), drawPoint(view, b, 'point-b', 1, tags[1], a), drawArrow(view, a, b)];
    if (slider !== null) parts.push(drawSlider(view, slider, { min: lo(), max: hi(), moved }));
    svg.replaceChildren(...parts);
    drawPieces();
  }

  function moveSlider(to) {
    if (slider === null) return;
    const next = Math.min(hi(), Math.max(lo(), Math.round(to)));
    if (next === slider) return;
    slider = next;
    moved = true;
    const focused = document.activeElement?.id === 'slider';
    draw();
    if (focused) svg.querySelector('#slider')?.focus();
  }

  wireSlider(svg, { getView: () => view, getValue: () => slider, isActive: () => Boolean(state), onMove: moveSlider });
  new ResizeObserver(() => { if (state && Math.round(wrap.clientWidth) !== view?.width) draw(); }).observe(wrap);

  return {
    draw({ a, b, scale = 1, tags = ['1st number', '2nd number'] }) {
      state = { a: a / scale, b: b / scale, scale, tags };
      // Numbers 0 or 1 tick apart have nothing to split: no slider.
      slider = Math.abs(state.a - state.b) <= 1 ? null : state.a;
      moved = false;
      draw();
    },
    clear() {
      state = null;
      svg.replaceChildren(svg.querySelector('title'));
      piecesBox.replaceChildren();
    },
  };
}

