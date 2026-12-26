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

/**
 * Pieces side by side on the board make one run, which Beta writes in a single glide. boxes: where each
 * piece is, in the order they are written: { left, right, top, bottom }. Returns [{ left, right, items: [index] }].
 */
export function runsOf(boxes) {
  const runs = [];
  boxes.forEach((b, i) => {
    const run = runs.at(-1);
    const last = run && boxes[run.items.at(-1)];
    const beside = last && b.left >= last.left && b.top < (last.top + last.bottom) / 2 && b.bottom > (last.top + last.bottom) / 2;
    if (!beside) { runs.push({ left: b.left, right: b.right, top: b.top, items: [i] }); return; }
    run.right = Math.max(run.right, b.right);
    run.items.push(i);
  });
  return runs;
}

/** Seconds to swing back from the end of one run to the start of the next: longer when it is further. */
export const swingBack = (from, to) => Math.min(0.9, 0.45 + Math.hypot(from.right - to.left, from.top - to.top) / 1500);

/**
 * When each piece is written when the chalk crosses every run at one steady speed. durations: seconds
 * for each piece. start: seconds until the first run. speed under 1 swings back sooner.
 * Returns { runs: [{ ...run, start, end }], at, lasts, end }: at and lasts are for each piece.
 */
export function sweep(boxes, durations, start = 0, speed = 1) {
  let t = start;
  const at = [];
  const lasts = [];
  const runs = runsOf(boxes).map((run, i, all) => {
    if (i) t += swingBack(all[i - 1], run) * speed;
    const seconds = run.items.reduce((sum, j) => sum + durations[j], 0);
    const width = Math.max(1, run.right - run.left);
    for (const j of run.items) {
      at[j] = t + ((boxes[j].left - run.left) / width) * seconds;
      lasts[j] = ((boxes[j].right - boxes[j].left) / width) * seconds;
    }
    const from = t;
    t += seconds;
    return { ...run, start: from, end: t };
  });
  return { runs, at, lasts, end: t };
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
