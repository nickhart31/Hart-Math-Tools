// October 2005, Meet 1. See `older` in helpers.js.
import { raw, number, interval, pair, values, steps, q, review, older } from './helpers.js';

export default older('2005-10', 'October 2005', {
  'star-operations': [
    q(raw`A CD sells for \$12.95. There is a 5% sales tax that will be added. The CD goes on sale for 20% off. In this certain state, however, the state requires that the sales tax be applied to the original price of the item. What is the total cost, including tax, to the nearest cent, if it is sold at the 20% off sale?`, number('11.01', { show: '$11.01' }), steps(
      'Find the sale price', raw`20% off leaves 80%: $$12.95(0.80) = 10.36$$`,
      'Find the tax', raw`The tax is on the original price: $$12.95(0.05) = 0.6475$$`,
      'Add and round', raw`$$10.36 + 0.6475 = 11.0075$$ To the nearest cent that is **\$11.01**.`)),
    q(raw`If $a * b = b^2 - ab$ and $m \mathbin{\Delta} p = 2mp + m^2$, find the value of $(2 * 4) \mathbin{\Delta} (4 * 2)$.`, number('0'), steps(
      'Do each parentheses', raw`$$2 * 4 = 16 - 8 = 8$$ $$4 * 2 = 4 - 8 = -4$$`,
      'Use the other rule', raw`$$8 \mathbin{\Delta} (-4) = 2(8)(-4) + 64$$ $$= -64 + 64 = 0$$`)),
    q(raw`If $a * b = \dfrac{a + b}{2}$, and $a \,\#\, b = \dfrac{a - \frac12 b}{2}$, for what value of $a$ will $(a * b) \,\#\, b = 4$, no matter what $b$ is?`, number('16'), steps(
      'Put a * b in the second rule', raw`$$(a * b) - \tfrac12 b = \tfrac{a + b}{2} - \tfrac b2 = \tfrac a2$$ The $b$ cancels.`,
      'Divide by 2', raw`$$(a * b) \,\#\, b = \tfrac a4$$`,
      'Solve', raw`$$\tfrac a4 = 4$$ $$a = 16$$`,
      'Check with a number', raw`Let $b = 6$: $16 * 6 = 11$, and $(11 - 3) \div 2 = 4$.`),
    review('wording', raw`It asks for what values of $a$ and $b$. The key says $a = 16$ and $b$ is any number.`, raw`The question asks for what value of $a$ it works, no matter what $b$ is. The answer is 16.`, raw`“Any number” is hard to check when it is typed. The math is the same.`)),
  ],
  inequalities: [
    q(raw`Solve for $x$, if $|2x - 1| = |3x + 2|$.`, values('-3', '-1/5'), steps(
      'Write both cases', raw`The insides are equal or opposite: $$2x - 1 = 3x + 2$$ $$2x - 1 = -(3x + 2)$$`,
      'Solve them', raw`The first gives $x = -3$. The second gives $5x = -1$, so $x = -\frac15$.`,
      'Check', raw`For $-3$: $|-7| = |-7|$. For $-\frac15$: $\frac75$ and $\frac75$.`)),
    q(raw`Find all values of $x$, such that $x^3 - 2x < x^2$.`, interval('x < -1 or 0 < x < 2'), steps(
      'Bring to one side and factor', raw`$$x^3 - x^2 - 2x < 0$$ $$x(x - 2)(x + 1) < 0$$`,
      'Test the signs', raw`The signs can change at $-1$, 0 and 2. For $x > 2$ the product is positive. Going left it flips each time: negative for $0 < x < 2$, positive for $-1 < x < 0$, and negative for $x < -1$.`,
      'Write the answer and check', raw`$x < -1$ or $0 < x < 2$. At $x = 1$: $-1 < 1$. At $x = -2$: $-4 < 4$.`)),
    q(raw`For what values of $x$ is $x|x - 1| < x$?`, interval('x < 2, x ≠ 0'), steps(
      'When x is positive', raw`Dividing by $x$ keeps the sign: $$|x - 1| < 1$$ $$0 < x < 2$$`,
      'When x is negative', raw`Dividing by $x$ turns the sign around: $$|x - 1| > 1$$ Every negative $x$ is more than 1 away from 1, so they all work.`,
      'When x is 0', raw`$0 < 0$ is false, so 0 is out.`,
      'Put them together', raw`$x < 2$, but $x$ can't be 0.`)),
  ],
  matrices: [
    q(raw`Find all values of $x$, such that $$x \begin{vmatrix} x & 1 \\ 1 & 1 \end{vmatrix} = 6$$`, values('3', '-2'), steps(
      'Find the determinant', raw`$$x(1) - 1(1) = x - 1$$`,
      'Solve', raw`$$x(x - 1) = 6$$ $$x^2 - x - 6 = 0$$ $$(x - 3)(x + 2) = 0$$`,
      'Write the answer and check', raw`$x = 3$ or $x = -2$. $3(2) = 6$, and $-2(-3) = 6$.`)),
    q(raw`Find the sum of $x + y + z$ for the following system: $$\begin{aligned} 2x + y &= 8 \\ y + z &= 1 \\ x + 2z &= 6 \end{aligned}$$`, number('5'), steps(
      'Use one letter', raw`The first equation gives $y = 8 - 2x$. Put it in the second: $$z = 1 - (8 - 2x) = 2x - 7$$`,
      'Solve', raw`Put that in the third: $$x + 2(2x - 7) = 6$$ $$5x = 20$$ $$x = 4$$ So $y = 0$ and $z = 1$.`,
      'Add and check', raw`$4 + 0 + 1 = 5$. And $4 + 2(1) = 6$.`)),
    q(raw`If $$\begin{bmatrix} 2 & 3 & 1 \\ 0 & 1 & 2 \end{bmatrix} A = \begin{bmatrix} 1 & 2 & 4 \\ -2 & -1 & -1 \end{bmatrix}$$ and $$A = \begin{bmatrix} x + 1 & x & x + 1 \\ x & x + 1 & x + 1 \\ x - 1 & x - 1 & x - 1 \end{bmatrix}$$ find the numerical determinant of $A$.`, number('1'), steps(
      'Find x from one entry', raw`The top left entry is $$2(x + 1) + 3x + (x - 1) = 6x + 1$$ It has to be 1, so $x = 0$.`,
      'Write A', raw`$$A = \begin{bmatrix} 1 & 0 & 1 \\ 0 & 1 & 1 \\ -1 & -1 & -1 \end{bmatrix}$$`,
      'Find the determinant', raw`Expand along the first row: $$1(-1 + 1) - 0 + 1(0 + 1) = 1$$`,
      'Check another entry', raw`Row 2 times column 1: $0 + 0 + 2(-1) = -2$, which matches.`)),
  ],
  'number-theory': [
    q(raw`Find the sum of the prime numbers from 80 to 100.`, number('269'), steps(
      'List the odd numbers that could be prime', raw`Leave out multiples of 3 and 5: 83, 89, 91 and 97.`,
      'Test them', raw`$91 = 7 \cdot 13$. The others are prime.`,
      'Add', raw`$$83 + 89 + 97 = 269$$`)),
    q(raw`The GCF of $x$ and $y$ is 4. The LCM of $x$ and $y$ is 572. Find the smallest value of the sum of $x$ and $y$.`, number('96'), steps(
      'Write them with the GCF', raw`Let $x = 4m$ and $y = 4n$, where $m$ and $n$ have no common factor. Then the LCM is $4mn$: $$4mn = 572$$ $$mn = 143 = 11 \cdot 13$$`,
      'Find the choices', raw`$m$ and $n$ are 11 and 13, or 1 and 143. The sum is smaller when they are close together.`,
      'Add', raw`$$4(11) + 4(13) = 44 + 52 = 96$$`)),
    q(raw`In the following equation, $x$ and $y$ are digits in each of the base numbers. Neither $x$ nor $y$ equals zero. $$(xy)_5 = (y11)_4$$ Find the base 10 value of $x + y$.`, number('5'), steps(
      'Write each side in base 10', raw`$$5x + y = 16y + 4 + 1$$`,
      'Simplify', raw`$$5x = 15y + 5$$ $$x = 3y + 1$$`,
      'Use the digits', raw`In base 5 a digit is at most 4. So $y = 1$ and $x = 4$.`,
      'Add and check', raw`$4 + 1 = 5$. $41_5 = 21$, and $111_4 = 16 + 4 + 1 = 21$.`)),
  ],
  similarity: [
    q(raw`Triangle $ABC$ is magnified by a factor of 3 from point $A(1, 2)$ through points $B(0, 3)$ and $C(3, 5)$ so that the new triangle $ADE$ is similar to triangle $ABC$. Find the ordered pair for point $E$.`, pair('7', '11'), steps(
      'Match the points', raw`$A$ stays where it is. $B$ goes to $D$, and $C$ goes to $E$.`,
      'Find the steps from A to C', raw`From $(1, 2)$ to $(3, 5)$ is 2 across and 3 up.`,
      'Go 3 times as far', raw`That is 6 across and 9 up: $$(1 + 6, 2 + 9) = (7, 11)$$`),
    review('wording', raw`It says “magnified by a power of 3”.`, raw`It says “magnified by a factor of 3”.`, raw`A power of 3 could also be 9 or 27. The key's answer, $(7, 11)$, uses 3.`)),
    q(raw`$\triangle ABC \sim \triangle DAB$. If $AB = 6$ and $BC = 8$, find the length of segment $AD$.`, number('9/2', { show: '4.5' }), steps(
      'Match the sides', raw`The letters are in matching order. $AB$ goes with $DA$, and $BC$ goes with $AB$.`,
      'Set up a proportion', raw`$$\frac{DA}{AB} = \frac{AB}{BC}$$ $$\frac{DA}{6} = \frac68$$`,
      'Solve', raw`$$DA = \tfrac{36}{8} = 4.5$$`)),
    q(raw`A spherical balloon could be painted with exactly 2 cans of paint. The volume of the balloon is tripled. How many cans of paint are needed to cover this larger inflated balloon? Express your answer as a decimal to the nearest 1000th.`, number('4.1601676461', { show: '4.160', units: ['cans'] }), steps(
      'Find the scale', raw`Volume goes by the cube of the scale. The volume is 3 times as big, so the scale is $\sqrt[3]{3}$.`,
      'Square it for area', raw`Paint covers the surface: $$\left(\sqrt[3]{3}\right)^2 = \sqrt[3]{9} \approx 2.0801$$`,
      'Multiply', raw`$$2(2.0801) \approx 4.160$$`)),
  ],
});
