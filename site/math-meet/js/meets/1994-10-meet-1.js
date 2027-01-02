// October 1994, Meet 1. See `older` in helpers.js.
import { raw, number, interval, expression, values, all, pair, matrix, steps, q, review, older } from './helpers.js';

export default older('1994-10', 'October 1994', {
  'star-operations': [
    q(raw`Find the value of $$\left(2\tfrac13 * \tfrac78\right) - \left(\tfrac56 * 1\tfrac25\right)$$ if $x * y = \dfrac{x + y}{x - y}$. Express the answer as a mixed number in simplest form.`, number('522/85', { show: '6 12/85' }), steps(
      'Work out the first star', raw`$2\frac13 = \frac73$. Use 24 as the common denominator: $$\tfrac73 = \tfrac{56}{24} \qquad \tfrac78 = \tfrac{21}{24}$$ $$\frac{56 + 21}{56 - 21} = \frac{77}{35} = \frac{11}{5}$$`,
      'Work out the second', raw`$1\frac25 = \frac75$. Use 30: $$\tfrac56 = \tfrac{25}{30} \qquad \tfrac75 = \tfrac{42}{30}$$ $$\frac{25 + 42}{25 - 42} = \frac{67}{-17}$$`,
      'Subtract', raw`Taking away a negative adds: $$\tfrac{11}{5} + \tfrac{67}{17} = \tfrac{187}{85} + \tfrac{335}{85} = \tfrac{522}{85}$$`,
      'Write it as a mixed number', raw`$85 \cdot 6 = 510$, and $522 - 510 = 12$. The answer is $6\frac{12}{85}$.`)),
    q(raw`How many watches purchased at 3 for \$20 and sold at 4 for \$30 are required to make a profit of \$40?`, number('48', { units: ['watches'] }), steps(
      'Use a group that fits both', raw`12 watches are 4 groups of 3 and 3 groups of 4. They cost $4(20) = 80$ dollars and sell for $3(30) = 90$ dollars.`,
      'Find the profit', raw`Every 12 watches make 10 dollars.`,
      'Get to 40 dollars', raw`$40 \div 10 = 4$ groups of 12, which is **48** watches.`,
      'Check', raw`48 watches cost $16(20) = 320$ and sell for $12(30) = 360$. The profit is 40.`)),
    q(raw`What two positive numbers less than 40 have the greatest difference between their LCM and their GCF?`, all('38', '39'), steps(
      'Make the LCM big', raw`The LCM is biggest when the numbers are big and share no factors. Then the LCM is their product and the GCF is 1.`,
      'Try the biggest two', raw`39 and 38 are next to each other, so they share no factors: $$39 \cdot 38 = 1482$$ $$1482 - 1 = 1481$$`,
      'See that nothing beats it', raw`Any other pair has a smaller product, and an LCM is never more than the product. So the numbers are **38 and 39**.`)),
  ],
  inequalities: [
    q(raw`Solve: $|w^2 + 2w| = w + 2$.`, values('-2', '-1', '1'), steps(
      'Factor the inside', raw`$$|w| \cdot |w + 2| = w + 2$$ The left side can't be negative, so $w + 2 \ge 0$. Then $|w + 2|$ is just $w + 2$: $$|w|(w + 2) = w + 2$$`,
      'Bring it to one side', raw`$$(|w| - 1)(w + 2) = 0$$`,
      'Solve', raw`$w + 2 = 0$ gives $w = -2$. $|w| = 1$ gives $w = 1$ or $w = -1$.`,
      'Check', raw`For $w = -2$: $0 = 0$. For $w = -1$: $|-1| = 1$. For $w = 1$: $|3| = 3$.`)),
    q(raw`Solve: $$\frac{x}{x - 3} > \frac{4}{x + 2} - 2$$`, interval('x < -2 or 0 < x < 4/3 or x > 3'), steps(
      'Bring everything to one side', raw`Use the common denominator $(x - 3)(x + 2)$. The top is $$x(x + 2) - 4(x - 3)$$ $$+\,2(x - 3)(x + 2)$$`,
      'Combine the top', raw`$$x^2 + 2x - 4x + 12 + 2x^2 - 2x - 12$$ $$= 3x^2 - 4x = x(3x - 4)$$ So we need $$\frac{x(3x - 4)}{(x - 3)(x + 2)} > 0$$`,
      'Find where the sign can change', raw`At $-2$, 0, $\frac43$ and 3. Each factor appears once, so the sign changes at every one.`,
      'Pick the positive parts', raw`For large $x$ everything is positive, so $x > 3$ works. Going left, the signs take turns: $x < -2$ or $0 < x < \frac43$ or $x > 3$.`,
      'Check', raw`At $x = 1$: the left side is $-\frac12$, and the right is $\frac43 - 2 = -\frac23$. $-\frac12$ is greater.`)),
    q(raw`On a number line the coordinate of point $A$ is $4x - 5$ and the coordinate of point $B$ is $8 - 2x$. Find all positive values of $x$ so that the distance between $A$ and $B$ is at least 6.`, interval('0 < x ≤ 7/6 or x ≥ 19/6'), steps(
      'Write the distance', raw`Distance is the absolute value of the difference: $$|(4x - 5) - (8 - 2x)| \ge 6$$ $$|6x - 13| \ge 6$$`,
      'Split into two cases', raw`$$6x - 13 \ge 6 \ \to\ x \ge \tfrac{19}{6}$$ $$6x - 13 \le -6 \ \to\ x \le \tfrac76$$`,
      'Keep the positive values', raw`Positive means greater than 0, so the answer is $0 < x \le \frac76$ or $x \ge \frac{19}{6}$.`,
      'Check', raw`At $x = 1$: $A$ is $-1$ and $B$ is 6, which are 7 apart. At $x = 2$: $A$ is 3 and $B$ is 4, too close.`),
    review('answer', raw`The answer key says $0 \le x \le \frac76$, with 0 included.`, raw`The app leaves 0 out: $0 < x \le \frac76$.`, raw`The question asks for positive values, and 0 is not positive.`)),
  ],
  matrices: [
    q(raw`If $A = \begin{bmatrix} 2 & -1 \\ 3 & 0 \end{bmatrix}$ and $B = \begin{bmatrix} -3 & 2 \\ 0 & 1 \end{bmatrix}$, find a single matrix for $AB - BA$.`, matrix('-6, 0; -12, 6'), steps(
      'Find AB', raw`Multiply the rows of $A$ by the columns of $B$: $$\begin{bmatrix} -6 + 0 & 4 - 1 \\ -9 + 0 & 6 + 0 \end{bmatrix} = \begin{bmatrix} -6 & 3 \\ -9 & 6 \end{bmatrix}$$`,
      'Find BA', raw`Now the rows of $B$ by the columns of $A$: $$\begin{bmatrix} -6 + 6 & 3 + 0 \\ 0 + 3 & 0 + 0 \end{bmatrix} = \begin{bmatrix} 0 & 3 \\ 3 & 0 \end{bmatrix}$$ It is not the same as $AB$. Order matters with matrices.`,
      'Subtract', raw`$$\begin{bmatrix} -6 - 0 & 3 - 3 \\ -9 - 3 & 6 - 0 \end{bmatrix} = \begin{bmatrix} -6 & 0 \\ -12 & 6 \end{bmatrix}$$`)),
    q(raw`Solve the following system of equations for $x$ and $y$. Write your answer in ordered pair form. $$\begin{cases} \dfrac3x + \dfrac2y = -4 \\[2ex] -\dfrac4x - \dfrac3y = 7 \end{cases}$$`, pair('1/2', '-1/5'), steps(
      'Use new letters', raw`Let $u = \frac1x$ and $v = \frac1y$: $$3u + 2v = -4$$ $$-4u - 3v = 7$$`,
      'Get rid of v', raw`Multiply the first by 3 and the second by 2, then add: $$9u + 6v = -12$$ $$-8u - 6v = 14$$ $$u = 2$$`,
      'Find v', raw`$$6 + 2v = -4$$ $$v = -5$$`,
      'Go back to x and y', raw`Flip each one: $x = \frac12$ and $y = -\frac15$, so the pair is $(\frac12, -\frac15)$.`,
      'Check', raw`In the second equation: $-4(2) - 3(-5) = -8 + 15 = 7$.`)),
    q(raw`Find the determinant of $A$ if $$\begin{bmatrix} 4 & -2 \\ 1 & 3 \end{bmatrix} + A\begin{bmatrix} -2 & 5 \\ 1 & 2 \end{bmatrix} = \begin{bmatrix} -2 & 31 \\ 0 & 1 \end{bmatrix}$$`, number('-5'), steps(
      'Get the product alone', raw`Subtract the first matrix: $$A\begin{bmatrix} -2 & 5 \\ 1 & 2 \end{bmatrix} = \begin{bmatrix} -6 & 33 \\ -1 & -2 \end{bmatrix}$$`,
      'Use determinants', raw`The determinant of a product is the product of the determinants. So we don't need $A$ itself. $$-2(2) - 5(1) = -9$$ $$-6(-2) - 33(-1) = 12 + 33 = 45$$`,
      'Divide', raw`$$\det A \cdot (-9) = 45$$ $$\det A = -5$$`)),
  ],
  'number-theory': [
    q(raw`Find the positive difference between the largest and the smallest 3-digit numbers each of whose digits is a perfect square.`, number('899'), steps(
      'List the digits', raw`The digits that are perfect squares are 0, 1, 4 and 9.`,
      'Make the numbers', raw`The largest is 999. The smallest can't start with 0, so it is 100.`,
      'Subtract', raw`$$999 - 100 = 899$$`)),
    q(raw`How many multiples of 6 are there between 1,111 and 4,444?`, number('555'), steps(
      'Count up to each end', raw`$4444 \div 6 = 740.67$ (rounded), so 740 multiples are below 4444. $1111 \div 6 = 185.17$ (rounded), so 185 are below 1111.`,
      'Subtract', raw`$$740 - 185 = 555$$`,
      'Check', raw`The first is $6(186) = 1116$ and the last is $6(740) = 4440$. From 186 to 740 there are 555 numbers.`)),
    q(raw`Find the largest 2-digit number that is 2 more than a multiple of 3, 1 more than a multiple of 4, and 2 less than a multiple of 5.`, number('53'), steps(
      'Use the 5', raw`2 less than a multiple of 5 means that the number ends in 3 or 8.`,
      'Use the 4', raw`1 more than a multiple of 4 is odd, so it ends in 3. The ones that are 1 more than a multiple of 4 are 13, 33, 53, 73 and 93.`,
      'Use the 3', raw`Divide by 3 and look for a remainder of 2. Start at the top: 93 has 0, 73 has 1, and 53 has 2. So it is **53**.`,
      'Check', raw`$53 = 51 + 2$, $53 = 52 + 1$ and $53 = 55 - 2$.`)),
  ],
  similarity: [
    q(raw`If $\overline{DE} \parallel \overline{BC}$, $AD = 2$, $BD = 3$ and $CE = 5\frac13$, find $AC$.`, number('80/9', { show: '8 8/9' }), steps(
      'Use the parallel lines', raw`$DE$ is parallel to $BC$, so it cuts the other two sides in the same ratio: $$\frac{AE}{CE} = \frac{AD}{BD} = \frac23$$`,
      'Find AE', raw`$5\frac13 = \frac{16}{3}$: $$AE = \tfrac23 \cdot \tfrac{16}{3} = \tfrac{32}{9}$$`,
      'Add', raw`$$AC = \tfrac{32}{9} + \tfrac{48}{9} = \tfrac{80}{9} = 8\tfrac89$$`,
      'Check', raw`$AE$ should be $\frac25$ of $AC$, because $AD$ is $\frac25$ of $AB$: $\frac25 \cdot \frac{80}{9} = \frac{32}{9}$.`), { figure: 'o-1994-3' }),
    q(raw`A person 5 feet 5 inches tall weighs 125 pounds. How much does a person 6 feet 6 inches tall weigh, having the same build?`, number('216', { units: ['pounds', 'lbs', 'lb'] }), steps(
      'Use inches', raw`$5(12) + 5 = 65$ inches and $6(12) + 6 = 78$ inches.`,
      'Find the scale', raw`$$\frac{78}{65} = \frac65 = 1.2$$`,
      'Cube it', raw`Two people with the same build are similar solids. Weight goes with volume, and volume goes by the cube of the scale: $$125 \cdot \left(\tfrac65\right)^3 = 125 \cdot \tfrac{216}{125} = 216$$`)),
    q(raw`The leg and hypotenuse of a right triangle are 5 and 13. Find the length of the angle bisector to the longer leg.`, expression('5√13/3'), steps(
      'Find the other leg', raw`$13^2 - 5^2 = 144$, so it is 12. That is the longer leg.`,
      'Use the angle bisector theorem', raw`The bisector comes from the angle between 5 and 13. It cuts the 12 in the ratio $5 : 13$, which is 18 parts. The piece next to the right angle is $$12 \cdot \tfrac{5}{18} = \tfrac{10}{3}$$`,
      'Use the small right triangle', raw`The bisector is the hypotenuse, and the legs are 5 and $\frac{10}{3}$: $$\sqrt{25 + \tfrac{100}{9}} = \sqrt{\tfrac{325}{9}}$$`,
      'Simplify', raw`$325 = 25 \cdot 13$, so the length is $$\frac{5\sqrt{13}}{3} \approx 6.01$$ That is a little more than the leg of 5, as it should be.`)),
  ],
});
