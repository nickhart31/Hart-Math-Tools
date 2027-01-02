// October 1993, Meet 1. See `older` in helpers.js.
import { raw, number, decimal, interval, values, all, points, matrix, steps, q, review, older } from './helpers.js';

export default older('1993-10', 'October 1993', {
  'star-operations': [
    q(raw`If $a * b$ is defined as “half the average of $a$ and $b$”, determine the positive difference between $(3 * 5) * 6$ and $3 * (5 * 6)$. Express the answer as a fraction in simplest form or as an exact decimal.`, number('9/16'), steps(
      'Write the rule', raw`The average is $\frac{a + b}{2}$, and half of that is $$a * b = \frac{a + b}{4}$$`,
      'Work out the first one', raw`$$3 * 5 = \tfrac84 = 2$$ $$2 * 6 = \tfrac84 = 2$$`,
      'Work out the second', raw`$$5 * 6 = \tfrac{11}{4}$$ $$3 * \tfrac{11}{4} = \tfrac{23}{4} \div 4 = \tfrac{23}{16}$$`,
      'Subtract', raw`$$2 - \tfrac{23}{16} = \tfrac{32}{16} - \tfrac{23}{16} = \tfrac{9}{16}$$ As a decimal it is 0.5625.`)),
    q(raw`$x$ varies directly as the square of $y$ and inversely as the square root of $z$. When $x$ is 2 and $y$ is $a$, then $z = b$. When $x$ is $b$ and $y$ is $a$, then $z = 1$. Find all integral values of $a$ and $b$, such that the constant of proportionality is $\frac49$ and $a$ and $b$ are relatively prime. Express answers in ordered pair form $(a, b)$.`, points([['3', '4'], ['-3', '4']]), steps(
      'Write the rule', raw`$y^2$ goes on top and $\sqrt z$ on the bottom: $$x = \frac49 \cdot \frac{y^2}{\sqrt z}$$`,
      'Put in both facts', raw`$$2 = \frac49 \cdot \frac{a^2}{\sqrt b}$$ $$b = \frac49 \cdot a^2$$`,
      'Solve for b', raw`The second says $\frac49a^2$ is $b$. Put that in the first: $$2 = \frac{b}{\sqrt b} = \sqrt b$$ So $b = 4$.`,
      'Solve for a', raw`$$4 = \tfrac49a^2$$ $$a^2 = 9$$ So $a = 3$ or $a = -3$.`,
      'Check', raw`3 and 4 share no factors, so they are relatively prime. Also $\frac49 \cdot \frac92 = 2$.`)),
    q(raw`In the village of Marthos, the square root of $M$ varies directly as the square of $P$. $M = a * b$, where $a * b$ is defined as $3a + 7b$. $P = c \mathbin{\#} d$, where $c \mathbin{\#} d$ is defined as $3c - 2d$. When $a$ is 3 and $b$ is 1 and $c$ is 5, then $d = 6$. Find the value(s) of $d$ when $a$ is 20, $b$ is 28 and $c$ is 8.`, all('9', '15'), steps(
      'Use the first facts', raw`$$M = 3(3) + 7(1) = 16$$ $$P = 3(5) - 2(6) = 3$$`,
      'Find the constant', raw`The rule is $\sqrt M = kP^2$: $$4 = 9k$$ $$k = \tfrac49$$`,
      'Use the second facts', raw`$$M = 3(20) + 7(28) = 256$$ $$16 = \tfrac49P^2$$ $$P^2 = 36$$ So $P$ is 6 or $-6$.`,
      'Solve for d', raw`$P = 3(8) - 2d = 24 - 2d$: $$24 - 2d = 6 \ \to\ d = 9$$ $$24 - 2d = -6 \ \to\ d = 15$$ Both count, because $P$ is squared.`)),
  ],
  inequalities: [
    q(raw`Find all value(s) of $x$, such that $|x + 9| = 3x + 5$.`, number('2'), steps(
      'Case 1: the inside is positive', raw`$$x + 9 = 3x + 5$$ $$4 = 2x$$ $$x = 2$$`,
      'Case 2: the inside is negative', raw`$$-(x + 9) = 3x + 5$$ $$-14 = 4x$$ $$x = -3.5$$`,
      'Check both', raw`For $x = 2$: $|11| = 11$ and $3(2) + 5 = 11$. For $x = -3.5$: $|5.5| = 5.5$, but the right side is $-5.5$. An absolute value is never negative, so $-3.5$ is out. Only **2** works.`)),
    q(raw`Find the solutions for $x^2(x - 1)^2(x - 3) < 0$.`, interval('x < 3, x ≠ 0, x ≠ 1'), steps(
      'Look at the squares', raw`$x^2$ and $(x - 1)^2$ are never negative. They are 0 at $x = 0$ and $x = 1$.`,
      'Find what makes it negative', raw`When the squares are not 0 they are positive, so $x - 3$ has to be negative: $x < 3$.`,
      'Take out the zeros', raw`At $x = 0$ and $x = 1$ the product is 0, and 0 is not less than 0. So the answer is $x < 3$, but not 0 or 1.`,
      'Check', raw`At $x = 2$: $4(1)(-1) = -4$. At $x = -1$: $1(4)(-4) = -16$.`)),
    q(raw`Find the solution set for $x$, if $|x^2 - 5x| < 6$.`, interval('-1 < x < 2 or 3 < x < 6'), steps(
      'Open the absolute value', raw`The inside is between $-6$ and 6. That makes two inequalities, and both must be true.`,
      'Solve the first', raw`$$x^2 - 5x - 6 < 0$$ $$(x - 6)(x + 1) < 0$$ So $-1 < x < 6$.`,
      'Solve the second', raw`$$x^2 - 5x + 6 > 0$$ $$(x - 2)(x - 3) > 0$$ So $x < 2$ or $x > 3$.`,
      'Keep what fits both', raw`$-1 < x < 2$ or $3 < x < 6$.`,
      'Check', raw`At $x = 2.5$: $|6.25 - 12.5| = 6.25$, too big, so the gap is right. At $x = 1$: $|-4| = 4$, which works.`)),
  ],
  matrices: [
    q(raw`Solve for $A$, if $$\begin{bmatrix} 4 & 0 & 3 \\ 2 & 1 & 1 \end{bmatrix}^T - 2A = A$$`, matrix('4/3, 2/3; 0, 1/3; 1, 1/3'), steps(
      'Get A alone', raw`Add $2A$ to both sides. So $3A$ is the transpose.`,
      'Write the transpose', raw`Rows turn into columns: $$3A = \begin{bmatrix} 4 & 2 \\ 0 & 1 \\ 3 & 1 \end{bmatrix}$$`,
      'Divide every entry by 3', raw`$$A = \begin{bmatrix} \frac43 & \frac23 \\ 0 & \frac13 \\ 1 & \frac13 \end{bmatrix}$$`,
      'Check one entry', raw`In the top left: $4 - 2(\frac43) = \frac43$.`)),
    q(raw`Find all value(s) of $x$, such that $$\begin{vmatrix} 2 & x \\ 3 & 1 \end{vmatrix} \cdot \begin{vmatrix} 4 & x \\ 1 & 4 \end{vmatrix} = 232$$`, values('20', '-10/3'), steps(
      'Find each determinant', raw`$$2(1) - 3x = 2 - 3x$$ $$4(4) - x = 16 - x$$`,
      'Multiply', raw`$$(2 - 3x)(16 - x) = 232$$ $$32 - 2x - 48x + 3x^2 = 232$$ $$3x^2 - 50x - 200 = 0$$`,
      'Factor', raw`$$(3x + 10)(x - 20) = 0$$ So $x = 20$ or $x = -\frac{10}{3}$.`,
      'Check', raw`For $x = 20$: $(-58)(-4) = 232$. For $x = -\frac{10}{3}$: $12 \cdot 19\frac13 = 232$.`)),
    q(raw`Evaluate $$\begin{vmatrix} 3 & 0 & 1 & 1 \\ 1 & 1 & 0 & 1 \\ 2 & 0 & 1 & 1 \\ 1 & 2 & 1 & 1 \end{vmatrix}$$`, number('-2'), steps(
      'Make zeros in row 1', raw`Rows 1 and 3 are almost the same. Subtracting row 3 from row 1 changes nothing in the determinant, and leaves row 1 as $(1, 0, 0, 0)$.`,
      'Expand along row 1', raw`Only the 1 is left, with a $+$ sign: $$\begin{vmatrix} 1 & 0 & 1 \\ 0 & 1 & 1 \\ 2 & 1 & 1 \end{vmatrix}$$`,
      'Find the 3 by 3 determinant', raw`$$1(1 - 1) - 0 + 1(0 - 2) = -2$$`)),
  ],
  'number-theory': [
    q(raw`How many natural numbers less than 20 are relatively prime to 20?`, number('8'), steps(
      'Say what it means', raw`Two numbers are relatively prime when their only common factor is 1. $20 = 2^2 \cdot 5$, so the numbers can't be multiples of 2 or 5.`,
      'List them', raw`1, 3, 7, 9, 11, 13, 17 and 19. That is **8** numbers.`,
      'Check with a formula', raw`Half of the 20 numbers are odd, and four fifths of those are not multiples of 5: $20 \cdot \frac12 \cdot \frac45 = 8$.`),
    review('answer', raw`The answer key accepts 8 or 7.`, raw`The app accepts only 8.`, raw`The two answers depend on counting 1. The only common factor of 1 and 20 is 1, so 1 is relatively prime to 20 and it counts. Deny this if you want the app to take 7 too.`)),
    q(raw`Find the maximum value of the digit $k$, such that $0.68k_{10} < 0.321_5$.`, number('7'), steps(
      'Change to base 10', raw`After the point, the places in base 5 are worth $\frac15$, $\frac{1}{25}$ and $\frac{1}{125}$: $$\tfrac35 + \tfrac{2}{25} + \tfrac{1}{125}$$ $$= 0.6 + 0.08 + 0.008 = 0.688$$`,
      'Compare', raw`$0.68k$ has to be less than 0.688, so $k$ is less than 8. The biggest is **7**.`,
      'Check', raw`0.687 is less than 0.688. With $k = 8$ they would be equal, which is not less.`)),
    q(raw`A printer used 1992 digits to number the pages of a book. How many pages has the volume?`, number('700', { units: ['pages'] }), steps(
      'Count the short numbers', raw`Pages 1 to 9 use 9 digits. Pages 10 to 99 are 90 pages with 2 digits each, which is 180. Together that is 189.`,
      'Find the 3-digit pages', raw`$$1992 - 189 = 1803$$ $$1803 \div 3 = 601$$`,
      'Add the pages', raw`$$99 + 601 = 700$$`,
      'Check', raw`Pages 100 to 700 are 601 pages, and $9 + 180 + 1803 = 1992$.`)),
  ],
  similarity: [
    q(raw`The height of an equilateral triangle is 3 cm. The side measure of another equilateral triangle is 3 cm. Find the ratio of the areas of the larger to the smaller triangle. Give the exact answer.`, { type: 'ratio', value: '4:3' }, steps(
      'Find the side of the first triangle', raw`The height of an equilateral triangle is $\frac{\sqrt3}{2}$ times its side: $$3 = \tfrac{\sqrt3}{2}s$$ $$s = \tfrac{6}{\sqrt3} = 2\sqrt3$$`,
      'Compare the sides', raw`All equilateral triangles are similar. $2\sqrt3$ is about 3.46, so the first is larger. The sides are in the ratio $2\sqrt3 : 3$.`,
      'Square the ratio', raw`Areas go by the square of the sides: $$(2\sqrt3)^2 : 3^2 = 12 : 9 = 4 : 3$$`)),
    q(raw`Given: $AB = 6$, $EG = 3$, and $EC = 5$. Find $\dfrac{DE}{FG}$.`, { type: 'ratio', value: '5:4', show: '5/4' }, steps(
      'Find GC', raw`Triangle $EGC$ has a right angle at $G$, with leg 3 and hypotenuse 5. It is a 3-4-5 triangle, so $GC = 4$.`,
      'Use the parallel lines', raw`$DF$ and $EG$ both stand straight up from $BC$, so they are parallel. Parallel lines cut $AC$ and $BC$ into pieces in the same ratio: $$\frac{DE}{FG} = \frac{EC}{GC}$$`,
      'Write the ratio', raw`$$\frac{DE}{FG} = \frac54$$`,
      'Check', raw`Triangle $ABC$ is twice as big as triangle $EGC$: $AC = 10$ and $BC = 8$, and $\frac{10}{8} = \frac54$.`), { figure: 'o-1993-4' }),
    q(raw`Two similar triangles have areas of 36 and 108. One pair of corresponding sides differ by 10. Find the length of the smaller of these sides. Express the answer correct to 4 significant digits.`, decimal('13.66025403784', 2), steps(
      'Find the ratio of the sides', raw`The areas are in the ratio $108 \div 36 = 3$. Sides go by the square root, so the ratio of the sides is $\sqrt3$.`,
      'Write an equation', raw`Let the smaller side be $s$. The larger is $s\sqrt3$: $$s\sqrt3 - s = 10$$`,
      'Solve', raw`$$s(\sqrt3 - 1) = 10$$ $$s = \frac{10}{\sqrt3 - 1} \approx 13.66$$`,
      'Check', raw`$13.66 \cdot 1.732 \approx 23.66$, which is 10 more.`)),
  ],
});
