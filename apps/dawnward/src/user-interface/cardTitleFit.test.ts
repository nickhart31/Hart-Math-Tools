import {fitTitle, lineCount, TITLE_MAX_SIZE, TITLE_MIN_SIZE, TITLE_WRAP_MIN_SIZE} from './cardTitleFit';

// a rough font: each letter is 0.6 of the font size wide
const width = (text: string, size: number) => text.length * size * 0.6;

describe('fitTitle', () => {
  it('keeps a short name at full size', () => {
    expect(fitTitle('Ward', width, 80)).toEqual({size: TITLE_MAX_SIZE, wrap: false});
  });

  it('shrinks a longer name until it fits on one line', () => {
    const fit = fitTitle('Foresight', width, 85);
    expect(fit.wrap).toBe(false);
    expect(fit.size).toBeLessThan(TITLE_MAX_SIZE);
    expect(fit.size).toBeGreaterThanOrEqual(TITLE_MIN_SIZE);
    expect(width('Foresight', fit.size)).toBeLessThanOrEqual(85);
  });

  it('wraps only when even the smallest size is too wide, as large as two lines allow', () => {
    const fit = fitTitle('Chain Lightning', width, 90);
    expect(fit.wrap).toBe(true);
    expect(fit.size).toBeGreaterThan(TITLE_MIN_SIZE);
    expect(lineCount('Chain Lightning', width, fit.size, 90)).toBe(2);
  });

  it('shrinks a wrapped name of three short words until it fits on two lines', () => {
    // at full size "Smoke and" is too wide, so it would take three lines
    expect(lineCount('Smoke and Mirrors', width, TITLE_MAX_SIZE, 90)).toBe(3);
    const fit = fitTitle('Smoke and Mirrors', width, 90);
    expect(fit.wrap).toBe(true);
    expect(fit.size).toBeLessThan(TITLE_MAX_SIZE);
    expect(lineCount('Smoke and Mirrors', width, fit.size, 90)).toBe(2);
  });

  it('stops shrinking at the smallest wrapped size', () => {
    expect(fitTitle('Supercalifragilistic', width, 40)).toEqual({size: TITLE_WRAP_MIN_SIZE, wrap: true});
  });
});

describe('lineCount', () => {
  it('puts as many words on a line as fit', () => {
    expect(lineCount('Smoke and Mirrors', width, 10, 60)).toBe(2);
    expect(lineCount('Smoke and Mirrors', width, 10, 120)).toBe(1);
    expect(lineCount('Smoke and Mirrors', width, 10, 50)).toBe(3);
  });
});
