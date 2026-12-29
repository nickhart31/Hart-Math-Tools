/** A card title's largest font size, in px. */
export const TITLE_MAX_SIZE = 17;
/** The smallest a one-line title shrinks to before it wraps onto a second line instead. */
export const TITLE_MIN_SIZE = 15;
/** The smallest a two-line title shrinks to: the title box only has room for two lines. */
export const TITLE_WRAP_MIN_SIZE = 12;
const STEP = 0.5;

export interface ITitleFit {
  readonly size: number;
  /** True only when even the smallest size doesn't fit on one line. */
  readonly wrap: boolean;
}

/**
 * How many lines a title takes at a font size, breaking between words the way
 * the browser does: each line takes as many words as fit.
 *
 * @param widthAt the width of some text at a font size
 */
export function lineCount(name: string, widthAt: (text: string, size: number) => number, size: number, available: number): number {
  const [first, ...rest] = name.split(' ');
  let lines = 1;
  let line = first;
  for (const word of rest) {
    const longer = `${line} ${word}`;
    if (widthAt(longer, size) <= available) {
      line = longer;
    } else {
      lines += 1;
      line = word;
    }
  }
  return lines;
}

/**
 * The size a card title needs to fit between the cost and the class gem: the
 * largest size from TITLE_MAX_SIZE down to TITLE_MIN_SIZE that fits on one line.
 * When none does, it wraps onto two lines at the largest size, down to
 * TITLE_WRAP_MIN_SIZE, where every line fits.
 *
 * @param widthAt the width of some text at a font size
 */
export function fitTitle(name: string, widthAt: (text: string, size: number) => number, available: number): ITitleFit {
  for (let size = TITLE_MAX_SIZE; size >= TITLE_MIN_SIZE; size -= STEP) {
    if (widthAt(name, size) <= available) { return {size, wrap: false}; }
  }
  const fitsOnTwoLines = (size: number) => name.split(' ').every((word) => widthAt(word, size) <= available)
    && lineCount(name, widthAt, size, available) <= 2;
  for (let size = TITLE_MAX_SIZE; size > TITLE_WRAP_MIN_SIZE; size -= STEP) {
    if (fitsOnTwoLines(size)) { return {size, wrap: true}; }
  }
  return {size: TITLE_WRAP_MIN_SIZE, wrap: true};
}
