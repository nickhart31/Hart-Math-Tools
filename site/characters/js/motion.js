// Pure helpers for the character preview: phrases, poses and bubble outlines. No DOM here, so
// these can be unit tested in Node.

export const PHRASES = [
  'Great!',
  'Awesome!',
  'Let me help you!',
  "You've got this!",
  'Nice work!',
  "Hmm… let's think.",
  'Try that one again!',
  'Oops!',
  'Way to go!',
];

// The face that goes with a phrase: "think" for thinking out loud, "oops" for a slip, else none.
export function phraseMood(text) {
  const t = text.toLowerCase();
  if (/\b(hmm+|think|wonder|let me see)\b/.test(t)) return 'think';
  if (/\b(oops|uh[ -]oh|whoops|try (that|it) (one )?again|not quite)\b/.test(t)) return 'oops';
  return null;
}

// A gentle idle bounce: how far up (px) and how squashed the body is at time t. "bounce" scales
// it per character (Epsilon is the bounciest); calm motion turns it off.
export function idleBounce(t, bounce = 1, calm = false) {
  if (calm) return { y: 0, squash: 1 };
  const s = Math.abs(Math.sin(t * 3.1));
  return { y: s * 2.6 * bounce, squash: 1 - (1 - s) * 0.025 * bounce };
}

const round = (n) => Math.round(n * 10) / 10;

// How high a jump is at time t (seconds since take-off): a parabola that starts and ends at 0
// and reaches `peak` halfway through `airTime`.
export function jumpHeight(t, airTime, peak) {
  if (t <= 0 || t >= airTime) return 0;
  const u = t / airTime;
  return 4 * peak * u * (1 - u);
}

// The jump in three parts: crouch, air and landing. Returns the height and the squash (a scale
// for the height of the body, below 1 squashed, above 1 stretched).
export const JUMP = { crouch: 0.12, air: 0.5, land: 0.14 };
export function jumpPose(t, peak) {
  const { crouch, air, land } = JUMP;
  if (t < crouch) return { y: 0, squash: 1 - 0.14 * Math.sin((t / crouch) * Math.PI / 2), air: false };
  const ta = t - crouch;
  if (ta < air) {
    const u = ta / air;
    return { y: jumpHeight(ta, air, peak), squash: 1 + 0.08 * (1 - u), air: true };
  }
  const tl = ta - air;
  if (tl < land) return { y: 0, squash: 1 - 0.12 * Math.sin((tl / land) * Math.PI), air: false };
  return { y: 0, squash: 1, air: false, done: true };
}
export const JUMP_TIME = JUMP.crouch + JUMP.air + JUMP.land;

// A walking pose for a step phase in radians: leg and arm swing in degrees and a small bounce.
export function walkPose(phase) {
  const s = Math.sin(phase);
  return { leg: 26 * s, arm: -14 * s, bob: Math.abs(Math.cos(phase)) * 4 };
}

// A thought-bubble cloud: bumps around an ellipse that fills a w x h box, inset by `pad`.
export function cloudPath(w, h, pad = 8) {
  const cx = w / 2, cy = h / 2;
  const rx = w / 2 - pad, ry = h / 2 - pad;
  const perimeter = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  const n = Math.max(8, Math.round(perimeter / 34));
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.2;
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  let d = `M${round(pts[0][0])},${round(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % n];
    const r = (Math.hypot(x2 - x1, y2 - y1) / 2) * 1.08;
    d += ` A${round(r)},${round(r)} 0 0 1 ${round(x2)},${round(y2)}`;
  }
  return `${d} Z`;
}

// A comic speech balloon: a rounded box w x h (the tail is drawn below it) with a tail that
// starts near tailX and points down to (tipX, h + tail).
export function speechPath(w, h, tailX, tipX, tail = 26) {
  const r = Math.min(22, h / 2);
  const tx = Math.max(r + 10, Math.min(w - r - 30, tailX));
  return [
    `M${r},0 H${w - r} Q${w},0 ${w},${r} V${h - r} Q${w},${h} ${w - r},${h}`,
    `H${round(tx + 22)} L${round(tipX)},${h + tail} L${round(tx)},${h}`,
    `H${r} Q0,${h} 0,${h - r} V${r} Q0,0 ${r},0 Z`,
  ].join(' ');
}

// The small circles that lead from a thought cloud down to the head: from (x0, y0) to (x1, y1).
export function thoughtTrail(x0, y0, x1, y1) {
  return [0.25, 0.58, 0.88].map((u, i) => ({
    x: round(x0 + (x1 - x0) * u),
    y: round(y0 + (y1 - y0) * u),
    r: [8, 5.5, 3.5][i],
  }));
}

// How long a bubble stays up after its text is typed: longer for longer phrases.
export function holdTime(text) {
  return Math.min(4.5, 1.4 + text.length * 0.06);
}

// Pick a phrase, never the same as the last one when there is a choice.
export function pickPhrase(last, random = Math.random) {
  const choices = PHRASES.filter((p) => p !== last);
  return choices[Math.floor(random() * choices.length)];
}
