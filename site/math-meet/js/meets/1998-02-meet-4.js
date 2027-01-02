// February 1998, Meet 4. The PDF has only its first round. See `older` in helpers.js.
import { raw, number, expression, steps, q, review, older4 } from './helpers.js';

export default older4('1998-02', 'February 1998', {
  literal: [
    q(raw`Find $A$, if $43_5 + 17_8 = A_2$.`, number('100110'), steps(
      'Change to base 10', raw`$$4(5) + 3 = 23$$ $$8 + 7 = 15$$`,
      'Add', raw`$$23 + 15 = 38$$`,
      'Change to base 2', raw`$38 = 32 + 4 + 2$, so $A = 100110$.`)),
    q(raw`Find the value of $a$ in terms of $b$ which satisfies the following: $$\frac{2a^2 - b^2}{a - b} = \frac{a^2 - ab + b^2}{a - b}$$`, expression('-2b'), steps(
      'Set the tops equal', raw`$$2a^2 - b^2 = a^2 - ab + b^2$$ $$a^2 + ab - 2b^2 = 0$$`,
      'Factor', raw`$$(a + 2b)(a - b) = 0$$`,
      'Check the bottom', raw`$a = b$ makes the bottom 0, so only $a = -2b$ works.`)),
    q(raw`Find the positive value of $b$ in simplest form if $$\frac12gt^2 = \frac{1}{\sqrt{a^2 + b^2}}$$`, expression('√(4 - a^2g^2t^4)/(gt^2)'), steps(
      'Flip both sides and square', raw`$$\sqrt{a^2 + b^2} = \frac{2}{gt^2}$$ $$a^2 + b^2 = \frac{4}{g^2t^4}$$`,
      'Get b² alone', raw`$$b^2 = \frac{4 - a^2g^2t^4}{g^2t^4}$$`,
      'Take the root', raw`$$b = \frac{\sqrt{4 - a^2g^2t^4}}{gt^2}$$`),
    review('wording', raw`It says “Find $b$.”`, raw`It says to find the positive value of $b$.`, raw`$b$ is squared, so the negative of this works too. The key has only the positive one.`)),
  ],
});
