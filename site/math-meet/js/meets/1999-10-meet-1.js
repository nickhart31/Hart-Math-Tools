// October 1999, Meet 1. See `older` in helpers.js.
import { raw, number, interval, steps, q, older } from './helpers.js';

export default older('1999-10', 'October 1999', {
  'star-operations': [
    q(raw`A circle around a number means the smallest prime number greater than that number. Find the value of the figure.`, number('97'), steps(
      'Do the inside circles', raw`The smallest prime greater than 53 is 59. The smallest prime greater than 29 is 31.`,
      'Add', raw`$$59 + 31 = 90$$`,
      'Do the outside circle', raw`Find the smallest prime greater than 90. 91 is $7 \cdot 13$, 93 is $3 \cdot 31$, and 95 is $5 \cdot 19$. The even numbers are out. So it is **97**.`), { figure: 'o-1999-star' }),
    q(raw`A car dealer gets cars from the distributor and marks the tag to make a 40% profit. One certain vehicle was sale tagged 20% discount because it would not sell. The vehicle was still not selling, so the dealer offered another 10% discount of this tagged price. The vehicle sold and the dealer made \$128 profit. What price does the car dealer pay the distributor for the car?`, number('16000', { show: '$16,000' }), steps(
      'Follow the price', raw`Let $c$ be what the dealer pays. A 40% profit makes the tag $1.40c$. Taking off 20% leaves 80%, and then 10% off leaves 90%: $$1.40(0.80)(0.90)c = 1.008c$$`,
      'Find the profit', raw`The profit is what is left after the cost: $$1.008c - c = 0.008c$$`,
      'Solve', raw`$$0.008c = 128$$ $$c = 16{,}000$$`,
      'Check', raw`16,000 goes to 22,400, then 17,920, then 16,128. That is 128 more than 16,000.`)),
    q(raw`$X * Y$ means to find the sum of all the odd factors of the sum of $X + Y$. $X \mathbin{\nabla} Y$ means to find the sum of all the even factors of the sum of $X + Y$. Find the value of $(29 * 31) \mathbin{\nabla} (43 * 11)$.`, number('126'), steps(
      'Do the first parentheses', raw`$29 + 31 = 60$. Its odd factors are 1, 3, 5 and 15, and they add to 24.`,
      'Do the second', raw`$43 + 11 = 54$. Its odd factors are 1, 3, 9 and 27, and they add to 40.`,
      'Do the last operation', raw`$24 + 40 = 64$. Its even factors are 2, 4, 8, 16, 32 and 64: $$2 + 4 + 8 + 16 + 32 + 64 = 126$$`)),
  ],
  inequalities: [
    q(raw`If $0 < x < 5$ and $4 < y < 7$, then express $y^2 + 4x$ as an inequality.`, interval('16 < x < 69', { of: 'y^2+4x', show: '16 < y² + 4x < 69', help: 'Type it like 1 < y^2 + 4x < 5. For ≤, type <=.' }), steps(
      'Find the range of y²', raw`$y$ is positive, so squaring keeps the order: $$16 < y^2 < 49$$`,
      'Find the range of 4x', raw`$$0 < 4x < 20$$`,
      'Add them', raw`Add the small ends, and add the big ends: $$16 < y^2 + 4x < 69$$`)),
    q(raw`Find the solutions for the following inequality: $$x^4 - 4x^3 + 16x - 16 \ge 0$$`, interval('x ≤ -2 or x ≥ 2'), steps(
      'Group the terms', raw`$$(x^4 - 16) - 4x(x^2 - 4)$$ $$= (x^2 - 4)(x^2 + 4) - 4x(x^2 - 4)$$`,
      'Factor', raw`$$(x^2 - 4)(x^2 - 4x + 4)$$ $$= (x + 2)(x - 2)(x - 2)^2$$ $$= (x + 2)(x - 2)^3$$`,
      'Find the signs', raw`The signs can change at $-2$ and 2. For $x > 2$ both factors are positive. Between them, $x + 2$ is positive and $(x - 2)^3$ is negative. For $x < -2$ both are negative, so the product is positive.`,
      'Write the answer and check', raw`0 is allowed, so $x \le -2$ or $x \ge 2$. At $x = 0$ the value is $-16$, so the gap is right.`)),
    q(raw`Find all the values of $x$, such that $$\frac{x + 3}{x} - \frac{x + 5}{x + 2} \le \frac{3x + 1}{x^2 + 2x}$$`, interval('-2 < x < 0 or x ≥ 5/3'), steps(
      'Use one denominator', raw`$x^2 + 2x = x(x + 2)$. On the left, the top is $$(x + 3)(x + 2) - x(x + 5)$$ $$= x^2 + 5x + 6 - x^2 - 5x = 6$$`,
      'Bring everything to one side', raw`$$\frac{6 - (3x + 1)}{x(x + 2)} \le 0$$ $$\frac{5 - 3x}{x(x + 2)} \le 0$$`,
      'Test each part', raw`The signs can change at $-2$, 0 and $\frac53$. At $x = -3$: $\frac{14}{3}$ is positive. At $x = -1$: $\frac{8}{-1}$ is negative. At $x = 1$: $\frac23$ is positive. At $x = 2$: $\frac{-1}{8}$ is negative.`,
      'Write the answer', raw`The bottom can't be 0, so $-2$ and 0 are out. The top may be 0, so $\frac53$ counts: $-2 < x < 0$ or $x \ge \frac53$.`)),
  ],
  matrices: [
    q(raw`If $$\begin{bmatrix} a & -a \\ 3 & 1 \end{bmatrix} \begin{bmatrix} 1 & 5 \\ -a & 3 \end{bmatrix} = \begin{bmatrix} 3a & 2a \\ 1 & 18 \end{bmatrix}$$ find $a$.`, number('2'), steps(
      'Use the bottom left entry', raw`Row 2 times column 1 has to be 1: $$3(1) + 1(-a) = 1$$ $$a = 2$$`,
      'Check the top left', raw`$$a(1) - a(-a) = a + a^2$$ With $a = 2$ that is 6, and $3a = 6$.`,
      'Check the others', raw`Top right: $5a - 3a = 2a$ is always true. Bottom right: $15 + 3 = 18$.`)),
    q(raw`Mr. Smith went to visit his daughter. The trip took 7 hours. On the return trip he went by a scenic route which was 20 miles longer. He drove 5 mph slower and it took him 8 hours. How far did Mr. Smith drive?`, number('860', { units: ['miles', 'mi'] }), steps(
      'Write two distances', raw`Let $r$ be his speed on the way there. He went $7r$ miles there and $8(r - 5)$ miles back.`,
      'Write an equation', raw`The way back is 20 miles longer: $$8(r - 5) = 7r + 20$$ $$8r - 40 = 7r + 20$$ $$r = 60$$`,
      'Find both distances', raw`$$7(60) = 420$$ $$8(55) = 440$$`,
      'Add', raw`The whole drive is $420 + 440 = 860$ miles.`)),
    q(raw`Find all positive real values of $x$, such that $$\begin{vmatrix} x + 2 & 2 & -x \\ x & -1 & 2 \\ -1 & x + 1 & -3 \end{vmatrix} = -44$$`, number('3'), steps(
      'Expand along the first row', raw`$$(x + 2)(3 - 2x - 2)$$ $$-2(-3x + 2)$$ $$-x(x^2 + x - 1)$$`,
      'Combine', raw`$$-x^3 - 3x^2 + 4x - 2 = -44$$ $$x^3 + 3x^2 - 4x - 42 = 0$$`,
      'Find a root', raw`Try factors of 42. For $x = 3$: $27 + 27 - 12 - 42 = 0$. So $x - 3$ is a factor: $$(x - 3)(x^2 + 6x + 14) = 0$$`,
      'Look for more', raw`The discriminant of $x^2 + 6x + 14$ is $36 - 56 = -20$, so it has no real roots. The only answer is **3**.`)),
  ],
  'number-theory': [
    q(raw`An abundant number is a number whose positive divisors, other than itself, have a sum greater than itself. Find the smallest abundant number.`, number('12'), steps(
      'Try numbers with many divisors', raw`Numbers with few divisors have small sums. For 6: $1 + 2 + 3 = 6$, which is equal, not greater. For 8: $1 + 2 + 4 = 7$. For 10: $1 + 2 + 5 = 8$.`,
      'Try 12', raw`$$1 + 2 + 3 + 4 + 6 = 16$$ 16 is greater than 12.`,
      'Make sure that it is the smallest', raw`For 4 the sum is 3, and for 9 it is 4. The primes each have a sum of 1. So nothing below **12** works.`)),
    q(raw`One is not prime, but whole numbers greater than one may be. Find the smallest prime number $k$ such that the sum of the primes up to and including $k$ is a perfect square.`, number('23'), steps(
      'Add the primes one at a time', raw`2, 3, 5, 7, 11, 13, 17, 19 and 23 have the running sums 2, 5, 10, 17, 28, 41, 58, 77 and 100.`,
      'Look for a square', raw`100 is the first perfect square. The last prime added is **23**.`)),
    q(raw`When the product of 91, 67, and 528 is divided by 15 the remainder is $k$. Find $k$.`, number('6'), steps(
      'Use remainders', raw`The remainder of a product can be found from the remainders of its parts: $$91 = 15(6) + 1$$ $$67 = 15(4) + 7$$ $$528 = 15(35) + 3$$`,
      'Multiply the remainders', raw`$$1 \cdot 7 \cdot 3 = 21$$`,
      'Divide by 15 once more', raw`$21 = 15 + 6$, so $k = 6$.`)),
  ],
  similarity: [
    q(raw`On a map two towns are $2\frac12$ inches apart. They are actually 30 miles apart. How far apart are two landmarks, if on the map they are $3\frac{5}{16}$ inches apart? Round the answer to the nearest mile.`, number('40', { units: ['miles', 'mi'] }), steps(
      'Find the scale', raw`$$30 \div 2.5 = 12$$ Each inch on the map is 12 miles.`,
      'Multiply', raw`$3\frac{5}{16} = 3.3125$: $$3.3125(12) = 39.75$$`,
      'Round', raw`The nearest mile is **40**.`)),
    q(raw`One of two similar-shaped pentagonal pyramids has the largest base edge of 28 cm. The corresponding base edge of the other is 21 cm. The total surface area of the larger is 128 cm². What is the total surface area of the smaller?`, number('72', { units: ['cm^2', 'square centimeters'] }), steps(
      'Find the scale', raw`$$\tfrac{21}{28} = \tfrac34$$`,
      'Square it for area', raw`Surface area goes by the square of the scale: $$128 \cdot \left(\tfrac34\right)^2 = 128 \cdot \tfrac{9}{16} = 72$$`)),
    q(raw`Given: $AB = BC$ and $AC = AD = BD$. Find $m\angle ADB$.`, { type: 'angle', value: '108', show: '108°' }, steps(
      'Name the angle at B', raw`Let $\angle B = x$. Since $AD = BD$, triangle $ABD$ has two equal angles, so $\angle BAD = x$.`,
      'Find the angle ADC', raw`$\angle ADC$ is an outside angle of triangle $ABD$, so it is $x + x = 2x$. Since $AC = AD$, $\angle C$ is $2x$ too.`,
      'Use the big triangle', raw`$AB = BC$, so $\angle BAC = \angle C = 2x$. The angles of triangle $ABC$ add to 180°: $$x + 2x + 2x = 180$$ $$x = 36$$`,
      'Find angle ADB', raw`$$180 - 2(36) = 108$$ The angle is 108°.`), { figure: 'o-1999-5' }),
  ],
});
