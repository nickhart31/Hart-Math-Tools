// October 1992, Meet 1, without a geometry round. In the PDF its star operations are dated December 1992.
// See `older` in helpers.js.
import { raw, number, interval, values, expression, steps, q, older } from './helpers.js';

export default older('1992-10', 'October 1992', {
  'star-operations': [
    q(raw`In a distant galaxy the Malamala tribe has this kind of math operation: $$a * b, c = a + b - ac$$ Evaluate $4 * (2 * 3, 5),\ (3 * 2, 5)$.`, number('39'), steps(
      'Do the first parentheses', raw`The rule needs three numbers. Here $a = 2$, $b = 3$ and $c = 5$: $$2 + 3 - 2(5) = -5$$`,
      'Do the second', raw`Here $a = 3$, $b = 2$ and $c = 5$: $$3 + 2 - 3(5) = -10$$`,
      'Put them in', raw`Now it is $4 * -5, -10$, with $a = 4$, $b = -5$ and $c = -10$: $$4 + (-5) - 4(-10)$$ A negative times a negative is positive: $$4 - 5 + 40 = 39$$`)),
    q(raw`A store owner bought an item for \$40. He marked it to make a 30% profit. The item wouldn't sell, so he sale priced it at a certain discount rate, wanting to make a profit of 10.5%, based on the original cost. Determine the discount rate as a percent.`, number('15', { units: ['%', ' percent'], show: '15%' }), steps(
      'Find the marked price', raw`A 30% profit makes the price 130% of the cost: $$40(1.30) = 52$$`,
      'Find the sale price', raw`A 10.5% profit makes it 110.5% of the cost: $$40(1.105) = 44.20$$`,
      'Find the discount', raw`The discount is $52 - 44.20 = 7.80$ dollars. Compare it with the marked price: $$\frac{7.80}{52} = 0.15 = 15\%$$`,
      'Check', raw`15% of 52 is 7.80, and $52 - 7.80 = 44.20$.`)),
    q(raw`How many positive integers less than 50 have an odd number of positive integer divisors?`, number('7'), steps(
      'Pair up the divisors', raw`Divisors come in pairs that multiply to the number. For 12 they are 1 and 12, 2 and 6, 3 and 4. So the count is usually even.`,
      'Find when one is left over', raw`A divisor pairs with itself only in a perfect square. For 9 they are 1 and 9, and 3 with 3. So only perfect squares have an odd number.`,
      'Count the squares', raw`The squares less than 50 are 1, 4, 9, 16, 25, 36 and 49. There are **7**.`)),
  ],
  inequalities: [
    q(raw`How many integral values of $x$ make the following statement true? $$|2x - 1| \ge |3x + 12|$$`, number('11'), steps(
      'Square both sides', raw`Neither side can be negative, so squaring keeps the order: $$(2x - 1)^2 \ge (3x + 12)^2$$`,
      'Factor the difference of squares', raw`Move everything to one side: $$(3x + 12)^2 - (2x - 1)^2 \le 0$$ $$(5x + 11)(x + 13) \le 0$$`,
      'Solve', raw`The signs differ between the zeros, so $$-13 \le x \le -2.2$$`,
      'Count the integers', raw`They go from $-13$ to $-3$: $$-3 - (-13) + 1 = 11$$`,
      'Check the ends', raw`For $x = -3$: $7 \ge 3$. For $x = -2$: $5 \ge 6$ is false. For $x = -13$: $27 \ge 27$.`)),
    q(raw`Find all values of $x$ which satisfy the inequality $$\frac{x + 2}{\sqrt{x^2 - 3x - 4}} \ge 0$$`, interval('-2 ≤ x < -1 or x > 4'), steps(
      'Look at the bottom', raw`The number under a square root can't be negative, and the bottom can't be 0. So $$x^2 - 3x - 4 > 0$$ $$(x - 4)(x + 1) > 0$$ That means $x < -1$ or $x > 4$.`,
      'Look at the top', raw`The bottom is always positive, so the top has to be 0 or positive: $x + 2 \ge 0$, so $x \ge -2$.`,
      'Keep what fits both', raw`$-2 \le x < -1$ or $x > 4$.`,
      'Check', raw`At $x = -2$ the fraction is $0 \div \sqrt6 = 0$, so $-2$ counts. At $x = -1$ the bottom is 0, so $-1$ does not.`)),
    q(raw`Solve for $x$: $$\frac{2x + 3}{(x + 1)(x - 5)} < \frac{-1}{x + 1}$$`, interval('x < -1 or 2/3 < x < 5'), steps(
      'Bring everything to one side', raw`Don't multiply by $x + 1$, because it could be negative. Add $\frac{1}{x + 1}$ instead, with the common denominator: $$\frac{2x + 3 + (x - 5)}{(x + 1)(x - 5)} < 0$$ $$\frac{3x - 2}{(x + 1)(x - 5)} < 0$$`,
      'Find where the sign can change', raw`At $x = -1$, $x = \frac23$ and $x = 5$.`,
      'Test each part', raw`For $x = -2$: $\frac{-8}{(-1)(-7)}$ is negative. For $x = 0$: $\frac{-2}{(1)(-5)}$ is positive. For $x = 1$: $\frac{1}{(2)(-4)}$ is negative. For $x = 6$: $\frac{16}{(7)(1)}$ is positive.`,
      'Write the answer', raw`Keep the negative parts: $x < -1$ or $\frac23 < x < 5$.`)),
  ],
  matrices: [
    q(raw`Find all value(s) of $x$ for which the given matrix has no inverse. $$\begin{bmatrix} x + 3 & 1 \\ 4x + 5 & x - 1 \end{bmatrix}$$`, values('4', '-2'), steps(
      'Use the determinant', raw`A matrix has no inverse when its determinant is 0: $$(x + 3)(x - 1) - 1(4x + 5) = 0$$`,
      'Multiply and combine', raw`$$x^2 + 2x - 3 - 4x - 5 = 0$$ $$x^2 - 2x - 8 = 0$$`,
      'Factor', raw`$$(x - 4)(x + 2) = 0$$ So $x = 4$ or $x = -2$.`,
      'Check', raw`For $x = 4$: $7(3) - 21 = 0$. For $x = -2$: $1(-3) - (-3) = 0$.`)),
    q(raw`Given $$\begin{vmatrix} a_1 & a_2 & a_3 \\ b_1 & b_2 & b_3 \\ c_1 & c_2 & c_3 \end{vmatrix} = 3$$ find $$\small \begin{vmatrix} a_1\!+\!4c_1\!&\!a_3\!+\!4c_3\!&\!a_2\!+\!4c_2 \\ b_1\!-\!3a_1\!+\!c_1\!&\!b_3\!-\!3a_3\!+\!c_3\!&\!b_2\!-\!3a_2\!+\!c_2 \\ 5c_1\!&\!5c_3\!&\!5c_2 \end{vmatrix}$$`, number('-15'), steps(
      'Find what changes a determinant', raw`Adding a multiple of one row to another changes nothing. Multiplying a row by 5 multiplies the determinant by 5. Swapping two columns turns its sign around.`,
      'Look at the rows', raw`Row 3 is 5 times the $c$ row, a factor of 5. Row 1 is the $a$ row plus a multiple of $c$. Row 2 is the $b$ row plus multiples of $a$ and $c$. Those two change nothing.`,
      'Look at the columns', raw`The columns come in the order 1, 3, 2. That is one swap, a factor of $-1$.`,
      'Multiply', raw`$$3 \cdot 5 \cdot (-1) = -15$$`)),
    q(raw`Find the value of the determinant: $$\begin{vmatrix} 38 & 20 & 30 & 11 \\ 3 & 36 & -11 & -2 \\ 9 & 0 & 6 & 3 \\ 22 & 17 & 19 & 6 \end{vmatrix}$$`, number('-321'), steps(
      'Take 3 out of row 3', raw`Row 3 is 3 times $(3, 0, 2, 1)$. Keep the factor of 3 for later.`,
      'Make zeros in row 3', raw`Subtracting a multiple of one column from another changes nothing. Take 3 times column 4 from column 1, and 2 times column 4 from column 3: $$\begin{vmatrix} 5 & 20 & 8 & 11 \\ 9 & 36 & -7 & -2 \\ 0 & 0 & 0 & 1 \\ 4 & 17 & 7 & 6 \end{vmatrix}$$`,
      'Expand along row 3', raw`Only the 1 is left. Row 3 and column 4 add to 7, an odd number, so its sign is $-$: $$-\begin{vmatrix} 5 & 20 & 8 \\ 9 & 36 & -7 \\ 4 & 17 & 7 \end{vmatrix}$$`,
      'Find the 3 by 3 determinant', raw`$$5(252 + 119) = 1855$$ $$-20(63 + 28) = -1820$$ $$+8(153 - 144) = 72$$ The sum is 107.`,
      'Multiply', raw`$$3 \cdot (-107) = -321$$`)),
  ],
  'number-theory': [
    q(raw`Event A happens every 18 minutes and event B happens every 15 minutes. If both events occur for the first time at 4:37 p.m., when is the fourth time that they will both happen?`, { type: 'time', value: '9:07 PM' }, steps(
      'Find how often they match', raw`Both happen together every LCM of 18 and 15 minutes. $18 = 2 \cdot 3^2$ and $15 = 3 \cdot 5$, so the LCM is $2 \cdot 3^2 \cdot 5 = 90$.`,
      'Count the waits', raw`The first time is 4:37. The fourth time is 3 waits later: $3(90) = 270$ minutes, which is 4 hours 30 minutes.`,
      'Add and check', raw`The times are 4:37, 6:07, 7:37 and **9:07 p.m.**`)),
    q(raw`If $\text{GCF}(a, b) = 20$, and if $\text{GCF}(a^4, b^3) = k$, find the largest possible value of $k$.`, number('160000'), steps(
      'Write a and b', raw`Let $a = 20m$ and $b = 20n$, where $m$ and $n$ share no factors: $$a^4 = 20^4 m^4$$ $$b^3 = 20^3 n^3$$`,
      'Take out what they share', raw`Both have $20^3$. What is left is $20m^4$ and $n^3$. Since $m$ and $n$ share nothing, they can share only factors of 20.`,
      'Make it as big as possible', raw`The most they can share is all of 20. That happens when $n^3$ is a multiple of 20, such as $n = 10$ with $m = 1$: $$k = 20^3 \cdot 20 = 160{,}000$$`,
      'Check', raw`Take $a = 20$ and $b = 200$. Their GCF is 20. $a^4 = 160{,}000$ and $b^3 = 8{,}000{,}000$, which is 50 times as big. So the GCF of the powers is 160,000.`)),
    q(raw`Find the smallest positive integer $n$ such that $14n$ is a perfect square and $21n$ is a perfect cube. Leave your answer in simplest factored form with powers.`, { ...expression('2^3 * 3^2 * 7^5', { form: 'prime powers' }), show: '2^3 * 3^2 * 7^5', help: 'Type the powers with * between them, like 2^4 * 5^3.' }, steps(
      'Write what n needs', raw`Let $n = 2^a \cdot 3^b \cdot 7^c$. In a square every exponent is even. In a cube every exponent is a multiple of 3. $$14n = 2^{a+1} \cdot 3^b \cdot 7^{c+1}$$ $$21n = 2^a \cdot 3^{b+1} \cdot 7^{c+1}$$`,
      'Find a and b', raw`$a + 1$ is even and $a$ is a multiple of 3, so the smallest $a$ is 3. $b$ is even and $b + 1$ is a multiple of 3, so the smallest $b$ is 2.`,
      'Find c', raw`$c + 1$ is both even and a multiple of 3, so it is at least 6, and $c = 5$.`,
      'Write n and check', raw`$$n = 2^3 \cdot 3^2 \cdot 7^5$$ $$14n = 2^4 \cdot 3^2 \cdot 7^6$$ $$21n = 2^3 \cdot 3^3 \cdot 7^6$$ The first has all even exponents, and the second has all multiples of 3.`), {
      review: {
        kind: 'wording', pdf: 'It asks for the smallest integer.', app: 'The question says the smallest positive integer.',
        why: 'Without that, 0 and negative numbers could work too. The answer is the same as the key.',
      },
    }),
  ],
});
