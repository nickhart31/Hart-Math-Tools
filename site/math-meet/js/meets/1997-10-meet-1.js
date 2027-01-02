// October 1997, Meet 1. See `older` in helpers.js.
import { raw, number, interval, pair, matrix, steps, q, review, older } from './helpers.js';

export default older('1997-10', 'October 1997', {
  'star-operations': [
    q(raw`Express the answer to the following as a base 5 number: $201_5 - 44_5$.`, number('102', { units: ['(base 5)', 'base 5', 'base five', '_5'], show: '102' }), steps(
      'Change to base 10', raw`The places in base 5 are worth 25, 5 and 1: $$201_5 = 2(25) + 0 + 1 = 51$$ $$44_5 = 4(5) + 4 = 24$$`,
      'Subtract', raw`$$51 - 24 = 27$$`,
      'Change back to base 5', raw`$27 = 1(25) + 0(5) + 2$, so the answer is $102_5$.`,
      'Check by adding in base 5', raw`$2 + 4 = 6$, which is $11_5$: write 1 and carry 1. Then $0 + 4 + 1 = 5$, which is $10_5$: write 0 and carry 1. Then $1 + 1 = 2$. That makes $201_5$.`),
    review('answer', raw`The answer key says $104_5$.`, raw`The answer is $102_5$.`, raw`$104_5$ is 29, but $51 - 24 = 27$, which is $102_5$.`)),
    q(raw`A store is going out of business. Each Monday the price of each item is reduced by 20% from the previous Monday's price. The original prices are reduced on the first Monday, July 14. What is the date of the first Monday that the new prices represent a total reduction of more than $\frac23$ of the original prices?`, { type: 'date', value: 'August 11' }, steps(
      'Say what has to happen', raw`A reduction of more than $\frac23$ means that the price is less than $\frac13$ of the original. Each Monday the price is multiplied by 0.8.`,
      'Multiply by 0.8 each week', raw`$$0.8, \ 0.64, \ 0.512, \ 0.4096, \ 0.32768$$ The fifth is the first one less than 0.3333.`,
      'Find the date', raw`The Mondays are July 14, 21 and 28, then August 4 and 11. The fifth is **August 11**.`)),
    q(raw`The NAI School System has a “$*$” Game for students to help them understand math operations. In the “$*$” Game, students are to form a mathematical expression using only four 2's to make a number. For instance, to produce the number 3, they could have done this: $(2 + 2 + 2)/2$ or $\sqrt{2 \cdot 2} + 2/2$. Produce an expression that makes 13 using the four 2's of the “$*$” Game.`, { type: 'digits', value: '13', digits: '2222', show: '22/2 + 2', help: 'Type an expression, like (2+2+2)/2 or sqrt(2*2) + 2/2.' }, steps(
      'Get close to 13', raw`Three 2's can make 11 by putting two of them side by side: $$\tfrac{22}{2} = 11$$`,
      'Use the last 2', raw`$$\tfrac{22}{2} + 2 = 13$$`,
      'Count the 2s', raw`There are two in 22, one under it, and one added. That is four. Any other expression with four 2's that makes 13 is right too.`)),
  ],
  inequalities: [
    q(raw`Find the solution for $3 - 4x \ge 10$.`, interval('x ≤ -7/4'), steps(
      'Subtract 3', raw`$$-4x \ge 7$$`,
      'Divide by −4', raw`Dividing by a negative number turns the sign around: $$x \le -\tfrac74$$`,
      'Check', raw`At $x = -2$: $3 + 8 = 11$, and $11 \ge 10$.`)),
    q(raw`Find the positive solutions for the following: $$\frac{\left|x - \frac56\right|}{x} \le \frac x6$$`, interval('-3 + √14 ≤ x ≤ 1 or x ≥ 5'), steps(
      'Clear the fractions', raw`$x$ is positive, so multiplying by $6x$ keeps the sign: $$|6x - 5| \le x^2$$`,
      'Case 1: the inside is positive', raw`$$6x - 5 \le x^2$$ $$x^2 - 6x + 5 \ge 0$$ $$(x - 1)(x - 5) \ge 0$$ So $x \le 1$ or $x \ge 5$.`,
      'Case 2: the opposite', raw`$$-(6x - 5) \le x^2$$ $$x^2 + 6x - 5 \ge 0$$ The quadratic formula gives $x = -3 \pm \sqrt{14}$. For positive $x$, this means $x \ge -3 + \sqrt{14}$.`,
      'Keep what fits both', raw`An absolute value is at most $x^2$ when both cases are true: $$-3 + \sqrt{14} \le x \le 1$$ or $x \ge 5$. The left end is about 0.74.`,
      'Check', raw`At $x = 2$: $|12 - 5| = 7$, and 7 is more than 4, so the gap is right. At $x = 6$: $31 \le 36$.`)),
    q(raw`The solution to a 3rd degree inequality, $ax^3 + bx^2 + cx + d < 0$, is as follows: $x < 1$ or $1 < x < 2$. If $d = -6$, find the values of $a$, $b$ and $c$.`, { ...pair('3', '-12', '15'), show: '3, −12, 15', help: 'Type a, b and c in order, like 2, -5, 8.' }, steps(
      'Find the factors', raw`The left side is 0 at $x = 1$ and at $x = 2$. It is negative on both sides of 1, so the sign does not change there. That means $x - 1$ is squared: $$a(x - 1)^2(x - 2)$$`,
      'Multiply it out', raw`$$(x^2 - 2x + 1)(x - 2)$$ $$= x^3 - 4x^2 + 5x - 2$$`,
      'Use d', raw`The last number is $-2a$, and it has to be $-6$. So $a = 3$.`,
      'Find b and c', raw`$b = 3(-4) = -12$ and $c = 3(5) = 15$.`,
      'Check', raw`At $x = 0$ the left side is $-6$, which is less than 0. At $x = 3$ it is $3(4)(1) = 12$, which is not.`)),
  ],
  matrices: [
    q(raw`Cramer's rule gives $y$ as one determinant divided by another. For the system $x + 2y = 5$ and $2x - y = 6$, find the value of the top determinant and the value of the bottom one.`, { ...pair('-4', '-5'), show: '−4, −5', help: 'Type the top value, then the bottom one, like 7, -2.' }, steps(
      'Write the bottom determinant', raw`It has the numbers in front of $x$ and $y$: $$\begin{vmatrix} 1 & 2 \\ 2 & -1 \end{vmatrix} = 1(-1) - 2(2) = -5$$`,
      'Write the top determinant', raw`For $y$, put the answers 5 and 6 in place of the $y$ column: $$\begin{vmatrix} 1 & 5 \\ 2 & 6 \end{vmatrix} = 1(6) - 5(2) = -4$$`,
      'Put them together', raw`$$y = \frac{\begin{vmatrix} 1 & 5 \\ 2 & 6 \end{vmatrix}}{\begin{vmatrix} 1 & 2 \\ 2 & -1 \end{vmatrix}} = \frac{-4}{-5} = \frac45$$`,
      'Check', raw`If $y = \frac45$, the first equation gives $x = 5 - \frac85 = \frac{17}{5}$. In the second: $\frac{34}{5} - \frac45 = 6$.`),
    review('wording', raw`It asks students to write the solution for $y$ in determinant form.`, raw`The question asks for the values of the two determinants, $-4$ and $-5$.`, raw`There is no easy way to type a fraction of two determinants. The solution shows them the way the key does.`)),
    q(raw`Let $$A = \begin{bmatrix} 4 & 3 \\ 1 & 0 \\ 0 & 2 \end{bmatrix} \quad B = \begin{bmatrix} 2 & 1 & 1 \\ 1 & 2 & 3 \end{bmatrix}$$ Compute the product of the two matrices $A$ and $B$ that will produce a 3 by 3 matrix.`, matrix('11, 10, 13; 2, 1, 1; 2, 4, 6'), steps(
      'Pick the order', raw`$A$ is 3 by 2 and $B$ is 2 by 3. $AB$ is 3 by 3, and $BA$ is 2 by 2. So we need $AB$.`,
      'Row 1', raw`$$4(2) + 3(1) = 11$$ $$4(1) + 3(2) = 10$$ $$4(1) + 3(3) = 13$$`,
      'Rows 2 and 3', raw`Row 2 is 1, 0, which copies the first row of $B$: 2, 1, 1. Row 3 is 0, 2, which doubles the second row of $B$: 2, 4, 6.`,
      'Write the product', raw`$$\begin{bmatrix} 11 & 10 & 13 \\ 2 & 1 & 1 \\ 2 & 4 & 6 \end{bmatrix}$$`)),
    q(raw`Find the sum of the solutions for $w$, $x$, $y$ and $z$ based on the following system: $$\begin{aligned} x + 2y + 3z - w &= 6 \\ x - y - z + w &= -2 \\ x + y + z &= 3 \\ 2x - y - w &= 1 \end{aligned}$$`, number('2'), steps(
      'Get rid of w', raw`The last equation gives $w = 2x - y - 1$. Put it in the first two: $$-x + 3y + 3z = 5$$ $$3x - 2y - z = -1$$`,
      'Find x', raw`The third equation gives $y + z = 3 - x$. Put that in $-x + 3(y + z) = 5$: $$-x + 9 - 3x = 5$$ $$x = 1$$`,
      'Find the others', raw`Now $y + z = 2$ and $2y + z = 4$, so $y = 2$ and $z = 0$. Then $w = 2 - 2 - 1 = -1$.`,
      'Add and check', raw`$-1 + 1 + 2 + 0 = 2$. In the first equation: $1 + 4 + 0 + 1 = 6$.`)),
  ],
  'number-theory': [
    q(raw`Find the sum of the prime factors of 1147.`, number('68'), steps(
      'Look for a factor', raw`The square root of 1147 is about 33.9, so one factor is less than 34. Testing the primes 2, 3, 5, 7, 11, 13, 17, 19, 23 and 29 leaves remainders each time. 31 works: $$1147 = 31 \cdot 37$$`,
      'Check that both are prime', raw`31 and 37 are both prime, so these are the only prime factors.`,
      'Add', raw`$$31 + 37 = 68$$`)),
    q(raw`Find the smallest three-digit prime number in which each digit is prime and all the digits are different.`, number('257'), steps(
      'List the digits', raw`The prime digits are 2, 3, 5 and 7. To be small, the number starts with 2.`,
      'Go through them in order', raw`235 ends in 5, so it is a multiple of 5. $237 = 3 \cdot 79$. $253 = 11 \cdot 23$. Next is 257.`,
      'Check that 257 is prime', raw`Its square root is about 16, so test 2, 3, 5, 7, 11 and 13. None divides it, so the answer is **257**.`)),
    q(raw`How many whole number divisors does the number $A$ have, if $A = (150)(60)(90)$?`, number('125'), steps(
      'Factor each number', raw`$$150 = 2 \cdot 3 \cdot 5^2$$ $$60 = 2^2 \cdot 3 \cdot 5$$ $$90 = 2 \cdot 3^2 \cdot 5$$`,
      'Put them together', raw`Add the exponents: $$A = 2^4 \cdot 3^4 \cdot 5^4$$`,
      'Count the divisors', raw`A divisor can use 0 to 4 of each prime, which is 5 choices each: $$5 \cdot 5 \cdot 5 = 125$$`)),
  ],
  similarity: [
    q(raw`$B$, $D$ and $F$ are midpoints. If the area of $\triangle ACE$ is 96 and $CE = 16$, find the area of quadrilateral $AFDB$.`, number('48'), steps(
      'See the four small triangles', raw`Segments that join midpoints are half as long as the sides they are parallel to. So they cut the big triangle into 4 small ones that are all the same size.`,
      'Find the area of one', raw`$$96 \div 4 = 24$$`,
      'Count the ones in AFDB', raw`$AFDB$ is made of triangles $ABF$ and $BDF$, so its area is $2(24) = 48$.`,
      'Check another way', raw`The height from $A$ is $96 \cdot 2 \div 16 = 12$. $AFDB$ is a parallelogram with base $BD$, and it covers half of the triangle.`), { figure: 'o-1997-3' }),
    q(raw`$\overline{BE} \parallel \overline{CD}$ and $1.5AB = AC$. If the area of $\triangle ABE$ is 12 square units, find the area of quadrilateral $BCDE$.`, number('15'), steps(
      'Name the similar triangles', raw`$BE$ is parallel to $CD$, so triangles $ABE$ and $ACD$ have the same angles. They are similar, and the scale is 1.5.`,
      'Square it for area', raw`$$12 \cdot 1.5^2 = 12(2.25) = 27$$`,
      'Subtract', raw`The quadrilateral is the big triangle without the small one: $$27 - 12 = 15$$`), { figure: 'o-1997-4' }),
    q(raw`In the figure with right angles as indicated, find the perimeter of rectangle $BCDF$, if $CF = 15$ and $DE = 16$.`, number('42'), steps(
      'Find similar triangles', raw`$FD$ goes straight down from the right angle at $F$ to $CE$. That makes triangles $CDF$ and $FDE$ similar: $$\frac{CD}{FD} = \frac{FD}{DE}$$ Let $CD = x$. Then $FD^2 = 16x$.`,
      'Use the Pythagorean theorem', raw`In triangle $CDF$: $$x^2 + FD^2 = 15^2$$ $$x^2 + 16x - 225 = 0$$ $$(x - 9)(x + 25) = 0$$ A length is positive, so $CD = 9$.`,
      'Find FD', raw`$FD^2 = 16(9) = 144$, so $FD = 12$.`,
      'Add the sides and check', raw`$$2(9) + 2(12) = 42$$ Triangle $CDF$ is 9, 12, 15, which is a right triangle.`), { figure: 'o-1997-5' }),
  ],
});
