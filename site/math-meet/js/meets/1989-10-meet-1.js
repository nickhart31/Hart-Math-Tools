// October 1989, Meet 1. Only three of its rounds are in the PDF. See `older` in helpers.js.
import { raw, number, values, all, matrix, steps, q, older } from './helpers.js';

export default older('1989-10', 'October 1989', {
  inequalities: [
    q(raw`Find all value(s) of $x$ so that $|2x - 6| = |4 - 5x|$.`, values('10/7', '-2/3'), steps(
      'Split into two cases', raw`Two absolute values are equal when the insides are the same or are opposites.`,
      'Case 1: the same', raw`$$2x - 6 = 4 - 5x$$ $$7x = 10$$ $$x = \tfrac{10}{7}$$`,
      'Case 2: opposites', raw`$$2x - 6 = -(4 - 5x)$$ $$2x - 6 = -4 + 5x$$ $$-2 = 3x$$ $$x = -\tfrac23$$`,
      'Check', raw`For $x = \frac{10}{7}$: both insides are $-\frac{22}{7}$. For $x = -\frac23$: the insides are $-\frac{22}{3}$ and $\frac{22}{3}$. Both pairs match.`)),
    q(raw`Find all the integer solutions for $$5 \le \frac6x + \frac{14}{x + 5}$$`, { ...all('-4', '-3', '1', '2') }, steps(
      'Bring everything to one side', raw`$x$ can't be 0 or $-5$. Use the common denominator $x(x + 5)$: $$\frac{6(x + 5) + 14x - 5x(x + 5)}{x(x + 5)} \ge 0$$ $$\frac{-5x^2 - 5x + 30}{x(x + 5)} \ge 0$$`,
      'Factor', raw`Divide both sides by $-5$, which turns the sign around: $$\frac{x^2 + x - 6}{x(x + 5)} \le 0$$ $$\frac{(x + 3)(x - 2)}{x(x + 5)} \le 0$$`,
      'Find where it is negative or 0', raw`The signs change at $-5$, $-3$, 0 and 2. Testing each part gives $$-5 < x \le -3 \text{ or } 0 < x \le 2$$`,
      'List the integers and check', raw`They are $-4$, $-3$, 1 and 2. Try $x = -3$: $-2 + 7 = 5$. Try $x = -4$: $-1.5 + 14 = 12.5$. Try $x = 2$: $3 + 2 = 5$.`)),
    q(raw`If $|x^2 - 4| < N$ for all $x$ such that $|x - 2| < 0.01$, find the smallest value possible for $N$.`, number('0.0401'), steps(
      'Open the condition on x', raw`$|x - 2| < 0.01$ means that $x$ is between 1.99 and 2.01.`,
      'See how far x² gets from 4', raw`$$1.99^2 = 3.9601$$ $$2.01^2 = 4.0401$$ So $x^2 - 4$ is between $-0.0399$ and $0.0401$.`,
      'Pick N', raw`$|x^2 - 4|$ gets as close as you like to 0.0401 but never reaches it. So the smallest $N$ that always works is **0.0401**.`)),
  ],
  matrices: [
    q(raw`Find the value(s) of $x$ if $$\begin{vmatrix} 2x & -1 \\ x & x \end{vmatrix} = 3$$`, values('-3/2', '1'), steps(
      'Write out the determinant', raw`Multiply down and to the right, then subtract the other product: $$2x(x) - (-1)(x) = 3$$ $$2x^2 + x = 3$$`,
      'Solve', raw`$$2x^2 + x - 3 = 0$$ $$(2x + 3)(x - 1) = 0$$ So $x = -\frac32$ or $x = 1$.`,
      'Check', raw`For $x = 1$: $2 + 1 = 3$. For $x = -\frac32$: $2(\frac94) - \frac32 = 3$.`)),
    q(raw`If $A = \begin{bmatrix} 1 & 2 & 0 \\ 3 & -1 & 4 \end{bmatrix}$, find $A^T \cdot A$.`, matrix('10, -1, 12; -1, 5, -4; 12, -4, 16'), steps(
      'Write the transpose', raw`$A^T$ turns the rows of $A$ into columns: $$A^T = \begin{bmatrix} 1 & 3 \\ 2 & -1 \\ 0 & 4 \end{bmatrix}$$ It is 3 by 2, and $A$ is 2 by 3, so the product is 3 by 3.`,
      'Multiply rows by columns', raw`Row 1: $$1(1) + 3(3) = 10$$ $$1(2) + 3(-1) = -1$$ $$1(0) + 3(4) = 12$$ Row 2: $$2(1) - 1(3) = -1$$ $$2(2) - 1(-1) = 5$$ $$2(0) - 1(4) = -4$$ Row 3: $$0(1) + 4(3) = 12$$ $$0(2) + 4(-1) = -4$$ $$0(0) + 4(4) = 16$$`,
      'Write the product', raw`$$\begin{bmatrix} 10 & -1 & 12 \\ -1 & 5 & -4 \\ 12 & -4 & 16 \end{bmatrix}$$ A matrix times its transpose is always the same across the diagonal, and this one is.`)),
    q(raw`Find the value of $$\begin{vmatrix} 4 & 4 & -3 & 2 \\ -3 & -2 & 2 & 3 \\ 2 & 5 & 4 & -2 \\ 3 & -3 & -2 & 0 \end{vmatrix}$$`, number('555'), steps(
      'Make zeros in the last column', raw`Adding a multiple of one row to another does not change the determinant. Add row 1 to row 3: $$(6,\ 9,\ 1,\ 0)$$ Subtract $\frac32$ of row 1 from row 2: $$(-9,\ -8,\ 6.5,\ 0)$$`,
      'Expand down the last column', raw`Only the 2 in the top right corner is left. Its sign is $-$, because row 1 and column 4 add to 5, an odd number: $$-2 \begin{vmatrix} -9 & -8 & 6.5 \\ 6 & 9 & 1 \\ 3 & -3 & -2 \end{vmatrix}$$`,
      'Find the 3 by 3 determinant', raw`$$-9(-18 + 3) = 135$$ $$+8(-12 - 3) = -120$$ $$+6.5(-18 - 27) = -292.5$$ The sum is $-277.5$.`,
      'Multiply', raw`$$-2(-277.5) = 555$$`)),
  ],
  'number-theory': [
    q(raw`How many multiples of 15 are there in the sequence 10, 20, 30, 40, …, 560?`, number('18'), steps(
      'Find what the numbers share', raw`Every number in the sequence is a multiple of 10. A multiple of both 10 and 15 is a multiple of 30, their LCM.`,
      'Count the multiples of 30', raw`$560 \div 30 = 18.67$ (rounded), so there are **18** of them.`,
      'Check', raw`The last one is $18 \cdot 30 = 540$, and the next, 570, is too big.`)),
    q(raw`Find all the two-digit prime numbers with the product of their digits equal to a prime number.`, all('13', '17', '31', '71'), steps(
      'Find the digits', raw`A prime has only two factors, 1 and itself. So one digit is 1 and the other is a prime: 2, 3, 5 or 7.`,
      'List the numbers', raw`They are 12, 21, 13, 31, 15, 51, 17 and 71.`,
      'Keep the primes', raw`12 is even. 21 and 51 are multiples of 3, and 15 is a multiple of 5. That leaves **13, 17, 31 and 71**.`)),
    q(raw`Find the smallest positive integer that, if it is divided by 7, 9, and 11, the remainders are 1, 2, and 3 respectively.`, number('344'), steps(
      'Start with the biggest divisor', raw`The numbers with remainder 3 when divided by 11 are 3, 14, 25, 36, 47, … They go up by 11.`,
      'Fit the 9', raw`Look for remainder 2 when divided by 9. The remainders of 3, 14, 25, 36, 47 are 3, 5, 7, 0, 2. So 47 is first, and then the numbers go up by $9 \cdot 11 = 99$.`,
      'Fit the 7', raw`Try 47, 146, 245, 344. Divided by 7, their remainders are 5, 6, 0, 1. So **344** is the first that works.`,
      'Check', raw`$$344 = 7(49) + 1$$ $$344 = 9(38) + 2$$ $$344 = 11(31) + 3$$`)),
  ],
});
