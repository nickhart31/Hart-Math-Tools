/** Points as text, with a comma between thousands: 10,123. The game is in English, so it's the same everywhere. */
export const pointsText = (points: number): string => points.toLocaleString('en-US');
