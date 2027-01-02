// December 2003, Meet 3. See `older` in helpers.js.
import { raw, number, degrees, expression, complex, steps, q, older3 } from './helpers.js';

export default older3('2003-12', 'December 2003', {
  probability: [
    q(raw`In room 106 there are 15 freshmen, composed of 5 girls and 10 boys. In room 108 there are 19 freshmen, composed of 12 girls and 7 boys. If a boy is chosen at random from this group of freshmen, what is the probability that he came from room 108?`, number('7/17'), steps(
      'Count the boys', raw`There are $10 + 7 = 17$ boys, and 7 are from room 108: $$\tfrac{7}{17}$$`)),
    q(raw`On average, Mark flunks 25% of his Spanish quizzes. Find the probability Mark will flunk at least one of his next three Spanish quizzes. Express your answer as a fraction in simplest form.`, number('37/64'), steps(
      'Find the chance that he passes all three', raw`$$\left(\tfrac34\right)^3 = \tfrac{27}{64}$$`,
      'Subtract from 1', raw`$$1 - \tfrac{27}{64} = \tfrac{37}{64}$$`)),
    q(raw`Mudville High is playing Sludgetown in a best of 5 series. The first team to win 3 games wins the series. The probability Sludgetown will win any one of the games is $\frac35$. However, Mudville wins the first game. Calculate the probability that Mudville will win the series from this point.`, number('328/625'), steps(
      'Pretend they play all 4 games', raw`Mudville needs 2 more wins. It takes the series when it wins 2 or more of 4 games.`,
      'Find the chance that it does not', raw`No wins: $\left(\frac35\right)^4 = \frac{81}{625}$. One win: $4 \cdot \frac25 \cdot \left(\frac35\right)^3 = \frac{216}{625}$.`,
      'Subtract from 1', raw`$$1 - \tfrac{297}{625} = \tfrac{328}{625}$$`)),
  ],
  exponents: [
    q(raw`Find the value of $\frac{\sqrt{9!}\sqrt{8!}}{7!}$. Note: $x! = 1 \cdot 2 \cdot 3 \cdots x$, where $x$ is a natural number.`, number('24'), steps(
      'Use 7!', raw`$9! = 9 \cdot 8 \cdot 7!$ and $8! = 8 \cdot 7!$, so the top is $$\sqrt{9 \cdot 64 \cdot (7!)^2} = 24 \cdot 7!$$`,
      'Divide', raw`$$\frac{24 \cdot 7!}{7!} = 24$$`)),
    q(raw`Find $x$, if $$\begin{aligned} &2^4 - 2^3 + 2^2 - 2^1 + 2^0 - 2^{-1} \\ &+ 2^{-2} - 2^{-3} + 2^{-4} = 11 - x \end{aligned}$$`, number('5/16'), steps(
      'Add the whole numbers', raw`$$16 - 8 + 4 - 2 + 1 = 11$$`,
      'Add the fractions', raw`$$-\tfrac12 + \tfrac14 - \tfrac18 + \tfrac{1}{16} = -\tfrac{5}{16}$$`,
      'Compare', raw`$$11 - \tfrac{5}{16} = 11 - x$$ $$x = \tfrac{5}{16}$$`)),
    q(raw`Express $P$ in simplest possible form. $$\begin{aligned} P = {} &\tfrac{1}{3 - \sqrt8} - \tfrac{1}{2\sqrt2 - \sqrt7} + \tfrac{1}{\sqrt7 - \sqrt6} \\ &- \tfrac{1}{\sqrt6 - \sqrt5} + \tfrac{1}{\sqrt5 - 2} \end{aligned}$$`, number('5'), steps(
      'Clear the roots below', raw`$3 = \sqrt9$, $2\sqrt2 = \sqrt8$ and $2 = \sqrt4$. Each bottom times its conjugate is 1, so each fraction turns into a sum: $\frac{1}{3 - \sqrt8} = 3 + \sqrt8$.`,
      'Write them all', raw`$$\begin{aligned} &(3 + \sqrt8) - (\sqrt8 + \sqrt7) \\ &+ (\sqrt7 + \sqrt6) - (\sqrt6 + \sqrt5) \\ &+ (\sqrt5 + 2) \end{aligned}$$`,
      'Cancel', raw`All the roots cancel: $3 + 2 = 5$.`)),
  ],
  angles: [
    q(raw`In the figure, $\overline{AB} \parallel \overline{CD}$, $\overline{PX}$ bisects $\angle BPQ$, $\overline{QX}$ bisects $\angle PQD$, and $m\angle RQS = 18°$. Find $m\angle QPX$.`, degrees('72'), steps(
      'Find angle PQX', raw`It is vertical to $\angle RQS$, so it is 18°.`,
      'Use the parallel lines', raw`$\angle BPQ$ and $\angle PQD$ add to 180°. Half of each add to 90°: $$90 - 18 = 72$$`), { figure: 'o3-2003-3' }),
    q(raw`Four towns are shown at different locations on a map. It is 4 miles from town A to town B, 4 miles from town A to town C, 4 miles from town B to town C, 4 miles from town B to town D, and 4 miles from town C to town D. Find the exact distance from town A to town D, in miles.`, expression('4√3', { form: 'simplest', units: ['miles'] }), steps(
      'Draw it', raw`$ABC$ and $BCD$ are equilateral triangles that share side $BC$. $A$ and $D$ are on opposite sides of it.`,
      'Add two heights', raw`Each triangle is $2\sqrt3$ tall: $$2\sqrt3 + 2\sqrt3 = 4\sqrt3$$`)),
    q(raw`The degree measure of each angle of a regular octagon is the same as the number of diagonals in a regular $n$-gon. Find the sum of all the angles of the $n$-gon.`, degrees('2880'), steps(
      'Find the angle of the octagon', raw`$$180 - \tfrac{360}{8} = 135$$`,
      'Find n', raw`$$\frac{n(n - 3)}{2} = 135$$ $$n(n - 3) = 270$$ $18 \cdot 15 = 270$, so $n = 18$.`,
      'Add the angles', raw`$$180(16) = 2880$$`)),
  ],
  complex: [
    q(raw`Find the product of $4 + 12i$ and $3 - 9i$.`, number('120'), steps(
      'Multiply', raw`$$12 - 36i + 36i - 108i^2$$ $$12 + 108 = 120$$`)),
    q(raw`If the product of the two solutions of a quadratic polynomial is 4 and the sum of the solutions is $-3$, what is the difference of the two solutions? Express your answer without a negative sign.`, complex('√7i'), steps(
      'Write the equation', raw`$$x^2 + 3x + 4 = 0$$`,
      'Solve', raw`$$x = \frac{-3 \pm \sqrt{9 - 16}}{2} = \frac{-3 \pm \sqrt7i}{2}$$`,
      'Subtract', raw`The two differ by $2 \cdot \frac{\sqrt7i}{2} = \sqrt7i$.`)),
    q(raw`Define a number to be a squareback if its square equals its complex conjugate. That is, $z = a + bi$, where $a$ and $b$ are real numbers, is squareback if $z^2 = \bar z$. Determine how many squareback numbers exist in the complex plane.`, number('4'), steps(
      'Match the parts', raw`$$a^2 - b^2 + 2abi = a - bi$$ So $a^2 - b^2 = a$ and $2ab = -b$.`,
      'If b = 0', raw`$a^2 = a$, so $a$ is 0 or 1. That is 2 numbers.`,
      'If b is not 0', raw`$a = -\frac12$: $$\tfrac14 - b^2 = -\tfrac12$$ $$b = \pm\tfrac{\sqrt3}{2}$$ That is 2 more, for 4 in all.`)),
  ],
  percent: [
    q(raw`Suppose that you are told that the non-zero number $A$ is $2A$ percent of $B$. What must the number $B$ equal?`, number('50'), steps(
      'Write it', raw`$$A = \frac{2A}{100} \cdot B$$`,
      'Solve', raw`Divide both sides by $A$: $$1 = \frac{B}{50}$$ $$B = 50$$`)),
    q(raw`Elmer kept a log of the high temperatures for all five days of a school week. The high Tuesday was 20% lower than the Monday high. Wednesday was 50% higher than Tuesday. Thursday was 25% lower than Wednesday. Friday was 25% higher than Thursday and 5 degrees warmer than Monday. What was the high on Wednesday in degrees?`, degrees('48'), steps(
      'Write each day with Monday', raw`Tuesday $0.8M$, Wednesday $1.2M$, Thursday $0.9M$, Friday $1.125M$.`,
      'Use the 5 degrees', raw`$$0.125M = 5$$ $$M = 40$$`,
      'Find Wednesday', raw`$$1.2(40) = 48$$`)),
    q(raw`The interest rate in a certain bank is compounded annually. On Jan. 2, 1990 it was 6%. On Jan. 2, 1995 it changed to 5%. On Jan. 2, 2000 it changed to $1\frac12$%. If a person invested \$4000 on January 2, 1990 and did not take it out until Jan. 2, 2004, what amount of money should he be able to receive on that date? Round to the nearest cent.`, number('7251.03', { units: ['dollars'], show: '$7,251.03' }), steps(
      'Count the years', raw`5 years at 6%, 5 years at 5% and 4 years at 1.5%.`,
      'Multiply', raw`$$4000(1.06)^5(1.05)^5(1.015)^4$$ $$\approx 7251.03$$`)),
  ],
});
