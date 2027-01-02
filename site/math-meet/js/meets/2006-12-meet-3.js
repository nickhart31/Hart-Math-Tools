// December 2006, Meet 3. See `older` in helpers.js.
import { raw, number, expression, complex, all, steps, q, older3 } from './helpers.js';

export default older3('2006-12', 'December 2006', {
  probability: [
    q(raw`3 black socks, 4 white socks and 5 green socks are in a drawer. What is the probability that if a person draws two socks at random, both will be the same color? Express the answer in simplest form.`, number('19/66'), steps(
      'Count the matching pairs', raw`$$\tbinom32 + \tbinom42 + \tbinom52 = 3 + 6 + 10 = 19$$`,
      'Divide', raw`$\binom{12}{2} = 66$: $$\tfrac{19}{66}$$`)),
    q(raw`Sam's probability of hitting a target is $\frac34$. Chris's probability of hitting the same target is $\frac23$. Chris and Sam shoot alternately at the target, Chris shooting first. If each shoots two times, find the probability that the target is hit exactly 3 times. Express it in simplest form.`, number('5/12'), steps(
      'Sam hits 2 and Chris hits 1', raw`$$\left(\tfrac34\right)^2 \cdot 2 \cdot \tfrac23 \cdot \tfrac13 = \tfrac{9}{16} \cdot \tfrac49 = \tfrac14$$`,
      'Sam hits 1 and Chris hits 2', raw`$$2 \cdot \tfrac34 \cdot \tfrac14 \cdot \left(\tfrac23\right)^2 = \tfrac38 \cdot \tfrac49 = \tfrac16$$`,
      'Add', raw`$$\tfrac14 + \tfrac16 = \tfrac{5}{12}$$`)),
    q(raw`There are 8 white and 5 brown mice in a lab. 5 are chosen at random to be used in an experiment. Find the probability that more white mice than brown mice are used. Express the answer in simplest form.`, number('322/429'), steps(
      'Count each case', raw`3 white: $\binom83\binom52 = 560$. 4 white: $\binom84 \cdot 5 = 350$. 5 white: $\binom85 = 56$.`,
      'Add', raw`$$560 + 350 + 56 = 966$$`,
      'Divide', raw`$\binom{13}{5} = 1287$: $$\tfrac{966}{1287} = \tfrac{322}{429}$$`)),
  ],
  exponents: [
    q(raw`Solve the following for $x$: $$\sqrt{x^2 - 3x + 12} = 4$$`, all('-1', '4'), steps(
      'Square both sides', raw`$$x^2 - 3x - 4 = 0$$ $$(x - 4)(x + 1) = 0$$`,
      'Check', raw`Both make 16 under the root, so both work.`)),
    q(raw`Find all the rational values of $x$ so that $$64^{5x^2 - 4x - 4} = 4^{2x^3 + 3x^2 - 2x}$$`, number('2'), steps(
      'Use base 4', raw`$$3(5x^2 - 4x - 4) = 2x^3 + 3x^2 - 2x$$ $$2x^3 - 12x^2 + 10x + 12 = 0$$ $$x^3 - 6x^2 + 5x + 6 = 0$$`,
      'Try factors of 6', raw`At 2: $8 - 24 + 10 + 6 = 0$. Divide it out: $$(x - 2)(x^2 - 4x - 3) = 0$$`,
      'Check the rest', raw`$16 + 12 = 28$ isn't a perfect square, so the other two are irrational. Only $x = 2$ is rational.`)),
    q(raw`What is the value of $$\sqrt{17 - 12\sqrt2} + \sqrt{17 + 12\sqrt2}$$`, number('6'), steps(
      'Square the sum', raw`Call it $S$. The two outside parts add to 34. The middle part is $$2\sqrt{17^2 - 288} = 2\sqrt1 = 2$$`,
      'Take the root', raw`$$S^2 = 36$$ $$S = 6$$`)),
  ],
  angles: [
    q(raw`A regular $n$-gon has 27 diagonals. How many vertices does the $n$-gon have?`, number('9', { units: ['vertices'] }), steps(
      'Solve', raw`$$\frac{n(n - 3)}{2} = 27$$ $$n(n - 3) = 54$$ $9 \cdot 6 = 54$, so $n = 9$.`)),
    q(raw`The diagonals of convex quadrilateral $ABCD$, $\overline{AC}$ and $\overline{BD}$, meet at $X$. $\overline{AC} \perp \overline{BD}$, $AC = 10$, and $BX = DX = AX = 3$ units. Find the perimeter of $ABCD$. Express your answer in simplest radical form.`, expression('6√2 + 2√58', { form: 'simplest' }), steps(
      'Find CX', raw`$$10 - 3 = 7$$`,
      'Find the sides', raw`$AB$ and $AD$: $\sqrt{9 + 9} = 3\sqrt2$. $BC$ and $CD$: $\sqrt{9 + 49} = \sqrt{58}$.`,
      'Add', raw`$$6\sqrt2 + 2\sqrt{58}$$`)),
    q(raw`Define a “kite” to be a convex quadrilateral with one diagonal being a perpendicular bisector of the other. The smallest and largest angles of a kite are 60° and 120°. The shortest side has a length of $6\sqrt6$. Find the sum of the lengths of the diagonals of all the different kites that fit these specifications.`, expression('36√2 + 18√6', { form: 'simplest' }), steps(
      'Find the kites', raw`Two side angles of a kite are equal. If they are both 60° or both 120°, the other two are equal too, and it is a rhombus. If they are neither, they are both $(360 - 180) \div 2 = 90$.`,
      'The rhombus', raw`It is two equilateral triangles. The diagonals are $6\sqrt6$ and $6\sqrt6 \cdot \sqrt3 = 18\sqrt2$.`,
      'The one with right angles', raw`The long diagonal is the hypotenuse of two 30-60-90 triangles with a short leg of $6\sqrt6$, so it is $12\sqrt6$. The other is $2 \cdot 6\sqrt6 \cdot \frac{\sqrt3}{2} = 18\sqrt2$.`,
      'Add all four', raw`$$36\sqrt2 + 18\sqrt6$$`)),
  ],
  complex: [
    q(raw`If $(2 + 3i)D = 3 - i$, find $D$ in the form of $a + bi$, where $a$ and $b$ are rational numbers in simplest form.`, complex('3/13 - 11i/13'), steps(
      'Divide', raw`$$\frac{(3 - i)(2 - 3i)}{13} = \frac{6 - 9i - 2i - 3}{13}$$`,
      'Simplify', raw`$$\frac{3}{13} - \frac{11}{13}i$$`)),
    q(raw`$x = 2 - 3i$ and $y = 1 - 2i$. Find $|xy|$ in simplest radical form.`, expression('√65', { form: 'simplest' }), steps(
      'Multiply the sizes', raw`$$|x| = \sqrt{13} \qquad |y| = \sqrt5$$ $$\sqrt{13} \cdot \sqrt5 = \sqrt{65}$$`)),
    q(raw`Expand $(1 + i)^{18}$ and express it in simplest form.`, complex('512i'), steps(
      'Square it', raw`$$(1 + i)^2 = 2i$$`,
      'Raise that to the 9th', raw`$$2^9i^9 = 512i$$`)),
  ],
  percent: [
    q(raw`On March 1, at Jefferson Elementary School: 40% of the students rode the bus; 60 students walked to school; 35% of the students rode with their parents to school; no one was absent; and no other form of transportation to school was used on that day. How many students attended Jefferson Elementary on March 1?`, number('240', { units: ['students'] }), steps(
      'Find the percent who walked', raw`$$100 - 40 - 35 = 25$$`,
      'Divide', raw`$$60 \div 0.25 = 240$$`)),
    q(raw`A Going out of Business sale is held. Products will be reduced in price by 10% at the beginning of each day, based on the prices of the previous day. The store is open every day of the week. The first day of the sale is May 12th. Find the first date when the prices will be more than 50% off the prices of May 11th.`, { type: 'date', value: 'May 18' }, steps(
      'Multiply by 0.9 each day', raw`$0.9^6 \approx 0.531$ is still more than half. $0.9^7 \approx 0.478$ is less than half.`,
      'Find the 7th day', raw`May 12 is day 1, so day 7 is May 18.`)),
    q(raw`Unlucky Luke lost 75% of his money gambling. He then had \$500 stolen by a pickpocket. He now has 18.75% of what he had first. How much did he lose gambling?`, number('6000', { units: ['dollars'], show: '$6,000' }), steps(
      'Find what the $500 is', raw`After gambling he had 25%. Now he has 18.75%, so \$500 is 6.25%: $$500 \div 0.0625 = 8000$$`,
      'Find the 75%', raw`$$0.75(8000) = 6000$$`)),
  ],
});
