// November 1997, Meet 2. See `older` in helpers.js.
import { raw, number, pair, steps, q, older2 } from './helpers.js';

export default older2('1997-11', 'November 1997', {
  sequences: [
    q(raw`Find $x$ such that the sum of the first 5 terms of the following sequence is 36. $$t_1 = x, \quad t_2 = t_1, \quad t_3 = t_1 + t_2,$$ $$t_n = t_{n-1} + t_{n-2}$$`, number('3'), steps(
      'Write the terms', raw`$$x, \; x, \; 2x, \; 3x, \; 5x$$`,
      'Add and solve', raw`$$12x = 36$$ $$x = 3$$`)),
    q(raw`If the first term of a sequence is 280, the second is 269, and the third is 258, which term is $-292$?`, number('53', { units: ['rd'] }), steps(
      'Count the steps of 11', raw`$$\frac{280 - (-292)}{11} = \frac{572}{11} = 52$$`,
      'Add the first term', raw`$52 + 1 = 53$, so it is the 53rd term.`)),
    q(raw`An infinite geometric series has the sum of 8. If the sum of the first two terms is 2, find the non-negative ratio $r$ of the series and the corresponding first term $a$. State your answer to the nearest hundredth or exactly, as $(r, a)$.`, pair('√3/2', '8 - 4√3'), steps(
      'Write both sums', raw`$$\frac{a}{1 - r} = 8$$ $$a(1 + r) = 2$$`,
      'Put a = 8(1 - r) in the second', raw`$$8(1 - r^2) = 2$$ $$r^2 = \tfrac34$$ $$r = \frac{\sqrt3}{2} \approx 0.87$$`,
      'Find a', raw`$$8\left(1 - \tfrac{\sqrt3}{2}\right) = 8 - 4\sqrt3 \approx 1.07$$`)),
  ],
});
