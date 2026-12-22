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

export const FIGURES = {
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
