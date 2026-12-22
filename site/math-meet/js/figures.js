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
  const base = 215;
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
  return svg(560, 248, 'Five squares side by side on line AB, each taller than the one before. '
    + 'The top left corner of each is on line PQ. The first two have sides 3 and 5; the last is the largest.', parts);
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

export const FIGURES = {
  'parallel-segments': () => parallelSegments(),
  'five-squares': () => fiveSquares(),
  'five-squares-solved': () => fiveSquares(true),
  'nested-rectangles': () => nestedRectangles(),
  'crossing-segments': () => crossingSegments(),
  'crossing-segments-altitude': () => crossingSegments(true),
  'letter-w': () => letterW(),
};
