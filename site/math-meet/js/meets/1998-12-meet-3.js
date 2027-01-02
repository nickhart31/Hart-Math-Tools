// December 1998, Meet 3. The key dates its exponents round December 1997, but the answers match this one. See `older` in helpers.js.
import { raw, number, points, complex, all, steps, q, older3 } from './helpers.js';

export default older3('1998-12', 'December 1998', {
  exponents: [
    q(raw`Find $x$ such that $8^x = 16$. Express the answer as a fraction.`, number('4/3'), steps(
      'Use base 2', raw`$$2^{3x} = 2^4$$ $$x = \tfrac43$$`)),
    q(raw`If $6^{\frac23} \cdot 4^{\frac32} = \sqrt[B]{A}$, find the smallest values of $A$ and $B$ which are positive integers. Express the answer as the sum $A + B$.`, number('18435'), steps(
      'Simplify', raw`$4^{\frac32} = 8$ and $6^{\frac23} = \sqrt[3]{36}$.`,
      'Move the 8 inside', raw`$$8\sqrt[3]{36} = \sqrt[3]{512 \cdot 36} = \sqrt[3]{18432}$$`,
      'Add', raw`$$18432 + 3 = 18435$$`)),
    q(raw`Solve for all values of $x$ for which $$\sqrt{3x - 2} + 5 = 3\sqrt{x + 3}$$`, all('1', '6'), steps(
      'Square both sides', raw`$$3x - 2 + 10\sqrt{3x - 2} + 25 = 9x + 27$$ $$10\sqrt{3x - 2} = 6x + 4$$`,
      'Halve it and square again', raw`$$5\sqrt{3x - 2} = 3x + 2$$ $$75x - 50 = 9x^2 + 12x + 4$$ $$x^2 - 7x + 6 = 0$$ $$(x - 1)(x - 6) = 0$$`,
      'Check', raw`At 1: $1 + 5 = 6$ and $3(2) = 6$. At 6: $4 + 5 = 9$ and $3(3) = 9$.`)),
  ],
  complex: [
    q(raw`Solve for $x$, where $x$ is a complex number in the form of $a + bi$ and $a$ and $b$ are real numbers, if $$3x + 2i = (4 + 6i)i$$`, complex('-2 + 2i/3'), steps(
      'Multiply', raw`$$3x + 2i = 4i - 6$$`,
      'Solve', raw`$$3x = -6 + 2i$$ $$x = -2 + \tfrac23i$$`)),
    q(raw`Express the sum of the reciprocals of $z_1$ and $z_2$ in simplest $a + bi$ form, where $a$ and $b$ are real, if $z_1 = 2 + 3i$ and $z_2 = 3 - 2i$.`, complex('5/13 - i/13'), steps(
      'Find each reciprocal', raw`$$\frac{1}{2 + 3i} = \frac{2 - 3i}{13}$$ $$\frac{1}{3 - 2i} = \frac{3 + 2i}{13}$$`,
      'Add', raw`$$\frac{5 - i}{13} = \frac{5}{13} - \frac{1}{13}i$$`)),
    q(raw`Find $\frac{x_1}{x_2}$ in $a + bi$ form, where $a$ and $b$ are real, if $$x_1 = 6\left(\cos\tfrac{5\pi}{12} + i\sin\tfrac{5\pi}{12}\right)$$ $$x_2 = 3\left(\cos\tfrac{\pi}{12} + i\sin\tfrac{\pi}{12}\right)$$`, complex('1 + √3i'), steps(
      'Divide the sizes, subtract the angles', raw`$$6 \div 3 = 2$$ $$\tfrac{5\pi}{12} - \tfrac{\pi}{12} = \tfrac\pi3$$`,
      'Write it as a + bi', raw`$$2\left(\tfrac12 + \tfrac{\sqrt3}{2}i\right) = 1 + \sqrt3i$$`)),
  ],
  percent: [
    q(raw`A CD sells for \$24.95. The next week (week 2), the owner has a “20% off” sale. The week after (week 3), the owner returns all sales to their original prices. By what percent were the CDs marked up from week 2 to week 3?`, number('25', { units: ['%', 'percent'], show: '25%' }), steps(
      'Use parts', raw`The sale price is $\frac45$ of the first price. To get back, multiply by $\frac54 = 1.25$.`,
      'Read the percent', raw`That is 25% more.`)),
    q(raw`For the past three years, the inflation rate has been 4%, 3.17%, and 1.75%. For the past three years, income has increased at rates of 1.5%, 1.2% and 1.1%, respectively. If the inflation rate for this year is 1.2%, what income rate for this year would be necessary to match the rate of inflation for the past 4 years? Express the answer to the nearest 1000th of a percent.`, number('6.391', { units: ['%', 'percent'], show: '6.391%' }), steps(
      'Multiply the inflation rates', raw`$$1.04(1.0317)(1.0175)(1.012)$$ $$\approx 1.104845$$`,
      'Multiply the income rates', raw`$$1.015(1.012)(1.011) \approx 1.038479$$`,
      'Divide', raw`$$1.104845 \div 1.038479 \approx 1.06391$$ Income must go up by 6.391%.`)),
    q(raw`The product of the GCF and the LCM of $x$ and $y$ is 3456. The sum of the GCF and the LCM of $x$ and $y$ is 168. List all possible pairs $(x, y)$ with $x < y$ that meet these criteria.`, points([['24', '144'], ['48', '72']]), steps(
      'Find the GCF and the LCM', raw`They are the roots of $$t^2 - 168t + 3456 = 0$$ $$(t - 24)(t - 144) = 0$$ The GCF is 24 and the LCM is 144.`,
      'Write x and y', raw`$x = 24a$ and $y = 24b$, where $a$ and $b$ share no factors. The LCM is $24ab = 144$, so $ab = 6$.`,
      'List them', raw`1 and 6 give $(24, 144)$. 2 and 3 give $(48, 72)$.`)),
  ],
});
