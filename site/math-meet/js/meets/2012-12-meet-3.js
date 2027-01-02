// December 2012, Meet 3. See `older` in helpers.js.
import { raw, number, degrees, expression, complex, steps, q, older3 } from './helpers.js';

export default older3('2012-12', 'December 2012', {
  probability: [
    q(raw`Max went to a house on Halloween, where there were 5 boxes each containing a different candy bar. They contained Snickers, Pay Day, Hershey's Milk Chocolate, Milky Way, and Kit Kat bars. Visitors could only take two bars, one from each of two boxes. Find the probability that Max took a Kit Kat bar and a Pay Day bar.`, number('1/10'), steps(
      'Count the pairs of boxes', raw`$\binom52 = 10$, and 1 of them is Kit Kat and Pay Day: $$\tfrac{1}{10}$$`)),
    q(raw`Celia was taking a course, “The World About You.” The course involved watching and critiquing movies. Among the possible selections were 6 history, 5 biography, and 4 geography movies. Celia had to choose 8 of these. What is the probability that she chose 3 history, 3 biography, and 2 geography movies?`, number('80/429'), steps(
      'Count the ones that work', raw`$$\tbinom63\tbinom53\tbinom42 = 20(10)(6) = 1200$$`,
      'Divide', raw`$\binom{15}{8} = 6435$: $$\tfrac{1200}{6435} = \tfrac{80}{429}$$`)),
    q(raw`In the game of Yahtzee one has a chance to get Yahtzee (5 of the same kind, such as 5 sixes) in the throw of 5 dice. One has three chances to produce the 5 of a kind by throwing the dice three times, picking up all or some for the next throw. Denton threw two fives in his first throw and left those. He picks up the other three dice and proceeds. What is the probability that he gets a Yahtzee of fives?`, number('1331/46656'), steps(
      'Look at one die', raw`It has two more throws to become a five. It misses both times with a chance of $\left(\frac56\right)^2 = \frac{25}{36}$, so it works with a chance of $\frac{11}{36}$.`,
      'Use all three dice', raw`$$\left(\tfrac{11}{36}\right)^3 = \tfrac{1331}{46656}$$`)),
  ],
  exponents: [
    q(raw`Simplify: $$\sqrt[3]{\frac{8x^{15}y^9}{z^{12}}}$$`, expression('2x^5y^3/z^4'), steps(
      'Divide each exponent by 3', raw`$\sqrt[3]8 = 2$: $$\frac{2x^5y^3}{z^4}$$`)),
    q(raw`Express in simplest form: $$\sqrt{\tfrac{60}{7} \cdot \tfrac{3}{68} \cdot \tfrac{17}{4} \cdot \tfrac{51}{19} \cdot \tfrac{5}{84}}$$`, expression('15√323/532', { form: 'simplest' }), steps(
      'Cancel', raw`$\frac{17}{68} = \frac14$ and $\frac{60}{84} = \frac57$: $$\frac{5 \cdot 3 \cdot 51 \cdot 5}{7 \cdot 7 \cdot 4 \cdot 4 \cdot 19}$$`,
      'Take out the squares', raw`The top is $15^2 \cdot 17$ and the bottom is $28^2 \cdot 19$: $$\frac{15\sqrt{17}}{28\sqrt{19}}$$`,
      'Clear the root below', raw`$$\frac{15\sqrt{17 \cdot 19}}{28 \cdot 19} = \frac{15\sqrt{323}}{532}$$`)),
    q(raw`Find all values of $x$ such that: $$\sqrt{6x + 5} - \sqrt{9x - 2} = 1$$`, number('2/3'), steps(
      'Move one root and square', raw`$$6x + 5 = 1 + 2\sqrt{9x - 2} + 9x - 2$$ $$6 - 3x = 2\sqrt{9x - 2}$$`,
      'Square again', raw`$$9x^2 - 36x + 36 = 36x - 8$$ $$9x^2 - 72x + 44 = 0$$ $$(3x - 2)(3x - 22) = 0$$`,
      'Check', raw`At $\frac{22}{3}$, $6 - 3x$ is negative, so it fails. At $\frac23$: $\sqrt9 - \sqrt4 = 1$.`)),
  ],
  angles: [
    q(raw`One of the angles of a regular pentagon is given as $(5x - 2)°$. Find $x$.`, number('22'), steps(
      'Find the angle', raw`$$540 \div 5 = 108$$`,
      'Solve', raw`$$5x - 2 = 108$$ $$x = 22$$`)),
    q(raw`Quadrilateral $ABCD$ is a parallelogram. $\overline{CD}$ is extended through $D$ to point $E$. $A$ and $E$ are then connected. $\overline{AF}$ bisects $\angle DAE$ and $\overline{DG}$ bisects $\angle ADF$. If $m\angle B = 128°$ and $m\angle E = 73°$, find $m\angle DGF$.`, degrees('53.5'), steps(
      'Find angle ADE', raw`$\angle ADC = \angle B = 128$, so $$m\angle ADE = 180 - 128 = 52$$`,
      'Find angle DAE', raw`$$180 - 52 - 73 = 55$$`,
      'Use the halves', raw`$\angle DGF$ is outside triangle $ADG$, so it is the sum of the two halves: $$27.5 + 26 = 53.5$$`), { figure: 'o3-2012-4' }),
    q(raw`A circle is circumscribed about a regular dodecagon whose perimeter is 108. Find the exact radius of the circle.`, expression('9√(2 + √3)'), steps(
      'Find a side', raw`$$108 \div 12 = 9$$`,
      'Use the angle at the center', raw`Two radii and a side make a triangle with a 30° angle at the center. By the law of cosines: $$81 = 2r^2 - 2r^2 \cdot \tfrac{\sqrt3}{2}$$ $$81 = r^2(2 - \sqrt3)$$`,
      'Solve', raw`$$r^2 = \frac{81}{2 - \sqrt3} = 81(2 + \sqrt3)$$ $$r = 9\sqrt{2 + \sqrt3}$$`)),
  ],
  complex: [
    q(raw`Simplify: $(2 + 3i)^2(2 - 3i)^2$`, number('169'), steps(
      'Multiply the conjugates first', raw`$$((2 + 3i)(2 - 3i))^2 = 13^2 = 169$$`)),
    q(raw`Express the following as a single complex number in the form $a + bi$ where $a$ and $b$ are rational numbers: $$\frac{(4 + 2i)(6 + 3i)}{(8 - 4i)(2 - i)}$$`, complex('-21/50 + 36i/25'), steps(
      'Take out the numbers', raw`$$\frac{2(2 + i) \cdot 3(2 + i)}{4(2 - i)(2 - i)} = \frac32 \cdot \frac{(2 + i)^2}{(2 - i)^2}$$`,
      'Square', raw`$$\frac32 \cdot \frac{3 + 4i}{3 - 4i} = \frac32 \cdot \frac{-7 + 24i}{25}$$`,
      'Simplify', raw`$$-\frac{21}{50} + \frac{36}{25}i$$`)),
    q(raw`Find all values of $x$ such that: $2ix = x^2 + 15$.`, { ...complex('5i', '-3i'), show: '5i and -3i' }, steps(
      'Bring it to one side', raw`$$x^2 - 2ix + 15 = 0$$`,
      'Factor', raw`$5i - 3i = 2i$ and $5i(-3i) = 15$: $$(x - 5i)(x + 3i) = 0$$ So $x$ is $5i$ or $-3i$.`)),
  ],
  percent: [
    q(raw`75 is what percent of 60?`, number('125', { units: ['%', 'percent'], show: '125%' }), steps(
      'Divide', raw`$$75 \div 60 = 1.25$$ That is 125%.`)),
    q(raw`A certain amount of money was put into stocks and left alone for 4 years. During the first year it made 5% profit. During the second year it made 4% profit. The third year it made 25% profit and the last year it made 10% profit. If at the end of the fourth year there was \$90,090, what was the initial investment?`, number('60000', { units: ['dollars'], show: '$60,000' }), steps(
      'Multiply the changes', raw`$$1.05(1.04)(1.25)(1.1) = 1.5015$$`,
      'Divide', raw`$$90090 \div 1.5015 = 60000$$`)),
    q(raw`Each of the digits 1 through 9 was used once to do this subtraction example. What is the sum of the possible values for $b$? $$\begin{array}{r} a\;b\;9 \\ -\;c\;d\;e \\ \hline 2\;f\;3 \end{array}$$`, number('6'), steps(
      'Find e', raw`$e = 6$. The digits 1, 4, 5, 7 and 8 are left for $a$, $b$, $c$, $d$ and $f$.`,
      'Without borrowing', raw`$a - c = 2$ only for 7 and 5. Then $b = d + f$ with 1, 4 and 8, which can't work.`,
      'With borrowing', raw`$a - c = 3$, and $10 + b = d + f$. The digits 4 and 1 leave 5, 7, 8: $15 = 7 + 8$, so $b = 5$. The digits 8 and 5 leave 1, 4, 7: $11 = 4 + 7$, so $b = 1$. The digits 7 and 4 leave 1, 5, 8, which can't work.`,
      'Add', raw`$$5 + 1 = 6$$`)),
  ],
});
