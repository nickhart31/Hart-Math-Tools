// The diagrams for the older Meet 1 papers (before 2021), named o-year-points. Each is drawn to scale from
// the numbers in its problem. No DOM.
import { svg, line, label, between, sketch, measure, square, ticks } from './draw.js';

/** A length or angle in the middle of a side: on(at, 'A', 'B', '12', dx, dy). */
const on = (at, a, b, text, dx, dy, t = 0.5) => measure(text, between(at(a), at(b), t), dx, dy);
const part = (p, q, t) => between(p, q, t).slice(0, 2);

const C91 = [8.48, 13.57];
const u95 = (n, x = 0) => [x + 0.55 * n, 0.835 * n]; // along AD in 1995, 4 points
const big95 = { A: [-266, -49], B: [17, -49], C: [87, -17], D: [46, 77], E: [-58, 97] };
const small95 = Object.fromEntries(Object.entries(big95).map(([name, p], i) => ['PQRST'[i], p.map((n) => n / 3)]));

export default {
  'o-1991-4': () => sketch({
    scale: 11,
    alt: 'Triangle ABC with C on top. D is on AC, with AD 4 and DC 12. E is on CB, with CE 7. Angle DEB is 122° and angle A is 58°.',
    points: {
      A: [0, 0, -14, 6], B: [32.3, 0, 14, 6], C: [...C91, 0, -11],
      D: [...part([0, 0], C91, 0.25), -14, 0], E: [...part(C91, [32.3, 0], 49 / 192), 10, -9],
    },
    draw: (at, to) => [...to('AB', 'BC', 'CA', 'DE'), on(at, 'A', 'D', '4', -12, 2), on(at, 'D', 'C', '12', -15, 0),
      on(at, 'C', 'E', '7', 8, -8), measure('58°', at('A'), 34, -8), measure('122°', at('E'), -2, 27)],
  }),
  'o-1991-5': () => sketch({
    scale: 15,
    alt: 'Line PQ with T on it. Triangle STW stands on T. TV goes straight up from T to V on side SW. Angle 1 is between TP and TS, and angle 2 is between TW and TQ.',
    points: {
      P: [-11, 0, -2, 24], Q: [13, 0, 2, 24], T: [0, 0, 0, 24], S: [-5.74, 6.93, -10, -8], W: [9.57, 11.55, 10, -8], V: [0, 8.66, 0, -11],
    },
    draw: (at, to) => [...to('PQ', 'TS', 'TW', 'SW', 'TV'), square(at('T'), at('V'), at('Q')), on(at, 'T', 'S', '9', 12, 2, 0.6),
      on(at, 'T', 'W', '15', -14, 0, 0.62), measure('1', at('T'), -32, -12), measure('2', at('T'), 42, -14)],
  }),
  'o-1993-4': () => sketch({
    scale: 38,
    alt: 'Right triangle ABC with the right angle at B. D and E are on AC. DF and EG drop straight down to BC, and BD is drawn. AB is 6, EG is 3 and EC is 5.',
    points: {
      A: [0, 6, 0, -11], B: [0, 0, -4, 24], C: [8, 0, 6, 24], D: [2, 4.5, 6, -10], E: [4, 3, 6, -10], F: [2, 0, 0, 24], G: [4, 0, 0, 24],
    },
    draw: (at, to) => [...to('AB', 'BC', 'CA', 'BD', 'DF', 'EG'), square(at('B'), at('A'), at('C')), square(at('F'), at('D'), at('C')),
      square(at('G'), at('E'), at('C')), on(at, 'A', 'B', '6', -13, 5), on(at, 'E', 'G', '3', -11, 5), on(at, 'E', 'C', '5', 10, -6)],
  }),
  'o-1994-3': () => sketch({
    scale: 19,
    alt: 'Triangle ABC with A on the right. D is on AB and E is on AC, and DE is parallel to BC. AD is 2, DB is 3 and CE is 5 1/3.',
    points: { A: [15, 4, 15, 5], B: [0, 9, -8, -8], C: [0, 0, -8, 22], D: [9, 6, 0, -11], E: [9, 2.4, 0, 25] },
    draw: (at, to) => [...to('AB', 'BC', 'CA', 'DE'), on(at, 'A', 'D', '2', 6, -8), on(at, 'D', 'B', '3', 4, -9), on(at, 'C', 'E', '5 1/3', 4, 22)],
  }),
  'o-1995-3': () => sketch({
    scale: 1.45, pad: 26,
    alt: 'Pentagon PQRST inside the similar pentagon ABCDE. Dotted lines from L go through Q to B and through R to C. LQ is 5, QB is 10, LR is 4, RC is 8, QR is 6 and BC is 18.',
    points: {
      A: [...big95.A, -12, 8], B: [...big95.B, 2, 23], C: [...big95.C, 14, 6], D: [...big95.D, 10, -7], E: [...big95.E, 0, -11],
      P: [...small95.P, -13, 6], Q: [...small95.Q, -8, 21], R: [...small95.R, 5, -9], S: [...small95.S, 9, -7], T: [...small95.T, -4, -10], L: [0, 0, -11, -3],
    },
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DE', 'EA', 'PQ', 'QR', 'RS', 'ST', 'TP'),
      line(at('L'), at('B'), 'mm-dashed'), line(at('L'), at('C'), 'mm-dashed'),
      on(at, 'L', 'Q', '5', -10, 7), on(at, 'Q', 'B', '10', -10, 12, 0.6), on(at, 'L', 'R', '4', 2, -5), on(at, 'R', 'C', '8', 4, -6, 0.6),
      on(at, 'Q', 'R', '6', 5, 17), on(at, 'B', 'C', '18', 12, 16)],
  }),
  'o-1995-4': () => sketch({
    scale: 11.5,
    alt: 'AD and BC are parallel. F and E are on AD, and I is on BC. BF, EI and CD are parallel. Segment AC crosses BF at H and EI at G. AF is 20, GH is 4, CG is 6 and BC is 12.',
    points: {
      A: [0, 0, -12, 14], B: [20, 0, 10, 18], C: [...u95(12, 20), 15, 4], D: [...u95(32), 0, -11], E: [...u95(24.8), -14, -2], F: [...u95(20), -14, -2],
      I: [...u95(4.8, 20), 14, 8], H: [...part([0, 0], u95(12, 20), 0.625), 2, 24], G: [...part([0, 0], u95(12, 20), 0.775), 2, -11],
    },
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA', 'AC', 'BF', 'EI'), on(at, 'A', 'F', '20', -15, 0), on(at, 'B', 'C', '12', 15, 8, 0.2),
      on(at, 'H', 'G', '4', -1, -8), on(at, 'G', 'C', '6', 0, -8)],
  }),
  'o-1995-5': () => sketch({
    scale: 21,
    alt: 'Triangle ABC with B on top, and D on BC. AD is drawn. Angle B is 84°, angle C is 42° and angle DAC is 12°. AB is 12 and BD is 9.',
    points: { A: [0, 0, -12, 8], B: [7.05, 9.71, 0, -11], C: [18.97, 0, 13, 8], D: [...part([7.05, 9.71], [18.97, 0], 9 / 16), 12, -5] },
    draw: (at, to) => [...to('AB', 'BC', 'CA', 'AD'), on(at, 'A', 'B', '12', -14, 0), on(at, 'B', 'D', '9', 11, -3),
      measure('84°', at('B'), 0, 34), measure('42°', at('C'), -46, -9), measure('12°', at('A'), 88, -5)],
  }),
  'o-1996-5': () => sketch({
    scale: 20,
    alt: 'Quadrilateral ABCD with diagonal AC. A is straight above C, B is on the left and D is on the right. Angle ACD is a right angle. BC is 6 and CD is 12.',
    points: { A: [0, 6.93, 0, -11], B: [-3, 5.2, -13, 2], C: [0, 0, -4, 24], D: [12, 0, 12, 20] },
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA', 'AC'), square(at('C'), at('A'), at('D')), on(at, 'B', 'C', '6', -12, 8), on(at, 'C', 'D', '12', 0, 20)],
  }),
  'o-1997-3': () => sketch({
    scale: 16,
    alt: 'Triangle ACE with A on top. B is the midpoint of AC, D is the midpoint of CE and F is the midpoint of AE. BF, BD and DF are drawn.',
    points: { A: [5, 12, 0, -11], B: [2.5, 6, -14, 0], C: [0, 0, -10, 18], D: [8, 0, 0, 24], E: [16, 0, 10, 18], F: [10.5, 6, 13, 0] },
    draw: (at, to) => [...to('AC', 'CE', 'EA', 'BF', 'BD', 'DF')],
  }),
  'o-1997-4': () => sketch({
    scale: 17,
    alt: 'Triangle ACD with C on top and AD along the bottom. B is on AC and E is on AD. BE is parallel to CD.',
    points: { A: [0, 0, -10, 18], B: [4, 5, -13, 0], C: [6, 7.5, 0, -11], D: [12, 0, 10, 18], E: [8, 0, 0, 24] },
    draw: (at, to) => to('AC', 'CD', 'DA', 'BE'),
  }),
  'o-1997-5': () => sketch({
    scale: 11,
    alt: 'Right triangle ACE with the right angle at C. B is on AC, F is on AE and D is on CE, and BCDF is a rectangle. CF is drawn, and angle CFE is a right angle. CF is 15 and DE is 16.',
    points: { A: [0, 18.75, 0, -11], B: [0, 12, -13, 5], C: [0, 0, -10, 18], D: [9, 0, 0, 24], E: [25, 0, 10, 18], F: [9, 12, 8, -9] },
    draw: (at, to) => [...to('AC', 'CE', 'EA', 'BF', 'FD', 'CF'), square(at('C'), at('A'), at('E')), square(at('B'), at('F'), at('C')),
      square(at('D'), at('F'), at('E')), square(at('F'), at('C'), at('E')), on(at, 'C', 'F', '15', -12, -4), on(at, 'D', 'E', '16', 0, 20)],
  }),
  'o-1998-3': () => sketch({
    scale: 17,
    alt: 'Right triangle ABC with the right angle at B. D and E cut AB into three equal parts. DF and EG go from AB down to AC and meet AB at right angles. AD is 4, FG is 5 and BC is 9.',
    points: { A: [0, 0, -12, 8], B: [9.6, 7.2, 0, -11], C: [15, 0, 12, 8], D: [3.2, 2.4, -6, -9], E: [6.4, 4.8, -6, -9], F: [5, 0, 0, 24], G: [10, 0, 0, 24] },
    draw: (at, to) => [...to('AB', 'BC', 'CA', 'DF', 'EG'), square(at('B'), at('A'), at('C')), square(at('D'), at('A'), at('F')), square(at('E'), at('A'), at('G')),
      on(at, 'A', 'D', '4', -6, -6), on(at, 'F', 'G', '5', 0, 20), on(at, 'B', 'C', '9', 11, -2)],
  }),
  'o-1998-4': () => sketch({
    scale: 3.2,
    alt: 'Trapezoid ABCD with right angles at C and D. BC on top is 40, CD is 30 and AD on the bottom is 80. X is on the slanted side AB.',
    points: { A: [0, 0, -10, 16], B: [40, 30, -4, -11], C: [80, 30, 6, -11], D: [80, 0, 10, 18], X: [32, 24, -12, -4] },
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA'), square(at('C'), at('B'), at('D')), square(at('D'), at('C'), at('A')),
      on(at, 'B', 'C', '40', 0, -8), on(at, 'C', 'D', '30', 15, 5), on(at, 'A', 'D', '80', 0, 20)],
  }),
  'o-1999-star': () => svg(210, 124, 'The sum of circled 53 and circled 29, all inside a bigger circle.', [
    '<ellipse class="mm-thin" cx="105" cy="62" rx="99" ry="56"/>',
    ...[['53', 62], ['29', 148]].flatMap(([text, x]) => [`<circle class="mm-thin" cx="${x}" cy="62" r="24"/>`, label(text, [x, 62], 0, 6, 'mm-point')]),
    label('+', [105, 62], 0, 6, 'mm-point'),
  ]),
  'o-1999-5': () => sketch({
    scale: 26,
    alt: 'Triangle ABC with AB along the bottom. D is on BC, and AD is drawn.',
    points: { A: [0, 0, -11, 10], B: [10, 0, 11, 10], C: [1.91, 5.88, 0, -11], D: [5, 3.63, 6, -10] },
    draw: (at, to) => to('AB', 'BC', 'CA', 'AD'),
  }),
  'o-2001-3': () => sketch({
    scale: 15,
    alt: 'Triangle ACD with A on top. B is on AC and E is on AD, and BE is parallel to CD. AB is 4, BC is 8 and CD is 15.',
    points: { A: [6, 10.39, 0, -11], B: [4, 6.93, -14, 2], C: [0, 0, -10, 18], D: [15, 0, 10, 18], E: [9, 6.93, 13, 0] },
    draw: (at, to) => [...to('AC', 'CD', 'DA', 'BE'), on(at, 'A', 'B', '4', -12, 2), on(at, 'B', 'C', '8', -13, 2), on(at, 'C', 'D', '15', 0, 20)],
  }),
  'o-2001-4': () => sketch({
    scale: 140,
    alt: 'Triangle ACD with A on top. B is on AC and E is on AD, and BE is drawn.',
    points: { A: [0.645, 1.354, 0, -11], B: [0.163, 0.343, -14, 0], C: [0, 0, -10, 18], D: [1, 0, 10, 18], E: [0.949, 0.193, 14, 4] },
    draw: (at, to) => to('AC', 'CD', 'DA', 'BE'),
  }),
  'o-2002-3': () => sketch({
    scale: 15,
    alt: 'Triangle ABC with AC along the bottom. AC is cut into five parts of 2 and BC into five parts of 3. Segments parallel to AB join the cuts. X is the first cut from A, and Y is the first cut from B.',
    points: { A: [0, 0, -12, 6], B: [13.75, 14.52, 0, -11], C: [10, 0, 14, 12], X: [2, 0, 0, 24], Y: [13, 11.62, 14, 4] },
    draw: (at, to) => [...to('AB', 'BC', 'CA'), ...[1, 2, 3, 4].map((i) => line(at([2 * i, 0]), at([13.75 - 0.75 * i, 14.52 * (1 - i / 5)]))),
      ...[0, 1, 2, 3, 4].flatMap((i) => [measure('2', at([2 * i + 1, 0]), 0, 19),
        measure('3', at([13.75 - 0.75 * (i + 0.5), 14.52 * (0.9 - i / 5)]), 12, 5)])],
  }),
  'o-2002-4': () => sketch({
    scale: 4, pad: 40,
    alt: 'A field 40 meters wide, with lines across it every 10 meters. A slanted path starts at the left end of the 0 line. It crosses the 10 line X from the left side, and reaches the right side Y from the 0 line.',
    points: { P: [0, 0], Q: [40, 0], R: [40, -66], S: [0, -66], T: [40, -62.5] },
    draw: (at, to) => [...to('PQ', 'QR', 'PS'), ...[1, 2, 3, 4, 5, 6].flatMap((i) => [line(at([0, -10 * i]), at([40, -10 * i]), 'mm-thin'), measure(String(10 * i), at([0, -10 * i]), -16, 5)]),
      ...to('PT'), measure('0', at('P'), -16, 5), measure('40', at([20, 0]), 0, -9), measure('X', at([3.2, -10]), 0, 17),
      line(at([44, 0]), at([44, -62.5]), 'mm-dashed'), measure('Y', at([44, -31]), 13, 5)],
  }),
  'o-2002-5': () => sketch({
    scale: 3.4, pad: 38,
    alt: 'W, V and B are in a line along the canyon, 10 apart. Y is 48 straight down from W, and Z is 18 to the left of Y. Lines from Y through B and from Z through V meet at A, across the canyon.',
    points: { A: [25, 60, 0, -11], B: [0, 0, 14, 12], V: [-10, 0, 4, 22], W: [-20, 0, -12, 4], Y: [-20, -48, 13, 12], Z: [-38, -48, -8, 20] },
    draw: (at, to) => [...to('WB', 'WY', 'YZ'), line(at('Y'), at('A'), 'mm-dashed'), line(at('Z'), at('A'), 'mm-dashed'), square(at('W'), at('V'), at('Y')), square(at('Y'), at('W'), at('Z')),
      on(at, 'W', 'V', '10', -2, -8), on(at, 'V', 'B', '10', 6, -8), on(at, 'W', 'Y', '48', -14, 4, 0.25), on(at, 'Y', 'Z', '18', 2, 20), measure('canyon', at([-20, 28]), 0, 0)],
  }),
  'o-2004-3': () => sketch({
    scale: 30,
    alt: 'Triangle ABC with B on top. Rectangle ABDE is on the outside of side AB, and rectangle CBFG is on the outside of side CB. Angle BAC is 70°.',
    points: { A: [0, 0, -4, 24], B: [2, 5.49, 0, -11], C: [4, 0, 4, 24], D: [0.4, 6.07, -6, -10], E: [-1.6, 0.58, -13, 6], F: [3.6, 6.07, 6, -10], G: [5.6, 0.58, 14, 6] },
    draw: (at, to) => [...to('AB', 'BC', 'CA', 'BD', 'DE', 'EA', 'BF', 'FG', 'GC'), measure('70°', at('A'), 27, -9)],
  }),
  'o-2004-5': () => sketch({
    scale: 17,
    alt: 'Triangle ABC with BC along the bottom. F is on AB, E is on AC and D is on BC. FE and DE are drawn, so BDEF is a rhombus.',
    points: { A: [7, 7.14, 0, -11], B: [0, 0, -10, 18], C: [15, 0, 10, 18], D: [6, 0, 0, 24], E: [10.2, 4.285, 10, -8], F: [4.2, 4.285, -10, -7] },
    draw: (at, to) => to('AB', 'BC', 'CA', 'FE', 'DE'),
  }),
  'o-2006-3': () => sketch({
    scale: 22, pad: 26,
    alt: 'Three right triangles with right angles at B, E and H. AB is 2, BC is 1.5 and AC is 2.5. DF is 5. GH is 5.',
    points: {
      A: [0, 2, 0, -11], B: [0, 0, -14, 8], C: [1.5, 0, 14, 8], D: [3.6, 4, 0, -11], E: [3.6, 0, -4, 24], F: [6.6, 0, 6, 24],
      G: [8.6, 5, 0, -11], H: [8.6, 0, -4, 24], I: [12.35, 0, 6, 24],
    },
    draw: (at, to) => [...to('AB', 'BC', 'CA', 'DE', 'EF', 'FD', 'GH', 'HI', 'IG'), square(at('B'), at('A'), at('C'), 8), square(at('E'), at('D'), at('F')), square(at('H'), at('G'), at('I')),
      on(at, 'A', 'B', '2', -10, 5), on(at, 'B', 'C', '1.5', 1, 24), on(at, 'A', 'C', '2.5', 20, -3), on(at, 'D', 'F', '5', 10, -4), on(at, 'G', 'H', '5', -11, 5)],
  }),
  'o-2006-4': () => sketch({
    scale: 8.5,
    alt: 'Rectangle ABCD with A at the top left and B at the bottom left. BC is 30 and DC is 16. Diagonal BD is 34. E is on AD and F is on AB, and EF is 28 and parallel to BD.',
    points: { A: [0, 16, -10, -6], B: [0, 0, -10, 18], C: [30, 0, 10, 18], D: [30, 16, 10, -6], E: [24.7, 16, 0, -11], F: [0, 2.82, -13, 4] },
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA', 'BD', 'EF'), on(at, 'E', 'F', '28', -8, -8), on(at, 'B', 'D', '34', 12, 14), on(at, 'B', 'C', '30', 0, 20), on(at, 'C', 'D', '16', 15, 5)],
  }),
  'o-2006-square': () => sketch({
    scale: 52, pad: 24,
    alt: 'A graph of a shaded square with corners (1, 0), (2, −1), (3, 0) and (2, 1).',
    points: { L: [-0.5, 0], R: [3.8, 0], T: [0, 1.5], U: [0, -1.5] },
    draw: (at, to) => [`<polygon class="mm-fill" points="${[[1, 0], [2, -1], [3, 0], [2, 1]].map((p) => at(p).join(',')).join(' ')}"/>`,
      line(at('L'), at('R'), 'mm-thin'), line(at('T'), at('U'), 'mm-thin'), label('x', at('R'), 10, 5), label('y', at('T'), 0, -8),
      measure('(1, 0)', at([1, 0]), -22, -10), measure('(3, 0)', at([3, 0]), 24, -10), measure('(2, 1)', at([2, 1]), 0, -9), measure('(2, −1)', at([2, -1]), 0, 20)],
  }),
  'o-2007-3': () => {
    const big = [[0, 0], [7.2, 27], [38.1, 35.3], [42.2, -12.6]];
    const small = big.map(([x, y]) => [60 + x / 4, 8 + y / 4]);
    return sketch({
      scale: 4,
      alt: 'Two similar four-sided shapes. The big one has sides 32, 48, 44 and 28. The small one has sides A, 12, C and B in the same places.',
      points: Object.fromEntries([...big, ...small].map((p, i) => [`p${i}`, p])),
      draw: (at) => [big, small].flatMap((shape, k) => shape.map((p, i) => line(at(p), at(shape[(i + 1) % 4])))
        .concat([['28', 'B', -13, 2], ['32', 'A', -3, -8], ['48', '12', 14, 5], ['44', 'C', -2, 18]]
          .map(([one, two, dx, dy], i) => measure([one, two][k], between(at(shape[i]), at(shape[(i + 1) % 4]), 0.5), dx, dy)))),
    });
  },
  'o-2007-4': () => sketch({
    scale: 7,
    alt: 'Triangle ABC with AC along the bottom. D is on AB, and DC cuts angle C in half. AB is 25, BC is 36 and AC is 39.',
    points: { A: [0, 0, -12, 8], B: [10.9, 22.5, 0, -11], C: [39, 0, 12, 8], D: [5.67, 11.7, -14, 0] },
    draw: (at, to) => [...to('AB', 'BC', 'CA', 'CD'), on(at, 'B', 'C', '36', 9, -7), on(at, 'A', 'C', '39', 0, 20)],
  }),
  'o-2008-5': () => sketch({
    scale: 2.9, pad: 62,
    alt: 'A triangle with a segment that joins the midpoints of two sides. The segment is x + 2, and the side across from it is 5/3 x + 11. The right side is cut into equal parts 3y − 9 and 2y + 6.',
    points: { T: [0, 0], L: [-33, -32], R: [26, -67], M: [13, -33.5], N: [-3.5, -49.5] },
    draw: (at, to) => [...to('TL', 'LR', 'RT', 'MN'), ticks(at('T'), at('M')), ticks(at('M'), at('R')), ticks(at('L'), at('N'), 2), ticks(at('N'), at('R'), 2),
      on(at, 'T', 'L', '5/3 x + 11', -54, -6), on(at, 'M', 'N', 'x + 2', -28, -5), on(at, 'T', 'M', '3y − 9', 42, 0), on(at, 'M', 'R', '2y + 6', 42, 0)],
  }),
  'o-2009-5': () => sketch({
    scale: 27,
    alt: 'Pentagon ABCDE with AC and AD drawn from A. Angle 1 is between AB and AC, angle 2 is between AC and AD, and angle 3 is between AD and AE. There are right angles at C, D and E.',
    points: { A: [0, 0, -4, 24], B: [10, 0, 10, 18], C: [6.4, 4.8, 10, -7], D: [1.79, 6.14, 4, -11], E: [-1.8, 4.79, -11, -5] },
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DE', 'EA', 'AC', 'AD'), square(at('C'), at('A'), at('B')), square(at('D'), at('A'), at('C')), square(at('E'), at('A'), at('D')),
      measure('1', at('A'), 46, -10), measure('2', at('A'), 26, -36), measure('3', at('A'), -3, -46), on(at, 'A', 'B', '10', 0, 20), on(at, 'B', 'C', '6', 11, 0), on(at, 'A', 'C', '8', 4, -8, 0.62)],
  }),
};
