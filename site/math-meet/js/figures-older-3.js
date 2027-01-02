// The diagrams for the older Meet 3 papers (before 2021), named o3-year-points. Each is drawn to scale from
// the numbers in its problem. No DOM.
import { f, line, label, sketch, measure, square, on, round, polar, arrow, crossing } from './draw.js';

const dashed = (at, ...names) => names.map((name) => line(at(name[0]), at(name[1]), 'mm-dashed'));
/** A line with an arrowhead at both ends. */
const endless = (a, b) => line(a, b) + arrow(a, b) + arrow(b, a);
const ray = (a, b) => line(a, b) + arrow(a, b);
/** The corners of a regular polygon: one letter each, from the first angle, `step` degrees apart. */
const ring = (letters, r, first, step, out = 14) =>
  Object.fromEntries([...letters].map((name, i) => [name, polar(r, first + i * step, out)]));
/** An arc around `o` with a radius in pixels, clockwise from the direction of a to the direction of b. */
const turn = (o, a, b, r) => {
  const ends = [a, b].map((p) => {
    const long = Math.hypot(p[0] - o[0], p[1] - o[1]);
    return [o[0] + ((p[0] - o[0]) * r) / long, o[1] + ((p[1] - o[1]) * r) / long];
  });
  const [t1, t2] = [a, b].map((p) => Math.atan2(p[1] - o[1], p[0] - o[0]));
  const large = Number(((t2 - t1 + 2 * Math.PI) % (2 * Math.PI)) > Math.PI);
  return `<path class="mm-thin" d="M${ends[0].map(f).join(' ')}A${r} ${r} 0 ${large} 1 ${ends[1].map(f).join(' ')}"/>`;
};

/** The pentagon around a circle of Meet 3, 1993, with the radius that its five tangent lengths need. */
function around() {
  const tangents = { E: 4, A: 3, B: 16, C: 6, D: 5 };
  const half = (t, r) => (Math.atan(t / r) * 180) / Math.PI;
  let [low, r, high] = [1, 8, 20];
  for (let i = 0; i < 40; i += 1) {
    r = (low + high) / 2;
    if (Object.values(tangents).reduce((sum, t) => sum + half(t, r), 0) > 180) low = r; else high = r;
  }
  const points = { P: polar(r, 180, 14) };
  let angle = 180;
  Object.entries(tangents).forEach(([name, t], i) => {
    points[name] = polar(Math.hypot(r, t), angle + half(t, r), 14);
    angle += 2 * half(t, r);
    if (i < 4) points['TSRQ'[i]] = polar(r, angle, -14);
  });
  points.P = polar(r, 180, -14);
  return { points, r };
}

export default {
  'o3-1988-5': () => {
    const N = [(25 * 25) / 56, Math.sqrt(625 - ((25 * 25) / 56) ** 2)];
    return sketch({
      scale: 6.5,
      alt: 'Triangle MNP with MP along the bottom. The bottom line goes on past P to R. Ray PO goes up from P, parallel to MN.',
      points: { M: [0, 0, 0, 20], N: [...N, -12, -6], P: [28, 0, 0, 20], R: [40, 0, 0, 20], O: [28 + N[0] * 0.8, N[1] * 0.8, 14, 4] },
      draw: (at, to) => [...to('MN', 'NP'), ray(at('M'), at([44, 0])), ray(at('P'), at([28 + N[0] * 0.95, N[1] * 0.95]))],
    });
  },
  'o3-1989-02-4': () => {
    const [A, B, C, D, E, F] = [[5.3, 12.4], [16.5, 11.5], [23.6, 4.2], [17.6, 0.8], [7.9, 0], [0, 4.2]];
    return sketch({
      scale: 11, pad: 26,
      alt: 'A six-pointed shape. Lines AC and FB cross at M, AE and FB at Q, AC and BD at N, FC and BD at O, and AE and FC at P. ED joins the bottom ends.',
      points: {
        A: [...A, -8, -8], B: [...B, 8, -8], C: [...C, 13, 6], D: [...D, 10, 16], E: [...E, -8, 18], F: [...F, -13, 6],
        M: [...crossing(A, C, F, B), 0, 20], N: [...crossing(A, C, B, D), 14, 0], O: [...crossing(F, C, B, D), 12, 17],
        P: [...crossing(A, E, F, C), -11, 17], Q: [...crossing(A, E, F, B), -12, -4],
      },
      draw: (at, to) => to('AC', 'FB', 'AE', 'BD', 'FC', 'ED'),
    });
  },
  'o3-1989-5': () => sketch({
    scale: 12, pad: 26,
    alt: 'Parallel lines AB, on top, and CD. A bent path joins them, with its corner on the left. Angle 1 is at AB, angle 2 is at the corner and angle 3 is at CD, all on the right side of the path.',
    points: { A: [1, 10, 0, -9], B: [22, 10, 0, -9], C: [1, 0, 0, 20], D: [22, 0, 0, 20], t: [13, 10], v: [7, 5], u: [14, 0] },
    draw: (at, to) => [endless(at([0, 10]), at([24, 10])), endless(at([0, 0]), at([24, 0])), ...to('tv', 'vu'),
      turn(at('t'), at('B'), at('v'), 13), turn(at('v'), at('t'), at('u'), 13), turn(at('u'), at('v'), at('D'), 13),
      measure('1', at('t'), 10, 27), measure('2', at('v'), 21, 5), measure('3', at('u'), 10, -18)],
  }),
  'o3-1991-3': () => {
    const [A, B] = [[0, 0], [17, 0]];
    const C = [17 - 9 * Math.cos((83 * Math.PI) / 180), -9 * Math.sin((83 * Math.PI) / 180)];
    const D = [11 * Math.cos((62 * Math.PI) / 180), -11 * Math.sin((62 * Math.PI) / 180)];
    /** A place on the line that halves the angle at o. */
    const halfway = (o, a, b) => {
      const [u, v] = [a, b].map((p) => [0, 1].map((i) => (p[i] - o[i]) / Math.hypot(p[0] - o[0], p[1] - o[1])));
      return [o[0] + u[0] + v[0], o[1] + u[1] + v[1]];
    };
    return sketch({
      scale: 14, pad: 24,
      alt: 'A quadrilateral with angles of 62° and 83° at the top. The bisectors of its two bottom angles meet inside at P.',
      points: { A, B, C, D, P: [...crossing(D, halfway(D, A, C), C, halfway(C, B, D)), 0, -9] },
      draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA', 'DP', 'CP'), measure('62°', at('A'), 25, 17), measure('83°', at('B'), -20, 17)],
    });
  },
  'o3-1991-5': () => {
    const [c, s] = [Math.cos(Math.PI / 6), 0.5];
    return sketch({
      scale: 72,
      alt: 'F, A, D and E are on a line, in that order. B is above, and BCE is a straight line. Lines go from A to B, A to C, and C to D.',
      points: { A: [0, 0, 0, 20], B: [-0.5, c, 0, -10], C: [c, s, 6, -10], D: [2 * c, 0, 0, 20], E: [2 * c + 1, 0, 12, 6], F: [-1, 0, -12, 6] },
      draw: (at, to) => to('FE', 'AB', 'AC', 'CD', 'BE'),
    });
  },
  'o3-1992-3': () => {
    const E = [-6.196, -1.222];
    const go = (degrees, r) => polar(r, degrees).map((v, i) => v + E[i]);
    const [C, D, F, G, A] = [[0, 7], go(53, 4.5), go(-43, 4.5), [0, -7], go(5, 13.95)];
    return sketch({
      scale: 17, pad: 26,
      alt: 'Triangle ECG with CG going straight down on the right. D is on EC and F is on EG. A is to the right, and lines AD and AF cross CG at B and H. Angle C is 37°, angle G is 47° and angle A is 34°.',
      points: {
        A: [...A, 12, 6], B: [...crossing(C, G, D, A), 10, -7], C: [...C, 4, -9], D: [...D, -8, -8], E: [...E, -13, 6],
        F: [...F, -8, 17], G: [...G, 4, 19], H: [...crossing(C, G, F, A), 11, 18],
      },
      draw: (at, to) => [...to('EC', 'EG', 'CG', 'DA', 'FA'), measure('37°', at('C'), -17, 52), measure('47°', at('G'), -19, -30), measure('34°', at('A'), -50, 4)],
    });
  },
  'o3-1992-4': () => sketch({
    scale: 24, pad: 26,
    alt: 'Quadrilateral ABCD with diagonal AC across the middle. D is above it and B is below. BF and DE are at right angles to AC, with F nearer to A.',
    points: { A: [0, 0, -13, 6], B: [3, -5, 0, 20], C: [10, 0, 13, 6], D: [7, 4.2, 0, -10], E: [7, 0, 0, 20], F: [3, 0, 0, -9] },
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA', 'AC', 'BF', 'DE'), square(at('F'), at('B'), at('C')), square(at('E'), at('D'), at('A'))],
  }),
  'o3-1992-5': () => {
    const [A, B, C, E] = [[0, 0], [35, 0], [27.143, 12.778], [26, 0]];
    const D = C.map((v) => v * 0.7);
    return sketch({
      scale: 8,
      alt: 'Triangle ABC with AB along the bottom. D is on AC and E is on AB. BD and CE cross at F.',
      points: { A: [...A, -12, 6], B: [...B, 12, 6], C: [...C, 4, -10], D: [...D, -8, -8], E: [...E, 0, 20], F: [...crossing(B, D, C, E), 11, -5] },
      draw: (at, to) => to('AB', 'BC', 'CA', 'BD', 'CE'),
    });
  },
  'o3-1993-02-4': () => {
    const { points, r } = around();
    return sketch({
      scale: 9, points,
      alt: 'Pentagon ABCDE around a circle. The sides touch the circle at P, Q, R, S and T: P is on DE, Q is on CD, R is on BC, S is on AB and T is on AE.',
      draw: (at, to) => [round(at, 9, [0, 0], r), ...to('AB', 'BC', 'CD', 'DE', 'EA')],
    });
  },
  'o3-1993-3': () => sketch({
    scale: 88, pad: 26,
    alt: 'A regular decagon ABCDEFGHIJ with its sides extended to make a star with 10 points, K through T.',
    points: { ...ring('ABCDEFGHIJ', 1, 72, -36, -12), ...ring('KLMNOPQRST', 1.1756, 90, -36, 13) },
    draw: (at, to) => to('TL', 'KM', 'LN', 'MO', 'NP', 'OQ', 'PR', 'QS', 'RT', 'SK'),
  }),
  'o3-1993-5': () => {
    const k = 10 * Math.SQRT1_2;
    const e = 10 / (1 + Math.SQRT2);
    return sketch({
      scale: 22,
      alt: 'Triangle ABC with AB along the bottom. D is on AC and E is on AB. Lines go from D to E and from C to E.',
      points: { A: [0, 0, -12, 6], B: [10, 0, 12, 6], C: [k, k, 0, -10], D: [e, e, -8, -7], E: [e, 0, 0, 20] },
      draw: (at, to) => to('AB', 'BC', 'CA', 'DE', 'CE'),
    });
  },
  'o3-1996-4': () => {
    const [Q, R, S, T, V] = [90, 18, -54, -126, 162].map((a) => polar(10, a));
    const [M, N, w, x, y] = [crossing(Q, T, V, R), crossing(Q, S, V, R), crossing(Q, S, R, T), crossing(R, T, V, S), crossing(V, S, Q, T)];
    return sketch({
      scale: 19, pad: 26,
      alt: 'Regular pentagon QRSTV, with Q on top, and its 5 diagonals. They make a smaller pentagon, whose top side is MN. L is the middle of MN, and QL is drawn. The diagonals of that pentagon make an even smaller one, ABCDE.',
      points: {
        ...ring('QRSTV', 10, 90, -72), M: [...M, -9, -7], N: [...N, 9, -7], L: [0, M[1], 9, -8], w, x, y,
        A: [...crossing(M, x, N, y), -11, 2], B: [...crossing(M, w, N, y), 0, -8], C: [...crossing(N, x, M, w), 11, 2],
        D: [...crossing(N, x, y, w), 8, 15], E: [...crossing(M, x, y, w), -8, 15],
      },
      draw: (at, to) => [...to('QR', 'RS', 'ST', 'TV', 'VQ', 'QS', 'QT', 'RT', 'RV', 'SV', 'Mw', 'Mx', 'Nx', 'Ny', 'wy', 'QL'), square(at('L'), at('Q'), at('M'), 8)],
    });
  },
  'o3-1996-5': () => sketch({
    scale: 24,
    alt: 'Triangle ABC with AB along the bottom. D is on AB and E is on BC. Lines go from C to D and from A to E. Angle B is 45°.',
    points: { A: [0, 0, -12, 6], B: [10, 0, 12, 6], C: [2.668, 7.332, 0, -10], D: [5.336, 0, 0, 20], E: [7.332, 2.668, 12, -4] },
    draw: (at, to) => [...to('AB', 'BC', 'CA', 'CD', 'AE'), measure('45°', at('B'), -34, -6)],
  }),
  'o3-1997-4': () => {
    const [s, c] = [Math.sin(Math.PI / 10), Math.cos(Math.PI / 10)];
    const t = (Math.sqrt(5) - 1) / 2;
    return sketch({
      scale: 190,
      alt: 'Triangle ACD with A on top. B is on side AD, and a line goes from C to B.',
      points: { A: [0, c, 0, -10], B: [-s * t, c - c * t, -13, 4], C: [s, 0, 13, 6], D: [-s, 0, -13, 6] },
      draw: (at, to) => to('AC', 'AD', 'CD', 'CB'),
    });
  },
  'o3-1997-5': () => sketch({
    scale: 15,
    alt: 'Regular hexagon ABCDEF. Lines join every other corner and make a star, with a smaller hexagon in the middle.',
    points: ring('ABCDEF', 6, 100, 60),
    draw: (at, to) => to('AB', 'BC', 'CD', 'DE', 'EF', 'FA', 'AC', 'CE', 'EA', 'BD', 'DF', 'FB'),
  }),
  'o3-1999-4': () => sketch({
    scale: 15,
    alt: 'Triangle ABC with AC along the bottom. D is on BC. Line AD splits the angle at A into two equal angles, a and a. Angle ADB is b, angle ADC is 2a and angle C is c.',
    points: { A: [0, 0, -12, 6], B: [23.66, 13.66, 12, -4], C: [10, 0, 8, 20], D: [13.66, 3.66, 14, 8] },
    draw: (at, to) => [...to('AB', 'BC', 'CA', 'AD'), measure('a', at('A'), 74, -27), measure('a', at('A'), 74, -5),
      measure('b', at('D'), -8, -12), measure('2a', at('D'), -42, 28), measure('c', at('C'), -8, -6)],
  }),
  'o3-2001-4': () => sketch({
    scale: 34,
    alt: 'AB goes down to B and DE goes down from D. BD is flat, with right angles at B and D. Line AE crosses BD at C.',
    points: { A: [0, 3, 0, -10], B: [0, 0, -12, 6], C: [2.25, 0, 8, -9], D: [6, 0, 12, 2], E: [6, -5, 12, 10] },
    draw: (at, to) => [...to('AB', 'BD', 'DE', 'AE'), square(at('B'), at('A'), at('D')), square(at('D'), at('E'), at('B')), on(at, 'A', 'B', '3', -11, 5), on(at, 'D', 'E', '5', 12, 5)],
  }),
  'o3-2001-5': () => sketch({
    scale: 4.6,
    alt: 'Quadrilateral MATH with right angles at A and H. MA is 10, MH is 40 and angle M is 120°.',
    points: { A: [0, 0, -8, -8], M: [0, -10, -13, 6], H: [34.64, -30, 0, 20], T: [51.96, 0, 10, -6] },
    draw: (at, to) => [...to('AM', 'MH', 'HT', 'TA'), square(at('A'), at('M'), at('T')), square(at('H'), at('M'), at('T')),
      on(at, 'A', 'M', '10', -14, 5), on(at, 'M', 'H', '40', -10, 16), measure('120°', at('M'), 24, 0)],
  }),
  'o3-2002-4': () => {
    const [c, s] = [Math.cos((80 * Math.PI) / 180), Math.sin((80 * Math.PI) / 180)];
    return sketch({
      scale: 150,
      alt: 'Triangle ABC with AB along the bottom and D on AB. A line goes from C to D.',
      points: { A: [-2 * c, 0, -12, 6], B: [1, 0, 12, 6], C: [-c, s, 0, -10], D: [0, 0, 0, 20] },
      draw: (at, to) => to('AB', 'BC', 'CA', 'CD'),
    });
  },
  'o3-2002-5': () => {
    const h = Math.sqrt(3) / 2;
    return sketch({
      scale: 120,
      alt: 'Trapezoid ABCD with AB on top and DC on the bottom. The diagonals cross at F. MQ goes straight down through F, from the middle of AB to the middle of DC.',
      points: { A: [0.5, h, -8, -8], B: [1.5, h, 8, -8], C: [2, 0, 12, 10], D: [0, 0, -12, 10], M: [1, h, 0, -9], Q: [1, 0, 0, 20], F: [1, (2 * h) / 3, 21, 5] },
      draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA', 'AC', 'BD', 'MQ'), square(at('Q'), at('M'), at('C'))],
    });
  },
  'o3-2003-3': () => {
    const [u, Q] = [polar(1, 72), [2, -6.155]];
    const from = (p, t, v = u) => [p[0] + v[0] * t, p[1] + v[1] * t];
    return sketch({
      scale: 23, pad: 26,
      alt: 'Parallel lines AB, through P, and CD, through Q. Line PQ goes on to S. PX splits angle BPQ in half, and QX splits angle PQD in half. Line XQ goes on to R.',
      points: {
        P: [0, 0, -11, -6], X: [2, 0, 11, -8], Q: [...Q, -13, 6], A: [...from([0, 0], -4), -12, 6], B: [...from([0, 0], 3), -12, 0],
        C: [...from(Q, -4), -12, 6], D: [...from(Q, 4), 13, 0], R: [2, -9.6, -9, 18], S: [...from(Q, 3.6, polar(1, -72)), 11, 14],
      },
      draw: (at, to) => [...to('AB', 'CD', 'XR', 'PS'), line(at('P'), at([3.4, 0]))],
    });
  },
  'o3-2004-3': () => sketch({
    scale: 22,
    alt: 'Triangle ABC. P is on AC, D is on BC and Q is on AB. Angle PDQ is a right angle. Angle CPD is x and angle DQB is y.',
    points: { A: [0, 0, -12, 6], B: [10, 0, 12, 6], C: [5, 8.66, 0, -10], D: [8, 3.464, 12, -4], P: [3.9, 6.755, -12, -2], Q: [5.22, 0, 0, 20] },
    draw: (at, to) => [...to('AB', 'BC', 'CA', 'PD', 'DQ'), square(at('D'), at('P'), at('Q')), measure('x°', at('P'), 19, 0), measure('y°', at('Q'), 21, -6)],
  }),
  'o3-2004-4': () => {
    const h = 3 * Math.sqrt(3);
    return sketch({
      scale: 11.5, pad: 26,
      alt: 'Regular hexagon ABCDEF with AB on top. Squares are attached to sides BC, DE and FA. The outside corners are P and U on the left square, Q and R on the right one, and T and S on the bottom one.',
      points: {
        A: [-3, h, 4, 18], B: [3, h, -4, 18], C: [6, 0, -14, 6], D: [3, -h, -9, -7], E: [-3, -h, 9, -7], F: [-6, 0, 14, 6],
        P: [-3 - h, h + 3, 0, -10], U: [-6 - h, 3, -12, 6], Q: [3 + h, h + 3, 0, -10], R: [6 + h, 3, 12, 6], T: [-3, -h - 6, -12, 10], S: [3, -h - 6, 12, 10],
      },
      draw: (at, to) => to('AB', 'BC', 'CD', 'DE', 'EF', 'FA', 'AP', 'PU', 'UF', 'BQ', 'QR', 'RC', 'ET', 'TS', 'SD'),
    });
  },
  'o3-2007-4': () => {
    const [A, B, C] = [-116.4, -65, -13.6].map((a) => polar(8, a));
    return sketch({
      scale: 21,
      alt: 'O is the center of the polygon, and A, B and C are three corners in a row. Lines go from O to each one, and from A to B and B to C. Angle AOB is θ, angle OAB is φ and angle OCB is β. AB goes on past B, and the angle from that line to BC is γ.',
      points: { O: [0, 0, 0, -10], A: [...A, -13, 8], B: [...B, 0, 21], C: [...C, 13, 6], z: [B[0] + (B[0] - A[0]) * 0.7, B[1] + (B[1] - A[1]) * 0.7] },
      draw: (at, to) => [...to('OA', 'OB', 'OC', 'AB', 'BC'), ...dashed(at, 'Bz'), measure('θ', at('O'), 0, 34), measure('φ', at('A'), 22, -9), measure('β', at('C'), -24, 13), measure('γ', at('B'), 27, -3)],
    });
  },
  'o3-2008-4': () => {
    const at60 = ring('AFEDCB', 6, 180, -60);
    const middle = (p, q, dx, dy) => [(at60[p][0] + at60[q][0]) / 2, (at60[p][1] + at60[q][1]) / 2, dx, dy];
    return sketch({
      scale: 17,
      alt: 'Regular hexagon ABCDEF with EF on top and BC on the bottom. P is the midpoint of AB, Q is the midpoint of EF and R is the midpoint of DE. Triangle PQR is drawn.',
      points: { ...at60, P: middle('A', 'B', -12, 10), Q: middle('E', 'F', 0, -9), R: middle('D', 'E', 13, -2) },
      draw: (at, to) => to('AB', 'BC', 'CD', 'DE', 'EF', 'FA', 'PQ', 'QR', 'RP'),
    });
  },
  'o3-2008-5': () => sketch({
    scale: 10,
    alt: 'Square PQRS inside regular octagon ABCDEFGH. The square’s diagonals go on to the corners B, F, D and H of the octagon. A line goes from G, the top corner, to R, the top right corner of the square.',
    points: { ...ring('ABCDEFGH', 5 + 5 * Math.SQRT2, 180, 45), P: [-5, -5, -5, 20], Q: [5, -5, 5, 20], R: [5, 5, 15, 10], S: [-5, 5, -14, 10] },
    draw: (at, to) => to('AB', 'BC', 'CD', 'DE', 'EF', 'FG', 'GH', 'HA', 'PQ', 'QR', 'RS', 'SP', 'BF', 'DH', 'GR'),
  }),
  'o3-2009-3': () => sketch({
    scale: 24,
    alt: 'Triangle ABC with CB along the bottom and A on top. D is on CB, and a line goes from A to D.',
    points: { A: [1.91, 5.878, 0, -10], B: [10, 0, 12, 6], C: [0, 0, -12, 6], D: [3.82, 0, 0, 20] },
    draw: (at, to) => to('AB', 'CB', 'AC', 'AD'),
  }),
  'o3-2009-4': () => sketch({
    scale: 22, pad: 26,
    alt: 'A quadrilateral that bends in at one corner. At each corner, an arc goes around the outside from one side to the next.',
    points: { a: [0, 0], b: [4.2, 6.5], c: [5.6, 2.6], d: [9.6, 0.4] },
    draw: (at, to) => [...to('ab', 'bc', 'cd', 'da'), turn(at('a'), at('d'), at('b'), 15), turn(at('b'), at('a'), at('c'), 15), turn(at('c'), at('b'), at('d'), 15), turn(at('d'), at('c'), at('a'), 15)],
  }),
  'o3-2009-5': () => sketch({
    scale: 28,
    alt: 'Parallelogram ABCD with AB on the bottom and both diagonals drawn. AD is 5 and DC is 6.',
    points: { A: [0, 0, -12, 8], B: [6, 0, 8, 20], C: [9, 4, 12, -2], D: [3, 4, -8, -8] },
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA', 'AC', 'BD'), on(at, 'A', 'D', '5', -12, 0), on(at, 'D', 'C', '6', 0, -8)],
  }),
  'o3-2010-3': () => {
    const u = polar(1, 55);
    const V = [7.6, 3];
    return sketch({
      scale: 19, pad: 20,
      alt: 'Parallel lines n, on top, and p. Line l slants up across both, and makes an angle of a with n. Ray m starts between the lines and goes up, parallel to l. Ray q starts at the same place, at a right angle to m, and goes down across p, where it makes an angle of x with p.',
      points: { a: [-2, 9], b: [15, -2.6], V },
      draw: (at) => {
        const [low, high] = [[1.2 - u[0] * 2, -u[1] * 2], [1.2 + u[0] * 10.4, u[1] * 10.4]];
        const [m, q] = [[V[0] + u[0] * 6.4, V[1] + u[1] * 6.4], [V[0] + u[1] * 8.4, V[1] - u[0] * 8.4]];
        return [endless(at([-2, 6]), at([15, 6])), endless(at([-2, 0]), at([15, 0])), endless(at(low), at(high)), ray(at('V'), at(m)), ray(at('V'), at(q)),
          square(at('V'), at(m), at(q)), label('n', at([-1, 6]), 0, -8), label('p', at([-1, 0]), 0, -8), label('l', at(low), 14, 0), label('m', at(m), 14, 8), label('q', at(q), 12, 2),
          measure('a°', at([1.2 + 6 / Math.tan((55 * Math.PI) / 180), 6]), 22, -7), measure('x°', at([V[0] + 3 / Math.tan((35 * Math.PI) / 180), 0]), -34, -6)];
      },
    });
  },
  'o3-2010-5': () => {
    const h = Math.sqrt(240);
    return sketch({
      scale: 17,
      alt: 'Triangle ABC with BC on the bottom and its three medians drawn. They cross at Q. BD is the median from B, and D is on AC.',
      points: { A: [4, h, 0, -10], B: [0, 0, -12, 6], C: [8, 0, 12, 6], D: [6, h / 2, 13, 0], Q: [4, h / 3, 14, 7], e: [2, h / 2], m: [4, 0] },
      draw: (at, to) => to('AB', 'BC', 'CA', 'BD', 'Ce', 'Am'),
    });
  },
  'o3-2012-4': () => {
    const u = polar(1, 52);
    const along = (t) => [8 - u[0] * t, -u[1] * t];
    const F = along(3.757);
    return sketch({
      scale: 25,
      alt: 'Parallelogram ABCD with BC on top and AD on the bottom. CD goes on to E, and AE is drawn. F is on DE. AF and DG are drawn, and G is on AF. Angle B is 128° and angle E is 73°.',
      points: {
        A: [0, 0, -13, 4], B: [u[0] * 5, u[1] * 5, -6, -9], C: [8 + u[0] * 5, u[1] * 5, 8, -8], D: [8, 0, 14, 6], E: [...along(6.853), 0, 21],
        F: [...F, 13, 8], G: [...crossing([0, 0], F, [8, 0], [8 - Math.cos((26 * Math.PI) / 180), -Math.sin((26 * Math.PI) / 180)]), -4, 19],
      },
      draw: (at, to) => [...to('AB', 'BC', 'AD', 'CE', 'AE', 'AF', 'DG'), measure('128°', at('B'), 18, 18), measure('73°', at('E'), -1, -28)],
    });
  },
  'o3-2013-3': () => sketch({
    scale: 32, pad: 24,
    alt: 'Parallel lines p, on top, and n. A bent path joins them, with its corner on the right. Angle 1 is at p, angle 2 is at the corner and angle 3 is at n, all on the left side of the path.',
    points: { l: [3, 4], r: [11, 0], t: [8, 4], v: [8.6, 0.6], u: [7.885, 0] },
    draw: (at) => {
      const [T, V, U] = [[7.6, 4], [7.6 + 2.2 / Math.tan((80 * Math.PI) / 180), 1.8], [7.6 + 2.2 / Math.tan((80 * Math.PI) / 180) - 1.8 / Math.tan((40 * Math.PI) / 180), 0]];
      return [endless(at([3, 4]), at([11, 4])), endless(at([3, 0]), at([11, 0])), line(at(T), at(V)), line(at(V), at(U)),
        label('p', at([3.8, 4]), 0, -8), label('n', at([3.8, 0]), 0, -8), measure('1', at(T), -10, 18), measure('2', at(V), -14, 3), measure('3', at(U), -6, -9)];
    },
  }),
  'o3-2013-4': () => sketch({
    scale: 50,
    alt: 'Two rows of 4 dots on a square grid. A is the first dot of the top row. B is the third dot and C is the fourth dot of the bottom row.',
    points: { A: [0, 1, 0, -11], B: [2, 0, 0, 21], C: [3, 0, 0, 21] },
    draw: (at) => [0, 1, 2, 3].flatMap((x) => [0, 1].map((y) => round(at, 50, [x, y], 0.05, 'mm-dot'))),
  }),
  'o3-2013-5': () => sketch({
    scale: 80,
    alt: 'Regular octagon ABCDEFGH with GF on top and BC on the bottom. A dashed line goes from A, on the left, to E, the opposite corner.',
    points: ring('ABCDEFGH', 1, 202.5, 45),
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DE', 'EF', 'FG', 'GH', 'HA'), ...dashed(at, 'AE')],
  }),
  'o3-2014-5': () => sketch({
    scale: 12,
    alt: 'Quadrilateral ABCD with diagonals AC, flat, and BD, straight up, that cross at T. P, Q, R and S are the midpoints of AD, DC, CB and BA. Dashed lines join T to R, R to S, S to P, P to Q and Q to T.',
    points: { A: [-5, 0, -12, 6], B: [0, -10, 0, 20], C: [16, 0, 13, 6], D: [0, 12, 0, -10], P: [-2.5, 6, -11, -4], Q: [8, 6, 10, -5], R: [8, -5, 10, 15], S: [-2.5, -5, -11, 12], T: [0, 0, -9, -7] },
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA', 'AC', 'BD'), ...dashed(at, 'TR', 'RS', 'SP', 'PQ', 'QT')],
  }),
};
