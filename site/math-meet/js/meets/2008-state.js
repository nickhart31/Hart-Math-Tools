// State Meet 2008, with 9 questions in each Team Round. See `state`, `p` and `s` in helpers.js.
import { raw, number, expression, interval, pair, all, steps, p, s, state } from './helpers.js';

const triangleAngles = (which) => raw`The smallest angle of a triangle is 4° smaller than the next larger angle. The third angle is 14° less than three times the smallest angle. Find the measure of the ${which} angle.`;
const angleSteps = (...last) => steps(
  'Write an equation', raw`Let the smallest be $s$. The others are $s + 4$ and $3s - 14$: $$s + (s + 4) + (3s - 14) = 180$$`,
  'Solve', raw`$$5s - 10 = 180$$ $$s = 38$$`, ...last);
const midpoints = (area) => raw`The area of triangle $CDE$ is ${area}. $D$ is the midpoint of $\overline{AC}$. $E$ is the midpoint of $\overline{BC}$. Find the area of quadrilateral $ABED$.`;
const midpointSteps = (area) => steps(
  'Compare the triangles', raw`$\triangle CDE$ is similar to $\triangle CAB$, and its sides are half as long. So its area is $\left(\frac12\right)^2 = \frac14$ of the big one.`,
  'Find the rest', raw`The quadrilateral is the other $\frac34$, which is 3 times $CDE$: $$3(${area}) = ${3 * area}$$`);
const logEquation = (base) => raw`Solve for $x$: $$\log_${base}(x - 2) + \log_${base}(2x - 5)$$ $$= \log_${base}(7x - 4)$$`;
const logSteps = steps(
  'Put the logs together', raw`$$(x - 2)(2x - 5) = 7x - 4$$`,
  'Write a quadratic', raw`$$2x^2 - 16x + 14 = 0$$ $$2(x - 7)(x - 1) = 0$$`,
  'Check', raw`$x = 1$ makes $x - 2$ negative, so it doesn't work. The answer is $x = 7$.`);
const nthTerm = (nth) => raw`The 8th term of an arithmetic sequence is 27. The 15th term is 90. What is the ${nth} term?`;
const termSteps = (n, nth) => steps(
  'Find the step', raw`From the 8th to the 15th is 7 steps: $$\frac{90 - 27}{7} = 9$$`,
  `Find the ${nth} term`, raw`It is ${n - 15} steps after the 15th: $$90 + ${n - 15}(9) = ${90 + 9 * (n - 15)}$$`);
const shovel = (who) => raw`Ted can shovel a certain size roof off in 12 hours. Sam can do it in 8 hours. Ted shovels alone for 3 hours before Sam comes to help him finish. How many hours does ${who} work?`;
const shovelSteps = (...last) => steps(
  'Write an equation', raw`Let $t$ be Sam's hours. Ted works $t + 3$: $$\frac{t + 3}{12} + \frac t8 = 1$$`,
  'Solve', raw`Multiply by 24: $$2t + 6 + 3t = 24$$ $$t = \tfrac{18}{5}$$`, ...last);
const rhombus = (a, b) => raw`The diagonals of a rhombus are ${a} and ${b} units long. What is the height of the rhombus?`;
const rhombusSteps = (a, b, side, height) => steps(
  'Find a side', raw`The halves of the diagonals make right triangles: $$\sqrt{${a / 2}^2 + ${b / 2}^2} = ${side}$$`,
  'Find the area', raw`$$\tfrac12(${a})(${b}) = ${(a * b) / 2}$$`,
  'Find the height', raw`The area is also the side times the height: $$\frac{${(a * b) / 2}}{${side}} = ${height}$$`);
const nick = (cents) => raw`Nick has 3 dimes, 2 nickels, and 2 quarters in his pocket. He reaches in and takes out two coins. What is the probability that he has ${cents} cents in his hand?`;
const nickSteps = (cents, coin, name) => steps(
  'Count all the ways', raw`$$\binom72 = 21$$`,
  `Count the ways to get ${cents}`, raw`It takes a dime and a ${coin}. There are 3 dimes and 2 ${name}: $$3(2) = 6$$`,
  'Divide', raw`$$\tfrac{6}{21} = \tfrac27$$`);

export default state(2008, {
  individual: [
    [
      p('percent', raw`Two opposite sides of a square are increased by 25%, while the other two sides are decreased by 40%, making a rectangle. Find the percent decrease from the area of the square to the area of the rectangle.`, number('25', { units: ['%', 'percent'] }), steps(
        'Find the new area', raw`The sides are 1.25 and 0.6 times as long: $$1.25(0.6) = 0.75$$`,
        'Find the decrease', raw`75% is left, so the area decreased by 25%.`)),
      p('number-theory', raw`Find the following sum, leaving your answer in base eight: $$66_8 + 132_4 + 1011_2$$`, number('137', { units: ['(base 8)', 'base 8', 'base eight', '_8'] }), steps(
        'Change each to base 10', raw`$$6(8) + 6 = 54$$ $$16 + 3(4) + 2 = 30$$ $$8 + 2 + 1 = 11$$`,
        'Add', raw`$$54 + 30 + 11 = 95$$`,
        'Change to base 8', raw`$$95 = 1(64) + 3(8) + 7$$ So it is $137_8$.`)),
      p('circles', raw`The length of the chord tangent to the inner circles is $2t$. The radius of the larger inner circle is $s$, while the smaller one is $r$. Express the area of the region inside the largest circle and outside of the two inner circles as a function of $t$.`, expression('πt²/2'), steps(
        'Find the radius of the largest circle', raw`Its diameter is $2r + 2s$, so its radius is $r + s$.`,
        'Find the area', raw`$$\pi(r + s)^2 - \pi r^2 - \pi s^2 = 2\pi rs$$`,
        'Use the chord', raw`The chord and the diameter cross, so the products of their parts are equal: $$t \cdot t = 2r \cdot 2s$$ $$rs = \frac{t^2}{4}$$`,
        'Put them together', raw`$$2\pi \cdot \frac{t^2}{4} = \frac{\pi t^2}{2}$$`), { figure: 's-2008-circles' }),
    ],
    [
      p('circles', raw`What is the area of the shaded region shown, in square inches? Give the exact answer. Radius $AC = 20$ inches. $\overline{AB} \perp \overline{AC}$.`, expression('300π', { units: ['square inches', 'sq in', 'in^2'] }), steps(
        'Find the whole circle', raw`$$\pi(20)^2 = 400\pi$$`,
        'Take away the corner', raw`90° is $\frac14$ of the circle, so $\frac34$ is left: $$\tfrac34(400\pi) = 300\pi$$`), { figure: 's-2008-sector' }),
      p('functions', raw`Find $f(g(h(3)))$ given $f(x) = x^2 - 2x + 3$, $g(x) = \frac5x$, and $$h(x) = \sqrt{x^2 - 5x + \tfrac{25}{4}}$$`, number('83'), steps(
        'Find h(3)', raw`$$\sqrt{9 - 15 + \tfrac{25}{4}} = \sqrt{\tfrac14} = \tfrac12$$`,
        'Find g of that', raw`$$5 \div \tfrac12 = 10$$`,
        'Find f of that', raw`$$100 - 20 + 3 = 83$$`)),
      p('logs', raw`Using logarithms in base $b$, find the value(s) of $b$ such that $x + y = 72$, given that $\log_b(xy) = 3$ and $\log_b\left(\frac xy\right) = 1$.`, number('8'), steps(
        'Write them as powers', raw`$$xy = b^3$$ $$\frac xy = b$$`,
        'Find x and y', raw`Multiply: $x^2 = b^4$. $x$ is positive because it is $72 - y$ and has the same sign as $y$. So $x = b^2$ and $y = b$.`,
        'Use the sum', raw`$$b^2 + b = 72$$ $$(b + 9)(b - 8) = 0$$`,
        'Pick the one that fits', raw`A base must be positive, so $b = 8$.`)),
    ],
    [
      p('percent', raw`A computer game, Teacher Blaster, was on sale last week at 15% off the regular price. Then an additional 10% of the sale price was deducted to give a super sale price of $\$30.60$. What was the regular price of the game in dollars?`, number('40'), steps(
        'Write an equation', raw`Let $p$ be the regular price: $$0.9(0.85p) = 30.60$$`,
        'Solve', raw`$$0.765p = 30.60$$ $$p = 40$$`)),
      p('areas', raw`Find the area bounded by the $x$-axis, the $y$-axis, and $(x - 2)^2 + (y - 2)^2 = 4$.`, expression('4 - π'), steps(
        'Draw the circle', raw`Its center is $(2, 2)$ and its radius is 2, so it touches both axes.`,
        'Use a square', raw`The square from $(0, 0)$ to $(2, 2)$ has area 4. A quarter of the circle is inside it: $$\tfrac14\pi(2)^2 = \pi$$`,
        'Subtract', raw`The corner that is left has area $4 - \pi$.`)),
      p('counting', raw`After a committee meeting where ten people sat around a circular table, each person shook hands with everyone else except the people who sat on either side of them. How many handshakes took place?`, number('35', { units: ['handshakes'] }), steps(
        'Count for each person', raw`Each one shakes hands with $10 - 1 - 2 = 7$ people.`,
        'Divide by 2', raw`Each handshake is counted for two people: $$\frac{10(7)}{2} = 35$$`)),
    ],
    [
      p('literal', raw`A dog chasing a rabbit, which has a head start of 150 ft, leaps 9 ft every time the rabbit hops 7 ft. In how many leaps does the dog catch up to the rabbit, if the leaps and hops are made simultaneously, all in one direction?`, number('75', { units: ['leaps'] }), steps(
        'Find the gain', raw`The dog gains $9 - 7 = 2$ ft with each leap.`,
        'Divide', raw`$$150 \div 2 = 75$$`)),
      p('areas', raw`Find the area of the rectangle with the sides as indicated.`, number('1612'), steps(
        'Make the long sides equal', raw`$$8(7p - 16) + 12 = 3(5p + 2) + 1$$ $$56p - 116 = 15p + 7$$ $$p = 3$$`,
        'Find the length', raw`$$3(17) + 1 = 52$$`,
        'Make the short sides equal', raw`$$3x^2 - 15x - 11 = x^2 - 5x + 17$$ $$2x^2 - 10x - 28 = 0$$ $$2(x - 7)(x + 2) = 0$$`,
        'Find the width', raw`$x = 7$ gives $49 - 35 + 17 = 31$, and $x = -2$ gives 31 too.`,
        'Multiply', raw`$$52(31) = 1612$$`), { figure: 's-2008-rectangle' }),
      p('trig-mechanics', raw`$B$ and $C$ are the midpoints of the sides of the square. Find $\sin P$.`, number('3/5'), steps(
        'Pick a size', raw`Let the sides be 2. Then $PB = PC = \sqrt{2^2 + 1^2} = \sqrt5$.`,
        'Find the area of triangle PBC', raw`Take three right triangles from the square: $$4 - 1 - 1 - \tfrac12 = \tfrac32$$`,
        'Use the area rule', raw`$$\tfrac12(\sqrt5)(\sqrt5)\sin P = \tfrac32$$ $$\sin P = \tfrac35$$`), { figure: 's-2008-square' }),
    ],
    [
      p('ratio', raw`Suppose that $\dfrac{a + 13b}{3a - b} = 3$. Find the value of $\dfrac{a^3}{b^3}$.`, number('8'), steps(
        'Clear the fraction', raw`$$a + 13b = 9a - 3b$$ $$16b = 8a$$`,
        'Find the ratio', raw`$$\frac ab = 2$$`,
        'Cube it', raw`$$2^3 = 8$$`)),
      p('angles', raw`In the regular pentagram, find the measure of angle $ABC$ in degrees.`, number('36', { units: ['degrees', '°'] }), steps(
        'Look at the middle', raw`It is a regular pentagon, with angles of 108°.`,
        'Look at a point of the star', raw`It is an isosceles triangle on a side of the pentagon. Its two base angles are $180° - 108° = 72°$.`,
        'Find the top angle', raw`$$180° - 72° - 72° = 36°$$`), { figure: 's-2008-star' }),
      p('trig-identities', raw`Let $f(x) = \cos x$ and let $h$ be the smallest positive number so that the graph of $y = f(x - h)$ will be symmetric about the $y$-axis. Find $\cos h$.`, number('-1'), steps(
        'Think about the graph', raw`$f(x - h)$ moves the graph of cosine $h$ to the right. It is symmetric about every high point and every low point.`,
        'Find the first move', raw`The low points are $\pi$ from the high points. So moving it $\pi$ puts a low point on the $y$-axis, and $h = \pi$.`,
        'Find the cosine', raw`$$\cos\pi = -1$$`)),
    ],
    [
      p('star-operations', raw`If $a \mathbin{\&} b = a^b + b$, find $(1 \mathbin{\&} 2) \mathbin{\&} 3$.`, number('30'), steps(
        'Do the parentheses', raw`$$1^2 + 2 = 3$$`,
        'Do the other one', raw`$$3^3 + 3 = 30$$`)),
      p('exponents', raw`Solve for $x$: $$\left(\tfrac13\right)^{-1} \cdot 9^{x-1} = \left(\tfrac19\right)^{2x-1}$$`, number('1/2'), steps(
        'Use powers of 3', raw`$$3^1 \cdot 3^{2x-2} = 3^{-2(2x-1)}$$`,
        'Make the exponents equal', raw`$$2x - 1 = -4x + 2$$ $$6x = 3$$ $$x = \tfrac12$$`)),
      p('sequences', raw`A sequence of numbers $a_1, a_2, a_3, a_4, \ldots$ is formed according to the following rule: $a_1 = 19$, $a_2 = 77$, and for $n > 2$, $$a_n = \frac{1 - a_{n-1}}{a_{n-2}}$$ What is the 2008th term of the sequence?`, number('-4'), steps(
        'Write some terms', raw`$$a_3 = \tfrac{1 - 77}{19} = -4$$ $$a_4 = \tfrac{1 + 4}{77} = \tfrac{5}{77}$$ $$a_5 = \tfrac{72}{77} \div (-4) = -\tfrac{18}{77}$$ $$a_6 = \tfrac{95}{77} \div \tfrac{5}{77} = 19$$ $$a_7 = (-18) \div \left(-\tfrac{18}{77}\right) = 77$$`,
        'Use the pattern', raw`It repeats every 5 terms. 2008 is 3 more than a multiple of 5, so the term is the same as $a_3 = -4$.`)),
    ],
  ],
  relays: [
    [
      s('number-theory', raw`My age is a multiple of 11, and I have gone through my teens. I am not over 100, and the digits of my age when multiplied make a perfect square and a perfect cube. How old am I?`, '88', 'A + 2', '88 + 2', '90', steps(
        'List the ages', raw`They are 22, 33, 44, 55, 66, 77, 88 and 99. Both digits are the same, so the product is always a square.`,
        'Find the cube', raw`$8(8) = 64 = 4^3$. None of the others is a cube, so the age is **88**.`)),
      s('angles', triangleAngles('largest'), '100', raw`\frac{X + B}{2}`, raw`\frac{90 + 100}{2}`, '95', angleSteps('Find the largest', raw`The angles are 38, 42 and $$3(38) - 14 = 100$$`)),
      s('similarity', midpoints(28), '84', '2(X - C)', '2(95 - 84)', '22', midpointSteps(28), { figure: 's-2008-midpoints' }),
      s('logs', logEquation(4), '7', raw`\frac{X}{D - 5}`, raw`\frac{22}{2}`, '11', logSteps),
      s('sequences', nthTerm('42nd'), '333', raw`\tfrac13E - 9X`, '111 - 99', '12', termSteps(42, '42nd')),
    ],
    [
      s('number-theory', raw`I am not a teenager any longer. My age is a multiple of 13 and I am not 100 yet. Find my age if the product of the digits is a perfect square.`, '91', 'A - 11', '91 - 11', '80', steps(
        'List the ages', raw`They are 26, 39, 52, 65, 78 and 91.`,
        'Multiply the digits', raw`The products are 12, 27, 10, 30, 56 and 9. Only 9 is a perfect square, so the age is **91**.`)),
      s('angles', triangleAngles('smallest'), '38', raw`\frac{X - B}{2}`, raw`\frac{80 - 38}{2}`, '21', angleSteps()),
      s('similarity', midpoints(58), '174', 'C - 8X', '174 - 168', '6', midpointSteps(58), { figure: 's-2008-midpoints' }),
      s('logs', logEquation(6), '7', raw`\frac{DX}{2}`, raw`\frac{7(6)}{2}`, '21', logSteps),
      s('sequences', nthTerm('23rd'), '162', '8X - E', '168 - 162', '6', termSteps(23, '23rd')),
    ],
    [
      s('coordinate', raw`Find the sum of the $x$-intercept, $y$-intercept and slope of the line $2x - 3y = 8$.`, '2', '6A', '6(2)', '12', steps(
        'Find each one', raw`The $x$-intercept is 4, the $y$-intercept is $-\frac83$ and the slope is $\frac23$.`,
        'Add', raw`$$4 - \tfrac83 + \tfrac23 = 2$$`)),
      s('ratio', shovel('Ted'), '33/5', raw`\tfrac56BX`, raw`\tfrac56\left(\tfrac{33}{5}\right)(12)`, '66', shovelSteps('Find Ted\'s hours', raw`$$\tfrac{18}{5} + 3 = \tfrac{33}{5}$$`)),
      s('areas', rhombus(12, 16), ['9.6', number('48/5')], '10C - X', '96 - 66', '30', rhombusSteps(12, 16, 10, 9.6)),
      s('exponents', raw`Simplify: $$\sqrt{\frac{3^{8x+12} \cdot 4^{x-5}}{9^{4x+4} \cdot 2^{2x-12}}}$$`, '18', raw`\frac{X - D}{2}`, raw`\frac{30 - 18}{2}`, '6', steps(
        'Use powers of 3 and 2', raw`$$\sqrt{\frac{3^{8x+12} \cdot 2^{2x-10}}{3^{8x+8} \cdot 2^{2x-12}}}$$`,
        'Subtract the exponents', raw`$$\sqrt{3^4 \cdot 2^2} = 9 \cdot 2 = 18$$`)),
      s('probability', nick(35), '2/7', '14EX', raw`14\left(\tfrac27\right)(6)`, '24', nickSteps(35, 'quarter', 'quarters')),
    ],
    [
      s('coordinate', raw`Find the sum of the $x$-intercept, $y$-intercept, and slope of the line $5y + 3x = 18$.`, '9', '5A', '5(9)', '45', steps(
        'Find each one', raw`The $x$-intercept is 6, the $y$-intercept is $\frac{18}{5}$ and the slope is $-\frac35$.`,
        'Add', raw`$$6 + \tfrac{18}{5} - \tfrac35 = 9$$`)),
      s('ratio', shovel('Sam'), '18/5', raw`\tfrac13BX`, raw`\tfrac13\left(\tfrac{18}{5}\right)(45)`, '54', shovelSteps()),
      s('areas', rhombus(6, 8), ['4.8', number('24/5')], 'X - 10C', '54 - 48', '6', rhombusSteps(6, 8, 5, 4.8)),
      s('exponents', raw`Simplify: $$\sqrt{\frac{3^{6x+10} \cdot 8^{x-1}}{9^{3x+3} \cdot 2^{3x-7}}}$$`, '36', raw`\frac DX`, raw`\frac{36}{6}`, '6', steps(
        'Use powers of 3 and 2', raw`$$\sqrt{\frac{3^{6x+10} \cdot 2^{3x-3}}{3^{6x+6} \cdot 2^{3x-7}}}$$`,
        'Subtract the exponents', raw`$$\sqrt{3^4 \cdot 2^4} = 9 \cdot 4 = 36$$`)),
      s('probability', nick(15), '2/7', '21EX', raw`21\left(\tfrac27\right)(6)`, '36', nickSteps(15, 'nickel', 'nickels')),
    ],
  ],
  team: [
    [
      p('probability', raw`Two different prime numbers are selected at random from the first 10 prime numbers. What is the probability the sum of the two primes is 24? Express your answer as a common fraction in lowest terms.`, number('1/15'), steps(
        'List the primes', raw`2, 3, 5, 7, 11, 13, 17, 19, 23, 29`,
        'Count the pairs', raw`There are $\binom{10}{2} = 45$ pairs. Those that add to 24 are 5 and 19, 7 and 17, and 11 and 13.`,
        'Divide', raw`$$\tfrac{3}{45} = \tfrac{1}{15}$$`)),
      p('areas', raw`A triangle is bordered by three squares. If the areas of the squares are 225, 196, and 169, what is the area of the triangle?`, number('84'), steps(
        'Find the sides', raw`They are 15, 14 and 13.`,
        'Use Heron\'s formula', raw`Half the perimeter is 21: $$\sqrt{21(21 - 15)(21 - 14)(21 - 13)}$$ $$= \sqrt{21(6)(7)(8)} = 84$$`)),
      p('literal', raw`Green Thumb wants to buy 100 plants for exactly $\$100.00$, some plants at $\$0.95$ each and the rest at $\$1.15$ each. How many does she buy at $\$1.15$?`, number('25', { units: ['plants'] }), steps(
        'Write an equation', raw`Let $x$ be the number at $\$1.15$: $$1.15x + 0.95(100 - x) = 100$$`,
        'Solve', raw`$$0.2x = 5$$ $$x = 25$$`)),
      p('number-theory', raw`All the house numbers on my side of the street are odd. My number has three digits and is a perfect square. Let $P$ be the set of numbers that my house could have. What is the probability that if a number is chosen at random from $P$ and its digits are reversed, it also makes a perfect square?`, number('4/11'), steps(
        'List the odd squares', raw`From $11^2$ to $31^2$: 121, 169, 225, 289, 361, 441, 529, 625, 729, 841, 961. There are 11.`,
        'Reverse each one', raw`121 stays 121, 169 and 961 trade places, and 441 becomes $144 = 12^2$. The others don't make squares.`,
        'Divide', raw`$$\tfrac{4}{11}$$`)),
      p('conics', raw`A circle is inscribed in an ellipse as shown, and the resulting three interior areas are all equal. What is the eccentricity of the ellipse given the area of an ellipse is $\pi$ times the product of half the major axis and half the minor axis ($A = ab\pi$)?`, expression('2√2/3'), steps(
        'Compare the areas', raw`The circle has radius $b$, and it is $\frac13$ of the ellipse: $$\pi b^2 = \tfrac13\pi ab$$ $$a = 3b$$`,
        'Find c', raw`$$c^2 = a^2 - b^2 = 8b^2$$ $$c = 2\sqrt2\,b$$`,
        'Find the eccentricity', raw`$$\frac ca = \frac{2\sqrt2\,b}{3b} = \frac{2\sqrt2}{3}$$`), { figure: 's-2008-ellipse' }),
      p('areas', raw`Find the area of a regular hexagon inscribed in a circle of radius 12 cm.`, expression('216√3', { form: 'simplest', units: ['cm^2', 'square cm'] }), steps(
        'Cut it up', raw`It is 6 equilateral triangles with sides of 12.`,
        'Find the area of one', raw`The height is $6\sqrt3$: $$\tfrac12(12)(6\sqrt3) = 36\sqrt3$$`,
        'Multiply', raw`$$6(36\sqrt3) = 216\sqrt3$$`)),
      p('number-theory', raw`Let $n$ be the smallest positive integer that is a multiple of 75 and has exactly 75 positive integral divisors, including 1 and itself. Find $n \div 75$.`, number('432'), steps(
        'Look at the exponents', raw`The number of divisors is the product of each exponent plus 1. $75 = 5 \cdot 5 \cdot 3$, so the exponents can be 4, 4 and 2.`,
        'Use the smallest primes', raw`$75 = 3 \cdot 5^2$ must divide it. Put the small exponent on the 5: $$2^4 \cdot 3^4 \cdot 5^2$$ With only two primes, an exponent is at least 14, which is much bigger.`,
        'Divide by 75', raw`$$2^4 \cdot 3^3 = 16(27) = 432$$`)),
      p('trig-identities', raw`Suppose that $\sec x + \tan x = \frac{22}{7}$ and that $\csc x + \cot x = \frac mn$ where $\frac mn$ is in lowest terms. Find $m + n$.`, number('44'), steps(
        'Use an identity', raw`$$(\sec x + \tan x)(\sec x - \tan x) = 1$$ So $$\sec x - \tan x = \tfrac{7}{22}$$`,
        'Add and subtract', raw`$$2\sec x = \tfrac{22}{7} + \tfrac{7}{22} = \tfrac{533}{154}$$ $$2\tan x = \tfrac{22}{7} - \tfrac{7}{22} = \tfrac{435}{154}$$`,
        'Find the others', raw`$\csc x$ is $\frac{\sec x}{\tan x} = \frac{533}{435}$ and $\cot x = \frac{308}{435}$.`,
        'Add', raw`$$\tfrac{533 + 308}{435} = \tfrac{841}{435} = \tfrac{29}{15}$$ $$29 + 15 = 44$$`)),
      p('sequences', raw`Given the sequence 6, 24, 60, 120, 210, ..., find a formula for $a_n$ in terms of $n$.`, expression('n(n + 1)(n + 2)'), steps(
        'Factor the terms', raw`$$6 = 1 \cdot 2 \cdot 3$$ $$24 = 2 \cdot 3 \cdot 4$$ $$60 = 3 \cdot 4 \cdot 5$$ $$120 = 4 \cdot 5 \cdot 6$$`,
        'Write the pattern', raw`Each term is three numbers in a row that start at $n$: $$a_n = n(n + 1)(n + 2)$$`)),
    ],
    [
      p('probability', raw`The last four digits of my telephone number add to six, but none of the digits is zero. What is the probability that you correctly guess these four digits of my number on the first try?`, number('1/10'), steps(
        'Find the digits', raw`Start with 1, 1, 1, 1, and share 2 more. That makes 3, 1, 1, 1 or 2, 2, 1, 1.`,
        'Count the orders', raw`3, 1, 1, 1 has 4 orders. 2, 2, 1, 1 has 6 orders. That is 10 numbers.`,
        'Divide', raw`$$\tfrac{1}{10}$$`)),
      p('inequalities', raw`Solve for $x$: $$\left|\tfrac23x - \tfrac45\right| < 0.6$$`, interval('3/10 < x < 21/10'), steps(
        'Write it without the bars', raw`$$-\tfrac35 < \tfrac23x - \tfrac45 < \tfrac35$$`,
        'Multiply by 15', raw`$$-9 < 10x - 12 < 9$$`,
        'Solve', raw`$$3 < 10x < 21$$ $$\tfrac{3}{10} < x < \tfrac{21}{10}$$`)),
      p('number-theory', raw`Find the units digit in the product $$\left(28^2 \cdot 26^5 \cdot 39^4 \cdot 27^5\right)^{100}$$`, number('6'), steps(
        'Find each units digit', raw`$8^2$ ends in 4. Powers of 6 end in 6. $9^4$ ends in 1. $7^5$ ends in 7.`,
        'Multiply', raw`$4 \cdot 6 \cdot 1 \cdot 7 = 168$, so the product ends in 8.`,
        'Use the pattern for powers of 8', raw`They end in 8, 4, 2, 6, and then repeat. 100 is a multiple of 4, so it ends in 6.`)),
      p('polynomials', raw`Two positive integral values of $k$ exist for which the cubic polynomial $2x^3 - 9x^2 + 12x - k$ has a rational double root. What are these two values of $k$?`, all('4', '5'), steps(
        'Write the roots', raw`Let them be $r$, $r$ and $s$. The sum is $\frac92$, and the sum of the products in pairs is 6: $$2r + s = \tfrac92$$ $$r^2 + 2rs = 6$$`,
        'Solve for r', raw`$$r^2 + 2r\left(\tfrac92 - 2r\right) = 6$$ $$3r^2 - 9r + 6 = 0$$ $$3(r - 1)(r - 2) = 0$$`,
        'Find k', raw`$r$ must make the polynomial 0. $$r = 1: \ 2 - 9 + 12 = 5$$ $$r = 2: \ 16 - 36 + 24 = 4$$`)),
      p('areas', raw`Given isosceles trapezoid $ABCD$ with $AB = 25$, $BC = 15$, and $\overline{AC} \perp \overline{BC}$. Find the area of the trapezoid.`, number('192'), steps(
        'Find AC', raw`Triangle $ACB$ has its right angle at $C$: $$\sqrt{25^2 - 15^2} = 20$$`,
        'Find the height', raw`Use the area of that triangle two ways: $$\tfrac12(25)h = \tfrac12(15)(20)$$ $$h = 12$$`,
        'Find DC', raw`The slanted side covers $\sqrt{15^2 - 12^2} = 9$ along $AB$, on each end: $$25 - 9 - 9 = 7$$`,
        'Find the area', raw`$$\tfrac12(12)(25 + 7) = 192$$`), { figure: 's-2008-trapezoid' }),
      p('algebraic-fractions', raw`Find the ordered pair $(x, y)$ such that $$\frac{4}{x + y} + \frac{2}{x - y} = \frac{22}{15}$$ and $$\frac{6}{x + y} - \frac{5}{x - y} = \frac{-7}{15}$$`, pair('4', '1'), steps(
        'Use new letters', raw`Let $a = \frac{1}{x + y}$ and $b = \frac{1}{x - y}$: $$4a + 2b = \tfrac{22}{15}$$ $$6a - 5b = -\tfrac{7}{15}$$`,
        'Get rid of b', raw`Multiply the first by 5 and the second by 2, and add: $$32a = \tfrac{96}{15}$$ $$a = \tfrac15$$`,
        'Find b', raw`$$2b = \tfrac{22}{15} - \tfrac{12}{15} = \tfrac{10}{15}$$ $$b = \tfrac13$$`,
        'Find x and y', raw`$x + y = 5$ and $x - y = 3$, so $x = 4$ and $y = 1$.`)),
      p('algebraic-fractions', raw`Evaluate $$8 + \cfrac{4}{8 + \cfrac{4}{8 + \cfrac{4}{8 + \cdots}}}$$`, expression('4 + 2√5'), steps(
        'Name the value', raw`Call it $x$. Everything under the first 4 is also $x$: $$x = 8 + \frac4x$$`,
        'Write a quadratic', raw`$$x^2 - 8x - 4 = 0$$ $$x = \frac{8 \pm \sqrt{80}}{2} = 4 \pm 2\sqrt5$$`,
        'Pick the one that fits', raw`It is more than 8, so use the plus: $4 + 2\sqrt5$.`)),
      p('areas', raw`The sides of an equiangular hexagon measure 10, 6, 12, 14, $x$, and $y$ units in the order given. Find the sum $x + y$.`, number('18'), steps(
        'Make a bigger triangle', raw`Every angle is 120°. Make the sides of 6, 14 and $y$ longer until they meet. The three corners you add are equilateral triangles, with sides of 10, 12 and $x$.`,
        'Use its equal sides', raw`The big triangle is equilateral too. Its sides are $$10 + 6 + 12 = 28$$ $$12 + 14 + x$$ $$x + y + 10$$`,
        'Find the sum', raw`$$x + y + 10 = 28$$ $$x + y = 18$$`)),
      p('sequences', raw`If the sum of the series $49 + 56 + 63 + \cdots + x$ is equal to 2,831,703, find $x$.`, number('6293'), steps(
        'Divide by 7', raw`$$7 + 8 + 9 + \cdots + n = 404529$$ where $x = 7n$.`,
        'Put in 1 to 6', raw`They add to 21: $$\frac{n(n + 1)}{2} = 404550$$`,
        'Solve', raw`$n(n + 1) = 809100$, and $\sqrt{809100} \approx 899.5$. Try 899: $$899(900) = 809100$$`,
        'Find x', raw`$$7(899) = 6293$$`)),
    ],
  ],
});
