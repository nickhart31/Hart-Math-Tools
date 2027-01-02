// December 1999, Meet 3. See `older` in helpers.js.
import { raw, number, degrees, expression, complex, steps, q, older3 } from './helpers.js';

export default older3('1999-12', 'December 1999', {
  probability: [
    q(raw`On 40% of the days Barbara wears blue shoes; on 30% of the days Samuel wears blue shoes; and on 20% of the days Mary wears blue shoes. They select their shoes independently of each other. Find the probability that, on a given day, Barbara and Samuel will wear blue shoes and Mary will not. Express your answer as a decimal.`, number('0.096'), steps(
      'Multiply', raw`Mary doesn't wear blue on 80% of the days: $$0.4(0.3)(0.8) = 0.096$$`)),
    q(raw`A box contains 3 red, 5 green, 4 yellow, and 6 white balls. 6 balls are selected at random. What is the probability that 1 red, 3 green and 2 white balls are selected? Give the answer to the nearest 1000th or as a fraction reduced to lowest terms.`, number('75/3094', { also: ['0.024'] }), steps(
      'Count all the picks', raw`There are 18 balls: $$\tbinom{18}{6} = 18564$$`,
      'Count the ones that work', raw`$$\tbinom31\tbinom53\tbinom62 = 3(10)(15) = 450$$`,
      'Divide', raw`$$\tfrac{450}{18564} = \tfrac{75}{3094} \approx 0.024$$`)),
    q(raw`Three fair dice are tossed at random. What is the probability that the three numbers that turn up can be arranged to form an arithmetic progression with a common difference greater than or equal to 1? Give the exact answer as a fraction.`, number('1/6'), steps(
      'List the sets', raw`A difference of 1: 123, 234, 345, 456. A difference of 2: 135, 246. That is 6 sets.`,
      'Count the orders', raw`Each set can land in $3! = 6$ orders, so 36 of the 216 results work: $$\tfrac{36}{216} = \tfrac16$$`)),
  ],
  exponents: [
    q(raw`Find $x$ if $343^x = 7\sqrt7$.`, number('1/2'), steps(
      'Use base 7', raw`$$7^{3x} = 7^{\frac32}$$ $$x = \tfrac12$$`)),
    q(raw`Express in simplest form: $$\frac{5^{\frac72} + 5^3 + 5^{\frac52} + 25}{1 + \sqrt5}$$`, number('150'), steps(
      'Group the top', raw`$$5^3(\sqrt5 + 1) + 5^2(\sqrt5 + 1)$$`,
      'Cancel', raw`$1 + \sqrt5$ is on the top and the bottom: $$125 + 25 = 150$$`)),
    q(raw`Arrange $A$, $B$, $C$, $D$, $E$ in order from smallest to largest if $$A = \sqrt{\sqrt[3]{5 \cdot 6}} \quad B = \sqrt{6\sqrt[3]5}$$ $$C = \sqrt{5\sqrt[3]6} \quad D = \sqrt[3]{5\sqrt6}$$ $$E = \sqrt[3]{6\sqrt5}$$`, { type: 'order', value: 'ADECB' }, steps(
      'Raise each to the 6th power', raw`$$A^6 = 30$$ $$B^6 = 6^3 \cdot 5 = 1080$$ $$C^6 = 5^3 \cdot 6 = 750$$ $$D^6 = 5^2 \cdot 6 = 150$$ $$E^6 = 6^2 \cdot 5 = 180$$`,
      'Put them in order', raw`$$30 < 150 < 180 < 750 < 1080$$ The order is $A$, $D$, $E$, $C$, $B$.`)),
  ],
  angles: [
    q(raw`$X$ is the midpoint of hypotenuse $\overline{AC}$ in right triangle $ABC$. $Y$ is the midpoint of side $\overline{BC}$ and $BX = AB$. Find $m\angle BXY$.`, degrees('60'), steps(
      'Find the equal sides', raw`The midpoint of the hypotenuse is the same distance from all three corners, so $BX = AX$. With $BX = AB$, triangle $ABX$ is equilateral and $\angle ABX = 60°$.`,
      'Use the midpoints', raw`$XY$ joins two midpoints, so it is parallel to $AB$. Then $\angle BXY$ and $\angle ABX$ are alternate interior angles: $$m\angle BXY = 60$$`)),
    q(raw`Lizzie has determined the angle measures shown on the figure. Find the measure of $c$ in degrees, if $\frac bc = \frac{10}{9}$.`, degrees('135'), steps(
      'Write b and c with a', raw`At $D$: $b = 180 - 2a$. In triangle $ADC$: $c = 180 - 3a$.`,
      'Use the ratio', raw`$$9(180 - 2a) = 10(180 - 3a)$$ $$12a = 180$$ $$a = 15$$`,
      'Find c', raw`$$180 - 45 = 135$$`), { figure: 'o3-1999-4' }),
    q(raw`A regular hexagon with side length 4 is drawn with all nine diagonals. All intersection points between line segments in the drawing are labeled with letters. Find the shortest distance between two lettered points. Give the exact answer.`, expression('2√3/3', { form: 'simplest' }), steps(
      'Find the points near the center', raw`The short diagonals cross each other at 6 points, $\frac{4}{\sqrt3}$ from the center. Each long diagonal crosses short diagonals at their midpoints, 2 from the center.`,
      'Look at two neighbors', raw`The center, a point of each kind make a triangle. The angle at the center is 30°, and it is a right triangle, because a short diagonal crosses a long one at 90°.`,
      'Find the distance', raw`$$\sqrt{\left(\tfrac{4}{\sqrt3}\right)^2 - 2^2} = \sqrt{\tfrac43} = \frac{2\sqrt3}{3}$$`)),
  ],
  complex: [
    q(raw`Find all solutions for $x$, in $a + bi$ form, if $$x^2 - 2ix - 2x + 2i = 0$$`, complex('1 + i'), steps(
      'Look for a square', raw`$(1 + i)^2 = 2i$, and the middle terms are $-2(1 + i)x$: $$(x - (1 + i))^2 = 0$$`,
      'Solve', raw`$$x = 1 + i$$`)),
    q(raw`There are only two numbers that meet the following specifications: $z^3$ is purely imaginary, $z^6$ is real, $z$ is purely imaginary, and $|z| = 2$. Find the product of these two numbers.`, number('4'), steps(
      'Find the numbers', raw`A purely imaginary number with size 2 is $2i$ or $-2i$. Their cubes are $\mp8i$ and their 6th powers are $-64$, so both work.`,
      'Multiply', raw`$$2i(-2i) = -4i^2 = 4$$`)),
    q(raw`Let $r_1$ and $r_2$ be two complex roots of a quadratic equation with integral coefficients. If $r_1 + r_2 = 4$ and $r_1r_2 = 9$, find $\left|\frac{r_1}{r_2}\right|$.`, number('1'), steps(
      'See what kind of roots they are', raw`They solve $x^2 - 4x + 9 = 0$. $16 - 36$ is negative, so they are a conjugate pair.`,
      'Compare their sizes', raw`$a + bi$ and $a - bi$ have the same size, so the ratio of the sizes is 1.`)),
  ],
  percent: [
    q(raw`Judy's average bowling score is exactly 115. If she bowls one more game and scores 125, her average will improve to exactly 117. Find her average if, instead of bowling one more game and getting the 125, she bowls two more games and scores 104 and 117. Give the answer to the nearest 10th.`, number('113.5'), steps(
      'Find how many games', raw`$$115n + 125 = 117(n + 1)$$ $$8 = 2n$$ $$n = 4$$`,
      'Find the new average', raw`$$\frac{460 + 104 + 117}{6} = 113.5$$`)),
    q(raw`Erik is 20% older than Martin. Tony is 20% older than Erik. How old is Martin if Tony was 14 when Erik was 8?`, number('25', { units: ['years old', 'years'] }), steps(
      'Use the gap', raw`Tony is always 6 years older than Erik, and 6 is 20% of Erik's age now: $$6 \div 0.2 = 30$$`,
      'Find Martin', raw`$$30 \div 1.2 = 25$$`)),
    q(raw`John Martin invested \$8000, simple interest for a year, part at 6% and the remainder at 5%. The income from the 5% investment yielded \$48 more than the 6% investment. How much more interest would he have received, if he had switched the investments with the percents?`, number('16', { units: ['dollars'], show: '$16' }), steps(
      'Find the two parts', raw`Let $a$ be at 6%: $$0.05(8000 - a) = 0.06a + 48$$ $$352 = 0.11a$$ $$a = 3200$$ The other \$4800 is at 5%.`,
      'Compare', raw`Switching puts the bigger part at 6%. It gains 1% of 4800 and loses 1% of 3200: $$48 - 32 = 16$$`)),
  ],
});
