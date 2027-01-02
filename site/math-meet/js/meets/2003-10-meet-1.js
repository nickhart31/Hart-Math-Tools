// October 2003, Meet 1. See `older` in helpers.js.
import { raw, number, interval, pair, all, steps, q, older } from './helpers.js';

export default older('2003-10', 'October 2003', {
  'star-operations': [
    q(raw`If $a * b = (a + b)^2 - (b + a^2)$, find the value of $(1 * 2) * 3$.`, number('42'), steps(
      'Do the parentheses', raw`$$1 * 2 = (1 + 2)^2 - (2 + 1)$$ $$= 9 - 3 = 6$$`,
      'Use the rule again', raw`$$6 * 3 = (6 + 3)^2 - (3 + 36)$$ $$= 81 - 39 = 42$$`)),
    q(raw`If $a \mathbin{\nabla} b = a^2 + b$, find all positive value(s) of $x$ such that $3(2 \mathbin{\nabla} x) = x \mathbin{\nabla} 2$.`, number('5'), steps(
      'Use the rule on each side', raw`$$3(4 + x) = x^2 + 2$$`,
      'Bring to one side and factor', raw`$$x^2 - 3x - 10 = 0$$ $$(x - 5)(x + 2) = 0$$`,
      'Keep the positive one', raw`$x = 5$. The other, $-2$, is negative.`,
      'Check', raw`$3(4 + 5) = 27$, and $25 + 2 = 27$.`)),
    q(raw`A merchant marked an item to sell giving him 20% profit over cost. He then took 10% off the ticket price. He will now make \$16 profit. What was the original cost of the item to the merchant?`, number('200', { show: '$200' }), steps(
      'Follow the price', raw`Let $c$ be the cost. The ticket is $1.20c$. Taking off 10% leaves 90% of it: $$0.90(1.20c) = 1.08c$$`,
      'Find the profit', raw`$$1.08c - c = 0.08c$$`,
      'Solve', raw`$$0.08c = 16$$ $$c = 200$$`,
      'Check', raw`\$200 goes up to \$240, then down to \$216. That is \$16 more than the cost.`)),
  ],
  inequalities: [
    q(raw`Find the largest whole number value of $x$ such that $|3x - 7| < 25$.`, number('10'), steps(
      'Open the absolute value', raw`$$-25 < 3x - 7 < 25$$`,
      'Solve the right side', raw`The largest value comes from the right: $$3x < 32$$ $$x < 10\tfrac23$$`,
      'Pick the whole number and check', raw`The largest is **10**. $|30 - 7| = 23$ works, and $|33 - 7| = 26$ does not.`)),
    q(raw`Determine all values of $x$ so that $|3x - 2| \ge 2x + 1$.`, interval('x ≤ 1/5 or x ≥ 3'), steps(
      'Write both cases', raw`An absolute value is at least $2x + 1$ when the inside is, or when its opposite is: $$3x - 2 \ge 2x + 1$$ $$-(3x - 2) \ge 2x + 1$$`,
      'Solve them', raw`The first gives $x \ge 3$. The second gives $1 \ge 5x$, so $x \le \frac15$.`,
      'Check', raw`At $x = 0$: $2 \ge 1$. At $x = 4$: $10 \ge 9$. At $x = 1$: $1 \ge 3$ is false.`)),
    q(raw`Find all values of $x$ such that $$\frac{2}{x - 1} - \frac{1}{x - 2} > \frac{1}{x^2 - 3x + 2}$$`, interval('1 < x < 2 or x > 4'), steps(
      'Use one denominator', raw`$x^2 - 3x + 2 = (x - 1)(x - 2)$. Bring everything to the left. The top is $$2(x - 2) - (x - 1) - 1 = x - 4$$`,
      'Write one fraction', raw`$$\frac{x - 4}{(x - 1)(x - 2)} > 0$$`,
      'Test each part', raw`The signs can change at 1, 2 and 4. For $x > 4$ all three are positive. Going left the sign flips at each one: negative for $2 < x < 4$, positive for $1 < x < 2$, and negative for $x < 1$.`,
      'Write the answer and check', raw`$1 < x < 2$ or $x > 4$. At $x = 5$: $\frac12 - \frac13 = \frac16$, and $\frac16 > \frac1{12}$.`)),
  ],
  matrices: [
    q(raw`If $$A = \begin{bmatrix} 7 & 2 \\ -3 & 1 \\ 5 & 8 \end{bmatrix} \quad B = \begin{bmatrix} 9 & 3 \\ 4 & -2 \\ 4 & -3 \end{bmatrix}$$ and $3A + 2B = C$, find the sum of the elements of the matrix $C$.`, number('90'), steps(
      'Add up each matrix', raw`Multiplying by 3 makes every element 3 times as big, so the sum is 3 times as big too. So we only need the sums of $A$ and $B$: $$7 + 2 - 3 + 1 + 5 + 8 = 20$$ $$9 + 3 + 4 - 2 + 4 - 3 = 15$$`,
      'Put them together', raw`$$3(20) + 2(15) = 90$$`)),
    q(raw`Find the area of the triangle whose vertices are $(3, 7)$, $(2, 1)$, and $(5, -5)$.`, number('12'), steps(
      'Write two sides as steps', raw`From $(3, 7)$ to $(2, 1)$ is $(-1, -6)$. From $(3, 7)$ to $(5, -5)$ is $(2, -12)$.`,
      'Find the determinant', raw`$$\begin{vmatrix} -1 & -6 \\ 2 & -12 \end{vmatrix} = 12 + 12 = 24$$`,
      'Take half', raw`The determinant is the area of a parallelogram, and the triangle is half of it: $$24 \div 2 = 12$$`)),
    q(raw`Solve the following system of equations for $a$ and $b$: $$\begin{aligned} \frac{5}{a + b} - \frac{2}{a - b} &= -6 \\[1ex] \frac{15}{a + b} - \frac{4}{a - b} &= -6 \end{aligned}$$`, { ...pair('1/2', '1/3'), help: 'Type a and then b, like (2, 5).' }, steps(
      'Use new letters', raw`Let $u = \frac{1}{a + b}$ and $v = \frac{1}{a - b}$: $$5u - 2v = -6$$ $$15u - 4v = -6$$`,
      'Solve for u and v', raw`Double the first: $10u - 4v = -12$. Subtract it from the second: $5u = 6$, so $u = \frac65$. Then $6 - 2v = -6$, so $v = 6$.`,
      'Go back to a and b', raw`$$a + b = \tfrac56$$ $$a - b = \tfrac16$$ Add them: $2a = 1$, so $a = \frac12$ and $b = \frac13$.`,
      'Check', raw`$5 \cdot \frac65 - 2 \cdot 6 = 6 - 12 = -6$, and $15 \cdot \frac65 - 24 = -6$.`)),
  ],
  'number-theory': [
    q(raw`Find the LCM of 48 and 84.`, number('336'), steps(
      'Factor each', raw`$$48 = 2^4 \cdot 3$$ $$84 = 2^2 \cdot 3 \cdot 7$$`,
      'Take the biggest power of each prime', raw`$$2^4 \cdot 3 \cdot 7 = 336$$`,
      'Check', raw`$336 = 48 \cdot 7$ and $336 = 84 \cdot 4$.`)),
    q(raw`Find all the numbers between 400 and 500 which when divided by 7 have a remainder of 6 and when divided by 5 have a remainder of 4.`, all('419', '454', '489'), steps(
      'Add 1', raw`Each remainder is one less than what we divide by. So one more than the number is a multiple of both 7 and 5, which makes it a multiple of 35.`,
      'List multiples of 35', raw`Between 401 and 501 they are 420, 455 and 490.`,
      'Take 1 away', raw`**419, 454 and 489**.`,
      'Check one', raw`$419 = 7(59) + 6$, and $419 = 5(83) + 4$.`)),
    q(raw`Find the sum of the two smallest positive whole numbers each of which has twelve factors.`, number('132'), steps(
      'Use the factor count rule', raw`Add 1 to each exponent and multiply. Ways to make 12 are $12$, $6 \cdot 2$, $4 \cdot 3$ and $3 \cdot 2 \cdot 2$.`,
      'Find small numbers for each', raw`$$2^{11} = 2048$$ $$2^5 \cdot 3 = 96$$ $$2^3 \cdot 3^2 = 72$$ $$2^2 \cdot 3 \cdot 5 = 60$$ The next one with $3 \cdot 2 \cdot 2$ is $2^2 \cdot 3 \cdot 7 = 84$.`,
      'Add the two smallest', raw`$$60 + 72 = 132$$`)),
  ],
  similarity: [
    q(raw`A person 5 ft 4 in tall has a shadow 13 ft 4 in long. How tall is a person who casts a shadow 11 ft 8 in long at the same time of day? Assume both are on level ground. Express your answer in feet and inches.`, { type: 'length', value: '4 ft 8 in' }, steps(
      'Change to inches', raw`$$5(12) + 4 = 64$$ $$13(12) + 4 = 160$$ $$11(12) + 8 = 140$$`,
      'Set up a proportion', raw`The sun makes similar triangles, so height over shadow is the same: $$\frac{h}{140} = \frac{64}{160}$$`,
      'Solve', raw`$$h = 140(0.4) = 56$$ 56 inches is 4 ft 8 in.`)),
    q(raw`A person 5 feet 4 inches tall weighs 142 lbs. How much does a 6 foot 1 inch tall person weigh having the same stature? Round the answer to the nearest pound.`, number('211', { units: ['lbs', 'lb', 'pounds'] }), steps(
      'Find the scale', raw`In inches the heights are 64 and 73, so the scale is $\frac{73}{64}$.`,
      'Cube it for weight', raw`The same stature means a similar shape. Weight goes by volume, which is the cube of the scale: $$142 \cdot \left(\tfrac{73}{64}\right)^3 \approx 210.7$$`,
      'Round', raw`The answer is **211** pounds.`)),
    q(raw`In $\triangle ABC$, $AC = 12$, $AB = 15$ and $BC = 19$. Segment $AC$ is extended through $C$ to $Q$ such that $CQ = 23$. Segment $AB$ is extended 13 units through $B$ to $P$. To the nearest 100th of a unit, find the distance from $P$ to $Q$.`, number('133/3', { show: '44.33' }), steps(
      'Find the long sides', raw`$$AQ = 12 + 23 = 35$$ $$AP = 15 + 13 = 28$$`,
      'Look for similar triangles', raw`Both triangles have angle $A$. Compare short with short and long with long: $$\frac{AP}{AC} = \frac{28}{12} = \frac73$$ $$\frac{AQ}{AB} = \frac{35}{15} = \frac73$$ So triangle $APQ$ is similar to triangle $ACB$.`,
      'Find PQ', raw`$PQ$ matches $CB$: $$\tfrac73(19) = \tfrac{133}{3} \approx 44.33$$`)),
  ],
});
