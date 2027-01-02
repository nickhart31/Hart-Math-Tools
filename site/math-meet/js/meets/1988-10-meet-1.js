// October 1988, Meet 1. Only three of its rounds are in the PDF. See `older` in helpers.js.
import { raw, number, interval, values, matrix, steps, q, older } from './helpers.js';

export default older('1988-10', 'October 1988', {
  inequalities: [
    q(raw`Solve for $x$ when $|-2x - 1| < 3$.`, interval('-2 < x < 1'), steps(
      'Open the absolute value', raw`An absolute value is less than 3 when the inside is between $-3$ and 3: $$-3 < -2x - 1 < 3$$`,
      'Add 1 to every part', raw`$$-2 < -2x < 4$$`,
      'Divide by −2', raw`Dividing by a negative number turns both signs around: $$1 > x > -2$$ That is $-2 < x < 1$.`,
      'Check', raw`Try $x = 0$: $|-1| = 1$, and $1 < 3$. At the ends, $x = 1$ gives $|-3| = 3$ and $x = -2$ gives $|3| = 3$, so the ends are left out.`)),
    q(raw`When the Barthley family moved to a new city, they checked the local telephone rates. They found that there were two options, measured service and unmeasured service. The monthly rates were as follows: For measured service, a base rate of \$14.95 with no charge for the first 30 calls and 9 cents for each additional call. For unmeasured service, unlimited calls for \$18.25. Find the least number of local calls for which unmeasured service is cheaper than measured service.`, number('67', { units: ['calls'] }), steps(
      'Write an inequality', raw`Let $n$ be the number of calls. Only the calls after the first 30 cost 9 cents: $$14.95 + 0.09(n - 30) > 18.25$$`,
      'Subtract the base rate', raw`$$0.09(n - 30) > 3.30$$`,
      'Divide by 0.09', raw`$$n - 30 > 36.67 \text{ (rounded)}$$ $$n > 66.67$$ The number of calls is whole, so the least is **67**.`,
      'Check', raw`For 67 calls: $14.95 + 0.09(37) = 18.28$, more than 18.25. For 66 calls: $14.95 + 0.09(36) = 18.19$, which is less.`)),
    q(raw`Solve for $x$: $|x^2 - 2x - 4| > 4$.`, interval('x < -2 or 0 < x < 2 or x > 4'), steps(
      'Split into two cases', raw`The inside is more than 4, or it is less than $-4$.`,
      'Case 1: more than 4', raw`$$x^2 - 2x - 8 > 0$$ $$(x - 4)(x + 2) > 0$$ A product is positive when both signs match, so $x < -2$ or $x > 4$.`,
      'Case 2: less than −4', raw`$$x^2 - 2x < 0$$ $$x(x - 2) < 0$$ A product is negative when the signs differ, so $0 < x < 2$.`,
      'Put them together and check', raw`The answer is $x < -2$ or $0 < x < 2$ or $x > 4$. Try $x = 1$: $|1 - 2 - 4| = 5$, and $5 > 4$. Try $x = 3$: $|9 - 6 - 4| = 1$, which is not.`)),
  ],
  matrices: [
    q(raw`Find the existing product of the following matrices: $$\begin{bmatrix} 2 & 4 & -1 \\ 3 & 6 & 2 \end{bmatrix} \text{ and } \begin{bmatrix} 2 & 3 \\ 6 & 1 \\ 1 & 7 \\ 0 & 9 \end{bmatrix}$$`, matrix('13, 26, 4; 15, 30, -4; 23, 46, 13; 27, 54, 18'), steps(
      'Find which order works', raw`The first matrix is 2 by 3, and the second is 4 by 2. Two matrices can be multiplied only when the columns of the left one match the rows of the right one. So the 4 by 2 matrix goes on the left, and the product is 4 by 3.`,
      'Multiply rows by columns', raw`Row 1 is 2, 3: $$2(2) + 3(3) = 13$$ $$2(4) + 3(6) = 26$$ $$2(-1) + 3(2) = 4$$ Row 2 is 6, 1: $$6(2) + 1(3) = 15$$ $$6(4) + 1(6) = 30$$ $$6(-1) + 1(2) = -4$$`,
      'Do the last two rows', raw`Row 3 is 1, 7: $$1(2) + 7(3) = 23$$ $$1(4) + 7(6) = 46$$ $$1(-1) + 7(2) = 13$$ Row 4 is 0, 9: $$0 + 9(3) = 27$$ $$0 + 9(6) = 54$$ $$0 + 9(2) = 18$$`,
      'Write the product', raw`$$\begin{bmatrix} 13 & 26 & 4 \\ 15 & 30 & -4 \\ 23 & 46 & 13 \\ 27 & 54 & 18 \end{bmatrix}$$ As a check, the second column is twice the first in the 2 by 3 matrix, and it is here too.`)),
    q(raw`Find the value(s) of $x$ if $$\begin{vmatrix} 2 & -1 & 5 \\ x & 3 & -4 \\ -2 & x & -3 \end{vmatrix} = 14$$`, values('-2', '1'), steps(
      'Expand along the first row', raw`Each number in the top row multiplies the 2 by 2 determinant left when its row and column are covered. The signs go $+$, $-$, $+$: $$2(-9 + 4x)$$ $$-(-1)(-3x - 8)$$ $$+\,5(x^2 + 6)$$`,
      'Multiply and combine', raw`$$-18 + 8x - 3x - 8 + 5x^2 + 30$$ $$= 5x^2 + 5x + 4$$`,
      'Solve', raw`$$5x^2 + 5x + 4 = 14$$ $$5x^2 + 5x - 10 = 0$$ Divide by 5: $$x^2 + x - 2 = 0$$ $$(x + 2)(x - 1) = 0$$ So $x = -2$ or $x = 1$.`,
      'Check', raw`For $x = 1$: $5 + 5 + 4 = 14$. For $x = -2$: $20 - 10 + 4 = 14$.`)),
    q(raw`If $A = \begin{bmatrix} 0.8 & 0.6 \\ 0.2 & 0.4 \end{bmatrix}$ and $$A^{-1} \cdot \begin{bmatrix} 5 \\ n \end{bmatrix} = \begin{bmatrix} 4 \\ 3 \end{bmatrix}$$ find the value(s) of $n$.`, number('2'), steps(
      'Move the inverse', raw`Multiply both sides by $A$ on the left. $A$ times $A^{-1}$ is the identity, so the inverse goes away: $$\begin{bmatrix} 5 \\ n \end{bmatrix} = \begin{bmatrix} 0.8 & 0.6 \\ 0.2 & 0.4 \end{bmatrix} \begin{bmatrix} 4 \\ 3 \end{bmatrix}$$`,
      'Multiply the second row', raw`$$n = 0.2(4) + 0.4(3)$$ $$n = 0.8 + 1.2 = 2$$`,
      'Check with the first row', raw`$0.8(4) + 0.6(3) = 3.2 + 1.8 = 5$, which matches the 5 on top.`)),
  ],
  'number-theory': [
    q(raw`Find $d > 0$ such that $d$ divides 18, $d$ does not divide 12 and $\dfrac{36}{d}$ does not divide 10.`, number('9'), steps(
      'List the divisors of 18', raw`They are 1, 2, 3, 6, 9 and 18.`,
      'Take out the divisors of 12', raw`1, 2, 3 and 6 divide 12. That leaves 9 and 18.`,
      'Test 36/d', raw`For $d = 18$: $36 \div 18 = 2$, and 2 divides 10, so 18 is out. For $d = 9$: $36 \div 9 = 4$, and 4 does not divide 10. So $d = 9$.`)),
    q(raw`Find the sum of the three smallest positive integers which have exactly five positive integral factors.`, number('722'), steps(
      'Find the shape of the number', raw`The number of factors comes from adding 1 to each exponent in the prime factorization and multiplying. Five is prime, so there can be only one exponent, and it is 4. The number is a prime to the 4th power.`,
      'Use the three smallest primes', raw`$$2^4 = 16$$ $$3^4 = 81$$ $$5^4 = 625$$`,
      'Add', raw`$$16 + 81 + 625 = 722$$`,
      'Check one', raw`The factors of 16 are 1, 2, 4, 8 and 16. That is five.`)),
    q(raw`There are an infinite number of integers that, when divided by all integers $k$ where $3 \le k \le 11$, have a remainder of 2. Find the difference between the two smallest such integers.`, number('27720'), steps(
      'See what they have in common', raw`Take 2 away from any of these integers. What is left divides evenly by every number from 3 to 11. So it is a multiple of their least common multiple (LCM), and neighbors are one LCM apart.`,
      'Find the LCM', raw`Use the highest power of each prime in 3 to 11. They are $2^3$ (from 8), $3^2$ (from 9), 5, 7 and 11: $$8 \cdot 9 \cdot 5 \cdot 7 \cdot 11 = 27{,}720$$`,
      'Check', raw`The smallest two are 2 and 27,722. Their difference is **27,720**.`)),
  ],
});
