// The board's two reading states. Focused: the view follows the current step, and finished steps
// are muted. Reviewing: the student has scrolled back, so nothing moves the view until they return.
// No DOM here, so the rules can be unit tested.

/** How long after a wheel turn, touch or key press a scroll still counts as the student's, in ms. */
const HOLD = 250;

export function createReading() {
  let reviewing = false;
  let newLine = false; // a line was written while the student was looking back
  let until = 0; // scrolls before this time are the student's
  return {
    get reviewing() { return reviewing; },
    get newLine() { return newLine; },
    /** The student turned the wheel, dragged or pressed a scroll key at time now. */
    touch(now) { until = now + HOLD; },
    /** Whether the student is scrolling. The app keeps its own scrolling out of the way. */
    busy: (now) => now < until,
    /**
     * The board scrolled. atEnd: whether the current line is in view. A scroll the student didn't
     * start is the app's own, and changes nothing. A flick goes on scrolling by itself, so each
     * of its scrolls keeps the next one the student's.
     */
    scrolled(now, atEnd) {
      if (now >= until) return;
      until = now + HOLD;
      reviewing = !atEnd;
      if (atEnd) newLine = false;
    },
    /** A line was written. Returns whether the view should follow it. */
    wrote() {
      if (reviewing) newLine = true;
      return !reviewing;
    },
    /** Back to the current step: the button, or a new problem. */
    back() { reviewing = newLine = false; until = 0; },
  };
}
