// Calculus Steps: a chalk sketch of y = f(x) with the area from a to b shaded, for a definite
// integral. Returns SVG markup; no DOM here, so the tests can run it in Node.

const W = 440;
const H = 230;
const PAD = { left: 18, right: 18, top: 16, bottom: 34 };
const MINUS = '\u2212';

/**
 * f: the function; a, b: the limits (numbers); aText, bText: how to write them (π/4, 2).
 * Shades the area between the curve and the x-axis from a to b: green above, red below.
 */
export function graphSvg(f, a, b, aText, bText, fText = "f(x)") {
  const span = b - a;
  let lo = a - span * 0.35;
  let hi = b + span * 0.35;
  // Stay where the function is defined near the limits (ln x and 1/x need x > 0, and so on).
  const ok = (x) => Number.isFinite(f(x)) && Math.abs(f(x)) < 1e6;
  for (let i = 0; i < 60 && !ok(lo); i++) lo += (a - lo) * 0.2;
  for (let i = 0; i < 60 && !ok(hi); i++) hi -= (hi - b) * 0.2;
  if (!ok(lo)) lo = a;
  if (!ok(hi)) hi = b;
  const N = 240;
  const xs = Array.from({ length: N + 1 }, (_, i) => lo + ((hi - lo) * i) / N);
  const ys = xs.map((x) => (ok(x) ? f(x) : NaN));
  // The y range: the whole curve between the limits, and the rest only as far as it stays near.
  const inside = ys.filter((y, i) => xs[i] >= a && xs[i] <= b && Number.isFinite(y));
  let ymin = Math.min(0, ...inside);
  let ymax = Math.max(0, ...inside);
  const room = (ymax - ymin || 1) * 0.6;
  for (const y of ys) {
    if (!Number.isFinite(y)) continue;
    ymin = Math.min(ymin, Math.max(y, ymin - room));
    ymax = Math.max(ymax, Math.min(y, ymax + room));
  }
  const pad = (ymax - ymin || 1) * 0.08;
  ymin -= pad;
  ymax += pad;
  const X = (x) => PAD.left + ((x - lo) / (hi - lo)) * (W - PAD.left - PAD.right);
  const Y = (y) => PAD.top + ((ymax - Math.max(ymin, Math.min(ymax, y))) / (ymax - ymin)) * (H - PAD.top - PAD.bottom);
  const r = (v) => Math.round(v * 10) / 10;

  // The curve, broken wherever it isn't defined.
  let path = '';
  let pen = false;
  xs.forEach((x, i) => {
    const y = ys[i];
    if (!Number.isFinite(y)) { pen = false; return; }
    path += `${pen ? 'L' : 'M'}${r(X(x))},${r(Y(y))} `;
    pen = true;
  });
  // The shading, above and below the axis.
  const shade = (clamp) => {
    const pts = [`${r(X(a))},${r(Y(0))}`];
    for (let i = 0; i <= 120; i++) {
      const x = a + (span * i) / 120;
      pts.push(`${r(X(x))},${r(Y(clamp(f(x))))}`);
    }
    pts.push(`${r(X(b))},${r(Y(0))}`);
    return pts.join(' ');
  };
  const axisY = r(Y(0));
  const yAxis = lo <= 0 && hi >= 0 ? `<line x1="${r(X(0))}" y1="${PAD.top - 6}" x2="${r(X(0))}" y2="${H - PAD.bottom + 4}" class="es-g-axis"/>` : '';
  const label = (x, text) => `<line x1="${r(X(x))}" y1="${PAD.top}" x2="${r(X(x))}" y2="${H - PAD.bottom}" class="es-g-limit"/>`
    + `<text x="${r(X(x))}" y="${H - 10}" class="es-g-label" text-anchor="middle">${text.replace('-', MINUS)}</text>`;
  return `<svg class="es-graph-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Graph of y = ${fText}, shaded from ${aText} to ${bText}">
  <polygon points="${shade((y) => Math.max(0, y))}" class="es-g-above"/>
  <polygon points="${shade((y) => Math.min(0, y))}" class="es-g-below"/>
  <line x1="${PAD.left - 6}" y1="${axisY}" x2="${W - PAD.right + 6}" y2="${axisY}" class="es-g-axis"/>
  ${yAxis}
  ${label(a, aText)}${label(b, bText)}
  <path d="${path.trim()}" class="es-g-curve"/>
  <text x="${W - PAD.right}" y="${PAD.top + 4}" class="es-g-name" text-anchor="end">y = ${fText}</text>
</svg>`;
}
