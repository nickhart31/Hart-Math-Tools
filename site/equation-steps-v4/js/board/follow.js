// Where the board scrolls to, so the line being written is in view. No DOM here, so it can be unit
// tested. All sizes are in pixels.

/** Whether a line's bottom edge is in view, or close to it. */
export const atLine = ({ at, view, bottom, near = 24 }) => at + view >= bottom - near;

/**
 * The scroll position that shows a line. at: where the board is scrolled now. view: how much of it
 * shows. top and bottom: the line's edges. max: the furthest it can scroll. pad: room to leave
 * around the line, and under: room to leave below it. The newest line sits at the bottom, with the work before it above.
 */
export function followTop({ at, view, top, bottom, max, pad = 16, under = pad }) {
  let to = at;
  if (bottom + under > to + view) to = bottom + under - view;
  if (top - pad < to) to = top - pad; // a line above the view, or taller than it: show its start
  return Math.max(0, Math.min(to, max));
}
