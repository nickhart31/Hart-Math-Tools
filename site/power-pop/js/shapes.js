// The pictures shown after a pop: n² as a square of n × n tiles, n³ as a cube of small cubes. No DOM.

const line = (a, b) => `M${a.map((v) => v.toFixed(2)).join(' ')}L${b.map((v) => v.toFixed(2)).join(' ')}`;

export function squareSvg(n) {
  const at = (i) => (i * 100) / n;
  const grid = Array.from({ length: n + 1 }, (_, i) => line([at(i), 0], [at(i), 100]) + line([0, at(i)], [100, at(i)])).join('');
  return `<svg viewBox="-3 -3 106 106" role="img" aria-label="A square, ${n} by ${n}">`
    + `<rect class="pp-face-a" width="100" height="100"/><path class="pp-grid" d="${grid}"/></svg>`;
}

export function cubeSvg(n) {
  const u = 50 / n;
  // Seen from a corner: x goes down to the right, y down to the left, z up.
  const at = (x, y, z) => [50 + (x - y) * u * 0.866, 50 + (x + y - 2 * z + 0) * u * 0.5];
  const face = (cls, corners) => `<path class="${cls}" d="M${corners.map((p) => at(...p).map((v) => v.toFixed(2)).join(' ')).join('L')}Z"/>`;
  let grid = '';
  for (let i = 0; i <= n; i += 1) {
    grid += line(at(i, 0, n), at(i, n, n)) + line(at(0, i, n), at(n, i, n)) // top
      + line(at(n, i, 0), at(n, i, n)) + line(at(n, 0, i), at(n, n, i)) // right
      + line(at(i, n, 0), at(i, n, n)) + line(at(0, n, i), at(n, n, i)); // left
  }
  return `<svg viewBox="-3 -3 106 106" role="img" aria-label="A cube, ${n} by ${n} by ${n}">`
    + face('pp-face-a', [[0, 0, n], [n, 0, n], [n, n, n], [0, n, n]])
    + face('pp-face-b', [[n, 0, n], [n, n, n], [n, n, 0], [n, 0, 0]])
    + face('pp-face-c', [[0, n, n], [n, n, n], [n, n, 0], [0, n, 0]])
    + `<path class="pp-grid" d="${grid}"/></svg>`;
}
