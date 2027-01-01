// The diagrams, drawn to scale as SVG strings from the numbers in each problem. No DOM.

const f = (n) => Number(n.toFixed(2));
const line = ([x1, y1], [x2, y2], cls = 'mm-line') =>
  `<line class="${cls}" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"/>`;
const label = (text, [x, y], dx = 0, dy = 0, cls = 'mm-point') =>
  `<text class="${cls}" x="${f(x + dx)}" y="${f(y + dy)}">${text}</text>`;
const dot = ([x, y]) => `<circle class="mm-dot" cx="${f(x)}" cy="${f(y)}" r="3"/>`;
const svg = (width, height, alt, parts) =>
  `<svg class="mm-svg" viewBox="0 0 ${width} ${height}" style="max-width:${width}px" role="img" aria-label="${alt}">${parts.join('')}</svg>`;
const between = ([x1, y1], [x2, y2], t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];

function parallelSegments() {
  const F = [370, 210];
  const A = [90, 210];
  const G = [190, 50];
  const bottom = ['A', 'B', 'C', 'D', 'E'];
  const side = ['G', 'H', 'I', 'J', 'K'];
  const parts = [line([30, 210], F), line(between(F, G, 1.2), F)];
  bottom.forEach((name, i) => {
    const p = between(A, F, i / 5);
    const q = between(G, F, i / 5);
    parts.push(line(p, q), dot(p), dot(q), label(name, p, 0, 24), label(side[i], q, 14, -8));
  });
  parts.push(dot(F), label('F', F, 0, 24));
  return svg(420, 245, 'Parallel segments AG, BH, CI, DJ and EK join line AF to line GF, which meet at F. '
    + 'A, B, C, D, E, F are evenly spaced along the bottom.', parts);
}

function fiveSquares(withRise = false) {
  const scale = 7.2;
  const base = 232;
  const sides = [0, 1, 2, 3, 4].map((i) => 3 * (5 / 3) ** i);
  const x0 = 78; // left side of the first square
  const P = [x0 - 4.5 * scale, base];
  const parts = [line([14, base], [548, base])];
  let x = x0;
  const lefts = [];
  sides.forEach((s) => {
    const w = s * scale;
    lefts.push(x);
    parts.push(`<rect class="mm-shape" x="${f(x)}" y="${f(base - w)}" width="${f(w)}" height="${f(w)}"/>`);
    x += w;
  });
  const slope = 2 / 3;
  const at = (px) => [px, base - (px - P[0]) * slope];
  parts.push(line(P, at(lefts[4] + 45)));
  parts.push(dot([22, base]), label('A', [22, base], 0, 24), dot(P), label('P', P, 0, 24));
  parts.push(dot([540, base]), label('B', [540, base], 0, 24), label('Q', at(lefts[4] + 45), 4, -8));
  const middle = (i) => [lefts[i] + (sides[i] * scale) / 2, base - (sides[i] * scale) / 2];
  parts.push(label('3', middle(0), 0, 5, 'mm-measure'), label('5', middle(1), 0, 5, 'mm-measure'));
  parts.push(label(withRise ? '625/27' : '?', middle(4), 0, 6, 'mm-measure'));
  if (withRise) {
    parts.push(label('25/3', middle(2), 0, 5, 'mm-measure'), label('125/9', middle(3), 0, 5, 'mm-measure'));
  }
  return svg(560, 265, 'Five squares side by side on line AB, each taller than the one before. '
    + 'The top left corner of each is on line PQ. The first two have sides 3 and 5; the last is the largest.', parts);
}

function letterW() {
  const s = 19;
  const [cx, base] = [190, 180];
  const at = (x, y) => [cx + x * s, base - y * s];
  const parts = [line(at(-9.2, 0), at(9.2, 0), 'mm-thin'), line(at(0, -0.4), at(0, 9), 'mm-thin')];
  for (let x = -8; x <= 8; x += 4) if (x) parts.push(label(String(x).replace('-', '−'), at(x, 0), 0, 20, 'mm-measure'));
  parts.push(`<polyline class="mm-graph" points="${[[-8, 8], [-4, 0], [0, 8], [4, 0], [8, 8]]
    .map((p) => at(...p).map(f).join(',')).join(' ')}"/>`);
  parts.push(label('(0, 8)', at(0, 8), 32, -4, 'mm-measure'));
  return svg(380, 210, 'The graph goes from (−8, 8) down to (−4, 0), up to (0, 8), down to (4, 0) and up to (8, 8): a W.', parts);
}

function nestedRectangles() {
  const s = 2.9;
  const [left, top] = [34, 30];
  const at = (x, y) => [left + x * s, top + y * s];
  const pts = {
    D: at(0, 0), E: at(36, 0), A: at(100, 0), F: at(0, 45), P: at(8, 45), H: at(36, 45),
    C: at(0, 80), Q: at(8, 80), G: at(36, 80), B: at(100, 80),
  };
  const { A, B, C, D, E, F, G, H, P, Q } = pts;
  return svg(360, 300, 'Rectangle ABCD. EG cuts it top to bottom, making AEGB on the right. '
    + 'FH crosses the left part, making DEHF above. PQ drops from FH to the bottom, making PHGQ.', [
    `<rect class="mm-shape" x="${D[0]}" y="${D[1]}" width="${100 * s}" height="${80 * s}"/>`,
    line(E, G), line(F, H), line(P, Q),
    ...Object.values(pts).map(dot),
    label('D', D, -4, -10), label('E', E, 0, -10), label('A', A, 4, -10),
    label('F', F, -16, 5), label('P', P, 4, -9), label('H', H, 15, 5),
    label('C', C, -4, 24), label('Q', Q, 4, 24), label('G', G, 0, 24), label('B', B, 4, 24),
    label('100', at(68, 80), 0, 24, 'mm-measure'), label('80', at(100, 40), 18, 5, 'mm-measure'),
  ]);
}

function crossingSegments(withAltitude = false) {
  const s = 33;
  const [left, base] = [40, 200];
  const at = (x, y) => [left + x * s, base - y * s];
  const [A, B, C, D, E, F] = [at(0, 5), at(0, 0), at(12, 0), at(12, 3), at(0, 2), at(4.8, 0)];
  const P = at(8.4, 1.5);
  const M = at(8.4, 0);
  const parts = [
    line(A, B), line(B, C), line(C, D), line(A, C), line(E, F), line(F, D),
    `<path class="mm-thin" d="M${B[0]} ${B[1] - 12}h12v12"/>`,
  ];
  if (withAltitude) {
    parts.push(line(P, M, 'mm-dashed'), dot(M), label('M', M, 0, 24));
    parts.push(label('3.6', at(6.6, 0), 0, 20, 'mm-measure'), label('3.6', at(10.2, 0), 0, 20, 'mm-measure'));
  } else {
    parts.push(label('12', at(8.4, 0), 0, 24, 'mm-measure'));
  }
  parts.push(...[A, B, C, D, E, F, P].map(dot));
  parts.push(
    label('A', A, 0, -10), label('B', B, -4, 24), label('C', C, 4, 24), label('D', D, 0, -10),
    label('E', E, -16, 5), label('F', F, 0, 24), label('P', P, 0, -14),
    label('5', at(0, 3.5), -14, 5, 'mm-measure'), label('3', at(12, 1.5), 14, 5, 'mm-measure'),
  );
  return svg(475, 235, 'Right triangle ABC with the right angle at B. E is on AB and F is on BC, with EF parallel to AC. '
    + 'DC stands straight up at C. Segments FD and AC cross at P.'
    + (withAltitude ? ' A dashed line drops from P to M, the middle of FC.' : ''), parts);
}

function rectangleDiagonal() {
  const s = 13;
  const at = (x, y) => [30 + x * s, 25 + y * s];
  const [A, B, C, D] = [at(0, 0), at(20, 0), at(20, 15), at(0, 15)];
  const H = between(D, B, 9 / 25); // the corner's perpendicular meets the diagonal 9 from D
  const [u, v] = [between(H, D, 0.8 / 9), between(H, A, 0.8 / 12)];
  const corner = [u[0] + v[0] - H[0], u[1] + v[1] - H[1]];
  return svg(330, 250, 'A 15 by 20 rectangle with one diagonal, and a segment x from a corner meeting the diagonal at a right angle.', [
    `<rect class="mm-shape" x="${A[0]}" y="${A[1]}" width="${20 * s}" height="${15 * s}"/>`,
    line(D, B), line(A, H, 'mm-dashed'),
    `<path class="mm-thin" d="M${[u, corner, v].map((p) => p.map(f).join(' ')).join('L')}"/>`,
    ...[A, B, C, D, H].map(dot),
    label('20', at(10, 0), 0, -9, 'mm-measure'), label('15', at(0, 7.5), -16, 5, 'mm-measure'),
    label('x', between(A, H, 0.5), 13, -2, 'mm-measure'), label('25', between(D, B, 0.68), 14, 20, 'mm-measure'),
  ]);
}

function twoVs() {
  const s = 24;
  const at = (x, y) => [150 + x * s, 228 - y * s];
  const path = (cls, ...points) => `<polygon class="${cls}" points="${points.map((p) => at(...p).join(',')).join(' ')}"/>`;
  return svg(300, 250, 'The V of y = |x| and the upside-down V of y = −|x| + b cross to make a square standing on its corner, from (0, 0) up to (0, b).', [
    path('mm-area', [0, 0], [4, 4], [0, 8], [-4, 4]),
    line(at(-5.8, 0), at(5.8, 0), 'mm-thin'), line(at(0, -0.6), at(0, 9.2), 'mm-thin'),
    line(at(-5.5, 5.5), at(0, 0), 'mm-graph'), line(at(0, 0), at(5.5, 5.5), 'mm-graph'),
    line(at(-5.5, 2.5), at(0, 8), 'mm-graph'), line(at(0, 8), at(5.5, 2.5), 'mm-graph'),
    line(at(-4, 4), at(4, 4), 'mm-dashed'),
    label('(0, b)', at(0, 8), 34, -4, 'mm-measure'), label('b', at(1.6, 4), 0, -7, 'mm-measure'),
    label('b', at(0, 2), -11, 5, 'mm-measure'),
  ]);
}

function triangleChain() {
  const s = 15;
  const root3 = Math.sqrt(3);
  const at = (x, y) => [170 + x * s, 100 - y * s];
  const [top, O, W, S, X, Z] = [at(0, 5), at(0, 0), at(-5 * root3, 0), at(0, -15), at(-5 * root3, -20), at(0, -20)];
  const middle = (...points) => [0, 1].map((i) => points.reduce((sum, p) => sum + p[i], 0) / points.length);
  return svg(290, 425, 'The original triangle at the top, the first attached triangle below it, the second to its left, and the third at the bottom, the same size as the original.', [
    line(top, Z), line(W, top), line(W, O), line(W, S), line(W, X), line(X, S), line(X, Z),
    label('original', [72, 24]), label('1st', middle(W, O, S), 6, 0),
    label('2nd', middle(W, S, X), -3, 6), label('3rd', middle(S, X, Z), 4, 6),
    label('10', middle(W, top), -10, -8, 'mm-measure'), label('5', middle(top, O), 14, 5, 'mm-measure'),
    label('15', middle(O, S), 17, 5, 'mm-measure'), label('5', middle(S, Z), 14, 5, 'mm-measure'),
    label('20', middle(W, X), -17, 5, 'mm-measure'), label('5√3', middle(X, Z), 0, 22, 'mm-measure'),
  ]);
}

function altitude() {
  const s = 27;
  const [left, base] = [35, 160];
  const at = (x, y) => [left + x * s, base - y * s];
  const [M, T, H, A] = [at(0, 0), at(13, 0), at(25 / 13, 0), at(25 / 13, 60 / 13)];
  // The square corner at A, along the directions of AM and AT.
  const [toM, toT] = [M, T].map((p) => between(A, p, 13 / Math.hypot(p[0] - A[0], p[1] - A[1])));
  const corner = [toM[0] + toT[0] - A[0], toM[1] + toT[1] - A[1]];
  const path = (...points) => `<path class="mm-thin" d="M${points.map((p) => p.map(f).join(' ')).join('L')}"/>`;
  return svg(420, 195, 'Triangle MAT with the right angle at A, MA 5 and AT 12. AH drops from A straight down to side MT.', [
    line(M, T), line(M, A), line(A, T), line(A, H, 'mm-dashed'),
    path(toM, corner, toT), path([H[0] + 11, H[1]], [H[0] + 11, H[1] - 11], [H[0], H[1] - 11]),
    ...[M, A, T, H].map(dot),
    label('M', M, -6, 25), label('H', H, 0, 25), label('T', T, 6, 25), label('A', A, 0, -11),
    label('5', between(M, A, 0.5), -14, -2, 'mm-measure'), label('12', between(A, T, 0.5), 8, -10, 'mm-measure'),
  ]);
}

/**
 * A diagram from named points in the problem's own units, with y going up. `points` has
 * { A: [x, y, dx, dy] }, where dx and dy move the point's label; without them it has no label or dot.
 * `draw(at, to)` returns its parts: at('A') or at([x, y]) is a place, and to('AB', 'CD') draws lines.
 */
function sketch({ alt, scale, points, draw, pad = 34 }) {
  const xs = Object.values(points).map((p) => p[0]);
  const ys = Object.values(points).map((p) => p[1]);
  const [left, top] = [Math.min(...xs), Math.max(...ys)];
  const at = (p) => {
    const [x, y] = typeof p === 'string' ? points[p] : p;
    return [pad + (x - left) * scale, pad + (top - y) * scale];
  };
  const to = (...names) => names.map((name) => line(at(name[0]), at(name[1])));
  const named = Object.entries(points).filter(([, p]) => p.length > 2);
  return svg(Math.ceil((Math.max(...xs) - left) * scale + 2 * pad), Math.ceil((top - Math.min(...ys)) * scale + 2 * pad), alt, [
    ...draw(at, to), ...named.map(([name]) => dot(at(name))),
    ...named.map(([name, [, , dx, dy]]) => label(name, at(name), dx, dy)),
  ]);
}
const measure = (text, place, dx, dy) => label(text, place, dx, dy, 'mm-measure');

/** A square corner at `o`, between the directions of `a` and `b`. */
function square(o, a, b, size = 11) {
  const [u, v] = [a, b].map((p) => between(o, p, size / Math.hypot(p[0] - o[0], p[1] - o[1])));
  const corner = [u[0] + v[0] - o[0], u[1] + v[1] - o[1]];
  return `<path class="mm-thin" d="M${[u, corner, v].map((p) => p.map(f).join(' ')).join('L')}"/>`;
}
/** `count` short marks across the middle of a segment, for equal lengths. */
function ticks(a, b, count = 1, t = 0.5) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uy] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
  const [mx, my] = between(a, b, t);
  return Array.from({ length: count }, (_, i) => {
    const [x, y] = [mx + ux * (i - (count - 1) / 2) * 6, my + uy * (i - (count - 1) / 2) * 6];
    return line([x - uy * 7, y + ux * 7], [x + uy * 7, y - ux * 7], 'mm-thin');
  }).join('');
}

function similarPair() {
  const c = (25 + 169 - 121) / 26; // how far A is along BC
  const height = Math.sqrt(25 - c * c);
  const big = 8 / 5;
  const o = 17.5;
  return sketch({
    scale: 12, pad: 36,
    alt: 'Triangle ABC with AB 5, AC 11 and BC 13, and a bigger triangle DEF with DE 8, DF x and EF y.',
    points: {
      B: [0, 0, -6, 24], C: [13, 0, 6, 24], A: [c, height, 0, -11],
      E: [o, 0, -6, 24], F: [o + 13 * big, 0, 6, 24], D: [o + c * big, height * big, 0, -11],
    },
    draw: (at, to) => [...to('AB', 'BC', 'CA', 'DE', 'EF', 'FD'),
      measure('5', between(at('A'), at('B'), 0.5), -13, 0), measure('11', between(at('A'), at('C'), 0.5), 8, -9),
      measure('13', between(at('B'), at('C'), 0.5), 0, 24), measure('8', between(at('D'), at('E'), 0.5), -13, 0),
      measure('x', between(at('D'), at('F'), 0.5), 8, -10), measure('y', between(at('E'), at('F'), 0.5), 0, 24)],
  });
}

function isoscelesChain() {
  const h = Math.sqrt(75 ** 2 - 15 ** 2);
  return sketch({
    scale: 3.6,
    alt: 'Isosceles triangle PQR with its base QR at the bottom. S is on PR. Triangle RST stands upside down on R, and W is on TR. Triangle WRV has its base RV along the same line as QR.',
    points: {
      P: [15, h, 0, -11], Q: [0, 0, -4, 25], R: [30, 0, 0, 25], S: [18, 0.8 * h, 11, -9],
      T: [42, 0.8 * h, 12, -6], W: [39.6, 0.64 * h, 16, 4], V: [49.2, 0, 4, 25],
    },
    draw: (at, to) => to('PQ', 'QR', 'PR', 'ST', 'TR', 'WV', 'RV'),
  });
}

function markedTrapezoid(solved = false) {
  return sketch({
    scale: 11, pad: 38,
    alt: 'AB stands up at B and DC stands up at C, both at right angles to BC. E is on BC. Segments DE and AC cross at F. AB is 24 and DC is 18. Marks show AB equal to EC, and EF equal to FC.'
      + (solved ? ' A dashed line goes straight across from D to AB.' : ''),
    points: {
      A: [0, 24, 0, -11], B: [0, 0, -4, 25], C: [32, 0, 6, 25], D: [32, 18, 4, -11], E: [8, 0, 0, 25], F: [20, 9, 0, -13],
      ...(solved ? { G: [0, 18, -16, 5] } : {}),
    },
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'AD', 'AE', 'AC', 'DE'),
      square(at('B'), at('A'), at('C')), square(at('C'), at('D'), at('B')),
      ticks(at('A'), at('B'), 2, 0.62), ticks(at('E'), at('C'), 2), ticks(at('E'), at('F')), ticks(at('F'), at('C')),
      measure('18', between(at('D'), at('C'), 0.5), 17, 5),
      ...(solved ? [line(at('G'), at('D'), 'mm-dashed'), measure('6', between(at('A'), at('G'), 0.5), -13, 5),
        measure('18', between(at('G'), at('B'), 0.5), -17, 5), measure('32', between(at('G'), at('D'), 0.75), 0, 20),
        measure('8', between(at('B'), at('E'), 0.5), 0, 22), measure('24', between(at('E'), at('C'), 0.5), 0, 25)]
        : [measure('24', between(at('A'), at('B'), 0.45), -17, 5)])],
  });
}

function threeParallels() {
  const [R, S, T] = [[9, 20], [0, 0], [27, 0]];
  const on = (p, t) => between(R, p, t);
  return sketch({
    scale: 9.5,
    alt: 'Triangle RST with R at the top. P and M are on side RS, and Q and N are on side RT. PQ, MN and ST are parallel.',
    points: {
      R: [...R, 0, -11], S: [...S, -6, 24], T: [...T, 6, 24],
      P: [...on(S, 0.2), -15, 4], M: [...on(S, 0.6), -16, 4], Q: [...on(T, 0.2), 15, 2], N: [...on(T, 0.6), 15, 2],
    },
    draw: (at, to) => to('RS', 'RT', 'ST', 'PQ', 'MN'),
  });
}

function iceCreamCone() {
  const [s, cx, top] = [38, 90, 62];
  const tip = [cx, top + Math.sqrt(35) * s];
  return svg(190, 310, 'A cone with its point down and half a ball of ice cream on top. The radius is 1, the height is √35 and the slant height is 6.', [
    `<path class="mm-shape" d="M${cx - s} ${top}A${s} ${s} 0 0 1 ${cx + s} ${top}Z"/>`,
    line([cx - s, top], tip), line([cx + s, top], tip), line([cx, top], tip, 'mm-dashed'),
    square([cx, top], [cx + s, top], tip, 9),
    measure('1', [cx + s / 2, top], 0, -6), measure('√35', [cx, top + 26], -17, 0), measure('6', between([cx + s, top], tip, 0.5), 15, 5),
  ]);
}

function blocks(solved = false) {
  const [w, h] = [72, 44];
  const rows = solved
    ? [['?'], ['60', '108'], ['100', '36', '324'], ['625', '16', '81', '1296']]
    : [['?'], ['60', ''], ['', '36', ''], ['625', '', '', '1296']];
  const given = ['60', '36', '625', '1296'];
  const parts = rows.flatMap((row, r) => row.map((text, i) => {
    const [x, y] = [10 + (i + (3 - r) / 2) * w, 10 + r * h];
    return `<rect class="mm-shape" x="${x}" y="${y}" width="${w}" height="${h}"/>`
      + (text && label(text, [x + w / 2, y + h / 2 + 6], 0, 0, given.includes(text) ? '' : 'mm-measure'));
  }));
  return svg(4 * w + 20, 4 * h + 20, `Blocks stacked in rows of 1, 2, 3 and 4. ${solved
    ? 'From the bottom: 625, 16, 81, 1296; then 100, 36, 324; then 60, 108; then the top block.'
    : 'The bottom row is 625, blank, blank, 1296. The next is blank, 36, blank. The next is 60, blank. The top block is the one to find.'}`, parts);
}

function equilateralPoint() {
  const h = 5 * Math.sqrt(3);
  const p = 6.4;
  // The foot of each perpendicular is half of AP along AB, and half of PC along CB.
  const D = [p / 4, (p / 4) * Math.sqrt(3)];
  const E = [10 - (10 - p) / 4, ((10 - p) / 4) * Math.sqrt(3)];
  return sketch({
    scale: 26,
    alt: 'Equilateral triangle ABC with B at the top. P is on base AC. PD meets side AB at a right angle, and PE meets side BC at a right angle.',
    points: { A: [0, 0, -4, 25], B: [5, h, 0, -11], C: [10, 0, 4, 25], P: [p, 0, 0, 25], D: [...D, -14, -4], E: [...E, 15, -2] },
    draw: (at, to) => [...to('AB', 'BC', 'CA', 'PD', 'PE'), square(at('D'), at('P'), at('B')), square(at('E'), at('P'), at('B'))],
  });
}

function unitSquare(solved = false) {
  const x = 0.66;
  return sketch({
    scale: 190, pad: 36,
    alt: 'Unit square ABDE with A at the bottom left and B above it. Line AE goes on to G. A line from B crosses DE at F and ends at H, straight above G.'
      + (solved ? ' A dashed line goes straight across from H to K on DE.' : ''),
    points: {
      A: [0, 0, -4, 25], B: [0, 1, -4, -11], D: [1, 1, 4, -11], E: [1, 0, 0, 25], F: [1, x, 14, -6], G: [1 + x, 0, 4, 25], H: [1 + x, x * x, 4, -11],
      ...(solved ? { K: [1, x * x, -15, 5] } : {}),
    },
    draw: (at, to) => [...to('AB', 'BD', 'DE', 'AG', 'BH', 'GH'), square(at('G'), at('H'), at('A')),
      measure('1', between(at('B'), at('D'), 0.5), 0, -10), measure('1', between(at('A'), at('B'), 0.5), -15, 5),
      measure('1', between(at('A'), at('E'), 0.5), 0, 24),
      ...(solved ? [line(at('K'), at('H'), 'mm-dashed'), measure('x', between(at('K'), at('H'), 0.5), 0, 20), measure('1 − x', between(at('D'), at('F'), 0.5), 27, 5)] : [])],
  });
}

function similarFan() {
  const turn = Math.acos((40 * 40 + 36 * 36 - 20 * 20) / (2 * 40 * 36)); // the angle at A in both triangles
  const spot = (r, k) => [r * Math.sin(k * turn - 0.62), -r * Math.cos(k * turn - 0.62)];
  const [G, M, N] = [spot(40, 0), spot(36, 1), spot(32.4, 2)];
  const on = (p, i) => between([0, 0], p, i / 6);
  const points = { A: [0, 0, 0, -11], G: [...G, -4, 24], M: [...M, 4, 25], N: [...N, 16, 6] };
  'BCDEF'.split('').forEach((name, i) => { points[name] = [...on(G, i + 1), -14, 0]; });
  return sketch({
    scale: 7.4, points,
    alt: 'Triangles AGM and AMN share side AM. B, C, D, E and F cut AG into six equal parts. Segments from them, parallel to GM, meet AM, and from there segments parallel to MN meet AN.',
    draw: (at, to) => [...to('AG', 'GM', 'AM', 'MN', 'AN'),
      ...[1, 2, 3, 4, 5].flatMap((i) => [line(at(on(G, i)), at(on(M, i)), 'mm-thin'), line(at(on(M, i)), at(on(N, i)), 'mm-thin')])],
  });
}

function lamppost() {
  const s = 11;
  const at = (x, y) => [40 + x * s, 222 - y * s];
  return svg(370, 250, 'A lamppost L feet tall, and a 6 foot man 18 feet from it. A line from the top of the lamppost over his head meets the ground 9 feet past him.', [
    line(at(-1, 0), at(28.5, 0), 'mm-thin'), line(at(0, 0), at(0, 18)), line(at(18, 0), at(18, 6)), line(at(0, 18), at(27, 0), 'mm-dashed'),
    dot(at(0, 18)), dot(at(18, 6)), dot(at(27, 0)),
    measure('L', at(0, 9), -14, 5), measure('6', at(18, 3), -12, 5), measure('18', at(9, 0), 0, 21), measure('9', at(22.5, 0), 0, 21),
  ]);
}

function triangleFan() {
  // B is the center; each triangle turns on from the last. Right angles at B, C and E.
  const turn = Math.atan2(4, 3);
  const spot = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
  const a = Math.PI + 0.18;
  const c = a - Math.PI / 2;
  const d = c - Math.atan2(32, 24);
  const points = {
    B: [0, 0, 0, 25], A: [...spot(18, a), -6, 24], C: [...spot(24, c), -4, -11], D: [...spot(40, d), 10, -8], E: [...spot(30, d - turn), 4, 25],
  };
  return sketch({
    scale: 6.4, points,
    alt: 'Triangle ABC, triangle BCD on its side BC, and triangle EBD on side BD, all around the point B.',
    draw: (at, to) => to('AB', 'BC', 'CA', 'CD', 'BD', 'BE', 'DE'),
  });
}

function reflectedParallelogram(solved = false) {
  const h = 3 * Math.sqrt(3); // D is 6 from A, up at 60°
  return sketch({
    scale: 15,
    alt: 'Parallelogram ABCD with A at the bottom left and D above it. A′ is below and to the right, and triangle ABA′ shares side AB.'
      + (solved ? ' Line CB goes on down to E, the middle of AA′, where it makes a right angle.' : ''),
    points: {
      A: [0, 0, -15, 5], B: [12, 0, 14, 0], C: [15, h, 8, -9], D: [3, h, -6, -9], 'A′': [18, -6 * Math.sqrt(3), 8, 22],
      ...(solved ? { E: [9, -3 * Math.sqrt(3), -5, 24] } : {}),
    },
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA'), line(at('A'), at('A′')), line(at('B'), at('A′')),
      measure('12', between(at('A'), at('B'), 0.55), 0, -7), measure('60°', at('A'), 33, -9),
      ...(solved ? [line(at('B'), at('E'), 'mm-dashed'), square(at('E'), at('B'), at('A′')),
        measure('6', between(at('B'), at('E'), 0.55), -12, 2), ticks(at('A'), at('E')), ticks(at('E'), at('A′'))] : [])],
  });
}

function threePieces() {
  return sketch({
    scale: 82, pad: 40,
    alt: 'A rectangle a tall and x wide. One cut goes top to bottom. The part to its right is cut in half across.',
    points: { TL: [0, 2], TR: [3, 2], BL: [0, 0], BR: [3, 0] },
    draw: (at) => [
      `<rect class="mm-shape" x="${at([0, 2])[0]}" y="${at([0, 2])[1]}" width="${3 * 82}" height="${2 * 82}"/>`,
      line(at([1, 2]), at([1, 0])), line(at([1, 1]), at([3, 1])), measure('a', at([0, 1]), -16, 5), measure('x', at([1.5, 0]), 0, 24)],
  });
}

function rectangleTriangle() {
  return sketch({
    scale: 32,
    alt: 'Rectangle ABCD with D at the top left and A at the top right. M is the middle of AB on the right side. N is on CB at the bottom, a third of the way from C. Triangle DMN is drawn.',
    points: { D: [0, 5.3, -4, -11], A: [9, 5.3, 4, -11], B: [9, 0, 4, 25], C: [0, 0, -4, 25], M: [9, 2.65, 16, 5], N: [3, 0, 0, 25] },
    draw: (at, to) => to('DA', 'AB', 'BC', 'CD', 'DM', 'MN', 'DN'),
  });
}

function dartboard() {
  const [c, rings] = [120, [92, 62, 30]];
  return svg(240, 240, 'A square board with three circles around one center. The middle circle scores 10, the ring around it 7, the outer ring 3, and the corners outside the circles 0.', [
    '<rect class="mm-line" x="10" y="10" width="220" height="220"/>',
    ...rings.map((r, i) => `<circle class="${i % 2 ? 'mm-paper' : 'mm-shape'}" cx="${c}" cy="${c}" r="${r}"/>`),
    label('0', [26, 34]), label('3', [c - 77, c + 6]), label('7', [c - 46, c + 6]), label('10', [c, c + 6]),
  ]);
}

function prism() {
  const at = (x, y) => [20 + x, 20 + y];
  const [A, B, C] = [at(0, 78), at(26, 32), at(92, 112)]; // the near triangle
  const [D, E, F] = [A, B, C].map(([x, y]) => [x + 190, y - 30]);
  return svg(320, 175, 'A triangular prism lying on its side. Its length is 8 and its ends are equilateral triangles.', [
    line(A, B), line(B, C), line(C, A), line(B, E), line(C, F), line(E, F),
    line(A, D, 'mm-dashed'), line(D, E, 'mm-dashed'), line(D, F, 'mm-dashed'),
    measure('8', between(C, F, 0.5), 4, 24),
  ]);
}

function petals() {
  const [o, s] = [14, 220];
  const h = s / 2;
  // Each petal runs from a corner to the center along two of the half circles.
  const petal = (x, y) => `<path class="mm-shape" d="M${x} ${y}A${h} ${h} 0 0 1 ${o + h} ${o + h}A${h} ${h} 0 0 1 ${x} ${y}Z"/>`;
  return svg(s + 2 * o, s + 2 * o, 'A square with a half circle on each side, reaching in to the center. They overlap in four petals, one from each corner to the center.', [
    `<rect class="mm-line" x="${o}" y="${o}" width="${s}" height="${s}"/>`,
    petal(o, o), petal(o + s, o), petal(o + s, o + s), petal(o, o + s),
  ]);
}

function trapezoidMidline() {
  return sketch({
    scale: 26, pad: 42,
    alt: 'Trapezoid RSWV with the short base RS at the top and VW at the bottom. TU joins the middles of the two legs.',
    points: { R: [3, 6, -4, -11], S: [7.5, 6, 4, -11], V: [0, 0, -6, 24], W: [10.5, 0, 6, 24], T: [1.5, 3, -16, 5], U: [9, 3, 16, 5] },
    draw: (at, to) => [...to('RS', 'SW', 'WV', 'VR', 'TU'), measure('2x − 10', between(at('R'), at('S'), 0.5), 0, -11),
      measure('x + 152', between(at('T'), at('U'), 0.5), 0, -8), measure('6x + 20', between(at('V'), at('W'), 0.5), 0, 24)],
  });
}

function rectangleBesideTriangle() {
  return sketch({
    scale: 3.7, pad: 36,
    alt: 'A rectangle with a right triangle standing against its right side. Together they are 60 cm wide. The triangle is 18 cm wide with a hypotenuse of 82 cm, and it is taller than the rectangle by x.',
    points: { A: [0, 0], B: [60, 0], C: [42, 80], D: [0, 54], E: [42, 54], F: [42, 0], G: [0, -12] },
    draw: (at, to) => [...to('AB', 'FC', 'CB', 'AD', 'DE'), square(at('F'), at('C'), at('B')),
      measure('x', between(at('E'), at('C'), 0.5), -13, 5), measure('82 cm', between(at('C'), at('B'), 0.45), 36, 0),
      measure('18 cm', between(at('F'), at('B'), 0.5), 0, 21), line(at([0, -9]), at([60, -9]), 'mm-thin'),
      line(at([0, -7]), at([0, -11]), 'mm-thin'), line(at([60, -7]), at([60, -11]), 'mm-thin'), measure('60 cm', at([30, -9]), 0, 21)],
  });
}

function twoCones() {
  const [s, r, near] = [12, 6.72, 1.96]; // the circle is 7²/25 from the near tip
  const at = (x, y) => [20 + x * s, 105 - y * s];
  const [L, R, top, low, mid] = [at(0, 0), at(25, 0), at(near, r), at(near, -r), at(near, 0)];
  return svg(340, 210, 'Two cones on their sides that share a circular base, with tips 25 apart. The radius r goes from the middle of the circle to its edge. The sides of the triangle are 7 and 24.', [
    `<ellipse class="mm-shape" cx="${f(mid[0])}" cy="${mid[1]}" rx="13" ry="${f(r * s)}"/>`,
    line(L, top), line(L, low), line(R, top), line(R, low), line(L, R, 'mm-dashed'), line(mid, top, 'mm-dashed'),
    measure('25', between(mid, R, 0.45), 0, 20), measure('r', between(mid, top, 0.45), 21, 5), measure('7', between(L, top, 0.5), -10, 0), measure('24', between(top, R, 0.5), 8, -9),
  ]);
}

function nestedRightTriangles() {
  const long = Math.sqrt(1000);
  const b = long - 56 / 3;
  // E is the foot of the perpendicular from B to DC: EC is BC times cos C.
  const ec = ((56 / 3) * long) / 35;
  return sketch({
    scale: 11,
    alt: 'Right triangle DAC with the right angle at A and D above it. B is on AC and E is on DC. BE meets DC at a right angle.',
    points: { A: [0, 0, -4, 25], D: [0, 15, -4, -11], C: [long, 0, 6, 25], B: [b, 0, 0, 25], E: [long - ec * (long / 35), ec * (15 / 35), 8, -10] },
    draw: (at, to) => [...to('AD', 'DC', 'AC', 'BE'), square(at('A'), at('D'), at('C')), square(at('E'), at('B'), at('D'), 9),
      measure('15', between(at('A'), at('D'), 0.5), -15, 5), measure('8', between(at('B'), at('E'), 0.5), -11, 2)],
  });
}

function squarePattern() {
  const s = 24;
  let x = 10;
  const parts = [];
  for (const n of [1, 2, 3, 4]) {
    for (let row = 0; row < n; row += 1) for (let col = 0; col < n; col += 1) {
      const shaded = Math.max(row, col) % 2;
      parts.push(`<rect class="${shaded ? 'mm-fill' : 'mm-line'}" x="${x + col * s}" y="${10 + row * s}" width="${s}" height="${s}"/>`);
    }
    x += n * s + 26;
  }
  return svg(x - 16, 4 * s + 20, 'Four square grids, 1 by 1 up to 4 by 4. The first square is unshaded. Each grid adds an L-shaped border on the right and bottom: shaded, then unshaded, then shaded.', parts);
}

function target() {
  const s = 20;
  const sides = [12.3, 10.6, 8.9, 7.2, 5.5, 3.8, 2.1];
  return svg(270, 270, 'Seven squares around one center. The regions between them are white and blue by turns, starting with white in the middle. The third white region is marked 3rd.', [
    ...sides.map((side, i) => `<rect class="${i % 2 ? 'mm-fill' : 'mm-paper'}" x="${f(135 - (side * s) / 2)}" y="${f(135 - (side * s) / 2)}" width="${f(side * s)}" height="${f(side * s)}"/>`),
    label('1st', [135, 141]), label('2nd', [135, 135 - 4.65 * s / 2 + 6]), label('3rd', [135, 135 - 8.05 * s / 2 + 6]),
  ]);
}

/** A curved mark inside the angle at `o`, from the direction of `a` to the direction of `b`. */
function arc(o, a, b, r = 20) {
  const [u, v] = [a, b].map((p) => between(o, p, r / Math.hypot(p[0] - o[0], p[1] - o[1])));
  const turn = (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  return `<path class="mm-thin" d="M${u.map(f).join(' ')}A${r} ${r} 0 0 ${turn > 0 ? 1 : 0} ${v.map(f).join(' ')}"/>`;
}
const polar = (r, degrees) => [r * Math.cos((degrees * Math.PI) / 180), r * Math.sin((degrees * Math.PI) / 180)];

function cutTriangle(solved = false) {
  const tan = (d) => Math.tan((d * Math.PI) / 180);
  const h = 7;
  const [a, d] = [-h / tan(50), h / tan(60)];
  const at = ([x, y]) => [165 + x * 17, 30 + (h - y) * 17];
  const [A, B, D] = [at([a, 0]), at([0, h]), at([d, 0])];
  const [left, E] = [at([-8.6, 0]), at([8.6, 0])];
  const [low, C] = [at([a - 2 / tan(50), -2]), at([d + 2 / tan(60), -2])];
  return svg(340, 205, 'Parallel lines L and M, with M below. Lines BA and BC start at B above both and cross them. BA crosses M at A, and BC crosses M at D. E is on M to the right of D. The angle at B is 70 degrees, and the angle below M to the left of A is 50 degrees.', [
    line(at([-8.6, 3.2]), at([8.6, 3.2])), line(left, E), line(B, low), line(B, C),
    arc(B, A, D, 24), arc(A, left, low, 20), arc(D, B, E, 17), ...[A, B, D].map(dot), dot(C),
    label('L', at([-8.6, 3.2]), 0, -9), label('M', left, 0, -9), label('E', E, 0, -9), label('B', B, 0, -10),
    label('A', A, 11, 19), label('D', D, -10, 20), label('C', C, 14, 3),
    measure('70°', B, 0, 46), measure('50°', A, -36, 20),
    ...(solved ? [measure('50°', A, 44, -7), measure('60°', D, -34, -7), measure('120°', D, 44, -13)] : []),
  ]);
}

function notchedOctagon(solved = false) {
  const names = [...'GFEDCBAH'];
  const points = Object.fromEntries(names.map((name, i) => {
    const [x, y] = polar(5, -22.5 + 45 * i);
    return [name, [x, y, x * 3.2, 6 - y * 3.2]];
  }));
  points.I = [0, 0, 0, 24];
  const inside = ['AC', 'AD', 'BD', 'BE', 'BI', 'CE', 'CF', 'CI', 'DF', 'DG', 'DI', 'EG', 'EH', 'EI', 'FH', 'FI', 'GI'];
  return sketch({
    scale: 24,
    alt: 'A regular octagon ABCDEFGH with side AH taken away. I is at the center, and sides AI and HI make a notch.'
      + (solved ? ' The 17 diagonals inside it are drawn.' : ''),
    points,
    draw: (at, to) => [...(solved ? inside.map((name) => line(at(name[0]), at(name[1]), 'mm-thin')) : [line(at('A'), at('H'), 'mm-dashed')]),
      ...to('AB', 'BC', 'CD', 'DE', 'EF', 'FG', 'GH', 'HI', 'IA')],
  });
}

function crossingLines() {
  const [l, p] = [160, 30];
  return sketch({
    scale: 26, pad: 36,
    alt: 'Lines LN and EP cross at A. L is up and to the left, P is up and to the right, E is down and to the left, and N is down and to the right.',
    points: { A: [0, 0, 0, -14], L: [...polar(5, l), -4, -11], N: [...polar(5, l + 180), 4, 25], P: [...polar(4.5, p), 4, -11], E: [...polar(4.5, p + 180), -4, 25] },
    draw: (at, to) => to('LN', 'EP'),
  });
}

function zigzag(solved = false) {
  const [c, t] = [[7.4, 3.5], (d) => Math.tan((d * Math.PI) / 180)];
  const [top, low] = [[c[0] - 4.2 / t(35), c[1] + 4.2], [c[0] - 3.5 / t(40), 0]];
  return sketch({
    scale: 30, pad: 36,
    alt: 'Parallel lines AB on top and CD below. A segment drops to the right from AB to a point between the lines, making an angle of 2x + 25 degrees with AB. From there a segment drops to the left to CD, making 40 degrees with CD. The angle between the segments is x + 70 degrees.'
      + (solved ? ' A dashed line through the middle point is parallel to both.' : ''),
    points: { A: [0, 7.7, 0, -11], B: [9.5, 7.7, 0, -11], C: [0, 0, 0, 25], D: [9.5, 0, 0, 25], T: top, U: low, V: c },
    draw: (at, to) => [...to('AB', 'CD', 'TV', 'VU'), arc(at('T'), at('V'), at('B'), 34), arc(at('U'), at('V'), at('D'), 30), arc(at('V'), at('T'), at('U'), 26),
      measure('(2x + 25)°', at('T'), 104, 25), measure('40°', at('U'), 50, -11),
      ...(solved ? [line(at([0, c[1]]), at([9.5, c[1]]), 'mm-dashed'), measure('(2x + 25)°', at('V'), -104, -13), measure('40°', at('V'), -62, 23)]
        : [measure('(x + 70)°', at('V'), -72, 6)])],
  });
}

function parallelPairs(solved = false) {
  // The parallelogram ABCD with angle A = 80 degrees and angle ABD = 25 degrees.
  const long = 6.6;
  const side = (long * Math.sin((25 * Math.PI) / 180)) / Math.sin((75 * Math.PI) / 180);
  const [ux, uy] = polar(1, 80);
  const [B, A, C, D] = [[0, side * uy], [long, side * uy], [-side * ux, 0], [long - side * ux, 0]];
  const along = ([x, y], t) => [x + ux * t, y + uy * t];
  return sketch({
    scale: 38, pad: 34,
    alt: 'Parallel lines MP above NQ, crossed by parallel lines FK and HJ. They meet at B and A on MP, and at C and D on NQ. Segment BD is drawn. Angle BAD is 80, angle CBD is 3x and angle ABD is x.',
    points: {
      M: [-2, B[1], 0, -11], P: [long + 2, B[1], 0, -11], N: [-2.4, 0, 0, 25], Q: [long + 1.8, 0, 0, 25],
      B: [...B, -14, -10], A: [...A, 14, 23], C: [...C, -14, -10], D: [...D, 15, 23],
      K: [...along(B, 1.6), -16, 5], F: [...along(C, -1.6), -16, 5], H: [...along(A, 1.6), 16, 5], J: [...along(D, -1.6), 16, 5],
    },
    draw: (at, to) => [...to('MP', 'NQ', 'FK', 'HJ', 'BD'), measure(solved ? '75°' : '3x', at('B'), 17, 42),
      measure(solved ? '25°' : 'x', at('B'), 80, 19), measure('80°', at('A'), -25, 23),
      ...(solved ? [measure('25°', at('D'), -66, -8), measure('80°', at('D'), -26, 23)] : [])],
  });
}

function rightTrapezoid() {
  const rest = Math.sqrt(57);
  return sketch({
    scale: 13,
    alt: 'A trapezoid with a top base of 15, a left side of 8 that makes right angles with both bases, and a slanted right side of 11. A dashed height of 8 splits the bottom base into 15 and the square root of 57. Both diagonals are drawn.',
    points: { A: [0, 0], B: [0, 8], C: [15, 8], D: [15 + rest, 0], E: [15, 0] },
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA'), line(at('C'), at('E'), 'mm-dashed'), line(at('A'), at('C'), 'mm-thin'), line(at('B'), at('D'), 'mm-thin'),
      square(at('A'), at('B'), at('D')), square(at('B'), at('A'), at('C')), measure('15', between(at('B'), at('C'), 0.5), 0, -9), measure('8', between(at('A'), at('B'), 0.5), -13, 5),
      measure('11', between(at('C'), at('D'), 0.5), 17, -4), measure('8', between(at('C'), at('E'), 0.25), 11, 5), measure('15', between(at('A'), at('E'), 0.5), 0, 23), measure('√57', between(at('E'), at('D'), 0.5), 0, 23)],
  });
}

function trapezoidDiagonals() {
  return sketch({
    scale: 26,
    alt: 'Isosceles trapezoid ABCD with base BC, 6, on top and base AD, 10, at the bottom. The diagonals cross at P. QR goes through P, parallel to the bases, with Q on AB and R on CD.',
    points: { A: [0, 0, -6, 23], D: [10, 0, 6, 23], B: [2, 7, -4, -11], C: [8, 7, 4, -11], P: [5, 4.375, 0, -13], Q: [1.25, 4.375, -16, 5], R: [8.75, 4.375, 16, 5] },
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA', 'QR'), line(at('A'), at('C'), 'mm-dashed'), line(at('B'), at('D'), 'mm-dashed'),
      measure('6', between(at('B'), at('C'), 0.5), 0, -11), measure('10', between(at('A'), at('D'), 0.5), 0, 24)],
  });
}

function threeFourFive() {
  const s = 27;
  const at = ([x, y]) => [150 + x * s, 165 - y * s];
  const inside = [[0, 0], [0, 3], [0, 4], [4, 0], [-4, 0], [3, 0], [-3, 0], [2.4, 1.8], [-2.4, 1.8], [2.4, 3.2], [-2.4, 3.2]];
  const outside = [[0, 5], [4, 3], [-4, 3], [3, 4], [-3, 4]];
  const mark = (cls, r) => (p) => `<circle class="${cls}" cx="${f(at(p)[0])}" cy="${f(at(p)[1])}" r="${r}"/>`;
  return svg(300, 290, 'The circle of radius 4 around the origin and the 16 vertices. Five are outside the circle: (0, 5), (4, 3), (−4, 3), (3, 4) and (−3, 4).', [
    line(at([-5.3, 0]), at([5.3, 0]), 'mm-thin'), line(at([0, -4.4]), at([0, 5.8]), 'mm-thin'),
    `<circle class="mm-dashed" fill="none" cx="150" cy="165" r="${4 * s}"/>`,
    ...inside.map(mark('mm-dot', 4)), ...outside.map(mark('mm-fill', 6)),
    label('(0, 5)', at([0, 5]), 34, 0, 'mm-measure'), label('(3, 4)', at([3, 4]), 26, -11, 'mm-measure'), label('(−3, 4)', at([-3, 4]), -26, -11, 'mm-measure'),
  ]);
}

function dodecagonPiece() {
  const x = 8 * Math.sqrt(3);
  return sketch({
    scale: 7,
    alt: 'Trapezoid ABCD with AB, BC and CD each 16. Dashed heights of 8 from B and C meet AD at X and Y. AX and YD are each 8 root 3, and the angles at A and D are 30 degrees.',
    points: { A: [0, 0, -6, 23], B: [x, 8, 0, -11], C: [x + 16, 8, 0, -11], D: [2 * x + 16, 0, 6, 23], X: [x, 0, 0, 23], Y: [x + 16, 0, 0, 23] },
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA'), line(at('B'), at('X'), 'mm-dashed'), line(at('C'), at('Y'), 'mm-dashed'),
      measure('16', between(at('A'), at('B'), 0.5), -6, -10), measure('16', between(at('B'), at('C'), 0.5), 0, -9), measure('16', between(at('C'), at('D'), 0.5), 8, -10),
      measure('8', between(at('B'), at('X'), 0.5), 11, 5), measure('8', between(at('C'), at('Y'), 0.5), -11, 5),
      measure('8√3', between(at('A'), at('X'), 0.5), 0, 21), measure('8√3', between(at('Y'), at('D'), 0.5), 0, 21)],
  });
}

function kite() {
  return sketch({
    scale: 5,
    alt: 'A kite lying on its side. Its short diagonal is 40, and it cuts the long diagonal into 15 and 48 at a right angle.',
    points: { A: [0, 0], B: [15, 20], C: [63, 0], D: [15, -20], O: [15, 0] },
    draw: (at, to) => [...to('AB', 'BC', 'CD', 'DA'), line(at('A'), at('C'), 'mm-dashed'), line(at('B'), at('D'), 'mm-dashed'), square(at('O'), at('B'), at('C')),
      measure('15', between(at('A'), at('O'), 0.5), 2, 20), measure('48', between(at('O'), at('C'), 0.45), 0, 20), measure('20', between(at('O'), at('B'), 0.5), -14, 5), measure('20', between(at('O'), at('D'), 0.55), -14, 5)],
  });
}

function geoboard() {
  const at = (i) => 22 + i * 46;
  return svg(182, 182, 'A square of 16 pegs, 4 rows of 4.', [0, 1, 2, 3].flatMap((x) => [0, 1, 2, 3].map((y) => dot([at(x), at(y)]))));
}

/** Sight lines from two points on the ground to the top of something tall. `near` and `far` are angles in degrees. */
function twoSights({ near, far, names, labels, gap, tall, height = 150, alt }) {
  const t = (d) => height / Math.tan((d * Math.PI) / 180);
  const foot = [40 + t(far), 30 + height];
  const top = [foot[0], 30];
  const [P, Q] = [[foot[0] - t(near), foot[1]], [40, foot[1]]];
  return svg(Math.ceil(foot[0] + 60), height + 75, alt, [
    line(Q, foot), line(foot, top), line(Q, top), line(P, top), square(foot, top, Q), dot(P), dot(Q), dot(top),
    arc(Q, top, foot, 34), arc(P, top, foot, 24), measure(labels[1], Q, 58, -7), measure(labels[0], P, 44, -9),
    label(names[0], P, 0, 24), label(names[1], Q, 0, 24), measure(gap, between(Q, P, 0.5), 0, 24), measure(tall, between(foot, top, 0.5), 20, 5),
  ]);
}

function shadow() {
  const [A, B, C] = [[40, 125], [280, 125], [280, 125 - 240 * Math.tan((17.667 * Math.PI) / 180)]];
  return svg(340, 160, 'A right triangle. The building is the upright side, 24 feet. The shadow x is the flat side. The angle at the end of the shadow is 17 degrees 40 minutes.', [
    line(A, B), line(B, C), line(C, A), square(B, A, C), arc(A, C, B, 46), measure('17°40′', A, 86, -7), measure('24 ft', between(B, C, 0.5), 27, 5), measure('x', between(A, B, 0.5), 0, 23),
  ]);
}

function flagpole() {
  const y = (d) => 250 - 160 * Math.tan((d * Math.PI) / 180);
  const [P, B, R, T] = [[40, 250], [200, 250], [200, y(40.2)], [200, y(52.583)]];
  return svg(330, 285, 'Point P is 50 feet from a building. The angle of elevation to the top of the building is 40 degrees 12 minutes. The flagpole goes on up above the building, and its top is another 12 degrees 23 minutes up.', [
    `<rect class="mm-shape" x="200" y="${f(R[1])}" width="70" height="${f(250 - R[1])}"/>`,
    line(P, B), line(P, R), line(P, T), line(R, T, 'mm-graph'), dot(P), dot(T),
    label('P', P, -4, 24), measure('50 ft', between(P, B, 0.5), 0, 23), measure('pole', between(R, T, 0.55), 27, 5), arc(P, R, B, 40), arc(P, T, R, 52),
    measure('40°12′', P, 76, -12), measure('12°23′', between(P, T, 0.55), -32, -6),
  ]);
}

function tangentCircles() {
  const s = 9;
  const at = ([x, y]) => [26 + x * s, 92 - y * s];
  // P is the origin. The centers are 3/sin and 8/sin away, where sin of half the angle is 5/11.
  const half = Math.asin(5 / 11);
  const [W, T] = [[3 / Math.sin(half), 0], [8 / Math.sin(half), 0]];
  const foot = (r, sign) => { const d = r / Math.tan(half); return [d * Math.cos(half), sign * d * Math.sin(half)]; };
  const circle = (c, r) => `<circle class="mm-line" cx="${f(at(c)[0])}" cy="${f(at(c)[1])}" r="${r * s}"/>`;
  const V = [T[0] - 5 * Math.sin(half), 5 * Math.cos(half)];
  return svg(270, 184, 'Two circles that touch, with radii 3 and 8, between two tangent lines that meet at P on the left. W and T are the centers. The radius from T to the tangent line is split into 3 and 5 by a segment from W parallel to the tangent line.', [
    circle(W, 3), circle(T, 8), line(at([0, 0]), at(foot(9.6, 1))), line(at([0, 0]), at(foot(9.6, -1))), line(at([0, 0]), at(T), 'mm-dashed'),
    line(at(W), at(foot(3, 1))), line(at(T), at(foot(8, 1))), line(at(W), at(V), 'mm-dashed'), ...[[0, 0], W, T].map((p) => dot(at(p))),
    label('P', at([0, 0]), -12, 5), label('W', at(W), 2, 22), label('T', at(T), 12, 20), measure('5', between(at(T), at(V), 0.5), 11, 5), measure('3', between(at(V), at(foot(8, 1)), 0.5), 11, 7),
    measure('11', between(at(W), at(T), 0.5), 0, 18),
  ]);
}

function threeLines() {
  const s = 52;
  const at = ([x, y]) => [30 + x * s, 150 - y * s];
  return svg(300, 180, 'The lines y = 2x and y = one half x start at the origin and meet y = 2 at (1, 2) and (4, 2). The triangle between them is shaded.', [
    `<polygon class="mm-area" points="${[[0, 0], [1, 2], [4, 2]].map((p) => at(p).join(',')).join(' ')}"/>`,
    line(at([-0.4, 0]), at([5, 0]), 'mm-thin'), line(at([0, -0.4]), at([0, 2.6]), 'mm-thin'),
    line(at([0, 0]), at([1.25, 2.5])), line(at([0, 0]), at([4.7, 2.35])), line(at([0.3, 2]), at([5, 2])),
    dot(at([1, 2])), dot(at([4, 2])), label('(1, 2)', at([1, 2]), -28, -9, 'mm-measure'), label('(4, 2)', at([4, 2]), 6, -14, 'mm-measure'), measure('3', at([2.4, 2]), 0, -8), measure('2', at([0, 1]), -12, 5),
  ]);
}

function hypotenuseMiddle() {
  return sketch({
    scale: 12,
    alt: 'Right triangle ABC with the right angle at C. BC is 7 and AC is 24. M is the middle of AB, and MC, MA and MB are each 12.5.',
    points: { A: [0, 0, -6, 24], C: [24, 0, 6, 24], B: [24, 7, 6, -10], M: [12, 3.5, -2, -12] },
    draw: (at, to) => [...to('AB', 'BC', 'CA', 'MC'), square(at('C'), at('A'), at('B')), measure('7', between(at('B'), at('C'), 0.5), 14, 5), measure('24', between(at('A'), at('C'), 0.5), 0, 22),
      measure('12.5', between(at('M'), at('C'), 0.45), -14, 16), measure('12.5', between(at('M'), at('B'), 0.5), -6, -9), measure('12.5', between(at('A'), at('M'), 0.5), -6, -9)],
  });
}

function squareCut() {
  const s = 34;
  const at = ([x, y]) => [30 + x * s, 205 - y * s];
  return svg(270, 230, 'Square MATH with corners M (3, 2), A (3, 5), T (6, 5) and H (6, 2). A line from the origin goes through the center of the square, (4.5, 3.5).', [
    line(at([-0.4, 0]), at([6.8, 0]), 'mm-thin'), line(at([0, -0.4]), at([0, 5.8]), 'mm-thin'), `<rect class="mm-shape" x="${at([3, 5])[0]}" y="${at([3, 5])[1]}" width="${3 * s}" height="${3 * s}"/>`,
    line(at([0, 0]), at([6.8, 6.8 * 7 / 9]), 'mm-graph'), dot(at([4.5, 3.5])),
    label('M', at([3, 2]), -8, 19), label('A', at([3, 5]), -8, -7), label('T', at([6, 5]), 9, -7), label('H', at([6, 2]), 9, 19), label('(4.5, 3.5)', at([4.5, 3.5]), 14, 36, 'mm-measure'),
  ]);
}

function treasure() {
  const s = 27;
  const at = ([x, y]) => [34 + x * s, 185 - y * s];
  const P = [8.2773, 1.911];
  return svg(300, 215, 'P is 23 degrees below a flat line going right from (1, 5), and 13 degrees above the x-axis from the origin.', [
    line(at([-0.4, 0]), at([9.4, 0]), 'mm-thin'), line(at([0, -0.4]), at([0, 5.8]), 'mm-thin'), line(at([1, 5]), at([P[0], 5]), 'mm-dashed'), line(at([P[0], 5]), at([P[0], 0]), 'mm-dashed'),
    line(at([1, 5]), at(P)), line(at([0, 0]), at(P)), dot(at([1, 5])), dot(at([0, 0])), dot(at(P)), arc(at([1, 5]), at([P[0], 5]), at(P), 48), arc(at([0, 0]), at(P), at([P[0], 0]), 60),
    label('P', at(P), 14, 5), label('(1, 5)', at([1, 5]), 2, -11, 'mm-measure'), measure('23°', at([1, 5]), 68, 19), measure('13°', at([0, 0]), 80, -4),
  ]);
}

function cornerPyramid() {
  const [T, P, A, B] = [[262, 30], [262, 150], [40, 150], [205, 232]];
  const C = between(A, B, 2 / 3);
  return svg(300, 262, 'PT stands straight up, 24 high. AP and BP are flat and make a right angle at P. C is on AB, two thirds of the way from A to B. Segments go from T to A, B and C, and from P to A, B and C.', [
    line(T, P), line(T, A), line(T, B), line(T, C), line(A, P), line(B, P), line(A, B), line(C, P, 'mm-dashed'), square(P, T, A, 12), dot(T), dot(P), dot(A), dot(B), dot(C),
    label('T', T, 14, 0), label('P', P, 15, 6), label('A', A, -15, 6), label('B', B, 2, 25), label('C', C, -6, 24), measure('24', between(T, P, 0.5), 17, 5),
  ]);
}

function belt(solved = false) {
  const s = 11;
  const at = ([x, y]) => [75 + x * s, 90 - y * s];
  const a = Math.acos(1 / 5);
  const on = (c, r, sign) => [c + r * Math.cos(a), sign * r * Math.sin(a)];
  const circle = (c, r) => `<circle class="mm-line" cx="${f(at([c, 0])[0])}" cy="${at([c, 0])[1]}" r="${r * s}"/>`;
  const [O, C] = [[0, 0], [15, 0]];
  return svg(290, 180, 'A belt around two pulleys, with radii 6 and 3 and centers 15 apart. The belt is straight between the pulleys on the top and bottom.'
    + (solved ? ' A dashed segment from the small center parallel to the belt cuts the big radius into 3 and 3, making a right triangle.' : ''), [
    circle(0, 6), circle(15, 3), line(at(on(0, 6, 1)), at(on(15, 3, 1))), line(at(on(0, 6, -1)), at(on(15, 3, -1))), line(at(O), at(C)),
    line(at(O), at(on(0, 6, 1))), line(at(C), at(on(15, 3, 1))), dot(at(O)), dot(at(C)), measure('15', at([8.6, 0]), 0, 21), measure('3', between(at(C), at(on(15, 3, 1)), 0.5), 12, 6),
    ...(solved ? [line(at(C), at(on(0, 3, 1)), 'mm-dashed'), measure('3', between(at(O), at(on(0, 3, 1)), 0.5), -11, 4), measure('3', between(at(on(0, 3, 1)), at(on(0, 6, 1)), 0.5), -11, 4), measure('θ', at(O), 19, -7)]
      : [measure('6', between(at(O), at(on(0, 6, 1)), 0.5), -11, 4)]),
  ]);
}

function radar() {
  const t = (d) => Math.tan((d * Math.PI) / 180);
  const x = (300 * t(20)) / (t(20) + t(50));
  const [P, Q, O, F] = [[40, 125], [340, 125], [40 + x, 125 - x * t(50)], [40 + x, 125]];
  return svg(380, 160, 'P and Q are 6000 yards apart on the ground. The object is above the line between them, 50 degrees up from P and 20 degrees up from Q. A dashed height h drops to the ground.', [
    line(P, Q), line(P, O), line(Q, O), line(O, F, 'mm-dashed'), square(F, O, Q, 9), dot(P), dot(Q), dot(O), label('P', P, -14, 5), label('Q', Q, 14, 5), measure('50°', P, 41, -7), measure('20°', Q, -84, -7), measure('h', between(O, F, 0.45), 12, 5), measure('6000', between(P, Q, 0.5), 0, 23),
  ]);
}

function smallRight() {
  return sketch({
    scale: 26,
    alt: 'Right triangle ABC with the right angle at A, 36 degrees at B, and BC 7.',
    points: { B: [0, 0, -6, 24], A: [7 * Math.cos(Math.PI / 5), 0, 6, 24], C: [7 * Math.cos(Math.PI / 5), 7 * Math.sin(Math.PI / 5), 8, -9] },
    draw: (at, to) => [...to('AB', 'BC', 'CA'), square(at('A'), at('B'), at('C')), arc(at('B'), at('C'), at('A'), 26), measure('36°', at('B'), 46, -9), measure('7', between(at('B'), at('C'), 0.5), -9, -8)],
  });
}

function splitTriangle() {
  const x = (9 + 36 - 16) / 12;
  return sketch({
    scale: 42,
    alt: 'Triangle CAR with AC 3, CR 4 and AR 6. D is on AR, with AD 5 and DR 1. CD is dashed.',
    points: { A: [0, 0, -6, 24], R: [6, 0, 6, 24], C: [x, Math.sqrt(9 - x * x), 0, -11], D: [5, 0, 0, 24] },
    draw: (at, to) => [...to('AC', 'CR', 'RA'), line(at('C'), at('D'), 'mm-dashed'), measure('3', between(at('A'), at('C'), 0.5), -11, -4), measure('4', between(at('C'), at('R'), 0.5), 10, -7), measure('5', between(at('A'), at('D'), 0.5), 0, 22), measure('1', between(at('D'), at('R'), 0.5), 0, 22)],
  });
}

const rad = (degrees) => (degrees * Math.PI) / 180;
/** A circle with its center at a place in pixels. */
const ring = ([x, y], r, cls = 'mm-line') => `<circle class="${cls}" cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`;
/** The point where line ab meets line cd. */
function crossing([a, b], [c, d]) {
  const [p, q] = [[b[0] - a[0], b[1] - a[1]], [d[0] - c[0], d[1] - c[1]]];
  return between(a, b, ((c[0] - a[0]) * q[1] - (c[1] - a[1]) * q[0]) / (p[0] * q[1] - p[1] * q[0]));
}
/** The center of the circle through three points. */
function centerOf([ax, ay], [bx, by], [cx, cy]) {
  const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
  const [a, b, c] = [ax * ax + ay * ay, bx * bx + by * by, cx * cx + cy * cy];
  return [(a * (by - cy) + b * (cy - ay) + c * (ay - by)) / d, (a * (cx - bx) + b * (ax - cx) + c * (bx - ax)) / d];
}
/**
 * A circle at `center` (in pixels) with points on it: `on` is { A: 130 }, in degrees from the right, turning left.
 * `draw(at)` returns the rest, where at.A is a place.
 */
function onCircle({ width, height, center, r, on, draw, alt }) {
  const at = Object.fromEntries(Object.entries(on).map(([name, turn]) => [name, [center[0] + r * Math.cos(rad(turn)), center[1] - r * Math.sin(rad(turn))]]));
  return svg(width, height, alt, [
    ring(center, r), ...draw(at), ...Object.values(at).map(dot),
    ...Object.entries(on).map(([name, turn]) => label(name, at[name], (8 + 7 * name.length) * Math.cos(rad(turn)), 6 - 15 * Math.sin(rad(turn)))),
  ]);
}

function inscribedAngle() {
  const E = [110, 105];
  return onCircle({
    width: 220, height: 210, center: E, r: 78, on: { A: 125, D: 197, B: 305 },
    alt: 'A circle with center E and diameter AB. D is on the circle. Angle AED is 72 degrees, and D is joined to E and to B.',
    draw: ({ A, B, D }) => [line(A, B), line(D, E), line(D, B), dot(E), label('E', E, 15, -4), arc(E, D, A, 18), measure('72°', E, -36, -8)],
  });
}

function twoSecants() {
  const [center, r] = [[130, 115], 78];
  const on = { R: 150, S: 20, P: 340, U: 270 };
  const place = (turn) => [center[0] + r * Math.cos(rad(turn)), center[1] - r * Math.sin(rad(turn))];
  const Q = crossing([place(on.R), place(on.S)], [place(on.U), place(on.P)]);
  return onCircle({
    width: 390, height: 235, center, r, on,
    alt: 'Two lines from Q cut a circle, one at S and R and the other at P and U. Arc RS is 10x + 60 degrees, arc SP is 4y + 4, arc PU is 5x + 35 and arc UR is 12y + 12. Angle Q is y + 31 degrees.',
    draw: () => [line(Q, place(on.R)), line(Q, place(on.U)), dot(Q), label('Q', Q, 15, 5), measure('(10x + 60)°', place(85), 20, -12), measure('(12y + 12)°', place(210), 54, -2),
      measure('(4y + 4)°', place(0), -40, 5), measure('(5x + 35)°', place(305), 50, 20), measure('(y + 31)°', Q, 15, -18)],
  });
}

function tangentSecant() {
  // x is 3, so AB is 12 and BC is 11, and AC is y - 2. A is the origin and B is to its right.
  const y = (Math.sqrt(133) - 3) / 2;
  const AC = y - 2;
  const turn = Math.acos((144 + AC * AC - 121) / (24 * AC));
  const C = [AC * Math.cos(turn), -AC * Math.sin(turn)];
  const B = [12, 0];
  const F = between(B, C, 8 / 11);
  const E = between(B, C, 18 / 11);
  const D = between([0, 0], C, (2 * y + 3) / AC);
  const O = centerOf([0, 0], E, F);
  const s = 17;
  const at = ([a, b]) => [145 + a * s, 40 - b * s];
  return svg(385, 290, 'AB touches a circle at A. A line from B enters the circle at F and leaves at E, crossing chord AD at C. AB is 3x + 3, BF is x + 5, FC is 3, CE is x + 4, AC is y minus 2 and CD is y + 5.', [
    ring(at(O), Math.hypot(...O) * s), line(at([0, 0]), at(B)), line(at(B), at(E)), line(at([0, 0]), at(D)), ...[[0, 0], B, C, D, E, F].map((p) => dot(at(p))),
    label('A', at([0, 0]), -4, -12), label('B', at(B), 14, 2), label('C', at(C), -9, 20), label('F', at(F), 3, -12), label('E', at(E), -14, 10), label('D', at(D), 12, 20),
    measure('3x + 3', at([6, 0]), 0, -11), measure('x + 5', between(at(B), at(F), 0.5), 10, 22), measure('3', between(at(C), at(F), 0.5), 2, 19), measure('x + 4', between(at(C), at(E), 0.5), -14, 23),
    measure('y − 2', between(at([0, 0]), at(C), 0.5), -40, 3), measure('y + 5', between(at(C), at(D), 0.55), -32, 8),
  ]);
}

function commonChord() {
  const x = (25 - 36 + 49) / 14;
  const h = Math.sqrt(25 - x * x);
  const s = 13;
  const at = ([a, b]) => [80 + a * s, 92 - b * s];
  const [O, P, G, H] = [[0, 0], [7, 0], [x, h], [x, -h]].map(at);
  return svg(270, 185, 'Circle O has radius 5 and circle P has radius 6. Their centers are 7 apart. They cross at G on top and H on the bottom, and GH is a segment.', [
    ring(O, 5 * s), ring(P, 6 * s), line(O, P), line(G, H), line(O, G, 'mm-dashed'), line(P, G, 'mm-dashed'), ...[O, P, G, H].map(dot),
    label('O', O, -12, 6), label('P', P, 13, 6), label('G', G, -3, -12), label('H', H, -3, 23), measure('5', between(O, G, 0.5), -10, -3), measure('6', between(P, G, 0.5), 9, -6), measure('7', between(O, P, 0.55), 0, 19),
  ]);
}

function lakeTrail(solved = false) {
  const r = 62;
  const [O, P] = [[120, 85], [120, 85 + 2 * r]];
  const A = [O[0], O[1] + r];
  const B = [O[0] + r * Math.sin(rad(60)), O[1] + r * Math.cos(rad(60))];
  return svg(250, 240, 'A round lake with the trailhead P below it. The trail goes straight up to A on the shore, clockwise the long way around the lake to B, and straight back to P. PB is 800 feet and touches the lake at B. The angle at P is 30 degrees.'
    + (solved ? ' O is the center, and OB meets PB at a right angle.' : ''), [
    ring(O, r, 'mm-shape'), `<path class="mm-graph" d="M${P.join(' ')}L${A.join(' ')}A${r} ${r} 0 1 1 ${B.map(f).join(' ')}L${P.join(' ')}"/>`, dot(A), dot(B), dot(P),
    label('A', A, -11, -7), label('B', B, 15, 6), label('P', P, -14, 6), measure('800 ft', between(P, B, 0.5), 34, 8), arc(P, A, B, 30), measure('30°', P, -21, -22),
    ...(solved ? [line(O, A, 'mm-dashed'), line(O, B, 'mm-dashed'), dot(O), label('O', O, -3, -11), square(B, O, P, 10), measure('60°', O, 16, 30)] : []),
  ]);
}

function nineCoins() {
  const R = 68;
  const r = (R * Math.sin(rad(20))) / (1 - Math.sin(rad(20)));
  const O = [150, 150];
  const coin = (turn) => [O[0] + (R + r) * Math.cos(rad(turn)), O[1] - (R + r) * Math.sin(rad(turn))];
  const C = coin(20);
  const T = between(C, coin(-20), 0.5);
  return svg(300, 300, 'Nine little coins around a big coin, each touching its neighbors. A right triangle joins the center of the big coin, the center of a little coin and the point where that coin touches the next one. Its angle at the big center is 20 degrees, its hypotenuse is x + 1 and its short leg is 1.', [
    ring(O, R, 'mm-shape'), ...Array.from({ length: 9 }, (_, i) => ring(coin(20 + 40 * i), r)), line(O, C), line(O, T, 'mm-dashed'), line(C, T), square(T, O, C, 8), dot(O), dot(C),
    measure('20°', O, 42, 20), measure('x + 1', between(O, C, 0.42), -8, -12), measure('1', between(C, T, 0.5), 11, 5),
  ]);
}

function secantsChord() {
  const [center, r] = [[100, 100], 74];
  const place = (turn) => [center[0] + r * Math.cos(rad(turn)), center[1] - r * Math.sin(rad(turn))];
  const P = crossing([place(160), place(8)], [place(200), place(352)]);
  return onCircle({
    width: 310, height: 205, center, r, on: { A: 160, B: 200, C: 285 },
    alt: 'Two lines from P cut a circle. The top one enters at E and leaves at A, and the bottom one enters at D and leaves at B. C is on the bottom of the circle, joined to E and to D. Arc AB is 40 degrees and angle P is 12 degrees.',
    draw: ({ A, B, C }) => [line(P, A), line(P, B), line(C, place(8)), line(C, place(352)), dot(P), dot(place(8)), dot(place(352)), label('P', P, 14, 5), label('E', place(8), 9, -11), label('D', place(352), 9, 22),
      measure('12°', P, -22, -13), measure('40°', place(180), 23, 5)],
  });
}

function compass() {
  return onCircle({
    width: 230, height: 215, center: [112, 105], r: 76, on: { N: 90, S: 270, W: 180, SE: 315 },
    alt: 'A circle with N at the top, S at the bottom, W at the left and SE at the lower right. Chords join N to S, N to SE and W to SE. The first and last cross at P.',
    draw: ({ N, S, W, SE }) => { const P = crossing([N, S], [W, SE]); return [line(N, S), line(N, SE), line(W, SE), dot(P), label('P', P, -12, 19), arc(P, N, SE, 15)]; },
  });
}

function diameterKite() {
  return onCircle({
    width: 230, height: 215, center: [115, 107], r: 78, on: { A: 255, B: 135, C: 75, D: 15 },
    alt: 'Quadrilateral ABCD in a circle, with both diagonals. AC is a diameter. Angles BAC and DAC are each 30 degrees, and AD is 2.',
    draw: ({ A, B, C, D }) => [line(A, B), line(B, C), line(C, D), line(D, A), line(A, C), line(B, D), measure('2', between(A, D, 0.5), 11, 10), measure('30°', A, 0, -60), measure('30°', A, 36, -52)],
  });
}

function threeBalls() {
  const s = 62;
  const h = Math.sqrt(3);
  const at = ([x, y]) => [75 + x * s, 72 + (h - y) * s];
  const [A, B, C, P, D] = [[1, h], [2, 0], [0, 0], [1, h / 3], [1.5, h / 2]].map(at);
  return svg(274, 255, 'Three equal circles that touch each other, with centers A, B and C in a triangle. A small circle with center P fits in the gap between them. D is the middle of AB. PB and PD are dashed.', [
    ring(A, s), ring(B, s), ring(C, s), line(A, B), line(B, C), line(C, A), ring(P, s * (2 / h - 1), 'mm-fill'), line(P, B, 'mm-dashed'), line(P, D, 'mm-dashed'), ...[A, B, C, D].map(dot),
    label('A', A, 0, -11), label('B', B, 12, 17), label('C', C, -12, 17), label('D', D, 17, 3), label('P', P, -2, -15), measure('1', between(D, B, 0.5), 12, 2),
  ]);
}

function crossingChords() {
  const [M, D, P, N] = [[-15, 0], [14, 0], polar(10, 105), polar(-21, 105)];
  const O = centerOf(M, D, P);
  const r = Math.hypot(M[0] - O[0], M[1] - O[1]);
  const s = 5;
  const at = ([x, y]) => [110 + (x - O[0]) * s, 105 - (y - O[1]) * s];
  return svg(220, 212, 'A circle with chords MD and PN that cross at Q. MQ is 15 and QP is 10.', [
    ring(at(O), r * s), line(at(M), at(D)), line(at(P), at(N)), ...[M, D, P, N, [0, 0]].map((p) => dot(at(p))), label('M', at(M), -14, 1), label('D', at(D), 13, 1), label('P', at(P), -4, -11), label('N', at(N), 6, 22), label('Q', at([0, 0]), 15, 20),
    measure('15', at([-7.5, 0]), 0, 20), measure('10', at(polar(5, 105)), 17, 5),
  ]);
}

function chordTriangles() {
  const wide = (Math.acos(((40 / 3) ** 2 + (32 / 3) ** 2 - 256) / (2 * (40 / 3) * (32 / 3))) * 180) / Math.PI;
  const [P, R, S, Q] = [polar(40 / 3, 112), polar(-8, 112), polar(32 / 3, 112 + wide), polar(-10, 112 + wide)];
  const O = centerOf(P, Q, R);
  const s = 9;
  const at = ([x, y]) => [122 + (x - O[0]) * s, 115 - (y - O[1]) * s];
  return svg(244, 232, 'A circle with chords PR and SQ that cross at T. PS is 16, QT is 10, TR is 8 and QR is 12.', [
    ring(at(O), Math.hypot(P[0] - O[0], P[1] - O[1]) * s), ...[[P, R], [S, Q], [P, S], [Q, R]].map(([a, b]) => line(at(a), at(b))), ...[P, Q, R, S, [0, 0]].map((p) => dot(at(p))),
    label('P', at(P), -6, -11), label('Q', at(Q), 14, 2), label('R', at(R), 9, 20), label('S', at(S), -14, 10), label('T', at([0, 0]), -3, 22), measure('16', between(at(P), at(S), 0.5), 14, 5), measure('10', between(at([0, 0]), at(Q), 0.5), -2, -9), measure('8', between(at([0, 0]), at(R), 0.5), -10, 8), measure('12', between(at(Q), at(R), 0.5), -14, 8),
  ]);
}

function internalTangent() {
  const s = 6.4;
  const at = ([x, y]) => [64 + x * s, 88 - y * s];
  const turn = (Math.acos(20 / 27) * 180) / Math.PI;
  const C = [27, 0];
  const back = (r) => { const [x, y] = polar(r, turn); return [27 - x, -y]; };
  const [T, U, W] = [polar(8, turn), back(12), back(20)];
  return svg(320, 210, 'Circles with radii 8 and 12 and centers 27 apart. A tangent segment crosses between them. A dashed right triangle has hypotenuse 27, one leg of 20 through the big center, and the other leg parallel to the tangent and the same length.', [
    ring(at([0, 0]), 8 * s), ring(at(C), 12 * s), line(at([0, 0]), at(C)), line(at(T), at(U), 'mm-graph'), line(at([0, 0]), at(T)), line(at(C), at(U)), line(at(U), at(W), 'mm-dashed'), line(at([0, 0]), at(W), 'mm-dashed'), square(at(W), at([0, 0]), at(C), 9), dot(at([0, 0])), dot(at(C)),
    measure('27', at([12.9, 0]), 0, -8), measure('8', between(at([0, 0]), at(T), 0.5), -11, 0), measure('12', between(at(C), at(U), 0.5), 14, 10), measure('8', between(at(U), at(W), 0.55), 12, 9),
  ]);
}

function threeInRays() {
  const s = 5;
  const half = Math.atan(1 / 8);
  const at = ([x, y]) => [12 + x * s, 62 - y * s];
  const center = (r) => [r * Math.sqrt(65), 0];
  const touch = (r) => [8 * r * Math.cos(half), 8 * r * Math.sin(half)];
  const ray = (sign) => line(at([0, 0]), at([74 * Math.cos(half), sign * 74 * Math.sin(half)]));
  const [x, y] = center(2);
  const end = [x + 48 * Math.cos(half), y + 48 * Math.sin(half)];
  return svg(400, 126, 'Two rays from Z with three circles between them, with radii 2, 6 and 8. Each radius goes up to the top ray. The top ray is 48 from the smallest circle to the largest. A dashed segment from the smallest center, parallel to that ray, makes right triangles with the line of centers.', [
    ray(1), ray(-1), ...[2, 6, 8].flatMap((r) => [ring(at(center(r)), r * s), line(at(center(r)), at(touch(r))), dot(at(center(r)))]), line(at(center(2)), at(center(8))), line(at(center(2)), at(end), 'mm-dashed'),
    label('Z', at([0, 0]), 0, 24), measure('48', at([30, 4.6]), 0, -6), measure('2', at(center(2)), 0, 34), measure('6', at(center(6)), 12, 20), measure('8', at(center(8)), 12, 20),
  ]);
}

export const FIGURES = {
  'inscribed-angle': () => inscribedAngle(),
  'two-secants': () => twoSecants(),
  'tangent-secant': () => tangentSecant(),
  'common-chord': () => commonChord(),
  'lake-trail': () => lakeTrail(),
  'lake-trail-solved': () => lakeTrail(true),
  'nine-coins': () => nineCoins(),
  'secants-chord': () => secantsChord(),
  compass: () => compass(),
  'diameter-kite': () => diameterKite(),
  'three-balls': () => threeBalls(),
  'crossing-chords': () => crossingChords(),
  'chord-triangles': () => chordTriangles(),
  'internal-tangent': () => internalTangent(),
  'three-in-rays': () => threeInRays(),
  shadow: () => shadow(),
  flagpole: () => flagpole(),
  'tangent-circles': () => tangentCircles(),
  'three-lines': () => threeLines(),
  'hypotenuse-middle': () => hypotenuseMiddle(),
  'square-cut': () => squareCut(),
  mountain: () => twoSights({ near: 42, far: 24, names: ['2nd', '1st'], labels: ['1°', '½°'], gap: '125', tall: 'h', alt: 'Two sight lines to the top of a mountain of height h. The first is half a degree up. The second is 125 kilometers closer and 1 degree up. The drawing is much steeper than the real angles.' }),
  'pole-sights': () => twoSights({ near: 60, far: 30, names: ['Q', 'P'], labels: ['60°', '30°'], gap: '?', tall: '51', alt: 'Two sight lines to the top of a flagpole 51 feet tall, 30 degrees up from P and 60 degrees up from Q. Q is between P and the pole.' }),
  'tower-sights': () => twoSights({ near: 42, far: 27, names: ['P', 'Q'], labels: ['42°', '27°'], gap: '75 m', tall: 'h', alt: 'Two sight lines to the top of a tower of height h, 42 degrees up from P and 27 degrees up from Q. Q is 75 meters farther away.' }),
  treasure: () => treasure(),
  'corner-pyramid': () => cornerPyramid(),
  belt: () => belt(),
  'belt-solved': () => belt(true),
  radar: () => radar(),
  'small-right': () => smallRight(),
  'split-triangle': () => splitTriangle(),
  'cut-triangle': () => cutTriangle(),
  'cut-triangle-solved': () => cutTriangle(true),
  'notched-octagon': () => notchedOctagon(),
  'notched-octagon-solved': () => notchedOctagon(true),
  'crossing-lines': () => crossingLines(),
  zigzag: () => zigzag(),
  'zigzag-solved': () => zigzag(true),
  'parallel-pairs': () => parallelPairs(),
  'parallel-pairs-solved': () => parallelPairs(true),
  'right-trapezoid': () => rightTrapezoid(),
  'trapezoid-diagonals': () => trapezoidDiagonals(),
  'three-four-five': () => threeFourFive(),
  'dodecagon-piece': () => dodecagonPiece(),
  kite: () => kite(),
  geoboard: () => geoboard(),
  'three-pieces': () => threePieces(),
  'rectangle-triangle': () => rectangleTriangle(),
  dartboard: () => dartboard(),
  prism: () => prism(),
  petals: () => petals(),
  'trapezoid-midline': () => trapezoidMidline(),
  'rectangle-beside-triangle': () => rectangleBesideTriangle(),
  'two-cones': () => twoCones(),
  'nested-right-triangles': () => nestedRightTriangles(),
  'square-pattern': () => squarePattern(),
  target: () => target(),
  'similar-pair': () => similarPair(),
  'isosceles-chain': () => isoscelesChain(),
  'marked-trapezoid': () => markedTrapezoid(),
  'marked-trapezoid-solved': () => markedTrapezoid(true),
  'three-parallels': () => threeParallels(),
  'ice-cream-cone': () => iceCreamCone(),
  blocks: () => blocks(),
  'blocks-solved': () => blocks(true),
  'equilateral-point': () => equilateralPoint(),
  'unit-square': () => unitSquare(),
  'unit-square-solved': () => unitSquare(true),
  'similar-fan': () => similarFan(),
  lamppost: () => lamppost(),
  'triangle-fan': () => triangleFan(),
  'reflected-parallelogram': () => reflectedParallelogram(),
  'reflected-parallelogram-solved': () => reflectedParallelogram(true),
  'nested-rectangles': () => nestedRectangles(),
  'crossing-segments': () => crossingSegments(),
  'crossing-segments-altitude': () => crossingSegments(true),
  'rectangle-diagonal': () => rectangleDiagonal(),
  'two-vs': () => twoVs(),
  'triangle-chain': () => triangleChain(),
  altitude: () => altitude(),
  'parallel-segments': () => parallelSegments(),
  'five-squares': () => fiveSquares(),
  'five-squares-solved': () => fiveSquares(true),
  'letter-w': () => letterW(),
};
