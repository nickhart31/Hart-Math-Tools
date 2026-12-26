// How a hand moves while it writes. No DOM, unit tested.
//
// The writing appears faster than a hand could draw each letter, so the hand makes one stroke for
// every few characters, shaped like the character it is on, with a short lift before the next.

const STROKE = 0.24; // seconds for a stroke and its lift
const DRAWN = 0.78; // the part of that with the chalk on the board

// Points to go through, from -1 to 1: x to the right, y down.
const SHAPES = {
  down: [[-0.2, -1], [0.2, 1]],
  across: [[-1, 0], [1, 0]],
  round: [[0.6, -0.8], [-0.8, -0.5], [-0.8, 0.6], [0.4, 1], [0.9, 0.1], [0.3, -0.7]],
  cross: [[-0.8, -0.9], [0.8, 0.9], [0.8, -0.9], [-0.8, 0.9]],
  zigzag: [[-0.8, -0.8], [0.8, -0.8], [-0.6, 0.9], [0.8, 0.9]],
};
const shapeOf = (c) => (/[035689acdeosqbgp]/i.test(c) ? 'round' : /[x×+k*]/i.test(c) ? 'cross' : /[-−=_·]/.test(c) ? 'across' : /[27zrnmuvw]/i.test(c) ? 'zigzag' : 'down');

const between = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
function through(points, f) {
  const at = f * (points.length - 1);
  const i = Math.min(Math.floor(at), points.length - 2);
  return between(points[i], points[i + 1], at - i);
}

/**
 * Where the hand is, a fraction f of the way through writing the text in that many seconds:
 * { x, y } from -1 to 1 around the place it is writing, and lift from 0 (on the board) to 1.
 */
export function strokeAt(text, seconds, f) {
  const chars = [...text.replace(/\s/g, '')];
  if (!chars.length || !(f > 0 && f < 1)) return { x: 0, y: 0, lift: 0 };
  const strokes = Math.max(1, Math.min(chars.length, Math.round(seconds / STROKE)));
  const shape = (i) => SHAPES[shapeOf(chars[Math.min(chars.length - 1, Math.floor((i / strokes) * chars.length))])];
  const i = Math.floor(f * strokes);
  const part = f * strokes - i;
  if (part <= DRAWN) {
    const [x, y] = through(shape(i), part / DRAWN);
    return { x, y, lift: 0 };
  }
  const up = (part - DRAWN) / (1 - DRAWN);
  const [x, y] = between(shape(i).at(-1), i + 1 < strokes ? shape(i + 1)[0] : [0, 0], up);
  return { x, y, lift: Math.sin(up * Math.PI) };
}
