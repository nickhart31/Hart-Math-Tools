// The diagrams for the older Meet 1 papers (before 2021), named o-year-points. Each is drawn to scale from
// the numbers in its problem. No DOM.
import { line, label, between, sketch, measure, square, ticks } from './draw.js';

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
};
