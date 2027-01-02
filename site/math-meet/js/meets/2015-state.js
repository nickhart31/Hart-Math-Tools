// State Meet 2015. See `state`, `p` and `s` in helpers.js.
import { raw, number, expression, interval, all, values, steps, review, p, s, state } from './helpers.js';

const jar = (coin) => raw`A jar has $\$7$ in it, composed of nickels, dimes, quarters and half-dollars. There are twice as many dimes as quarters, five times as many nickels as quarters and three fewer half-dollars than dimes. How many ${coin} are in the jar?`;
const jarSteps = (...last) => steps(
  'Name the coins', raw`$q$ quarters, $2q$ dimes, $5q$ nickels and $2q - 3$ half-dollars.`,
  'Write an equation in cents', raw`$$25q + 20q + 25q + 50(2q - 3) = 700$$`,
  'Solve', raw`$$170q = 850$$ $$q = 5$$`, ...last);
const fewer = review('wording', 'It says three more half-dollars than dimes.', 'It says three fewer half-dollars than dimes.', raw`With three more, the number of quarters would be $\frac{55}{17}$. The worked solution uses three fewer, and that gives its answers: 5 quarters and 7 half-dollars.`);
const star = (b, c) => raw`The operation $*x, y*$ is defined as $*x, y* = x^3 - y^3$. If the two roots of $x^2 + ${b}x + ${c} = 0$ are $a$ and $b$ where $a < b$, find $*a, b*$.`;
const starSteps = (a, b, work) => steps(
  'Find the roots', raw`$$(x + ${a})(x + ${b}) = 0$$ $a$ is the smaller one: $a = -${a}$ and $b = -${b}$.`,
  'Use the rule', raw`$$(-${a})^3 - (-${b})^3$$ $$= ${work}$$`);
const polygon = (angle) => raw`The exterior angle of a regular polygon measures ${angle}°. How many diagonals does the polygon have? There is only one exterior angle at each vertex.`;
const polygonSteps = (angle, n) => steps(
  'Find the number of sides', raw`The exterior angles add to 360°: $$360 \div ${angle} = ${n}$$`,
  'Count the diagonals', raw`Each corner joins to $${n} - 3$ others, and each diagonal gets counted twice: $$\frac{${n}(${n - 3})}{2} = ${(n * (n - 3)) / 2}$$`);
const halfPower = (base, value) => raw`If $${base}^k = ${value}$, what is the value of $${base}^{\frac k2 + 1}$?`;
const halfSteps = (base, value, root) => steps(
  'Use the exponent rules', raw`$$${base}^{\frac k2 + 1} = \sqrt{${base}^k} \cdot ${base}$$`,
  'Put the value in', raw`$$\sqrt{${value}} \cdot ${base} = ${root}(${base}) = ${root * base}$$`);
const sumRoots = (b, c) => raw`If $p$ and $q$ are roots of the equation $x^2 - ${b}x + ${c} = 0$, then find $p^2q + pq^2$.`;
const sumSteps = (b, c) => steps(
  'Factor', raw`$$p^2q + pq^2 = pq(p + q)$$`,
  'Use the equation', raw`The roots add to ${b} and multiply to ${c}: $$${c}(${b}) = ${b * c}$$`);

export default state(2015, {
  individual: [
    [
      p('inequalities', raw`For real numbers $a$ and $b$, $|b| = 5$ and $a^2 = 36$. What is the least possible value of $a - b$?`, number('-11'), steps(
        'List the values', raw`$a = \pm6$ and $b = \pm5$.`,
        'Make it as small as you can', raw`Use the smallest $a$ and the largest $b$: $$-6 - 5 = -11$$`)),
      p('angles', raw`When $n$ is an integer greater than 2, the function $L(n)$ outputs the measure (in degrees) of one of the interior angles of a regular $n$-gon. The function $G(n)$ outputs the number of diagonals in a convex $n$-gon. If $(L \cdot G)(n) = 1800$, give the specific name for the polygon that satisfies these conditions.`, { type: 'phrase', value: 'heptagon', also: ['septagon', 'regular heptagon', 'regular septagon', 'a heptagon', 'a septagon'], help: 'Type the name of the polygon, like pentagon.' }, steps(
        'Write both functions', raw`$$L(n) = \frac{180(n - 2)}{n}$$ $$G(n) = \frac{n(n - 3)}{2}$$`,
        'Multiply them', raw`The $n$ cancels: $$90(n - 2)(n - 3) = 1800$$ $$(n - 2)(n - 3) = 20$$`,
        'Solve', raw`$5 \cdot 4 = 20$, so $n = 7$. A polygon with 7 sides is a **heptagon**. Some call it a septagon.`)),
      p('number-theory', raw`Let $k$ be the second smallest integer greater than one that is a perfect square, a perfect cube and a perfect fourth power. How many positive integral divisors does $k$ have?`, number('13'), steps(
        'Put the powers together', raw`The LCM of 2, 3 and 4 is 12, so $k$ is a perfect 12th power.`,
        'Find the second one', raw`The first is $2^{12}$ and the second is $k = 3^{12}$.`,
        'Count the divisors', raw`They are $3^0, 3^1, \ldots, 3^{12}$. That is 13.`)),
    ],
    [
      p('angles', raw`Two sides of a scalene triangle have lengths of 7 and 4. What is the sum of the possible integral lengths of the third side?`, number('38'), steps(
        'Use the triangle rule', raw`The third side is more than $7 - 4 = 3$ and less than $7 + 4 = 11$: from 4 to 10.`,
        'Use scalene', raw`All three sides are different, so it can't be 4 or 7.`,
        'Add', raw`$$5 + 6 + 8 + 9 + 10 = 38$$`)),
      p('algebraic-fractions', raw`Find the quotient when $1 - x^2$ is divided by $1 - x^{-2}$.`, expression('-x^2'), steps(
        'Rewrite the bottom', raw`$$1 - \frac{1}{x^2} = \frac{x^2 - 1}{x^2}$$`,
        'Flip and multiply', raw`$$(1 - x^2) \cdot \frac{x^2}{x^2 - 1}$$`,
        'Cancel', raw`$1 - x^2$ is $-1$ times $x^2 - 1$: $$-x^2$$`)),
      p('logs', raw`If $$\log_3(20x + 9) - \log_3(10x - 9) = \log_3(5x - 4)$$ find $x$.`, number('9/5'), steps(
        'Put the logs together', raw`$$\frac{20x + 9}{10x - 9} = 5x - 4$$`,
        'Write a quadratic', raw`$$20x + 9 = 50x^2 - 85x + 36$$ $$50x^2 - 105x + 27 = 0$$ $$(5x - 9)(10x - 3) = 0$$`,
        'Check', raw`$x = \frac{3}{10}$ makes $10x - 9$ negative, so it doesn't work. $x = \frac95$ does: $\log_3 45 - \log_3 9 = \log_3 5$.`)),
    ],
    [
      p('coordinate', raw`The points $(3, 4)$, $(5, -6)$ and $(11, m)$ are collinear. Find $m$.`, number('-36'), steps(
        'Find the slope', raw`$$\frac{-6 - 4}{5 - 3} = -5$$`,
        'Go to x = 11', raw`From $(5, -6)$ go 6 to the right: $$-6 + 6(-5) = -36$$`)),
      p('matrices', raw`For the system $$\begin{aligned} 2x - y + z &= 12 \\ 3x + 6y - z &= 2 \\ x + y + 6z &= 1 \end{aligned}$$ find the value of $x + y + z$.`, number('5/2'), steps(
        'Add all three', raw`$$6x + 6y + 6z = 15$$`,
        'Divide by 6', raw`$$x + y + z = \tfrac52$$`)),
      p('trig-mechanics', raw`Evaluate: $$\begin{vmatrix} \sin\frac{3\pi}{2} & \sin(2\pi) & \cos(4\pi) \\[1ex] \left(\sin\frac\pi3\right)^2 & \sec 0 & \cot\frac{3\pi}{4} \\[1ex] \cos\frac{9\pi}{2} & \tan\left(-\frac{5\pi}{4}\right) & \left(\csc\frac\pi4\right)^4 \end{vmatrix}$$`, number('-15/4'), steps(
        'Find each number', raw`$$\begin{vmatrix} -1 & 0 & 1 \\ \frac34 & 1 & -1 \\ 0 & -1 & 4 \end{vmatrix}$$`,
        'Go across the top row', raw`$$-1(4 - 1) + 1\left(-\tfrac34 - 0\right)$$`,
        'Add', raw`$$-3 - \tfrac34 = -\tfrac{15}{4}$$`)),
    ],
    [
      p('exponents', raw`If $3^3 \cdot 4^5 \cdot 6^4 = 12^P$, find $P$.`, number('7'), steps(
        'Split up the 6', raw`$$6^4 = 2^4 \cdot 3^4 = 4^2 \cdot 3^4$$`,
        'Put the powers together', raw`$$3^{3 + 4} \cdot 4^{5 + 2} = 3^7 \cdot 4^7 = 12^7$$`)),
      p('areas', raw`Pete has a box without a lid. The box has dimensions 12 units by 13 units by 5 units. He wants to paint the box, inside and out. Each can of paint covers 10 square units of surface. He can only buy whole cans of paint. How many cans of paint will Pete need to purchase to paint the box, if the lid would have covered the side with the largest area?`, number('82', { units: ['cans'] }), steps(
        'Find the area of the five sides', raw`The bottom is 12 by 13. The lid would be the same size: $$12(13) + 2(13)(5) + 2(12)(5)$$ $$= 156 + 130 + 120 = 406$$`,
        'Paint both inside and out', raw`$$2(406) = 812$$`,
        'Find the cans', raw`$812 \div 10 = 81.2$, so he needs **82**.`)),
      p('probability', raw`Three vertices are chosen randomly from the vertices of a cube. What is the probability that the three points chosen will make a non-right triangle?`, number('1/7'), steps(
        'Count all the triangles', raw`$$\binom83 = 56$$`,
        'Find the ones that are not right', raw`If two of the points share an edge, the triangle is a right triangle. So each side must be a diagonal of a face.`,
        'Count them', raw`Cut off one corner of the cube: the three corners next to it make one of these triangles. There are 8 corners, so there are 8.`,
        'Divide', raw`$$\tfrac{8}{56} = \tfrac17$$`)),
    ],
    [
      p('similarity', raw`The vertices of a 9 inch by 12 inch rectangular piece of paper are labeled $ABCD$ with $AB = 12$ inches. The paper is folded along a line segment $\overline{PQ}$ that is 2 inches from $\overline{AB}$ and parallel to $\overline{AB}$. After being folded, point $A$ is how many inches closer to point $C$?`, number('2', { units: ['inches', 'in'] }), steps(
        'Find the distance before', raw`$AC$ is a diagonal: $$\sqrt{9^2 + 12^2} = 15$$`,
        'Find the distance after', raw`The fold moves $A$ up $2(2) = 4$ inches, so the height left is 5: $$\sqrt{5^2 + 12^2} = 13$$`,
        'Subtract', raw`$$15 - 13 = 2$$`)),
      p('star-operations', raw`In the lawless land of Mathmania, math symbols mean different things. In Mathmania Arithmetic, $a - b$ means to multiply $a$ and $b$, $a + b$ means to divide $a$ by $b$, $a \times b$ means to subtract $a$ from $b$, and $a \div b$ means add $a$ to the square of $b$. Evaluate the following Mathmania Arithmetic expression: $$(((5 - 4) \div 5) + 3) \times 2$$`, number('-13'), steps(
        'Do 5 - 4', raw`Multiply: $5(4) = 20$.`,
        'Do 20 ÷ 5', raw`Add 20 to the square of 5: $$20 + 25 = 45$$`,
        'Do 45 + 3', raw`Divide: $45 \div 3 = 15$.`,
        'Do 15 × 2', raw`Subtract 15 from 2: $$2 - 15 = -13$$`)),
      p('conics', raw`The Whispering Chamber at the local science museum is the shape of an ellipse. If two students stand at the foci with their backs to each other, even a slight whisper from one student will be reflected to the other student's ear. The students are located 8 meters apart, each facing a wall one meter away. Find the length of the minor axis of the ellipse.`, number('6', { units: ['meters', 'm'] }), steps(
        'Find the major axis', raw`$1 + 8 + 1 = 10$, so $a = 5$.`,
        'Find c', raw`The foci are 8 apart, so $c = 4$.`,
        'Find b', raw`$$b^2 = a^2 - c^2 = 25 - 16 = 9$$ $$b = 3$$`,
        'Double it', raw`The minor axis is $2(3) = 6$.`)),
    ],
    [
      p('complex', raw`Simplify, where $i = \sqrt{-1}$: $$\frac{(2 - 5i)(3 + 7i) + (5 + 3i)(2 + 7i)}{3 + 4i}$$`, number('10'), steps(
        'Multiply each pair', raw`$$(2 - 5i)(3 + 7i) = 41 - i$$ $$(5 + 3i)(2 + 7i) = -11 + 41i$$`,
        'Add', raw`$$30 + 40i = 10(3 + 4i)$$`,
        'Divide', raw`$$\frac{10\cancel{(3 + 4i)}}{\cancel{3 + 4i}} = 10$$`)),
      p('exponents', raw`Find $X$, if $X > 0$ and $$X \cdot X \cdot X \cdot X = X + X + X + X$$`, expression('∛4', { help: 'You can type a cube root with a power, like 5^(1/3).' }), steps(
        'Write it with powers', raw`$$X^4 = 4X$$`,
        'Divide by X', raw`$X$ is not 0: $$X^3 = 4$$ $$X = \sqrt[3]4$$`)),
      p('circles', raw`Two circles are externally tangent to each other such that the diameter of Circle $F$ is one base of an isosceles trapezoid and the diameter of Circle $L$ is the other base, as shown in the figure. If the circumference of $F$ is twice the circumference of $L$ and the distance between their centers is $\dfrac1\pi$, what is the area of the trapezoid in terms of $\pi$?`, expression('1/π^2'), steps(
        'Name the radii', raw`Twice the circumference means twice the radius. Let them be $r$ and $2r$.`,
        'Use the distance between the centers', raw`The circles touch, so it is the sum of the radii: $$3r = \tfrac1\pi$$`,
        'Find the area', raw`The bases are $4r$ and $2r$, and the height is $3r$: $$\tfrac12(4r + 2r)(3r) = (3r)^2 = \frac{1}{\pi^2}$$`), { figure: 's-2015-circles' }),
    ],
  ],
  relays: [
    [
      s('matrices', raw`Find the value of $x$ for the system: $$\frac9x + \frac3y = 0$$ $$\frac3x + \frac5y = 3$$`, '-4', '-A', '-(-4)', '4', steps(
        'Use new letters', raw`Let $u = \frac1x$ and $v = \frac1y$: $$9u + 3v = 0$$ $$3u + 5v = 3$$`,
        'Solve', raw`The first gives $v = -3u$: $$3u - 15u = 3$$ $$u = -\tfrac14$$`,
        'Go back to x', raw`$$x = -4$$`)),
      s('ratio', raw`Nola has 83 candy bars. Pete has 34. How many candy bars should Nola give to Pete, so that Pete will then have four-fifths as many as Nola?`, '18', 'XB', '4(18)', '72', steps(
        'Write an equation', raw`If Nola gives $x$: $$34 + x = \tfrac45(83 - x)$$`,
        'Solve', raw`$$170 + 5x = 332 - 4x$$ $$9x = 162$$ $$x = 18$$`)),
      s('areas', raw`Given a triangle with side lengths of 9, 40 and 41, what is the area of the triangle?`, '180', '3X - C', '3(72) - 180', '36', steps(
        'Check for a right angle', raw`$$9^2 + 40^2 = 1681 = 41^2$$`,
        'Find the area', raw`The legs are 9 and 40: $$\tfrac12(9)(40) = 180$$`)),
      s('exponents', halfPower(7, 289), '119', 'D - 2X', '119 - 2(36)', '47', halfSteps(7, 289, 17)),
      s('polynomials', sumRoots(20, 10), '200', '(E - 4X)^2', '(200 - 188)^2', '144', sumSteps(20, 10),
        review('wording', raw`It says "the equation $x^2 - 20x + 10$," with no equals sign.`, raw`It says $x^2 - 20x + 10 = 0$.`, 'Only an equation has roots. The same question in the Green Relay has the "= 0".')),
    ],
    [
      s('matrices', raw`Find $y$, if $$\frac5x + \frac4y = -1$$ $$\frac2x - \frac1y = 10$$`, '-1/4', raw`\frac{-2}{A}`, raw`-2 \div \left(-\tfrac14\right)`, '8', steps(
        'Use new letters', raw`Let $u = \frac1x$ and $v = \frac1y$: $$5u + 4v = -1$$ $$2u - v = 10$$`,
        'Solve', raw`The second gives $u = \frac{v + 10}{2}$. Put it in the first and double: $$5v + 50 + 8v = -2$$ $$v = -4$$`,
        'Go back to y', raw`$$y = -\tfrac14$$`)),
      s('ratio', raw`Peter has 70 candy bars. Bob has 49. How many bars should Bob give Peter so that Peter will have two and a half times as many as Bob?`, '15', 'BX', '15(8)', '120', steps(
        'Write an equation', raw`If Bob gives $x$: $$70 + x = \tfrac52(49 - x)$$`,
        'Solve', raw`$$140 + 2x = 245 - 5x$$ $$7x = 105$$ $$x = 15$$`)),
      s('areas', raw`Given a triangle with side lengths of 20, 21 and 29, what is the area of the triangle?`, '210', raw`\frac{C}{X - 15}`, raw`\frac{210}{105}`, '2', steps(
        'Check for a right angle', raw`$$20^2 + 21^2 = 841 = 29^2$$`,
        'Find the area', raw`The legs are 20 and 21: $$\tfrac12(20)(21) = 210$$`)),
      s('exponents', halfPower(6, 256), '96', raw`\frac{3XD}{4}`, raw`\frac{3(2)(96)}{4}`, '144', halfSteps(6, 256, 16)),
      s('polynomials', sumRoots(16, 8), '128', raw`E\sqrt X`, '128(12)', '1536', sumSteps(16, 8)),
    ],
    [
      s('star-operations', star(5, 6), '-19', 'A - 1', '-19 - 1', '-20', starSteps(3, 2, '-27 + 8 = -19')),
      s('literal', jar('quarters'), '5', raw`\frac{-X}{B}`, raw`\frac{20}{5}`, '4', jarSteps(), fewer),
      s('angles', polygon(45), '20', 'XC', '4(20)', '80', polygonSteps(45, 8)),
      s('polynomials', raw`What is the constant term in the expansion of $$\left(x - \frac{2}{x^2}\right)^9$$`, '-672', raw`\frac{D + 32}{-X}`, raw`\frac{-640}{-80}`, '8', steps(
        'Find which term has no x', raw`With $k$ copies of the second part, the power of $x$ is $(9 - k) - 2k$. It is 0 when $k = 3$.`,
        'Find that term', raw`$$\binom93(-2)^3 = 84(-8) = -672$$`)),
      s('algebraic-fractions', raw`Find $2A - B$ given that $$\frac{A}{x - 3} + \frac{B}{x + 7} = \frac{3x + 41}{x^2 + 4x - 21}$$`, '12', '(E - X)^3', '(12 - 8)^3', '64', steps(
        'Clear the fractions', raw`$$A(x + 7) + B(x - 3) = 3x + 41$$`,
        'Put in x = 3', raw`$$10A = 50$$ $$A = 5$$`,
        'Put in x = -7', raw`$$-10B = 20$$ $$B = -2$$`,
        'Put them together', raw`$$2(5) + 2 = 12$$`)),
    ],
    [
      s('star-operations', star(7, 12), '-37', '-A', '-(-37)', '37', starSteps(4, 3, '-64 + 27 = -37')),
      s('literal', jar('half-dollars'), '7', raw`\frac{X + 5}{B}`, raw`\frac{42}{7}`, '6', jarSteps('Find the half-dollars', raw`$$2(5) - 3 = 7$$`), fewer),
      s('angles', polygon(36), '35', raw`\frac{X^3}{C + 1}`, raw`\frac{216}{36}`, '6', polygonSteps(36, 10)),
      s('polynomials', raw`What is the constant term in the expansion of $$\left(x^2 - \frac2x\right)^6$$`, '240', raw`\frac{D}{X + 6}`, raw`\frac{240}{12}`, '20', steps(
        'Find which term has no x', raw`With $k$ copies of the second part, the power of $x$ is $2(6 - k) - k$. It is 0 when $k = 4$.`,
        'Find that term', raw`$$\binom64(-2)^4 = 15(16) = 240$$`)),
      s('algebraic-fractions', raw`Find $3A + 2B$ given that $$\frac{A}{x + 3} + \frac{B}{x - 3} = \frac{5x + 3}{x^2 - 9}$$`, '12', '(X + E)^2', '(20 + 12)^2', '1024', steps(
        'Clear the fractions', raw`$$A(x - 3) + B(x + 3) = 5x + 3$$`,
        'Put in x = -3', raw`$$-6A = -12$$ $$A = 2$$`,
        'Put in x = 3', raw`$$6B = 18$$ $$B = 3$$`,
        'Put them together', raw`$$3(2) + 2(3) = 12$$`)),
    ],
  ],
  team: [
    [
      p('circles', raw`Three distinct points $A$, $B$ and $C$ lie on a circle. Chords $\overline{AC}$ and $\overline{BC}$ have the same length and minor arc $AC$ has a measure equal to three times the measure of $\angle ACB$. Find the measure of major arc $ABC$.`, number('225', { units: ['degrees', '°'] }), steps(
        'Name the arcs', raw`Let $\angle ACB = x$. Arc $AC$ is $3x$, and so is arc $BC$. Arc $AB$ is twice the angle that opens to it, $2x$.`,
        'Go around the circle', raw`$$3x + 3x + 2x = 360°$$ $$x = 45°$$`,
        'Find arc ABC', raw`It is arc $AB$ and arc $BC$: $$2x + 3x = 225°$$`)),
      p('percent', raw`Joanne's new salary is 40% higher than her old salary. She now gives weekly 10% of her new salary to charity. If the amount she now gives to charity is $\$168$, what was her old weekly salary?`, number('1200'), steps(
        'Find the new salary', raw`$$168 \div 0.1 = 1680$$`,
        'Find the old salary', raw`$$1.4x = 1680$$ $$x = 1200$$`)),
      p('trig-mechanics', raw`A triangle has interior angles of 45°, 60° and 75°. If the side opposite the 60° angle has a length of $4\sqrt6$, find the area of the triangle.`, expression('24 + 8√3'), steps(
        'Draw the altitude from the 75° angle', raw`It makes a 45-45-90 triangle with hypotenuse $4\sqrt6$, and a 30-60-90 triangle.`,
        'Find the parts', raw`$$\frac{4\sqrt6}{\sqrt2} = 4\sqrt3$$ That is the altitude, and one part of the base. The other part is $\frac{4\sqrt3}{\sqrt3} = 4$.`,
        'Find the area', raw`$$\tfrac12(4 + 4\sqrt3)(4\sqrt3)$$ $$= 8\sqrt3 + 24$$`)),
      p('polynomials', raw`Find all values of $x$ such that $$6x^4 + 17x^3 - 36x^2 - 57x + 70 = 0$$`, values('1', '-2', '5/3', '-7/2'), steps(
        'Try x = 1', raw`The numbers add to 0, so it works. Divide: $$6x^3 + 23x^2 - 13x - 70 = 0$$`,
        'Try x = -2', raw`$-48 + 92 + 26 - 70 = 0$, so it works. Divide: $$6x^2 + 11x - 35 = 0$$`,
        'Factor the rest', raw`$$(3x - 5)(2x + 7) = 0$$ $$x = \tfrac53 \text{ or } -\tfrac72$$`)),
      p('angles', raw`A convex decagon has interior angles with integer degree values. At least nine of the interior angles have the same measure. The last angle may or may not have the same measure. What is the smallest possible degree measure of each of the nine congruent angles?`, number('141', { units: ['degrees', '°'] }), steps(
        'Add all the angles', raw`$$8(180°) = 1440°$$`,
        'Make the last angle large', raw`In a convex polygon it is less than 180°. So the nine others add to more than $1440 - 180 = 1260$.`,
        'Divide', raw`$1260 \div 9 = 140$, so each one is more than 140°. The smallest is **141°**, and then the last angle is 171°.`)),
      p('sequences', raw`A sequence is defined as $a_1 = 7$, $a_2 = 8$, $a_3 = 9$ and for $n > 3$, $$a_n = a_{n - 1} - a_{n - 2} + a_{n - 3}$$ Find the value of $a_{2015}$.`, number('9'), steps(
        'Write some terms', raw`7, 8, 9, 8, 7, 8, 9, 8, 7, ...`,
        'Use the pattern', raw`It repeats every 4 terms. $2015 = 4(503) + 3$, so it is the same as the third term, **9**.`)),
      p('functions', raw`Suppose $f(x)$ is a real-valued function, such that $$5f\left(\frac1x\right) + \frac{f(2x)}{x^2} = x$$ for $x \ne 0$. Find $f(1)$.`, number('3/14'), steps(
        'Put in x = 1', raw`$$5f(1) + f(2) = 1$$`,
        'Put in x = 1/2', raw`$$5f(2) + 4f(1) = \tfrac12$$`,
        'Solve', raw`Take 5 times the first, and subtract the second: $$21f(1) = \tfrac92$$ $$f(1) = \tfrac{3}{14}$$`)),
      p('inequalities', raw`Find all values of $x$ such that $$\frac{2}{2x + 3} \le \frac{5}{5 - x}$$ and $6x^2 + 5x - 50 \le 0$.`, interval('-10/3 ≤ x < -3/2 or -5/12 ≤ x ≤ 5/2'), steps(
        'Solve the second one', raw`$$(2x - 5)(3x + 10) \le 0$$ $$-\tfrac{10}{3} \le x \le \tfrac52$$`,
        'Find the important numbers for the first', raw`The bottoms are 0 at $-\frac32$ and 5. The sides are equal when $10 - 2x = 10x + 15$, so $x = -\frac{5}{12}$.`,
        'Test each part', raw`$x = -2$: $-2 \le \frac57$ is true. $x = -1$: $2 \le \frac56$ is false. $x = 0$: $\frac23 \le 1$ is true.`,
        'Use both', raw`$$-\tfrac{10}{3} \le x < -\tfrac32$$ $$-\tfrac{5}{12} \le x \le \tfrac52$$`)),
    ],
    [
      p('exponents', raw`Given that $5^2 \cdot 3^8 = x^y$, where both $x$ and $y$ are positive integers, find the smallest possible value for $x + y$.`, number('407'), steps(
        'Write it as one power', raw`2 and 8 are both multiples of 2, and nothing larger: $$5^2 \cdot 3^8 = (5 \cdot 3^4)^2 = 405^2$$`,
        'Add', raw`$$405 + 2 = 407$$ The only other way is $y = 1$, and that makes $x$ much larger.`)),
      p('counting', raw`Five couples at a prom stand in a line to have a group picture taken by a photographer. How many distinguishable arrangements for the picture are possible, if each couple stays together?`, number('3840'), steps(
        'Line up the couples', raw`$$5! = 120$$`,
        'Line up the two in each couple', raw`$$2^5 = 32$$`,
        'Multiply', raw`$$120(32) = 3840$$`)),
      p('algebraic-fractions', raw`Find all values of $x$ such that $$\frac{4x + 1}{x + 1} - \frac{6x - 7}{x + 3} = \frac{x - 2}{5x + 5}$$`, all('7', '-8/11'), steps(
        'Clear the fractions', raw`Multiply by $5(x + 1)(x + 3)$: $$\begin{aligned} & 5(4x + 1)(x + 3) \\ & - 5(6x - 7)(x + 1) \\ & = (x - 2)(x + 3) \end{aligned}$$`,
        'Multiply it out', raw`$$-10x^2 + 70x + 50$$ $$= x^2 + x - 6$$ $$11x^2 - 69x - 56 = 0$$`,
        'Factor', raw`$$(11x + 8)(x - 7) = 0$$ $$x = 7 \text{ or } -\tfrac{8}{11}$$`)),
      p('counting', raw`Express $\sqrt{10!}$ in simplest form as $a!\sqrt b$.`, expression('6!√7', { help: 'Type it like 5!√3 or 5!sqrt(3).' }), steps(
        'Look for a square of a factorial', raw`$$10! = 6! \cdot 7 \cdot 8 \cdot 9 \cdot 10$$ $$8 \cdot 9 \cdot 10 = 720 = 6!$$`,
        'Take the square root', raw`$$\sqrt{6! \cdot 6! \cdot 7} = 6!\sqrt7$$`)),
      p('number-theory', raw`If $0 < x < 1$, and the value of $\dfrac{2015}{x}$ is an integer, what is the least possible value of this integer?`, number('2016'), steps(
        'Compare with 2015', raw`Dividing by a number between 0 and 1 makes it larger. So the integer is more than 2015.`,
        'Check the next one', raw`2016 works, with $x = \frac{2015}{2016}$.`)),
      p('sequences', raw`The terms $1$, $\sin\theta$, $\cos^2\theta$, $-\dfrac{\sqrt2}{4}$ form a geometric sequence, in that order. Give the value of $\sec^2\theta - |\tan\theta|$.`, number('1'), steps(
        'Find the ratio', raw`From 1 to $\sin\theta$, the ratio is $\sin\theta$. So the third term is $\sin^2\theta$: $$\sin^2\theta = \cos^2\theta$$`,
        'Use sin² + cos² = 1', raw`Both are $\frac12$. So $\sec^2\theta = 2$ and $|\tan\theta| = 1$.`,
        'Subtract', raw`$$2 - 1 = 1$$`,
        'Check the last term', raw`$\sin\theta = -\frac{\sqrt2}{2}$, and its cube is $-\frac{\sqrt2}{4}$.`)),
      p('circles', raw`The hour hand and minute hand of a certain clock are each 6 inches long. Over time, the outer tips of the hands sweep out a circle. Find the exact area of the smaller sector formed by the hands at 8:21.`, expression('249π/20'), steps(
        'Find the minute hand', raw`It goes 6° each minute: $$21(6) = 126°$$`,
        'Find the hour hand', raw`It goes 30° each hour, and half a degree each minute: $$8(30) + \tfrac{21}{2} = 250.5°$$`,
        'Find the angle between them', raw`$$250.5 - 126 = 124.5°$$`,
        'Find the area', raw`$$\tfrac{124.5}{360}(36\pi) = \tfrac{249\pi}{20}$$`)),
      p('similarity', raw`In right triangle $ABC$, $\overline{BD}$ is perpendicular to $\overline{AC}$. $AB = 8$ and $DC = 12$. Find the perimeter of $\triangle ABC$.`, expression('24 + 8√3'), steps(
        'Use similar triangles', raw`Let $AD = x$. Triangles $ABD$ and $ACB$ are similar: $$\frac x8 = \frac{8}{x + 12}$$`,
        'Solve', raw`$$x^2 + 12x - 64 = 0$$ $$(x + 16)(x - 4) = 0$$ $$x = 4$$`,
        'Find the other sides', raw`$AC = 16$, and $$BC = \sqrt{16^2 - 8^2} = 8\sqrt3$$`,
        'Add', raw`$$8 + 16 + 8\sqrt3 = 24 + 8\sqrt3$$`), { figure: 's-2015-altitude' }),
    ],
  ],
});
