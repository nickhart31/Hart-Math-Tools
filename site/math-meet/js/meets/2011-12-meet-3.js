// December 2011, Meet 3. It follows the PDF for this year, which has solutions. See `older` in helpers.js.
import { raw, number, degrees, expression, complex, steps, q, older3 } from './helpers.js';

export default older3('2011-12', 'December 2011', {
  probability: [
    q(raw`The probability 3 straight HEADS would be flipped with a particular unfair coin is $\frac{125}{512}$. Find the probability two straight TAILS would be flipped with this same coin.`, number('9/64'), steps(
      'Find the chance of heads', raw`$$\sqrt[3]{\tfrac{125}{512}} = \tfrac58$$`,
      'Square the chance of tails', raw`$$\left(\tfrac38\right)^2 = \tfrac{9}{64}$$`)),
    q(raw`In the past 5 years Bill has tagged 3 deer during hunting season. Using this as a basis, we can assume his chances of tagging a deer each year is $\frac35$. What is the probability that he tags at least 3 deer in the next 5 seasons? He tags at most one each season.`, number('2133/3125'), steps(
      'Find each case', raw`3 deer: $10 \cdot \frac{27}{125} \cdot \frac{4}{25} = \frac{1080}{3125}$. 4 deer: $5 \cdot \frac{81}{625} \cdot \frac25 = \frac{810}{3125}$. 5 deer: $\frac{243}{3125}$.`,
      'Add', raw`$$\tfrac{1080 + 810 + 243}{3125} = \tfrac{2133}{3125}$$`)),
    q(raw`The four entrees at MAML High School on a certain day were pizza, chicken nuggets, macaroni and cheese, and fish chowder. If Allen, Brian, and Carl each randomly choose an entrée, what is the probability that at least two of them choose the same entrée?`, number('5/8'), steps(
      'Find the chance that all three differ', raw`$$1 \cdot \tfrac34 \cdot \tfrac24 = \tfrac38$$`,
      'Subtract from 1', raw`$$1 - \tfrac38 = \tfrac58$$`)),
  ],
  exponents: [
    q(raw`Find the value of $p + q$, if $$a^pb^q = \frac{a^5b^{-3}}{b^{12}a^{-10}} \cdot \frac{a^{-3}b^8}{b^{-2}a^6}$$`, number('1'), steps(
      'Find p', raw`$$5 + 10 - 3 - 6 = 6$$`,
      'Find q', raw`$$-3 - 12 + 8 + 2 = -5$$`,
      'Add', raw`$$6 - 5 = 1$$`)),
    q(raw`Find the positive number $x$, such that $$x^6 = \frac{12^3 \cdot 15^3 \cdot 20^6}{125}$$`, number('120'), steps(
      'Put the cubes together', raw`$125 = 5^3$: $$\left(\tfrac{12 \cdot 15}{5}\right)^3 = 36^3 = 6^6$$`,
      'Take the 6th root', raw`$$x = 6 \cdot 20 = 120$$`)),
    q(raw`Solve for $x$ among the real numbers: $$4^{4x} - 4^{2x} - 2 = 0$$`, number('1/4'), steps(
      'Use one power', raw`Let $u = 4^{2x}$: $$u^2 - u - 2 = 0$$ $$(u - 2)(u + 1) = 0$$`,
      'Go back to x', raw`A power of 4 can't be $-1$, so $4^{2x} = 2$: $$2^{4x} = 2^1$$ $$x = \tfrac14$$`)),
  ],
  angles: [
    q(raw`If all the diagonals are drawn inside a regular hexagon, at how many distinct points do the diagonals intersect inside, but not on the boundary, of the polygon?`, number('13', { units: ['points'] }), steps(
      'Count the center', raw`The 3 long diagonals all meet at the center: 1 point.`,
      'Count the star', raw`The 6 short diagonals make a star. They cross each other at 6 points.`,
      'Count the rest', raw`Each long diagonal crosses 2 short ones at their middles: 6 points. $$1 + 6 + 6 = 13$$`)),
    q(raw`In a plane, a triangle is constructed as follows: Line segment $AB$ is drawn and its midpoint, $X$, marked. 30° of arc is drawn from point $A$ with center at $X$. The end of the arc is marked as $C$. Then line segments $AC$ and $BC$ are drawn, completing the triangle. Find the measure of angle $ACB$.`, degrees('90'), steps(
      'See the circle', raw`$XA = XB = XC$, so $C$ is on a circle with $AB$ as its diameter. An angle on a circle that goes across a diameter is a right angle: 90°.`)),
    q(raw`Each side of a regular octagon is 4 units long. How long is its longest diagonal?`, expression('4√(4 + 2√2)'), steps(
      'Make a right triangle', raw`The longest diagonal joins opposite corners. One leg is a side, 4. The other is the distance across from side to side: $$4 + 2(2\sqrt2) = 4 + 4\sqrt2$$`,
      'Use the Pythagorean theorem', raw`$$16 + (4 + 4\sqrt2)^2 = 64 + 32\sqrt2$$`,
      'Take the root', raw`$$\sqrt{16(4 + 2\sqrt2)} = 4\sqrt{4 + 2\sqrt2}$$`)),
  ],
  complex: [
    q(raw`Find the product: $$(2 + 3i)(1 - 3i)(2 - 3i)$$`, complex('13 - 39i'), steps(
      'Multiply the conjugates first', raw`$$(2 + 3i)(2 - 3i) = 4 + 9 = 13$$`,
      'Multiply by the last one', raw`$$13(1 - 3i) = 13 - 39i$$`)),
    q(raw`The equation $x^2 + 4ix - 9 = 0$ has two roots, one in quadrant 3 of the complex plane and the other in quadrant 4. Find the root in quadrant 4.`, complex('√5 - 2i'), steps(
      'Use the quadratic formula', raw`$$x = \frac{-4i \pm \sqrt{-16 + 36}}{2} = -2i \pm \sqrt5$$`,
      'Pick quadrant 4', raw`There the real part is positive: $\sqrt5 - 2i$.`)),
    q(raw`A cubic equation has the form $ax^3 + bx^2 + cx + d = 0$, where $a$, $b$, $c$, and $d$ are integers with a greatest common factor of 1. If two of the roots of the equation are 2 and $3 - 2i$, find the product $abcd$.`, number('5200'), steps(
      'Use the conjugate', raw`$3 + 2i$ is a root too. The pair gives $x^2 - 6x + 13$.`,
      'Multiply', raw`$$(x - 2)(x^2 - 6x + 13)$$ $$= x^3 - 8x^2 + 25x - 26$$`,
      'Multiply the coefficients', raw`$$1(-8)(25)(-26) = 5200$$`)),
  ],
  percent: [
    q(raw`The number 58 is 29% of what number?`, number('200'), steps(
      'Divide', raw`$$58 \div 0.29 = 200$$`)),
    q(raw`Percent is defined as the number of one-hundredths $\left(\frac{1}{100}\right)$. Only 9 unit fractions (meaning the numerator is 1) can be expressed as a whole-number percent: $\frac11$, $\frac12$, $\frac14$, $\frac15$, $\frac{1}{10}$, $\frac{1}{20}$, $\frac{1}{25}$, $\frac{1}{50}$, and $\frac{1}{100}$. How many unit fractions could be expressed as a whole-number percentage if percent were defined as a number of one-hundred-twentieths $\left(\frac{1}{120}\right)$?`, number('16'), steps(
      'See which fractions work', raw`$\frac1n = \frac{120/n}{120}$, so $n$ must be a factor of 120.`,
      'Count the factors', raw`$$120 = 2^3 \cdot 3 \cdot 5$$ $$4 \cdot 2 \cdot 2 = 16$$`)),
    q(raw`Barbara brought a bag of spirit tokens to school one day. She gave 50% to the spirit committee, then 20 to her best friend, then 50% of what she had left to the field hockey captains, then 18 to her worst friend, and then 20% of what was left to Libby. This left her with 12 tokens. How many tokens did Barbara have when she first arrived at school?`, number('172', { units: ['tokens'] }), steps(
      'Work backward', raw`Before Libby: $12 \div 0.8 = 15$. Before the worst friend: $15 + 18 = 33$. Before the captains: $2(33) = 66$.`,
      'Keep going', raw`Before the best friend: $66 + 20 = 86$. At the start: $2(86) = 172$.`)),
  ],
});
