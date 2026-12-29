import {expect, test} from 'vitest';
import {pointsText} from './points';

test('points above 999 have commas', () => {
  expect([0, 999, 1000, 10123, 1234567].map(pointsText)).toEqual(['0', '999', '1,000', '10,123', '1,234,567']);
});
