// December 2013, Meet 3. It follows the PDF for this year, which has solutions. See `older` in helpers.js.
import { raw, number, degrees, expression, complex, steps, q, review, older3 } from './helpers.js';

export default older3('2013-12', 'December 2013', {
  probability: [
    q(raw`There are 8 red, 7 white, 5 blue chips. A chip is chosen at random and then replaced. A second chip is then chosen. What is the probability that both are red?`, number('4/25'), steps(
      'Square the chance of red', raw`$$\tfrac{8}{20} \cdot \tfrac{8}{20} = \tfrac25 \cdot \tfrac25 = \tfrac{4}{25}$$`)),
    q(raw`A positive integer, $n$, is picked at random from the integers 1 to 30 inclusive. What is the probability that the greatest common factor of $n$ and 30 is greater than 1?`, number('11/15'), steps(
      'Count the ones that fail', raw`$30 = 2 \cdot 3 \cdot 5$. The numbers with none of those factors are 1, 7, 11, 13, 17, 19, 23 and 29. That is 8.`,
      'Divide', raw`$$\tfrac{30 - 8}{30} = \tfrac{22}{30} = \tfrac{11}{15}$$`)),
    q(raw`Four people are selected at random. What is the probability that at least two of them were born on the same day of the week?`, number('223/343'), steps(
      'Find the chance that all four differ', raw`$$\tfrac77 \cdot \tfrac67 \cdot \tfrac57 \cdot \tfrac47 = \tfrac{120}{343}$$`,
      'Subtract from 1', raw`$$1 - \tfrac{120}{343} = \tfrac{223}{343}$$`)),
  ],
  exponents: [
    q(raw`If $9^6 \cdot 27^5 \cdot 81^4 = 3^x$, find $x$.`, number('43'), steps(
      'Use base 3', raw`$$3^{12} \cdot 3^{15} \cdot 3^{16}$$`,
      'Add the exponents', raw`$$12 + 15 + 16 = 43$$`)),
    q(raw`Solve the following equation for $x$: $$\left(\frac14\right)^{-1} \cdot 8^{x - 1} = \left(\frac{1}{16}\right)^{\frac12x - 1}$$`, number('1'), steps(
      'Use base 2', raw`$$2^2 \cdot 2^{3x - 3} = 2^{-2x + 4}$$`,
      'Solve', raw`$$3x - 1 = -2x + 4$$ $$5x = 5$$ $$x = 1$$`)),
    q(raw`What does this equal? $$\sqrt{6 + \sqrt{6 + \sqrt{6 + \sqrt{6 + \cdots}}}}$$`, number('3'), steps(
      'Look for x inside', raw`Call it $x$. The part under the first root is $6 + x$: $$x^2 = 6 + x$$`,
      'Solve', raw`$$(x - 3)(x + 2) = 0$$ It is positive, so $x = 3$.`)),
  ],
  angles: [
    q(raw`In the figure, line $p$ is parallel to line $n$, $m\angle 1 = 100°$, and $m\angle 2 = 120°$. Find the measure of angle 3.`, degrees('140'), steps(
      'Draw a third parallel line', raw`Draw it through the corner at angle 2. The part above it and angle 1 add to 180, so that part is 80. The part below is $120 - 80 = 40$.`,
      'Use the bottom lines', raw`Angle 3 and the 40° part add to 180: $$180 - 40 = 140$$`), { figure: 'o3-2013-3' }),
    q(raw`On the square grid shown, the points are evenly spaced, vertically and horizontally, and $AB = 3\sqrt5$. Find the length $AC$.`, expression('3√10', { form: 'simplest' }), steps(
      'Find the space between points', raw`$B$ is 2 over and 1 down from $A$. With a space of $s$: $$s^2 + (2s)^2 = (3\sqrt5)^2$$ $$5s^2 = 45$$ $$s = 3$$`,
      'Find AC', raw`$C$ is 9 over and 3 down: $$\sqrt{81 + 9} = \sqrt{90} = 3\sqrt{10}$$`), { figure: 'o3-2013-4', ...review('wording', raw`It says each of the points is “one unit apart.”`, raw`It says that the points are evenly spaced.`, raw`With points 1 apart, $AB$ would be $\sqrt5$, not $3\sqrt5$. The key uses a space of 3.`) }),
    q(raw`Regular octagon $ABCDEFGH$ has a perimeter of 48. Find the length $AE$.`, expression('6√(4 + 2√2)'), steps(
      'Make a right triangle', raw`A side is 6. $AE$ joins opposite corners. One leg is a side, 6. The other is the distance across from side to side: $$6 + 2(3\sqrt2) = 6 + 6\sqrt2$$`,
      'Use the Pythagorean theorem', raw`$$36 + (6 + 6\sqrt2)^2 = 144 + 72\sqrt2$$`,
      'Take the root', raw`$$\sqrt{36(4 + 2\sqrt2)} = 6\sqrt{4 + 2\sqrt2}$$`), { figure: 'o3-2013-5' }),
  ],
  complex: [
    q(raw`Simplify: $$(3 - 4i)(4 - 3i) - (3 - 4i)(3 - 4i)$$`, complex('7 - i'), steps(
      'Factor', raw`$$(3 - 4i)((4 - 3i) - (3 - 4i))$$ $$= (3 - 4i)(1 + i)$$`,
      'Multiply', raw`$$3 + 3i - 4i + 4 = 7 - i$$`)),
    q(raw`Solve for $z$: $(3 + i)z + 4 - i = 2i$`, complex('-9/10 + 13i/10'), steps(
      'Get z alone', raw`$$(3 + i)z = -4 + 3i$$`,
      'Divide', raw`$$\frac{(-4 + 3i)(3 - i)}{10} = \frac{-9 + 13i}{10}$$ $$-\frac{9}{10} + \frac{13}{10}i$$`)),
    q(raw`Express the following in simplest form: $$(1 - \sqrt3i)^8$$`, complex('-128 - 128√3i'), steps(
      'Square it', raw`$$1 - 2\sqrt3i - 3 = -2 - 2\sqrt3i$$`,
      'Square again', raw`$$4 + 8\sqrt3i - 12 = -8 + 8\sqrt3i$$`,
      'Square once more', raw`$$64 - 128\sqrt3i - 192 = -128 - 128\sqrt3i$$`)),
  ],
  percent: [
    q(raw`If $x$ is 250 percent of $y$, then what percent of $x$ is $3y$?`, number('120', { units: ['%', 'percent'], show: '120%' }), steps(
      'Divide', raw`$x = 2.5y$: $$\frac{3y}{2.5y} = 1.2$$ That is 120%.`)),
    q(raw`A square is changed into a rectangle by increasing its length by 20% and decreasing its width by 20%. By what percent does the area decrease?`, number('4', { units: ['%', 'percent', '% decrease'], show: '4%' }), steps(
      'Multiply the changes', raw`$$1.2(0.8) = 0.96$$`,
      'Subtract from 1', raw`$$1 - 0.96 = 0.04$$ The area goes down by 4%.`)),
    q(raw`60 quarts of an orange juice solution is 70% pure orange juice. How many quarts of pure orange juice should be added to make a solution which is 75% pure orange juice?`, number('12', { units: ['quarts', 'qts'] }), steps(
      'Write an equation', raw`$$42 + x = 0.75(60 + x)$$`,
      'Solve', raw`$$0.25x = 3$$ $$x = 12$$`)),
  ],
});
