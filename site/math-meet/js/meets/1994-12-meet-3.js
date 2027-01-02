// December 1994, Meet 3. See `older` in helpers.js.
import { raw, number, degrees, pair, complex, all, steps, q, older3 } from './helpers.js';

export default older3('1994-12', 'December 1994', {
  probability: [
    q(raw`Three coins are tossed. What is the probability that the result is more than one head, if at least one head shows?`, number('4/7'), steps(
      'Count what is possible', raw`There are 8 results, and 7 have at least one head.`,
      'Count what works', raw`3 have two heads and 1 has three: $$\tfrac47$$`)),
    q(raw`Each member of a nine person committee has a probability of $\frac12$ of attending a certain meeting. What is the probability that at least $\frac23$ of the committee attends the meeting? Find the answer as an exact fraction.`, number('65/256'), steps(
      'Find how many', raw`$\frac23$ of 9 is 6, so 6, 7, 8 or 9 people come.`,
      'Count the groups', raw`$$\tbinom96 + \tbinom97 + \tbinom98 + \tbinom99$$ $$= 84 + 36 + 9 + 1 = 130$$`,
      'Divide', raw`$$\tfrac{130}{2^9} = \tfrac{130}{512} = \tfrac{65}{256}$$`)),
    q(raw`There are blue, yellow and silver tokens in a container. A token is drawn at random. The probability of drawing a blue or silver token is $\frac23$. The probability of drawing a blue or yellow token is $\frac34$. There are 42 of the yellow and silver tokens combined. Find the number of tokens of each color. Give your answer as (blue, yellow, silver).`, pair('30', '24', '18'), steps(
      'Find each part', raw`Yellow is $1 - \frac23 = \frac13$. Silver is $1 - \frac34 = \frac14$.`,
      'Find the total', raw`$$\tfrac13 + \tfrac14 = \tfrac{7}{12}$$ $\frac{7}{12}$ of the tokens are 42, so there are 72.`,
      'Find each color', raw`Yellow: 24. Silver: 18. Blue: $72 - 42 = 30$.`)),
  ],
  exponents: [
    q(raw`Solve for $x$: $$(2^3)^2(2x)^3 = 2^2 + 2(2)$$`, number('1/4'), steps(
      'Simplify both sides', raw`$$64 \cdot 8x^3 = 8$$`,
      'Solve', raw`$$x^3 = \tfrac{1}{64}$$ $$x = \tfrac14$$`)),
    q(raw`Find all values of $x$ which satisfy the equation: $$x - 8\sqrt{x - 1} + 14 = 0$$`, all('10', '26'), steps(
      'Use u for the root', raw`Let $u = \sqrt{x - 1}$, so $x = u^2 + 1$: $$u^2 - 8u + 15 = 0$$ $$(u - 3)(u - 5) = 0$$`,
      'Go back to x', raw`$u = 3$ gives $x = 10$. $u = 5$ gives $x = 26$.`,
      'Check', raw`$$10 - 24 + 14 = 0$$ $$26 - 40 + 14 = 0$$`)),
    q(raw`If $5^n = 2025$, what does $5^{\frac12n - 1}$ equal?`, number('9'), steps(
      'Take the square root', raw`$$5^{\frac12n} = \sqrt{2025} = 45$$`,
      'Divide by 5', raw`$$45 \div 5 = 9$$`)),
  ],
  angles: [
    q(raw`A regular pentagon has all of its diagonals drawn. Find the number of degrees in the “point” of the star formed by the diagonals.`, degrees('36'), steps(
      'Look at one corner', raw`An angle of the pentagon is $540 \div 5 = 108$. The two diagonals from a corner cut it into 3 equal parts, because all five corners are on a circle and the sides are equal.`,
      'Divide', raw`$$108 \div 3 = 36$$`)),
    q(raw`Find the number of degrees in each angle of a regular polygon that has 54 diagonals.`, degrees('150'), steps(
      'Find the sides', raw`$$\frac{n(n - 3)}{2} = 54$$ $$n(n - 3) = 108$$ $12 \cdot 9 = 108$, so $n = 12$.`,
      'Find the angle', raw`$$180 - \tfrac{360}{12} = 150$$`)),
    q(raw`Triangle $ABC$ is isosceles. $AB = AC = 10$ cm. $BC = 5$ cm. $\overline{BX}$ is the median and $\overline{BY}$ is the altitude to side $\overline{AC}$. Find the centimeter length of $\overline{XY}$ in simplest form.`, number('15/4', { units: ['cm'] }), steps(
      'Find CX', raw`$X$ is the midpoint of $AC$, so $CX = 5$.`,
      'Find CY', raw`The altitude from $A$ meets $BC$ at its middle, 2.5 from $C$. Right triangles there and at $Y$ share angle $C$: $$\frac{CY}{5} = \frac{2.5}{10}$$ $$CY = \tfrac54$$`,
      'Subtract', raw`$$5 - \tfrac54 = \tfrac{15}{4}$$`)),
  ],
  complex: [
    q(raw`If $z = 6$, $w = 4 - i$ and $v = 2 - i$, then find $v(z - w)$ in simplest form.`, number('5'), steps(
      'Subtract', raw`$$6 - (4 - i) = 2 + i$$`,
      'Multiply', raw`$$(2 - i)(2 + i) = 4 + 1 = 5$$`)),
    q(raw`Express $(3 - 3i)^{10}$ as a complex number in simplest $a + bi$ form, without exponents.`, complex('-1889568i'), steps(
      'Square it first', raw`$$(3 - 3i)^2 = 9 - 18i - 9 = -18i$$`,
      'Raise that to the 5th', raw`$$(-18)^5 \cdot i^5 = -1889568i$$`)),
    q(raw`Determine the square roots of $-5 + 12i$.`, complex('2 + 3i', '-2 - 3i'), steps(
      'Write two equations', raw`Let $(a + bi)^2 = -5 + 12i$: $$a^2 - b^2 = -5$$ $$2ab = 12$$`,
      'Solve', raw`$ab = 6$, and $a = 2$, $b = 3$ gives $4 - 9 = -5$. Both can be negative too.`,
      'Write the roots', raw`$$2 + 3i \text{ and } -2 - 3i$$`)),
  ],
  percent: [
    q(raw`A compact disc was purchased from a store which was having a 15% discount sale. The cost, including 6% sales tax, was \$8.65. What was the regular selling price? Express your answer in dollars and cents to the nearest cent.`, number('9.60', { units: ['dollars'], show: '$9.60' }), steps(
      'Write an equation', raw`The sale price is 85% of $p$, and the tax makes it 106% of that: $$1.06(0.85p) = 8.65$$`,
      'Solve', raw`$$p = \frac{8.65}{0.901} \approx 9.60$$`)),
    q(raw`An elementary school had an enrollment of 180 students last year. They used 103 boxes of crayons. This year there are 207 students. The school wants to increase its per student use of boxes of crayons over last year's by 15%, because they ran short last year. How many boxes of crayons will the students need?`, number('137', { units: ['boxes'] }), steps(
      'Find the boxes for each student', raw`$$\tfrac{103}{180}(1.15)$$`,
      'Multiply by 207', raw`$$\tfrac{103}{180}(1.15)(207) \approx 136.2$$`,
      'Round up', raw`136 boxes are not enough, so they need 137.`)),
    q(raw`A store changed its price on an item in the following pattern for a four week period: week 1, 10% markdown; week 2, 10% markdown; week 3, 15% markup; week 4, 25% markdown. The store buys an ad in the newspaper which reads: “Over the past four weeks we have reduced our price on this item by a total of $N$%.” Find $N$ to the nearest whole percent.`, number('30', { units: ['%'] }), steps(
      'Multiply the changes', raw`$$0.9(0.9)(1.15)(0.75) \approx 0.699$$`,
      'Subtract from 1', raw`The price fell by about 0.301, which is 30%.`)),
  ],
});
