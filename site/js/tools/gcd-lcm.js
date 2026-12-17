import { gcdList, lcmList } from '../lib/math.js';
import { wireTool } from '../ui.js';

wireTool('gcd-form', (data) => {
  const parts = String(data.get('numbers')).split(/[\s,]+/).filter(Boolean);
  const nums = parts.map(Number);
  if (nums.length < 2 || nums.some((n) => !Number.isSafeInteger(n))) {
    throw new Error('Enter at least two whole numbers, separated by commas or spaces.');
  }
  return `GCD = <strong>${gcdList(nums)}</strong><br>LCM = <strong>${lcmList(nums)}</strong>`;
});
