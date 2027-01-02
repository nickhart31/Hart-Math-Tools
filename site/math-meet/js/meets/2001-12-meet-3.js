// December 2001, Meet 3. See `older` in helpers.js.
import { raw, number, degrees, expression, complex, all, steps, q, older3 } from './helpers.js';

export default older3('2001-12', 'December 2001', {
  probability: [
    q(raw`When two dice are tossed, what is the probability that the sum is 10? Assume these are regular 6-sided dice. Give your answer as an exact fraction in simplest form.`, number('1/12'), steps(
      'Count', raw`4 and 6, 5 and 5, and 6 and 4 work: 3 of the 36 results. $$\tfrac{3}{36} = \tfrac{1}{12}$$`)),
    q(raw`Twenty-one balls are in an urn. Four are blue, eight are red, and the rest are yellow. If two balls are removed from the urn at random without replacement, what is the probability that both balls are the same color? Give the answer as a fraction simplified to lowest terms.`, number('1/3'), steps(
      'Count all the pairs', raw`$$\tbinom{21}{2} = 210$$`,
      'Count the matching pairs', raw`There are 9 yellow: $$\tbinom42 + \tbinom82 + \tbinom92 = 6 + 28 + 36 = 70$$`,
      'Divide', raw`$$\tfrac{70}{210} = \tfrac13$$`)),
    q(raw`In a certain country of 500,000 families, each family is expected to continue to have children until it has a girl, then stop. Assume that the probability of having a boy is equal to that of having a girl, which is 50%. Assume that fertility is not a problem and no multiple births occur. How many families are expected to have at least five children?`, number('31250', { units: ['families'] }), steps(
      'See what must happen', raw`A family has a fifth child only when the first four are boys: $$\left(\tfrac12\right)^4 = \tfrac{1}{16}$$`,
      'Multiply', raw`$$500000 \div 16 = 31250$$`)),
  ],
  exponents: [
    q(raw`If $5^5 \cdot 2^{10}$ was multiplied out to produce a whole number, how many digits are in the whole number?`, number('7', { units: ['digits'] }), steps(
      'Make tens', raw`$$5^5 \cdot 2^5 \cdot 2^5 = 10^5 \cdot 32$$`,
      'Count', raw`That is 3,200,000, which has 7 digits.`)),
    q(raw`Solve $\sqrt{x - 3} = \sqrt2 - \sqrt x$, where $x$ is a real number.`, { type: 'phrase', value: 'no solution', also: ['no solutions', 'none', 'no real solution', 'no real solutions', 'no answer', 'no x', 'there is no solution', 'there are no solutions'], help: 'If nothing works, type “no solution”.' }, steps(
      'Look at the left side', raw`The root needs $x \ge 3$.`,
      'Look at the right side', raw`Then $\sqrt x \ge \sqrt3$, so $\sqrt2 - \sqrt x$ is negative. A square root can't be negative, so there is no solution.`)),
    q(raw`Find all real values of $x$ for which $$(x^2 - 5x + 5)^{x^2 - 9x + 20} = 1$$`, all('1', '2', '3', '4', '5'), steps(
      'Exponent of 0', raw`$$x^2 - 9x + 20 = (x - 4)(x - 5)$$ $x = 4$ and $x = 5$ work. The base isn't 0 at either one.`,
      'Base of 1', raw`$$x^2 - 5x + 4 = (x - 1)(x - 4)$$ This adds $x = 1$.`,
      'Base of −1 with an even exponent', raw`$$x^2 - 5x + 6 = (x - 2)(x - 3)$$ At 2 the exponent is 6, and at 3 it is 2. Both are even, so both work.`,
      'List them', raw`1, 2, 3, 4 and 5`)),
  ],
  angles: [
    q(raw`On hypotenuse $\overline{AB}$ of right triangle $ABC$, $D$ is the point for which $CB = BD$. If the measure of angle $ABC$ is 40°, find the measure of angle $ACD$.`, degrees('20'), steps(
      'Use the equal sides', raw`In triangle $BCD$, the angles at $C$ and $D$ are equal: $$(180 - 40) \div 2 = 70$$`,
      'Subtract from the right angle', raw`$$90 - 70 = 20$$`)),
    q(raw`In the diagram, $BD = 6$ km, $AB = 3$ km, and $DE = 5$ km. What is the number of kilometers in $AE$?`, number('10', { units: ['km', 'kilometers'] }), steps(
      'Make one right triangle', raw`Slide $DE$ over so it goes on from $AB$. The long leg is $3 + 5 = 8$ and the other is 6.`,
      'Use the Pythagorean theorem', raw`$$\sqrt{8^2 + 6^2} = \sqrt{100} = 10$$`), { figure: 'o3-2001-4' }),
    q(raw`Quadrilateral $MATH$ contains right angles at vertices $A$ and $H$. If $m\angle AMH = 120°$, $MA = 10$, and $MH = 40$, find $TH$. Give the exact answer.`, expression('20√3', { form: 'simplest' }), steps(
      'Make a 30-60-90 triangle', raw`$$m\angle T = 360 - 90 - 90 - 120 = 60$$ Extend $AM$ and $TH$ until they meet at $P$. Angle $P$ is 30°.`,
      'Find PM and PA', raw`In right triangle $PHM$, $MH = 40$ is across from 30°, so $PM = 80$ and $PH = 40\sqrt3$. Then $PA = 90$.`,
      'Find PT', raw`In right triangle $PAT$, $PA = 90$ is across from 60°: $$PT = \frac{2(90)}{\sqrt3} = 60\sqrt3$$`,
      'Subtract', raw`$$60\sqrt3 - 40\sqrt3 = 20\sqrt3$$`), { figure: 'o3-2001-5' }),
  ],
  complex: [
    q(raw`Express $(2 + i)(3 + i)(2 + i)(3 + i)$ as a complex number in $a + bi$ form. Then find the sum $a + b$.`, number('50'), steps(
      'Multiply one pair', raw`$$(2 + i)(3 + i) = 6 + 5i - 1 = 5 + 5i$$`,
      'Square it', raw`$$(5 + 5i)^2 = 25 + 50i - 25 = 50i$$`,
      'Add', raw`$$0 + 50 = 50$$`)),
    q(raw`One root of the equation $4x^2 + kx + 13 = 0$ is $\frac{2 + 3i}{2}$. If $k$ is real, find $k$.`, number('-8'), steps(
      'Use the conjugate', raw`The other root is $\frac{2 - 3i}{2}$. Together they add to 2.`,
      'Use the sum of the roots', raw`$$-\tfrac k4 = 2$$ $$k = -8$$`)),
    q(raw`If $1 + i$ is a root of the equation below, find the other roots. $$x^4 - 2x^3 + 7x^2 - 10x + 10 = 0$$`, { ...complex('1 - i', '√5i', '-√5i'), show: '1 - i, √5i and -√5i' }, steps(
      'Use the conjugate', raw`$1 - i$ is a root too. The pair gives $x^2 - 2x + 2$.`,
      'Divide it out', raw`$$(x^2 - 2x + 2)(x^2 + 5) = 0$$`,
      'Solve the rest', raw`$$x^2 = -5$$ $$x = \pm\sqrt5i$$`)),
  ],
  percent: [
    q(raw`John took a picture to a copy machine and had a copy made, not realizing that someone had left the machine set for a reduction to 80 percent of the original size. What percent setting will John have to use on the copy machine to obtain from his reduced copy a picture with the original dimensions?`, number('125', { units: ['%', 'percent'], show: '125%' }), steps(
      'Undo the 80%', raw`$$1 \div 0.8 = 1.25$$ That is 125%.`)),
    q(raw`If $A$ is 35% less than $B$ and if $C$ is 75% more than $B$, what percent of $C$ is $A$? Round your answer to the nearest hundredth of a percent.`, number('37.14', { units: ['%', 'percent'], show: '37.14%' }), steps(
      'Write both with B', raw`$$A = 0.65B \qquad C = 1.75B$$`,
      'Divide', raw`$$0.65 \div 1.75 \approx 0.3714$$ That is 37.14%.`)),
    q(raw`A pencil distributor divided a certain number of pencils equally into 100 boxes and had 50 pencils left over. He changed his mind and decided to divide the pencils equally into 110 boxes and had five fewer pencils in each box than he had before, and none were left over. How many pencils did he have?`, number('6050', { units: ['pencils'] }), steps(
      'Write the number two ways', raw`With $n$ in each of the 100 boxes: $$100n + 50 = 110(n - 5)$$`,
      'Solve', raw`$$600 = 10n$$ $$n = 60$$`,
      'Find the pencils', raw`$$100(60) + 50 = 6050$$`)),
  ],
});
