// November 1989, Meet 2. The PDF dates its counting round December 1989. See `older` in helpers.js.
import { raw, number, expression, steps, q, review, older2 } from './helpers.js';

export default older2('1989-11', 'November 1989', {
  sequences: [
    q(raw`Find the sum of all the integers between 50 and 350 that end in 1.`, number('5880'), steps(
      'Count them', raw`They are 51, 61, …, 341: $$\frac{341 - 51}{10} + 1 = 30$$`,
      'Add', raw`$$\tfrac{30}{2}(51 + 341) = 5880$$`)),
    q(raw`The first and fourth terms of a geometric progression are $x^{-7}$ and $x^t$ respectively. If the ninth term is $x^{29}$, find the value of $t$.`, number('13/2'), steps(
      'Look at the powers', raw`Each term multiplies by the same power of $x$, so the exponents go up by the same amount. That makes an arithmetic sequence.`,
      'Find the step', raw`From the 1st to the 9th is 8 steps: $$\frac{29 - (-7)}{8} = \tfrac92$$`,
      'Go to the 4th', raw`$$t = -7 + 3\left(\tfrac92\right) = \tfrac{13}{2}$$`)),
    q(raw`The three infinite arithmetic progressions P, Q, and R have exactly one number in common whose value is between 700 and 800. Find this common value. $$\begin{aligned} P &= 10, 14, 18, 22, 26, \ldots \\ Q &= 47, 52, 57, 62, 67, \ldots \\ R &= 23, 30, 37, 44, 51, \ldots \end{aligned}$$`, number('702'), steps(
      'Find the remainders', raw`$P$ goes up by 4, and its numbers leave 2 when divided by 4. $Q$'s leave 2 when divided by 5. $R$'s leave 2 when divided by 7.`,
      'Put them together', raw`So the number is 2 more than a multiple of $4(5)(7) = 140$.`,
      'Find the one from 700 to 800', raw`$$140(5) + 2 = 702$$`)),
  ],
  counting: [
    q(raw`How many natural numbers less than 450 can be formed using the digits 1, 2, 4, 5, 7 and 8 if no digit can be repeated in any number?`, number('84'), steps(
      'Count 1 and 2 digit numbers', raw`There are 6 with one digit, and $6(5) = 30$ with two.`,
      'Count three digits that start with 1 or 2', raw`$$2(5)(4) = 40$$`,
      'Count three digits that start with 4', raw`The next digit must be 1 or 2, because 4 is used and 451 is too big: $2(4) = 8$`,
      'Add', raw`$$6 + 30 + 40 + 8 = 84$$`),
    review('answer', raw`The key has 48.`, raw`The answer is 84.`, raw`48 is how many there are with three digits. The numbers with one digit (6) and two digits (30) are less than 450 too. It may also be 84 with its digits switched.`)),
    q(raw`Find $n$ if the coefficient of the third term in the expansion of $(x + 4y)^n$ is 576.`, number('9'), steps(
      'Write the third term', raw`$$\binom n2x^{n-2}(4y)^2$$ Its coefficient is $16\binom n2$.`,
      'Solve', raw`$$\binom n2 = 36$$ $$n(n - 1) = 72$$ $$n = 9$$`)),
    q(raw`Find the probability of selecting at least two prime numbers when drawing three distinct numbers at random from the first twenty natural numbers. Give your answer in lowest terms.`, number('98/285'), steps(
      'Count the primes', raw`2, 3, 5, 7, 11, 13, 17 and 19. That is 8, and 12 are not prime.`,
      'Count the good draws', raw`Two primes: $\binom82(12) = 336$. Three primes: $\binom83 = 56$. Together that is 392.`,
      'Divide', raw`$$\binom{20}{3} = 1140$$ $$\frac{392}{1140} = \frac{98}{285}$$`)),
  ],
  polynomials: [
    q(raw`If $f(x) = 3x^2 + Px + Q$, $f(2) = 17$ and $f(-1) = -10$, find $f(x)$ with integer coefficients.`, expression('3x² + 6x - 7'), steps(
      'Use the two values', raw`$$12 + 2P + Q = 17$$ $$3 - P + Q = -10$$`,
      'Subtract', raw`$$9 + 3P = 27$$ $$P = 6$$`,
      'Find Q', raw`$$12 + 12 + Q = 17$$ $$Q = -7$$ So $f(x) = 3x^2 + 6x - 7$.`)),
    q(raw`Two roots of the equation $x^3 + 3x^2 + Kx + Q = 0$ are 1 and 3. Find the third root.`, number('-7'), steps(
      'Use the sum of the roots', raw`For $x^3 + bx^2 + \cdots$ the roots add to $-b$: $$1 + 3 + r = -3$$`,
      'Solve', raw`$$r = -7$$`)),
    q(raw`If 2 is a root of $8x^3 + 14x^2 - 17kx + k^2 = 0$, find all the other positive rational roots.`, number('1/4'), steps(
      'Put in 2', raw`$$64 + 56 - 34k + k^2 = 0$$ $$(k - 4)(k - 30) = 0$$`,
      'Try k = 4', raw`$$8x^3 + 14x^2 - 68x + 16$$ $$= (x - 2)(8x^2 + 30x - 8)$$ $$= 2(x - 2)(4x - 1)(x + 4)$$ The positive root is $\frac14$.`,
      'Try k = 30', raw`$$(x - 2)(8x^2 + 30x - 450)$$ The discriminant is $900 + 14400 = 15300$, which isn't a perfect square. So these roots aren't rational.`)),
  ],
});
