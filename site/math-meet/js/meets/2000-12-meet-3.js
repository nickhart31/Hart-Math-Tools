// December 2000, Meet 3. See `older` in helpers.js.
import { raw, number, degrees, expression, pair, points, complex, all, steps, q, review, older3 } from './helpers.js';

export default older3('2000-12', 'December 2000', {
  probability: [
    q(raw`Mark has 3 quarters, 2 dimes and a nickel. He gives Paul 2 coins chosen at random. Find the probability that Mark gives Paul more than 30 cents. Express it as a fraction in simplest form.`, number('3/5'), steps(
      'Count all the pairs', raw`$$\tbinom62 = 15$$`,
      'Count the ones that work', raw`Two quarters: 3 pairs. A quarter and a dime: $3 \cdot 2 = 6$ pairs. A quarter and a nickel make only 30 cents.`,
      'Divide', raw`$$\tfrac{9}{15} = \tfrac35$$`)),
    q(raw`All possible 3-digit numbers with distinct digits are made from the numbers 1 through 7. What is the probability, if one is chosen at random, that it is less than 400? Express your answer as a fraction in simplest form.`, number('3/7'), steps(
      'Look at the first digit', raw`It is equally likely to be any of the 7 digits. The number is less than 400 when it is 1, 2 or 3: $$\tfrac37$$`)),
    q(raw`4 urns contain the marbles listed below. If an urn is chosen at random and a marble is chosen at random from it, what is the probability that the marble is green? Express your answer as a fraction in simplest form. $$\begin{aligned} &\text{Urn 1: 2 green, 3 red} \\ &\text{Urn 2: 1 green, 2 red} \\ &\text{Urn 3: 2 green, 4 blue} \\ &\text{Urn 4: 1 green, 8 blue} \end{aligned}$$`, number('53/180'), steps(
      'Find the chance in each urn', raw`$$\tfrac25, \quad \tfrac13, \quad \tfrac13, \quad \tfrac19$$`,
      'Add them', raw`$$\tfrac{18 + 15 + 15 + 5}{45} = \tfrac{53}{45}$$`,
      'Divide by 4', raw`Each urn is picked $\frac14$ of the time: $$\tfrac14 \cdot \tfrac{53}{45} = \tfrac{53}{180}$$`),
    review('wording', raw`It says “4 urns contain the marbles shown,” but the picture of the urns is missing.`, raw`It lists four urns: 2 green and 3 red, 1 green and 2 red, 2 green and 4 blue, 1 green and 8 blue.`, raw`I made these numbers up so that the answer is the key's $\frac{53}{180}$. If you have the picture, the real numbers should go here.`)),
  ],
  exponents: [
    q(raw`Find $P$ if $$5^P = \frac{5^{2000} \cdot 25^{2001}}{125^{1999}}$$`, number('5'), steps(
      'Use base 5', raw`$25^{2001} = 5^{4002}$ and $125^{1999} = 5^{5997}$.`,
      'Add and subtract exponents', raw`$$P = 2000 + 4002 - 5997 = 5$$`)),
    q(raw`Solve for $x$: $$\left(\frac{1}{27}\right)^{x^2 - x} = \left(\frac19\right)^9$$`, all('3', '-2'), steps(
      'Use base 1/3', raw`$$3(x^2 - x) = 2(9)$$ $$x^2 - x - 6 = 0$$`,
      'Factor', raw`$$(x - 3)(x + 2) = 0$$ So $x$ is 3 or $-2$.`)),
    q(raw`Solve for $x$. Give the exact answer. $$x = \sqrt{1 + \sqrt{1 + \sqrt{1 + \cdots}}}$$`, expression('(1 + √5)/2'), steps(
      'Look for x inside', raw`The part under the first root is $1 + x$: $$x = \sqrt{1 + x}$$ $$x^2 - x - 1 = 0$$`,
      'Use the quadratic formula', raw`$$x = \frac{1 \pm \sqrt5}{2}$$ $x$ is positive, so use the plus sign.`)),
  ],
  angles: [
    q(raw`The measures of the angles of a pentagon are in the ratio of $7 : 8 : 9 : 10 : 11$. Find the sum of the smallest and largest angles of the polygon.`, degrees('216'), steps(
      'Find one part', raw`The angles add to 540°, and there are 45 parts: $$540 \div 45 = 12$$`,
      'Add', raw`The smallest and the largest are $7 + 11 = 18$ parts: $$18(12) = 216$$`)),
    q(raw`A polygon has ten times as many diagonals as it has sides. How many sides does it have? The polygon has more than three sides.`, number('23', { units: ['sides'] }), steps(
      'Write an equation', raw`$$\frac{n(n - 3)}{2} = 10n$$`,
      'Solve', raw`$$n - 3 = 20$$ $$n = 23$$`)),
    q(raw`The diagonals of regular hexagon $ABCDEF$ form another regular hexagon $MNOPQR$. The diagonals of this hexagon form another regular hexagon $STUVWX$. If the perimeter of $ABCDEF$ is 72, find the perimeter of $STUVWX$.`, number('24'), steps(
      'Find how each one shrinks', raw`A short diagonal is $\sqrt3$ times a side, and the other diagonals cut it into 3 equal parts. So the inner side is $\frac{\sqrt3}{3}$ of the outer side.`,
      'Do it twice', raw`$$\tfrac{\sqrt3}{3} \cdot \tfrac{\sqrt3}{3} = \tfrac13$$ $$72 \cdot \tfrac13 = 24$$`)),
  ],
  complex: [
    q(raw`Express the following fraction as a complex number in simplest $a + bi$ form. $$\frac{(2 + 3i)(2 - 3i)}{5 + 12i}$$`, complex('5/13 - 12i/13'), steps(
      'Multiply on top', raw`$$4 + 9 = 13$$`,
      'Multiply by the conjugate', raw`$$\frac{13(5 - 12i)}{25 + 144} = \frac{5 - 12i}{13}$$ $$\frac{5}{13} - \frac{12}{13}i$$`)),
    q(raw`Find the ordered pair $(x, y)$ of real numbers for which $$(15 + 9i)x + (4i - 7)y = 39 + 48i$$`, pair('4', '3'), steps(
      'Split it', raw`The real parts match, and the $i$ parts match: $$15x - 7y = 39$$ $$9x + 4y = 48$$`,
      'Solve', raw`Multiply the first by 4 and the second by 7, and add: $$123x = 492$$ $$x = 4$$ Then $36 + 4y = 48$ gives $y = 3$.`)),
    q(raw`Find all ordered pairs $(x, y)$ which are solutions of the system of equations: $$\begin{cases} xy = -6 \\ x - y = 2 \end{cases}$$`, points([['1 + √5i', '-1 + √5i'], ['1 - √5i', '-1 - √5i']], { show: '(1 + √5i, -1 + √5i) and (1 - √5i, -1 - √5i)' }), steps(
      'Use y = x − 2', raw`$$x(x - 2) = -6$$ $$x^2 - 2x + 6 = 0$$`,
      'Solve', raw`$$x = \frac{2 \pm \sqrt{-20}}{2} = 1 \pm \sqrt5i$$`,
      'Find y', raw`Subtract 2 from each $x$: $$(1 + \sqrt5i, -1 + \sqrt5i)$$ $$(1 - \sqrt5i, -1 - \sqrt5i)$$`)),
  ],
  percent: [
    q(raw`Find the single discount that is equivalent to successive discounts of 20%, 10%, and 15%.`, number('38.8', { units: ['%', 'percent'], show: '38.8%' }), steps(
      'Multiply what is left', raw`$$0.8(0.9)(0.85) = 0.612$$`,
      'Subtract from 1', raw`$$1 - 0.612 = 0.388$$ That is 38.8%.`)),
    q(raw`A family paid 52 cents per gallon for oil 2 years ago. This year it looks like they'll be paying 91 cents per gallon. If the family paid \$1,640 for oil during 1998, at this rate of change, how much will they pay for oil in 2000?`, number('2870', { units: ['dollars'], show: '$2,870' }), steps(
      'Find the rate of change', raw`$$\tfrac{91}{52} = 1.75$$`,
      'Multiply', raw`$$1640(1.75) = 2870$$`)),
    q(raw`An alloy of brass and aluminum is 72% brass. How much brass, in grams, should be melted with 60 grams of this alloy to make an alloy which is 80% brass?`, number('24', { units: ['grams', 'g'] }), steps(
      'Write an equation', raw`There are $0.72(60) = 43.2$ grams of brass to start: $$43.2 + x = 0.8(60 + x)$$`,
      'Solve', raw`$$0.2x = 4.8$$ $$x = 24$$`)),
  ],
});
