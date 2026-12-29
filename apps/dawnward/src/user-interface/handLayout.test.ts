import {CARD_GAP, CARD_WIDTH, cardSpacing, HAND_WIDTH} from './handLayout';

describe('cardSpacing', () => {
  it('keeps a normal gap while the hand fits', () => {
    expect(cardSpacing(1)).toBe(CARD_GAP);
    expect(cardSpacing(5)).toBe(CARD_GAP);
    expect(cardSpacing(7)).toBe(CARD_GAP);
  });

  it('overlaps cards so a big hand still fits', () => {
    for (const count of [8, 10, 12]) {
      const spacing = cardSpacing(count);
      expect(spacing).toBeLessThan(CARD_GAP);
      expect(count * CARD_WIDTH + (count - 1) * spacing).toBeCloseTo(HAND_WIDTH);
    }
  });
});
