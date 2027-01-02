// December 2005, Meet 3. See `older` in helpers.js.
import { raw, number, degrees, expression, complex, all, steps, q, review, older3 } from './helpers.js';

export default older3('2005-12', 'December 2005', {
  probability: [
    q(raw`A faculty council contains 8 members, two of which are men. If two members are selected at random from the faculty council to fill vacancies on the technology committee, what is the probability that both men will be selected? Leave your answer as a fraction in lowest terms.`, number('1/28'), steps(
      'Count the pairs', raw`$\binom82 = 28$, and only 1 pair is the two men: $$\tfrac{1}{28}$$`)),
    q(raw`A five-digit number uses each of the digits 1, 2, 3, 4, and 5 exactly once. What is the probability that the number is a multiple of 4? Express your answer as a fraction in lowest terms.`, number('1/5'), steps(
      'Look at the last two digits', raw`They must make a multiple of 4: 12, 24, 32 or 52.`,
      'Divide', raw`There are $5 \cdot 4 = 20$ ways to end a number, all equally likely: $$\tfrac{4}{20} = \tfrac15$$`)),
    q(raw`If two marbles are removed at random from a bag containing only black and white marbles (without replacement), the chance that they are both white is $\frac13$. If three marbles are removed randomly (without replacement), the chance all three are white is $\frac16$. What is the least number of white marbles in the bag?`, number('6', { units: ['white marbles', 'marbles'] }), steps(
      'Find the chance for the third marble', raw`After two whites, the third is white half the time: $$\frac{w - 2}{n - 2} = \frac16 \div \frac13 = \frac12$$ $$n = 2w - 2$$`,
      'Use the first two', raw`$$\frac{w(w - 1)}{(2w - 2)(2w - 3)} = \frac13$$ $$\frac{w}{2(2w - 3)} = \frac13$$`,
      'Solve', raw`$$3w = 4w - 6$$ $$w = 6$$`,
      'Check', raw`There are 10 marbles: $$\tfrac{6}{10} \cdot \tfrac59 = \tfrac13$$`)),
  ],
  exponents: [
    q(raw`Simplify the following. Leave your answer in simplest radical form. $$6\sqrt{\frac13} - \frac{9}{\sqrt3}$$`, expression('-√3', { form: 'simplest' }), steps(
      'Clear the roots below', raw`$$6 \cdot \frac{\sqrt3}{3} = 2\sqrt3$$ $$\frac{9\sqrt3}{3} = 3\sqrt3$$`,
      'Subtract', raw`$$2\sqrt3 - 3\sqrt3 = -\sqrt3$$`)),
    q(raw`Solve the following for $x$: $$\sqrt{2x - 1} = x - 2$$`, number('5'), steps(
      'Square both sides', raw`$$2x - 1 = x^2 - 4x + 4$$ $$x^2 - 6x + 5 = 0$$ $$(x - 1)(x - 5) = 0$$`,
      'Check', raw`At 1, the right side is $-1$, so it fails. At 5: $\sqrt9 = 3$.`)),
    q(raw`Find all integral solutions for $x$ such that: $$(x^2 - x - 1)^{x + 2} = 1$$`, all('-2', '-1', '0', '2'), steps(
      'Exponent of 0', raw`$x = -2$. The base is 5, so it works.`,
      'Base of 1', raw`$$x^2 - x - 2 = (x - 2)(x + 1)$$ $x = 2$ and $x = -1$ work.`,
      'Base of −1 with an even exponent', raw`$$x^2 - x = x(x - 1)$$ At 0 the exponent is 2, so it works. At 1 the exponent is 3, and $(-1)^3 = -1$ fails.`,
      'List them', raw`$-2$, $-1$, 0 and 2`)),
  ],
  angles: [
    q(raw`The side lengths of a triangle are 4 cm, 6 cm, and 9 cm. One of the side lengths of a similar triangle is 36 cm. What is the maximum number of centimeters possible in the perimeter of the second triangle?`, number('171', { units: ['cm', 'centimeters'] }), steps(
      'Match 36 with the shortest side', raw`That gives the biggest scale: $$36 \div 4 = 9$$`,
      'Scale the perimeter', raw`$$9(4 + 6 + 9) = 171$$`)),
    q(raw`A regular convex polygon has 90 diagonals. Find the measure of each of its angles.`, degrees('156'), steps(
      'Find the sides', raw`$$\frac{n(n - 3)}{2} = 90$$ $$n(n - 3) = 180$$ $15 \cdot 12 = 180$, so $n = 15$.`,
      'Find the angle', raw`$$180 - \tfrac{360}{15} = 156$$`)),
    q(raw`What is the length of the radius, in feet, of a circle inscribed in a rhombus with diagonals of length 10 feet and 24 feet? Give your answer as a rational number in simplest form.`, number('60/13', { units: ['feet', 'ft'] }), steps(
      'Look at one fourth of it', raw`Half the diagonals are 5 and 12, so a side is 13.`,
      'Write the area two ways', raw`The radius is the height to the side of 13: $$\tfrac12(5)(12) = \tfrac12(13)r$$ $$r = \tfrac{60}{13}$$`)),
  ],
  complex: [
    q(raw`Express $\frac{-2 - 3i}{4 + 3i}$ as a complex number in $a + bi$ form.`, complex('-17/25 - 6i/25'), steps(
      'Multiply by the conjugate', raw`$$\frac{(-2 - 3i)(4 - 3i)}{25} = \frac{-8 + 6i - 12i - 9}{25}$$`,
      'Simplify', raw`$$-\frac{17}{25} - \frac{6}{25}i$$`)),
    q(raw`An equation $P(x) = 0$, where $P(x)$ is a polynomial with real coefficients and a leading coefficient of 1, has exactly three solutions. Two of them are 2 and $-3i$. Find $P(x)$, in standard form.`, expression('x^3 - 2x^2 + 9x - 18', { form: 'expanded' }), steps(
      'Find the third one', raw`With real coefficients, the conjugate $3i$ is a solution too.`,
      'Multiply', raw`$$(x - 3i)(x + 3i) = x^2 + 9$$ $$(x - 2)(x^2 + 9) = x^3 - 2x^2 + 9x - 18$$`)),
    q(raw`Given that $-i$ is a root of the equation $iz^3 - 2z^2 - 1 = 0$, find the other roots.`, { ...complex('(-1 + √5)i/2', '(-1 - √5)i/2'), show: '(-1 + √5)i/2 and (-1 - √5)i/2' }, steps(
      'Divide out z + i', raw`$$iz^3 - 2z^2 - 1 = (z + i)(iz^2 - z + i)$$`,
      'Divide the rest by i', raw`$$z^2 + iz + 1 = 0$$`,
      'Use the quadratic formula', raw`$$z = \frac{-i \pm \sqrt{-1 - 4}}{2} = \frac{(-1 \pm \sqrt5)i}{2}$$`),
    review('answer', raw`The key says $\frac{-1 \pm i\sqrt5}{2}$.`, raw`The answer is $\frac{(-1 \pm \sqrt5)i}{2}$.`, raw`The $i$ is on the wrong part in the key. Its numbers are the roots of $z^2 + z + \frac32$, and they don't work in the equation. The right roots have no real part.`)),
  ],
  percent: [
    q(raw`How many girls would have to leave a room containing 98 girls and 2 boys, in order to reduce the percentage of girls in the room to 92%?`, number('75', { units: ['girls'] }), steps(
      'Use the boys', raw`The 2 boys must be 8% of the room: $$2 \div 0.08 = 25$$`,
      'Subtract', raw`With 25 people left, $$100 - 25 = 75$$ girls must leave.`)),
    q(raw`Half a strip of cloth is red. A fifth is blue. Half of the remaining strip is green and the remaining 6 feet of the strip is yellow. How long is the strip?`, number('40', { units: ['feet', 'ft'] }), steps(
      'Find the yellow part', raw`After red and blue, $1 - 0.5 - 0.2 = 0.3$ is left. Half of that is yellow: 0.15.`,
      'Divide', raw`$$6 \div 0.15 = 40$$`)),
    q(raw`In Mr. Thompson's math class of thirty students, all took an exam on statistics. If the average passing grade was 84%, the average failing grade was 60%, and the overall average was 80%, how many students passed the exam?`, number('25', { units: ['students'] }), steps(
      'Write an equation', raw`$$84p + 60(30 - p) = 80(30)$$`,
      'Solve', raw`$$24p = 600$$ $$p = 25$$`)),
  ],
});
