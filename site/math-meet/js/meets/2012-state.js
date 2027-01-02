// State Meet 2012. See `state`, `p` and `s` in helpers.js.
import { raw, number, expression, pair, complex, trig, all, steps, p, s, state } from './helpers.js';

const squares = (sum, product) => raw`If $x + y = ${sum}$ and $xy = ${product}$, what is the value of $x^2 + y^2$?`;
const squaresSteps = (sum, product) => steps(
  'Square the sum', raw`$$(x + y)^2 = x^2 + 2xy + y^2$$ $$${sum * sum} = x^2 + y^2 + 2(${product})$$`,
  'Subtract', raw`$$x^2 + y^2 = ${sum * sum} - ${2 * product}$$ $$= ${sum * sum - 2 * product}$$`);
const drive = (which) => raw`Dan drove from his home to a friend's house at 50 mph. If he had driven 10 mph faster, he would have gotten there 2 hours sooner. How many hours did it take at the ${which} speed?`;
const driveSteps = (...last) => steps(
  'Write the distance two ways', raw`Let $t$ be the hours at 50 mph: $$50t = 60(t - 2)$$`,
  'Solve', raw`$$120 = 10t$$ $$t = 12$$`, ...last);
const beam = raw`A beam of light shines from point $S$, reflects off a surface at point $P$, and reaches point $T$ so that $\overline{PT}$ is perpendicular to $\overline{RS}$. Find the value of $M$.`;
const beamSteps = (angle) => steps(
  'Make a right triangle', raw`Keep $TP$ going down until it meets $RS$ at a right angle. In that triangle, the angle at $P$ is $$90° - ${angle}° = ${90 - angle}°$$`,
  'Find angle TPS', raw`It makes a straight line with that angle: $$180° - ${90 - angle}° = ${90 + angle}°$$`,
  'Use the surface', raw`The surface is a straight line at $P$: $$M + ${90 + angle} + M = 180$$ $$2M = ${90 - angle}$$ $$M = ${(90 - angle) / 2}$$`);
const crossings = (lineRule) => raw`The line $y = ${lineRule}$ intersects the parabola $y = 3x - x^2$ in two points $(x_1, y_1)$ and $(x_2, y_2)$. Find $y_1 + y_2$.`;
const between = (first, last) => raw`Two positive numbers may be inserted between ${first} and ${last} such that the first three numbers in the sequence form a geometric progression and the last three numbers form an arithmetic progression. Find the sum of these two positive numbers.`;
const star = (a, b, c) => raw`If $A * B = A^B - B$, find the value of $(${a} * ${b}) * ${c}$.`;
const tangents = (small, large) => raw`In the diagram, the tangents to the two circles intersect at 90° angles. If the radius of the smaller circle is ${small} and the radius of the larger is ${large}, what is the exact distance between the centers of the two circles?`;
const tangentSteps = (small, large) => steps(
  'Find each center', raw`A center is one radius away from each tangent. So it is a corner of a small square, and its distance to the crossing point is a diagonal: $${small}\sqrt2$ and $${large}\sqrt2$.`,
  'Add', raw`Both centers are on one line through the crossing point: $$${small}\sqrt2 + ${large}\sqrt2 = ${small + large}\sqrt2$$`);
const logTerms = (nth) => raw`The first two terms of an arithmetic progression are $\log_2 3$ and $\log_2 9$. If the ${nth} term is $X$, what is the numerical value of $2^X$?`;
const logSteps = (n, nth) => steps(
  'Find the step', raw`$\log_2 9 = 2\log_2 3$, so each term adds another $\log_2 3$.`,
  `Find the ${nth} term`, raw`$$${n}\log_2 3 = \log_2 3^${n}$$`,
  'Use it as a power of 2', raw`$$2^{\log_2 3^${n}} = 3^${n} = ${3 ** n}$$`);

export default state(2012, {
  individual: [
    [
      p('angles', raw`Find the value of $x$ in the figure. All measurements are in degrees.`, number('25', { units: ['degrees', '°'] }), steps(
        'Find the top angle of the left triangle', raw`125° is an exterior angle, so it is the sum of the two far angles: $$125° - 50° = 75°$$`,
        'Use the straight line', raw`$$80 + 75 + x = 180$$ $$x = 25$$`), { figure: 's-2012-angles' }),
      p('exponents', raw`When the expression $(15^6)(20^5)(55^7)$ is evaluated, it ends with a string of consecutive zeros. How many zeros are in the string?`, number('10', { units: ['zeros'] }), steps(
        'Look for 2s and 5s', raw`Each zero needs one 2 and one 5.`,
        'Count the 5s', raw`15, 20 and 55 have one 5 each: $$6 + 5 + 7 = 18$$`,
        'Count the 2s', raw`Only 20 has any. It is $2^2 \cdot 5$: $$2(5) = 10$$`,
        'Use the smaller count', raw`There are 10 pairs, so there are 10 zeros.`)),
      p('sequences', raw`If $t_1 = 1$, $t_2 = -1$ and $$t_n = \left(\frac{n - 3}{n - 1}\right)t_{n-2}$$ for $n \ge 3$, find the value of $t_{2012}$.`, number('-1/2011'), steps(
        'Write the even terms', raw`$$t_4 = \tfrac13(-1) = -\tfrac13$$ $$t_6 = \tfrac35\left(-\tfrac13\right) = -\tfrac15$$ $$t_8 = \tfrac57\left(-\tfrac15\right) = -\tfrac17$$`,
        'Find the pattern', raw`For even $n$, the top cancels each time: $$t_n = -\frac{1}{n - 1}$$`,
        'Use n = 2012', raw`$$t_{2012} = -\tfrac{1}{2011}$$`)),
    ],
    [
      p('literal', raw`A vendor sells large sodas for $\$0.70$ each and small sodas for $\$0.50$ each. One afternoon he sold 1000 sodas for a total of $\$580$. How many large sodas did he sell?`, number('400', { units: ['sodas'] }), steps(
        'Write an equation', raw`Let $x$ be the number of large sodas: $$0.7x + 0.5(1000 - x) = 580$$`,
        'Solve', raw`$$0.2x = 80$$ $$x = 400$$`)),
      p('circles', raw`On a circle ten points $A_1, A_2, A_3, \ldots, A_{10}$ are equally spaced. If $C$ is the center of the circle, what is the measure in degrees of angle $A_1A_5C$? The points are ordered numerically clockwise around the circle, according to their subscripts, back to $A_1$.`, number('18', { units: ['degrees', '°'] }), steps(
        'Find the central angle', raw`Each step is $360° \div 10 = 36°$. From $A_1$ to $A_5$ is 4 steps: $$4(36°) = 144°$$`,
        'Use the isosceles triangle', raw`$CA_1$ and $CA_5$ are both radii, so the other two angles are equal: $$\frac{180° - 144°}{2} = 18°$$`)),
      p('exponents', raw`If $P = 3^{2000} + 3^{-2000}$ and $Q = 3^{2000} - 3^{-2000}$, what is the value of $P^2 - Q^2$?`, number('4'), steps(
        'Factor', raw`$$P^2 - Q^2 = (P + Q)(P - Q)$$`,
        'Find each part', raw`$$P + Q = 2 \cdot 3^{2000}$$ $$P - Q = 2 \cdot 3^{-2000}$$`,
        'Multiply', raw`$$4 \cdot 3^{2000 - 2000} = 4 \cdot 3^0 = 4$$`)),
    ],
    [
      p('number-theory', raw`What is the number of solutions $(x, y)$ of the equation $3x + y = 100$, where $x$ and $y$ are positive integers?`, number('33'), steps(
        'Solve for y', raw`$y = 100 - 3x$, and it must be at least 1.`,
        'Find the limits of x', raw`$$3x \le 99$$ $$x \le 33$$ So $x$ is 1 to 33, which is 33 solutions.`)),
      p('functions', raw`If $f(x) = x^2 - 3x - 5$, what are the values of $k$ such that $f(k) = k$?`, all('5', '-1'), steps(
        'Write the equation', raw`$$k^2 - 3k - 5 = k$$ $$k^2 - 4k - 5 = 0$$`,
        'Factor', raw`$$(k - 5)(k + 1) = 0$$ $$k = 5 \text{ or } k = -1$$`)),
      p('conics', raw`The equation $y = x^2 + 2ax + a$ represents a parabola for all real values of $a$. Each of these parabolas passes through a common point. Determine the coordinates of the point.`, pair('-1/2', '1/4'), steps(
        'Put the a terms together', raw`$$y = x^2 + a(2x + 1)$$`,
        'Make a not matter', raw`$a$ has no effect when $2x + 1 = 0$, so $x = -\frac12$.`,
        'Find y', raw`$$y = \left(-\tfrac12\right)^2 = \tfrac14$$`)),
    ],
    [
      p('areas', raw`9 cubes are placed on a table snugly to form a square prism, one cube high. A 10th cube is placed on top of the center cube so that the bottom face of the 10th cube coincides with the top face of the middle cube. What is the total number of faces of the cubes that are exposed?`, number('25', { units: ['faces'] }), steps(
        'Count the sides of the bottom layer', raw`There are 4 sides with 3 faces each: 12.`,
        'Count the top of the bottom layer', raw`There are 9 faces, and the 10th cube covers one: 8.`,
        'Count the 10th cube', raw`Its top and 4 sides show: 5.`,
        'Add', raw`$$12 + 8 + 5 = 25$$`)),
      p('algebraic-fractions', raw`Let $a$ and $b$ be the distinct real numbers for which $$\frac ab + \frac{a + 10b}{b + 10a} = 2$$ Find $\dfrac ab$.`, number('4/5'), steps(
        'Use one letter', raw`Let $r = \frac ab$. Divide the top and bottom of the second fraction by $b$: $$r + \frac{r + 10}{1 + 10r} = 2$$`,
        'Clear the fraction', raw`$$r + 10r^2 + r + 10 = 2 + 20r$$ $$10r^2 - 18r + 8 = 0$$`,
        'Factor', raw`$$2(5r - 4)(r - 1) = 0$$`,
        'Pick the one that fits', raw`$r = 1$ would make $a = b$, but they are distinct. So $r = \frac45$.`)),
      p('probability', raw`A die that has the numbers 1, 2, 3, 4, 6, 8 on its faces is rolled. If an odd number appears on the top face, all the odd numbers on the die are replaced with their doubles. If an even number appears on the top face, all even numbers on the die are replaced with their halves. What is the probability that a "2" will appear on the top face of the second roll of the die?`, number('2/9'), steps(
        'Say the first roll is odd', raw`The chance is $\frac26 = \frac13$. The die becomes 2, 2, 6, 4, 6, 8, and the chance of a 2 is $\frac13$: $$\tfrac13 \cdot \tfrac13 = \tfrac19$$`,
        'Say the first roll is even', raw`The chance is $\frac23$. The die becomes 1, 1, 3, 2, 3, 4, and the chance of a 2 is $\frac16$: $$\tfrac23 \cdot \tfrac16 = \tfrac19$$`,
        'Add', raw`$$\tfrac19 + \tfrac19 = \tfrac29$$`)),
    ],
    [
      p('coordinate', raw`The triangle with vertices $A(6, 1)$, $B(4, 1)$ and $C(4, 4)$ is rotated 90 degrees clockwise around $B$. What are the coordinates of the image of $C$ (the point where $C$ is located after the rotation is complete)? Express your answer in ordered pair form.`, pair('7', '1'), steps(
        'Look at C from B', raw`$C$ is 3 units straight up from $B$.`,
        'Turn clockwise', raw`Up turns into right. So the image is 3 units to the right of $B$: $$(4 + 3, 1) = (7, 1)$$`)),
      p('circles', raw`Square $ABCD$ has sides of length 14. A circle is drawn through $A$ and $D$ so that it is tangent to side $\overline{BC}$ as shown. What is the radius of the circle?`, number('35/4'), steps(
        'Find the center', raw`It is $r$ from $BC$, so it is $14 - r$ from $AD$. It is also halfway between $A$ and $D$, 7 from each along $AD$.`,
        'Use the Pythagorean Theorem', raw`$$r^2 = 7^2 + (14 - r)^2$$`,
        'Solve', raw`$$r^2 = 49 + 196 - 28r + r^2$$ $$28r = 245$$ $$r = 8.75$$`), { figure: 's-2012-circle' }),
      p('trig-identities', raw`Let $$f(x) = \sqrt{\sin^4x + 4\cos^2x}$$ $$- \sqrt{\cos^4x + 4\sin^2x}$$ Express $f(x)$ as a single term of the cosine function.`, trig('cos(2x)', 'one trig function', { help: 'Type it like cos x or cos 3x.' }), steps(
        'Change the first root to cosines', raw`Use $\sin^2x = 1 - \cos^2x$: $$(1 - \cos^2x)^2 + 4\cos^2x$$ $$= 1 + 2\cos^2x + \cos^4x$$ $$= (1 + \cos^2x)^2$$`,
        'Change the second root to sines', raw`In the same way, it is $(1 + \sin^2x)^2$.`,
        'Take the roots', raw`Both are positive inside: $$(1 + \cos^2x) - (1 + \sin^2x)$$ $$= \cos^2x - \sin^2x = \cos 2x$$`)),
    ],
    [
      p('number-theory', raw`How many factors of 192 are larger than 10?`, number('8'), steps(
        'List the pairs', raw`1 and 192, 2 and 96, 3 and 64, 4 and 48, 6 and 32, 8 and 24, 12 and 16.`,
        'Count those over 10', raw`12, 16, 24, 32, 48, 64, 96 and 192: there are 8.`)),
      p('counting', raw`How many 4-digit numbers of distinct digits can be made from the digits 1, 2, 3, 4, 5, 0?`, number('300'), steps(
        'Count each place', raw`The first digit can't be 0, so it has 5 choices. The next has 5 (0 is allowed now), then 4, then 3.`,
        'Multiply', raw`$$5 \cdot 5 \cdot 4 \cdot 3 = 300$$`)),
      p('exponents', raw`Given that $a + \dfrac1a = 3$, what is the value of $\left|a - \dfrac1a\right|$?`, expression('√5'), steps(
        'Square the first one', raw`$$a^2 + 2 + \frac{1}{a^2} = 9$$ $$a^2 + \frac{1}{a^2} = 7$$`,
        'Square the second one', raw`$$a^2 - 2 + \frac{1}{a^2} = 7 - 2 = 5$$`,
        'Take the root', raw`The bars make it positive: $\sqrt5$.`)),
    ],
  ],
  relays: [
    [
      s('polynomials', squares(5, 3), '19', raw`\frac{A - 3}{4}`, raw`\frac{16}{4}`, '4', squaresSteps(5, 3)),
      s('literal', drive('faster'), '10', raw`B + \tfrac12X`, '10 + 2', '12', driveSteps('Find the faster time', raw`$$12 - 2 = 10$$`)),
      s('angles', beam, '32', raw`\frac{C - X}{2}`, raw`\frac{32 - 12}{2}`, '10', beamSteps(26), { figure: 's-2012-blue' }),
      s('conics', crossings('3 - x'), '2', raw`\frac{X}{2D}`, raw`\frac{10}{4}`, ['2.5', number('5/2')], steps(
        'Make them equal', raw`$$3 - x = 3x - x^2$$ $$x^2 - 4x + 3 = 0$$ $$(x - 1)(x - 3) = 0$$`,
        'Find each y', raw`The points are $(1, 2)$ and $(3, 0)$.`,
        'Add', raw`$$2 + 0 = 2$$`)),
      s('sequences', between(3, 9), ['11.25', number('45/4')], '2E + X', '22.5 + 2.5', '25', steps(
        'Write the numbers', raw`Let $r$ be the common ratio. They are $3$, $3r$, $3r^2$ and $9$.`,
        'Use the last three', raw`The middle one is the average of the others: $$2(3r^2) = 3r + 9$$ $$2r^2 - r - 3 = 0$$ $$(2r - 3)(r + 1) = 0$$`,
        'Find the numbers', raw`They are positive, so $r = 1.5$. The numbers are 4.5 and 6.75.`,
        'Add', raw`$$4.5 + 6.75 = 11.25$$`)),
    ],
    [
      s('polynomials', squares(6, 2), '32', raw`\frac A4`, raw`\frac{32}{4}`, '8', squaresSteps(6, 2)),
      s('literal', drive('slower'), '12', 'B + X + 1', '12 + 8 + 1', '21', driveSteps()),
      s('angles', beam, '27', 'C - X', '27 - 21', '6', beamSteps(36), { figure: 's-2012-green' }),
      s('conics', crossings('x - 8'), '-14', raw`\frac D2 + X`, '-7 + 6', '-1', steps(
        'Make them equal', raw`$$x - 8 = 3x - x^2$$ $$x^2 - 2x - 8 = 0$$ $$(x - 4)(x + 2) = 0$$`,
        'Find each y', raw`The points are $(4, -4)$ and $(-2, -10)$.`,
        'Add', raw`$$-4 - 10 = -14$$`)),
      s('sequences', between(2, 20), ['17.5', number('35/2')], 'E - 2.5X', '17.5 + 2.5', '20', steps(
        'Write the numbers', raw`Let $r$ be the common ratio. They are $2$, $2r$, $2r^2$ and $20$.`,
        'Use the last three', raw`The middle one is the average of the others: $$2(2r^2) = 2r + 20$$ $$2r^2 - r - 10 = 0$$ $$(2r - 5)(r + 2) = 0$$`,
        'Find the numbers', raw`They are positive, so $r = 2.5$. The numbers are 5 and 12.5.`,
        'Add', raw`$$5 + 12.5 = 17.5$$`)),
    ],
    [
      s('star-operations', star(2, 3, 4), '621', raw`\frac{A}{3^3}`, raw`\frac{621}{27}`, '23', steps(
        'Do the parentheses', raw`$$2 * 3 = 2^3 - 3 = 5$$`,
        'Do the other one', raw`$$5 * 4 = 5^4 - 4 = 621$$`)),
      s('percent', raw`A man invests some money at 6 percent interest and three times as much at 3 percent. If the total income from the two investments is $\$315$, how many dollars are invested at the higher rate?`, '2100', raw`X - \frac{B}{100}`, '23 - 21', '2', steps(
        'Write an equation', raw`Let $x$ be the amount at 6%: $$0.06x + 0.03(3x) = 315$$`,
        'Solve', raw`$$0.15x = 315$$ $$x = 2100$$`)),
      s('circles', tangents(2, 6), [raw`8\sqrt2`, expression('8√2', { form: 'simplest' })], 'C^2 - X^2', '128 - 4', '124', tangentSteps(2, 6), { figure: 's-2012-pink' }),
      s('exponents', raw`Solve for $x$: $4^x - 4^{x-1} = 12$.`, '2', raw`\frac X4 + D`, '31 + 2', '33', steps(
        'Factor', raw`$4^{x-1}$ is $\frac14$ of $4^x$: $$\tfrac34 \cdot 4^x = 12$$`,
        'Solve', raw`$$4^x = 16$$ $$x = 2$$`)),
      s('logs', logTerms('sixth'), '729', '30X - E', '990 - 729', '261', logSteps(6, 'sixth')),
    ],
    [
      s('star-operations', star(4, 2, 2), '194', raw`\sqrt{A + 2}`, raw`\sqrt{196}`, '14', steps(
        'Do the parentheses', raw`$$4 * 2 = 4^2 - 2 = 14$$`,
        'Do the other one', raw`$$14 * 2 = 14^2 - 2 = 194$$`)),
      s('percent', raw`A man invests some money at 8 percent interest and twice as much at 6 percent. If the total income from the two investments is $\$250$, how many dollars are invested at the lower rate?`, '2500', raw`\frac{B}{100} - X`, '25 - 14', '11', steps(
        'Write an equation', raw`Let $x$ be the amount at 8%: $$0.08x + 0.06(2x) = 250$$`,
        'Solve', raw`$$0.2x = 250$$ $$x = 1250$$`,
        'Find the amount at 6%', raw`$$2(1250) = 2500$$`)),
      s('circles', tangents(3, 4), [raw`7\sqrt2`, expression('7√2', { form: 'simplest' })], 'X^2 - C^2', '121 - 98', '23', tangentSteps(3, 4), { figure: 's-2012-yellow' }),
      s('exponents', raw`Solve for $x$, if $3^x - 3^{x-1} = 18$.`, '3', raw`\frac{D + X}{2}`, raw`\frac{3 + 23}{2}`, '13', steps(
        'Factor', raw`$3^{x-1}$ is $\frac13$ of $3^x$: $$\tfrac23 \cdot 3^x = 18$$`,
        'Solve', raw`$$3^x = 27$$ $$x = 3$$`)),
      s('logs', logTerms('fifth'), '243', 'E - 5X', '243 - 65', '178', logSteps(5, 'fifth')),
    ],
  ],
  team: [
    [
      p('percent', raw`The populations of two cities were equal at the end of 2005. The population of city A decreased by 2.9% in 2006, increased by 8.9% in 2007, and increased by 6.9% in 2008. The population in city B increased by $r$ percent in each of the three years. If the populations of the cities were equal at the end of 2008, find the value of $r$ correct to the nearest tenth of a percent.`, number('4.2', { units: ['%', 'percent'] }), steps(
        'Multiply the changes', raw`$$(0.971)(1.089)(1.069) \approx 1.13037$$`,
        'Take the cube root', raw`City B has the same change 3 times: $$\sqrt[3]{1.13037} \approx 1.0417$$`,
        'Write it as a percent', raw`It grew about 4.17%, so $r = 4.2$.`)),
      p('number-theory', raw`Pete and a group of his friends took a bus trip. Each person paid the driver with the same combination of 9 coins and some bills. If the bus driver received $\$8.41$ in coins from the group, how many nickels did he receive?`, number('145', { units: ['nickels'] }), steps(
        'Factor the cents', raw`$841 = 29^2$, so 29 people each paid 29 cents in coins.`,
        'Make 29 cents with 9 coins', raw`29 ends in 9, so it has 4 pennies. With 9 pennies, there would be no other coins. The other 5 coins make 25 cents, so they are 5 nickels.`,
        'Multiply', raw`$$5(29) = 145$$`)),
      p('polynomials', raw`If $$(a + b + c + d + e$$ $$+ f + g + h + j)^2$$ is expanded and simplified, how many different terms are in the final answer?`, number('45', { units: ['terms'] }), steps(
        'Count the squares', raw`There are 9 letters, so there are 9 terms like $a^2$.`,
        'Count the pairs', raw`There is one term like $2ab$ for each pair: $$\frac{9 \cdot 8}{2} = 36$$`,
        'Add', raw`$$9 + 36 = 45$$`)),
      p('ratio', raw`A large square has a smaller square cut from one of its corners in such a way that the area of the remaining section equals the area of the square removed. If $x$ represents the side of the removed square and $y$ represents the length of the side of the large square, find the ratio of $x$ to $y$.`, expression('√2/2', { help: 'Type x ÷ y as a fraction, like √3/2.' }), steps(
        'Write an equation', raw`The large area is the removed part and an equal part that is left: $$y^2 = 2x^2$$`,
        'Find the ratio', raw`$$\frac{x^2}{y^2} = \frac12$$ $$\frac xy = \frac{1}{\sqrt2} = \frac{\sqrt2}{2}$$`)),
      p('complex', raw`Find $$i + 2i^2 + 3i^3 + \cdots + 2012i^{2012}$$ in simplest form, where $i = \sqrt{-1}$.`, complex('1006 - 1006i'), steps(
        'Look at four terms at a time', raw`The powers of $i$ repeat: $i$, $-1$, $-i$, 1. The first four are $$i - 2 - 3i + 4 = 2 - 2i$$`,
        'Check the next four', raw`$$5i - 6 - 7i + 8 = 2 - 2i$$ Every group of four gives the same.`,
        'Multiply', raw`There are $2012 \div 4 = 503$ groups: $$503(2 - 2i) = 1006 - 1006i$$`)),
      p('polynomials', raw`If $2x^4 - 3x^3 + ax^2 + 7x + b$ is divisible by $x^2 + x - 2$, find $\dfrac ab$.`, number('-2'), steps(
        'Factor the divisor', raw`$$x^2 + x - 2 = (x + 2)(x - 1)$$ So the polynomial is 0 at $x = 1$ and at $x = -2$.`,
        'Use x = 1', raw`$$2 - 3 + a + 7 + b = 0$$ $$a + b = -6$$`,
        'Use x = -2', raw`$$32 + 24 + 4a - 14 + b = 0$$ $$4a + b = -42$$`,
        'Solve', raw`Subtract: $3a = -36$, so $a = -12$ and $b = 6$: $$\frac{-12}{6} = -2$$`)),
      p('areas', raw`The altitudes of a triangle are 12, 15, and 20. What is the measure of the largest angle of this triangle?`, number('90', { units: ['degrees', '°'] }), steps(
        'Use the area three ways', raw`If the sides are $a$, $b$ and $c$: $$12a = 15b = 20c$$`,
        'Find the ratio of the sides', raw`Divide by 60: $$\frac a5 = \frac b4 = \frac c3$$ The sides are in the ratio $5 : 4 : 3$.`,
        'Find the largest angle', raw`A 3-4-5 triangle has a right angle: $90°$.`)),
      p('conics', raw`A communications satellite is in an elliptical orbit around Earth. The Earth's center is one focus of the orbit. The eccentricity of the orbit is 0.394, and the satellite is 14,300 kilometers from Earth's center at its closest point in the orbit. What is the satellite's distance from Earth's center at the farthest point in its orbit? Find your answer to the nearest hundred km.`, number('32900', { units: ['km', 'kilometers'] }), steps(
        'Use the closest point', raw`Eccentricity is $\frac ca$, so $c = 0.394a$: $$a - c = 14300$$ $$0.606a = 14300$$ $$a \approx 23597$$`,
        'Find the farthest point', raw`$$a + c = 1.394a \approx 32895$$`,
        'Round', raw`To the nearest hundred it is 32,900 km.`)),
    ],
    [
      p('counting', raw`In a three-digit number, the hundreds digit is greater than 5, the tens digit is greater than 4, but less than 8, and the units digit is prime. How many three-digit numbers satisfy all these conditions?`, number('48'), steps(
        'Count each digit', raw`Hundreds: 6, 7, 8, 9. Tens: 5, 6, 7. Units: 2, 3, 5, 7.`,
        'Multiply', raw`$$4 \cdot 3 \cdot 4 = 48$$`)),
      p('counting', raw`Nine children, Andy, Betty, Cathy, Deb, Ed, Fred, Guy, Helen, and Igor sit clockwise in a circle as listed. They want to pick a leader by counting clockwise to 5, have that person leave, then have the next person start the count to 5 and then that fifth person leave the circle, and so on until only one is left, the leader. If Andy wants to be the leader, then who should be the first one to start the count?`, { type: 'phrase', value: 'Cathy', also: ['C'], help: 'Type a name.' }, steps(
        'Try it with Andy first', raw`Use first letters. Starting at A, they leave in the order E, A, G, D, C, F, I, B. Helen is left.`,
        'Compare the places', raw`Helen is 7 places after Andy. So the leader is always 7 places after the one who starts, which is the same as 2 places before.`,
        'Move the start', raw`For Andy to be left, start with the child 2 places after Andy: **Cathy**.`)),
      p('coordinate', raw`Find the coordinates, both positive, of the vertex of the isosceles triangle having as its base the line segment determined by the points $(8, 3)$ and $(-3, 3)$, if its area is 66.`, pair('5/2', '15'), steps(
        'Find the height', raw`The base is 11 long: $$\tfrac12(11)h = 66$$ $$h = 12$$`,
        'Find x', raw`The vertex is above the middle of the base: $$\frac{8 - 3}{2} = 2.5$$`,
        'Find y', raw`$$3 + 12 = 15$$ Going down 12 would make it negative. The vertex is $(2.5, 15)$.`)),
      p('similarity', raw`In the diagram $\angle ABC$ and $\angle CDE$ are right angles. $AB = 4$, $BC = 5$ and $CE = 3$. Find the length of $\overline{CD}$. Give the exact answer in simplest form.`, expression('3√5/5', { form: 'simplest' }), steps(
        'Find AE', raw`$BE = 5 + 3 = 8$: $$AE = \sqrt{4^2 + 8^2} = \sqrt{80} = 4\sqrt5$$`,
        'Find similar triangles', raw`$\triangle ABE$ and $\triangle CDE$ both have a right angle, and they share angle $E$: $$\frac{CD}{CE} = \frac{AB}{AE}$$`,
        'Solve', raw`$$\frac{CD}{3} = \frac{4}{4\sqrt5} = \frac{1}{\sqrt5}$$ $$CD = \frac{3}{\sqrt5} = \frac{3\sqrt5}{5}$$`), { figure: 's-2012-similar' }),
      p('algebraic-fractions', raw`Simplify: $$\cfrac{\cfrac{3}{x - 2} - \cfrac{6}{x^2 - 4}}{\cfrac{3}{x + 2} - \cfrac{1}{2 - x}}$$`, expression('3x/(4x - 4)'), steps(
        'Find the LCD', raw`$2 - x$ is $-(x - 2)$, so $-\frac{1}{2 - x} = +\frac{1}{x - 2}$. The LCD of all four is $(x - 2)(x + 2)$.`,
        'Multiply the top and bottom by it', raw`$$\frac{3(x + 2) - 6}{3(x - 2) + (x + 2)}$$`,
        'Simplify', raw`$$\frac{3x + 6 - 6}{3x - 6 + x + 2} = \frac{3x}{4x - 4}$$`)),
      p('number-theory', raw`Find the three prime factors of $2^{22} + 1$.`, all('5', '397', '2113'), steps(
        'Make a perfect square', raw`Add and subtract $2 \cdot 2^{11} = 2^{12}$: $$(2^{11} + 1)^2 - 2^{12}$$`,
        'Factor the difference of squares', raw`$2^{12} = (2^6)^2$: $$(2049 - 64)(2049 + 64)$$ $$= (1985)(2113)$$`,
        'Finish factoring', raw`$1985 = 5(397)$. 397 and 2113 are prime, so the factors are 5, 397 and 2113.`)),
      p('counting', raw`During a party everyone shook hands with everyone else. A straggler arrives and shakes hands with only those people he knows. Altogether 68 handshakes occurred. How many people at the party did the straggler know?`, number('2', { units: ['people'] }), steps(
        'Count the handshakes', raw`With $n$ people there are $\frac{n(n - 1)}{2}$. Then the straggler adds a number from 0 to $n$.`,
        'Try values of n', raw`$n = 11$ gives 55, which needs 13 more. That is too many for 11 people. $n = 12$ gives 66, which needs 2 more. $n = 13$ gives 78, which is too big.`,
        'Answer', raw`$$68 - 66 = 2$$`)),
      p('counting', raw`Three rugs have a combined area of 200 square meters. By overlapping the rugs to cover a floor area of 140 square meters, the area that is covered by exactly two layers of rug is 24 square meters. What is the area covered by three layers of rug?`, number('18', { units: ['square meters', 'm^2'] }), steps(
        'Find the extra rug', raw`$200 - 140 = 60$ square meters of rug lie on top of other rug.`,
        'Say where it is', raw`Two layers have 1 extra layer. Three layers have 2 extra layers. If $x$ is the area with three layers: $$24 + 2x = 60$$`,
        'Solve', raw`$$2x = 36$$ $$x = 18$$`)),
    ],
  ],
});
