// The diagrams for the State Meets, named s-year-what. Each is drawn to scale from the numbers in its problem. No DOM.
import { dot, f, svg, line, label, between, sketch, measure, square, ticks } from './draw.js';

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

/** Triangle DBE with AC parallel to DE, halfway: BC is `long` and AC is `short`. */
const doubled = (long, short) => sketch({
  scale: 230 / (2 * long),
  alt: 'Triangle DBE. A is on BD and C is on BE, and AC is parallel to DE. AE is joined.',
  points: { B: [0, 0, -12, 8], C: [long, 0, 0, 20], E: [2 * long, 0, 12, 12], A: [long, short, -4, -10], D: [2 * long, 2 * short, 12, -4] },
  draw: (at, to) => to('BD', 'DE', 'BE', 'AC', 'AE'),
});

/** A beam from S that hits a slanted surface at P and goes straight up to T. The angle at S is `angle` degrees. */
const beam = (angle) => {
  const far = 2 / Math.tan((angle * Math.PI) / 180);
  const tilt = (((90 - angle) / 2) * Math.PI) / 180;
  const [x, y] = [Math.sin(tilt), Math.cos(tilt)];
  const middle = polar(60, -angle - (tilt * 90) / Math.PI);
  const low = polar(1800 / angle, 180 - angle / 2);
  return sketch({
    scale: 48, pad: 30,
    alt: `Line RS is flat with S on the right, where the angle is ${angle} degrees. P is above the line. The beam goes from S to P and then straight up to T. A slanted surface goes through P, and the angle it makes with each part of the beam is M degrees.`,
    points: { R: [-1.4, -2, 0, 22], S: [far, -2, 4, 22], P: [0, 0, -13, 6], T: [0, 1.7, 13, 6], U: [-1.9 * x, 1.9 * y], V: [(2 * x) / y, -2] },
    draw: (at, to) => [...to('RS', 'SP', 'PT', 'UV'), measure('M°', at([-0.65 * Math.tan(tilt), 1.3]), 0, 2), measure('M°', at('P'), middle[0], 5 - middle[1]), measure(`${angle}°`, at('S'), low[0], 5 - low[1])],
  });
};

/** Two circles in opposite corners of a pair of lines that cross at right angles. */
const corners = (small, large) => sketch({
  scale: 230 / (2 * small + 2 * large), pad: 16,
  alt: 'Two lines cross at right angles. The smaller circle touches both lines at the top left. The larger circle touches both lines at the bottom right.',
  points: { A: [-2 * small, 2 * small], B: [2 * large, -2 * large] },
  draw: (at) => {
    const scale = 230 / (2 * small + 2 * large);
    return [line(at([-2 * small, 0]), at([2 * large, 0])), line(at([0, 2 * small]), at([0, -2 * large])), round(at, scale, [-small, small], small), round(at, scale, [large, -large], large)];
  },
});

/** Triangle `top`-left-right with a line parallel to the left side, from a point on each of the other sides. */
const parallel = (names, lengths) => sketch({
  scale: 12,
  alt: `Triangle ${names[0]}${names[1]}${names[2]}. ${names[3]} is on ${names[1]}${names[2]} and ${names[4]} is on ${names[0]}${names[2]}, and ${names[3]}${names[4]} is parallel to ${names[0]}${names[1]}.`,
  points: (() => {
    const [near, far] = lengths;
    const k = near / (near + far);
    const [a, b, c] = [[0, 0], [8, 12.7], [8 + Math.sqrt((near + far) ** 2 - 12.7 ** 2), 0]];
    const mid = (p) => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k];
    return { [names[0]]: [...a, -11, 12], [names[1]]: [...b, 0, -11], [names[2]]: [...c, 11, 12], [names[3]]: [...mid(b), 8, -9], [names[4]]: [...mid(a), 0, 22] };
  })(),
  draw: (at, to) => to(names[0] + names[1], names[1] + names[2], names[0] + names[2], names[3] + names[4]),
});

/** A right triangle with its right angle at C on top, and the height CD. */
const height = (a, b) => {
  const c = Math.hypot(a, b);
  return sketch({
    scale: 235 / c,
    alt: 'Right triangle ABC with the right angle at C on top. CD is the height, with D on AB.',
    points: { A: [0, 0, -11, 12], B: [c, 0, 11, 12], C: [(a * a) / c, (a * b) / c, 0, -11], D: [(a * a) / c, 0, 0, 22] },
    draw: (at, to) => [...to('AB', 'BC', 'CA', 'CD'), square(at('D'), at('B'), at('C')), on(at, 'A', 'C', String(a), -13, 0), on(at, 'B', 'C', String(b), 14, 0)],
  });
};

/** The point with p · u = m and p · v = n. */
const solve2 = (u, m, v, n) => {
  const d = u[0] * v[1] - u[1] * v[0];
  return [(m * v[1] - n * u[1]) / d, (n * u[0] - m * v[0]) / d];
};
/** A label just outside a circle around `center`, next to the point p. */
const beside = (p, center, out = 13) => {
  const [x, y] = [p[0] - center[0], p[1] - center[1]];
  const r = Math.hypot(x, y);
  return [...p, (out * x) / r, 6 - (out * y) / r];
};

/** A trapezoid with its diagonals. The median XY crosses them at P and T. */
const trapezoid = (top, bottom, names) => {
  const size = 9 / Math.max(top, bottom);
  const [t, b, h] = [top * size, bottom * size, 4.6];
  const shift = (b - t) * 0.35;
  const across = (k) => Math.min(t, b) / 2 + k;
  const left = shift / 2;
  const wide = (t + b) / 2;
  return sketch({
    scale: 27,
    alt: `Trapezoid ABCD. ${names.slice(0, 2)} is on top and is ${top}. ${names.slice(2)} is on the bottom and is ${bottom}. Both diagonals are drawn. Median XY crosses them at P and then T.`,
    points: { [names[0]]: [shift, h, -8, -6], [names[1]]: [shift + t, h, 8, -6], [names[2]]: [b, 0, 11, 14], [names[3]]: [0, 0, -11, 14], X: [left, h / 2, -12, 5], Y: [left + wide, h / 2, 12, 5], P: [left + across(0), h / 2, -3, -8], T: [left + wide - across(0), h / 2, 3, -8] },
    draw: (at, to) => {
      const [n, m, v, u] = names;
      return [...to(n + m, m + v, v + u, u + n, n + v, m + u, 'XY'), on(at, n, m, String(top), 0, -8), on(at, u, v, String(bottom), 0, 20)];
    },
  });
};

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
  's-2014-ray': () => sketch({
    scale: 22,
    alt: 'Triangle ABC. AB is 8 and lies flat with B on the left. Angle B is 30 degrees. C is on a ray from B that keeps going, and dashed lines marked x go from A to the ray in two places.',
    points: { A: [8, 0, 12, 12], B: [0, 0, -12, 12], C: [8, 8 / Math.sqrt(3), -4, -10], D: [6, 6 / Math.sqrt(3)], R: [10.4, 10.4 / Math.sqrt(3)] },
    draw: (at, to) => [...to('AB', 'BR'), line(at('A'), at('C'), 'mm-dashed'), line(at('A'), at('D'), 'mm-dashed'), arrow(at('B'), at('R')), on(at, 'A', 'B', '8', 0, 18), on(at, 'A', 'C', 'x', 11, 2), on(at, 'A', 'D', 'x', -11, 4), measure('30°', at('B'), 60, -7)],
  }),
  's-2014-blue': () => doubled(15, 8),
  's-2014-green': () => doubled(24, 7),
  's-2013-similar': () => sketch({
    scale: 21,
    alt: 'Triangles ABC and ACD share side AC. B is on the left and D is on the right.',
    points: { A: [0, 0, 0, 21], B: [-Math.sqrt(128) / 3, 4 / 3, -13, 5], C: [0, 6, 0, -11], D: [Math.sqrt(72), 3, 13, 5] },
    draw: (at, to) => [...to('AB', 'BC', 'CA', 'CD', 'DA'), on(at, 'A', 'B', '4', -4, 18), on(at, 'B', 'C', '6', -9, -5), on(at, 'A', 'C', '6', 9, 5)],
  }),
  's-2013-chords': () => {
    const center = polar(3 / Math.cos(Math.PI / 18), 215);
    const r = Math.hypot(4, 3 / Math.cos(Math.PI / 18));
    return sketch({
      scale: 17,
      alt: 'Chords AC and BD cross at G inside a circle. B is close to G and D is far from it.',
      points: { A: [...polar(4, 125), -6, -10], C: [...polar(4, 305), 12, 12], B: [...polar(2, 25), 13, 0], D: [...polar(8, 205), -13, 8], G: [0, 0, -4, 20], T: [center[0], center[1] + r], U: [center[0], center[1] - r], V: [center[0] - r, center[1]], W: [center[0] + r, center[1]] },
      draw: (at, to) => [round(at, 17, center, r), ...to('AC', 'BD')],
    });
  },
  's-2013-centroid': () => {
    const k = 2 * Math.sqrt(3);
    return sketch({
      scale: 13.5,
      alt: 'Equilateral triangle ABC with A on the left. AD crosses BC and ends at D on the right. Q is on AD inside the triangle. BD and CD are joined.',
      points: { A: [0, 0, -13, 5], B: [3 * k, 6, 0, -11], C: [3 * k, -6, 0, 22], D: [4 * k, 0, 13, 5], Q: [2 * k, 0, 0, -10] },
      draw: (at, to) => to('AB', 'BC', 'CA', 'AD', 'BD', 'CD'),
    });
  },
  's-2013-pyramid': () => sketch({
    scale: 36,
    alt: 'A pyramid with square base ABCD and top corner E. The edges at D are dashed because they are behind.',
    points: { A: [0, 0.5, -12, 8], B: [2.5, 0, 4, 20], C: [3.7, 1.2, 13, 6], D: [1.2, 1.7, -9, -7], E: [1.85, 4.6, 0, -11] },
    draw: (at, to) => [...to('AB', 'BC', 'AE', 'BE', 'CE'), ...['DA', 'DC', 'DE'].map(([a, b]) => line(at(a), at(b), 'mm-dashed'))],
  }),
  's-2012-angles': () => {
    const [x, y] = [1.635, 1.949];
    return sketch({
      scale: 52, pad: 30,
      alt: 'A triangle with a 50 degree angle on the left. Its right side makes an angle of 125 degrees with the base. A line through the top goes down to the base farther right. It makes an angle of 80 degrees with the left side and x degrees with the right side.',
      points: { A: [0, 0], B: [3, 0], P: [x, y], C: [x + 3.376, 0], U: [x - 1.3, y + 1.3 * Math.tan(Math.PI / 6)] },
      draw: (at, to) => [...to('AC', 'AP', 'PB', 'UC'), measure('80°', at('P'), -38, 8), measure('50°', at('A'), 32, -9), measure('125°', at('B'), 20, -9), measure('x°', at('P'), 45, 46)],
    });
  },
  's-2012-circle': () => sketch({
    scale: 11,
    alt: 'Square ABCD with A at the top left. A circle goes through A and D and touches the middle of BC.',
    points: { A: [0, 14, -8, -9], B: [14, 14, 9, -7], C: [14, 0, 10, 15], D: [0, 0, -8, 18], L: [-3.5, 7], T: [5.25, 15.75], U: [5.25, -1.75] },
    draw: (at, to) => [round(at, 11, [5.25, 7], 8.75), ...to('AB', 'BC', 'CD', 'DA')],
  }),
  's-2012-blue': () => beam(26),
  's-2012-green': () => beam(36),
  's-2012-pink': () => corners(2, 6),
  's-2012-yellow': () => corners(3, 4),
  's-2012-similar': () => sketch({
    scale: 29,
    alt: 'Right triangle ABE with the right angle at B, A above it and E far to the right. C is on BE and D is on AE. AC and CD are joined, and CD meets AE at a right angle.',
    points: { A: [0, 4, -11, -4], B: [0, 0, -11, 14], C: [5, 0, 0, 22], D: [5.6, 1.2, 9, -9], E: [8, 0, 12, 12] },
    draw: (at, to) => [...to('AB', 'BE', 'AE', 'AC', 'CD'), square(at('B'), at('A'), at('C')), square(at('D'), at('C'), at('E'), 9), on(at, 'A', 'B', '4', -11, 5), on(at, 'B', 'C', '5', 0, 18), on(at, 'C', 'E', '3', 4, 18)],
  }),
  's-2011-trapezoid': () => sketch({
    scale: 8,
    alt: 'Quadrilateral PQRS with right angles at P and Q. S is above P and R is above Q.',
    points: { P: [0, 0, -12, 8], Q: [15, 0, 12, 8], R: [15, 27, 10, -7], S: [0, 19, -12, -4] },
    draw: (at, to) => [...to('PQ', 'QR', 'RS', 'SP'), square(at('P'), at('Q'), at('S')), square(at('Q'), at('P'), at('R')), on(at, 'P', 'S', '19', -16, 5), on(at, 'Q', 'R', '27', 16, 5), on(at, 'P', 'Q', '15', 0, 20)],
  }),
  's-2011-kite': () => sketch({
    scale: 8.5,
    alt: 'Kite ABCD with A on the left, C on the right, D on top and B at the bottom. The long diagonal AC is drawn.',
    points: { A: [0, 0, -12, 5], B: [8, -15, 0, 22], C: [28, 0, 12, 5], D: [8, 15, 0, -11] },
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA', 'AC'), on(at, 'A', 'D', '17', -14, 0), on(at, 'A', 'B', '17', -14, 12), on(at, 'D', 'C', '25', 10, -7), on(at, 'B', 'C', '25', 10, 18), on(at, 'A', 'C', '28', 0, -7)],
  }),
  's-2011-triangle': () => sketch({
    scale: 45,
    alt: 'Triangle ABC with AC flat on the bottom and B on top. The angle at A is 30 degrees.',
    points: { A: [0, 0, -12, 8], B: [2 * Math.sqrt(3), 2, 0, -11], C: [3 * Math.sqrt(3), 0, 12, 8] },
    draw: (at, to) => [...to('AB', 'BC', 'CA'), on(at, 'A', 'B', '4', -5, -9), on(at, 'A', 'C', '3√3', 0, 20), measure('30°', at('A'), 50, -7)],
  }),
  's-2011-circle': () => {
    const r = 5 * Math.sqrt(3);
    return sketch({
      scale: 13,
      alt: 'A circle with center O and a flat diameter from D on the left to C on the right. A is on the circle at the top left. B is on chord AC, straight above O, and OB is joined.',
      points: { D: [-r, 0, -13, 5], C: [r, 0, 13, 5], O: [0, 0, 0, 20], A: [...polar(r, 120), -7, -10], B: [0, 5, 9, -9], T: [0, r], U: [0, -r] },
      draw: (at, to) => [round(at, 13, [0, 0], r), ...to('DC', 'AC', 'OB'), on(at, 'O', 'B', '5', -9, 5), measure('60°', at('B'), 21, 39), measure('60°', at(polar(r, 150)), -20, -4)],
    });
  },
  's-2011-pieces': () => {
    const w = 2 / Math.sqrt(5);
    const h = 2 * Math.sqrt(5);
    const x = 3.1;
    return sketch({
      scale: 52, pad: 28,
      alt: 'On the left, square PQRS with S at the top left. U is the middle of SR and V is the middle of PQ. UP and RV are drawn, and ST meets UP at a right angle. On the right, the four pieces make a tall thin rectangle ABCD.',
      points: { P: [0, 0, -9, 16], Q: [2, 0, 9, 16], R: [2, 2, 9, -7], S: [0, 2, -9, -7], U: [1, 2, 0, -10], V: [1, 0, 0, 21], T: [0.8, 1.6, 12, 8],
        A: [x, h - 1.2, -9, -7], D: [x + w, h - 1.2, 9, -7], B: [x, -1.2, -9, 16], C: [x + w, -1.2, 10, 16] },
      draw: (at, to) => {
        const r = (a, b) => at([x + a * w, b - 1.2]);
        return [...to('PQ', 'QR', 'RS', 'SP', 'UP', 'RV', 'ST', 'AB', 'BC', 'CD', 'DA'), square(at('T'), at('S'), at('P'), 9),
          line(r(0, h), r(1, 0.6 * h)), line(r(0, h / 2), r(1, 0.6 * h)), line(r(0, 0), r(1, h / 10))];
      },
    });
  },
  's-2011-altitude': () => {
    const [h, left] = [863 * Math.sin((29 + 34 / 60) * Math.PI / 180), 863 * Math.cos((29 + 34 / 60) * Math.PI / 180)];
    return sketch({
      scale: 0.2,
      alt: 'Triangle ABC with AB flat on the bottom and C on top. CD goes straight down to D on AB.',
      points: { A: [0, 0, -12, 8], B: [left + h / Math.tan((42 + 16 / 60) * Math.PI / 180), 0, 12, 8], C: [left, h, 0, -11], D: [left, 0, 0, 22] },
      draw: (at, to) => [...to('AB', 'BC', 'CA', 'CD'), square(at('D'), at('B'), at('C'))],
    });
  },
  's-2011-blue': () => parallel('AECDB', [8, 12]),
  's-2011-green': () => parallel('ACBDE', [10, 15]),
  's-2011-pink': () => height(9, 12),
  's-2011-yellow': () => height(15, 20),
  's-2010-sudoku': () => sketch({
    scale: 38, pad: 12,
    alt: 'A 4 by 4 grid in four 2 by 2 boxes. Row 1 has a 1 in the first square. Row 2 has a 2 in the last square. Row 3 has a 3 in the third square. Row 4 has an X in the second square.',
    points: { A: [0, 0], B: [4, 4] },
    draw: (at) => [...[0, 1, 2, 3, 4].flatMap((n) => [line(at([n, 0]), at([n, 4]), n % 2 ? 'mm-thin' : 'mm-line'), line(at([0, n]), at([4, n]), n % 2 ? 'mm-thin' : 'mm-line')]),
      ...[['1', 0, 3], ['2', 3, 2], ['3', 2, 1]].map(([text, x, y]) => measure(text, at([x + 0.5, y + 0.5]), 0, 6)), label('X', at([1.5, 0.5]), 0, 6)],
  }),
  's-2009-rectangle': () => sketch({
    scale: 110,
    alt: 'Rectangle ABCD with A at the top left. Diagonal AC is drawn. BE goes from B to E on AC and meets it at a right angle.',
    points: { A: [0, 1, -9, -7], B: [2, 1, 9, -7], C: [2, 0, 10, 15], D: [0, 0, -9, 16], E: [1.6, 0.2, -12, 12] },
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA', 'AC', 'BE'), square(at('E'), at('B'), at('A'))],
  }),
  's-2008-circles': () => {
    const [s, r] = [2.9, 1.1];
    const t = 2 * Math.sqrt(s * r);
    const [big, left, right] = [[s + r, 0], [s, 0], [2 * s + r, 0]];
    return sketch({
      scale: 32, pad: 10,
      alt: 'Two circles side by side inside a large circle. They touch each other and the large circle. A chord of the large circle goes up and down between them, with each half marked t. The left circle has radius s and the right one has radius r.',
      points: { A: [0, s + r], B: [2 * s + 2 * r, -s - r] },
      draw: (at) => {
        const disc = (c, size, cls) => `<circle class="${cls}" cx="${at(c)[0]}" cy="${at(c)[1]}" r="${size * 32}"/>`;
        return [disc(big, s + r, 'mm-shape'), disc(left, s, 'mm-paper'), disc(right, r, 'mm-paper'), round(at, 32, big, s + r), round(at, 32, left, s), round(at, 32, right, r),
          line(at([2 * s, t]), at([2 * s, -t])), line(at(left), at([s + s * 0.6, s * 0.8])), line(at(right), at([2 * s + r, r])),
          measure('s', at([s + s * 0.3, s * 0.4]), 11, 8), measure('r', at([2 * s + r, r / 2]), 9, 6), measure('t', at([2 * s, t * 0.75]), 9, 5), measure('t', at([2 * s, -t * 0.75]), 9, 5)];
      },
    });
  },
  's-2008-sector': () => sketch({
    scale: 80, pad: 26,
    alt: 'A shaded circle with center A and the top left quarter missing. C is at the top and B is on the left.',
    points: { A: [0, 0, 11, 17], B: [-1, 0, -12, 5], C: [0, 1, 0, -11], D: [1, 0], E: [0, -1] },
    draw: (at) => {
      const [a, b, c] = ['A', 'B', 'C'].map((name) => at(name).map(f).join(' '));
      return [`<path class="mm-shape" d="M${a}L${c}A80 80 0 1 1 ${b}Z"/>`];
    },
  }),
  's-2008-rectangle': () => sketch({
    scale: 20, pad: 30,
    alt: 'A rectangle. The top is 8(7p - 16) + 12 and the bottom is 3(5p + 2) + 1. The left side is 3x squared - 15x - 11 and the right side is x squared - 5x + 17.',
    points: { A: [0, 0], B: [5.2, 0], C: [5.2, 3.1], D: [0, 3.1], L: [-5, 0], M: [9.6, 0] },
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA'), on(at, 'D', 'C', '8(7p − 16) + 12', 0, -9), on(at, 'A', 'B', '3(5p + 2) + 1', 0, 20), on(at, 'A', 'D', '3x² − 15x − 11', -64, 5), on(at, 'B', 'C', 'x² − 5x + 17', 60, 5)],
  }),
  's-2008-square': () => sketch({
    scale: 75,
    alt: 'A square. Lines go from the bottom left corner P to B, the middle of the top side, and to C, the middle of the right side.',
    points: { P: [0, 0, -11, 14], B: [1, 2, 0, -11], C: [2, 1, 13, 5], X: [0, 2], Y: [2, 2], Z: [2, 0] },
    draw: (at, to) => [...to('PX', 'XY', 'YZ', 'ZP', 'PB', 'PC'), ticks(at('X'), at('B')), ticks(at('B'), at('Y')), ticks(at('Y'), at('C')), ticks(at('C'), at('Z'))],
  }),
  's-2008-star': () => {
    const tips = [90, 18, 306, 234, 162].map((angle) => polar(1, angle));
    const inner = [54, 342, 270, 198, 126].map((angle) => polar(0.382, angle));
    return sketch({
      scale: 95, pad: 26,
      alt: 'A star with five equal points. B is the top point, A is the bottom left point and C is the bottom right point.',
      points: { B: [...tips[0], 0, -11], C: [...tips[2], 12, 12], A: [...tips[3], -12, 12], L: tips[4], R: tips[1] },
      draw: (at) => [shape('mm-shape', ...tips.flatMap((tip, i) => [at(tip), at(inner[i])]))],
    });
  },
  's-2008-ellipse': () => sketch({
    scale: 42, pad: 26,
    alt: 'A wide ellipse with a circle in the middle that touches its top and bottom. Half of the long axis is a and half of the short axis is b.',
    points: { L: [-3, 0], R: [3, 0], T: [0, 1], U: [0, -1], V: [3.5, 1.45] },
    draw: (at) => {
      const [x, y] = at([0, 0]);
      return [`<ellipse class="mm-line" fill="none" cx="${f(x)}" cy="${f(y)}" rx="126" ry="42"/>`, round(at, 42, [0, 0], 1),
        line(at([0, 1.3]), at([3, 1.3]), 'mm-thin'), line(at([0, 1.2]), at([0, 1.4]), 'mm-thin'), line(at([3, 1.2]), at([3, 1.4]), 'mm-thin'), measure('a', at([1.5, 1.3]), 0, -7),
        line(at([3.3, 0]), at([3.3, 1]), 'mm-thin'), line(at([3.2, 0]), at([3.4, 0]), 'mm-thin'), line(at([3.2, 1]), at([3.4, 1]), 'mm-thin'), measure('b', at([3.3, 0.5]), 12, 5)];
    },
  }),
  's-2008-trapezoid': () => sketch({
    scale: 9.5,
    alt: 'Trapezoid ABCD with AB on the bottom and the shorter side DC on top. Diagonal AC is drawn and meets BC at a right angle.',
    points: { A: [0, 0, -12, 8], B: [25, 0, 12, 8], C: [16, 12, 8, -9], D: [9, 12, -8, -9] },
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA', 'AC'), square(at('C'), at('A'), at('B')), on(at, 'B', 'C', '15', 13, 0), on(at, 'A', 'B', '25', 0, 20)],
  }),
  's-2008-midpoints': () => sketch({
    scale: 27,
    alt: 'Triangle ABC with C on top. D is the middle of AC and E is the middle of BC, and DE is joined.',
    points: { A: [0, 0, -12, 10], B: [7, 0, 12, 10], C: [2.4, 4.2, 0, -11], D: [1.2, 2.1, -12, 2], E: [4.7, 2.1, 12, 0] },
    draw: (at, to) => to('AB', 'BC', 'CA', 'DE'),
  }),
  's-2006-triangle': () => sketch({
    scale: 17,
    alt: 'Triangle ABC with AB on the bottom. BC goes on past C to P, and PA is joined. AB is 8, BC is 7 and CA is 6.',
    points: { A: [0, 0, -12, 10], B: [8, 0, 12, 10], C: [3.1875, 5.083, 10, -6], P: [-3, 11.618, 0, -10] },
    draw: (at, to) => [...to('AB', 'BP', 'CA', 'PA'), on(at, 'A', 'B', '8', 0, 19), on(at, 'B', 'C', '7', 11, -2), on(at, 'A', 'C', '6', -10, 0)],
  }),
  's-2006-circle': () => sketch({
    scale: 88, pad: 28,
    alt: 'A circle with center O. Diameter AB goes up and down with B on top. Chords AC and AD go up to the right, and the angle from AB to AC is equal to the angle from AC to AD.',
    points: { A: [0, -1, 0, 21], B: [0, 1, 0, -9], C: polar(1, 32.09, 13), D: polar(1, -25.82, 13), O: [0, 0, -12, 5], L: [-1, 0] },
    draw: (at, to) => [round(at, 88, [0, 0], 1), ...to('AB', 'AC', 'AD')],
  }),
  's-2006-quad': () => {
    const h = 4 * Math.SQRT2;
    return sketch({
      scale: 11.5, pad: 26,
      alt: 'Two quadrilaterals with sides 8, 8, 9 and 9. On the left, the sides of 8 are above a dashed diagonal and the sides of 9 are below it. On the right, both pairs are above the diagonal, and the shaded part between them is thin.',
      points: { P: [0, 0], Q: [2 * h, 0], R: [h, h], S: [h, -7], A: [2 * h + 5, -3], B: [4 * h + 5, -3], C: [3 * h + 5, h - 3], D: [3 * h + 5, 4] },
      draw: (at, to) => [shape('mm-shape', at('P'), at('R'), at('Q'), at('S')), line(at('P'), at('Q'), 'mm-dashed'), square(at('R'), at('P'), at('Q')),
        shape('mm-shape', at('A'), at('D'), at('B'), at('C')), line(at('A'), at('B'), 'mm-dashed'), square(at('C'), at('A'), at('B')), ...to('AC'),
        on(at, 'P', 'R', '8', -9, -3), on(at, 'R', 'Q', '8', 9, -3), on(at, 'P', 'S', '9', -9, 10), on(at, 'S', 'Q', '9', 9, 10),
        on(at, 'A', 'C', '8', 10, 12), on(at, 'C', 'B', '8', -10, 12), on(at, 'A', 'D', '9', -9, -3), on(at, 'D', 'B', '9', 9, -3)],
    });
  },
  's-2005-chords': () => {
    const turn = ([x, y]) => { const t = -Math.PI / 6; return [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)]; };
    const [c, s] = [Math.sqrt(1 - 0.49), 0.7];
    const center = turn([0, -2.5]);
    const put = (p) => beside(turn(p), center);
    return sketch({
      scale: 13.5, pad: 26,
      alt: 'A circle with two chords, AC and BD, that cross at Q inside it.',
      points: { A: put([-6, 0]), B: put([4.5 * c, 4.5 * s]), C: put([6, 0]), D: put([-8 * c, -8 * s]), Q: [0, 0, 2, 20], U: [center[0], center[1] + 6.5], V: [center[0], center[1] - 6.5] },
      draw: (at, to) => [round(at, 13.5, center, 6.5), ...to('AC', 'BD')],
    });
  },
  's-2005-secants': () => {
    const u = polar(1, 192);
    const v = polar(1, 226);
    const center = solve2(u, 13, v, 12.5);
    const r = Math.sqrt(center[0] ** 2 + center[1] ** 2 - 144);
    const go = (d, k) => [d[0] * k, d[1] * k];
    return sketch({
      scale: 11, pad: 26,
      alt: 'A is outside a circle on the right. One line from A meets the circle at B and then C. Another line from A meets it at D and then E.',
      points: { A: [0, 0, 12, 4], B: [...go(u, 8), 2, -11], C: beside(go(u, 18), center), D: [...go(v, 9), 11, 14], E: beside(go(v, 16), center), L: [center[0] - r, center[1]], M: [center[0], center[1] - r] },
      draw: (at, to) => [round(at, 11, center, r), ...to('AC', 'AE')],
    });
  },
  's-2005-diameter': () => sketch({
    scale: 36, pad: 26,
    alt: 'A is outside a circle on the left. One line from A meets the circle at B and then C. Another line from A meets it at E and then D. CD and the diameter BD are drawn.',
    points: { A: [0, 0, -12, 5], B: [2, 0, -6, -9], C: [6, 0, 10, -5], D: [6, -3, 10, 14], E: [1.6, -0.8, -8, 17], U: [4, 1], V: [4, -4] },
    draw: (at, to) => [round(at, 36, [4, -1.5], 2.5), ...to('AC', 'AD', 'CD', 'BD'), on(at, 'A', 'B', '2', 0, -7), on(at, 'B', 'C', '4', 0, -7), on(at, 'C', 'D', '3', 9, 5)],
  }),
  's-2005-triangles': () => sketch({
    scale: 27,
    alt: 'Triangles XYZ and XYA share side XY. Angle Z is 40 degrees, ZX is 6 and ZY is 5. XA and YA are both 5.',
    points: { Z: [0, 0, -12, 10], Y: [5, 0, 2, 20], X: [4.596, 3.857, 0, -10], A: [9.382, 2.408, 12, 5] },
    draw: (at, to) => [...to('ZX', 'ZY', 'XY', 'XA', 'YA'), on(at, 'Z', 'X', '6', -9, -4), on(at, 'Z', 'Y', '5', 0, 19), on(at, 'X', 'A', '5', 4, -8), on(at, 'Y', 'A', '5', 6, 17), measure('40°', at('Z'), 38, -8)],
  }),
  's-2005-crossing': () => {
    const center = [-1.69, 1];
    return sketch({
      scale: 17, pad: 26,
      alt: 'A circle. Chord AE goes up and down with A on top. Chord BC crosses it at F, and chord BD crosses it at G, below F.',
      points: { A: beside([0, 6], center), E: beside([0, -4], center), B: beside([-5.259, -2.889], center), C: beside([3.506, 1.926], center), D: beside([2.958, -1.5], center), F: [0, 0, -9, -8], G: [0, -2, 9, 18], U: [-1.69, 6.278], V: [-1.69, -4.278], W: [-6.968, 1] },
      draw: (at, to) => [round(at, 17, center, 5.278), ...to('AE', 'BC', 'BD')],
    });
  },
  's-2004-semicircle': () => {
    const r = Math.sqrt(5);
    return sketch({
      scale: 45, pad: 14,
      alt: 'A circle with a diameter across the middle. A square with sides s sits on the diameter and touches the circle above. Each part of the diameter outside the square is a.',
      points: { A: [-r, 0], B: [r, 0], C: [-1, 0], D: [1, 0], E: [1, 2], F: [-1, 2], T: [0, r], U: [0, -r] },
      draw: (at, to) => [round(at, 45, [0, 0], r), ...to('AB', 'DE', 'EF', 'FC'), on(at, 'F', 'E', 's', 0, 17), on(at, 'C', 'F', 's', 10, 5), on(at, 'D', 'E', 's', -10, 5), on(at, 'C', 'D', 's', 0, 16), on(at, 'A', 'C', 'a', 0, 16), on(at, 'D', 'B', 'a', 0, 16)],
    });
  },
  's-2004-bisectors': () => sketch({
    scale: 11.5,
    alt: 'Triangle PQR with PQ on the bottom. S is on PR and T is on QR, and ST is parallel to PQ. U is on ST, and PU and QU are drawn.',
    points: { P: [0, 0, -12, 10], Q: [20, 0, 12, 10], R: [11.7, 13.68, 0, -10], S: [4.333, 5.066, -12, 2], T: [16.926, 5.066, 12, 2], U: [11, 5.066, 0, -8] },
    draw: (at, to) => to('PQ', 'PR', 'QR', 'ST', 'PU', 'QU'),
  }),
  's-2004-math': () => sketch({
    scale: 12,
    alt: 'Parallelogram MATH with M at the top left, A at the bottom left, T at the bottom right and H at the top right. K is on MH near M, S is on AT near T, and KS is joined.',
    points: { A: [0, 0, -11, 12], T: [15.5, 0, 11, 14], M: [3.77, 11.92, -11, -4], H: [19.27, 11.92, 12, -4], K: [8.94, 11.92, 0, -9], S: [10.33, 0, 0, 20] },
    draw: (at, to) => to('MA', 'AT', 'TH', 'HM', 'KS'),
  }),
  's-2004-four': () => sketch({
    scale: 90, pad: 12,
    alt: 'A large equilateral triangle cut into four equal equilateral triangles.',
    points: { A: [0, 0], B: [2, 0], C: [1, Math.sqrt(3)], D: [0.5, Math.sqrt(3) / 2], E: [1.5, Math.sqrt(3) / 2], F: [1, 0] },
    draw: (at, to) => to('AB', 'BC', 'CA', 'DE', 'EF', 'FD'),
  }),
  's-2004-pentagon': () => sketch({
    scale: 84,
    alt: 'Pentagon ABCDE with A on top. AB and AE are 2, and BC, CD and DE are 1. Angles B, C, D and E are 120 degrees.',
    points: { A: [0.5, 2.598, 0, -10], B: [-0.5, 0.866, -12, 4], C: [0, 0, -8, 16], D: [1, 0, 8, 16], E: [1.5, 0.866, 12, 4] },
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DE', 'EA'), on(at, 'A', 'B', '2', -10, 0), on(at, 'A', 'E', '2', 10, 0), on(at, 'B', 'C', '1', -9, 8), on(at, 'C', 'D', '1', 0, 19), on(at, 'D', 'E', '1', 9, 8),
      measure('120°', at('B'), 26, 4), measure('120°', at('E'), -26, 4), measure('120°', at('C'), 15, -10), measure('120°', at('D'), -15, -10)],
  }),
  's-2003-tangent': () => {
    const center = [6.5, 1.9775];
    return sketch({
      scale: 26, pad: 26,
      alt: 'AB touches a circle at B. Another line from A meets the circle at D and then C. Chord DE is parallel to AB. Chord BC crosses it at P.',
      points: { A: [0, 0, -11, 8], B: [4.25, 4.2353, -7, -8], C: beside([9, 0], center), D: [4, 0, -4, 20], E: beside([8.486, 4.471], center), P: [6.361, 2.353, 1, -12], U: [6.5, 5.165], V: [6.5, -1.21], W: [9.6875, 2] },
      draw: (at, to) => [round(at, 26, center, 3.1875), ...to('AB', 'AC', 'DE', 'BC')],
    });
  },
  's-2002-squares': () => sketch({
    scale: 44, pad: 12,
    alt: 'Nine squares in 3 rows of 3. The square at the bottom left is marked Y.',
    points: { A: [0, 0], B: [3, 3] },
    draw: (at) => [...[0, 1, 2, 3].flatMap((k) => [line(at([0, k]), at([3, k])), line(at([k, 0]), at([k, 3]))]), measure('Y', at([0.5, 0.5]), 0, 6)],
  }),
  's-2002-tangents': () => {
    const r = Math.sqrt(80);
    const go = (length, degrees) => polar(length, degrees);
    const center = [Math.sqrt(320), 0];
    const turn = (Math.acos((320 + 100 - 80) / (2 * Math.sqrt(320) * 10)) * 180) / Math.PI;
    return sketch({
      scale: 8.6, pad: 22,
      alt: 'P is outside circle O on the left. PA touches the circle at the top and PC touches it at the bottom. Another line from P meets the circle at D and then B.',
      points: { P: [0, 0, -12, 5], A: beside(go(Math.sqrt(240), 30), center), C: beside(go(Math.sqrt(240), -30), center, 16), D: [...go(10, turn), 9, 15], B: beside(go(24, turn), center), O: [...center, 8, 14], R: [center[0] + r, 0], T: [center[0], r], U: [center[0], -r] },
      draw: (at, to) => [round(at, 8.6, center, r), ...to('PA', 'PC', 'PB'), dot(at(center))],
    });
  },
  's-2002-split': () => sketch({
    scale: 21,
    alt: 'Triangle PST with P on the left, T at the top right and S at the bottom right. R is on PT and Q is on PS, and RQ is parallel to ST.',
    points: { P: [0, 0, -12, 5], S: [9.5, -1.8, 10, 16], T: [7.5, 5, 8, -8], Q: [4.75, -0.9, -2, 20], R: [3.75, 2.5, -4, -10] },
    draw: (at, to) => to('PS', 'ST', 'PT', 'QR'),
  }),
  's-2002-box': () => sketch({
    scale: 13,
    alt: 'A box. A is at the bottom right of the front. AB goes left and is 9, AC goes up and is 8, and AD goes back and is 12. E is at the top back left, across the box from A.',
    points: { A: [9, 0, 2, 20], B: [0, 0, -8, 18], C: [9, 8, -8, 16], D: [15, 4.5, 13, 6], E: [6, 12.5, -6, -9], F: [0, 8], G: [15, 12.5], H: [6, 4.5] },
    draw: (at, to) => [...to('AB', 'AC', 'AD', 'BF', 'FC', 'FE', 'EG', 'GC', 'GD'), line(at('B'), at('H'), 'mm-dashed'), line(at('H'), at('D'), 'mm-dashed'), line(at('H'), at('E'), 'mm-dashed'), line(at('A'), at('E'), 'mm-dashed'),
      on(at, 'A', 'B', '9', 0, 20), on(at, 'A', 'C', '8', 9, 8), on(at, 'A', 'D', '12', 13, 12)],
  }),
  's-2002-corner': () => {
    const q = 1 - (3 - 2 * Math.sqrt(2));
    return sketch({
      scale: 95, pad: 12,
      alt: 'Circle O fits in a square and touches all four sides. A small circle Q fits in the top right corner. It touches two sides and circle O.',
      points: { A: [-1, -1], B: [1, -1], C: [1, 1], D: [-1, 1] },
      draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA'), round(at, 95, [0, 0], 1), round(at, 95, [q, q], 1 - q), measure('O', at([0, 0]), 0, 6), measure('Q', at([q, q]), 0, 5)],
    });
  },
  's-2002-inscribed': () => {
    const [u, v] = [45 / 53, 28 / 53]; // the directions of BD, and of AB on the hypotenuse
    const d = [28 * v * u, 28 * u * u];
    const r = 280 / 53;
    return sketch({
      scale: 5,
      alt: 'Right triangle ABC with the right angle at B on the bottom left. A is above B and AB is 28. BC is 45. D is on AC, and BD is the altitude. Circle O fits inside triangle ABD.',
      points: { B: [0, 0, -11, 12], A: [0, 28, -4, -9], C: [45, 0, 11, 12], D: [...d, 8, -9] },
      draw: (at, to) => [...to('AB', 'BC', 'AC', 'BD'), round(at, 5, [r, 28 - (28 + (28 * 28) / 53 - (28 * 45) / 53) / 2], r), on(at, 'A', 'B', '28', -15, 5), on(at, 'B', 'C', '45', 0, 20), square(at('D'), at('B'), at('C')), square(at('B'), at('A'), at('C'))],
    });
  },
  's-2001-kite': () => {
    const [long, short] = [4 * Math.sqrt(3), 4];
    const x = long * Math.cos(Math.PI / 6);
    const y = long / 2;
    return sketch({
      scale: 26,
      alt: 'Kite ABCD with A on the left, where the angle is 60 degrees, B on top, C on the right, where the angle is 120 degrees, and D on the bottom.',
      points: { A: [0, 0, -12, 5], B: [x, y, 0, -10], C: [x + short / 2, 0, 12, 5], D: [x, -y, 0, 20] },
      draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA'), ticks(at('A'), at('B')), ticks(at('A'), at('D')), ticks(at('B'), at('C'), 2), ticks(at('C'), at('D'), 2), measure('60°', at('A'), 30, 5), measure('120°', at('C'), -24, 5)],
    });
  },
  's-2001-chords': () => {
    // E is (0, 0). The chords cross at 70 degrees.
    const [u, v] = [polar(1, 25), polar(1, 135)];
    const go = (d, k) => [d[0] * k, d[1] * k];
    const center = solve2(u, 2, v, -0.5);
    const r = Math.hypot(6 * u[0] - center[0], 6 * u[1] - center[1]);
    return sketch({
      scale: 24, pad: 24,
      alt: 'A circle with chords AC and BD that cross at E. A is on the right, B is at the top left, C is at the lower left and D is at the lower right.',
      points: { A: beside(go(u, 6), center), C: beside(go(u, -2), center), B: beside(go(v, 3), center), D: beside(go(v, -4), center, 16), E: [0, 0, 2, -9], L: [center[0] - r, center[1]], R: [center[0] + r, center[1]], T: [center[0], center[1] + r], U: [center[0], center[1] - r] },
      draw: (at, to) => [round(at, 24, center, r), ...to('AC', 'BD')],
    });
  },
  's-2001-height': () => {
    const [x, y] = [47.6 * Math.cos((27 * Math.PI) / 180), 47.6 * Math.sin((27 * Math.PI) / 180)];
    const c = x + y / Math.tan((56 * Math.PI) / 180);
    return sketch({
      scale: 4.2,
      alt: 'Triangle ABC with AC across the top and B below it. Angle A is 27 degrees, angle C is 56 degrees and AB is 47.6. BD meets AC at a right angle at D.',
      points: { A: [0, 0, -11, 2], C: [c, 0, 11, 2], D: [x, 0, 0, -9], B: [x, -y, 0, 21] },
      draw: (at, to) => [...to('AC', 'AB', 'BC', 'BD'), square(at('D'), at('A'), at('B')), on(at, 'A', 'B', '47.6', -14, 16), measure('27°', at('A'), 44, 16), measure('56°', at('C'), -25, 19)],
    });
  },
  's-2000-medians': () => sketch({
    scale: 21,
    alt: 'Triangle ABC with A on the left, B on top and C on the right. E is on AB and D is on AC. Medians BD and CE cross at right angles.',
    points: (() => {
      const [c, s] = [Math.cos(0.5), Math.sin(0.5)];
      const turn = ([x, y]) => [x * c - y * s, x * s + y * c];
      const [B, C, D, E] = [[0, 16 / 3], [8, 0], [0, -8 / 3], [-4, 0]].map(([x, y]) => turn([x, y]));
      const A = [2 * D[0] - C[0], 2 * D[1] - C[1]];
      // Turn it so that AC is flat.
      const t = -Math.atan2(C[1] - A[1], C[0] - A[0]);
      const flat = ([x, y]) => [(x - A[0]) * Math.cos(t) - (y - A[1]) * Math.sin(t), (x - A[0]) * Math.sin(t) + (y - A[1]) * Math.cos(t)];
      return { A: [0, 0, -11, 12], B: [...flat(B), 0, -10], C: [...flat(C), 11, 12], D: [...flat(D), 0, 20], E: [...flat(E), -11, -3], G: flat([0, 0]) };
    })(),
    draw: (at, to) => [...to('AB', 'BC', 'AC', 'BD', 'CE'), square(at('G'), at('B'), at('C'))],
  }),
  's-2000-parallel': () => sketch({
    scale: 105,
    alt: 'AB is flat on the bottom. C and D are above it, with CD parallel to AB and D to the left of C. AC, BC and BD are drawn. Angle ACB is 90 degrees.',
    points: { A: [0, 0, -11, 12], B: [2, 0, 11, 12], C: [1, 1, 6, -9], D: [2 - Math.sqrt(3), 1, -6, -9] },
    draw: (at, to) => [...to('AB', 'CD', 'AC', 'BC', 'BD'), square(at('C'), at('A'), at('B'))],
  }),
  's-2000-bisectors': () => {
    const t = (40 * Math.PI) / 180; // half of angle ABD, with angle C = 50 and angle A = 80
    const a = (angle, r) => [r * Math.cos(angle), r * Math.sin(angle)];
    const A = a(Math.PI - 0 - (130 * Math.PI) / 180, 5);
    return sketch({
      scale: 24,
      alt: 'D, B and C are on a line with B in the middle. A is above the line. E is on the upper left. AB and AC are drawn. CE cuts angle ACB in half and BE cuts angle ABD in half.',
      points: (() => {
        const meet = (p, d, q, e) => { const k = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / (d[0] * e[1] - d[1] * e[0]); return [p[0] + k * d[0], p[1] + k * d[1]]; };
        const C = [2 * A[0], 0];
        const E = meet([0, 0], a(Math.PI / 180 * 115, 1), C, a(Math.PI / 180 * 155, 1));
        return { D: [-4, 0, -12, 5], B: [0, 0, 0, 20], C: [...C, 12, 8], A: [...A, 4, -10], E: [...E, -6, -9] };
      })(),
      draw: (at, to) => [...to('DC', 'AB', 'AC', 'BE', 'CE'), measure('80°', at('A'), 1, 36)],
    });
  },
  's-1999-tangents': () => {
    const flat = Math.sqrt(400 - 36);
    const [o, p] = [[0, 3], [flat, 9]].map(([x, r]) => [x, -r]);
    const way = Math.atan2(p[1] - o[1], p[0] - o[0]);
    const lean = Math.acos(12 / 20);
    const A = [o[0] + 3 * Math.cos(way + lean), o[1] + 3 * Math.sin(way + lean)];
    const B = [p[0] - 9 * Math.cos(way + lean), p[1] - 9 * Math.sin(way + lean)];
    return sketch({
      scale: 8.4, pad: 22,
      alt: 'A small circle with radius 3 on the left and a large circle with radius 9 on the right. CD touches the top of both circles. AB crosses between them, and touches the small circle at A and the large circle at B. AB is 16.',
      points: { C: [0, 0, 0, -9], D: [flat, 0, 0, -9], A: [...A, 9, -2], B: [...B, 3, 18], L: [-3, -3], R: [flat + 9, -9], U: [flat, -18] },
      draw: (at, to) => [round(at, 8.4, o, 3), round(at, 8.4, p, 9), ...to('CD', 'AB'), line(at(o), at([-3, -3]), 'mm-dashed'), line(at(p), at([flat + 9, -9]), 'mm-dashed'), measure('3', at([-1.5, -3]), 0, -3), measure('9', at([flat + 4.5, -9]), 0, -5), on(at, 'A', 'B', '16', -10, 12)],
    });
  },
  's-1999-altitude': () => sketch({
    scale: 2.6,
    alt: 'A right triangle with its right angle at the top left. One leg is 25 and the other is x. The height to the hypotenuse cuts off a piece of 7 next to the leg of 25.',
    points: { A: [0, 0], B: [(25 * 25) / 7, 0], C: [7, 24], D: [7, 0] },
    draw: (at, to) => [...to('AB', 'BC', 'CA', 'CD'), square(at('D'), at('B'), at('C')), square(at('C'), at('A'), at('B')), on(at, 'A', 'C', '25', -14, 0), on(at, 'B', 'C', 'x', 4, -9), on(at, 'A', 'D', '7', 0, 18)],
  }),
  's-1999-octagon': () => {
    const k = 1 + Math.SQRT2;
    return sketch({
      scale: 72,
      alt: 'Regular octagon ABCDEFGH. H and G are on top, A is at the upper left, B is below it, C and D are on the bottom, E is at the lower right and F is above it. AB is 8, and diagonal AF is drawn.',
      points: { A: [0, k - Math.SQRT1_2, -12, 2], B: [0, Math.SQRT1_2, -12, 10], C: [Math.SQRT1_2, 0, -3, 20], D: [Math.SQRT1_2 + 1, 0, 3, 20], E: [k, Math.SQRT1_2, 12, 10], F: [k, k - Math.SQRT1_2, 12, 2], G: [Math.SQRT1_2 + 1, k, 4, -9], H: [Math.SQRT1_2, k, -4, -9] },
      draw: (at, to) => [...to('AB', 'BC', 'CD', 'DE', 'EF', 'FG', 'GH', 'HA', 'AF'), on(at, 'A', 'B', '8', 10, 5)],
    });
  },
  's-1998-segments': () => sketch({
    scale: 13.5,
    alt: 'Right triangle PQR with the right angle at Q. Four lines parallel to PQ go from the points that cut QR into 5 equal parts to PR. PQ is 12.',
    points: { Q: [0, 0, -11, 12], P: [0, 12, -11, -2], R: [17, 0, 12, 10] },
    draw: (at, to) => [...to('PQ', 'QR', 'PR'), ...[1, 2, 3, 4].map((k) => line(at([3.4 * k, 0]), at([3.4 * k, 12 - 2.4 * k]))), square(at('Q'), at('P'), at('R')), on(at, 'P', 'Q', '12', -14, 5)],
  }),
  's-1998-median-54': () => trapezoid(32, 54, 'ABCD'),
  's-1998-median-35': () => trapezoid(35, 17, 'BCDA'),
  's-1998-hexagon': () => {
    const step = (p, length, degrees) => { const d = polar(length, degrees); return [p[0] + d[0], p[1] + d[1]]; };
    // Angles: B 90, D F J K 138, H 78. B is at the bottom left, D above it and K to its right.
    const B = [0, 0];
    const D = [0, 3];
    const F = step(D, 2.4, 48);
    const K = [3.2, 0];
    const J = step(K, 1.6, 42);
    const P = (() => { // where DF and JH meet
      const [u, v] = [polar(1, 48), polar(1, 84)];
      const k = ((J[0] - D[0]) * v[1] - (J[1] - D[1]) * v[0]) / (u[0] * v[1] - u[1] * v[0]);
      return [D[0] + k * u[0], D[1] + k * u[1]];
    })();
    const [u, v] = [polar(1, 6), polar(1, 84)];
    const k = ((J[0] - F[0]) * v[1] - (J[1] - F[1]) * v[0]) / (u[0] * v[1] - u[1] * v[0]);
    const H = [F[0] + k * u[0], F[1] + k * u[1]];
    return sketch({
      scale: 33,
      alt: 'Hexagon BDFHJK with a right angle at B. DF and JH are extended past F and H until they meet above the hexagon at P, where the angle is 36 degrees.',
      points: { B: [...B, -11, 12], D: [...D, -12, 2], F: [...F, -8, -8], H: [...H, 13, 4], J: [...J, 12, 10], K: [...K, 6, 20], P: [...P, 2, -10] },
      draw: (at, to) => [...to('BD', 'DF', 'FH', 'HJ', 'JK', 'KB'), line(at('F'), at('P'), 'mm-dashed'), line(at('H'), at('P'), 'mm-dashed'), square(at('B'), at('D'), at('K')), measure('36°', at('P'), -25, 66)],
    });
  },
};
