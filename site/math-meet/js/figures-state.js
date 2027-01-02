// The diagrams for the State Meets, named s-year-what. Each is drawn to scale from the numbers in its problem. No DOM.
import { f, svg, line, label, between, sketch, measure, square, ticks } from './draw.js';

/** A length or angle in the middle of a side: on(at, 'A', 'B', '12', dx, dy). */
const on = (at, a, b, text, dx, dy, t = 0.5) => measure(text, between(at(a), at(b), t), dx, dy);
const shape = (cls, ...points) => `<polygon class="${cls}" points="${points.map((p) => p.map(f).join(',')).join(' ')}"/>`;
/** A circle in a sketch: round(at, scale, center, radius). */
const round = (at, scale, center, r, cls = 'mm-line') => {
  const [x, y] = at(center);
  return `<circle class="${cls}" fill="none" cx="${f(x)}" cy="${f(y)}" r="${f(r * scale)}"/>`;
};
/** The point of a circle around (0, 0) at an angle in degrees, and a label `out` pixels past it. */
const polar = (r, degrees, out) => {
  const [c, s] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
  return out === undefined ? [r * c, r * s] : [r * c, r * s, out * c, 6 - out * s];
};
/** A short arrowhead at the end of the line from a to b. */
const arrow = (a, b) => {
  const turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return [0.45, -0.45].map((t) => line(b, [b[0] - 10 * Math.cos(turn + t), b[1] - 10 * Math.sin(turn + t)])).join('');
};

/** A tangent line OL at M, and a chord MI that cuts off `arc` degrees. */
const tangentChord = (arc) => sketch({
  scale: 62, pad: 30,
  alt: 'Line OL touches a circle at its lowest point, M. Chord MI goes up to the right, on the side of L.',
  points: { O: [-1.7, -1, 0, 24], M: [0, -1, 0, 24], L: [1.7, -1, 0, 24], I: polar(1, arc - 90, 16), T: [0, 1] },
  draw: (at, to) => [round(at, 62, [0, 0], 1), line(at([-2, -1]), at([2, -1])), arrow(at('O'), at([-2, -1])), arrow(at('L'), at([2, -1])), ...to('MI')],
});

export default {
  's-2024-areas': () => sketch({
    scale: 7.5, pad: 24,
    alt: 'On the left, a rhombus with sides of 13 and a long diagonal of 24. On the right, a figure with four sides of 13 and right angles.',
    points: { T: [5, 24], R: [10, 12], B: [5, 0], L: [0, 12], P: [29.2, 21.2], Q: [38.4, 12], U: [29.2, 2.8], V: [20, 12], C: [5, 12] },
    draw: (at, to) => [...to('TR', 'RB', 'BL', 'LT'), line(at('T'), at('B'), 'mm-dashed'), line(at('L'), at('R'), 'mm-dashed'), square(at('C'), at('T'), at('R')),
      ...to('PQ', 'QU', 'UV', 'VP'), square(at('V'), at('P'), at('U')), square(at('Q'), at('P'), at('U')),
      on(at, 'T', 'R', '13', 14, 0), on(at, 'R', 'B', '13', 14, 8), on(at, 'P', 'Q', '13', 12, -4), on(at, 'P', 'V', '13', -12, -4), on(at, 'Q', 'U', '13', 12, 14), on(at, 'V', 'U', '13', -12, 14),
      on(at, 'T', 'B', '24', -14, -12)],
  }),
  's-2024-overlap': () => sketch({
    scale: 17, pad: 16,
    alt: 'A square and a right triangle that overlap, drawn twice. On the left the square is on top. On the right the triangle is on top, and only a corner of the square shows.',
    points: { A: [0, 0], B: [5.83, 0], C: [0, 5.83], D: [9, 0], E: [14.83, 0], F: [9, 5.83] },
    draw: (at) => {
      const box = (x) => shape('mm-paper', at([x, 0]), at([x + 4, 0]), at([x + 4, 4]), at([x, 4]));
      const tri = (x) => [shape('mm-paper', at([x, 0]), at([x + 5.83, 0]), at([x, 5.83])), shape('mm-shape', at([x, 0]), at([x + 5.83, 0]), at([x, 5.83]))];
      return [...tri(0), box(0), box(9), ...tri(9)];
    },
  }),
  's-2024-trapezoid': () => sketch({
    scale: 22,
    alt: 'Trapezoid ABCD with BC on top, parallel to AD. E is on AD, and BE is parallel to CD.',
    points: { A: [0, 0, -10, 18], B: [2.5, 5.5, -4, -11], C: [5.83, 5.5, 4, -11], D: [10, 0, 10, 18], E: [6.67, 0, 0, 24] },
    draw: (at, to) => to('AB', 'BC', 'CD', 'DA', 'BE'),
  }),
  's-2024-pieces': () => {
    const pieces = [[0, 0, 13, 13], [15.5, 0, 13, 13], [31, 0, 5, 12], [37.5, 0, 5, 12], [0, -15, 12, 5], [14.5, -15, 12, 5]];
    return sketch({
      scale: 6, pad: 26,
      alt: 'Six separate right triangles: two with legs 13 and 13, and four with legs 5 and 12.',
      points: { A: [0, 13], B: [42.5, -15] },
      draw: (at) => pieces.flatMap(([x, y, w, h]) => [shape('mm-shape', at([x, y]), at([x + w, y]), at([x, y + h])),
        measure(String(w), at([x + w / 2, y]), 0, 18), measure(String(h), at([x, y + h / 2]), -12, 5)]),
    });
  },
  's-2024-puzzle': () => sketch({
    scale: 11, pad: 26,
    alt: 'The six pieces in a trapezoid. Two 5-12-13 triangles make the middle of the top, two more make the middle of the bottom, and an isosceles right triangle is on each side.',
    points: { A: [0, 0], B: [24, 0], C: [17, 17], D: [7, 17], M: [12, 5], N: [12, 17], O: [12, 0] },
    draw: (at, to) => [shape('mm-shape', at('A'), at('B'), at('C'), at('D')), ...to('AM', 'MB', 'MC', 'MD', 'MN', 'MO'),
      on(at, 'D', 'N', '5', 0, -7), on(at, 'N', 'C', '5', 0, -7), on(at, 'A', 'O', '12', 0, 18), on(at, 'O', 'B', '12', 0, 18),
      on(at, 'A', 'M', '13', -2, -7), on(at, 'M', 'B', '13', 2, -7), on(at, 'M', 'D', '13', -12, 8), on(at, 'M', 'C', '13', 13, 8)],
  }),
  's-2024-squares': () => sketch({
    scale: 48,
    alt: 'Square ABCD. E, F, G and H are the midpoints of its sides, and make a tilted square. I, J, K and L are the midpoints of the sides of EFGH, and make a smaller square.',
    points: {
      A: [0, 4, -10, -6], B: [4, 4, 10, -6], C: [4, 0, 10, 18], D: [0, 0, -10, 18], E: [2, 4, 0, -11], F: [4, 2, 13, 6], G: [2, 0, 0, 24], H: [0, 2, -13, 6],
      I: [1, 3, -8, -8], J: [3, 3, 8, -8], K: [3, 1, 9, 19], L: [1, 1, -9, 19],
    },
    draw: (at, to) => to('AB', 'BC', 'CD', 'DA', 'EF', 'FG', 'GH', 'HE', 'IJ', 'JK', 'KL', 'LI'),
  }),
  's-2025-pulleys': () => {
    const h = 1.5 * Math.sqrt(3);
    const centers = [[-1.5, h], [1.5, h], [0, 0]];
    const side = ([a, b], [c, d]) => { const [u, v] = [(d - b) / 3, (a - c) / 3]; return [[a + u, b + v], [c + u, d + v]]; };
    return sketch({
      scale: 38, pad: 12,
      alt: 'Three equal circles with centers at the corners of an equilateral triangle, two on top and one below, with a belt pulled tight around all three.',
      points: { A: [-2.5, h + 1], B: [2.5, -1] },
      draw: (at) => {
        const turns = [[1, 2], [2, 0], [0, 1]].map(([i, j]) => side(centers[j], centers[i]));
        return [...centers.map((c) => round(at, 38, c, 1)), ...turns.map(([p, q]) => line(at(p), at(q)))];
      },
    });
  },
  's-2025-semicircle': () => sketch({
    scale: 72,
    alt: 'A circle with center O and diameter AB. C is on the circle, above AB and near A. Lines go from C to A, to O and to B.',
    points: { O: [0, 0, 0, 22], A: polar(1, 180, 15), B: polar(1, 0, 15), C: polar(1, 151, 16), T: [0, 1], U: [0, -1] },
    draw: (at, to) => [round(at, 72, [0, 0], 1), ...to('AB', 'CA', 'CO', 'CB')],
  }),
  's-2025-diameters': () => sketch({
    scale: 76,
    alt: 'A circle with center O and three diameters, AB, CD and EF. Around the circle the points are A, E, C, B, F and D. Arc AE is 40° and arc BC is 75°.',
    points: {
      O: [0, 0], A: polar(1, 160, 15), E: polar(1, 120, 15), C: polar(1, 55, 15), B: polar(1, -20, 15), F: polar(1, -60, 15), D: polar(1, 235, 15),
      T: [0, 1], U: [0, -1], V: [-1, 0], W: [1, 0],
    },
    draw: (at, to) => [round(at, 76, [0, 0], 1), ...to('AB', 'CD', 'EF'), label('O', at('O'), -19, 11),
      measure('40°', at(polar(1, 140)), -18, -6), measure('75°', at(polar(1, 17)), 20, 2)],
  }),
  's-2026-tangent-78': () => tangentChord(78),
  's-2026-tangent-64': () => tangentChord(64),
  's-2026-bisector': () => sketch({
    scale: 90,
    alt: 'B is on line segment AD. Rays BE, BC and BF go up from B, with BC straight up in the middle.',
    points: { A: [-1.5, 0, 0, 24], B: [0, 0, 0, 24], D: [1.5, 0, 0, 24], E: [...polar(0.9, 129), -20, 6], C: [0, 0.9, -16, 2], F: [...polar(0.9, 51), 20, 6], T: [0, 1.25] },
    draw: (at, to) => [...to('AD'), ...[129, 90, 51].map((a) => polar(1.2, a)).map((end) => line(at('B'), at(end)) + arrow(at('B'), at(end))), square(at('B'), at('C'), at('D'))],
  }),
};
