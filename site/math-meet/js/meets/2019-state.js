// State Meet 2019. See `state`, `p` and `s` in helpers.js.
import { raw, number, expression, values, steps, review, p, s, state } from './helpers.js';

const chain = (power, more) => raw`If $a = b^2 - c$, $b = \frac c2 + 1$ and $c = -${power} + ${more}$, find the value of $a + b$.`;
const gene = (who, they, number, wrong) => raw`${who} reduced $\sqrt{${number}}$ correctly to $a\sqrt b$. However, ${they} wrote ${they === 'she' ? 'her' : 'his'} answer ${wrong} as $b\sqrt a$. If $b\sqrt a = \sqrt c$, find $c$.`;
const fraction = (sum, change) => raw`The sum of the numerator and denominator of a certain fraction is ${sum}. If ${change}. Find the original fraction.`;
const acute = (a, b, what) => raw`For two acute angles $a$ and $b$, $\sin a = \cos b$. If $a = ${a}$ and $b = ${b}$, what is the value of $${what}$?`;
const together = ['Use the two angles', raw`The sine of an angle is the cosine of its complement, so $a + b = 90$.`];

export default state(2019, {
  individual: [
    [
      p('polynomials', raw`From what polynomial must $5x^3 - 2x^2 + 3x$ be subtracted in order to obtain $x^3 - 2$?`, expression('6x³ - 2x² + 3x - 2'), steps(
        'Undo the subtraction', raw`If $P - (5x^3 - 2x^2 + 3x) = x^3 - 2$, then add to get $P$ back.`,
        'Add', raw`$$(5x^3 - 2x^2 + 3x) + (x^3 - 2)$$ $$= 6x^3 - 2x^2 + 3x - 2$$`)),
      p('exponents', raw`Simplify: $$\frac{80 - 3[2^3 - (-4 - (-1)) + 3^2]}{-8 \div 4 \cdot 2}$$`, number('-5'), steps(
        'Work inside the brackets', raw`$-4 - (-1) = -3$: $$8 - (-3) + 9 = 20$$`,
        'Find the top', raw`$$80 - 3(20) = 20$$`,
        'Find the bottom', raw`Divide and multiply from left to right: $$-8 \div 4 \cdot 2 = -2 \cdot 2 = -4$$`,
        'Divide', raw`$$\frac{20}{-4} = -5$$`)),
      p('inequalities', raw`Find the sum of the integral solutions to $|x - 45| < 23$.`, number('2025'), steps(
        'Take off the bars', raw`$x$ is less than 23 away from 45: $$22 < x < 68$$`,
        'Count the integers', raw`From 23 to 67 there are 45 integers.`,
        'Use the average', raw`They are balanced around 45: $$45(45) = 2025$$`)),
    ],
    [
      p('coordinate', raw`A line crosses the $y$-axis at $(a + 2010, a + 2011)$. What is the value of $a$?`, number('-2010'), steps(
        'Use the y-axis', raw`Every point on the $y$-axis has $x = 0$: $$a + 2010 = 0$$ $$a = -2010$$`)),
      p('ratio', raw`Points $L$ and $U$ lie on the segment $KN$. $\frac{LK}{LN} = \frac41$ and $\frac{UN}{UK} = \frac53$. If the fully reduced ratio of the length of $LU$ to $KN$ is $p : q$, where $p$ and $q$ are relatively prime, what is the numerical value of $p + q$?`, number('57'), steps(
        'Pick an easy length', raw`The parts add to 5 and to 8, so let $KN = 40$.`,
        'Place the points', raw`$LK = \frac45(40) = 32$. $UK = \frac38(40) = 15$.`,
        'Find LU', raw`Both are measured from $K$: $$32 - 15 = 17$$ The ratio is $17 : 40$.`,
        'Add', raw`$$17 + 40 = 57$$`)),
      p('complex', raw`What is the maximum possible value of $\dfrac{|7 + 24i|}{|a + 4i|}$, where $a$ is a real number?`, number('25/4'), steps(
        'Find each size', raw`$$|7 + 24i| = \sqrt{49 + 576} = 25$$ $$|a + 4i| = \sqrt{a^2 + 16}$$`,
        'Make the bottom small', raw`The bottom is smallest when $a = 0$, and then it is 4: $$\tfrac{25}{4}$$`)),
    ],
    [
      p('circles', raw`Point $P$ is the center of the circle, $m\angle ABP = 30°$, $m\angle ACP = 20°$, and $m\angle BPC = x°$. Find the value of $x$.`, number('100', { units: ['degrees', '°'] }), steps(
        'Draw AP', raw`$PA$, $PB$ and $PC$ are radii, so triangles $PAB$ and $PAC$ are isosceles. That makes $\angle PAB = 30°$ and $\angle PAC = 20°$.`,
        'Add them', raw`$$\angle BAC = 30° + 20° = 50°$$`,
        'Use the center', raw`An angle at the center is twice the angle on the circle with the same arc: $$x = 2(50) = 100$$`), { figure: 's-2019-center' }),
      p('angles', raw`Given $\overline{QR} \parallel \overline{ST} \parallel \overline{VW}$, $m\angle PRQ = (8x + 14)°$, $m\angle UTW = (10y - 40)°$ and $m\angle TWN = (3x + y + 19)°$. Find $m\angle QRT - m\angle RTS$.`, number('-40', { units: ['degrees', '°'] }), steps(
        'Write two equations', raw`$\angle PRQ$ and $\angle UTW$ are equal, because the lines are parallel. $\angle UTW$ and $\angle TWN$ are on the same side between parallel lines, so they add to 180°: $$8x + 14 = 10y - 40$$ $$3x + 11y = 201$$`,
        'Solve', raw`The first is $4x - 5y = -27$. Solving both gives $x = 12$ and $y = 15$.`,
        'Find the angles', raw`$\angle PRQ = 110°$. $\angle QRT$ makes a line with it, so it is 70°. $\angle RTS$ matches $\angle PRQ$, so it is 110°.`,
        'Subtract', raw`$$70 - 110 = -40$$`), { figure: 's-2019-parallel' }),
      p('number-theory', raw`Let $N$ be the smallest positive integer which ends with the number 17, which is divisible by 17 and whose digits have a sum of 17. Find the product of the digits of $N$.`, number('105'), steps(
        'Split the number', raw`$N = 100k + 17$. Both $N$ and 17 are multiples of 17, so $k$ is too. The digits of 17 add to 8, so the digits of $k$ add to 9.`,
        'Try multiples of 17', raw`17, 34, 51, 68, 85, 102, 119, 136, 153. The first with digits that add to 9 is 153.`,
        'Multiply the digits', raw`$N = 15317$: $$1 \cdot 5 \cdot 3 \cdot 1 \cdot 7 = 105$$`)),
    ],
    [
      p('literal', raw`A math-magic trick using natural numbers is performed as follows: pick any number, add 5, multiply this answer by 6, subtract 15 from this new answer, divide this answer by 3, subtract the original number from this answer, then perform one final operation on this answer. What should the final operation be so that the result of this trick is always the original number? Write the operation and the number.`, { type: 'phrase', value: 'subtract 5', also: ['-5', '- 5', 'minus 5', 'subtract five', 'subtraction 5', 'subtract by 5', 'subtracting 5', 'take away 5', 'subtraction of 5', 'add -5'], help: 'Type an operation and a number, like multiply by 2.' }, steps(
        'Use a letter', raw`Start with $n$: $$n + 5$$ $$6n + 30$$ $$6n + 15$$ $$2n + 5$$ $$n + 5$$`,
        'Get back to n', raw`The last answer is always 5 more than the start, so **subtract 5**.`)),
      p('areas', raw`$RHOM$ is a rhombus whose diagonals meet at $B$, with $RH = x + 2$, $BH = x$ and $BO = x + 1$. Find the area of quadrilateral $RHOM$.`, number('24'), steps(
        'Find a right triangle', raw`The diagonals of a rhombus are perpendicular and cut each other in half. So triangle $RBH$ has legs $x$ and $x + 1$ and hypotenuse $x + 2$.`,
        'Solve', raw`$$x^2 + (x + 1)^2 = (x + 2)^2$$ $$x^2 - 2x - 3 = 0$$ $$(x - 3)(x + 1) = 0$$ A length is positive, so $x = 3$.`,
        'Find the area', raw`The diagonals are 6 and 8: $$\tfrac12(6)(8) = 24$$`), { figure: 's-2019-rhombus' }),
      p('exponents', raw`If $\dfrac{x^{a^2}}{x^{b^2}} = x^{28}$, $x > 1$ and $a + b = 4$, what is the value of $a - b$?`, number('7'), steps(
        'Subtract the exponents', raw`$$a^2 - b^2 = 28$$`,
        'Factor', raw`$$(a + b)(a - b) = 28$$ $$4(a - b) = 28$$ $$a - b = 7$$`)),
    ],
    [
      p('star-operations', raw`Let $*$ be defined by $a * b = ab - b^a$. Find the value of $4 * (2 * 3)$.`, number('-93'), steps(
        'Do the parentheses', raw`$$2 * 3 = 2(3) - 3^2 = -3$$`,
        'Do the other one', raw`$$4 * (-3) = 4(-3) - (-3)^4$$ $$= -12 - 81 = -93$$`),
      review('wording', raw`It starts "Let $a$ be defined as $a * b = ab - b^a$."`, raw`It starts "Let $*$ be defined by $a * b = ab - b^a$."`, raw`The problem defines the operation $*$, not $a$.`)),
      p('polynomials', raw`For all $x$, $x \neq 0$, and real numbers $a$, $b$, and $c$, $$\begin{aligned} & (ax + 3)(bx + 2) \\ & = 15x^2 + cx + 6 \end{aligned}$$ and $a + b = 16$. Find 2 possible values of $c$.`, { ...values('33', '47'), show: '33 and 47' }, steps(
        'Multiply out', raw`$$abx^2 + (2a + 3b)x + 6$$ So $ab = 15$ and $c = 2a + 3b$.`,
        'Find a and b', raw`They multiply to 15 and add to 16, so they are 15 and 1, in either order.`,
        'Find c', raw`$$2(15) + 3(1) = 33$$ $$2(1) + 3(15) = 47$$`)),
      p('similarity', raw`Pentagon $ABCDE$ is similar to pentagon $PTSRQ$. $AB = 20$, $BC = 24$, $CD = 18$, $DE = 25$, $AE = 22$, and $RS = 20$. Find the perimeter of pentagon $PTSRQ$.`, number('1090/9'), steps(
        'Match the sides', raw`The letters match in order, so $CD$ goes with $SR$. The scale is $\frac{20}{18} = \frac{10}{9}$.`,
        'Scale the perimeter', raw`$20 + 24 + 18 + 25 + 22 = 109$: $$\tfrac{10}{9}(109) = \tfrac{1090}{9} = 121\tfrac19$$`)),
    ],
    [
      p('angles', raw`Two sides of an isosceles triangle are 4 and 12. What is the perimeter of the triangle?`, number('28'), steps(
        'Find the third side', raw`It has to be 4 or 12. Sides of 4, 4 and 12 don't reach, since $4 + 4 < 12$. So it is 12.`,
        'Add', raw`$$4 + 12 + 12 = 28$$`)),
      p('conics', raw`The graph of $$\frac{(y - k)^2}{a^2} - \frac{(x - h)^2}{b^2} = 1$$ has asymptotes with equations $2x + 3y = -4$ and $2x - 3y = 8$. Find the value of $h - k$.`, number('3'), steps(
        'Find the center', raw`The asymptotes of a hyperbola cross at its center, $(h, k)$. Add the equations: $$4x = 4$$ $$x = 1$$ Then $3y = -6$ and $y = -2$.`,
        'Subtract', raw`$$1 - (-2) = 3$$`)),
      p('logs', raw`Find all values of $x$ for which $$\log_{13}(x^3 - 1) + \log_{\frac{1}{13}}(x - 1) = 1$$`, number('3'), steps(
        'Use the same base', raw`A log with base $\frac1{13}$ is the negative of the log with base 13: $$\log_{13}\frac{x^3 - 1}{x - 1} = 1$$`,
        'Undo the log', raw`$x^3 - 1 = (x - 1)(x^2 + x + 1)$: $$x^2 + x + 1 = 13$$ $$(x - 3)(x + 4) = 0$$`,
        'Pick the one that works', raw`$x - 1$ has to be positive, so $x = 3$.`)),
    ],
  ],
  relays: [
    [
      s('literal', chain('3^3', 23), '4', '2A^2', '2(4^2)', '32', steps(
        'Find c, then b', raw`$$c = -27 + 23 = -4$$ $$b = \tfrac{-4}{2} + 1 = -1$$`,
        'Find a', raw`$$a = (-1)^2 - (-4) = 5$$`,
        'Add', raw`$$5 + (-1) = 4$$`)),
      s('percent', raw`I have \$17 consisting of silver dollars and quarters. What is the value of my quarters in dollars, if I have 26 coins in all?`, '3', 'B + X + 2', '3 + 32 + 2', '37', steps(
        'Write an equation', raw`With $q$ quarters there are $26 - q$ silver dollars. In cents: $$25q + 100(26 - q) = 1700$$`,
        'Solve', raw`$$75q = 900$$ $$q = 12$$`,
        'Find their value', raw`12 quarters are worth \$3.`)),
      s('angles', raw`An angle's complement is 54° less than eight times the angle. What is the value of the angle's complement in degrees?`, '74', raw`\sqrt{\frac{32C}{X}}`, raw`\sqrt{\frac{32(74)}{37}}`, '8', steps(
        'Write an equation', raw`Call the angle $x$: $$90 - x = 8x - 54$$`,
        'Solve', raw`$$144 = 9x$$ $$x = 16$$`,
        'Find the complement', raw`$$90 - 16 = 74$$`)),
      s('logs', raw`If $\log_3 6 = x$, what is the value of $9^{2x - 1}$?`, '144', 'D - 2X', '144 - 2(8)', '128', steps(
        'Undo the log', raw`$$3^x = 6$$`,
        'Write it with powers of 3', raw`$$9^{2x - 1} = \frac{3^{4x}}{9} = \frac{(3^x)^4}{9}$$`,
        'Put in 6', raw`$$\frac{6^4}{9} = \frac{1296}{9} = 144$$`)),
      s('trig-identities', acute('4k - 22', '6k - 13', '10k'), '125', '(X - E)^2', '(128 - 125)^2', '9', steps(...together,
        'Solve', raw`$$10k - 35 = 90$$ $$10k = 125$$`)),
    ],
    [
      s('literal', chain('5^2', 19), '8', '13A + 1', '13(8) + 1', '105', steps(
        'Find c, then b', raw`$$c = -25 + 19 = -6$$ $$b = \tfrac{-6}{2} + 1 = -2$$`,
        'Find a', raw`$$a = (-2)^2 - (-6) = 10$$`,
        'Add', raw`$$10 + (-2) = 8$$`)),
      s('percent', raw`In my coin dish I have 90 coins consisting of only dimes and quarters. If there is \$18 in my coin dish, what is the value in dollars of all my quarters?`, '15', raw`\frac XB`, raw`\frac{105}{15}`, '7', steps(
        'Write an equation', raw`With $q$ quarters there are $90 - q$ dimes. In cents: $$25q + 10(90 - q) = 1800$$`,
        'Solve', raw`$$15q = 900$$ $$q = 60$$`,
        'Find their value', raw`60 quarters are worth \$15.`)),
      s('angles', raw`An angle's supplement is 36° more than seven times the angle. What is the measure of the angle?`, '18', '1000(C + X)', '1000(18 + 7)', '25000', steps(
        'Write an equation', raw`Call the angle $x$: $$180 - x = 7x + 36$$`,
        'Solve', raw`$$144 = 8x$$ $$x = 18$$`)),
      s('logs', raw`If $\log_3 10 = x$, what is the value of $27^{x + 1}$?`, '27000', raw`\frac{D - X}{400}`, raw`\frac{27000 - 25000}{400}`, '5', steps(
        'Undo the log', raw`$$3^x = 10$$`,
        'Write it with powers of 3', raw`$$27^{x + 1} = 27 \cdot 27^x = 27(3^x)^3$$`,
        'Put in 10', raw`$$27(10^3) = 27000$$`)),
      s('trig-identities', acute('7k - 21', '4k + 12', 'k'), '9', 'X^{(E - X)}', '5^4', '625', steps(...together,
        'Solve', raw`$$11k - 9 = 90$$ $$k = 9$$`)),
    ],
    [
      s('exponents', gene('Gena', 'she', 605, 'incorrectly'), '275', 'A - 19', '275 - 19', '256', steps(
        'Reduce it', raw`$605 = 121(5)$, so $\sqrt{605} = 11\sqrt5$. That makes $a = 11$ and $b = 5$.`,
        'Switch them', raw`$$5\sqrt{11} = \sqrt{25 \cdot 11} = \sqrt{275}$$ So $c = 275$.`)),
      s('algebraic-fractions', fraction(27, raw`4 is subtracted from the numerator and 5 is added to the denominator, the fraction will equal $\frac13$, when reduced`), '11/16', 'BX - 66', '176 - 66', '110', steps(
        'Write an equation', raw`Call the top $n$. Then the bottom is $27 - n$: $$\frac{n - 4}{32 - n} = \frac13$$`,
        'Solve', raw`$$3n - 12 = 32 - n$$ $$n = 11$$ The fraction is $\frac{11}{16}$.`,
        'Check', raw`$\frac{7}{21} = \frac13$.`)),
      s('trig-mechanics', raw`In triangle $ABC$, find $(BD)^2$. $\overline{BD} \perp \overline{AC}$ and $BC = 12$.`, '108', '(X - C)^5', '(110 - 108)^5', '32', steps(
        'Use the 30-60-90 triangle', raw`In triangle $BDC$ the hypotenuse is 12. The side across from 30° is half of it, so $DC = 6$.`,
        'Find BD squared', raw`$$BD^2 = 12^2 - 6^2 = 144 - 36 = 108$$`), { figure: 's-2019-triangle' }),
      s('functions', raw`The minimum value of the function $f(x) = 2x^2 - 8x + k$ is 24. Find the value of $k$.`, '32', raw`2\sqrt{DX}`, raw`2\sqrt{32(32)}`, '64', steps(
        'Find the vertex', raw`$$x = \frac{8}{2(2)} = 2$$`,
        'Use the minimum', raw`$$2(4) - 8(2) + k = 24$$ $$k = 32$$`)),
      s('matrices', raw`$$\begin{bmatrix} \frac x2 & 1 & 1 \\ 2 & 2 & 3 \end{bmatrix} \cdot \begin{bmatrix} 1 & 2 \\ 2 & 3 \\ 2 & -2 \end{bmatrix} = M$$ and $|M| = -16$. Solve for $x$.`, '2', raw`7\sqrt[E]{X}`, raw`7\sqrt{64}`, '56', steps(
        'Multiply', raw`$$M = \begin{bmatrix} \frac x2 + 4 & x + 1 \\ 12 & 4 \end{bmatrix}$$`,
        'Find the determinant', raw`$$4\left(\tfrac x2 + 4\right) - 12(x + 1) = -16$$`,
        'Solve', raw`$$-10x + 4 = -16$$ $$x = 2$$`)),
    ],
    [
      s('exponents', gene('Gene', 'he', 245, 'incorrectly'), '175', 'A - 15', '175 - 15', '160', steps(
        'Reduce it', raw`$245 = 49(5)$, so $\sqrt{245} = 7\sqrt5$. That makes $a = 7$ and $b = 5$.`,
        'Switch them', raw`$$5\sqrt7 = \sqrt{25 \cdot 7} = \sqrt{175}$$ So $c = 175$.`)),
      s('algebraic-fractions', fraction(47, raw`2 is subtracted from the denominator and 5 is added to the numerator, the fraction will equal $\frac23$, when reduced`), '15/32', 'BX', raw`\tfrac{15}{32}(160)`, '75', steps(
        'Write an equation', raw`Call the top $n$. Then the bottom is $47 - n$: $$\frac{n + 5}{45 - n} = \frac23$$`,
        'Solve', raw`$$3n + 15 = 90 - 2n$$ $$n = 15$$ The fraction is $\frac{15}{32}$.`,
        'Check', raw`$\frac{20}{30} = \frac23$.`)),
      s('trig-mechanics', raw`In $\triangle ABC$, $\overline{BD} \perp \overline{AC}$ and $BD = 6\sqrt3$. Find the perimeter of $\triangle ABC$.`, '36', raw`\left(\frac{X}{\sqrt C + 9}\right)^2`, raw`\left(\frac{75}{15}\right)^2`, '25', steps(
        'Find the angles', raw`$\angle ABD = 30°$, so $\angle A = 60°$. With $\angle C = 60°$, the whole triangle is equilateral.`,
        'Find a side', raw`In triangle $BDC$, $BD$ is $\sqrt3$ times $DC$. So $DC = 6$ and $BC = 12$.`,
        'Find the perimeter', raw`$$3(12) = 36$$`), { figure: 's-2019-triangle' }),
      s('functions', raw`The minimum value of the function $f(x) = 2x^2 + 8x + k$ is $-8$. What is the value of $k$?`, '0', 'D + X + 2', '0 + 25 + 2', '27', steps(
        'Find the vertex', raw`$$x = \frac{-8}{2(2)} = -2$$`,
        'Use the minimum', raw`$$2(4) + 8(-2) + k = -8$$ $$k = 0$$`)),
      s('matrices', raw`$$\begin{bmatrix} \frac x2 & 1 & 3 \\ -3 & 2 & 1 \end{bmatrix} \cdot \begin{bmatrix} 2 & 1 \\ 3 & 2 \\ -2 & 2 \end{bmatrix} = M$$ and $|M| = 23$. Solve for $x$.`, '4', raw`\left(\frac{X}{E - 1}\right)^4`, raw`\left(\frac{27}{3}\right)^4`, '6561', steps(
        'Multiply', raw`$$M = \begin{bmatrix} x - 3 & \frac x2 + 8 \\ -2 & 3 \end{bmatrix}$$`,
        'Find the determinant', raw`$$3(x - 3) + 2\left(\tfrac x2 + 8\right) = 23$$`,
        'Solve', raw`$$4x + 7 = 23$$ $$x = 4$$`)),
    ],
  ],
  team: [
    [
      p('exponents', raw`$\dfrac{(xy - z)(xy + z) + z^2}{yz^3}$ can be written in the form $x^Ay^Bz^C$. Find the value of $A + B - C$.`, number('6'), steps(
        'Simplify the top', raw`$$x^2y^2 - z^2 + z^2 = x^2y^2$$`,
        'Divide', raw`$$\frac{x^2y^2}{yz^3} = x^2y^1z^{-3}$$`,
        'Put them together', raw`$$2 + 1 - (-3) = 6$$`)),
      p('inequalities', raw`Find the sum of the negative integers which are in the solution set for the inequality $8 - \frac n3 > 1 - 2(3 + n)$.`, number('-28'), steps(
        'Clear the fraction', raw`$$24 - n > 3 - 18 - 6n$$`,
        'Solve', raw`$$5n > -39$$ $$n > -7.8$$`,
        'Add the negative integers', raw`From $-7$ to $-1$: $$-(1 + 2 + \cdots + 7) = -28$$`)),
      p('literal', raw`In a game the score is obtained by subtracting the number of incorrect answers from twice the number of correct answers. If Mark answered 40 questions and obtained a score of 50, how many questions did Mark answer correctly?`, number('30'), steps(
        'Write an equation', raw`With $c$ correct there are $40 - c$ incorrect: $$2c - (40 - c) = 50$$`,
        'Solve', raw`$$3c = 90$$ $$c = 30$$`)),
      p('percent', raw`The Islesford School District formed a committee of 15% parents, 45% teachers, 25% school and district administrators and the remaining 6 are students. How many more teachers were on the committee than school and district administrators?`, number('8'), steps(
        'Find the students\' percent', raw`$$100 - 15 - 45 - 25 = 15\%$$`,
        'Find the whole committee', raw`15% is 6 people, so the committee has $6 \div 0.15 = 40$.`,
        'Compare', raw`Teachers are 20% more of the committee: $$0.20(40) = 8$$`)),
      p('circles', raw`$\overline{PQ}$ is tangent to the circle at $Q$ and 6 units long. $RS = 2$, $PR = 3$, $ST = 4$, $QS = b$ and $SU = a$. Find the value of $4a - 2b$.`, number('21'), steps(
        'Use the tangent', raw`The tangent squared is the near part times the whole secant: $$6^2 = 3 \cdot PU$$ $$PU = 12$$`,
        'Find a', raw`$$a = 12 - 3 - 2 = 7$$`,
        'Use the two chords', raw`The parts of crossing chords have equal products: $$4b = 2(7)$$ $$b = 3.5$$`,
        'Put them together', raw`$$4(7) - 2(3.5) = 21$$`), { figure: 's-2019-chords' }),
      p('exponents', raw`How many distinct ordered pairs of positive integers $(x, y)$ satisfy $x^y = 2^{20}$?`, number('6'), steps(
        'See what x can be', raw`$x$ is a power of 2. If $x = 2^a$, then $ay = 20$.`,
        'Count the factors of 20', raw`1, 2, 4, 5, 10 and 20. Each one gives a pair, so there are **6**.`)),
      p('sequences', raw`The sum of the first $n$ positive integers is 150 less than the sum of the first $3n$ positive integers. What is the sum of the first $5n$ positive integers?`, number('465'), steps(
        'Write an equation', raw`$$\frac{3n(3n + 1)}{2} - \frac{n(n + 1)}{2} = 150$$`,
        'Solve', raw`$$4n^2 + n - 150 = 0$$ $$(n - 6)(4n + 25) = 0$$ $$n = 6$$`,
        'Add to 5n', raw`$$\frac{30(31)}{2} = 465$$`)),
      p('trig-identities', raw`Find the sum of all values of $x$, where $0° \le x < 360°$, for which $$\begin{aligned} & \sec^2 x + 2\cos x\sin x \\ & = 2 + \tan^2 x \end{aligned}$$`, number('270', { units: ['degrees', '°'] }), steps(
        'Use identities', raw`$\sec^2 x - \tan^2 x = 1$ and $2\cos x\sin x = \sin 2x$: $$1 + \sin 2x = 2$$ $$\sin 2x = 1$$`,
        'Find the angles', raw`$2x$ is 90° or 450°, so $x$ is 45° or 225°.`,
        'Add', raw`$$45° + 225° = 270°$$`)),
    ],
    [
      p('polynomials', raw`Express $$4(a^2 - 2b + 5) - 3(4a^2 + b - 7)$$ in terms of $b$, if $a = -2b$.`, expression('-32b² - 11b + 41'), steps(
        'Multiply out', raw`$$4a^2 - 8b + 20 - 12a^2 - 3b + 21$$ $$= -8a^2 - 11b + 41$$`,
        'Put in -2b', raw`$a^2 = 4b^2$: $$-32b^2 - 11b + 41$$`)),
      p('ratio', raw`In a large room, the ratio of 8th graders to 9th graders is 4 to 3. The ratio of 10th graders to 11th graders is 3 to 2. The ratio of 11th graders to 9th graders is 1 to 6. What is the ratio of 8th graders to 10th graders?`, { type: 'ratio', value: '16:3' }, steps(
        'Pick an easy number', raw`Let there be 2 11th graders. Then there are 3 10th graders and $6(2) = 12$ 9th graders.`,
        'Find the 8th graders', raw`$$\tfrac43(12) = 16$$`,
        'Write the ratio', raw`$16 : 3$`)),
      p('algebraic-fractions', raw`Solve for $x$, if $$\begin{aligned} & \frac{x^2 - 3x - 10}{x^2 + 3x - 28} \cdot \frac{x^2 + 8x + 7}{x^2 - x + 20} \\ & = 1 \end{aligned}$$`, { ...values('7/3', '10'), show: '7/3 and 10' }, steps(
        'Factor and cancel', raw`$$\frac{(x - 5)(x + 2)}{(x + 7)(x - 4)} \cdot \frac{(x + 7)(x + 1)}{x^2 - x + 20}$$ The $x + 7$ cancels.`,
        'Set the top equal to the bottom', raw`$$\begin{aligned} & x^3 - 2x^2 - 13x - 10 \\ & = x^3 - 5x^2 + 24x - 80 \end{aligned}$$`,
        'Solve', raw`$$3x^2 - 37x + 70 = 0$$ $$(3x - 7)(x - 10) = 0$$ $x = \frac73$ or $x = 10$. Neither makes a bottom 0.`)),
      p('probability', raw`There are 6 males and 4 females on a committee. 3 are chosen at random. What is the probability that 2 males and 1 female are the ones chosen?`, number('1/2'), steps(
        'Count all the groups', raw`3 from 10: $$\frac{10 \cdot 9 \cdot 8}{6} = 120$$`,
        'Count the good groups', raw`2 males from 6 is 15 ways, and 1 female from 4 is 4 ways: $15(4) = 60$.`,
        'Divide', raw`$$\tfrac{60}{120} = \tfrac12$$`)),
      p('areas', raw`A grain silo is built in the shape of a right-circular cylinder with two right-circular cones attached, one on the top and one on the bottom. The height of the cylinder is 10 ft. and the total height of the silo is 20 ft. The radius of the cylinder is 5 ft. Find the volume of the silo in cubic feet.`, expression('1000π/3'), steps(
        'Find the cylinder', raw`$$\pi(5^2)(10) = 250\pi$$`,
        'Find the cones', raw`The two cones share the other 10 feet of height. Together they hold $$\tfrac13\pi(5^2)(10) = \tfrac{250\pi}{3}$$`,
        'Add', raw`$$250\pi + \tfrac{250\pi}{3} = \tfrac{1000\pi}{3}$$`)),
      p('counting', raw`Find the number of ordered pairs $(a, b)$ of positive integers for which $2a + b \le 9$.`, number('16'), steps(
        'Go through each a', raw`$b$ can go from 1 to $9 - 2a$. For $a = 1$ that is 7 values, for 2 it is 5, for 3 it is 3, and for 4 it is 1.`,
        'Add', raw`$$7 + 5 + 3 + 1 = 16$$`)),
      p('areas', raw`Two congruent equilateral triangles, whose perimeters each equal 36, overlap to form a 6-pointed star. All six petals of the star are congruent. What is the area of the concave dodecagon?`, expression('48√3'), steps(
        'Find a small triangle', raw`Each big side is 12, and the other triangle cuts it into 3 equal parts of 4. So each petal is an equilateral triangle with side 4, and its area is $\frac{\sqrt3}{4}(16) = 4\sqrt3$.`,
        'Count the small triangles', raw`There are 6 petals, and the hexagon in the middle is 6 more of the same triangle: 12 in all.`,
        'Multiply', raw`$$12(4\sqrt3) = 48\sqrt3$$`), { figure: 's-2019-star' }),
      p('matrices', raw`Find all real values of $x$, such that $$\begin{vmatrix} x & 5 & x + 3 \\ 3 & x - 2 & 6 \\ -5 & -x & x - 3 \end{vmatrix} = -75$$`, number('4'), steps(
        'Expand along the top row', raw`$$x[(x - 2)(x - 3) + 6x]$$ $$- 5[3(x - 3) + 30]$$ $$+ (x + 3)[-3x + 5(x - 2)]$$`,
        'Simplify', raw`It is $x^3 + 3x^2 - 13x - 135$. Set it equal to $-75$: $$x^3 + 3x^2 - 13x - 60 = 0$$`,
        'Factor', raw`$x = 4$ works: $64 + 48 - 52 - 60 = 0$. Divide it out: $$(x - 4)(x^2 + 7x + 15) = 0$$`,
        'Check the other factor', raw`$49 - 60$ is negative, so it has no real roots. Only $x = 4$ works.`)),
    ],
  ],
});
