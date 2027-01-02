// The diagrams for the older Meet 5 papers (before 2021), named o5-year-points. Each is drawn to scale from
// the numbers in its problem. No DOM.
import { f, line, label, dot, svg, sketch, measure, square, on, round, polar, arrow, oval, crossing, shape } from './draw.js';

const rad = (degrees) => (degrees * Math.PI) / 180;
const angle = (cosine) => (Math.acos(cosine) * 180) / Math.PI;
const dashed = (at, ...names) => names.map((name) => line(at(name[0]), at(name[1]), 'mm-dashed'));
/** A line with an arrowhead at both ends. */
const endless = (a, b) => line(a, b) + arrow(a, b) + arrow(b, a);
/** The point that is `t` of the way from a to b, past b when t is more than 1. */
const along = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** A point turned around (0, 0), with its label `out` pixels away from the point `from`. */
const turned = ([x, y], degrees) => [x * Math.cos(rad(degrees)) - y * Math.sin(rad(degrees)), x * Math.sin(rad(degrees)) + y * Math.cos(rad(degrees))];
const named = (point, from, out = 14) => {
  const long = Math.hypot(point[0] - from[0], point[1] - from[1]) || 1;
  return [...point, (out * (point[0] - from[0])) / long, 6 - (out * (point[1] - from[1])) / long];
};
/** Points that are [x, y] before the turn, each with its label pointing away from `from`. */
const turnAll = (points, degrees, from) => Object.fromEntries(Object.entries(points)
  .map(([name, p]) => [name, named(turned(p, degrees), turned(from, degrees))]));
/** A smooth line through [x, y] points, in the problem's units. */
const curve = (at, points) => `<path class="mm-line" fill="none" d="M${points.map((p) => at(p).map(f).join(' ')).join('L')}"/>`;
const steps = (from, to, fn, count = 40) => Array.from({ length: count + 1 }, (_, i) => fn(from + ((to - from) * i) / count));

/** A circle with its center at `center`. `rim` has the angles, in degrees, of the points that are on it. */
const circle = ({ r = 1, scale = 95 / r, center = [0, 0], rim = {}, more = {}, alt, draw, pad }) => sketch({
  scale,
  alt,
  pad,
  points: {
    low: [center[0] - r, center[1] - r],
    high: [center[0] + r, center[1] + r],
    ...Object.fromEntries(Object.entries(rim).map(([name, degrees]) => [name, polar(r, degrees, 15)])),
    ...more,
  },
  draw: (at, to) => [round(at, scale, center, r), ...draw(at, to, scale)],
});
const spot = (r, degrees) => polar(r, degrees);

export default {
  'o5-1989-3': () => circle({
    alt: 'Points S, T, V and R are on a circle, in that order. Lines join them into a quadrilateral, and another line joins R to T.',
    rim: { R: 130, S: 90, T: 25, V: 280 },
    draw: (at, to) => to('RS', 'ST', 'TV', 'VR', 'RT'),
  }),
  'o5-1990-3': () => {
    const rim = { A: 155, B: 195, C: 227, D: 307, E: 47 };
    const P = crossing(spot(1, 155), spot(1, 307), spot(1, 195), spot(1, 47));
    return circle({
      alt: 'A circle with center O and diameter CE. Chords AD and BE cross at P, on the left of O. Lines join E to D and C to D. Arc AB is marked 40 degrees.',
      rim,
      more: { P: [...P, 0, -10], O: [0, 0, 13, 16] },
      pad: 46,
      draw: (at, to) => [...to('AD', 'BE', 'CE', 'ED', 'CD'), measure('40°', at(spot(1, 175)), -22, 5)],
    });
  },
  'o5-1990-5': () => {
    const B = -3 * Math.sqrt(7);
    return circle({
      r: 2 * Math.sqrt(7),
      scale: 15,
      center: [-3.5, B / 2],
      alt: 'A circle with diameter AB and center O. A level line goes through A, C and P, with A and C on the circle and P outside it on the right. PB touches the circle at B, straight below C.',
      more: { A: [-7, 0, -8, -9], C: [0, 0, 8, -9], P: [9, 0, 6, -10], B: [0, B, 10, 18], O: [-3.5, B / 2, 12, -5] },
      draw: (at, to) => to('AP', 'PB', 'AB', 'BC'),
    });
  },
  'o5-1992-3': () => circle({
    alt: 'A circle with center E. Diameter DC goes straight down from D. Tangent line DA goes to the right from D. Chord DB goes down to the right.',
    rim: { D: 90, C: 270, B: 20 },
    more: { E: [0, 0, -13, 5], A: [1.3, 1, 0, -10] },
    draw: (at, to) => [...to('DC', 'DB'), line(at('D'), at([1.6, 1])), arrow(at('D'), at([1.6, 1]))],
  }),
  'o5-1992-4': () => {
    const [A, B, D, E] = [130, 180, 220, 270].map((degrees) => spot(1, degrees));
    return circle({
      alt: 'A circle with center C. Two parallel lines cut it, one at A and E, and the other at B and D, farther from the center.',
      rim: {},
      more: { A: [...A, 8, -12], B: [...B, -16, 2], D: [...D, -14, 14], E: [...E, 14, 16], C: [0, 0, 13, 4] },
      draw: (at) => [endless(at(along(A, E, -0.2)), at(along(A, E, 1.2))), endless(at(along(B, D, -0.7)), at(along(B, D, 1.7)))],
    });
  },
  'o5-1992-5': () => {
    const h = 5 / Math.sqrt(2);
    const place = (degrees) => [h * Math.cos(rad(degrees)), h + 1.1 * Math.sin(rad(degrees))];
    const [A, B] = [place(255), place(165)];
    return circle({
      r: 5,
      scale: 24,
      alt: 'Plane E cuts sphere S in a circle with center M. A and B are on that circle, and C is the middle of AB. P, the center of the sphere, is straight below M. Lines join A, B and C to M, and C to P.',
      more: {
        corner: [-6.2, 2], top: [7, 5.1], M: [0, h, 13, -2], P: [0, 0, 12, 8], A: [...A, -2, 19], B: [...B, -4, -8],
        C: [...along(A, B, 0.5), -12, 2], S: [3.5, -3.57, 14, 12], E: [5.9, 4.5],
      },
      draw: (at, to, scale) => [line(at([-6.2, 2]), at([5.4, 2])), line(at([5.4, 2]), at([7, 5.1])), line(at([7, 5.1]), at([-4.6, 5.1])), line(at([-4.6, 5.1]), at([-6.2, 2])),
        oval(at, scale, [0, h], h, 1.1), ...to('AB', 'AM', 'BM'), ...dashed(at, 'MP', 'CP', 'CM'), label('E', at([5.9, 4.5]), 0, 4)],
    });
  },
  'o5-1993-4': () => circle({
    r: 5,
    scale: 17,
    center: [10, 5],
    alt: 'Square ABCD with A at the top left and B at the top right. Side BC is a diameter of a circle with center P. Line AP crosses the circle at Q.',
    more: { A: [0, 10, -12, -4], B: [10, 10, 6, -10], C: [10, 0, 6, 20], D: [0, 0, -12, 14], P: [10, 5, 13, 5], Q: [10 - Math.sqrt(20), 5 + Math.sqrt(5), -5, -10] },
    draw: (at, to) => to('AB', 'BC', 'CD', 'DA', 'AP'),
  }),
  'o5-1993-5': () => {
    const [D, B, A, G] = [90, 32, 212, 194].map((degrees) => spot(1, degrees));
    const E = crossing(D, G, B, A);
    return circle({
      alt: 'A circle with center O. Line HC touches it at D, at the top. From E, outside on the lower left, one line goes through G to D, and another goes through A, O and B to C.',
      rim: {},
      more: {
        D: [...D, 0, -10], G: [...G, -15, 2], B: [...B, 15, 10], A: [...A, 12, 14], E: [...E, -12, 12], C: [...crossing(A, B, [0, 1], [1, 1]), 10, -8],
        O: [0, 0, 8, 17], H: [-1, 1, 0, -10],
      },
      draw: (at, to) => [...to('EC', 'ED', 'DC'), line(at('D'), at([-1.25, 1])), arrow(at('D'), at([-1.25, 1]))],
    });
  },
  'o5-1994-3': () => {
    const top = 3 * Math.sqrt(3);
    const plane = (at, y, name) => {
      const corners = [[-8.6, y - 1.3], [7.4, y - 1.3], [8.8, y + 1.3], [-7.2, y + 1.3]].map(at);
      return corners.map((p, i) => line(p, corners[(i + 1) % 4])).join('') + label(name, corners[2], -16, 15);
    };
    return circle({
      r: 6,
      scale: 17,
      alt: 'A sphere with center O. Level plane F cuts it through O, in a circle with diameter CD. Level plane E is above it and cuts a smaller circle with diameter AB. C is below A on the left, and D is below B on the right.',
      more: { left: [-8.6, 0], right: [8.8, 0], A: [-3, top, -12, -6], B: [3, top, 12, -6], C: [-6, 0, -12, -3], D: [6, 0, 11, 17], O: [0, 0, 0, 17] },
      draw: (at, to, scale) => [plane(at, top, 'E'), plane(at, 0, 'F'), oval(at, scale, [0, top], 3, 0.6), oval(at, scale, [0, 0], 6, 0.8), ...dashed(at, 'AB', 'CD')],
    });
  },
  'o5-1994-4': () => {
    const arc = (at, scale, from, to, large, cls) => `<path class="${cls}" fill="none" d="M${at(spot(8, from)).map(f).join(' ')}A${8 * scale} ${8 * scale} 0 ${large} 0 ${at(spot(8, to)).map(f).join(' ')}"/>`;
    return sketch({
      scale: 10,
      alt: 'Segments AB and AC touch a circle at B and C. The large arc from B to C, on the far side from A, is drawn solid. The center is O and the radius is 8.',
      points: { low: [8, -8], high: [8, 8], A: [-16, 0, -13, 5], B: [...spot(8, 120), -4, -11], C: [...spot(8, 240), -4, 21], O: [0, 0, 12, 6] },
      draw: (at, to) => [...to('AB', 'AC'), arc(at, 10, 240, 120, 1, 'mm-line'), arc(at, 10, 120, 240, 0, 'mm-dashed'), ...dashed(at, 'OB'), on(at, 'O', 'B', '8', 13, 2)],
    });
  },
  'o5-1994-5': () => {
    const r = 136 / 15;
    const at60 = angle(8 / 17);
    return circle({
      r,
      scale: 10,
      alt: 'Lines CA and CB touch a circle at A and B. Chord AB joins the two points. C is outside the circle on the right.',
      rim: { A: at60, B: -at60 },
      more: { C: [289 / 15, 0, 13, 5] },
      draw: (at, to) => [...to('AC', 'BC', 'AB'), on(at, 'A', 'C', '17', 8, -6), on(at, 'B', 'C', '17', 8, 18), on(at, 'A', 'B', '16', -14, 5)],
    });
  },
  'o5-1994-conic': () => sketch({
    scale: 16,
    alt: 'A graph of a hyperbola that opens left and right, with its center at the origin. The curve crosses the x-axis at 3 and negative 3. The foci F are at 5 and negative 5.',
    points: { low: [-9, -9], high: [9, 9], f: [-5, 0], g: [5, 0] },
    draw: (at) => {
      const branch = (side) => curve(at, steps(-9, 9, (y) => [side * 3 * Math.sqrt(1 + (y * y) / 16), y]));
      const marks = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map((n) => line([at([n, 0])[0], at([0, 0])[1] - 4], [at([n, 0])[0], at([0, 0])[1] + 4], 'mm-thin')
        + line([at([0, 0])[0] - 4, at([0, n])[1]], [at([0, 0])[0] + 4, at([0, n])[1]], 'mm-thin'));
      return [line(at([-9, 0]), at([9, 0]), 'mm-thin'), line(at([0, -9]), at([0, 9]), 'mm-thin'), ...marks, branch(1), branch(-1), dot(at('f')), dot(at('g')),
        measure('5', at('g'), 3, 20), measure('−5', at('f'), -6, 20), measure('3', at([3, 0]), -9, 20), measure('−3', at([-3, 0]), 7, 20), label('F', at('g'), 4, -9), label('F', at('f'), -4, -9)];
    },
  }),
  'o5-1995-4': () => {
    const G = spot(7, angle(-1 / 7));
    const A = spot(7, angle(7 / 25));
    return circle({
      r: 7,
      scale: 11,
      alt: 'A circle with center P. Line PB goes right through C and E, where E is on the circle and B is outside. BA touches the circle at A. Chord GD goes through C.',
      more: { P: [0, 0, -13, 5], C: [3, 0, 12, -6], E: [7, 0, 10, 19], B: [25, 0, 13, 5], A: [...A, 4, -11], G: [...G, -6, -11], D: [...along(G, [3, 0], 13 / 8), 8, 18] },
      draw: (at, to) => [...to('PB', 'AB', 'GD'), on(at, 'G', 'C', '8', -10, 2), on(at, 'C', 'D', '5', -10, 8), on(at, 'E', 'B', '18', 0, 19), on(at, 'A', 'B', '24', 4, -8)],
    });
  },
  'o5-1995-arch': () => sketch({
    scale: 14,
    alt: 'A pointed arch on a level base. Each side is an arc, and the two sides meet at the top. A dashed line of height h goes from the top down to the middle of the base.',
    points: { A: [0, 0], B: [12, 0], top: [6, 6 * Math.sqrt(3)], M: [6, 0] },
    draw: (at, to) => [...to('AB'), line(at('top'), at('M'), 'mm-dashed'), square(at('M'), at('B'), at('top')), measure('h', at([6, 5]), 12, 4),
      curve(at, steps(0, 60, (d) => spot(12, d))), curve(at, steps(120, 180, (d) => [12 + spot(12, d)[0], spot(12, d)[1]]))],
  }),
  'o5-1996-3': () => circle({
    alt: 'Points A, C and B are on a circle. Chords BA and BC are drawn. Arc AC is 2x, arc BC is x, and arc AB is 3x.',
    rim: { A: 110, B: 290, C: 350 },
    draw: (at, to) => [...to('AB', 'BC'), measure('2x', at(spot(1, 50)), 14, -2), measure('x', at(spot(1, 320)), 13, 10), measure('3x', at(spot(1, 200)), -16, 8)],
  }),
  'o5-1996-4': () => circle({
    r: 4,
    scale: 21,
    alt: 'A circle with center Q. Right triangle XQY has its right angle at Q. Side QX crosses the circle at B. Side XY touches the circle at R. QY is 5.',
    more: { Q: [0, 0, -12, 14], X: [0, 20 / 3, 0, -10], Y: [5, 0, 14, 5], B: [0, 4, -13, -5], R: [...spot(4, angle(4 / 5)), 14, -2] },
    draw: (at, to) => [...to('QX', 'QY', 'XY'), square(at('Q'), at('X'), at('Y')), on(at, 'Q', 'Y', '5', 0, 19)],
  }),
  'o5-1996-5': () => {
    const long = 12 * Math.sqrt(5);
    return sketch({
      scale: 5.2,
      alt: 'Two circles touch each other. The one on the right is larger. Segment AB is below them and touches the small circle at A and the large one at B.',
      points: { low: [-12, 0], high: [long + 15, 30], A: [0, 0, 0, 21], B: [long, 0, 0, 21] },
      draw: (at, to) => [round(at, 5.2, [0, 12], 12), round(at, 5.2, [long, 15], 15), ...to('AB'), dot(at([0, 12])), dot(at([long, 15])), line(at([0, 12]), at([-12, 12]), 'mm-dashed'), line(at([long, 15]), at([long + 15, 15]), 'mm-dashed'),
        measure('12', at([-6, 12]), 0, -7), measure('15', at([long + 7.5, 15]), 0, -7)],
    });
  },
  'o5-1997-4': () => {
    const end = (r) => spot(r, 210);
    return sketch({
      scale: 7.5,
      alt: 'Two arcs with the same center, each 120 degrees. The outer radius is 25. The band between the arcs is 10 wide.',
      points: { low: [-25, -12.5], high: [3, 25], O: [0, 0] },
      draw: (at) => [curve(at, steps(90, 210, (d) => spot(25, d), 60)), curve(at, steps(90, 210, (d) => spot(15, d), 60)), line(at([0, 15]), at([0, 25])), line(at(end(15)), at(end(25))),
        line(at([0, 0]), at([0, 15]), 'mm-dashed'), line(at([0, 0]), at(end(15)), 'mm-dashed'), dot(at('O')), measure('120°', at('O'), -30, -12), measure('10', at(end(20)), 10, 18),
        line(at([2, 0]), at([2, 25]), 'mm-thin'), arrow(at([2, 0]), at([2, 25])), arrow(at([2, 25]), at([2, 0])), measure('25', at([2, 12.5]), 16, 5)],
    });
  },
  'o5-1997-5': () => {
    const touch = (x, r, side) => [x + r * Math.cos(rad(120)), side * r * Math.sin(rad(60))];
    return sketch({
      scale: 5.6,
      alt: 'Two lines start at one point and open 60 degrees. A circle of radius 6 and a larger circle of radius 18 fit between them, and both lines touch both circles.',
      points: { low: [0, -18], high: [54, 18], V: [0, 0] },
      draw: (at) => [round(at, 5.6, [12, 0], 6), round(at, 5.6, [36, 0], 18), line(at('V'), at(touch(36, 18, 1))), line(at('V'), at(touch(36, 18, -1))), dot(at([12, 0])), dot(at([36, 0])),
        line(at([12, 0]), at([18, 0]), 'mm-thin'), line(at([36, 0]), at([54, 0]), 'mm-thin'), measure('6', at([15, 0]), 0, -6), measure('18', at([45, 0]), 0, -6), measure('60°', at('V'), -17, 5)],
    });
  },
  'o5-1998-3': () => circle({
    alt: 'Quadrilateral ABCD has its corners on a circle. AB is the longest side, along the bottom. AD is 8.',
    rim: { A: 180, B: 0, C: 60, D: 120 },
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA'), on(at, 'A', 'D', '8', 11, 5)],
  }),
  'o5-1998-4': () => {
    const [q, s, r] = [25, 25 + angle(211 / 224), 25 + angle((260 - (132 / 7) ** 2) / 224)];
    return circle({
      r: 8,
      scale: 11,
      alt: 'A circle with center P. From Q, outside on the right, line QP crosses the circle at T, and another line crosses the circle at S and ends at R on the far side. PR is 8, TQ is 6 and QS is 7.',
      rim: { R: r },
      more: { P: [0, 0, 0, 20], Q: [...spot(14, q), 13, 0], T: [...spot(8, q), 10, 15], S: [...spot(8, s), -2, -10] },
      draw: (at, to) => [...to('PQ', 'QR', 'PR'), on(at, 'P', 'R', '8', -7, 15), on(at, 'T', 'Q', '6', 6, 16), on(at, 'S', 'Q', '7', 0, -8)],
    });
  },
  'o5-1998-5': () => circle({
    r: Math.sqrt(481),
    scale: 5,
    alt: 'A sphere cut by two level circles near its top. P is at the left end of the lower, larger circle. Q is at the right end of the upper, smaller one. Segment PQ joins them.',
    more: { P: [-15, 16, -14, 4], Q: [9, 20, 12, -5] },
    draw: (at, to, scale) => [oval(at, scale, [0, 20], 9, 1.1), oval(at, scale, [0, 16], 15, 1.5), ...to('PQ')],
  }),
  'o5-1999-3': () => circle({
    alt: 'A circle with center O and two diameters, DB and CA. D is at the top right and A is at the right.',
    rim: { D: 90, A: 10, C: 190, B: 270 },
    more: { O: [0, 0, -12, -6] },
    draw: (at, to) => [...to('DB', 'CA'), measure('80°', at('O'), 21, -11)],
  }),
  'o5-1999-4': () => circle({
    r: 10,
    alt: 'A circle with level diameter AB. Chord RS crosses it at M, on the right side.',
    rim: { A: 180, B: 0, R: angle(0.6), S: -angle(0.6) },
    more: { M: [6, 0, -13, -7] },
    draw: (at, to) => to('AB', 'RS'),
  }),
  'o5-1999-5': () => {
    const d = 2 / Math.sqrt(3);
    const centers = [90, 210, 330].map((degrees) => spot(d, degrees));
    return sketch({
      scale: 55,
      alt: 'Three circles of the same size, each touching the other two. A small circle fits in the gap in the middle and touches all three.',
      points: { low: [-2, -d / 2 - 1], high: [2, d + 1] },
      draw: (at) => [...centers.map((c) => round(at, 55, c, 1)), round(at, 55, [0, 0], d - 1)],
    });
  },
  'o5-2000-3': () => circle({
    alt: 'A circle with level diameter AB and center O. Chord AC goes up to the right. Radius OD goes straight down.',
    rim: { A: 180, B: 0, C: 30, D: 270 },
    more: { O: [0, 0, -12, 18] },
    draw: (at, to) => [...to('AB', 'AC', 'OD'), square(at('O'), at('B'), at('D')), measure('15°', at('A'), 84, -5)],
  }),
  'o5-2000-4': () => {
    const [M, N, Q, U, V] = [44, -36, 0, 166, 196].map((degrees) => spot(1, degrees));
    return circle({
      alt: 'From P, outside a circle on the left, two lines go through the circle and end at M and N on its right side. Q is on the circle between M and N. Lines join Q to the two points where the lines from P enter the circle.',
      rim: { M: 44, N: -36, Q: 0 },
      more: { P: [...crossing(M, U, N, V), -13, 5] },
      draw: (at, to) => [...to('PM', 'PN'), line(at(Q), at(U)), line(at(Q), at(V))],
    });
  },
  'o5-2000-5': () => {
    const [e, c] = [angle(9 / 35), angle(15 / 25)];
    const far = (degrees) => { const [x, y] = spot(6, degrees); return [35 + x, y]; };
    return sketch({
      scale: 6.3,
      alt: 'Two circles with centers A and B, apart from each other. EF touches both circles along the top. CD touches both and crosses line AB at P, between the circles.',
      points: { low: [-15, -15], high: [41, 15], A: [0, 0, -12, 5], B: [35, 0, 12, 5], P: [25, 0, 8, -9], E: [...spot(15, e), 2, -11], F: [...far(e), 6, -10], C: [...spot(15, c), -14, 14], D: [...far(180 + c), -6, 18] },
      draw: (at, to) => [round(at, 6.3, [0, 0], 15), round(at, 6.3, [35, 0], 6), ...to('AB', 'EF', 'CD')],
    });
  },
  'o5-2001-3': () => {
    const rim = { A: 55, B: -55, C: 265, D: 215, E: 145 };
    const X = crossing(spot(1, 55), spot(1, 265), spot(1, -55), spot(1, 215));
    return circle({
      alt: 'Points A, B, C, D and E are on a circle. Chords AC and DB cross at X. Chords ED and EC are drawn too.',
      rim,
      more: { X: [...X, 13, -7] },
      draw: (at, to) => to('AC', 'DB', 'ED', 'EC'),
    });
  },
  'o5-2001-5': () => {
    const Q = [12 + (8 * Math.sqrt(3) * 5) / 13, -5 + (8 * Math.sqrt(3) * 12) / 13];
    return circle({
      r: 13,
      scale: 7.5,
      alt: 'A circle with center P and diameter CD, straight up and down. Level chord AB crosses it at E. QB touches the circle at B. Line PQ crosses the circle at R. DE is 8, BE is 12 and QR is 6.',
      more: { C: [0, 13, 0, -10], D: [0, -13, 0, 21], A: [-12, -5, -13, 8], B: [12, -5, 12, 14], E: [0, -5, -12, 16], P: [0, 0, -13, 5], Q: [...Q, 12, -5], R: [...along([0, 0], Q, 13 / 19), -13, -4] },
      draw: (at, to) => [...to('CD', 'AB', 'QB', 'PQ'), square(at('E'), at('B'), at('C')), on(at, 'D', 'E', '8', 11, 5), on(at, 'E', 'B', '12', 0, -6), on(at, 'R', 'Q', '6', -4, -8)],
    });
  },
  'o5-2002-3': () => {
    // The circle has a radius of 5, and B is 9 from C.
    const turn = Math.atan2(5, 12) - Math.acos((169 + 25 - 81) / 130);
    const B = [5 * Math.cos(turn), 5 * Math.sin(turn)];
    return circle({
      r: 5,
      scale: 15,
      alt: 'DC touches a circle at D, at the top. From C, outside on the right, another line crosses the circle at B and ends at A on the far side.',
      rim: { D: 90 },
      more: { C: [12, 5, 13, 0], B: [...B, 13, 13], A: [...along([12, 5], B, 16 / 9), -8, 18] },
      draw: (at, to) => [...to('DC', 'CA'), on(at, 'A', 'B', '7', -2, -8), on(at, 'B', 'C', '9', 4, 17)],
    });
  },
  'o5-2002-4': () => {
    const d = angle(7 / 25);
    return sketch({
      scale: 7.5,
      alt: 'Two circles with centers A and D. The one with center A is larger. Line AD crosses the large circle at B and the small one at C. QP touches both circles along the top.',
      points: { low: [-12, -12], high: [30, 12], A: [0, 0, -12, 5], D: [25, 0, 12, 5], B: [12, 0, 11, 17], C: [20, 0, -11, 17], Q: [...spot(12, d), 2, -11], P: [25 + spot(5, d)[0], spot(5, d)[1], 6, -10] },
      draw: (at, to) => [round(at, 7.5, [0, 0], 12), round(at, 7.5, [25, 0], 5), ...to('AD', 'QP'), on(at, 'A', 'B', '12', 0, -7), on(at, 'B', 'C', '8', 0, -7), on(at, 'C', 'D', '5', 2, -7)],
    });
  },
  'o5-2002-5': () => circle({
    r: 7.5,
    scale: 10.5,
    center: [7.5, 15],
    alt: 'Upright lines AB and PL are parallel, and a circle touches both. Line AP touches the circle at C, at its lower right. Line BC crosses the circle at T, near the top left.',
    more: { A: [0, 0, -12, 12], B: [0, 25, -12, 0], C: [12, 9, 4, 20], T: [3, 21, -12, 9], P: [15, 11.25, 13, 8], L: [15, 24, 13, 5], end: [18.6, 13.95] },
    draw: (at, to) => [...to('AB', 'BC', 'LP'), line(at('A'), at('end')), line(at('P'), at([15, 6])), square(at('C'), at('B'), at('A'))],
  }),
  'o5-2003-3': () => {
    const [D, B, C] = [69, 215, 283].map((degrees) => spot(1, degrees));
    const A = crossing(D, B, C, [C[0] + C[1], C[1] - C[0]]);
    return circle({
      alt: 'From A, outside a circle on the lower left, one line crosses the circle at B and ends at D on the far side. Another line touches the circle at C.',
      rim: { D: 69, C: 283 },
      more: { A: [...A, -12, 8], B: [...B, -14, -2] },
      draw: (at, to) => to('AD', 'AC'),
    });
  },
  'o5-2003-4': () => sketch({
    scale: 9,
    alt: 'Two circles touch each other. One has center P and radius 9, and the other has center L and radius 4. A level line touches their tops at G and N.',
    points: { low: [-9, -18], high: [18, 0], P: [0, -9, -12, 5], L: [12, -4, -12, 2], G: [0, 0, 0, -10], N: [12, 0, 0, -10] },
    draw: (at) => [round(at, 9, [0, -9], 9), round(at, 9, [12, -4], 4), line(at([-9, 0]), at([18, 0])), line(at('P'), at([spot(9, 310)[0], -9 + spot(9, 310)[1]]), 'mm-dashed'), line(at('L'), at([12 + spot(4, 330)[0], -4 + spot(4, 330)[1]]), 'mm-dashed'),
      measure('9', at([spot(4.5, 310)[0], -9 + spot(4.5, 310)[1]]), 10, 0), measure('4', at([12 + spot(2, 330)[0], -4 + spot(2, 330)[1]]), 5, -7)],
  }),
  'o5-2003-5': () => {
    const [P, B] = [[8, 0], [16, 0]];
    const D = spot(16, angle(0.6875));
    const E = along(D, P, 28 / 12);
    return sketch({
      scale: 6.3,
      alt: 'Two circles touch at B, with the larger one on the left. Level line AC goes through B. DE crosses AB at P and MN crosses BC at Q. Line EN goes through B.',
      points: {
        low: [-16, -16], high: [40, 16], A: [-16, 0, -13, 5], C: [40, 0, 13, 5], P: [...P, -11, -6], B: [...B, -12, -8], Q: [22, 0, 12, 17],
        D: [...D, 6, -9], E: [...E, -2, 20], N: [...along(E, B, 1.75), 2, -10], M: [...along(D, B, 1.75), 2, 20],
      },
      draw: (at, to) => [round(at, 6.3, [0, 0], 16), round(at, 6.3, [28, 0], 12), ...to('AC', 'DE', 'EN', 'MN')],
    });
  },
  'o5-2003-bars': () => {
    const counts = [2, 4, 7, 6, 3, 2];
    const [x, y] = [(n) => 40 + n * 42, (n) => 190 - n * 21];
    return svg(310, 236, `A histogram of points scored. The games are ${counts.map((n, i) => `${n} from ${40 + i * 10} to ${50 + i * 10}`).join(', ')}.`, [
      ...Array.from({ length: 9 }, (_, n) => line([x(0), y(n)], [x(6), y(n)], 'mm-thin') + measure(String(n), [x(0), y(n)], -12, 5)),
      ...counts.map((n, i) => shape('mm-fill', [x(i), y(0)], [x(i), y(n)], [x(i + 1), y(n)], [x(i + 1), y(0)])
        + line([x(i), y(0)], [x(i), y(n)]) + line([x(i), y(n)], [x(i + 1), y(n)]) + line([x(i + 1), y(n)], [x(i + 1), y(0)])),
      line([x(0), y(0)], [x(6), y(0)]), ...Array.from({ length: 7 }, (_, i) => measure(String(40 + 10 * i), [x(i), y(0)], 0, 18)), measure('Points in a game', [x(3), y(0)], 0, 38),
    ]);
  },
  'o5-2004-4': () => circle({
    r: 25.5,
    scale: 5,
    alt: 'Two circles with the same center, one a little larger. The large one is the flange wheel and the small one is the main wheel, with radius R. Chord AB of the large circle touches the small one at C, at the bottom. CD goes down from C to the large circle.',
    more: { A: [-12, -22.5, -14, 12], B: [12, -22.5, 14, 12], C: [0, -22.5, 0, -8], D: [0, -25.5, 0, 20], O: [0, 0] },
    draw: (at, to, scale) => [round(at, scale, [0, 0], 22.5), ...to('AB', 'CD'), dot(at('O')), line(at('O'), at(spot(22.5, 320)), 'mm-dashed'), measure('R', at(spot(11, 320)), 10, -4),
      measure('main wheel', at([0, 14]), 0, 0), measure('flange wheel', at([0, 25.5]), 0, -9)],
  }),
  'o5-2004-5': () => circle({
    alt: 'Quadrilateral ABCD has its corners on a circle. AB is on top and is 10. Arc AB is 90 degrees, and arc AD is 120 degrees.',
    rim: { A: 135, B: 45, C: 285, D: 255 },
    pad: 50,
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA'), on(at, 'A', 'B', '10', 0, 18), measure('90°', at(spot(1, 90)), 0, -9), measure('120°', at(spot(1, 195)), -24, 5)],
  }),
  'o5-2005-4': () => {
    // A at the origin with E 10 below it. B is 5 from A and 5.4 from E.
    const a = angle((25 + 100 - 5.4 ** 2) / 100);
    const [B, C, E, G] = [spot(5, a - 90), spot(8, a - 90), [0, -10], [0, -4]];
    const F = along(B, E, 8.4 / 5.4);
    const D = along(F, C, 4.2 / 6.05);
    const q = (p) => p[0] ** 2 + p[1] ** 2;
    const middle = crossing(along(B, C, 0.5), [(B[0] + C[0]) / 2 + C[1] - B[1], (B[1] + C[1]) / 2 - C[0] + B[0]], [0, -7], [1, -7]);
    const r = Math.sqrt(q([middle[0] - B[0], middle[1] - B[1]]));
    return circle({
      r,
      scale: 24,
      center: middle,
      alt: 'From A, above a circle, one line goes down through G to E and another goes through B to C. From F, below the circle, one line goes up through E to B and another goes through D to C. AG is 4, AB is 5, BC is 3, BE is 5.4, FE is 3 and FD is 4.2.',
      more: { A: [0, 0, -10, -5], B: [...B, 10, -8], C: [...C, 14, 5], D: [...D, 13, 12], E: [...E, -9, 18], F: [...F, -8, 18], G: [...G, -10, -7] },
      draw: (at, to) => [...to('AE', 'AC', 'FB', 'FC'), on(at, 'A', 'G', '4', -9, 5), on(at, 'A', 'B', '5', 10, -2), on(at, 'B', 'C', '3', 21, 2), on(at, 'E', 'B', '5.4', 18, 8), on(at, 'F', 'E', '3', -10, 2), on(at, 'F', 'D', '4.2', 17, 8)],
    });
  },
  'o5-2005-5': () => {
    const rim = { A: 75, C: 45, D: 200, B: 255 };
    const [A, C, D, B] = Object.values(rim).map((degrees) => spot(1, degrees));
    return circle({
      alt: 'A circle with center O and diameter AB. Chord DC crosses AB at F. Lines OC and CB are drawn. Line CB goes on to E, outside the circle at the bottom left, and ED touches the circle at D.',
      rim: { A: 75, C: 45, D: 200 },
      more: { B: [...B, 15, 15], O: [0, 0, 13, 8], F: [...crossing(A, B, C, D), -11, -7], E: [...crossing(C, B, D, [D[0] + D[1], D[1] - D[0]]), -6, 19] },
      draw: (at, to) => to('AB', 'CD', 'CE', 'DE', 'OC'),
    });
  },
  'o5-2005-face': () => sketch({
    scale: 36,
    alt: 'A square graph from negative 3 to 3 each way. One hyperbola opens left and right and another opens up and down. A circle in the middle touches all four branches. A parabola starts at the center of the circle, opens down, and meets the first hyperbola at the bottom of the graph.',
    points: { low: [-3, -3], high: [3, 3] },
    draw: (at) => {
      const box = [[-3, -3], [3, -3], [3, 3], [-3, 3]].map(at);
      const high = 3 * Math.sqrt(5) / 2;
      const branch = (side) => steps(-Math.min(3, high), Math.min(3, high), (y) => [side * 2 * Math.sqrt(1 + (y * y) / 9), y]);
      const end = Math.sqrt(8);
      return [...box.map((p, i) => line(p, box[(i + 1) % 4], 'mm-thin')), round(at, 36, [0, 0], 2), ...[1, -1].map((side) => curve(at, branch(side))),
        ...[1, -1].map((side) => curve(at, branch(side).map(([x, y]) => [y, x]))), curve(at, steps(-end, end, (x) => [x, (-3 * x * x) / 8])),
        measure('−3', at([-3, -3]), 0, 18), measure('3', at([3, -3]), 0, 18), measure('3', at([-3, 3]), -12, 5), measure('−3', at([-3, -3]), -14, 2)];
    },
  }),
  'o5-2006-3': () => {
    const center = [-2.5, (-1 + 2.5 * Math.cos(rad(70))) / Math.sin(rad(70))];
    const r = Math.hypot(5.5, center[1]);
    return circle({
      r,
      scale: 17,
      center,
      alt: 'Chords AB and CD cross inside a circle. The parts of AB are x + 5 and x. The parts of CD are x + 1 and 2x.',
      more: { A: [-8, 0, -14, 5], B: [3, 0, 14, 5], C: [...spot(4, 70), 4, -11], D: [...spot(6, 250), -4, 21], X: [0, 0] },
      draw: (at, to) => [...to('AB', 'CD'), on(at, 'A', 'X', 'x + 5', 0, -7), on(at, 'X', 'B', 'x', 4, -7), on(at, 'X', 'C', 'x + 1', -25, 2), on(at, 'X', 'D', '2x', 15, 8)],
    });
  },
  'o5-2006-4': () => {
    const points = turnAll({ A: [-8, 0], D: [0, 0], C: [12, 0], B: [12, -5] }, 35, [0, 0]);
    const small = points.B.slice(0, 2);
    return sketch({
      scale: 8.5,
      alt: 'Two circles touch each other. The larger one has center D and the smaller one has center B. Line AC starts at A on the large circle, goes through D, and touches the small circle at C. AB is drawn too.',
      points: { low: [-8, -8], high: [small[0] + 5, 9], ...points, D: [0, 0, -8, -9], A: [...points.A.slice(0, 2), -12, 12], C: [...points.C.slice(0, 2), -4, -11] },
      draw: (at, to) => [round(at, 8.5, [0, 0], 8), round(at, 8.5, small, 5), ...to('AC', 'AB')],
    });
  },
  'o5-2006-5': () => {
    const [near, far] = [6 * Math.sqrt(3), 6 * Math.sqrt(5)];
    return circle({
      r: 18,
      scale: 6,
      alt: 'Three circles with the same center and radii 6, 12 and 18. Segment BC touches the small circle and has its ends on the middle one. Segment AD touches the middle circle and has its ends on the large one. Lines AB and DC join their ends.',
      more: { ...turnAll({ A: [-far, 12], D: [far, 12], B: [-near, 6], C: [near, 6] }, 25, [0, 0]), ...{ B: [...turned([-near, 6], 25), -13, 10], C: [...turned([near, 6], 25), 2, 20] } },
      draw: (at, to, scale) => [round(at, scale, [0, 0], 12), round(at, scale, [0, 0], 6), dot(at([0, 0])), ...to('AD', 'BC', 'AB', 'DC')],
    });
  },
  'o5-2008-3': () => {
    const [E, B, C, D] = [220, 320, 60, 170].map((degrees) => spot(1, degrees));
    return circle({
      alt: 'From A, outside a circle on the left, one line crosses the circle at D and ends at C, and another crosses it at E and ends at B. Chord EC is drawn.',
      rim: { C: 60, B: 320 },
      more: { A: [...crossing(D, C, E, B), -13, 5], D: [...D, -7, -10], E: [...E, -6, 20] },
      draw: (at, to) => to('AC', 'AB', 'EC'),
    });
  },
  'o5-2008-4': () => {
    const center = [0, -3.5 / Math.sin(rad(70))];
    return circle({
      r: Math.hypot(12, center[1]),
      scale: 8,
      center,
      alt: 'Chords AB and CD cross at Q inside a circle. Q is the middle of AB, and it is nearer to C than to D.',
      more: { A: [-12, 0, -14, 5], B: [12, 0, 14, 5], Q: [0, 0, 11, 17], C: [...spot(9, 70), 4, -11], D: [...spot(16, 250), -5, 20] },
      draw: (at, to) => to('AB', 'CD'),
    });
  },
  'o5-2008-5': () => circle({
    r: 2,
    alt: 'A large circle with center E and a small circle with center P inside it. They touch at B, at the top. BC is a diameter of the large circle and goes through P and E. Level chord AD of the large circle goes through P.',
    more: { B: [0, 2, 0, -10], P: [0, 1, 11, -7], E: [0, 0, 13, 12], C: [0, -2, 0, 21], A: [-Math.sqrt(3), 1, -14, 0], D: [Math.sqrt(3), 1, 14, 0] },
    draw: (at, to, scale) => [round(at, scale, [0, 1], 1), ...to('BC', 'AD'), square(at('P'), at('A'), at('E'))],
  }),
  'o5-2009-4': () => {
    const [B, D, E, C] = [170, 232, 312, 100].map((degrees) => spot(1, degrees));
    return circle({
      alt: 'From A, outside a circle on the left, one line crosses the circle at B and ends at C, and another crosses it at D and ends at E. Chords CD and BE cross at F.',
      rim: { C: 100, E: 312 },
      more: { A: [...crossing(C, B, E, D), -13, 5], B: [...B, -12, -7], D: [...D, -8, 19], F: [...crossing(B, E, C, D), 14, -2] },
      draw: (at, to) => to('AC', 'AE', 'CD', 'BE'),
    });
  },
  'o5-2010-3': () => circle({
    alt: 'Chords AB and CD cross at T inside a circle. A and D are close together on the left, and C and B are on the right.',
    rim: { A: 150, C: -2, B: -37, D: 171 },
    more: { T: [...crossing(spot(1, 150), spot(1, -37), spot(1, -2), spot(1, 171)), 6, -11] },
    draw: (at, to) => to('AB', 'CD'),
  }),
  'o5-2011-3': () => circle({
    alt: 'Chords AC and DB cross at P inside a circle. A and D are at the top, B is at the lower left and C is at the lower right.',
    rim: { A: 110, D: 70, B: 210, C: 330 },
    more: { P: [...crossing(spot(1, 110), spot(1, 330), spot(1, 70), spot(1, 210)), 0, 24] },
    draw: (at, to) => to('AC', 'DB'),
  }),
  'o5-2011-5': () => sketch({
    scale: 7,
    alt: 'A circle touches a wall on its left and a wall below it. The walls meet at a right angle. P is on the circle near the corner, 9 from the left wall and 2 from the bottom wall.',
    points: { low: [0, 0], high: [34, 34], P: [9, 2, 11, -7] },
    draw: (at) => [line(at([0, 34]), at([0, 0])), line(at([0, 0]), at([34, 0])), round(at, 7, [17, 17], 17), line(at([0, 2]), at('P'), 'mm-dashed'), line(at([9, 0]), at('P'), 'mm-dashed'),
      measure('9', at([4.5, 2]), 0, -6), measure('2', at([9, 0]), 0, 18)],
  }),
  'o5-2012-3': () => circle({
    alt: 'Points A, B, C and D are on a circle. Chords AC and DB cross at E. Chords AB and DC are drawn too.',
    rim: { A: 190, B: 310, C: 350, D: 90 },
    more: { E: [...crossing(spot(1, 190), spot(1, 350), spot(1, 90), spot(1, 310)), -11, -8] },
    draw: (at, to) => to('AC', 'AB', 'DB', 'DC'),
  }),
  'o5-2012-4': () => {
    const x = (64 - 400 / 9 + 36) / 12;
    const A = [x, -Math.sqrt(64 - x * x)];
    const center = [10, (64 - 10 * x) / A[1]];
    const t = 222;
    const middle = turned(center, t);
    return circle({
      r: Math.hypot(6, center[1]),
      scale: 13,
      center: middle,
      alt: 'BA touches a circle at A. From B, another line crosses the circle at E and ends at C. Chord AD crosses EC at F.',
      more: { ...turnAll({ A, E: [4, 0], C: [16, 0], D: along(A, [6, 0], 29 / 20) }, t, center), B: [0, 0, 12, -3], F: [...turned([6, 0], t), 14, 10] },
      draw: (at, to) => to('BA', 'BC', 'AD'),
    });
  },
  'o5-2013-3': () => circle({
    alt: 'A circle with center O. Line AC goes through O and B, with A and B on the circle and C outside it. CD touches the circle at D. Lines join D to A, O and B.',
    rim: { D: 56 },
    more: { A: [-1, 0, -13, 5], O: [0, 0, 0, 20], B: [1, 0, 10, 19], C: [1 / Math.sin(rad(34)), 0, 13, 5] },
    draw: (at, to) => [...to('AC', 'CD', 'DA', 'DO', 'DB'), measure('34°', at('C'), -38, -5)],
  }),
  'o5-2013-5': () => {
    const T = [36 / 7, (-6 * Math.sqrt(13)) / 7];
    const center = [7.5, 3 / Math.sqrt(13)];
    return circle({
      r: Math.hypot(4.5, center[1]),
      scale: 20,
      center: turned(center, 80),
      alt: 'From P, below a circle, PT touches the circle at T on the right. PB goes up through D on the circle and ends at B at the top. Chord AT crosses PB at C.',
      more: { ...turnAll({ T, B: [12, 0], A: along(T, [7, 0], 33 / 13) }, 80, center), P: [0, 0, 0, 21], D: [...turned([3, 0], 80), -12, -7], C: [...turned([7, 0], 80), 12, -8] },
      draw: (at, to) => to('PT', 'PB', 'AT'),
    });
  },
  'o5-2014-3': () => circle({
    alt: 'Triangle ABC has its corners on a circle, with B at the top. Angle B is 70 degrees.',
    rim: { A: 200, B: 90, C: 340 },
    draw: (at, to) => [...to('AB', 'BC', 'CA'), measure('70°', at('B'), 0, 34)],
  }),
  'o5-2014-4': () => {
    const x = 213 / 26;
    const T = [x, Math.sqrt(144 - x * x)];
    const k = ((11.5 - x) ** 2 + T[1] ** 2 - 12.25) / (2 * T[1]);
    return circle({
      r: Math.hypot(3.5, k),
      scale: 17,
      center: turned([11.5, k], 75),
      alt: 'From P, below a circle, one line crosses the circle at S and ends at T on the left. Another crosses it at Q and ends at R on the right. Chord TN crosses QR at M, near R.',
      more: { ...turnAll({ T, R: [15, 0], N: along(T, [13, 0], 1.1) }, 75, [11.5, k]), P: [0, 0, 0, 21], S: [...turned([(x * 10) / 12, (T[1] * 10) / 12], 75), -6, 19], Q: [...turned([8, 0], 75), 13, 12], M: [...turned([13, 0], 75), -12, -8] },
      draw: (at, to) => to('PT', 'PR', 'TN'),
    });
  },
  'o5-2015-3': () => {
    const k = (14.5 - 17 * Math.cos(rad(45))) / Math.sin(rad(45));
    const way = (d) => [d * Math.cos(rad(45)), d * Math.sin(rad(45))];
    return circle({
      r: Math.hypot(11, k),
      scale: 8,
      center: turned([17, k], 200),
      alt: 'From Q, outside a circle at the top right, one line crosses the circle at P and ends at T on the left. Another crosses it at R and ends at S at the bottom.',
      more: { ...turnAll({ T: [28, 0], S: way(21) }, 200, [17, k]), Q: [0, 0, 12, -3], P: [...turned([6, 0], 200), 0, -11], R: [...turned(way(8), 200), 14, 10] },
      draw: (at, to) => [...to('QT', 'QS')],
    });
  },
  'o5-2015-5': () => circle({
    r: 15,
    scale: 6.5,
    alt: 'Two circles with the same center O. From A, outside them, AC touches the large circle at C and AB touches the small circle at B. Line OA crosses the large circle at D. AC is 20, AB is 24 and AD is 10.',
    rim: { C: 30 + angle(0.6) },
    more: { A: [...spot(25, 30), 13, 0], O: [0, 0, -12, 5], B: [...spot(7, 30 - angle(7 / 25)), -2, 20], D: [...spot(15, 30), -4, -10] },
    draw: (at, to, scale) => [round(at, scale, [0, 0], 7), ...to('AC', 'AB', 'OA'), on(at, 'C', 'A', '20', 2, -8), on(at, 'B', 'A', '24', 12, 12, 0.6), on(at, 'D', 'A', '10', -2, -7)],
  }),
  'o5-2016-5': () => {
    const P = [207 / 24, Math.sqrt(144 - (207 / 24) ** 2)];
    const center = [15, (144 - 15 * P[0]) / P[1]];
    return circle({
      r: Math.hypot(9, center[1]),
      scale: 10,
      center: turned(center, 15),
      alt: 'From A, outside a circle on the left, AP touches the circle at P, at the top. Another line from A crosses the circle at T and ends at Q. Chord PR crosses TQ at M.',
      more: { ...turnAll({ P, Q: [24, 0], R: along(P, [12, 0], 17 / 9) }, 15, center), A: [0, 0, -12, 10], T: [...turned([6, 0], 15), -3, 19], M: [...turned([12, 0], 15), -5, 20] },
      draw: (at, to) => to('AP', 'AQ', 'PR'),
    });
  },
  'o5-2016-team': () => {
    const c = angle(0.6);
    const D = spot(6, 180 + c);
    return sketch({
      scale: 8.5,
      alt: 'Two circles with centers A and C, apart from each other. Line AC crosses the large circle at P and the small one at Q. BD touches the top of the large circle at B and the bottom of the small one at D.',
      points: { low: [-9, -9], high: [31, 9], A: [0, 0, -12, 5], C: [25, 0, 12, 5], P: [9, 0, 10, 18], Q: [19, 0, -9, -8], B: [...spot(9, c), 6, -9], D: [25 + D[0], D[1], -6, 18] },
      draw: (at, to) => [round(at, 8.5, [0, 0], 9), round(at, 8.5, [25, 0], 6), ...to('AC', 'BD')],
    });
  },
};
