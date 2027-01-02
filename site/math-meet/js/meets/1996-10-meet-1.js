// October 1996, Meet 1. See `older` in helpers.js.
import { raw, number, interval, expression, values, all, matrix, steps, q, review, older } from './helpers.js';

export default older('1996-10', 'October 1996', {
  'star-operations': [
    q(raw`If $x \otimes y = x + 2y$, find all values of $z$ such that $(z \otimes z) \otimes z = 35$.`, number('7'), steps(
      'Start inside the parentheses', raw`$$z \otimes z = z + 2z = 3z$$`,
      'Use the rule again', raw`Now $3z$ is the first number and $z$ is the second: $$3z \otimes z = 3z + 2z = 5z$$`,
      'Solve', raw`$$5z = 35$$ $$z = 7$$`,
      'Check', raw`$7 \otimes 7 = 21$, and $21 \otimes 7 = 21 + 14 = 35$.`)),
    q(raw`$a \wedge b = a^2 + b^2$ and $a * b = 2ab$. Find $x$ if $$\sqrt{(x \wedge 73) + (x * 73)} = 200$$`, values('127', '-273'), steps(
      'Use both rules', raw`$$(x^2 + 73^2) + 2(73)x$$ This is a perfect square: $(x + 73)^2$.`,
      'Take the square root', raw`The square root of a square is the absolute value: $$|x + 73| = 200$$`,
      'Solve both cases', raw`$$x + 73 = 200 \ \to\ x = 127$$ $$x + 73 = -200 \ \to\ x = -273$$`,
      'Check', raw`Both make $x + 73$ either 200 or $-200$, and the square of each is 40,000.`)),
    q(raw`25% of all wangdoodles are wipdizzles, and all wipdizzles are wangdoodles. 30% of all wangdoodles are wokfinkles, and all wokfinkles are wangdoodles. 60% of all wangdoodles are neither wipdizzles nor wokfinkles. What percentage of all wipdizzles are also wokfinkles?`, number('60', { units: ['%', ' percent'], show: '60%' }), steps(
      'Pick an easy total', raw`Say there are 100 wangdoodles. Then 25 are wipdizzles, 30 are wokfinkles, and 60 are neither.`,
      'Find how many are in at least one group', raw`$$100 - 60 = 40$$`,
      'Find how many are in both', raw`$25 + 30 = 55$ counts the ones in both groups twice: $$55 - 40 = 15$$`,
      'Write the percent', raw`15 of the 25 wipdizzles are wokfinkles: $$\tfrac{15}{25} = 60\%$$`,
      'Check', raw`10 are only wipdizzles, 15 are only wokfinkles, 15 are both and 60 are neither. They add to 100.`)),
  ],
  inequalities: [
    q(raw`Solve for $x$: $3x + 10 > 10x + 3$.`, interval('x < 1'), steps(
      'Get x on one side', raw`Subtract $3x$ and 3 from both sides: $$7 > 7x$$`,
      'Divide by 7', raw`7 is positive, so the sign stays: $1 > x$, which is $x < 1$.`,
      'Check', raw`At $x = 0$: $10 > 3$ is true. At $x = 2$: $16 > 23$ is false.`)),
    q(raw`Find all integer values of $x$ such that $|x - 3| < 2$.`, all('2', '3', '4'), steps(
      'Open the absolute value', raw`$$-2 < x - 3 < 2$$`,
      'Add 3 to every part', raw`$$1 < x < 5$$`,
      'List the integers', raw`1 and 5 are not included, so the integers are **2, 3 and 4**.`)),
    q(raw`Find all values of $x$ such that $$(x + 3)(x^2 - 4) > -12$$`, interval('-4 < x < 0 or x > 1'), steps(
      'Multiply and bring to one side', raw`$$x^3 + 3x^2 - 4x - 12 > -12$$ $$x^3 + 3x^2 - 4x > 0$$`,
      'Factor', raw`$$x(x^2 + 3x - 4) > 0$$ $$x(x + 4)(x - 1) > 0$$`,
      'Test the signs', raw`The signs can change at $-4$, 0 and 1. For large $x$ all three factors are positive. Going left, the signs take turns: $+$ for $x > 1$, $-$ for $0 < x < 1$, $+$ for $-4 < x < 0$, and $-$ for $x < -4$.`,
      'Write the answer and check', raw`$-4 < x < 0$ or $x > 1$. At $x = -1$: $2(-3) = -6$, and $-6 > -12$.`)),
  ],
  matrices: [
    q(raw`Find $x$ if $$\begin{vmatrix} x & 3 & 2 \\ 4 & 1 & 1 \\ 5 & 2 & 0 \end{vmatrix} = -11$$`, number('16'), steps(
      'Expand along the first row', raw`The signs go $+$, $-$, $+$: $$x(0 - 2)$$ $$-3(0 - 5)$$ $$+2(8 - 5)$$`,
      'Combine', raw`$$-2x + 15 + 6 = -11$$`,
      'Solve', raw`$$-2x = -32$$ $$x = 16$$`,
      'Check', raw`$-32 + 15 + 6 = -11$.`)),
    q(raw`If $w + x = 17$, $x + y = 24$ and $y + z = 29$, find the value of $w + z$.`, number('22'), steps(
      'Add the outside equations', raw`The first and third have $w$ and $z$ in them: $$w + x + y + z = 17 + 29 = 46$$`,
      'Take out the middle', raw`$x + y = 24$: $$w + z = 46 - 24 = 22$$`,
      'Check with numbers', raw`Let $x = 10$. Then $w = 7$, $y = 14$ and $z = 15$, and $7 + 15 = 22$.`)),
    q(raw`Find the quotient $A / B$ if $$A = \begin{bmatrix} 4 & 2 \\ 8 & 3 \end{bmatrix} \quad B = \begin{bmatrix} 3 & 5 \\ 3 & 6 \end{bmatrix}$$ $A / B$ means $A \times B^{-1}$.`, matrix('6, -14/3; 13, -31/3'), steps(
      'Find the inverse of B', raw`The determinant is $3(6) - 5(3) = 3$. Swap the 3 and the 6, change the signs of the other two, and divide by 3: $$B^{-1} = \tfrac13 \begin{bmatrix} 6 & -5 \\ -3 & 3 \end{bmatrix}$$`,
      'Multiply A by it', raw`Leave the $\frac13$ for last: $$4(6) + 2(-3) = 18$$ $$4(-5) + 2(3) = -14$$ $$8(6) + 3(-3) = 39$$ $$8(-5) + 3(3) = -31$$`,
      'Divide by 3', raw`$$\begin{bmatrix} 6 & -\frac{14}{3} \\[1ex] 13 & -\frac{31}{3} \end{bmatrix}$$`,
      'Check', raw`The quotient times $B$ should be $A$. In the top left: $6(3) - \frac{14}{3}(3) = 18 - 14 = 4$.`)),
  ],
  'number-theory': [
    q(raw`Find the exact value in base ten of $33_{\text{six}} + 22_{\text{six}}$.`, number('35'), steps(
      'Change each to base ten', raw`In base six the places are worth 6 and 1: $$33_{\text{six}} = 3(6) + 3 = 21$$ $$22_{\text{six}} = 2(6) + 2 = 14$$`,
      'Add', raw`$$21 + 14 = 35$$`,
      'Check', raw`$33 + 22 = 55$ in base six, with no carrying, and $5(6) + 5 = 35$.`)),
    q(raw`If Whosits have 96 legs and Whatsits have 28 legs, what is the smallest flock of Whosits and Whatsits Farmer Joe could have which has the same number of Whosit legs as Whatsit legs? Assume that his flock has at least one of each and give the total number of creatures in the flock.`, number('31', { units: ['creatures'] }), steps(
      'Find the smallest number of legs', raw`It is the LCM of 96 and 28. $96 = 2^5 \cdot 3$ and $28 = 2^2 \cdot 7$, so the LCM is $2^5 \cdot 3 \cdot 7 = 672$.`,
      'Count the creatures', raw`$$672 \div 96 = 7 \text{ Whosits}$$ $$672 \div 28 = 24 \text{ Whatsits}$$`,
      'Add', raw`$$7 + 24 = 31$$`)),
    q(raw`Find the smallest positive integer $x$, such that $x \equiv 1 \bmod 6$, $x \equiv 1 \bmod 7$, and $x \equiv 4 \bmod 5$.`, number('169'), steps(
      'Say what mod means', raw`$x \equiv 1 \bmod 6$ means that $x$ has a remainder of 1 when it is divided by 6.`,
      'Put the first two together', raw`$x - 1$ is a multiple of both 6 and 7, so it is a multiple of 42. That makes $x$ one of 1, 43, 85, 127, 169, …`,
      'Use the 5', raw`A remainder of 4 when divided by 5 means that it ends in 4 or 9. The first is **169**.`,
      'Check', raw`$$169 = 6(28) + 1$$ $$169 = 7(24) + 1$$ $$169 = 5(33) + 4$$`)),
  ],
  similarity: [
    q(raw`If $\triangle ABC \sim \triangle DEF$, $AB = 7$, $BC = 10$, and $DE = 6$, find the length of $\overline{EF}$.`, number('60/7', { show: '8 4/7' }), steps(
      'Match the sides', raw`The letters are in matching order. $AB$ goes with $DE$, and $BC$ goes with $EF$.`,
      'Set up a proportion', raw`$$\frac{EF}{10} = \frac67$$`,
      'Solve', raw`$$EF = \tfrac{60}{7} = 8\tfrac47$$`,
      'Check', raw`$DE$ is a little shorter than $AB$, so $EF$ should be a little shorter than 10, and it is.`)),
    q(raw`Triangles $CAT$, $DOG$, $PIG$, and $COW$ are all similar. $$\frac{CA}{DO} = \frac23, \quad \frac{DO}{CO} = \frac27, \quad \frac{CA}{PI} = \frac25$$ If the area of $PIG$ is 100, what is the area of $COW$?`, number('441'), steps(
      'Pick a length for CA', raw`Let $CA = 4$. Then $DO = 4 \cdot \frac32 = 6$, and $CO = 6 \cdot \frac72 = 21$. Also $PI = 4 \cdot \frac52 = 10$.`,
      'Compare COW and PIG', raw`$CO$ matches $PI$, so the ratio of the sides is $\frac{21}{10}$.`,
      'Square it for area', raw`$$100 \cdot \left(\tfrac{21}{10}\right)^2 = 100 \cdot \tfrac{441}{100} = 441$$`)),
    q(raw`In the figure, $\triangle ABC \sim \triangle ACD$ and $\angle ACD$ is a right angle. $BC = 6$ and $CD = 12$. Find the exact perimeter of the quadrilateral $ABCD$.`, expression('18 + 10√3'), steps(
      'Find the scale', raw`$BC$ matches $CD$, and $12 \div 6 = 2$. So triangle $ACD$ is twice as big as triangle $ABC$: $$AC = 2 \cdot AB$$ $$AD = 2 \cdot AC$$`,
      'Find AB', raw`The right angle at $C$ in the big triangle matches angle $B$ in the small one. Let $AB = x$, so $AC = 2x$: $$x^2 + 6^2 = (2x)^2$$ $$36 = 3x^2$$ $$x = \sqrt{12} = 2\sqrt3$$`,
      'Find AD', raw`$AC = 4\sqrt3$, so $AD = 8\sqrt3$.`,
      'Add the four sides', raw`$$2\sqrt3 + 6 + 12 + 8\sqrt3 = 18 + 10\sqrt3$$`,
      'Check', raw`In triangle $ACD$: $(4\sqrt3)^2 + 12^2 = 48 + 144 = 192$, and $(8\sqrt3)^2 = 192$.`), {
      figure: 'o-1996-5',
      ...review('wording', raw`It does not say that there is a right angle. The letters and the lengths 6 and 12 are printed in the wrong place, on top of question 1.`, raw`The question says that $\angle ACD$ is a right angle, and gives $BC = 6$ and $CD = 12$. The picture is redrawn.`, raw`Without the right angle there is not enough to find the other sides. The picture looks like it has one, and it gives the key's answer, $18 + 10\sqrt3$.`),
    }),
  ],
});
