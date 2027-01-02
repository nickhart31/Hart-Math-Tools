// State Meet 2017. See `state`, `p` and `s` in helpers.js.
import { raw, number, expression, interval, points, values, all, steps, review, p, s, state } from './helpers.js';

const laps = (car, other) => raw`Car A travels at 80 mph and car B travels at 90 mph on an oval 2 mile track. How many miles does ${car} travel before ${other}?`;
const lapSteps = (car, mph, miles) => steps(
  'Find how fast B gains', raw`B gains $90 - 80 = 10$ miles each hour.`,
  'Find the time to gain a lap', raw`A lap is 2 miles: $$2 \div 10 = \tfrac15 \text{ hour}$$`,
  `Find how far ${car} goes`, raw`$$${mph}\left(\tfrac15\right) = ${miles}$$`);
const kite = (side) => raw`Two opposite angles of a kite measure 60° and 90°. If each of the longer pair of sides is ${side}, its area takes on the form $m + p\sqrt q$. Find the value of $m + p + q$.`;
const kiteSteps = (side, half, area, root) => steps(
  'Draw the short diagonal', raw`It joins the ends of the two sides of ${side}. With the 60° angle between them, that triangle is equilateral, so this diagonal is ${side}.`,
  'Find the equilateral part', raw`$$\frac{\sqrt3}{4}(${side})^2 = ${root}\sqrt3$$`,
  'Find the right triangle part', raw`The other triangle is 45-45-90 with hypotenuse ${side}. Its height is ${half}: $$\tfrac12(${side})(${half}) = ${area}$$`,
  'Add', raw`The area is $${area} + ${root}\sqrt3$: $$${area} + ${root} + 3 = ${area + root + 3}$$`);
const socks = (same) => raw`A sock drawer has 2 pairs of brown socks, 3 pairs of blue socks and 3 pairs of black socks. Two socks are selected at random from the drawer. What is the probability that they are ${same ? 'both the same color' : 'not the same color'}?`;
const sameColor = [
  'Count the socks', raw`There are 4 brown, 6 blue and 6 black, which is 16 in all.`,
  'Count the pairs of one color', raw`$$\tbinom42 + \tbinom62 + \tbinom62$$ $$= 6 + 15 + 15 = 36$$`,
  'Divide by all the pairs', raw`$$\binom{16}{2} = 120$$ $$\tfrac{36}{120} = \tfrac{3}{10}$$`];
const give = (mark, larry, part) => raw`Mark has $\$${mark}$. Larry has $\$${larry}$. How much money in dollars should Mark give Larry, so that Mark will then have only ${part} as much as Larry?`;
const product = (ask) => raw`If $$\begin{bmatrix} 4 & 3 \\ 2 & -1 \\ 5 & 4 \end{bmatrix} \cdot \begin{bmatrix} -2 & 5 \\ 3 & 4 \end{bmatrix} = \begin{bmatrix} a & b \\ c & d \\ e & f \end{bmatrix}$$ find the value of $${ask}$.`;
const multiplied = ['Multiply rows by columns', raw`$$a = -8 + 9 = 1 \quad b = 20 + 12 = 32$$ $$c = -4 - 3 = -7 \quad d = 10 - 4 = 6$$ $$e = -10 + 12 = 2 \quad f = 25 + 16 = 41$$`];
const spread = (left, right) => raw`If $0° \le \theta < 360°$, find the positive difference between the maximum and minimum values of the solutions for the equation $$${left} = ${right}$$`;

export default state(2017, {
  individual: [
    [
      p('number-theory', raw`Determine the greatest common factor for 154 and 242.`, number('22'), steps(
        'Factor each number', raw`$$154 = 2 \cdot 7 \cdot 11$$ $$242 = 2 \cdot 11 \cdot 11$$`,
        'Use what they share', raw`$$2 \cdot 11 = 22$$`)),
      p('probability', raw`What is the probability of choosing an odd prime number from the set of the first 50 positive integers?`, number('7/25'), steps(
        'List the odd primes', raw`3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43 and 47. There are 14.`,
        'Divide', raw`$$\tfrac{14}{50} = \tfrac{7}{25}$$`)),
      p('coordinate', raw`Two lines intersect at $(4, 5)$. Each line crosses the line $x = 10$. One crosses at $(10, 10)$ and the other at $(10, -3)$. Find the sum of the values of the $y$-coordinates of the $y$-intercepts of both lines.`, number('12'), steps(
        'Find the slopes', raw`$$\frac{10 - 5}{10 - 4} = \frac56$$ $$\frac{-3 - 5}{10 - 4} = -\frac43$$`,
        'Go back to x = 0', raw`From $(4, 5)$ go 4 to the left: $$5 - 4\left(\tfrac56\right) = \tfrac53$$ $$5 + 4\left(\tfrac43\right) = \tfrac{31}{3}$$`,
        'Add', raw`$$\tfrac53 + \tfrac{31}{3} = 12$$`)),
    ],
    [
      p('literal', raw`Solve $ax + b = cx - 1$ for $x$.`, expression('(b + 1)/(c - a)'), steps(
        'Put the x terms on one side', raw`$$b + 1 = cx - ax$$`,
        'Factor out x', raw`$$b + 1 = (c - a)x$$`,
        'Divide', raw`$$x = \frac{b + 1}{c - a}$$`)),
      p('areas', raw`Three equilateral triangles, each with a height of 6, form an isosceles trapezoid. Find the area of the trapezoid. Express it in simplest form.`, expression('36√3', { form: 'simplest' }), steps(
        'Find the side', raw`Half of a side is $\frac{6}{\sqrt3} = 2\sqrt3$, so a side is $4\sqrt3$.`,
        'Find one triangle', raw`$$\tfrac12(4\sqrt3)(6) = 12\sqrt3$$`,
        'Multiply by 3', raw`$$3(12\sqrt3) = 36\sqrt3$$`)),
      p('conics', raw`If the equation of the parabola, having points $(6, 0)$, $(2, -4)$ and $(10, 0)$, takes on the form $y = ax^2 + bx + c$ or $x = ay^2 + by + c$, find $a + b + c$.`, number('-45/8'), steps(
        'Pick the form', raw`Two points have the same $y$, and the third is not between them. So it opens up or down: $$y = a(x - 6)(x - 10)$$`,
        'Use the third point', raw`$$-4 = a(-4)(-8)$$ $$a = -\tfrac18$$`,
        'Put in x = 1', raw`$a + b + c$ is the value of $y$ when $x = 1$: $$-\tfrac18(-5)(-9) = -\tfrac{45}{8}$$`)),
    ],
    [
      p('statistics', raw`The mean of the set of numbers $x$, $5$, $-2$, $x$, $7$, $x$, $9$ is 4. What is the sum of the mean, median, mode and range?`, number('21'), steps(
        'Find x', raw`The 7 numbers add to $7(4) = 28$: $$3x + 19 = 28$$ $$x = 3$$`,
        'Put them in order', raw`$-2, 3, 3, 3, 5, 7, 9$`,
        'Find each one', raw`Mean 4, median 3, mode 3, range $9 - (-2) = 11$.`,
        'Add', raw`$$4 + 3 + 3 + 11 = 21$$`)),
      p('areas', raw`The volume of a rectangular pyramid is 40. The length and width of the base, and the height form three consecutive integers. Find the sum of these three dimensions.`, number('15'), steps(
        'Use the volume of a pyramid', raw`$$\tfrac13 lwh = 40$$ $$lwh = 120$$`,
        'Find the integers', raw`$4 \cdot 5 \cdot 6 = 120$.`,
        'Add', raw`$$4 + 5 + 6 = 15$$`)),
      p('inequalities', raw`Find all values of $x$, such that $|x^2 - 4| \ge |4x|$.`, interval('x ≤ -2 - 2√2 or 2 - 2√2 ≤ x ≤ -2 + 2√2 or x ≥ 2 + 2√2'), steps(
        'Find where the sides are equal', raw`$x^2 - 4 = 4x$ gives $x = 2 \pm 2\sqrt2$. $x^2 - 4 = -4x$ gives $x = -2 \pm 2\sqrt2$.`,
        'Put them in order', raw`They are about $-4.8$, $-0.8$, $0.8$ and $4.8$.`,
        'Test each part', raw`$$\begin{array}{c|c|c} x & |x^2 - 4| & |4x| \\ \hline -5 & 21 & 20 \\ -2 & 0 & 8 \\ 0 & 4 & 0 \\ 2 & 0 & 8 \\ 5 & 21 & 20 \end{array}$$ It is true for $-5$, 0 and 5.`,
        'Write the answer', raw`$$x \le -2 - 2\sqrt2$$ $$2 - 2\sqrt2 \le x \le -2 + 2\sqrt2$$ $$x \ge 2 + 2\sqrt2$$`)),
    ],
    [
      p('number-theory', raw`Find all pairs of positive prime numbers whose sum is 24. Express each answer in ordered pair form: (smaller, larger).`, points([['5', '19'], ['7', '17'], ['11', '13']]), steps(
        'List the primes under 24', raw`2, 3, 5, 7, 11, 13, 17, 19, 23`,
        'Subtract each from 24', raw`$24 - 2 = 22$ and $24 - 3 = 21$ are not prime. The others work: $$5 + 19$$ $$7 + 17$$ $$11 + 13$$`)),
      p('angles', raw`The sum of the measures of angles $A$, $B$, $C$ and $D$ is 180°. $\angle B$ is the complement of $\angle C$, $m\angle A = 2(m\angle B)$ and $m\angle C = 1.25(m\angle D)$. Find $m\angle A + m\angle B$.`, number('45', { units: ['degrees', '°'] }), steps(
        'Write each one with C', raw`$$B = 90 - C$$ $$A = 180 - 2C$$ $$D = \tfrac45C$$`,
        'Add them', raw`$$270 - 2C + \tfrac45C = 180$$ $$\tfrac65C = 90$$ $$C = 75$$`,
        'Find A and B', raw`$B = 15$ and $A = 30$: $$30 + 15 = 45$$`)),
      p('exponents', raw`Find all value(s) of $x$ such that $$\sqrt{9x + 12} - \sqrt{3x - 2} = \sqrt{6x + 2}$$`, number('5/3'), steps(
        'Square both sides', raw`$$12x + 10 - 2\sqrt{(9x + 12)(3x - 2)}$$ $$= 6x + 2$$`,
        'Get the root alone', raw`$$3x + 4 = \sqrt{27x^2 + 18x - 24}$$`,
        'Square again', raw`$$9x^2 + 24x + 16$$ $$= 27x^2 + 18x - 24$$ $$0 = 9x^2 - 3x - 20$$ $$0 = (3x + 4)(3x - 5)$$`,
        'Check', raw`$x = \frac53$: $\sqrt{27} - \sqrt3 = 2\sqrt3 = \sqrt{12}$, which works. $x = -\frac43$ makes $3x - 2$ negative, so it doesn't.`)),
    ],
    [
      p('matrices', raw`Evaluate $$\begin{vmatrix} 2 & -3 & 4 \\ 4 & 2 & -3 \\ 3 & 4 & -2 \end{vmatrix}$$`, number('59'), steps(
        'Go across the top row', raw`$$\begin{aligned} & 2(-4 + 12) \\ & + 3(-8 + 9) \\ & + 4(16 - 6) \end{aligned}$$`,
        'Add', raw`$$16 + 3 + 40 = 59$$`)),
      p('star-operations', raw`If $x * y = 2x - y^2$ and $x \mathbin{\#} y = \frac xy$, find $(2 * 7) \mathbin{\#} (7 * 2)$ in simplest form.`, number('-9/2'), steps(
        'Do the parentheses', raw`$$2 * 7 = 4 - 49 = -45$$ $$7 * 2 = 14 - 4 = 10$$`,
        'Divide', raw`$$\frac{-45}{10} = -\frac92$$`)),
      p('conics', raw`The ellipse $$9x^2 + 4y^2 - 18x + 8y - 23 = 0$$ is moved 4 units to the right, then raised 5 units and finally rotated 90° about the center of the ellipse. What are the coordinates of the endpoints of the major axis once it has been moved and rotated?`, points([['8', '4'], ['2', '4']]), steps(
        'Complete the squares', raw`$$9(x - 1)^2 + 4(y + 1)^2 = 36$$ $$\frac{(x - 1)^2}{4} + \frac{(y + 1)^2}{9} = 1$$`,
        'Move the center', raw`It starts at $(1, -1)$ and moves to $(5, 4)$.`,
        'Turn it', raw`The major axis went up and down, 3 each way. Now it goes left and right: $$(5 \pm 3, 4)$$ These are $(8, 4)$ and $(2, 4)$.`)),
    ],
    [
      p('percent', raw`An item was sold for $\$25.97$ after a 6% sales tax was charged. How much money was paid for the sales tax?`, number('1.47'), steps(
        'Find the price before tax', raw`$$1.06x = 25.97$$ $$x = 24.50$$`,
        'Subtract', raw`$$25.97 - 24.50 = 1.47$$`)),
      p('exponents', raw`If $\dfrac{x^{a^2}}{x^{b^2}} = x^{24}$, where $x > 1$ and $a + b = 4$, find the value of $a - b$.`, number('6'), steps(
        'Subtract the exponents', raw`$$a^2 - b^2 = 24$$`,
        'Factor', raw`$$(a + b)(a - b) = 24$$ $$4(a - b) = 24$$ $$a - b = 6$$`)),
      p('logs', raw`$$\log_5 6 + \log_{625} 2 + \log_{25} 3 = \log_5 N$$ Find $N$ in simplest radical form.`, expression('6∜18', { help: 'You can type a fourth root with a power, like 6*18^(1/4).' }), steps(
        'Change them all to base 5', raw`$625 = 5^4$ and $25 = 5^2$: $$\log_{625} 2 = \log_5 2^{1/4}$$ $$\log_{25} 3 = \log_5 3^{1/2}$$`,
        'Multiply', raw`$$N = 6 \cdot 2^{1/4} \cdot 3^{1/2}$$`,
        'Use fourth roots', raw`$3^{1/2} = 9^{1/4}$, so $$N = 6(2 \cdot 9)^{1/4} = 6\sqrt[4]{18}$$`)),
    ],
  ],
  relays: [
    [
      s('matrices', raw`The lines $8x - 5y = -3$ and $4x - 3y = -5$ intersect at point $A$. Find the sum of the coordinates of $A$.`, '11', '2A', '2(11)', '22', steps(
        'Make the x terms cancel', raw`Subtract twice the second from the first: $$-5y + 6y = -3 + 10$$ $$y = 7$$`,
        'Find x', raw`$$4x - 21 = -5$$ $$x = 4$$`,
        'Add', raw`$$4 + 7 = 11$$`)),
      s('ratio', laps('B', 'he gains a lap on A'), '18', raw`\frac{X + B}{2}`, raw`\frac{22 + 18}{2}`, '20', lapSteps('B', 90, 18)),
      s('areas', kite(12), '75', '1.5X + C', '1.5(20) + 75', '105', kiteSteps(12, 6, 36, 36)),
      s('inequalities', raw`Find the largest value of $x$ which does not satisfy $|2x - 5| < 4x + 3$.`, '1/3', 'DX - 2', raw`\tfrac13(105) - 2`, '33', steps(
        'Split it in two', raw`$2x - 5 < 4x + 3$ gives $x > -4$. $2x - 5 > -(4x + 3)$ gives $x > \frac13$.`,
        'Put them together', raw`Both are true when $x > \frac13$.`,
        'Find the largest that fails', raw`$\frac13$ itself does not work, and everything above it does.`)),
      s('probability', socks(true), '3/10', raw`\frac XE`, raw`33 \div \tfrac{3}{10}`, '110', steps(...sameColor)),
    ],
    [
      s('matrices', raw`The lines $9x + 7y = -3$ and $4x + 5y = 10$ intersect at point $B$. Find the product of the coordinates of $B$.`, '-30', raw`-\tfrac12A`, raw`-\tfrac12(-30)`, '15', steps(
        'Make the y terms cancel', raw`Take 5 times the first, and subtract 7 times the second: $$17x = -85$$ $$x = -5$$`,
        'Find y', raw`$$-20 + 5y = 10$$ $$y = 6$$`,
        'Multiply', raw`$$-5(6) = -30$$`)),
      s('ratio', laps('A', 'B gains a lap on A'), '16', '2X - B', '2(15) - 16', '14', lapSteps('A', 80, 16)),
      s('areas', kite(6), '21', '2C - X', '2(21) - 14', '28', kiteSteps(6, 3, 9, 9)),
      s('inequalities', raw`Find the smallest value of $x$ which does not satisfy $|2x - 5| > 4x + 3$.`, '1/3', 'X - 7D', raw`28 - 7\left(\tfrac13\right)`, '77/3', steps(
        'Split it in two', raw`$2x - 5 > 4x + 3$ gives $x < -4$. $2x - 5 < -(4x + 3)$ gives $x < \frac13$.`,
        'Put them together', raw`It is true when either one is true, which is $x < \frac13$.`,
        'Find the smallest that fails', raw`$\frac13$ itself does not work, and everything below it does.`)),
      s('probability', socks(false), '7/10', raw`\frac XE`, raw`\tfrac{77}{3} \div \tfrac{7}{10}`, '110/3', steps(...sameColor,
        'Subtract from 1', raw`$$1 - \tfrac{3}{10} = \tfrac{7}{10}$$`)),
    ],
    [
      s('exponents', raw`If $$\frac{15x^3y^2 \cdot 16x^2y^5}{24x^4y^4} = ax^my^n$$ find the value of $amn$.`, '30', raw`\tfrac13A`, raw`\tfrac13(30)`, '10', steps(
        'Simplify', raw`$$\frac{240x^5y^7}{24x^4y^4} = 10xy^3$$`,
        'Multiply', raw`$$10(1)(3) = 30$$`)),
      s('literal', give('3.32', '4.48', 'one-half'), ['0.72', number('0.72')], '10BX', '10(0.72)(10)', '72', steps(
        'Write an equation', raw`If Mark gives $x$: $$3.32 - x = \tfrac12(4.48 + x)$$`,
        'Solve', raw`$$6.64 - 2x = 4.48 + x$$ $$3x = 2.16$$ $$x = 0.72$$`)),
      s('similarity', raw`An 8-15-17 triangle is similar to a smaller triangle whose shortest side is 6. What is the area of the smaller triangle?`, '135/4', '4C - X', raw`4\left(\tfrac{135}{4}\right) - 72`, '63', steps(
        'Find the first area', raw`8-15-17 is a right triangle: $$\tfrac12(8)(15) = 60$$`,
        'Square the ratio of the sides', raw`$$\left(\tfrac68\right)^2 = \tfrac{9}{16}$$`,
        'Multiply', raw`$$60\left(\tfrac{9}{16}\right) = \tfrac{135}{4}$$`)),
      s('matrices', product('a + b + c + d + e + f'), '75', raw`X - \frac D3`, raw`63 - \frac{75}{3}`, '38', steps(...multiplied,
        'Add', raw`$$1 + 32 - 7 + 6 + 2 + 41 = 75$$`)),
      s('trig-identities', spread(raw`\tan^2\theta + \sin^2\theta`, raw`2 - \cos^2\theta`), '270', raw`X + \frac{E}{10}`, raw`38 + \frac{270}{10}`, '65', steps(
        'Use sin² + cos² = 1', raw`Add $\cos^2\theta$ to both sides: $$\tan^2\theta + 1 = 2$$ $$\tan\theta = \pm1$$`,
        'List the solutions', raw`45°, 135°, 225° and 315°.`,
        'Subtract', raw`$$315 - 45 = 270$$`)),
    ],
    [
      s('exponents', raw`If $$\frac{30x^5y^7 \cdot 24x^2y^4}{36x^3y^3} = ax^my^n$$ find $\dfrac{am}{n}$.`, '10', '2A', '2(10)', '20', steps(
        'Simplify', raw`$$\frac{720x^7y^{11}}{36x^3y^3} = 20x^4y^8$$`,
        'Put the numbers in', raw`$$\frac{20(4)}{8} = 10$$`)),
      s('literal', give('3.50', '4.30', 'one-fifth'), ['2.20', number('2.20')], 'BX', '2.20(20)', '44', steps(
        'Write an equation', raw`If Mark gives $x$: $$3.50 - x = \tfrac15(4.30 + x)$$`,
        'Solve', raw`$$17.50 - 5x = 4.30 + x$$ $$6x = 13.20$$ $$x = 2.20$$`)),
      s('similarity', raw`A 10-12-20 triangle is similar to a larger triangle whose second largest side is 30. What is the perimeter of the larger triangle?`, '105', raw`\frac{4C + 20}{X}`, raw`\frac{420 + 20}{44}`, '10', steps(
        'Find the ratio', raw`The middle side goes from 12 to 30: $$\tfrac{30}{12} = \tfrac52$$`,
        'Use the perimeter', raw`$10 + 12 + 20 = 42$: $$\tfrac52(42) = 105$$`),
      review('wording', raw`It starts with a 9-12-21 triangle.`, raw`It starts with a 10-12-20 triangle.`, raw`$9 + 12 = 21$, so a 9-12-21 triangle would be flat. It can't be drawn. The new one has the same middle side and the same perimeter, so the answer is still 105.`)),
      s('matrices', product('a + b + c - (d + e + f)'), '-23', '2X - D', '2(10) + 23', '43', steps(...multiplied,
        'Put them together', raw`$$1 + 32 - 7 = 26$$ $$6 + 2 + 41 = 49$$ $$26 - 49 = -23$$`)),
      s('trig-identities', spread(raw`\tan^2\theta + \cos^2\theta`, raw`4 - \sin^2\theta`), '240', raw`X - \frac{E}{10}`, raw`43 - \frac{240}{10}`, '19', steps(
        'Use sin² + cos² = 1', raw`Add $\sin^2\theta$ to both sides: $$\tan^2\theta + 1 = 4$$ $$\tan\theta = \pm\sqrt3$$`,
        'List the solutions', raw`60°, 120°, 240° and 300°.`,
        'Subtract', raw`$$300 - 60 = 240$$`)),
    ],
  ],
  team: [
    [
      p('circles', raw`In the circle, chords $\overline{AB}$ and $\overline{CD}$ cross at $P$ and $PB = \frac23CP$. If $AP = 4$, find the measure of $\overline{DP}$.`, number('8/3'), steps(
        'Use the chords rule', raw`The two parts of one chord multiply to the same number as the two parts of the other: $$AP \cdot PB = CP \cdot DP$$`,
        'Put the values in', raw`$$4\left(\tfrac23CP\right) = CP \cdot DP$$`,
        'Divide by CP', raw`$$DP = \tfrac83$$`), { figure: 's-2017-chords' }),
      p('areas', raw`A rectangular pyramid has base dimensions of 2 yards 1 foot 3 inches by 1 yard 2 inches. Its height is 16 inches. Find its volume in cubic feet.`, number('551/54'), steps(
        'Change to feet', raw`$$6 + 1 + \tfrac{3}{12} = \tfrac{29}{4}$$ $$3 + \tfrac{2}{12} = \tfrac{19}{6}$$ $$\tfrac{16}{12} = \tfrac43$$`,
        'Use the volume of a pyramid', raw`$$\tfrac13 \cdot \tfrac{29}{4} \cdot \tfrac{19}{6} \cdot \tfrac43 = \tfrac{551}{54}$$ This is $10\frac{11}{54}$.`)),
      p('percent', raw`The bill for cable TV, Internet and telephone service is changing. Currently cable is 60% of the bill, Internet service is 20% of the bill and telephone service is 20% of the bill. Internet is increasing by 50% over its former price. Telephone service is staying at the same price. Cable is increasing by 25% of its former price. The bill for the first month of changes is $\$250$. What would have been the bill using the former charges?`, number('200'), steps(
        'Write the new bill', raw`With an old bill of $x$: $$1.25(0.6x) + 1.5(0.2x) + 0.2x$$ $$= 0.75x + 0.3x + 0.2x = 1.25x$$`,
        'Solve', raw`$$1.25x = 250$$ $$x = 200$$`)),
      p('matrices', raw`If $x + y + 2z = 1$, $3x - 4y - 5z = 4\frac12$ and $4x + 3y + 2z = 2$, find $x + y + z$.`, number('1/2'), steps(
        'Get rid of z', raw`Third minus first: $3x + 2y = 1$. Five times the first plus twice the second: $11x - 3y = 14$.`,
        'Solve those two', raw`Three times the first plus twice the second: $$31x = 31$$ $$x = 1, \ y = -1$$`,
        'Find z', raw`$$1 - 1 + 2z = 1$$ $$z = \tfrac12$$`,
        'Add', raw`$$1 - 1 + \tfrac12 = \tfrac12$$`)),
      p('algebraic-fractions', raw`Simplify: $$\frac{2x + 3}{x + 5} - \frac{3x + 2}{x - 5} + \frac{2x^2 + 13x + 55}{x^2 - 25}$$`, expression('(x - 6)/(x + 5)'), steps(
        'Use one denominator', raw`The tops over $(x + 5)(x - 5)$ are: $$(2x + 3)(x - 5) = 2x^2 - 7x - 15$$ $$(3x + 2)(x + 5) = 3x^2 + 17x + 10$$`,
        'Put the top together', raw`$$\begin{aligned} & 2x^2 - 7x - 15 \\ & - 3x^2 - 17x - 10 \\ & + 2x^2 + 13x + 55 \end{aligned}$$ $$= x^2 - 11x + 30$$`,
        'Factor and cancel', raw`$$\frac{\cancel{(x - 5)}(x - 6)}{(x + 5)\cancel{(x - 5)}} = \frac{x - 6}{x + 5}$$`)),
      p('functions', raw`At what point does the function $$f(x) = \frac{4}{x - 1} - \frac{x + 3}{x^2 - 1}$$ cross one of its asymptotes?`, { type: 'pair', value: ['-1/3', '0'] }, steps(
        'Write one fraction', raw`$$\frac{4(x + 1) - (x + 3)}{x^2 - 1} = \frac{3x + 1}{x^2 - 1}$$`,
        'Find the horizontal asymptote', raw`A graph can't cross a vertical asymptote. The bottom has the higher power, so the horizontal one is $y = 0$.`,
        'Find where it crosses', raw`$$3x + 1 = 0$$ $$x = -\tfrac13$$ The point is $\left(-\frac13, 0\right)$.`)),
      p('sequences', raw`Series $A$ is $a_1, a_2, a_3, \ldots$ Series $B$ is $b_1, b_2, b_3, \ldots$ Series $C$ is $a_1 + b_1,$ $a_2 + b_2,$ $a_3 + b_3, \ldots$ Series $A$ and $B$ are arithmetic. In Series $A$, the 21st term is 345 and the 35th term is 527. In Series $B$, the 17th term is 287 and the 38th term is 602. What is the sum of the first 38 terms of $C$?`, number('24700'), steps(
        'Find series A', raw`$$d = \frac{527 - 345}{14} = 13$$ $$a_1 = 345 - 20(13) = 85$$`,
        'Find series B', raw`$$d = \frac{602 - 287}{21} = 15$$ $$b_1 = 287 - 16(15) = 47$$`,
        'Find series C', raw`It starts at $85 + 47 = 132$ and goes up by 28. The 38th term is $132 + 37(28) = 1168$.`,
        'Add', raw`$$\tfrac{38}{2}(132 + 1168) = 24700$$`)),
      p('trig-identities', raw`Find all $\theta$ where $0° \le \theta < 360°$ for which $$\cos^2\theta\csc\theta - \cot\theta = \sin\theta$$`, all('120', '240'), steps(
        'Multiply by sin', raw`$$\cos^2\theta - \cos\theta = \sin^2\theta$$`,
        'Use only cos', raw`$$\cos^2\theta - \cos\theta = 1 - \cos^2\theta$$ $$2\cos^2\theta - \cos\theta - 1 = 0$$ $$(2\cos\theta + 1)(\cos\theta - 1) = 0$$`,
        'Solve', raw`$\cos\theta = 1$ gives 0°, where $\csc\theta$ has no value. $\cos\theta = -\frac12$ gives **120°** and **240°**.`)),
    ],
    [
      p('exponents', raw`$$a^{5/4} \cdot b^{1/6} \cdot c^{3/2} = \sqrt[q]{a^nb^pc^r}$$ where $n$, $p$, $r$ and $q$ are the smallest possible positive integers. Find the value of $n + p + r + q$.`, number('47'), steps(
        'Use one denominator', raw`The LCM of 4, 6 and 2 is 12: $$a^{15/12} \cdot b^{2/12} \cdot c^{18/12}$$`,
        'Write it as a root', raw`$$\sqrt[12]{a^{15}b^2c^{18}}$$`,
        'Add', raw`$$15 + 2 + 18 + 12 = 47$$`)),
      p('areas', raw`Given: $\overline{AB} \parallel \overline{FE} \parallel \overline{CD}$, $\overline{AF} \parallel \overline{BC} \parallel \overline{DE}$, $\overline{BM} \perp \overline{FE}$, $BC = CD$, $DE = 4$, $M$ is the midpoint of $\overline{FE}$ and $FC = 5$. Find the area of hexagon $ABCDEF$.`, number('33'), steps(
        'Find FM', raw`$CM = DE = 4$, so triangle $FCM$ is 3-4-5 and $FM = 3$.`,
        'Find the other sides', raw`$M$ is the midpoint, so $ME = 3$. Then $CD = 3$ and $BC = 3$.`,
        'Add two rectangles', raw`$ABMF$ is 3 by 7 and $CDEM$ is 3 by 4: $$21 + 12 = 33$$`), { figure: 's-2017-hexagon' }),
      p('ratio', raw`Ben takes 12 hours to do a certain job. Al can do the same job in 16 hours. Al starts the job at 6:00 AM. Ben comes to work at 8:00 AM. Before they finish, Al takes a 2 hour lunch break. To the nearest minute, at what time will they finish the job? Specify AM or PM.`, { type: 'time', value: '2:51 PM' }, steps(
        'Count the hours', raw`Say Ben works $T$ hours. Al starts 2 hours before Ben and has a 2 hour lunch, so Al works $T$ hours too.`,
        'Add their parts', raw`$$\tfrac{T}{12} + \tfrac{T}{16} = 1$$ $$7T = 48$$ $$T = 6\tfrac67$$`,
        'Change to minutes', raw`$\frac67(60)$ is about 51. So it is 6 hours and 51 minutes after 8:00 AM: **2:51 PM**.`)),
      p('logs', raw`If $$\log_{x - 2}[(x^3 - 6x^2 + 12x - 8)(\sqrt{x - 2})] = n$$ find $n$.`, number('7/2'), steps(
        'Factor the cube', raw`$$x^3 - 6x^2 + 12x - 8 = (x - 2)^3$$`,
        'Add the exponents', raw`$$(x - 2)^3(x - 2)^{1/2} = (x - 2)^{7/2}$$ So $n = \frac72$.`)),
      p('complex', raw`If $$\frac{2 + 3i}{4 - i}(1 + i) + (2 - i)^{-1} = a + bi$$ find $a + b$ in simplest form.`, number('101/85'), steps(
        'Multiply on top', raw`$$(2 + 3i)(1 + i) = -1 + 5i$$`,
        'Divide by 4 - i', raw`$$\frac{(-1 + 5i)(4 + i)}{17} = \frac{-9 + 19i}{17}$$`,
        'Find the other part', raw`$$\frac{1}{2 - i} = \frac{2 + i}{5}$$`,
        'Add', raw`$$\frac{-45 + 95i + 34 + 17i}{85} = \frac{-11 + 112i}{85}$$ $$a + b = \tfrac{101}{85}$$`)),
      p('functions', raw`Find the domain of $f(x)$, if $$f(x) = \cfrac{3}{1 - \cfrac{2}{x - \cfrac{1}{x - 2}}}$$`, interval('x ≠ 1, x ≠ 2, x ≠ 3, x ≠ 1 + √2, x ≠ 1 - √2', { show: 'all real numbers except 1, 2, 3 and 1 ± √2', help: 'You can type: all reals except, and then the numbers. Type ± as +-, like 4 +- sqrt(3).' }), steps(
        'Look at the inside fraction', raw`$x - 2$ can't be 0, so $x \ne 2$.`,
        'Look at the middle fraction', raw`$$x - \frac{1}{x - 2} = \frac{x^2 - 2x - 1}{x - 2}$$ This can't be 0, so $x \ne 1 \pm \sqrt2$.`,
        'Look at the outside fraction', raw`$$1 - \frac{2(x - 2)}{x^2 - 2x - 1} = \frac{x^2 - 4x + 3}{x^2 - 2x - 1}$$ The top is $(x - 1)(x - 3)$, so $x \ne 1$ and $x \ne 3$.`)),
      p('coordinate', raw`Quadrilateral $ABCD$ has coordinates $A(-5, 12)$, $B(-3, -9)$, $C(10, -2)$ and $D(16, 21)$. Find the area of the quadrilateral.`, number('358'), steps(
        'Use the shoelace rule', raw`For each side find $x_1y_2 - x_2y_1$: $$AB: 45 + 36 = 81$$ $$BC: 6 + 90 = 96$$ $$CD: 210 + 32 = 242$$ $$DA: 192 + 105 = 297$$`,
        'Add and take half', raw`$$\tfrac12(716) = 358$$`)),
      p('algebraic-fractions', raw`If $x \ne -3$, $-1$ or $\frac35$, find all value(s) of $x$ so that $$\frac{x + 2}{x + 3} - \frac{x - 2}{x + 1} = \frac{2x + 1}{5x - 3}$$`, values('3', '(-5 + √97)/4', '(-5 - √97)/4'), steps(
        'Put the left side together', raw`$$\frac{x^2 + 3x + 2 - (x^2 + x - 6)}{(x + 3)(x + 1)}$$ $$= \frac{2x + 8}{x^2 + 4x + 3}$$`,
        'Cross multiply', raw`$$(2x + 8)(5x - 3)$$ $$= (2x + 1)(x^2 + 4x + 3)$$`,
        'Put it all on one side', raw`$$2x^3 - x^2 - 24x + 27 = 0$$`,
        'Factor', raw`$x = 3$ works: $$(x - 3)(2x^2 + 5x - 9) = 0$$ $$x = 3 \text{ or } \frac{-5 \pm \sqrt{97}}{4}$$`)),
    ],
  ],
});
