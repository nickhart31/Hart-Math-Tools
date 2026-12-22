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
  altitude: () => altitude(),
  'parallel-segments': () => parallelSegments(),
  'five-squares': () => fiveSquares(),
  'five-squares-solved': () => fiveSquares(true),
  'letter-w': () => letterW(),
};
