// Measuring and timing the chalk writing. No DOM is touched when this loads, so the timing can be
// unit tested in Node.

/** How long the chalk takes to write n characters, in seconds: longer for more to write. */
export const writeTime = (n) => (n === 0 ? 0 : Math.min(0.12 + n * 0.045, 1.6));

/**
 * When each piece is written, one after another. durations: seconds for each piece; 0 means there
 * is nothing to write. start: seconds until the chalk is free. gap: time to get to the next piece.
 * Returns { at: [the start of each piece], end }.
 */
export function schedule(durations, start = 0, gap = 0) {
  let t = start;
  const at = durations.map((d) => {
    if (!d) return t;
    const from = t + gap;
    t = from + d;
    return from;
  });
  return { at, end: t };
}

/** A piece's ink, relative to the board's frame (so it scrolls with the board). */
export function contentRect(wrap, el) {
  const range = document.createRange();
  range.selectNodeContents(el);
  const r = range.getBoundingClientRect();
  const w = wrap.getBoundingClientRect();
  const left = r.left - w.left + wrap.scrollLeft - wrap.clientLeft;
  const top = r.top - w.top + wrap.scrollTop - wrap.clientTop;
  return { left, right: left + r.width, top, bottom: top + r.height, width: r.width };
}
