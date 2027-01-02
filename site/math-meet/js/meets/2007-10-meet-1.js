// October 2007, Meet 1. See `older` in helpers.js.
import { raw, number, interval, pair, all, matrix, steps, q, older } from './helpers.js';

export default older('2007-10', 'October 2007', {
  'star-operations': [
    q(raw`If $A * B = 3A - 2^B$, find the value of $(6 * 4) * 2$.`, number('2'), steps(
      'Do the parentheses', raw`$$6 * 4 = 3(6) - 2^4 = 18 - 16 = 2$$`,
      'Use the rule again', raw`$$2 * 2 = 3(2) - 2^2 = 6 - 4 = 2$$`)),
    q(raw`If $C * D = 3C^2 - 4D$, find the sum of $C$ and $D$, if $C * D = D * C$, where $D$ and $C$ are not equal.`, number('-4/3'), steps(
      'Set them equal', raw`$$3C^2 - 4D = 3D^2 - 4C$$`,
      'Group and factor', raw`$$3(C^2 - D^2) + 4(C - D) = 0$$ $$(C - D)[3(C + D) + 4] = 0$$`,
      'Divide by C − D', raw`$C$ and $D$ are not equal, so $C - D$ is not 0. That leaves $$3(C + D) = -4$$ $$C + D = -\tfrac43$$`)),
    q(raw`After a discount of 20% of the original price $A$ of an item and then a 25% discount of that discounted price, a merchant raised the last discounted price by 40% because the item was selling so well. The item then sold for \$37.80. Find $A$.`, number('45', { show: '$45' }), steps(
      'Follow the price', raw`20% off leaves 80%, 25% off leaves 75%, and a 40% raise makes 140%: $$0.80(0.75)(1.40)A = 0.84A$$`,
      'Solve', raw`$$0.84A = 37.80$$ $$A = 45$$`,
      'Check', raw`\$45 goes to \$36, then \$27, then \$37.80.`)),
  ],
  inequalities: [
    q(raw`Find the smallest integer $x$, for which $$\frac{x + 2}{3} - \frac25(3x - 1) < \frac{4(2x + 1)}{15}$$`, number('1'), steps(
      'Clear the fractions', raw`Multiply everything by 15: $$5(x + 2) - 6(3x - 1) < 4(2x + 1)$$`,
      'Simplify', raw`$$5x + 10 - 18x + 6 < 8x + 4$$ $$16 - 13x < 8x + 4$$`,
      'Solve', raw`$$12 < 21x$$ $$x > \tfrac47$$ The smallest integer is **1**.`,
      'Check', raw`At $x = 1$: $1 - \frac45 = \frac15$, and $\frac15 < \frac45$. At $x = 0$: $\frac23 + \frac25$ is more than $\frac{4}{15}$.`)),
    q(raw`Find all values of $x$ such that $|3x - 5| \le 5x + 8$.`, interval('x ≥ -3/8'), steps(
      'Write both cases', raw`$$3x - 5 \le 5x + 8$$ $$-(3x - 5) \le 5x + 8$$`,
      'Solve them', raw`The first gives $-13 \le 2x$, so $x \ge -\frac{13}{2}$. The second gives $-3 \le 8x$, so $x \ge -\frac38$.`,
      'Keep what fits both', raw`$x \ge -\frac38$.`,
      'Check', raw`At $x = 0$: $5 \le 8$. At $x = -1$: $8 \le 3$ is false.`)),
    q(raw`Find all values of $x$, such that $x^2 - x - 12 > 0$ and $6x^2 - 47x + 80 < 0$.`, interval('4 < x < 16/3'), steps(
      'Solve the first', raw`$$(x - 4)(x + 3) > 0$$ So $x < -3$ or $x > 4$.`,
      'Solve the second', raw`$$(2x - 5)(3x - 16) < 0$$ So $\frac52 < x < \frac{16}{3}$.`,
      'Keep what fits both', raw`$$4 < x < \tfrac{16}{3}$$`,
      'Check', raw`At $x = 5$: $25 - 5 - 12 = 8$ is positive, and $150 - 235 + 80 = -5$ is negative.`)),
  ],
  matrices: [
    q(raw`Evaluate the following: $$2\begin{vmatrix} 7 & 9 \\ 5 & 7 \end{vmatrix} - \begin{vmatrix} 2 & 3 & 4 \\ 4 & 3 & 2 \\ -1 & 2 & -3 \end{vmatrix}$$`, number('-40'), steps(
      'Find the first part', raw`$$2(49 - 45) = 8$$`,
      'Expand the second', raw`Along the first row: $$2(-9 - 4) = -26$$ $$-3(-12 + 2) = 30$$ $$4(8 + 3) = 44$$ They add to 48.`,
      'Subtract', raw`$$8 - 48 = -40$$`)),
    q(raw`Simplify the following: $$\begin{bmatrix} 3 & 5 \\ 7 & 2 \end{bmatrix} + \begin{bmatrix} 2 & 5 & 3 \\ 5 & -1 & 6 \end{bmatrix} \begin{bmatrix} 3 & -2 \\ 2 & 3 \\ 3 & -2 \end{bmatrix}$$`, matrix('28, 10; 38, -23'), steps(
      'Multiply first', raw`$$2(3) + 5(2) + 3(3) = 25$$ $$2(-2) + 5(3) + 3(-2) = 5$$ $$5(3) - 1(2) + 6(3) = 31$$ $$5(-2) - 1(3) + 6(-2) = -25$$`,
      'Add the first matrix', raw`$$\begin{bmatrix} 3 + 25 & 5 + 5 \\ 7 + 31 & 2 - 25 \end{bmatrix} = \begin{bmatrix} 28 & 10 \\ 38 & -23 \end{bmatrix}$$`)),
    q(raw`Find the ordered triple $(x, y, z)$ such that $$\begin{aligned} 5x + 3y - 2z &= -1 \\ 3x + 2y + 3z &= 7 \\ 4x - y - 7z &= 2 \end{aligned}$$`, pair('3', '-4', '2'), steps(
      'Get y alone', raw`The third equation gives $y = 4x - 7z - 2$. Put it in the others: $$17x - 23z = 5$$ $$11x - 11z = 11$$`,
      'Solve for x and z', raw`The second one gives $x = z + 1$: $$17z + 17 - 23z = 5$$ $$-6z = -12$$ So $z = 2$ and $x = 3$.`,
      'Find y', raw`$$y = 12 - 14 - 2 = -4$$`,
      'Check', raw`$15 - 12 - 4 = -1$, and $9 - 8 + 6 = 7$.`)),
  ],
  'number-theory': [
    q(raw`Find the sum of all prime numbers between 40 and 65.`, number('304'), steps(
      'List the primes', raw`41, 43, 47, 53, 59 and 61.`,
      'Add', raw`Pair them up: $$41 + 59 = 100$$ $$47 + 53 = 100$$ $$43 + 61 = 104$$ The total is **304**.`)),
    q(raw`Find the product of the following in base 8: $624_8 \times 56_8$.`, number('44230', { units: ['(base 8)', 'base 8', 'base eight', '_8'] }), steps(
      'Change to base 10', raw`$$6(64) + 2(8) + 4 = 404$$ $$5(8) + 6 = 46$$`,
      'Multiply', raw`$$404 \cdot 46 = 18{,}584$$`,
      'Change back to base 8', raw`Divide by 8 again and again, and read the remainders from the bottom up: $$18584 = 8(2323) + 0$$ $$2323 = 8(290) + 3$$ $$290 = 8(36) + 2$$ $$36 = 8(4) + 4$$ The last quotient is 4, so the answer is $44230_8$.`)),
    q(raw`Find the least and greatest integers between 500 and 1000 which when divided by 6 have a remainder of 5 and when divided by 7 have a remainder of 6.`, all('503', '965'), steps(
      'Add 1', raw`Each remainder is one less than what we divide by. So one more than the number is a multiple of 6 and 7, which makes it a multiple of 42.`,
      'Find the multiples', raw`The first multiple of 42 over 500 is $42 \cdot 12 = 504$. The last one under 1000 is $42 \cdot 23 = 966$.`,
      'Take 1 away', raw`**503 and 965**.`,
      'Check', raw`$503 = 6(83) + 5$, and $503 = 7(71) + 6$.`)),
  ],
  similarity: [
    q(raw`The following shapes are similar. Find the sum of $A$, $B$, and $C$.`, number('26'), steps(
      'Find the scale', raw`12 matches 48: $$\tfrac{12}{48} = \tfrac14$$`,
      'Find each side', raw`$$A = \tfrac14(32) = 8$$ $$B = \tfrac14(28) = 7$$ $$C = \tfrac14(44) = 11$$`,
      'Add', raw`$$8 + 7 + 11 = 26$$`), { figure: 'o-2007-3' }),
    q(raw`In triangle $ABC$, $\overline{DC}$ bisects angle $ACB$. $BC = 36$, $AC = 39$ and $AB = 25$. Find the length of $\overline{AD}$.`, number('13'), steps(
      'Use the angle bisector rule', raw`An angle bisector cuts the other side in the same ratio as the two sides next to the angle: $$\frac{AD}{DB} = \frac{AC}{BC} = \frac{39}{36} = \frac{13}{12}$$`,
      'Split the side', raw`$AB$ is $13 + 12 = 25$ parts, and it is 25 long. So each part is 1, and $AD = 13$.`,
      'Check', raw`$DB = 12$, and $13 + 12 = 25$.`), { figure: 'o-2007-4' }),
    q(raw`The volumes of two similar square pyramids are 1280 and 14,580. The area of the base of the smaller pyramid is 64. Find the area of the base of the larger pyramid.`, number('324'), steps(
      'Find the scale', raw`Volume goes by the cube of the scale: $$\frac{14580}{1280} = \frac{729}{64}$$ The cube root is $\frac94$.`,
      'Square it for area', raw`$$64 \cdot \left(\tfrac94\right)^2 = 64 \cdot \tfrac{81}{16} = 324$$`)),
  ],
});
