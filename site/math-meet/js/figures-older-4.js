// The diagrams for the older Meet 4 papers (before 2021), named o4-year-points. Each is drawn to scale from
// the numbers in its problem. No DOM.
import { line, sketch, measure, square, on, oval, arrow, polar } from './draw.js';

const rad = (degrees) => (degrees * Math.PI) / 180;
const [sin, cos, tan] = [Math.sin, Math.cos, Math.tan].map((fn) => (degrees) => fn(rad(degrees)));

export default {
  'o4-1994-4': () => {
    const h = 4 / (Math.sqrt(3) - 1);
    return sketch({
      scale: 32,
      alt: 'Points A, B and C are on a level line, in that order. D is straight above C. Lines join D to A and to B.',
      points: { A: [0, 0, -6, 22], B: [4, 0, 0, 22], C: [4 + h, 0, 6, 22], D: [4 + h, h, 14, -4] },
      draw: (at, to) => [...to('AC', 'DC', 'DA', 'DB'), square(at('C'), at('A'), at('D')),
        on(at, 'A', 'B', '400', 0, 20), measure('45°', at('B'), 37, -8), measure('15°', at('D'), -64, 52)],
    });
  },
  'o4-1995-4': () => sketch({
    scale: 1.9,
    alt: 'Triangle ABC leans to the right, with BC along the bottom. The bottom line goes on past C to the foot of the height h, which is straight below A.',
    points: { A: [150, 50 * Math.sqrt(3), 0, -10], B: [0, 0, -12, 18], C: [100, 0, 0, 22], D: [150, 0] },
    draw: (at, to) => [...to('AB', 'AC', 'BD', 'AD'), square(at('D'), at('B'), at('A')), on(at, 'B', 'C', '100 in.', 0, 20),
      on(at, 'A', 'D', 'h', 13, 5), measure('30°', at('B'), 46, -8), measure('60°', at('C'), 25, -8)],
  }),
  'o4-1996-map': () => sketch({
    scale: 48,
    alt: 'A map of streets that make a square grid, 3 blocks wide and 3 blocks tall. A is the bottom left corner and B is the top right corner. North is up.',
    points: { A: [0, 0, -12, 16], B: [3, 3, 12, -8], N: [4, 2.1], S: [4, 1.1] },
    draw: (at) => [...[0, 1, 2, 3].flatMap((i) => [line(at([0, i]), at([3, i])), line(at([i, 0]), at([i, 3]))]),
      line(at('S'), at('N'), 'mm-thin'), arrow(at('S'), at('N')), measure('N', at('N'), 0, -8)],
  }),
  'o4-1999-3': () => sketch({
    scale: 0.11,
    alt: 'Right triangle ABC with the right angle at C, on the lower left. B is on the lower right and A is at the top.',
    points: { A: [0, Math.sqrt(1999 ** 2 - 1682 ** 2), 0, -10], B: [1682, 0, 12, 16], C: [0, 0, -12, 16] },
    draw: (at, to) => [...to('AB', 'BC', 'CA'), square(at('C'), at('A'), at('B')), on(at, 'A', 'B', '1999', 20, -8), on(at, 'B', 'C', '1682', 0, 20)],
  }),
  'o4-2000-3': () => sketch({
    scale: 21,
    alt: 'Triangle ABF with BF along the bottom and A at the top. Angle A is wide.',
    points: { A: [3 * Math.sqrt(3), 3, 0, -10], B: [0, 0, -12, 14], F: [6 * Math.sqrt(3), 0, 12, 14] },
    draw: (at, to) => [...to('AB', 'AF', 'BF'), on(at, 'A', 'B', '6', -8, -8), on(at, 'A', 'F', '6', 8, -8), measure('120°', at('A'), 0, 24)],
  }),
  'o4-2000-4': () => {
    const c = 72 / (96 * Math.sqrt(3));
    const top = (Math.acos(c) * 180) / Math.PI - 34;
    return sketch({
      scale: 17,
      alt: 'Triangle DCE. D is on the left, C is at the top right and E is at the bottom right.',
      points: { D: [0, 0, -13, 5], C: [...polar(8, top), 8, -8], E: [...polar(6 * Math.sqrt(3), -34), 10, 16] },
      draw: (at, to) => [...to('DC', 'CE', 'DE'), on(at, 'D', 'C', '8', -8, -8), on(at, 'C', 'E', '10', 16, 5), on(at, 'D', 'E', '6√3', -14, 16)],
    });
  },
  'o4-2002-3': () => {
    const h = 7.5 * tan(40);
    return sketch({
      scale: 20,
      alt: 'The end of a roof: a triangle with a level bottom. A dashed line goes straight down from the top and splits the bottom into the front, on the left, and the back, on the right.',
      points: { A: [0, 0], T: [h, h], M: [h, 0], B: [h + 7.5, 0] },
      draw: (at, to) => [...to('AT', 'TB', 'AB'), line(at('T'), at('M'), 'mm-dashed'), measure('45°', at('A'), 34, -8), measure('40°', at('B'), -44, -8),
        on(at, 'A', 'M', '?', 0, 20), on(at, 'M', 'B', '7.5 m', 0, 20)],
    });
  },
  'o4-2003-3': () => sketch({
    scale: 25,
    alt: 'Right triangle ABC with the right angle at C, on the lower left. A is straight above C and B is on the lower right.',
    points: { A: [0, 6, 0, -10], B: [3, 0, 12, 16], C: [0, 0, -12, 16] },
    draw: (at, to) => [...to('AB', 'BC', 'CA'), square(at('C'), at('A'), at('B'))],
  }),
  'o4-2003-5': () => {
    const AB = 6 * cos(100) + Math.sqrt((6 * cos(100)) ** 2 + 16);
    const D = polar(6, 47);
    const B = polar(8, -13);
    // A is 6 from D and AB from B, on the side away from C
    const DB = Math.sqrt(52);
    const t = (36 - AB * AB + 52) / (2 * DB);
    const s = Math.sqrt(36 - t * t);
    const [ux, uy] = [(B[0] - D[0]) / DB, (B[1] - D[1]) / DB];
    return sketch({
      scale: 25,
      alt: 'Four-sided shape DABC. D is at the top, A is on the upper right, B is on the lower right and C is on the left.',
      points: { D: [...D, -4, -10], A: [D[0] + ux * t - uy * s, D[1] + uy * t + ux * s, 13, 0], B: [...B, 10, 16], C: [0, 0, -13, 5] },
      draw: (at, to) => [...to('DA', 'AB', 'BC', 'CD'), on(at, 'D', 'C', '6', -12, -4), on(at, 'D', 'A', '6', 4, -10), on(at, 'C', 'B', '8', 0, 22),
        measure('60°', at('C'), 30, -3), measure('100°', at('A'), -28, 14)],
    });
  },
  'o4-2004-4': () => sketch({
    scale: 30,
    alt: 'A right triangle with the right angle on the lower right. The bottom is 6 and the angle on the lower left is 40 degrees.',
    points: { A: [0, 0], B: [6, 0], C: [6, 6 * tan(40)] },
    draw: (at, to) => [...to('AB', 'BC', 'CA'), square(at('B'), at('A'), at('C')), on(at, 'A', 'B', '6', 0, 20), measure('40°', at('A'), 42, -9)],
  }),
  'o4-2004-5': () => {
    const [half, back] = [8 * sin(40), 8 * cos(40)];
    return sketch({
      scale: 20,
      alt: 'Kite ABCD. B is on the left, A is at the top, C is at the bottom and D is on the right.',
      points: { A: [back, half, 0, -10], B: [0, 0, -13, 5], C: [back, -half, 0, 22], D: [back + half * tan(30), 0, 13, 5] },
      draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA'), on(at, 'A', 'B', '8', -10, -6), measure('80°', at('B'), 30, 5),
        measure('80°', at('A'), -4, 30), measure('80°', at('C'), -4, -20)],
    });
  },
  'o4-2005-4': () => sketch({
    scale: 11,
    alt: 'A cone with its point at the top. Near the top, a level line across it is marked h = 12 feet, r = 2 feet. The bottom is marked h = 0 feet, r = 8 feet.',
    points: { L: [-8, 0], R: [8, 0], T: [0, 16], P: [-2, 12], Q: [2, 12], X: [19, 0] },
    draw: (at, to) => [...to('LT', 'TR', 'PQ'), oval(at, 11, [0, 0], 8, 1.4), line(at('L'), at('R'), 'mm-dashed'),
      measure('h = 12 ft, r = 2 ft', at('Q'), 74, 5), measure('h = 0 ft, r = 8 ft', at('R'), 69, 5)],
  }),
  'o4-2006-5': () => sketch({
    scale: 34, pad: 30,
    alt: 'A solid with P at its back corner. C is straight above P, A is at the lower left and B is on the right. Lines join A, B and C to P and to each other.',
    points: { A: [0, 0, -12, 12], B: [6.2, 1.3, 14, 5], C: [1.8, 3.6, 0, -10], P: [1.8, 1.8, -14, 0] },
    draw: (at, to) => [...to('AC', 'CB', 'AB'), ...['AP', 'PB', 'CP'].map((name) => line(at(name[0]), at(name[1]), 'mm-dashed')),
      square(at('P'), at('C'), at('B'), 9), square(at('P'), at('C'), at('A'), 9), on(at, 'A', 'C', '56', -15, -4), on(at, 'C', 'P', '38', 14, 2), on(at, 'C', 'B', '82', 12, -8),
      measure('110°', at('P'), 10, 24)],
  }),
  'o4-2010-4': () => {
    const c = (257 ** 2 + 428 ** 2 - 363 ** 2) / (2 * 257 * 428);
    return sketch({
      scale: 0.55,
      alt: 'Triangle PQR with PR along the bottom and Q at the top.',
      points: { P: [0, 0, -12, 14], Q: [257 * c, 257 * Math.sqrt(1 - c * c), 0, -10], R: [428, 0, 12, 14] },
      draw: (at, to) => [...to('PQ', 'QR', 'PR'), on(at, 'P', 'Q', '257', -20, 0), on(at, 'Q', 'R', '363', 20, -4), on(at, 'P', 'R', '428', 0, 20)],
    });
  },
  'o4-2011-4': () => {
    const long = [0, 1, 2, 3, 4].map((k) => 2 * (Math.sqrt(3) / 2) ** k);
    // B is the corner that all four triangles share; each turns 30° more
    const [A, C, D, E, F] = long.map((r, k) => polar(r, 120 - 30 * k));
    return sketch({
      scale: 110,
      alt: 'Four right triangles fan around corner B, from AB on the left down to a level side x on the right. The long leg of each one is the slanted side of the next. Another line goes down to the left from A.',
      points: { A: [...A, 0, -10], B: [0, 0, 0, 20], C, D, E, F, G: [-1.9, 0] },
      draw: (at, to) => [...to('AB', 'AC', 'CB', 'CD', 'DB', 'DE', 'EB', 'EF', 'FB', 'AG'), square(at('C'), at('A'), at('B')), square(at('D'), at('C'), at('B')),
        square(at('E'), at('D'), at('B')), square(at('F'), at('E'), at('B')), on(at, 'A', 'B', '2 m', -20, 8), on(at, 'B', 'F', 'x', 0, 18)],
    });
  },
  'o4-2013-3': () => sketch({
    scale: 16,
    alt: 'Right triangle ABC with the right angle at B, on the lower right. C is on the lower left and A is straight above B.',
    points: { A: [5, 12, 0, -10], B: [5, 0, 12, 16], C: [0, 0, -12, 16] },
    draw: (at, to) => [...to('AB', 'BC', 'CA'), square(at('B'), at('A'), at('C')), on(at, 'A', 'C', '13', -14, 0), measure('67.38°', at('C'), 38, -8)],
  }),
  'o4-2014-4': () => {
    const [h, w] = [8.62 * sin(37.25), 8.62 * cos(37.25)];
    return sketch({
      scale: 24, pad: 40,
      alt: 'A and B are on a level line with C straight above B. D is straight to the right of C. Lines join A to C and B to D.',
      points: { A: [0, 0, -12, 12], B: [w, 0, 0, 20], C: [w, h, 0, -10], D: [w + h / tan(41.75), h, 12, -4] },
      draw: (at, to) => [...to('AB', 'BC', 'CA', 'CD', 'DB'), square(at('B'), at('A'), at('C')), square(at('C'), at('B'), at('D')),
        on(at, 'A', 'C', '8.62', -18, -4), measure('37°15′', at('A'), 58, -9), measure('41°45′', at('D'), -60, 20)],
    });
  },
  'o4-2016-5': () => {
    const B = polar(263, 85 + 3);
    const D = polar(307, 3);
    const BD = Math.hypot(B[0] - D[0], B[1] - D[1]);
    const t = (242 ** 2 - 207 ** 2 + BD ** 2) / (2 * BD);
    const s = Math.sqrt(242 ** 2 - t * t);
    const [ux, uy] = [(D[0] - B[0]) / BD, (D[1] - B[1]) / BD];
    return sketch({
      scale: 0.75, pad: 58,
      alt: 'Four-sided plot ABCD. A is on the lower left, B is on the upper left, C is on the upper right and D is on the lower right.',
      points: { A: [0, 0, -10, 16], B: [...B, -8, -10], C: [B[0] + ux * t - uy * s, B[1] + uy * t + ux * s, 12, -4], D: [...D, 12, 14] },
      draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA'), on(at, 'A', 'B', '263 ft', -28, 5), on(at, 'B', 'C', '242 ft', 14, -10),
        on(at, 'C', 'D', '207 ft', 30, 5), on(at, 'A', 'D', '307 ft', 0, 22), measure('85°', at('A'), 22, -12)],
    });
  },
};
