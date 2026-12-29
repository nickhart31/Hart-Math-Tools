export const HAND_WIDTH = 1200;
export const CARD_WIDTH = 150;
export const CARD_GAP = 12;
/** Space between cards: a normal gap while they fit, overlapping once the hand is too wide. */
export function cardSpacing(count: number): number {
  if (count <= 1) { return CARD_GAP; }
  const natural = count * CARD_WIDTH + (count - 1) * CARD_GAP;
  if (natural <= HAND_WIDTH) { return CARD_GAP; }
  return (HAND_WIDTH - count * CARD_WIDTH) / (count - 1);
}
