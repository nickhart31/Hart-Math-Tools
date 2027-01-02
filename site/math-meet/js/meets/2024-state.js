// State Meet 2024. See `state`, `p` and `s` in helpers.js.
import { raw, number, expression, pair, steps, drawn, p, s, state } from './helpers.js';

const squares = (area) => raw`$ABCD$ is a square, and $E$, $F$, $G$, $H$, $I$, $J$, $K$ and $L$ are midpoints of their segments. Find the area of $IJKL$, if the area of $ABCD$ is ${area} square units.`;
const nick = (hours) => raw`Nick has two part-time jobs that pay him by the hour. When he works twice as many hours at his day job as at his night job, his weekly pay is $\frac45$ of what he would earn if he reversed the number of hours worked at the two jobs. How many hours must Nick work at his day job to earn what he would earn in ${hours} hours at his night job?`;
const nextPrime = (n) => raw`Let $k(p_n)$ be the smallest prime number greater than $p_n$. If $p_1$, $p_2$ and $p_3$ are the distinct prime factors of ${n}, compute $$\begin{aligned} & k(p_1) + k(p_2) + k(p_3) \\ & - k(p_1 + p_2 + p_3) \end{aligned}$$`;
const polygon = (ratio) => raw`A triangle is inscribed in a circle. The ratio of the measures of the triangle's angles is $${ratio}$. The shortest side of the triangle is a side of a regular $n$-gon inscribed in the circle. Determine $n$.`;
const bisector = [
  'Find the midpoint and slope of ST', raw`The midpoint is $\left(\frac{5 - 3}{2}, \frac{14 + 2}{2}\right) = (1, 8)$. The slope is $\frac{14 - 2}{5 + 3} = \frac32$.`,
  'Write the perpendicular bisector', raw`Its slope is $-\frac23$, and it goes through $(1, 8)$: $$y - 8 = -\tfrac23(x - 1)$$ $$2x + 3y = 26$$`,
];
const pay = [
  'Compare the pay rates', raw`Let $d$ be the hourly pay by day and $n$ by night. Working 2 day hours for each night hour pays $2d + n$: $$2d + n = \tfrac45(2n + d)$$`,
  'Simplify', raw`$$10d + 5n = 8n + 4d$$ $$6d = 3n$$ $$n = 2d$$ The night job pays twice as much.`,
];

export default state(2024, {
  individual: [
    [
      p('matrices', raw`If $$\begin{bmatrix} 4 & 2 & -1 \\ 3 & 5 & -2 \end{bmatrix} \begin{bmatrix} 5 & 7 \\ -1 & 8 \\ 3 & -2 \end{bmatrix} = \begin{bmatrix} A & B \\ C & D \end{bmatrix}$$ find $AB - CD$.`, number('430'), steps(
        'Use row 1', raw`$$A = 4(5) + 2(-1) - 1(3) = 15$$ $$B = 4(7) + 2(8) - 1(-2) = 46$$`,
        'Use row 2', raw`$$C = 3(5) + 5(-1) - 2(3) = 4$$ $$D = 3(7) + 5(8) - 2(-2) = 65$$`,
        'Put them together', raw`$$15(46) - 4(65) = 690 - 260 = 430$$`)),
      p('exponents', raw`Find the number of ordered pairs of positive integers $(x, y)$ that satisfy the following equation: $x^y = 2^{64}$.`, number('7'), steps(
        'See what x can be', raw`$x$ has to be a power of 2. If $x = 2^a$, then $x^y = 2^{ay}$, so $ay = 64$.`,
        'Count the choices', raw`$a$ and $y$ are positive integers that multiply to 64. The factors of $64 = 2^6$ are 1, 2, 4, 8, 16, 32 and 64. That is **7** choices for $y$, and each one gives one $x$.`,
        'Check one', raw`$y = 16$ gives $x = 2^4 = 16$, and $16^{16} = 2^{64}$.`)),
      p('polynomials', raw`The zeros of a parabola in the form $y = ax^2 + bx + c$, where $a$, $b$ and $c$ are integers with no common factors and $a > 0$, are $-\frac53$ and $\frac72$. Find $a + b + c$.`, number('-40'), steps(
        'Turn the zeros into factors', raw`$x = -\frac53$ gives $3x + 5 = 0$. $x = \frac72$ gives $2x - 7 = 0$.`,
        'Multiply', raw`$$(3x + 5)(2x - 7)$$ $$= 6x^2 - 11x - 35$$ 6, 11 and 35 have no common factor.`,
        'Add', raw`$$6 - 11 - 35 = -40$$`,
        'Check', raw`$a + b + c$ is the value at $x = 1$: $(8)(-5) = -40$.`)),
    ],
    [
      p('areas', raw`What is the sum of the areas of the figures shown?`, number('289'), steps(
        'Find the area of the rhombus', raw`All four sides are 13. Half of the long diagonal is 12. Each small triangle is a right triangle with $5^2 + 12^2 = 13^2$, so the other diagonal is $2(5) = 10$: $$\tfrac12(24)(10) = 120$$`,
        'Find the area of the square', raw`The other figure has four sides of 13 and right angles: $$13^2 = 169$$`,
        'Add', raw`$$120 + 169 = 289$$`), { figure: 's-2024-areas' }),
      p('polynomials', raw`Simplify $(a + b)^3 - (a - b)^3$, leaving no parentheses in the answer.`, expression('6a^2b + 2b^3', { form: 'expanded', show: '6a²b + 2b³' }), steps(
        'Expand each cube', raw`$$a^3 + 3a^2b + 3ab^2 + b^3$$ $$a^3 - 3a^2b + 3ab^2 - b^3$$`,
        'Subtract', raw`$a^3$ and $3ab^2$ cancel. The others double: $$6a^2b + 2b^3$$`,
        'Check with numbers', raw`Let $a = 2$ and $b = 1$: $27 - 1 = 26$, and $6(4) + 2 = 26$.`)),
      p('functions', raw`If $f(x) = 3x$ and $g(x) = \dfrac1x - 3$, find the value of $[f^{-1}(g^{-1}(-1))]^{-1}$.`, number('6'), steps(
        'Find the inside first', raw`$g^{-1}(-1)$ is the $x$ that makes $g(x) = -1$: $$\tfrac1x - 3 = -1$$ $$\tfrac1x = 2$$ $$x = \tfrac12$$`,
        'Undo f', raw`$f$ multiplies by 3, so $f^{-1}$ divides by 3: $$f^{-1}\left(\tfrac12\right) = \tfrac16$$`,
        'Use the last exponent', raw`The $-1$ outside the brackets is a power, so flip the number: $$\left(\tfrac16\right)^{-1} = 6$$`)),
    ],
    [
      p('counting', raw`Let $A$ represent the number of combinations of three different integers selected from the set $$\{12, 13, 14, 15, 16, 17, 18, 19, 20\}$$ such that the sum of the integers is even. Find $A$.`, number('40'), steps(
        'Sort the numbers', raw`There are 5 even numbers and 4 odd numbers.`,
        'See when a sum is even', raw`Either all three are even, or two are odd and one is even.`,
        'Count each', raw`All even: ${'$'}{}_5C_3 = 10$. Two odd and one even: ${'$'}{}_4C_2 \cdot 5 = 6 \cdot 5 = 30$.`,
        'Add', raw`$$10 + 30 = 40$$`)),
      p('areas', raw`A right triangle and a square are arranged as shown. The square hides 80% of the triangle's area. When the layers are reversed, as shown in the right figure, only 15% of the square's area is visible. If the square measures 4 cm by 4 cm, what is the triangle's area?`, number('17', { units: ['cm^2', 'square cm'] }), steps(
        'Find the overlap', raw`15% of the square shows, so the triangle covers 85% of it: $$0.85(16) = 13.6$$`,
        'Use the triangle', raw`That same overlap is 80% of the triangle. Call its area $T$: $$0.80T = 13.6$$ $$T = 17$$`), { figure: 's-2024-overlap' }),
      p('logs', raw`Solve for $x$, if $\log_2\left[\log_3\left(\log_4 x^{3x}\right)\right] = 0$.`, number('2'), steps(
        'Undo the outside log', raw`$2^0 = 1$: $$\log_3\left(\log_4 x^{3x}\right) = 1$$`,
        'Undo the next two', raw`$$\log_4 x^{3x} = 3^1 = 3$$ $$x^{3x} = 4^3 = 64$$`,
        'Find x', raw`Try $x = 2$: $2^6 = 64$. For $x$ over 1, $x^{3x}$ keeps growing, so 2 is the only answer.`)),
    ],
    [
      p('probability', raw`The game of Yahtzee is played with five standard six-sided dice. A Yahtzee occurs when all five dice are rolled and all dice show the same number. What is the probability of rolling a Yahtzee on the first roll of all five dice?`, number('1/1296'), steps(
        'Roll the first die', raw`It can be anything.`,
        'Match it with the others', raw`Each of the other four has to show that same number, with probability $\frac16$: $$\left(\tfrac16\right)^4 = \tfrac{1}{1296}$$`)),
      p('exponents', raw`If $\sqrt{144} + \sqrt[3]{216}$ can be written either as $\sqrt a$ or $6\sqrt b$, find the value of $\dfrac{a}{4b}$.`, number('9'), steps(
        'Work out the sum', raw`$$12 + 6 = 18$$`,
        'Find a', raw`$$a = 18^2 = 324$$`,
        'Find b', raw`$6\sqrt b = 18$, so $\sqrt b = 3$ and $b = 9$.`,
        'Divide', raw`$$\frac{324}{4(9)} = \frac{324}{36} = 9$$`)),
      p('number-theory', raw`Peter has only pennies, Norma only nickels, Diane only dimes and Quincy only quarters. Peter and Norma have the same number of coins, and Diane and Quincy have the same number of coins. If $T$ is the total number of coins they all have, what is the smallest value of $T$ such that the sum of their money is \$4.87?`, number('56', { units: ['coins'] }), steps(
        'Write an equation', raw`Let Peter and Norma have $p$ coins each, and Diane and Quincy $d$ each. In cents: $$(1 + 5)p + (10 + 25)d = 487$$ $$6p + 35d = 487$$`,
        'Use as many big coins as possible', raw`That makes the fewest coins. The most $d$ could be is 13. Try it and go down: $$487 - 35(13) = 32$$ $$487 - 35(12) = 67$$ $$487 - 35(11) = 102$$ Only 102 is a multiple of 6, and $p = 17$.`,
        'Count the coins', raw`$$T = 2(17) + 2(11) = 56$$`,
        'Check', raw`$$6(17) + 35(11) = 487$$`)),
    ],
    [
      p('number-theory', raw`Let a two-digit number be called $A$. Reverse the digits to form a second two-digit number $B$. Find the largest value for $A$ such that $A:B = 4:7$.`, number('48'), steps(
        'Write both numbers with their digits', raw`$A = 10t + u$ and $B = 10u + t$: $$7(10t + u) = 4(10u + t)$$`,
        'Simplify', raw`$$70t + 7u = 40u + 4t$$ $$66t = 33u$$ $$u = 2t$$`,
        'Pick the largest', raw`$u$ is one digit, so $t$ is at most 4. That makes $A = 48$.`,
        'Check', raw`$\frac{48}{84} = \frac47$.`)),
      p('coordinate', raw`Triangle $ABC$ has vertices $A(0, -5)$, $B(-7, -6)$ and $C(-3, -2)$. Triangle $A''B''C''$ is the image of triangle $ABC$ after two transformations: (1) reflection over the $y$-axis, followed by (2) a 90° counterclockwise rotation about the origin. Let $M$ be the sum of all the $x$-coordinates, and $N$ the sum of all the $y$-coordinates, of the vertices of triangle $A''B''C''$. Find the value of $M + N$.`, number('23'), steps(
        'Reflect over the y-axis', raw`Change the sign of each $x$: $$(0, -5), \ (7, -6), \ (3, -2)$$`,
        'Turn 90° counterclockwise', raw`$(x, y)$ goes to $(-y, x)$: $$(5, 0), \ (6, 7), \ (2, 3)$$`,
        'Add', raw`$M = 5 + 6 + 2 = 13$ and $N = 0 + 7 + 3 = 10$. The sum is 23.`)),
      p('inequalities', raw`Find the sum of the solutions to the following equation: $$|x - 14| = 0.25|x - 21| + 2$$`, number('26'), steps(
        'When x is less than 14', raw`Both insides are negative: $$14 - x = 0.25(21 - x) + 2$$ $$6.75 = 0.75x$$ $$x = 9$$`,
        'When x is from 14 to 21', raw`Only the second is negative: $$x - 14 = 0.25(21 - x) + 2$$ $$1.25x = 21.25$$ $$x = 17$$`,
        'When x is more than 21', raw`$$x - 14 = 0.25(x - 21) + 2$$ $$0.75x = 10.75$$ That makes $x$ about 14.3, which is not more than 21. So there is nothing here.`,
        'Add and check', raw`$9 + 17 = 26$. For 9: $5 = 3 + 2$. For 17: $3 = 1 + 2$.`)),
    ],
    [
      p('sequences', raw`We are given the following sequence: **PROBLEMSOLVING PROBLEMSOLVING PROB…** (with no spaces). If the pattern continues, what letter will be in the 2024th position?`, { type: 'letter', value: 'S' }, steps(
        'Count the pattern', raw`PROBLEMSOLVING has 14 letters.`,
        'Divide', raw`$2024 = 14(144) + 8$. After 144 full patterns, we need the 8th letter.`,
        'Count to the 8th letter', raw`P, R, O, B, L, E, M, **S**.`)),
      p('areas', raw`Trapezoid $ABCD$ has side $BC$ parallel to side $AD$ as shown. $\overline{BE}$, which is parallel to $\overline{CD}$, creates a parallelogram and a triangle of equal areas. If $AD = 10$, find the length of $\overline{BC}$.`, number('10/3'), steps(
        'Name the lengths', raw`Let $BC = x$. $BCDE$ is a parallelogram, so $ED = x$ and $AE = 10 - x$.`,
        'Set the areas equal', raw`Both have the same height $h$: $$\tfrac12(10 - x)h = xh$$`,
        'Solve', raw`$$10 - x = 2x$$ $$x = \tfrac{10}{3}$$`), { figure: 's-2024-trapezoid' }),
      p('areas', raw`Find the area of the region bounded by the positive $x$-axis, the positive $y$-axis and the graph of $y = -3|x - 1| + 9$.`, number('21'), steps(
        'Find the corners', raw`At $x = 0$, $y = -3 + 9 = 6$. The top is at $(1, 9)$. The graph meets the $x$-axis when $|x - 1| = 3$, so $x = 4$.`,
        'Cut it at x = 1', raw`On the left is a trapezoid with sides 6 and 9 and width 1: $$\tfrac12(6 + 9)(1) = 7.5$$ On the right is a triangle with base 3 and height 9: $$\tfrac12(3)(9) = 13.5$$`,
        'Add', raw`$$7.5 + 13.5 = 21$$`)),
    ],
  ],
  relays: [
    [
      s('literal', raw`The sum of two positive integers is 4 times the smaller integer. The positive difference of their squares is 8 times the larger integer. What is the product of the two integers?`, '27', 'A / 3', '27 / 3', '9', steps(
        'Use the sum', raw`Let $a$ be the smaller and $b$ the larger: $$a + b = 4a$$ $$b = 3a$$`,
        'Use the squares', raw`$$b^2 - a^2 = 8b$$ $$9a^2 - a^2 = 8(3a)$$ $$8a^2 = 24a$$ $a$ is not 0, so $a = 3$ and $b = 9$.`,
        'Multiply', raw`$$3 \cdot 9 = 27$$`)),
      s('exponents', raw`The smallest integer greater than 1 that is a perfect square, a perfect cube, a perfect fourth power, a perfect fifth power and a perfect sixth power is $2^n$. Find $n$.`, '60', 'B - X', '60 - 9', '51', steps(
        'See what n has to be', raw`$2^n$ is a perfect square when $n$ is a multiple of 2, a perfect cube when $n$ is a multiple of 3, and so on.`,
        'Find the LCM', raw`$n$ has to be a multiple of 2, 3, 4, 5 and 6. The smallest is 60.`)),
      s('coordinate', raw`Point $P$ lies on the perpendicular bisector of segment $ST$. If $S$ has coordinates $(5, 14)$, $T$ has coordinates $(-3, 2)$, and $P$ has coordinates $\left(-\frac a2, a\right)$, what is the value of $a$?`, '13', raw`\frac{X + 1}{C}`, raw`\frac{51 + 1}{13}`, '4', steps(
        ...bisector, 'Put in P', raw`$$2\left(-\tfrac a2\right) + 3a = 26$$ $$2a = 26$$ $$a = 13$$`)),
      s('number-theory', nextPrime(2013), '6', 'DX', '6(4)', '24', steps(
        'Factor 2013', raw`$$2013 = 3 \cdot 11 \cdot 61$$`,
        'Find the next primes', raw`After 3 is 5, after 11 is 13, and after 61 is 67. Also $3 + 11 + 61 = 75$, and the next prime after 75 is 79.`,
        'Put them together', raw`$$5 + 13 + 67 - 79 = 6$$`)),
      s('conics', raw`Points $Q(10, 8)$ and $R(24, 10)$ are the endpoints of the diameter of the circle centered at $P$. Line $m$ is tangent to the circle at $S(12, 14)$. What is the $y$-intercept of line $m$?`, '2', 'X / E', '24 / 2', '12', steps(
        'Find the center', raw`It is the midpoint of $QR$: $(17, 9)$.`,
        'Find the slope of the radius', raw`From $(17, 9)$ to $(12, 14)$ the slope is $\frac{5}{-5} = -1$. A tangent is perpendicular to the radius, so its slope is 1.`,
        'Write the line', raw`$$y - 14 = 1(x - 12)$$ $$y = x + 2$$ The $y$-intercept is 2.`)),
    ],
    [
      s('literal', raw`The sum of two positive integers is 3 times the smaller integer. The positive difference of their squares is 6 times the larger integer. What is the product of the two integers?`, '32', 'A / 8', '32 / 8', '4', steps(
        'Use the sum', raw`Let $a$ be the smaller and $b$ the larger: $$a + b = 3a$$ $$b = 2a$$`,
        'Use the squares', raw`$$b^2 - a^2 = 6b$$ $$4a^2 - a^2 = 6(2a)$$ $$3a^2 = 12a$$ $a$ is not 0, so $a = 4$ and $b = 8$.`,
        'Multiply', raw`$$4 \cdot 8 = 32$$`)),
      s('exponents', raw`The smallest integer greater than 1 that is a perfect square, a perfect cube, a perfect fourth power and a perfect sixth power is $2^n$. Find $n$.`, '12', 'B - X', '12 - 4', '8', steps(
        'See what n has to be', raw`$2^n$ is a perfect square when $n$ is a multiple of 2, a perfect cube when $n$ is a multiple of 3, and so on.`,
        'Find the LCM', raw`$n$ has to be a multiple of 2, 3, 4 and 6. The smallest is 12.`)),
      s('coordinate', raw`Point $P$ lies on the perpendicular bisector of segment $ST$. If $S$ has coordinates $(5, 14)$, $T$ has coordinates $(-3, 2)$, and $P$ has coordinates $\left(a, \frac{3a}{2}\right)$, what is the value of $a$?`, '4', raw`\frac{C + 4}{X}`, raw`\frac{4 + 4}{8}`, '1', steps(
        ...bisector, 'Put in P', raw`$$2a + 3\left(\tfrac{3a}{2}\right) = 26$$ $$\tfrac{13a}{2} = 26$$ $$a = 4$$`)),
      s('number-theory', nextPrime(2037), '8', 'DX', '8(1)', '8', steps(
        'Factor 2037', raw`$$2037 = 3 \cdot 7 \cdot 97$$`,
        'Find the next primes', raw`After 3 is 5, after 7 is 11, and after 97 is 101. Also $3 + 7 + 97 = 107$, and the next prime after 107 is 109.`,
        'Put them together', raw`$$5 + 11 + 101 - 109 = 8$$`)),
      s('conics', raw`Points $Q(6, 8)$ and $R(20, 10)$ are the endpoints of the diameter of a circle centered at $P$. Line $m$ is tangent to the circle at $S(8, 14)$. What is the $y$-intercept of line $m$?`, '6', raw`\frac{E}{X + 2}`, raw`\frac{6}{8 + 2}`, '3/5', steps(
        'Find the center', raw`It is the midpoint of $QR$: $(13, 9)$.`,
        'Find the slope of the radius', raw`From $(13, 9)$ to $(8, 14)$ the slope is $\frac{5}{-5} = -1$. A tangent is perpendicular to the radius, so its slope is 1.`,
        'Write the line', raw`$$y - 14 = 1(x - 8)$$ $$y = x + 6$$ The $y$-intercept is 6.`)),
    ],
    [
      s('sequences', raw`If $\frac15$ and $\frac7{15}$ are the first and fifth terms of an arithmetic sequence, what is the sum of the second, third and fourth terms of the sequence?`, '1', '2A', '2(1)', '2', steps(
        'Find the middle term', raw`The third term is halfway between the first and the fifth: $$\tfrac12\left(\tfrac{3}{15} + \tfrac{7}{15}\right) = \tfrac{5}{15} = \tfrac13$$`,
        'Add the three terms', raw`The second and fourth are the same distance below and above it, so the sum is 3 times the middle: $$3 \cdot \tfrac13 = 1$$`)),
      s('ratio', nick(10), '20', 'B / X', '20 / 2', '10', steps(...pay, 'Find the day hours', raw`He needs twice as many day hours: $$2(10) = 20$$`)),
      s('areas', squares(12), '3', 'X - C', '10 - 3', '7', steps(
        'Go in one square', raw`Joining the midpoints of a square's sides makes a square with half the area. You can see it by folding the four corners in. So $EFGH$ has area 6.`,
        'Go in one more', raw`$IJKL$ joins the midpoints of $EFGH$, so its area is half of 6, which is 3.`), { figure: 's-2024-squares' }),
      s('sequences', raw`The arithmetic sequence $a_1, a_2, a_3, \ldots, a_n$ has a common difference of 9. If the first and last terms of the sequence are $-58$ and $77$, find the sum $a_1 + a_2 + a_3 + \cdots + a_n$.`, '152', raw`\frac{D}{X + 1}`, raw`\frac{152}{7 + 1}`, '19', steps(
        'Count the terms', raw`From $-58$ to 77 is 135, which is $135 \div 9 = 15$ steps. So there are 16 terms.`,
        'Add them in pairs', raw`The first and last add to 19, and so does each pair going in. There are 8 pairs: $$8(19) = 152$$`)),
      s('circles', polygon('5:12:13'), '6', raw`\frac{X - 1}{E}`, raw`\frac{19 - 1}{6}`, '3', steps(
        'Find the smallest angle', raw`The parts add to 30, and $180° \div 30 = 6°$ for each. The smallest angle is $5(6°) = 30°$.`,
        'Find its arc', raw`The arc across from an inscribed angle is twice the angle: 60°.`,
        'Count the sides', raw`The shortest side is across from the smallest angle, so it cuts off a 60° arc: $$360 \div 60 = 6$$`)),
    ],
    [
      s('sequences', raw`If $\frac45$ and $\frac8{15}$ are the first and fifth terms of an arithmetic sequence, what is the sum of the second, third and fourth terms of the sequence?`, '2', '2A', '2(2)', '4', steps(
        'Find the middle term', raw`The third term is halfway between the first and the fifth: $$\tfrac12\left(\tfrac{12}{15} + \tfrac{8}{15}\right) = \tfrac{10}{15} = \tfrac23$$`,
        'Add the three terms', raw`The second and fourth are the same distance above and below it, so the sum is 3 times the middle: $$3 \cdot \tfrac23 = 2$$`)),
      s('ratio', nick(12), '24', 'B / X', '24 / 4', '6', steps(...pay, 'Find the day hours', raw`He needs twice as many day hours: $$2(12) = 24$$`)),
      s('areas', squares(20), '5', 'X + C', '6 + 5', '11', steps(
        'Go in one square', raw`Joining the midpoints of a square's sides makes a square with half the area. You can see it by folding the four corners in. So $EFGH$ has area 10.`,
        'Go in one more', raw`$IJKL$ joins the midpoints of $EFGH$, so its area is half of 10, which is 5.`), { figure: 's-2024-squares' }),
      s('sequences', raw`The arithmetic sequence $a_1, a_2, a_3, \ldots, a_n$ has a common difference of 8. If the first and last terms of the sequence are $-56$ and $32$, find the sum $a_1 + a_2 + a_3 + \cdots + a_n$.`, '-144', raw`\frac{D}{X + 1}`, raw`\frac{-144}{11 + 1}`, '-12', steps(
        'Count the terms', raw`From $-56$ to 32 is 88, which is $88 \div 8 = 11$ steps. So there are 12 terms.`,
        'Add them in pairs', raw`The first and last add to $-24$, and so does each pair going in. There are 6 pairs: $$6(-24) = -144$$`)),
      s('circles', polygon('5:7:8'), '4', raw`\frac{X + 4}{E}`, raw`\frac{-12 + 4}{4}`, '-2', steps(
        'Find the smallest angle', raw`The parts add to 20, and $180° \div 20 = 9°$ for each. The smallest angle is $5(9°) = 45°$.`,
        'Find its arc', raw`The arc across from an inscribed angle is twice the angle: 90°.`,
        'Count the sides', raw`The shortest side is across from the smallest angle, so it cuts off a 90° arc: $$360 \div 90 = 4$$`)),
    ],
  ],
  team: [
    [
      p('sequences', raw`$a$, $b$, $c$, $d$ and $e$ represent the first five terms, in order, of a sequence. Each term beginning with $c$ is the sum of the previous two terms. If $a = e = 9$, find the value of $d$.`, number('3'), steps(
        'Write each term with b', raw`$$c = 9 + b$$ $$d = b + c = 9 + 2b$$ $$e = c + d = 18 + 3b$$`,
        'Use e = 9', raw`$$18 + 3b = 9$$ $$b = -3$$`,
        'Find d and check', raw`$d = 9 - 6 = 3$. The sequence is 9, $-3$, 6, 3, 9.`)),
      p('ratio', raw`In a game of tug-of-war, 3 boys pull with the same force as 4 girls. One adult pulls with the same force as 2 girls and 1 boy. If 1 adult and 2 girls are tugging against $n$ boys, how many boys are needed to balance the tug-of-war with no winner?`, number('4', { units: ['boys'] }), steps(
        'Change girls to boys', raw`4 girls pull like 3 boys, so 2 girls pull like 1.5 boys.`,
        'Change the adult to boys', raw`The adult pulls like 2 girls and 1 boy: $1.5 + 1 = 2.5$ boys.`,
        'Add', raw`The adult and 2 girls pull like $2.5 + 1.5 = 4$ boys.`)),
      p('areas', raw`If $x + y = 4$, what is the value of the perimeter of a square with side length $2x^2 + 4xy + 2y^2$?`, number('128'), steps(
        'Factor the side', raw`$$2(x^2 + 2xy + y^2) = 2(x + y)^2$$`,
        'Put in 4', raw`$$2(4)^2 = 32$$`,
        'Find the perimeter', raw`$$4(32) = 128$$`)),
      p('literal', raw`Art and Bob cross a lake with a single-seat kayak. Each can paddle at 7 mph and swim at 2 mph. They start together, one paddling and one swimming. Later, the kayaker anchors the kayak and starts swimming. When the swimmer reaches the kayak, he gets in and starts paddling. If the two arrive at their destination at the same time, what fractional part of the journey was the kayak anchored?`, number('5/9'), steps(
        'See where the kayak stops', raw`They go at the same speeds and arrive together, so each one paddles half of the way and swims half of the way. The kayak is anchored in the middle.`,
        'Pick an easy distance', raw`Let half of the way be 14 miles. Paddling it takes 2 hours and swimming it takes 7 hours. The whole trip takes 9 hours.`,
        'Find the anchored time', raw`Measure the journey by time. The kayak gets to the middle after 2 hours, and the swimmer after 7. So it is anchored for 5 of the 9 hours: $$\tfrac59$$`)),
      p('number-theory', raw`A positive integer is divided by 2, 3, 4 and 5, and the remainders are added together. Find the sum of the digits of the smallest integer that makes the sum as large as possible.`, number('14'), steps(
        'Find the largest remainders', raw`They are 1, 2, 3 and 4. Each is one less than what we divide by.`,
        'Add 1 to the integer', raw`Then it is a multiple of 2, 3, 4 and 5. The LCM is 60, so the smallest integer is 59.`,
        'Add the digits', raw`$$5 + 9 = 14$$`)),
      p('number-theory', raw`The numbers $220_b$, $251_b$ and $304_b$ represent three consecutive perfect squares in base $b$. Determine the value of $b$.`, number('8'), steps(
        'Write them in base 10', raw`$$2b^2 + 2b$$ $$2b^2 + 5b + 1$$ $$3b^2 + 4$$`,
        'Use the gaps', raw`The gaps between three squares in a row, such as 144, 169 and 196, differ by 2: $$(b^2 - 5b + 3) - (3b + 1) = 2$$`,
        'Solve', raw`$$b^2 - 8b = 0$$ $b$ is not 0, so $b = 8$.`,
        'Check', raw`The numbers are $128 + 16 = 144$, $128 + 40 + 1 = 169$ and $192 + 4 = 196$: $12^2$, $13^2$ and $14^2$.`)),
      p('areas', raw`These six puzzle pieces are put together in such a way to form a trapezoid. What is the trapezoid's perimeter? Two of the pieces are isosceles right triangles with legs of 13. The other four are 5-12-13 right triangles. Here a trapezoid is a shape with only two parallel sides.`, expression('34 + 26√2'), drawn('s-2024-puzzle', steps(
        'Put the pieces together', raw`All six have a side of 13, so match those sides. Two of the 5-12-13 triangles make a triangle with base 24. The other two make one with base 10. The two big pieces fit between them, with their right angles at the middle.`,
        'Find the sides', raw`The top is $5 + 5 = 10$ and the bottom is $12 + 12 = 24$. The slanted sides are the long sides of the isosceles triangles: $13\sqrt2$ each.`,
        'Add', raw`$$10 + 24 + 2(13\sqrt2) = 34 + 26\sqrt2$$`,
        'Check the area', raw`The pieces add to $169 + 120 = 289$. The trapezoid has height $5 + 12 = 17$, and $\frac12(10 + 24)(17) = 289$.`)), { figure: 's-2024-pieces' }),
      p('circles', raw`Two circles with radii of 25 and 16 are tangent externally. The two common external tangents touch the larger circle at $A$ and $B$ and the smaller circle at $C$ and $D$. The common internal tangent intersects the external tangents at $E$ and $F$. Find the length of $\overline{EF}$.`, number('40'), steps(
        'Find an outside tangent', raw`The centers are $25 + 16 = 41$ apart. The radii to $A$ and $C$ are parallel, and differ by 9. So $AC$ is a leg of a right triangle: $$AC = \sqrt{41^2 - 9^2} = 40$$`,
        'Use equal tangents', raw`Let the circles touch at $X$. Two tangents from the same point are equal, so $EA = EX$ and $EX = EC$. That makes $EX$ half of $AC$, which is 20.`,
        'Double it', raw`In the same way $FX = 20$: $$EF = 20 + 20 = 40$$`)),
    ],
    [
      p('counting', raw`In how many ways can we select two different integers from the set $\{12, 13, \ldots, 20\}$ such that their sum is even?`, number('16'), steps(
        'Sort the numbers', raw`There are 5 even numbers and 4 odd numbers.`,
        'See when a sum is even', raw`Both are even, or both are odd.`,
        'Count', raw`$$\tfrac{5 \cdot 4}{2} + \tfrac{4 \cdot 3}{2} = 10 + 6 = 16$$`)),
      p('number-theory', raw`For five consecutive integers, the sum of the even integers is 60. What is the value of the smallest odd integer?`, number('19'), steps(
        'See how many are even', raw`Five in a row have 2 or 3 even numbers.`,
        'Try 2 even numbers', raw`Two even numbers that are 2 apart and add to 60 would be 29 and 31, and those are odd. So it can't be 2.`,
        'Use 3 even numbers', raw`The middle one is $60 \div 3 = 20$, so they are 18, 20 and 22. The five integers are 18, 19, 20, 21 and 22, and the smallest odd one is **19**.`)),
      p('coordinate', raw`A right triangle in the coordinate plane has vertices at $A(1, 4)$, $B(5, -1)$ and $C(1, -1)$. The triangle is rotated 90° counterclockwise about the origin, reflected over the $y$-axis, and then translated 4 units right and 3 units down. What are the coordinates of the midpoint of the hypotenuse of the triangle after the transformations?`, pair('11/2', '0'), steps(
        'Find the midpoint first', raw`The right angle is at $C$, so the hypotenuse is $AB$. Its midpoint is $\left(3, \frac32\right)$. It moves along with the triangle.`,
        'Turn it', raw`$(x, y)$ goes to $(-y, x)$: $\left(-\frac32, 3\right)$.`,
        'Reflect and slide it', raw`Over the $y$-axis it is $\left(\frac32, 3\right)$. Then 4 right and 3 down: $$\left(\tfrac{11}{2}, 0\right)$$`)),
      p('areas', raw`The dimensions of a right rectangular prism are in an arithmetic progression, with the lateral edge greater than either base edge. The sum of the areas of the two bases is 5 ft², and the prism's volume is 10 ft³. Find the lateral area of the prism.`, number('28', { units: ['ft^2', 'square feet'] }), steps(
        'Find the height', raw`One base is $5 \div 2 = 2.5$. The height is $10 \div 2.5 = 4$, which is the lateral edge.`,
        'Find the base edges', raw`Let them be $a$ and $b$. In an arithmetic progression the middle one is the average of the others: $$b = \tfrac{a + 4}{2}$$ $$ab = 2.5$$ So $a(a + 4) = 5$, and $(a + 5)(a - 1) = 0$. That makes $a = 1$ and $b = 2.5$.`,
        'Find the lateral area', raw`It is the perimeter of the base times the height: $$2(1 + 2.5)(4) = 28$$`)),
      p('inequalities', raw`For how many integers will the square of the integer decreased by twice the integer produce a difference of less than 4?`, number('5'), steps(
        'Write it', raw`$$m^2 - 2m < 4$$`,
        'Complete the square', raw`$$(m - 1)^2 < 5$$`,
        'Count', raw`$m - 1$ can be $-2$, $-1$, 0, 1 or 2. So $m$ goes from $-1$ to 3, which is **5** integers.`)),
      p('number-theory', raw`How many positive integers between $2012_7$ and $3012_7$ are divisible by $20_7$?`, number('25'), steps(
        'Change to base 10', raw`The places in base 7 are 343, 49, 7 and 1: $$2012_7 = 686 + 7 + 2 = 695$$ $$3012_7 = 1029 + 7 + 2 = 1038$$ $$20_7 = 14$$`,
        'Find the first and last multiples', raw`$695 \div 14$ is a little more than 49, so the first is $14 \cdot 50$. $1038 \div 14$ is a little more than 74, so the last is $14 \cdot 74$.`,
        'Count', raw`$$74 - 50 + 1 = 25$$`)),
      p('conics', raw`A circle with equation $(x - h)^2 + (y - k)^2 = r^2$ contains the points $(-5, 12)$, $(9, 14)$ and $(3, -4)$. Find the value of $h + k + r$, where $r > 0$.`, number('19'), steps(
        'Set the distances equal', raw`The center $(h, k)$ is the same distance from all three points. For $(-5, 12)$ and $(9, 14)$: $$(h + 5)^2 + (k - 12)^2$$ $$= (h - 9)^2 + (k - 14)^2$$ The squares cancel, and it becomes $7h + k = 27$.`,
        'Do it again', raw`For $(9, 14)$ and $(3, -4)$ it becomes $h + 3k = 21$.`,
        'Solve', raw`$k = 27 - 7h$, so $h + 81 - 21h = 21$. That gives $h = 3$ and $k = 6$.`,
        'Find r and add', raw`From $(3, 6)$ to $(3, -4)$ is 10: $$3 + 6 + 10 = 19$$`)),
      p('trig-identities', raw`$$\begin{aligned} & \sin\tfrac{\pi}{7} + \sin\tfrac{4\pi}{7} + \sin\tfrac{7\pi}{7} \\ & + \sin\tfrac{10\pi}{7} + \sin\tfrac{13\pi}{7} + \sin\tfrac{16\pi}{7} \\ & = \sin A \end{aligned}$$ Find the least value of $A$, where $0 \le A < 2\pi$ radians.`, expression('2π/7'), steps(
        'Find the ones that cancel', raw`$\frac{13\pi}{7} = 2\pi - \frac{\pi}{7}$, so its sine is $-\sin\frac{\pi}{7}$. Those two cancel.`,
        'Find two more', raw`$\sin\frac{10\pi}{7} = -\sin\frac{3\pi}{7}$, and $\sin\frac{4\pi}{7} = \sin\frac{3\pi}{7}$. Those cancel too. And $\sin\pi = 0$.`,
        'See what is left', raw`$\frac{16\pi}{7} = 2\pi + \frac{2\pi}{7}$, so $$\sin\tfrac{16\pi}{7} = \sin\tfrac{2\pi}{7}$$`,
        'Pick the least angle', raw`$A$ could be $\frac{2\pi}{7}$ or $\frac{5\pi}{7}$. The least is $\frac{2\pi}{7}$.`)),
    ],
  ],
});
