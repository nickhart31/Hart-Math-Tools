/** The shortest time a speech bubble's line stays up, so even a word or two can be read without hurrying. */
export const LINE_MIN_MS = 4000;
/** A moment to notice the bubble and look at it, before reading. */
const LINE_NOTICE_MS = 1500;
/** A slow reading pace, about 150 words a minute, so a slower reader gets through the whole line. */
const LINE_MS_PER_WORD = 400;

/**
 * How long a speech bubble's line stays up, since it goes by itself: long enough to read at a slow pace,
 * and never under LINE_MIN_MS. A new line still replaces it straight away.
 */
export function lineMs(line: string): number {
  const words = line.split(/\s+/).filter(Boolean).length;
  return Math.max(LINE_MIN_MS, LINE_NOTICE_MS + words * LINE_MS_PER_WORD);
}
