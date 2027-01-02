// October 2009, Meet 1. See `older` in helpers.js.
import { raw, number, expression, interval, points, values, all, matrix, steps, q, review, older } from './helpers.js';

export default older('2009-10', 'October 2009', {
  'star-operations': [
    q(raw`Simplify: $\dfrac{1386}{3003}$.`, number('6/13'), steps(
      'Factor the top and bottom', raw`$$1386 = 2 \cdot 3^2 \cdot 7 \cdot 11$$ $$3003 = 3 \cdot 7 \cdot 11 \cdot 13$$`,
      'Cancel', raw`3, 7 and 11 are in both. That leaves $$\frac{2 \cdot 3}{13} = \frac{6}{13}$$`)),
    q(raw`Let $x * y = xy - 2y$. If $2a * n = n * 2a$, find $a - n$ in terms of $n$.`, expression('-n/2'), steps(
      'Write both sides', raw`$$2an - 2n = 2an - 4a$$`,
      'Solve for a', raw`$2an$ cancels: $$-2n = -4a$$ $$a = \tfrac n2$$`,
      'Subtract n', raw`$$a - n = \tfrac n2 - n = -\tfrac n2$$`,
      'Check with a number', raw`Let $n = 4$, so $a = 2$. Then $4 * 4$ is the same both ways, and $2 - 4 = -2$, which is $-\frac42$.`),
    review('answer', raw`The answer key says $\frac12 n$.`, raw`The answer is $-\frac12 n$.`, raw`$\frac12 n$ is the value of $a$. The question asks for $a - n$, which is $\frac12 n - n$.`)),
    q(raw`Let $x * y = x^2 - 2y$. Find $x + y$, if $x * y$ is a two-digit perfect square, $x$ is an integer, and $y = x + 5$.`, values('19', '-5'), steps(
      'Put in x + 5 for y', raw`$$x^2 - 2(x + 5) = x^2 - 2x - 10$$ $$= (x - 1)^2 - 11$$`,
      'Call the square k²', raw`$$(x - 1)^2 - k^2 = 11$$ Two squares that are 11 apart are 36 and 25, since $6 + 5 = 11$ and $6 - 5 = 1$, and 11 is prime. So $k^2 = 25$, which has two digits.`,
      'Find x and y', raw`$x - 1$ is 6 or $-6$. If $x = 7$, then $y = 12$. If $x = -5$, then $y = 0$.`,
      'Add and check', raw`$7 + 12 = 19$, or $-5 + 0 = -5$. And $49 - 24 = 25$, and $25 - 0 = 25$.`)),
  ],
  inequalities: [
    q(raw`Find only integers such that $3x < x + 6 < 3x + 5$.`, all('1', '2'), steps(
      'Split it in two', raw`$$3x < x + 6$$ $$x + 6 < 3x + 5$$`,
      'Solve each', raw`The first gives $x < 3$. The second gives $1 < 2x$, so $x > \frac12$.`,
      'List the integers and check', raw`**1 and 2**. For 1: $3 < 7 < 8$. For 2: $6 < 8 < 11$.`)),
    q(raw`Determine the solution set for $|x^2 - 2| = x$.`, all('1', '2'), steps(
      'Write both cases', raw`$$x^2 - 2 = x$$ $$x^2 - 2 = -x$$`,
      'Solve them', raw`The first is $(x - 2)(x + 1) = 0$, so $x$ is 2 or $-1$. The second is $(x + 2)(x - 1) = 0$, so $x$ is $-2$ or 1.`,
      'Check', raw`An absolute value can't be negative, so $x$ can't be $-1$ or $-2$. For 2: $|2| = 2$. For 1: $|-1| = 1$. The answers are **1 and 2**.`)),
    q(raw`Find the values of $x$ such that $$|x^2 - 5x + 6| < |x^2 + x - 6|$$`, interval('x > 0, x ≠ 2'), steps(
      'Factor both', raw`$$|x - 2||x - 3| < |x - 2||x + 3|$$`,
      'Look at x = 2', raw`Both sides are 0, and $0 < 0$ is false. So 2 is out.`,
      'Divide by |x − 2|', raw`For any other $x$ it is positive: $$|x - 3| < |x + 3|$$ So $x$ is closer to 3 than to $-3$, which means $x > 0$.`,
      'Put them together', raw`$x > 0$, but $x$ can't be 2.`)),
  ],
  matrices: [
    q(raw`If $$A = \begin{bmatrix} 3 & 7 & 1 \\ 4 & 5 & -1 \\ 3 & 1 & 0 \end{bmatrix}$$ and $$B = \begin{bmatrix} -1 & 0 & -1 \\ 1 & 2 & 3 \end{bmatrix}$$ find $BA$.`, matrix('-6, -8, -1; 20, 20, -1'), steps(
      'Find the size', raw`$B$ is 2 by 3 and $A$ is 3 by 3, so $BA$ is 2 by 3.`,
      'Use row 1 of B', raw`$$-3 + 0 - 3 = -6$$ $$-7 + 0 - 1 = -8$$ $$-1 + 0 + 0 = -1$$`,
      'Use row 2 of B', raw`$$3 + 8 + 9 = 20$$ $$7 + 10 + 3 = 20$$ $$1 - 2 + 0 = -1$$`,
      'Write the product', raw`$$\begin{bmatrix} -6 & -8 & -1 \\ 20 & 20 & -1 \end{bmatrix}$$`)),
    q(raw`Find $x + y + z$, if $$\begin{aligned} 3x - 2y + 5z &= 14 \\ -x + y - 3z &= 10 \\ -x + 2y - z &= -2 \end{aligned}$$`, number('22'), steps(
      'Just add them', raw`Add the left sides, and add the right sides: $$(3 - 1 - 1)x = x$$ $$(-2 + 1 + 2)y = y$$ $$(5 - 3 - 1)z = z$$`,
      'Write the sum', raw`$$x + y + z = 14 + 10 - 2 = 22$$`)),
    q(raw`Find all values of $x$ such that $$\begin{vmatrix} \sqrt x & 2 & 0 \\ 3 & -1 & \sqrt x \\ 1 & -1 & 1 \end{vmatrix} = 14$$`, number('16'), steps(
      'Expand along the first row', raw`$$\sqrt x(-1 + \sqrt x) - 2(3 - \sqrt x)$$ $$= x + \sqrt x - 6$$`,
      'Write an equation', raw`Let $u = \sqrt x$: $$u^2 + u - 6 = 14$$ $$u^2 + u - 20 = 0$$ $$(u - 4)(u + 5) = 0$$`,
      'Find x', raw`A square root can't be $-5$. So $\sqrt x = 4$ and $x = 16$.`,
      'Check', raw`$16 + 4 - 6 = 14$.`)),
  ],
  'number-theory': [
    q(raw`Find the least common multiple for 1176 and 378.`, number('10584'), steps(
      'Factor each', raw`$$1176 = 2^3 \cdot 3 \cdot 7^2$$ $$378 = 2 \cdot 3^3 \cdot 7$$`,
      'Take the biggest powers', raw`$$2^3 \cdot 3^3 \cdot 7^2 = 216 \cdot 49$$ $$= 10{,}584$$`)),
    q(raw`Determine the number of factors for the GCF of $4x^3y^4z^5$ and $6x^2y^7z^4$. Assume that $x$, $y$, and $z$ are distinct prime numbers greater than 3.`, number('150'), steps(
      'Find the GCF', raw`Take the smallest power of each: $$2x^2y^4z^4$$`,
      'Count the factors', raw`Add 1 to each exponent and multiply. The 2 counts too: $$2 \cdot 3 \cdot 5 \cdot 5 = 150$$`)),
    q(raw`$a$ and $b$ are prime numbers and $a < b$. $\dfrac{a + b}{2}$ is a perfect square and a perfect cube which is less than 100. Find all ordered pairs of $(a, b)$.`, points([['19', '109'], ['31', '97'], ['61', '67']]), steps(
      'Find the number', raw`A perfect square that is also a perfect cube is a 6th power. Under 100 they are 1 and 64. An average of 1 is too small for two different primes, so it is 64, and $a + b = 128$.`,
      'Try each prime below 64', raw`Take each one away from 128 and see if the answer is prime: $$128 - 19 = 109$$ $$128 - 31 = 97$$ $$128 - 61 = 67$$`,
      'See that the others fail', raw`For example $128 - 5 = 123 = 3 \cdot 41$ and $128 - 7 = 121 = 11^2$.`,
      'Write the pairs', raw`$(19, 109)$, $(31, 97)$ and $(61, 67)$.`)),
  ],
  similarity: [
    q(raw`Square $A$ measures $k$ units on a side. Square $B$ measures $2.5k$ units on a side. Let $a:b$ represent the smallest possible ratio of the areas of square $A$ to square $B$, such that $a$ and $b$ are integers. Find $a + b$.`, number('29'), steps(
      'Find the ratio of the sides', raw`$$1 : 2.5 = 2 : 5$$`,
      'Square it for area', raw`$$4 : 25$$`,
      'Add', raw`$$4 + 25 = 29$$`)),
    q(raw`The surface area of a sphere is $9\pi$. Find the volume of the sphere.`, expression('9π/2'), steps(
      'Find the radius', raw`$$4\pi r^2 = 9\pi$$ $$r^2 = \tfrac94$$ $$r = \tfrac32$$`,
      'Find the volume', raw`$$\tfrac43 \pi r^3 = \tfrac43 \cdot \tfrac{27}{8} \pi = \tfrac92 \pi$$`)),
    q(raw`In pentagon $ABCDE$, angles 1, 2 and 3 are equal. Angles $AED$, $ADC$ and $ACB$ are each 90°. If $AB = 10$, $BC = 6$ and $AC = 8$, find the exact perimeter of the pentagon as a decimal.`, number('29.76'), steps(
      'Find the scale', raw`The three right triangles have equal angles at $A$, so they are similar. The long side of each one is a leg of the one before: $$\tfrac{AC}{AB} = \tfrac{8}{10} = 0.8$$`,
      'Find CD and DE', raw`They match $BC = 6$: $$CD = 0.8(6) = 4.8$$ $$DE = 0.8(4.8) = 3.84$$`,
      'Find AE', raw`$AD = 0.8(8) = 6.4$, and $$AE = 0.8(6.4) = 5.12$$`,
      'Add the five sides', raw`$$10 + 6 + 4.8 + 3.84 + 5.12 = 29.76$$`), {
      figure: 'o-2009-5',
      ...review('answer', raw`The answer key says 39.76.`, raw`The answer is 29.76.`, raw`The five sides are 10, 6, 4.8, 3.84 and 5.12. They add to 29.76, so the key looks like an adding mistake of 10.`),
    }),
  ],
});
