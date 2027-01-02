// October 1991, Meet 1. In the PDF its star operations are dated December 1991. See `older` in helpers.js.
import { raw, number, interval, values, all, equation, steps, q, review, older } from './helpers.js';

export default older('1991-10', 'October 1991', {
  'star-operations': [
    q(raw`A family budgets \$420 every four weeks for rent and \$126 every 3 months for gas and electricity. How much is the family ahead or behind at the end of the year, if the family has a monthly rent of \$420 and an average monthly gas and electric bill of \$48.32? Specify in your answer ahead or behind.`,
      number('344.16', { units: [' ahead'], show: '$344.16 ahead', help: 'Type an amount, like 120.50 ahead. If they are behind, type a minus sign in front.' }), steps(
        'Find what they budget', raw`A year has 52 weeks, so there are $52 \div 4 = 13$ rent amounts. It has 4 groups of 3 months: $$13(420) = 5460$$ $$4(126) = 504$$ $$5460 + 504 = 5964$$`,
        'Find what they pay', raw`There are 12 months: $$12(420) = 5040$$ $$12(48.32) = 579.84$$ $$5040 + 579.84 = 5619.84$$`,
        'Compare', raw`They budget more than they pay, so they are ahead: $$5964 - 5619.84 = 344.16$$ The family is **\$344.16 ahead**.`)),
    q(raw`Find all value(s) of $x$ such that $x * 5 + 5 * x = 37$, if $a * b = a^2 - 4b$.`, values('8', '-4'), steps(
      'Use the rule on each part', raw`The first number is squared, and 4 times the second is taken away: $$x * 5 = x^2 - 20$$ $$5 * x = 25 - 4x$$`,
      'Add and set equal to 37', raw`$$x^2 - 20 + 25 - 4x = 37$$ $$x^2 - 4x - 32 = 0$$`,
      'Factor', raw`$$(x - 8)(x + 4) = 0$$ So $x = 8$ or $x = -4$.`,
      'Check', raw`For $x = 8$: $44 + (-7) = 37$. For $x = -4$: $-4 + 41 = 37$.`)),
    q(raw`The fifth power of a certain natural number is 1,419,857. Find that number.`, number('17'), steps(
      'Find about how big it is', raw`$10^5 = 100{,}000$ and $20^5 = 3{,}200{,}000$. So the number is between 10 and 20.`,
      'Use the last digit', raw`A fifth power always ends in the same digit as the number itself. 1,419,857 ends in 7, so the number is **17**.`,
      'Check', raw`$$17^2 = 289$$ $$17^4 = 289^2 = 83{,}521$$ $$17^5 = 83{,}521 \cdot 17 = 1{,}419{,}857$$`)),
  ],
  inequalities: [
    q(raw`Find all values of $h$ such that $$\tfrac14(h - 3) - \frac{3h - 1}{6} < -1\tfrac13$$`, interval('h > 3'), steps(
      'Clear the fractions', raw`Multiply every part by 12: $$3(h - 3) - 2(3h - 1) < -16$$`,
      'Distribute', raw`Watch the sign on the second part: $-2(-1) = +2$. $$3h - 9 - 6h + 2 < -16$$ $$-3h - 7 < -16$$`,
      'Solve', raw`$$-3h < -9$$ Dividing by $-3$ turns the sign around: $h > 3$.`,
      'Check', raw`At $h = 3$ the left side is $0 - \frac86 = -1\frac13$, exactly the right side. So 3 is the end, and it is left out. At $h = 5$ it is $\frac12 - \frac{14}{6} = -1\frac56$, which is less.`)),
    q(raw`Find all values for $x$, such that $\dfrac{x - 3}{x} \ge 0$.`, interval('x < 0 or x ≥ 3'), steps(
      'Find where the sign can change', raw`The top is 0 at $x = 3$. The bottom is 0 at $x = 0$, so 0 is never allowed.`,
      'Test each part', raw`For $x < 0$, both are negative, so the fraction is positive. For $0 < x < 3$, the top is negative and the bottom is positive, so it is negative. For $x > 3$, both are positive.`,
      'Write the answer', raw`The fraction may be 0, so 3 counts: $x < 0$ or $x \ge 3$.`)),
    q(raw`Find all solutions for $x$, if $x^2 - 6x - 7 \le 0$ and $|2x - 1| \ge x + 2$.`, interval('-1 ≤ x ≤ -1/3 or 3 ≤ x ≤ 7'), steps(
      'Solve the first inequality', raw`$$(x - 7)(x + 1) \le 0$$ The signs differ between the two zeros, so $-1 \le x \le 7$.`,
      'Solve the second', raw`An absolute value is at least $x + 2$ in two ways: $$2x - 1 \ge x + 2 \ \to\ x \ge 3$$ $$2x - 1 \le -(x + 2) \ \to\ 3x \le -1$$ So $x \ge 3$ or $x \le -\frac13$.`,
      'Keep what fits both', raw`$-1 \le x \le -\frac13$ or $3 \le x \le 7$.`,
      'Check', raw`Try $x = 0$: $|-1| = 1$, and 1 is less than 2, so the gap is right. Try $x = 4$: $16 - 24 - 7 = -15$, and $7 \ge 6$.`)),
  ],
  matrices: [
    q(raw`If $$2\begin{bmatrix} a & 3 & 7 \\ 3b & d & -6 \end{bmatrix} + 3\begin{bmatrix} 12 & c & 5 \\ 2b & 4 & -3 \end{bmatrix}$$ $$= \begin{bmatrix} 11a & c & 29 \\ 36 & 3d & -21 \end{bmatrix}$$ determine $a + b + c + d$.`, number('16'), steps(
      'Match the entries', raw`Two matrices are equal when every entry matches. Each place gives an equation.`,
      'Solve for a and c', raw`$$2a + 36 = 11a \ \to\ 36 = 9a \ \to\ a = 4$$ $$6 + 3c = c \ \to\ 2c = -6 \ \to\ c = -3$$`,
      'Solve for b and d', raw`$$6b + 6b = 36 \ \to\ b = 3$$ $$2d + 12 = 3d \ \to\ d = 12$$`,
      'Add and check', raw`$$4 + 3 - 3 + 12 = 16$$ The last column has no letters: $14 + 15 = 29$ and $-12 - 9 = -21$, so the matrices do match.`)),
    q(raw`If $$\begin{vmatrix} a_1 & b_1 & c_1 \\ a_2 & b_2 & c_2 \\ a_3 & b_3 & c_3 \end{vmatrix} = 31$$ find $$\begin{vmatrix} a_1 + a_3 & 3b_1 + 3b_3 & c_1 + c_3 \\ a_2 & 3b_2 & c_2 \\ 2a_3 - a_2 & 6b_3 - 3b_2 & 2c_3 - c_2 \end{vmatrix}$$`, number('186'), steps(
      'Take out the 3', raw`Everything in the middle column is a multiple of 3. A number that multiplies one whole column multiplies the determinant, so there is a factor of 3.`,
      'Undo the row sums', raw`Now row 3 is $2R_3 - R_2$. Adding row 2 to it does not change the determinant, and leaves $2R_3$. That gives a factor of 2, and then row 3 is $R_3$.`,
      'Finish row 1', raw`Row 1 is $R_1 + R_3$. Subtracting row 3 leaves $R_1$, with no change. Now it is the first determinant.`,
      'Multiply', raw`$$3 \cdot 2 \cdot 31 = 186$$`)),
    q(raw`Determine the area of the quadrilateral whose vertices are $(1, 3)$, $(6, 5)$, $(9, 1)$ and $(3, -3)$.`, number('35'), steps(
      'Use the shoelace rule', raw`Go around the shape in order. For each side, take $x_1y_2 - x_2y_1$. The area is half the size of the sum.`,
      'Find each product', raw`$$1(5) - 6(3) = -13$$ $$6(1) - 9(5) = -39$$ $$9(-3) - 3(1) = -30$$ $$3(3) - 1(-3) = 12$$`,
      'Add and halve', raw`$$-13 - 39 - 30 + 12 = -70$$ The sign only says that we went around clockwise. The area is $70 \div 2 = 35$.`,
      'Check', raw`Draw the 8 by 8 box around the shape, with area 64. The four corner triangles have areas 5, 6, 12 and 6, and they add to 29. Then $64 - 29 = 35$.`)),
  ],
  'number-theory': [
    q(raw`The sum of the first $n$ prime numbers is a perfect square. Find the least value for $n$.`, number('9'), steps(
      'Add the primes one at a time', raw`The primes are 2, 3, 5, 7, 11, 13, 17, 19, 23, … The running sums are 2, 5, 10, 17, 28, 41, 58, 77, 100.`,
      'Look for a square', raw`The first perfect square is 100, which is $10^2$. It takes **9** primes to get there.`)),
    q(raw`Determine the remainder in base 7 when $650{,}103_7$ is divided by $325_7$.`, number('25', { units: ['(base 7)', 'base 7', 'base seven', '_7'] }), steps(
      'Change to base 10', raw`The places in base 7 are worth 1, 7, 49, 343, 2401 and 16,807: $$6(16{,}807) + 5(2401) + 0$$ $$+\,1(49) + 0 + 3 = 112{,}899$$ $$3(49) + 2(7) + 5 = 166$$`,
      'Divide', raw`$$112{,}899 = 166(680) + 19$$ The remainder is 19.`,
      'Change back to base 7', raw`$19 = 2(7) + 5$, so the remainder is $25_7$.`,
      'Check', raw`$166 \cdot 680 = 112{,}880$, and $112{,}880 + 19 = 112{,}899$.`)),
    q(raw`Find three different positive integers $a$, $b$, and $c$, such that the sum of $\dfrac1a + \dfrac1b + \dfrac1c$ is an integer.`, all('2', '3', '6'), steps(
      'Find how big the sum can be', raw`The biggest three fractions are 1, $\frac12$ and $\frac13$, and they add to $1\frac56$. So the sum has to be 1.`,
      'Find the smallest integer', raw`It can't be 1, because the other two fractions would add to 0. If it were 3 or more, the sum would be at most $\frac13 + \frac14 + \frac15$, less than 1. So the smallest is 2.`,
      'Find the other two', raw`They add to $\frac12$. The larger one is more than $\frac14$, so it is $\frac13$. Then $\frac12 - \frac13 = \frac16$.`,
      'Check', raw`$$\tfrac12 + \tfrac13 + \tfrac16 = \tfrac36 + \tfrac26 + \tfrac16 = 1$$ The integers are **2, 3 and 6**, in any order.`)),
  ],
  similarity: [
    q(raw`The measures of the angles of a triangle are in the ratio of $5 : 7 : 12$. The sides in ascending order are $m$, $n$ and $p$. Find the mathematical equality that exists between $m$, $n$, and $p$.`,
      { ...equation('m^2 + n^2 = p^2'), letters: 'mnp', show: 'm² + n² = p²', help: 'Type an equation with m, n and p. Type a square as m^2.' }, steps(
        'Find the angles', raw`The angles add to 180°, and the ratio has $5 + 7 + 12 = 24$ parts. Each part is $180 \div 24 = 7.5$ degrees: $$5(7.5) = 37.5$$ $$7(7.5) = 52.5$$ $$12(7.5) = 90$$`,
        'Name the triangle', raw`The biggest angle is 90°, so this is a right triangle. The longest side, $p$, is across from it. It is the hypotenuse.`,
        'Use the Pythagorean theorem', raw`$$m^2 + n^2 = p^2$$`)),
    q(raw`In the figure, $AD = 4$, $DC = 12$, $CE = 7$, $m\angle DEB = 122°$, and $m\angle CAB = 58°$. Find the length of $BE$.`, number('143/7', { show: '20 3/7' }), steps(
      'Find a matching angle', raw`$\angle DEB$ and $\angle DEC$ make a straight line: $$180 - 122 = 58$$ So $\angle DEC$ matches $\angle CAB$.`,
      'Name the similar triangles', raw`Triangles $CED$ and $CAB$ share angle $C$, and they have equal angles at $E$ and $A$. Two equal angles make them similar.`,
      'Set up a proportion', raw`$CE$ matches $CA$, and $CD$ matches $CB$. $CA = 4 + 12 = 16$: $$\frac{7}{16} = \frac{12}{CB}$$ $$7 \cdot CB = 192$$ $$CB = \tfrac{192}{7}$$`,
      'Take away CE', raw`$$BE = \tfrac{192}{7} - 7 = \tfrac{143}{7} = 20\tfrac37$$`,
      'Check', raw`$7 \div 16 = 0.4375$, and $12 \div \frac{192}{7} = 0.4375$.`), { figure: 'o-1991-4' }),
    q(raw`Given: $\overline{TV} \perp \overline{PQ}$, $\angle 1 \cong \angle 2$, $ST = 9$, $WT = 15$ and $SW = 16$. Find $SV$.`, number('6'), steps(
      'See what TV does', raw`$TV$ makes right angles with line $PQ$. Angles 1 and 2 are equal, so what is left of each right angle is equal too. So $TV$ cuts $\angle STW$ in half.`,
      'Use the angle bisector theorem', raw`An angle bisector cuts the far side in the same ratio as the two sides next to it. Let $SV = x$, so $VW = 16 - x$: $$\frac{x}{16 - x} = \frac{9}{15}$$`,
      'Solve', raw`$$15x = 144 - 9x$$ $$24x = 144$$ $$x = 6$$`,
      'Check', raw`$SV = 6$ and $VW = 10$. Then $\frac{6}{10} = \frac{9}{15}$.`), {
      figure: 'o-1991-5',
      ...review('wording', raw`The letters in the picture are printed in the wrong place, on top of question 1.`, raw`The picture is redrawn with $S$, $V$ and $W$ on top, and $P$, $T$ and $Q$ on the line below. Angles 1 and 2 are between $PQ$ and the sides $TS$ and $TW$.`, raw`This is the place that fits the lines, and it gives 6, the same as the answer key.`),
    }),
  ],
});
