// The diagrams for the older Meet 2 papers (before 2021), named o2-year-points. Each is drawn to scale from
// the numbers in its problem. No DOM.
import { f, line, dot, sketch, measure, square, on, shape, round, polar, oval } from './draw.js';

const R3 = Math.sqrt(3);
const SHADED = 'mm-fill';
/** A curve from a to b with a radius in pixels; `large` and `sweep` are the flags of an SVG arc. */
const arc = (a, b, r, large = 0, sweep = 1) =>
  `<path class="mm-line" d="M${a.map(f).join(' ')}A${f(r)} ${f(r)} 0 ${large} ${sweep} ${b.map(f).join(' ')}"/>`;

const seven = [[0, 0], ...[0, 60, 120, 180, 240, 300].map((a) => polar(1, a))];
const rows = [0, 1, 2, 3];

export default {
  'o2-1988-3': () => sketch({
    scale: 34, pad: 16,
    alt: 'A gray ring with a round white hole. The whole ring is 6 across, and the hole has a radius of r.',
    points: { A: [-3, 3], B: [3, -4] },
    draw: (at) => [round(at, 34, [0, 0], 3, SHADED), round(at, 34, [0, 0], 3 / Math.SQRT2, 'mm-paper'),
      line(at([0, 0]), at([3 / Math.SQRT2, 0])), dot(at([0, 0])), measure('r', at([1, 0]), 0, -8),
      line(at([-3, -3.5]), at([3, -3.5]), 'mm-dashed'), measure('6 cm', at([0, -4]), 0, 8)],
  }),
  'o2-1991-3': () => sketch({
    scale: 48,
    alt: 'Parallelogram ABCD with AB at the bottom. P is the midpoint of AB. Lines go from D to P, from D to B and from C to P.',
    points: { A: [0, 0, -10, 20], B: [4, 0, 8, 22], C: [5, 2, 10, -8], D: [1, 2, -8, -10], P: [2, 0, 0, 22] },
    draw: (at, to) => to('AB', 'BC', 'CD', 'DA', 'DP', 'DB', 'CP'),
  }),
  'o2-1992-5': () => sketch({
    scale: 19, pad: 24,
    alt: 'A cone with a sphere inside that touches the base and the sides. The cone is 8 high, and its base has a radius of 6.',
    points: { A: [0, 8], B: [-6, 0], C: [6, 0], D: [0, -1.5] },
    draw: (at, to) => [oval(at, 19, [0, 0], 6, 1.3, 'mm-thin'), ...to('AB', 'AC'), round(at, 19, [0, 3], 3, 'mm-shape'),
      line(at('A'), at([0, 0]), 'mm-dashed'), line(at([0, 0]), at('C'), 'mm-dashed'), measure('8', at([0, 4.4]), -11, 0), measure('6', at([3.2, 0]), 0, 18)],
  }),
  'o2-1994-3': () => sketch({
    scale: 9, pad: 30,
    alt: 'Equilateral triangle ABC inside circle P, with its corners on the circle. The part of the circle outside the triangle is shaded. PC is 12.',
    points: { A: [...polar(12, 210), -14, 10], B: [...polar(12, 330), 14, 10], C: [0, 12, 0, -10], P: [0, 0, 0, 22], L: [-12, 0], R: [12, -12] },
    draw: (at, to) => [round(at, 9, [0, 0], 12, SHADED), shape('mm-paper', at('A'), at('B'), at('C')), ...to('PA', 'PB', 'PC'), on(at, 'P', 'C', '12', 14, 6, 0.4)],
  }),
  'o2-1994-5': () => {
    const h = 1 + Math.sqrt(7);
    const k = 3 / h;
    return sketch({
      scale: 44,
      alt: 'Rectangle ABCD with AB at the bottom. P and Q are on the top side, DC. AP and BQ slant in the same amount, and AP is 4.',
      points: { A: [0, 0, -10, 20], B: [7 * k, 0, 10, 20], C: [7 * k, h, 10, -8], D: [0, h, -10, -8], P: [2 * k, h, 0, -11], Q: [5 * k, h, 0, -11] },
      draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA', 'AP', 'BQ'), on(at, 'A', 'P', '4', -12, 2)],
    });
  },
  'o2-1995-3': () => sketch({
    scale: 34, pad: 26,
    alt: 'A shaded rectangle that is 6 wide, filled with white circles in 4 rows of 3. The circles touch each other and the sides.',
    points: { A: [0, 0], B: [6, 8] },
    draw: (at) => [shape(SHADED, at([0, 0]), at([6, 0]), at([6, 8]), at([0, 8])),
      ...[1, 3, 5].flatMap((x) => [1, 3, 5, 7].map((y) => round(at, 34, [x, y], 1, 'mm-paper'))), measure('6', at([3, 8]), 0, -8)],
  }),
  'o2-1995-5': () => sketch({
    scale: 7,
    alt: 'A pyramid with a rectangle for its base and A on top. Base edge BC is 24 and base edge CD is 18. The slanted edge AD is 25.',
    points: { B: [0, 5, -12, 6], C: [21, -3, 0, 24], D: [34, 5, 14, 6], E: [13, 13], A: [17, 29, 0, -11] },
    draw: (at, to) => [...to('BC', 'CD', 'AB', 'AC', 'AD'), ...['BE', 'ED', 'EA'].map(([p, q]) => line(at(p), at(q), 'mm-dashed')),
      on(at, 'B', 'C', '24', -4, 20), on(at, 'C', 'D', '18', 12, 14), on(at, 'A', 'D', '25', 16, -2)],
  }),
  'o2-1996-5': () => sketch({
    scale: 42,
    alt: 'A grid of streets, 3 blocks across and 4 blocks down. A is at the top left corner and C is at the bottom right corner.',
    points: { A: [0, 4, -10, -6], C: [3, 0, 12, 18] },
    draw: (at) => [...[0, 1, 2, 3].map((x) => line(at([x, 0]), at([x, 4]))), ...[0, 1, 2, 3, 4].map((y) => line(at([0, y]), at([3, y])))],
  }),
  'o2-1996-4': () => sketch({
    scale: 20, pad: 24,
    alt: 'A 10 by 10 square. A cut runs up at 45° from the bottom right corner. A small white square stands on its corner with its left corner at the midpoint of the left side and its top two sides along the cuts. The part below is shaded.',
    points: { A: [0, 0], B: [10, 10] },
    draw: (at) => [shape('mm-paper', ...[[0, 0], [10, 0], [10, 10], [0, 10]].map(at)),
      shape(SHADED, ...[[0, 0], [10, 0], [5, 5], [2.5, 2.5], [0, 5]].map(at)), shape('mm-paper', ...[[0, 5], [2.5, 2.5], [5, 5], [2.5, 7.5]].map(at)),
      measure('10', at([5, 10]), 0, -7)],
  }),
  'o2-1996-5b': () => sketch({
    scale: 34, pad: 24,
    alt: 'A cylinder with a cone taken out of it, point down. The cone’s point is at the middle of the bottom. The radius is 3, the height is 4 and the cone’s slanted side is 5.',
    points: { A: [-3, 4.6], B: [3.5, -0.6] },
    draw: (at) => [oval(at, 34, [0, 4], 3, 0.55), oval(at, 34, [0, 0], 3, 0.55), line(at([-3, 0]), at([-3, 4])), line(at([3, 0]), at([3, 4])),
      line(at([-3, 4]), at([0, 0]), 'mm-dashed'), line(at([3, 4]), at([0, 0]), 'mm-dashed'), line(at([0, 0]), at([3, 0])),
      measure('5', at([1.5, 2]), -12, 0), measure('4', at([3, 2]), 13, 6), measure('3', at([1.7, 0]), 0, -6)],
  }),
  'o2-1998-6': () => sketch({
    scale: 48,
    alt: 'Rectangle ABCE with its diagonal AC. Triangle AFE is on the left side and triangle EDC is below. Triangles ABC, AFE and EDC are shaded.',
    points: { A: [0, 3, -4, -11], B: [4, 3, 10, -8], C: [4, 0, 14, 10], E: [0, 0, -10, 20], F: [-2, 1.5, -14, 6], D: [2, -1.5, 0, 24] },
    draw: (at, to) => [shape(SHADED, at('A'), at('B'), at('C')), shape(SHADED, at('A'), at('F'), at('E')), shape(SHADED, at('E'), at('D'), at('C')),
      ...to('AE', 'EC')],
  }),
  'o2-1999-5': () => sketch({
    scale: 38, pad: 16,
    alt: 'Seven equal balls in a round can, seen from above. One is in the middle and six are around it. They touch each other, and the outer six touch the can.',
    points: { A: [-3, 3], B: [3, -3] },
    draw: (at) => [round(at, 38, [0, 0], 3), ...seven.map(([x, y]) => round(at, 38, [2 * x, 2 * y], 1, SHADED))],
  }),
  'o2-2000-3': () => sketch({
    scale: 62,
    alt: 'A number line with six evenly spaced points, A to F. A is at 1/3 and F is at 3/4.',
    points: Object.fromEntries([...'ABCDEF'].map((name, i) => [name, [i, 0, 0, 26]])),
    draw: (at) => [line(at([-0.4, 0]), at([5.4, 0])), ...[0, 1, 2, 3, 4, 5].map((x) => line(at([x, 0.12]), at([x, -0.12]))),
      measure('1/3', at('A'), 0, -14), measure('3/4', at('F'), 0, -14)],
  }),
  'o2-2000-3b': () => sketch({
    scale: 58, pad: 12,
    alt: 'A large square cut into triangles and squares. A line goes from the top left corner to the bottom right, and another from the top right corner to the bottom left. The shaded square stands on the middle of the bottom side with its top corner at the center.',
    points: { A: [0, 0], B: [4, 4] },
    draw: (at) => {
      const go = (...list) => line(at(list.slice(0, 2)), at(list.slice(2)));
      return [shape('mm-paper', ...[[0, 0], [4, 0], [4, 4], [0, 4]].map(at)), go(0, 4, 4, 0), go(4, 4, 0, 0), go(3, 1, 3, 3), go(3, 1, 4, 2),
        shape(SHADED, ...[[2, 2], [1, 1], [2, 0], [3, 1]].map(at))];
    },
  }),
  'o2-2001-3': () => sketch({
    scale: 16,
    alt: 'Right triangle AES with the right angle at E and A on top. B, C and D are evenly spaced on AE. BP, CQ and DR are parallel to ES, with P, Q and R on AS. AE is 16 and ES is 12. Quadrilateral PBDR is shaded.',
    points: { A: [0, 16, 0, -11], E: [0, 0, -10, 20], S: [12, 0, 12, 18], B: [0, 12, -14, 6], C: [0, 8, -14, 6], D: [0, 4, -14, 6], P: [3, 12, 14, 0], Q: [6, 8, 14, 0], R: [9, 4, 14, 0] },
    draw: (at, to) => [shape(SHADED, at('P'), at('B'), at('D'), at('R')), ...to('AE', 'ES', 'AS', 'BP', 'CQ', 'DR'), square(at('E'), at('A'), at('S')), on(at, 'E', 'S', '12', 0, 22)],
  }),
  'o2-2002-3': () => sketch({
    scale: 24,
    alt: 'Trapezoid AEFH with right angles at H and F. HF is flat, with G on it. HG is 8 and GF is 4. AH is 6 and EF is 11. Going up the slanted side AE are B, C and D, with AB 3, BC 3, CD 4 and DE 3.',
    points: {
      H: [0, 0, -8, 22], G: [8, 0, 0, 24], F: [12, 0, 8, 22], A: [0, 6, -12, -4], E: [12, 11, 12, -6],
      ...Object.fromEntries([['B', 3], ['C', 6], ['D', 10]].map(([name, d]) => [name, [(12 * d) / 13, 6 + (5 * d) / 13, -3, -11]])),
    },
    draw: (at, to) => [...to('HF', 'FE', 'EA', 'AH'), square(at('H'), at('A'), at('F')), square(at('F'), at('E'), at('H')),
      on(at, 'H', 'G', '8', 0, -6), on(at, 'G', 'F', '4', -4, -6), on(at, 'H', 'A', '6', 13, 4), on(at, 'F', 'E', '11', 15, 6),
      on(at, 'A', 'B', '3', 4, 20), on(at, 'B', 'C', '3', 4, 20), on(at, 'C', 'D', '4', 4, 20), on(at, 'D', 'E', '3', 2, 22)],
  }),
  'o2-2003-5': () => sketch({
    scale: 44,
    alt: 'Trapezoid ABCD with BC at the bottom. An arc curves above the top, from A to D. AD is 2, AB and DC are 4, and BC is 6.',
    points: { A: [2, 2 * R3, -12, -4], B: [0, 0, -10, 20], C: [6, 0, 10, 20], D: [4, 2 * R3, 12, -4], T: [3, 2 * R3 + 1 / R3] },
    draw: (at, to) => [...to('AB', 'BC', 'CD'), line(at('A'), at('D'), 'mm-dashed'), arc(at('A'), at('D'), (44 * 2) / R3),
      on(at, 'A', 'D', '2', 0, 20), on(at, 'A', 'B', '4', -12, 0), on(at, 'D', 'C', '4', 12, 0), on(at, 'B', 'C', '6', 0, 22)],
  }),
  'o2-2004-4': () => sketch({
    scale: 46, pad: 12,
    alt: 'A large triangle cut into 4 rows of small triangles. The rows have 1, 3, 5 and 7 small triangles.',
    points: { A: [0, 0], B: [4, 0], C: [2, 2 * R3] },
    draw: (at) => rows.flatMap((n) => [
      [[n / 2, (n * R3) / 2], [4 - n / 2, (n * R3) / 2]],
      [[n, 0], [2 + n / 2, 2 * R3 - (n * R3) / 2]],
      [[4 - n, 0], [2 - n / 2, 2 * R3 - (n * R3) / 2]],
    ]).map(([p, q]) => line(at(p), at(q))),
  }),
  'o2-2005-3': () => sketch({
    scale: 62,
    alt: 'Square ABCD with A at the bottom left and B at the top left. E is on the right side, CD, nearer to C. Lines go from B to E and from B to D.',
    points: { A: [0, 0, -10, 20], B: [0, 3, -10, -6], C: [3, 3, 10, -6], D: [3, 0, 10, 20], E: [3, 2, 15, 6] },
    draw: (at, to) => to('AB', 'BC', 'CD', 'DA', 'BE', 'BD'),
  }),
  'o2-2005-5': () => {
    const c = Math.SQRT2;
    return sketch({
      scale: 42, pad: 12,
      alt: 'A regular octagon. Two flat lines and two upright lines join its corners and make a square in the center.',
      points: { A: [0, 0], B: [2 + 2 * c, 2 + 2 * c] },
      draw: (at) => {
        const w = 2 + 2 * c;
        const corner = [[c, 0], [c + 2, 0], [w, c], [w, c + 2], [c + 2, w], [c, w], [0, c + 2], [0, c]].map(at);
        return [shape('mm-line', ...corner), line(corner[0], corner[5]), line(corner[1], corner[4]), line(corner[7], corner[2]), line(corner[6], corner[3])];
      },
    });
  },
  'o2-2008-5': () => sketch({
    scale: 8, pad: 24,
    alt: 'A pyramid with a rectangle for its base. The base edges are 30 and 12, and the height is 8.',
    points: { B: [0, 5], C: [22, 0], D: [30, 7], E: [8, 12], A: [15, 20], M: [15, 6] },
    draw: (at, to) => [...to('BC', 'CD', 'AB', 'AC', 'AD'), ...['BE', 'ED', 'EA', 'AM'].map(([p, q]) => line(at(p), at(q), 'mm-dashed')),
      on(at, 'B', 'C', '30', -4, 20), on(at, 'C', 'D', '12', 14, 14), on(at, 'A', 'M', '8', 10, 2, 0.6)],
  }),
  'o2-2009-5': () => {
    const s = Math.sqrt(Math.PI) / 2;
    const cut = Math.sqrt(1 - s * s);
    return sketch({
      scale: 92, pad: 26,
      alt: 'A circle and a square with the same center. Each corner of the square is outside the circle, and the circle bulges past each side. A is the top left corner. B is where the circle crosses the top side near A. C and D are where it crosses the left side, with C near A.',
      points: { A: [-s, s, -10, -5], B: [-cut, s, 0, -11], C: [-s, cut, -15, 2], D: [-s, -cut, -15, 10], T: [0, 1], L: [-1, 0], R: [1, 0], Z: [0, -1] },
      draw: (at) => [round(at, 92, [0, 0], 1), shape('mm-line', ...[[-s, -s], [s, -s], [s, s], [-s, s]].map(at))],
    });
  },
  'o2-2010-3': () => sketch({
    scale: 52,
    alt: 'Two rectangles that overlap. ABCK is at the lower left, and GFEJ is higher and to the right. H is where GJ crosses AK, and D is where JE crosses KC.',
    points: { A: [0, 2, -10, -7], B: [0, 0, -10, 18], C: [3, 0, 10, 18], K: [3, 2, 12, -7], G: [2, 3, -10, -7], F: [5, 3, 10, -7], E: [5, 1, 10, 18], J: [2, 1, -12, 14], H: [2, 2, -12, -7], D: [3, 1, 13, 20] },
    draw: (at, to) => to('AB', 'BC', 'CK', 'KA', 'GF', 'FE', 'EJ', 'JG'),
  }),
  'o2-2010-5': () => sketch({
    scale: 24, pad: 24,
    alt: 'A frustum with a rectangle on top and a larger one on the bottom. The top edges are 6 and 4. The bottom edge next to the 4 is 6. The height is 5.',
    points: { A: [0, 0], B: [9, 0], C: [11.6, 3], D: [2.6, 3], E: [1.93, 5.5], F: [7.93, 5.5], G: [9.67, 7.5], H: [3.67, 7.5], M: [5.8, 1.5], N: [5.8, 6.5] },
    draw: (at, to) => [...to('AB', 'BC', 'EF', 'FG', 'GH', 'HE', 'AE', 'BF', 'CG'), ...['AD', 'DC', 'DH', 'MN'].map(([p, q]) => line(at(p), at(q), 'mm-dashed')),
      on(at, 'H', 'G', '6', 0, -8), on(at, 'H', 'E', '4', -12, -2), on(at, 'B', 'C', '6', 13, 12), on(at, 'M', 'N', '5', 11, 6, 0.45)],
  }),
  'o2-2011-5': () => sketch({
    scale: 17,
    alt: 'A shape with a flat bottom BC that is 8 long and two straight sides, AB and DC, that are 13 long. The top is an arc from A to D that curves up.',
    points: { A: [0, 13, -12, -4], B: [0, 0, -10, 20], C: [8, 0, 10, 20], D: [8, 13, 12, -4], T: [4, Math.sqrt(185)] },
    draw: (at, to) => [...to('AB', 'BC', 'CD'), arc(at('A'), at('D'), 17 * Math.sqrt(185)), square(at('B'), at('A'), at('C')), square(at('C'), at('B'), at('D')),
      on(at, 'A', 'B', '13', -15, 6), on(at, 'C', 'D', '13', 17, 6), on(at, 'B', 'C', '8', 0, 22)],
  }),
  'o2-2012-5': () => sketch({
    scale: 6.4,
    alt: 'A cone with its point A at the bottom and its round base on top, with diameter BC. A ball inside touches the base at E and the side AC at D. Angle A is 60°, and AD is 20.',
    points: { A: [0, 0, 0, 24], B: [-20, 20 * R3, -14, 0], C: [20, 20 * R3, 14, 0], D: [10, 10 * R3, 14, 8], E: [0, 20 * R3, 0, -14] },
    draw: (at, to) => [oval(at, 6.4, [0, 20 * R3], 20, 1.6, 'mm-thin'), round(at, 6.4, [0, 20 / R3 * 2], 20 / R3, 'mm-shape'), ...to('AB', 'AC'),
      on(at, 'A', 'D', '20', 16, 8), measure('60°', at('A'), 0, -28)],
  }),
  'o2-2013-3': () => {
    const c = Math.SQRT1_2;
    return sketch({
      scale: 130,
      alt: 'Home plate, ABCDE, with its point A on top. Inside is a square that stands on its corner at the middle of the bottom side, CD. Each side of the square is 1.',
      points: { A: [c, 2 * c, 0, -11], B: [0, c, -12, 2], C: [0, 0, -10, 20], D: [2 * c, 0, 10, 20], E: [2 * c, c, 12, 2], M: [c, 0] },
      draw: (at, to) => [...to('AB', 'BC', 'CD', 'DE', 'EA', 'BM', 'ME'), on(at, 'A', 'B', '1', -10, -6), on(at, 'A', 'E', '1', 10, -6), on(at, 'B', 'M', '1', 10, -4), on(at, 'M', 'E', '1', -10, -4)],
    });
  },
  'o2-2015-t8': () => sketch({
    scale: 38, pad: 12,
    alt: 'A track shaped like the number 8. Each lobe is most of a circle, and two straight lines cross in the middle and join the lobes.',
    points: { T: [0, 3], Z: [0, -3], L: [-1, 2], R: [1, 2] },
    draw: (at) => {
      const [a, b, c, d] = [[-R3 / 2, 1.5], [R3 / 2, 1.5], [-R3 / 2, -1.5], [R3 / 2, -1.5]].map(at);
      return [line(a, d), line(b, c), arc(a, b, 38, 1, 1), arc(c, d, 38, 1, 0)];
    },
  }),
};
