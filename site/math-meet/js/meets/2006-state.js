// State Meet 2006. See `state`, `p` and `s` in helpers.js. The PDF has no problem pages for Individual Rounds 1 to 4.
import { raw, number, expression, steps, drawn, review, p, s, state } from './helpers.js';

const long = (times, area) => raw`A rectangle is ${times} times as long as it is wide. If the rectangle has an area of ${area}, find its perimeter.`;
const longSteps = (times, area, width, length) => steps(
  'Write an equation', raw`Call the width $w$: $$${times}w^2 = ${area}$$ $$w^2 = ${width * width}$$`,
  'Find the sides', raw`$w = ${width}$ and the length is $${times}(${width}) = ${length}$.`,
  'Find the perimeter', raw`$$2(${width} + ${length}) = ${2 * (width + length)}$$`);
const rope = (length, knot, near) => raw`A ${length} foot long piece of rope is laid in a straight line from one point on the inner edge of a circular running track to another. A knot in the rope ${knot} feet from an end is ${near} feet from the track, measured in the shortest way. If the area inside the track equals $\pi r^2$, find $r$.`;
const ropeSteps = (length, knot, near, r) => steps(
  'Draw the diameter through the knot', raw`The shortest way to the track is along a diameter. The knot cuts it into ${near} and $2r - ${near}$.`,
  'Multiply the parts of each chord', raw`The knot cuts the rope into ${knot} and ${length - knot}. When two chords cross, the products match: $$${near}(2r - ${near}) = ${knot}(${length - knot})$$`,
  'Solve', raw`$$2r - ${near} = ${(knot * (length - knot)) / near}$$ $$r = ${r}$$`);
const product = (factors) => raw`Find the coefficient of $x^4$ in the expansion of $$${factors}$$`;
const average = (a, b, c, d) => raw`If $a = ${a}$, $b = ${b}$, $c = ${c}$, and $d = ${d}$, find $\dfrac{a + b + c}{d}$.`;
const averageSteps = (a, b, c, d) => steps(
  'Add the top', raw`$$${a} + ${b} + ${c} = ${a + b + c}$$`,
  'Divide', raw`$$\frac{${a + b + c}}{${d}} = ${(a + b + c) / d}$$`);
const fruit = (apple, banana, less, total) => raw`An apple costs ${apple} times as much as a banana. A banana costs ${banana} as much as a cantaloupe, but a date costs ${less} cents less than a cantaloupe. If a purchase of one of each of the four types of fruit costs \$${total}, how many cents does a single apple cost?`;
const boats = (miles, speed) => raw`Boat A is ${miles} miles due east of boat B. Boat B is sailing due north at ${speed} miles per hour. At what minimum speed in miles per hour must boat A sail in order to meet boat B in exactly 2 hours?`;
const boatSteps = (miles, speed, far, answer) => steps(
  'Find where they meet', raw`In 2 hours boat B goes $2(${speed}) = ${2 * speed}$ miles north.`,
  'Find how far A goes', raw`The shortest way is a straight line, the long side of a right triangle: $$\sqrt{${miles}^2 + ${2 * speed}^2} = ${far}$$`,
  'Divide by the time', raw`$$${far} \div 2 = ${answer}$$`);

export default state(2006, {
  individual: [
    null, null, null, null,
    [
      p('exponents', raw`If each of the “Θ” signs is replaced by either a multiplication ($\times$) sign or a division ($\div$) sign in the expression below, find the largest possible value of the expression. $$4 \;\Theta\; \left(\tfrac18 \;\Theta\; 4\right) \;\Theta\; \tfrac12$$`, number('256'), steps(
        'Pick the last sign', raw`Dividing by $\frac12$ doubles a number, so use $\div$ at the end.`,
        'Pick the first two', raw`The parentheses are $\frac12$ or $\frac{1}{32}$. Dividing by a small number gives a large one: $$4 \div \tfrac{1}{32} = 128$$ The other choices give 8, 2 or $\frac18$.`,
        'Finish', raw`$$128 \div \tfrac12 = 256$$`)),
      p('ratio', raw`At noon, the minute and hour hands of a clock point in the same direction. At how many minutes after noon do the hands first make a right angle? Express the answer as a mixed number of minutes.`, number('180/11', { show: '16 4/11', units: ['minutes', 'min'] }), steps(
        'Find how fast each hand turns', raw`The minute hand turns 6° each minute, and the hour hand turns $\frac12$°. So the minute hand gains $5\frac12$° each minute.`,
        'Gain 90 degrees', raw`$$90 \div \tfrac{11}{2} = \tfrac{180}{11} = 16\tfrac{4}{11}$$`)),
      p('similarity', raw`In $\triangle ABC$, $AB = 8$, $BC = 7$, $CA = 6$, and side $BC$ is extended, as shown in the figure, to a point $P$ so that $\triangle PAB$ is similar to $\triangle PCA$. Find the length of line segment $PC$.`, number('9'), steps(
        'Match the sides', raw`$$\frac{PA}{PC} = \frac{PB}{PA} = \frac{AB}{CA} = \frac86 = \frac43$$`,
        'Write both with PC', raw`Call $PC$ $x$. Then $PA = \frac43x$, and $$PB = \tfrac43 \cdot \tfrac43x = \tfrac{16}{9}x$$`,
        'Use BC', raw`$PB = PC + 7$: $$\tfrac{16}{9}x = x + 7$$ $$\tfrac79x = 7$$ $$x = 9$$`), { figure: 's-2006-triangle' }),
    ],
    [
      p('literal', raw`Given: $m$, $q$, $E$, and $B$ are non-zero constants; and $F_1$, $F_2$, $a$, and $v$ are variables. If $F_1 = qE$, $F_2 = -qvB$, and $F_1 + F_2 = ma$, find $v$ in simplest form so that $a = 0$.`, expression('E/B', { cased: true }), steps(
        'Put it all in one equation', raw`$$qE - qvB = m(0) = 0$$`,
        'Solve for v', raw`$$qvB = qE$$ Divide by $qB$, and the $q$'s cancel: $$v = \frac EB$$`)),
      p('areas', raw`The measures of the area of a regular hexagon and the length of a side of the same hexagon are equal. Find the perimeter of the hexagon. Express in simplest form.`, expression('4√3/3', { form: 'simplest' }), steps(
        'Write an equation', raw`The area is 6 equilateral triangles with side $s$: $$6 \cdot \frac{s^2\sqrt3}{4} = s$$`,
        'Solve', raw`Divide by $s$: $$\frac{3s\sqrt3}{2} = 1$$ $$s = \frac{2}{3\sqrt3} = \frac{2\sqrt3}{9}$$`,
        'Find the perimeter', raw`$$6 \cdot \frac{2\sqrt3}{9} = \frac{4\sqrt3}{3}$$`)),
      p('circles', raw`Circle $O$ has radius 4. $\overline{AB}$ is a diameter. $\overline{AC}$ is a chord of length 7. $\overline{AD}$ is another chord. If $m\angle BAC = m\angle CAD$, find $AD$.`, number('17/4'), steps(
        'Find right triangles', raw`$AB = 8$ is a diameter, so angles $ACB$ and $ADB$ are right angles. Call $\angle BAC$ $x$. $$\cos x = \frac{AC}{AB} = \frac78$$`,
        'Use the double angle', raw`$\angle BAD = 2x$: $$\cos 2x = 2\cos^2x - 1$$ $$= \tfrac{98}{64} - 1 = \tfrac{17}{32}$$`,
        'Find AD', raw`$$AD = 8 \cdot \tfrac{17}{32} = \tfrac{17}{4}$$`), { figure: 's-2006-circle' }),
    ],
  ],
  relays: [
    [
      s('percent', raw`If $x = 120$, find 62.5% of $x$.`, '75', raw`20\%\text{ of }A`, '0.2(75)', '15', steps(
        'Use a fraction', raw`$62.5\% = \frac58$: $$\tfrac58(120) = 75$$`)),
      s('areas', long(raw`$3\frac12$`, 1134), '162', raw`\frac{B + X - 7}{2}`, raw`\frac{162 + 15 - 7}{2}`, '85', longSteps('3.5', 1134, 18, 63)),
      s('circles', rope(104, 80, 16), '68', raw`\frac{10C}{X}`, raw`\frac{680}{85}`, '8', ropeSteps(104, 80, 16, 68)),
      s('polynomials', product(raw`x(x - 1)(x - 2)(x - 3)(x - 4)(x - 5)`), '85', raw`D\sqrt{2X}`, raw`85\sqrt{16}`, '340', steps(
        'See where it comes from', raw`The first $x$ always counts. For $x^4$, take $x$ from 3 of the other 5 factors and numbers from 2 of them.`,
        'Add the products of pairs', raw`The pairs come from $-1, -2, -3, -4, -5$. Square the sum and take away the squares, then halve it: $$\frac{15^2 - (1 + 4 + 9 + 16 + 25)}{2}$$`,
        'Simplify', raw`$$\frac{225 - 55}{2} = 85$$`)),
      s('counting', raw`Set $S$ has 8 elements. How many distinct subsets of $S$ containing at least 2, but not more than 6, elements can be formed?`, '238', 'X - E', '340 - 238', '102', steps(
        'Count all the subsets', raw`Each element is in or out: $2^8 = 256$`,
        'Take away the ones that are too small or too large', raw`With 0, 1, 7 and 8 elements there are $1 + 8 + 8 + 1 = 18$. $$256 - 18 = 238$$`)),
    ],
    [
      s('percent', raw`If $x = 120$, find $58\frac13$% of $x$.`, '70', raw`30\%\text{ of }A`, '0.3(70)', '21', steps(
        'Use a fraction', raw`$58\frac13\% = \frac{7}{12}$: $$\tfrac{7}{12}(120) = 70$$`)),
      s('areas', long(raw`$4\frac12$`, 1152), '176', raw`\frac{B + X - 7}{2}`, raw`\frac{176 + 21 - 7}{2}`, '95', longSteps('4.5', 1152, 16, 72)),
      s('circles', rope(108, 28, 20), '66', '3C - 2X + 10', '198 - 190 + 10', '18', ropeSteps(108, 28, 20, 66)),
      s('polynomials', product(raw`x(x - 1)(x + 2)(x - 3)(x + 4)(x - 5)`), '-23', raw`D\sqrt{2X}`, raw`-23\sqrt{36}`, '-138', steps(
        'See where it comes from', raw`The first $x$ always counts. For $x^4$, take $x$ from 3 of the other 5 factors and numbers from 2 of them.`,
        'Add the products of pairs', raw`The pairs come from $-1, 2, -3, 4, -5$, which add to $-3$. Square the sum and take away the squares, then halve it: $$\frac{(-3)^2 - (1 + 4 + 9 + 16 + 25)}{2}$$`,
        'Simplify', raw`$$\frac{9 - 55}{2} = -23$$`)),
      s('counting', raw`Set $S$ has 9 elements. How many distinct subsets of $S$ containing an odd number of elements can be formed?`, '256', 'X - E', '-138 - 256', '-394', steps(
        'Count all the subsets', raw`Each element is in or out: $2^9 = 512$`,
        'Match them up', raw`Put one element in or take it out, and odd turns to even. So exactly half of them are odd: $$512 \div 2 = 256$$`)),
    ],
    [
      s('statistics', average(17, 43, 8, 17), '4', raw`\tfrac52A`, raw`\tfrac52(4)`, '10', averageSteps(17, 43, 8, 17)),
      s('literal', fruit('two', 'one-third', 20, '1.87'), '46', '5X - B', '50 - 46', '4', steps(
        'Write each price', raw`Call the banana $b$. The apple is $2b$, the cantaloupe is $3b$, and the date is $3b - 20$.`,
        'Add them', raw`$$9b - 20 = 187$$ $$b = 23$$`,
        'Find the apple', raw`$$2(23) = 46$$`)),
      s('literal', boats(30, 8), '17', 'X - C + 1', '4 - 17 + 1', '-12', boatSteps(30, 8, 34, 17)),
      s('polynomials', raw`Find the greatest integer value of $x$ satisfying $x^3 + 9x^2 - x - 9 = 0$.`, '1', 'X - D', '-12 - 1', '-13', steps(
        'Factor in groups', raw`$$x^2(x + 9) - (x + 9) = 0$$ $$(x^2 - 1)(x + 9) = 0$$`,
        'Pick the greatest', raw`$x$ is 1, $-1$ or $-9$, so the greatest is **1**.`)),
      s('sequences', raw`A logo is made by drawing an equilateral triangle with side of length 8, then connecting the midpoints of the sides of the triangle to form another triangle, and then connecting the midpoints of the sides of the new triangle and so on until 10 triangles have been drawn. If the total length of all the line segments drawn is written in the form $\frac xy$, a fully reduced improper fraction, find $x + y$.`, '3133', raw`-\frac EX`, raw`-\frac{3133}{-13}`, '241', steps(
        'Find the pattern', raw`The first perimeter is 24. Each new triangle has sides half as long, so its perimeter is half as long.`,
        'Add 10 terms', raw`$$24 \cdot \frac{1 - \left(\frac12\right)^{10}}{1 - \frac12} = 48 \cdot \frac{1023}{1024}$$`,
        'Reduce and add', raw`It is $\frac{3069}{64}$: $$3069 + 64 = 3133$$`)),
    ],
    [
      s('statistics', average(13, 37, 16, 11), '6', raw`\tfrac52A`, raw`\tfrac52(6)`, '15', averageSteps(13, 37, 16, 11)),
      s('literal', fruit('three', 'half', 15, '2.09'), '84', '5X - B', '75 - 84', '-9', steps(
        'Write each price', raw`Call the banana $b$. The apple is $3b$, the cantaloupe is $2b$, and the date is $2b - 15$.`,
        'Add them', raw`$$8b - 15 = 209$$ $$b = 28$$`,
        'Find the apple', raw`$$3(28) = 84$$`)),
      s('literal', boats(48, 7), '25', 'X - C + 1', '-9 - 25 + 1', '-33', boatSteps(48, 7, 50, 25)),
      s('polynomials', raw`Find the greatest value of $x$ satisfying $x^3 + x^2 - 9x - 9 = 0$.`, '3', raw`\frac{2X + D}{D^2}`, raw`\frac{-66 + 3}{9}`, '-7', steps(
        'Factor in groups', raw`$$x^2(x + 1) - 9(x + 1) = 0$$ $$(x^2 - 9)(x + 1) = 0$$`,
        'Pick the greatest', raw`$x$ is 3, $-3$ or $-1$, so the greatest is **3**.`)),
      s('sequences', raw`A logo is made by drawing a square with side length 9, then by connecting the midpoints of the sides of the square to form another square, and then by connecting the midpoints of the sides of the new square and so on until 10 squares are drawn. If the total length of all the line segments drawn is written in the form $\frac xy(2 + \sqrt2)$, where $\frac xy$ is a fully reduced improper fraction, find $x + y$.`, '287', raw`-\frac EX`, raw`-\frac{287}{-7}`, '41', steps(
        'Find the pattern', raw`The first perimeter is 36. Each new square has sides $\frac{\sqrt2}{2}$ times as long, so every second square is half as long.`,
        'Pair them up', raw`The first two perimeters are 36 and $18\sqrt2$. Together they are $18(2 + \sqrt2)$. There are 5 pairs, and each is half of the one before: $$18\left(1 + \tfrac12 + \tfrac14 + \tfrac18 + \tfrac{1}{16}\right)$$`,
        'Reduce and add', raw`$$18 \cdot \tfrac{31}{16} = \tfrac{279}{8}$$ $$279 + 8 = 287$$`)),
    ],
  ],
  team: [
    [
      p('percent', raw`If $a$ is $b$% of $c$, what percent is $b$ of $a$?`, expression('10000/c', { units: ['%', 'percent'] }), steps(
        'Write the first sentence', raw`$$a = \frac{bc}{100}$$`,
        'Write the percent', raw`$$\frac ba \cdot 100 = b \cdot \frac{100}{bc} \cdot 100$$`,
        'Cancel b', raw`$$\frac{10000}{c}$$`)),
      p('circles', raw`Consider a circle of radius 2. Determine the maximum number of points that can be drawn in the plane of the circle such that each point is inside the circle, each point is at least 1 unit from the circle, and each point is at least 1 unit from each other point.`, number('7'), steps(
        'Find where the points can go', raw`At least 1 unit from the circle means within 1 unit of the center.`,
        'Place them', raw`Put one point at the center. On the circle of radius 1, points 1 unit apart make equilateral triangles with the center. So 6 of them fit, like a regular hexagon.`,
        'See why there are no more', raw`Any two points off the center must be at least 60° apart, seen from the center. So at most 6 can go around it: $$6 + 1 = 7$$`)),
      p('literal', raw`You are on a road trip. Let $x$ = the positive difference between the number of miles you have driven and the number of miles you still must drive. In terms of $x$, find the distance in miles from your current location to the midpoint of your road trip.`, expression('x/2'), steps(
        'Name the two parts', raw`Say you have driven $d$ miles and have $r$ miles left. The midpoint is at $\frac{d + r}{2}$.`,
        'Subtract', raw`$$d - \frac{d + r}{2} = \frac{d - r}{2}$$`,
        'Use x', raw`The difference between $d$ and $r$ is $x$, so the distance is $\frac x2$.`)),
      p('areas', raw`A quadrilateral has consecutive side lengths of 8, 8, 9, and 9. The two sides measuring 8 meet at a right angle. Find the least possible area of the quadrilateral.`, expression('28√2 - 32', { form: 'simplest' }), drawn('s-2006-quad', steps(
        'Draw both shapes', raw`The diagonal across the right angle is $8\sqrt2$. The 8s and the 9s can be on opposite sides of it, or on the same side. On the same side, the area is a difference.`,
        'Find each triangle', raw`The 8, 8 triangle is $\frac12(8)(8) = 32$. The 9, 9 triangle has a base of $8\sqrt2$ and a height of $$\sqrt{9^2 - (4\sqrt2)^2} = \sqrt{49} = 7$$ so its area is $\frac12(8\sqrt2)(7) = 28\sqrt2$.`,
        'Subtract', raw`The least area is $28\sqrt2 - 32$, about 7.6.`))),
      p('number-theory', raw`Elmer's secret code method for a word is: (1) Write the word backwards. (2) Replace each letter with the letter's rank in the alphabet (A is 1, B is 2, etc.). (3) Double each number. (4) If any number (after doubling) is now more than 26, subtract 27 from it. (5) Replace each number with the letter of that rank. Thus, CAT is encoded as MBF. Decode MJJSK.`, { type: 'word', value: 'SWEET' }, steps(
        'Turn letters into numbers', raw`M, J, J, S, K are 13, 10, 10, 19, 11.`,
        'Undo steps 4 and 3', raw`Every doubled number is even. So add 27 to the odd ones: 40, 10, 10, 46, 38. Then halve them: 20, 5, 5, 23, 19.`,
        'Turn them back into letters', raw`They are T, E, E, W, S. Read them backwards: **SWEET**.`)),
      p('conics', raw`Find $a$ so that the graph of the equation $y = ax^2 - 6x - 3$ is a parabola tangent to the $x$-axis.`, number('-3'), steps(
        'Use the discriminant', raw`A tangent parabola touches the $x$-axis once, so $b^2 - 4ac = 0$: $$(-6)^2 - 4(a)(-3) = 0$$`,
        'Solve', raw`$$36 + 12a = 0$$ $$a = -3$$`)),
      p('sequences', raw`Coach Cantor of the 7 student high school counting team begins practice by saying, “Okay, kids, letter yourselves from A to G, each with a different letter. Today we are doing all the natural numbers in order, beginning with 1. Player A does all the numbers except skips the middle number in each group of three. Player B does all the numbers A doesn't do, except skips the middle number in each group of three of those. C does all the numbers A and B don't do, except skips the middle one in each group of three again, and so on down to G. I'll do all the numbers nobody else does. Go.” What is Coach Cantor's first number?`, number('1094'), steps(
        'See what A skips', raw`A skips 2, 5, 8, 11, 14 and so on. The first is 2, and they are 3 apart.`,
        'See what B skips', raw`From that list B skips the second number of each three: 5, 14, 23 and so on. The first is 5, and they are 9 apart.`,
        'Find the pattern', raw`Each player's first skip adds the last gap, a power of 3: $$2,\ 5,\ 14,\ 41,\ 122,\ 365,\ 1094$$ The gaps are 3, 9, 27, 81, 243 and 729. G is the seventh player, so the coach starts at 1094.`)),
      p('functions', raw`Given the ordered pairs for the cubic polynomial function $f(x)$ below, find $f(7)$. $$\begin{array}{c|cccccc} x & 1 & 2 & 3 & 4 & 5 & 6 \\ \hline f(x) & -1 & 3 & 17 & 47 & 99 & 179 \end{array}$$`, number('293'), steps(
        'Take differences', raw`First: 4, 14, 30, 52, 80. Second: 10, 16, 22, 28. Third: 6, 6, 6. The third differences of a cubic stay the same.`,
        'Go back up', raw`The next second difference is $28 + 6 = 34$. The next first difference is $80 + 34 = 114$.`,
        'Find f(7)', raw`$$179 + 114 = 293$$`)),
    ],
    [
      p('ratio', raw`It normally takes Allie an hour to drive to work. If she drives 5 miles per hour faster, she gets to work 5 minutes sooner. How many miles does she drive to work?`, number('55', { units: ['miles', 'mi'] }), steps(
        'Write an equation', raw`In one hour she drives $d$ miles, so her speed is $d$. Going faster takes 55 minutes, which is $\frac{11}{12}$ of an hour: $$\tfrac{11}{12}(d + 5) = d$$`,
        'Solve', raw`$$11d + 55 = 12d$$ $$d = 55$$`)),
      p('sequences', raw`Find the largest integer value of $N$ satisfying: $$8 + 16 + 24 + 32 + \cdots + 8N < 1000$$`, number('15'), steps(
        'Divide by 8', raw`$$1 + 2 + 3 + \cdots + N < 125$$`,
        'Use the sum rule', raw`$$\frac{N(N + 1)}{2} < 125$$ $$N(N + 1) < 250$$`,
        'Try numbers', raw`$15(16) = 240$ works and $16(17) = 272$ is too big, so $N = 15$.`)),
      p('sequences', raw`Convert $0.\overline{857142}$ to a fraction in lowest terms.`, number('6/7'), steps(
        'Write it as a fraction', raw`Six digits repeat, so divide by six 9s: $$\frac{857142}{999999}$$`,
        'Reduce', raw`$999999 = 7(142857)$ and $857142 = 6(142857)$. So it is $\frac67$.`)),
      p('number-theory', raw`All three sides of a right triangle have natural number side lengths. The hypotenuse has length 97. Find the length of the longer leg.`, number('72'), steps(
        'Write 97 as two squares', raw`$$97 = 81 + 16 = 9^2 + 4^2$$`,
        'Build the legs', raw`For a hypotenuse $m^2 + n^2$, the legs are $m^2 - n^2$ and $2mn$: $$81 - 16 = 65$$ $$2(9)(4) = 72$$`,
        'Check', raw`$$65^2 + 72^2 = 4225 + 5184 = 9409 = 97^2$$`)),
      p('probability', raw`Elmer's Towing Service is located at the 30-mile marker of a 90-mile stretch of highway, all of which is served by Elmer's. If the location of calls is random along this stretch of highway, what is the average drive in miles from Elmer's to a call?`, number('25', { units: ['miles', 'mi'] }), steps(
        'Split the highway', raw`One third of the calls are in the first 30 miles. Their average drive is 15 miles. Two thirds are in the last 60 miles. Their average drive is 30 miles.`,
        'Find the average', raw`$$\tfrac13(15) + \tfrac23(30) = 5 + 20 = 25$$`)),
      p('circles', raw`A yo-yo is spinning as it descends on a stationary string. The axle around which the string is wrapped at a particular instant has a radius of 8 mm and the yo-yo is descending at 15 cm/s. If the radius of the yo-yo is 4 cm, find the speed in cm/s of a point $P$ around the center of the yo-yo at this instant, if it is at the very bottom of the yo-yo.`, number('75', { units: ['cm/s', 'cm per second'] }), steps(
        'Find the speed of the axle', raw`The string unwinds from the axle at 15 cm/s. So a point on the edge of the axle goes around the center at 15 cm/s.`,
        'Compare the radii', raw`The axle's radius is 0.8 cm and the yo-yo's is 4 cm: $$4 \div 0.8 = 5$$`,
        'Multiply', raw`In one turn, a point on the edge goes 5 times as far: $$5(15) = 75$$`),
      review('wording', raw`“Find the speed of a point P in cm/s, at this instant, if it is at the very bottom of the yo-yo.” The answer is 75.`, raw`It asks for the speed of $P$ around the center of the yo-yo. The answer is still 75.`, raw`75 cm/s is the speed around the center. The whole yo-yo is also moving down at 15 cm/s, so the speed of $P$ compared to the ground is $\sqrt{75^2 + 15^2}$, about 76.5.`)),
      p('counting', raw`A playing piece must be moved from the upper left corner square to the lower right corner square of a standard 8 square by 8 square chess board. Each move must be to an adjacent square, either to the right or down. If the 4 squares whose corners touch the center of the chess board are off limits for the piece, how many distinct routes are possible?`, number('982'), steps(
        'Look at the diagonal', raw`Every route crosses the long diagonal from the lower left to the upper right once, after 7 moves. Two of its 8 squares are off limits, the ones after 3 or 4 moves down.`,
        'Count the routes through each other square', raw`There are $\binom7k$ ways to get to a square with $k$ moves down, and the same number to finish. So it has $\binom7k^2$ routes.`,
        'Check the other two', raw`The blocked square before the diagonal has 3 right and 3 down. From it, both moves go to a blocked square. It is the same for the one after the diagonal. So they take away nothing new.`,
        'Add', raw`$$2(1^2 + 7^2 + 21^2) = 2(491) = 982$$`)),
      p('sequences', raw`Chickadee High School implements an “Each student calls two others” policy for emergency home notification. The scheme works as follows. Round 1: Principal calls student A. Round 2: A calls B. Round 3: A calls C and B calls D. Round 4: B calls E, C calls F, and D calls G. Thus after four rounds, 7 students have been notified. How many students will have been notified after the first twelve rounds?`, number('376'), steps(
        'Count the new students', raw`Each student calls in the next two rounds. So the new students in a round are the new ones from the last two rounds added up: 1, 1, 2, 3, 5, 8 and so on.`,
        'List 12 rounds', raw`$$1, 1, 2, 3, 5, 8, 13, 21$$ $$34, 55, 89, 144$$`,
        'Add', raw`They add up to 376.`)),
    ],
  ],
});
