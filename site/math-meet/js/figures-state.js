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
  's-2023-zigzag': () => {
    const step = ([x, y], angle, r) => [x + r * Math.cos((angle * Math.PI) / 180), y + r * Math.sin((angle * Math.PI) / 180)];
    const A = [0, 0];
    const B = step(A, -35, 3.2);
    const C = step(B, -125, 1.7);
    const D = step(C, -45, 1.7);
    const end = step(D, -135, 2.4);
    return sketch({
      scale: 40, pad: 26,
      alt: 'Two parallel horizontal segments joined by a zigzag path of four sides. From top to bottom the angles are 145°, 90°, z and 90°, and 135° at the bottom.',
      points: { A: [-2.6, 0], W: [4.4, 0], X: [-2.6, end[1]], Y: [4.4, end[1]] },
      draw: (at, to) => [...to('AW', 'XY'), ...[[A, B], [B, C], [C, D], [D, end]].map(([p, q]) => line(at(p), at(q))),
        measure('145°', at(A), -22, 20), measure('90°', at(B), -26, 6), measure('z', at(C), 20, 4), measure('90°', at(D), -26, 7), measure('135°', at(end), -26, -12)],
    });
  },
  's-2023-creature': () => sketch({
    scale: 70, pad: 12,
    alt: 'A circle with center C and a 60° sector removed on the right side, like an open mouth.',
    points: { T: [-1, 1], U: [1, -1] },
    draw: (at) => {
      const [c, p, q] = [[0, 0], polar(1, 0), polar(1, -60)].map((z) => at(z).map(f).join(' '));
      return [`<path class="mm-shape" d="M${c}L${p}A70 70 0 1 0 ${q}Z"/>`, label('C', at([0, 0]), -12, 6), measure('60°', at([0, 0]), 32, 24)];
    },
  }),
  's-2023-squares': () => sketch({
    scale: 78,
    alt: 'Three equal squares in a row. A is the top left corner and D is below it. C is at the bottom, two squares from D, and B is at the bottom right. Lines go from A to C and from A to B.',
    points: { A: [0, 1, -8, -10], D: [0, 0, -8, 22], C: [2, 0, 0, 24], B: [3, 0, 8, 22], P: [1, 1], Q: [1, 0], R: [2, 1], S: [3, 1] },
    draw: (at, to) => to('AS', 'DB', 'AD', 'PQ', 'RC', 'SB', 'AC', 'AB'),
  }),
  's-2023-semicircles': () => sketch({
    scale: 92, pad: 20,
    alt: 'A quarter circle of radius 2. Inside it, a large semicircle sits on the x-axis and a smaller one is against the y-axis, at the top. They touch each other.',
    points: { O: [0, 0], X: [2.15, 0], Y: [0, 2.15] },
    draw: (at, to) => {
      const arc = (from, r, sweep, end) => `<path class="mm-line" fill="none" d="M${at(from).map(f).join(' ')}A${f(r * 92)} ${f(r * 92)} 0 0 ${sweep} ${at(end).map(f).join(' ')}"/>`;
      return [...to('OX', 'OY'), arc([0, 2], 2, 1, [2, 0]), arc([0, 0], 1, 1, [2, 0]), arc([0, 2], 2 / 3, 1, [0, 2 / 3])];
    },
  }),
  's-2023-ladder': () => {
    const u = (18 * Math.PI) / 180;
    const x = (k) => Math.cos(u) * 2 * k;
    const F = [x(1), 0];
    const D = [Math.cos(u), Math.sin(u)];
    const E = [F[0] + Math.cos(3 * u), Math.sin(3 * u)];
    const C = [F[0] + 2 * Math.cos(3 * u), 0];
    return sketch({
      scale: 84,
      alt: 'Right triangle ABC with the right angle at C. D and E are on AB, and F is on AC. AD, DF, FE, EC and CB are marked equal.',
      points: { A: [0, 0, -8, 20], B: [C[0], 1, 0, -11], C: [...C, 8, 20], D: [...D, -4, -11], E: [...E, -4, -11], F: [...F, 0, 23] },
      draw: (at, to) => [...to('AB', 'BC', 'CA', 'DF', 'FE', 'EC'), ...['AD', 'DF', 'FE', 'EC', 'CB'].map(([a, b]) => ticks(at(a), at(b))), square(at('C'), at('A'), at('B'))],
    });
  },
  's-2019-center': () => sketch({
    scale: 78,
    alt: 'A circle with center P. A is on the left side of the circle, B is at the upper right and C at the lower right. Lines join A to B, A to C, P to B and P to C. Angle BPC is marked x°.',
    points: { A: polar(1, 180, 15), B: polar(1, 60, 15), C: polar(1, -40, 15), P: [0, 0, -14, 5], T: [0, 1], U: [0, -1] },
    draw: (at, to) => [round(at, 78, [0, 0], 1), ...to('AB', 'AC', 'PB', 'PC'), measure('x°', at('P'), 24, 2)],
  }),
  's-2019-parallel': () => {
    const t = Math.tan((70 * Math.PI) / 180);
    const x = (y) => y / t;
    return sketch({
      scale: 46,
      alt: 'Three parallel horizontal lines QR, ST and VW, crossed by a slanted line that goes up to the right through W, T, R and P. U is to the right of T, and N is to the right of W.',
      points: {
        P: [x(4.4), 4.4, 16, 2], W: [0, 0, -12, -9], T: [x(1.6), 1.6, -12, -9], R: [x(3.2), 3.2, -12, -9], E: [x(-0.9), -0.9],
        V: [-2, 0, 0, 22], N: [2.4, 0, 0, 22], S: [-1.5, 1.6, 0, 22], U: [3, 1.6, 0, 22], Q: [-0.9, 3.2, 0, 22], X: [3, 3.2],
      },
      draw: (at, to) => to('PE', 'VN', 'SU', 'QX'),
    });
  },
  's-2019-rhombus': () => sketch({
    scale: 30,
    alt: 'Rhombus RHOM with diagonals HM and RO that meet at B.',
    points: (() => {
      const turn = ([a, b]) => [(4 * a - 3 * b) / 5, (3 * a + 4 * b) / 5];
      const at = (point, dx, dy) => [...turn(point), dx, dy];
      return { R: at([-4, 0], -12, 14), H: at([0, 3], -8, -10), O: at([4, 0], 12, -6), M: at([0, -3], 10, 20), B: [0, 0, 0, 25] };
    })(),
    draw: (at, to) => to('RH', 'HO', 'OM', 'MR', 'HM', 'RO'),
  }),
  's-2019-chords': () => sketch({
    scale: 22,
    alt: 'PQ touches a circle at Q. A line from P enters the circle at R, passes through S and leaves at U. Chord QT also passes through S.',
    points: {
      P: [0, 0, -12, 0], Q: [6, 0, 0, -11], R: [2.4375, -1.749, -12, 14], S: [4.0625, -2.915, 15, 0], T: [1.848, -6.246, -10, 16], U: [9.75, -6.996, 12, 14],
      X: [10.5, -4.5], Y: [6, -9],
    },
    draw: (at, to) => [round(at, 22, [6, -4.503], 4.503), ...to('PQ', 'PU', 'QT'), on(at, 'P', 'Q', '6', 0, -8), on(at, 'P', 'R', '3', -7, 15),
      on(at, 'R', 'S', '2', -4, 17), on(at, 'S', 'T', '4', 13, 9), on(at, 'Q', 'S', 'b', -12, 2), on(at, 'S', 'U', 'a', 7, -5)],
  }),
  's-2019-triangle': () => sketch({
    scale: 22,
    alt: 'Triangle ABC with B on top. BD goes straight down to AC and meets it at a right angle. Angle ABD is 30° and angle C is 60°.',
    points: { A: [-6, 0, -10, 18], B: [0, 10.39, 0, -11], C: [6, 0, 10, 18], D: [0, 0, 0, 24] },
    draw: (at, to) => [...to('AB', 'BC', 'CA', 'BD'), square(at('D'), at('B'), at('C')), measure('30°', at('B'), -17, 72), measure('60°', at('C'), -30, -8)],
  }),
  's-2019-star': () => {
    const star = Array.from({ length: 12 }, (_, i) => polar(i % 2 ? 4 : 4 * Math.sqrt(3), 90 - 30 * i));
    return sketch({
      scale: 15, pad: 8,
      alt: 'A six-pointed star made of two equal equilateral triangles, one pointing up and one pointing down.',
      points: Object.fromEntries(star.map((place, i) => [`${i}`, place])),
      draw: (at) => [shape('mm-shape', ...star.map((place) => at(place))), ...[[0, 4], [4, 8], [8, 0], [2, 6], [6, 10], [10, 2]].map(([a, b]) => line(at(star[a]), at(star[b])))],
    });
  },
  's-2018-pentagon': () => sketch({
    scale: 78,
    alt: 'Pentagon ABCDE inside a circle, with its corners on the circle, and lines from B to D and from B to E.',
    points: { A: polar(1, 125, 15), B: polar(1, 55, 15), C: polar(1, -5, 15), D: polar(1, -65, 15), E: polar(1, 195, 15), T: [0, 1], U: [0, -1], V: [-1, 0], W: [1, 0] },
    draw: (at, to) => [round(at, 78, [0, 0], 1), ...to('AB', 'BC', 'CD', 'DE', 'EA', 'BD', 'BE')],
  }),
  's-2018-altitude': () => sketch({
    scale: 13,
    alt: 'Right triangle ABC with the right angle at C on top. CD goes straight down to D on AB.',
    points: { A: [0, 0, -11, 14], B: [18, 0, 11, 14], C: [10, Math.sqrt(80), 0, -11], D: [10, 0, 0, 24] },
    draw: (at, to) => [...to('AB', 'BC', 'CA', 'CD'), square(at('C'), at('A'), at('B')), square(at('D'), at('C'), at('B')), on(at, 'A', 'D', '10', 0, 19), on(at, 'B', 'C', '12', 12, -6)],
  }),
  's-2018-triangles': () => {
    const d = 10 * Math.sqrt(3);
    return sketch({
      scale: 4.4,
      alt: 'Triangle ABC with a right angle at B. D is on line CE. Triangle BDE is on the lower right of D, and EF goes up to the right from E, with F joined to D.',
      points: { A: [-20, 0, -10, 16], B: [0, 0, 2, 22], C: [0, 2 * d, 0, -11], D: [d, d, 4, -11], E: [d + 10, d - 10, 9, 18], F: [d + 10 + 8 * Math.sqrt(1.5), d - 10 + 8 * Math.sqrt(1.5), 11, -6] },
      draw: (at, to) => [...to('AB', 'BC', 'CA', 'CE', 'BD', 'BE', 'EF', 'DF'), square(at('B'), at('A'), at('C')), square(at('D'), at('B'), at('C')), square(at('E'), at('D'), at('F')),
        on(at, 'A', 'C', '40', -14, 2), on(at, 'E', 'F', '8√3', 24, 13), ticks(at('C'), at('D')), ticks(at('B'), at('D'))],
    });
  },
  's-2018-bisectors': () => {
    const [b, c] = [1, 2.4];
    const d = (b + c + Math.hypot(b, c)) / 2; // D is the same distance from both axes and from BC
    return sketch({
      scale: 50,
      alt: 'The x-axis and y-axis with A where they meet. B and F are on the x-axis, and C and E are on the y-axis. D is up and to the right, joined to B and to C.',
      points: { A: [0, 0, -13, 20], B: [b, 0, 0, 23], F: [2.3, 0, 0, 23], C: [0, c, -14, 6], E: [0, 3.3, -14, 6], D: [d, d, 13, 4], X: [3.1, 0], Y: [0, 3.7] },
      draw: (at, to) => [...to('AX', 'AY', 'BC', 'CD', 'BD'), arrow(at('A'), at('X')), arrow(at('A'), at('Y'))],
    });
  },
  's-2017-chords': () => {
    const [P, A, B, C, D] = [[0, 0], polar(4, 200), polar(2, 20), polar(3, 125), polar(8 / 3, 305)];
    const center = [-0.907, -0.4317]; // the one center that is the same distance from A, B, C and D
    const r = Math.hypot(A[0] - center[0], A[1] - center[1]);
    return sketch({
      scale: 27,
      alt: 'Chords AB and CD cross at P inside a circle. AP is 4.',
      points: { A: [...A, -13, 8], B: [...B, 13, 2], C: [...C, -6, -10], D: [...D, 7, 18], P: [...P, 10, -8], T: [center[0], center[1] + r], U: [center[0], center[1] - r], V: [center[0] - r, center[1]], W: [center[0] + r, center[1]] },
      draw: (at, to) => [round(at, 27, center, r), ...to('AB', 'CD'), on(at, 'A', 'P', '4', 0, 18)],
    });
  },
  's-2017-hexagon': () => sketch({
    scale: 24,
    alt: 'An L shape ABCDEF. F is at the lower left, A is above it, and B is right of A. C is straight below B, D is right of C, and E is below D. M is on FE straight below C. FC is joined.',
    points: { A: [0, 7, -4, -10], B: [3, 7, 4, -10], C: [3, 4, 12, -8], D: [6, 4, 8, -9], E: [6, 0, 8, 19], F: [0, 0, -8, 19], M: [3, 0, 0, 21] },
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DE', 'EF', 'FA', 'FC', 'CM'), on(at, 'D', 'E', '4', 13, 5), on(at, 'F', 'C', '5', -8, -4), square(at('M'), at('C'), at('E')), ticks(at('B'), at('C')), ticks(at('C'), at('D'))],
  }),
  's-2016-squares': () => {
    const k = 1 / Math.sqrt(3);
    const a = 3;
    const b = a / (1 + k);
    const h = a * (1 + k);
    return sketch({
      scale: 32,
      alt: 'Right triangle ABC with the right angle at B, A above it and C to the right. A square with side a is in the corner at B, and a smaller square with side b is next to it. Each square has a corner on AC.',
      points: { A: [0, h, -12, 0], B: [0, 0, -12, 12], C: [h / k, 0, 14, 10], D: [0, a], E: [a, a], F: [a, 0], G: [a, b], H: [a + b, b], I: [a + b, 0] },
      draw: (at, to) => [...to('AB', 'BC', 'CA', 'DE', 'EF', 'GH', 'HI'), on(at, 'D', 'E', 'a', 0, 18), on(at, 'G', 'H', 'b', 0, 18)],
    });
  },
  's-2015-circles': () => sketch({
    scale: 32,
    alt: 'Circle F and a smaller circle L touch. The diameters of both circles go up and down, and their ends are joined to make a trapezoid.',
    points: { A: [0, 2], B: [0, -2], C: [3, 1], D: [3, -1], F: [0, 0, -12, 5], L: [3, 0, 11, 5], T: [-2, 0], U: [4, 0] },
    draw: (at, to) => [round(at, 32, [0, 0], 2), round(at, 32, [3, 0], 1), ...to('AB', 'CD', 'AC', 'BD')],
  }),
  's-2015-altitude': () => {
    const c = 8 * Math.sqrt(3);
    return sketch({
      scale: 15,
      alt: 'Right triangle ABC with the right angle at B, A above it and C to the right. BD goes up to D on AC.',
      points: { A: [0, 8, -12, 0], B: [0, 0, -12, 12], C: [c, 0, 14, 10], D: [c / 4, 6, 8, -10] },
      draw: (at, to) => [...to('AB', 'BC', 'CA', 'BD'), square(at('B'), at('A'), at('C')), square(at('D'), at('B'), at('C')), on(at, 'A', 'B', '8', -12, 5), on(at, 'D', 'C', '12', 12, -7)],
    });
  },
};
