// The pieces the diagrams are drawn with. No DOM.

export const f = (n) => Number(n.toFixed(2));
export const line = ([x1, y1], [x2, y2], cls = 'mm-line') =>
  `<line class="${cls}" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"/>`;
export const label = (text, [x, y], dx = 0, dy = 0, cls = 'mm-point') =>
  `<text class="${cls}" x="${f(x + dx)}" y="${f(y + dy)}">${text}</text>`;
export const dot = ([x, y]) => `<circle class="mm-dot" cx="${f(x)}" cy="${f(y)}" r="3"/>`;
export const svg = (width, height, alt, parts) =>
  `<svg class="mm-svg" viewBox="0 0 ${width} ${height}" style="max-width:${width}px" role="img" aria-label="${alt}">${parts.join('')}</svg>`;
export const between = ([x1, y1], [x2, y2], t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];

/**
 * A diagram from named points in the problem's own units, with y going up. `points` has
 * { A: [x, y, dx, dy] }, where dx and dy move the point's label; without them it has no label or dot.
 * `draw(at, to)` returns its parts: at('A') or at([x, y]) is a place, and to('AB', 'CD') draws lines.
 */
export function sketch({ alt, scale, points, draw, pad = 34 }) {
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
export const measure = (text, place, dx, dy) => label(text, place, dx, dy, 'mm-measure');

/** A square corner at `o`, between the directions of `a` and `b`. */
export function square(o, a, b, size = 11) {
  const [u, v] = [a, b].map((p) => between(o, p, size / Math.hypot(p[0] - o[0], p[1] - o[1])));
  const corner = [u[0] + v[0] - o[0], u[1] + v[1] - o[1]];
  return `<path class="mm-thin" d="M${[u, corner, v].map((p) => p.map(f).join(' ')).join('L')}"/>`;
}
/** `count` short marks across the middle of a segment, for equal lengths. */
export function ticks(a, b, count = 1, t = 0.5) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uy] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
  const [mx, my] = between(a, b, t);
  return Array.from({ length: count }, (_, i) => {
    const [x, y] = [mx + ux * (i - (count - 1) / 2) * 6, my + uy * (i - (count - 1) / 2) * 6];
    return line([x - uy * 7, y + ux * 7], [x + uy * 7, y - ux * 7], 'mm-thin');
  }).join('');
}

/** A length or angle in the middle of a side: on(at, 'A', 'B', '12', dx, dy). */
export const on = (at, a, b, text, dx, dy, t = 0.5) => measure(text, between(at(a), at(b), t), dx, dy);
export const shape = (cls, ...points) => `<polygon class="${cls}" points="${points.map((p) => p.map(f).join(',')).join(' ')}"/>`;
/** A circle in a sketch: round(at, scale, center, radius). */
export const round = (at, scale, center, r, cls = 'mm-line') => {
  const [x, y] = at(center);
  return `<circle class="${cls}" fill="none" cx="${f(x)}" cy="${f(y)}" r="${f(r * scale)}"/>`;
};
/** The point of a circle around (0, 0) at an angle in degrees, and a label `out` pixels past it. */
export const polar = (r, degrees, out) => {
  const [c, s] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
  return out === undefined ? [r * c, r * s] : [r * c, r * s, out * c, 6 - out * s];
};
/** A short arrowhead at the end of the line from a to b. */
export const arrow = (a, b) => {
  const turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return [0.45, -0.45].map((t) => line(b, [b[0] - 10 * Math.cos(turn + t), b[1] - 10 * Math.sin(turn + t)])).join('');
};
/** An ellipse in a sketch, for the round end of a cone or cylinder: oval(at, scale, center, rx, ry). */
export const oval = (at, scale, center, rx, ry, cls = 'mm-line') => {
  const [x, y] = at(center);
  return `<ellipse class="${cls}"${cls === 'mm-line' ? ' fill="none"' : ''} cx="${f(x)}" cy="${f(y)}" rx="${f(rx * scale)}" ry="${f(ry * scale)}"/>`;
};
/** Where the line through a and b crosses the line through c and d. */
export const crossing = (a, b, c, d) => {
  const [u, v] = [[b[0] - a[0], b[1] - a[1]], [d[0] - c[0], d[1] - c[1]]];
  const t = ((c[0] - a[0]) * v[1] - (c[1] - a[1]) * v[0]) / (u[0] * v[1] - u[1] * v[0]);
  return [a[0] + u[0] * t, a[1] + u[1] * t];
};
