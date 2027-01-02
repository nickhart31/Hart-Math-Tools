// State Meet 2004. See `state`, `p` and `s` in helpers.js. The PDF has no problem pages for the relays.
import { raw, number, expression, points, values, all, complex, steps, review, p, state } from './helpers.js';

export default state(2004, {
  individual: [
    [
      p('statistics', raw`The ordered list of numbers 18, 21, 24, $a$, 36, 37, $b$ has a median of 30 and a mean of 32. Find the positive difference between $a$ and $b$.`, number('28'), steps(
        'Use the median', raw`There are 7 numbers, and $a$ is in the middle: $a = 30$`,
        'Use the mean', raw`The sum is $7(32) = 224$. The other six add to 166: $$b = 224 - 166 = 58$$`,
        'Subtract', raw`$$58 - 30 = 28$$`)),
      p('angles', raw`The consecutive angles of a trapezoid form an arithmetic sequence. If the smallest angle is 75°, what is the largest?`, number('105', { units: ['degrees', '°'] }), steps(
        'Add the angles', raw`Call the step $d$. The four angles add to 360: $$4(75) + 6d = 360$$`,
        'Solve', raw`$$6d = 60$$ $$d = 10$$`,
        'Find the largest', raw`$$75 + 3(10) = 105$$`)),
      p('number-theory', raw`The product of the ages of three children is 1872. The children's ages are the same number of years apart. What is the sum of their ages?`, number('39'), steps(
        'Factor', raw`$$1872 = 2^4 \cdot 3^2 \cdot 13$$`,
        'Guess the middle age', raw`The ages are evenly spaced, so the middle one is close to the cube root, which is about 12.3. Try 13: the other two multiply to $1872 \div 13 = 144$.`,
        'Find the other two', raw`They must add to 26 and multiply to 144: 8 and 18. Both are 5 away from 13.`,
        'Add', raw`$$8 + 13 + 18 = 39$$`)),
    ],
    [
      p('areas', raw`The perimeter of a rectangle is 46. The area of the rectangle is 120. Find the shorter side of the rectangle.`, number('8'), steps(
        'Write an equation', raw`The two sides add to 23: $$x(23 - x) = 120$$`,
        'Factor', raw`$$x^2 - 23x + 120 = 0$$ $$(x - 8)(x - 15) = 0$$`,
        'Pick the shorter', raw`The sides are 8 and 15, so it is **8**.`)),
      p('ratio', raw`A train that is 0.5 miles long travels at a steady rate of 50 mph. If it enters a two-mile tunnel at exactly 2:00 PM, at what time will the rear of the train emerge from the tunnel?`, { type: 'time', value: '2:03 PM' }, steps(
        'Find the distance', raw`The front goes through the tunnel and then one more train length: $2 + 0.5 = 2.5$ miles.`,
        'Find the time', raw`$$\tfrac{2.5}{50} = \tfrac{1}{20} \text{ hour} = 3 \text{ minutes}$$`,
        'Add it on', raw`3 minutes after 2:00 is 2:03 PM.`)),
      p('circles', raw`A square is inscribed in a semicircle as shown. Find the ratio of $s$ to $a$ in simplest form.`, expression('(1+√5)/2', { help: 'Type it as a fraction, like (2 + √3)/3.' }), steps(
        'Draw a radius', raw`From the center to a top corner of the square is a radius: $$r^2 = s^2 + \left(\tfrac s2\right)^2 = \tfrac{5s^2}{4}$$ $$r = \tfrac{s\sqrt5}{2}$$`,
        'Find a', raw`Along the bottom, $r = \frac s2 + a$: $$a = \frac{s(\sqrt5 - 1)}{2}$$`,
        'Divide', raw`$$\frac sa = \frac{2}{\sqrt5 - 1} \cdot \frac{\sqrt5 + 1}{\sqrt5 + 1}$$ $$= \frac{2(\sqrt5 + 1)}{4} = \frac{1 + \sqrt5}{2}$$`), { figure: 's-2004-semicircle' }),
    ],
    [
      p('probability', raw`A coin is tossed five times. What is the probability that the outcome will not be five tails?`, number('31/32'), steps(
        'Find the chance of five tails', raw`$$\left(\tfrac12\right)^5 = \tfrac{1}{32}$$`,
        'Subtract from 1', raw`$$1 - \tfrac{1}{32} = \tfrac{31}{32}$$`)),
      p('counting', raw`What is the sum of the numerical coefficients of the terms when $(x + y)^7$ is expanded?`, number('128'), steps(
        'Put in 1 for each letter', raw`That leaves only the coefficients, added up.`,
        'Simplify', raw`$$(1 + 1)^7 = 2^7 = 128$$`)),
      p('exponents', raw`Solve for $x$ in the equation $$5^x - 5^{x-2} = 120\sqrt5$$`, number('7/2'), steps(
        'Take out the common part', raw`$$5^x\left(1 - \tfrac{1}{25}\right) = \tfrac{24}{25} \cdot 5^x$$`,
        'Solve for the power', raw`$$5^x = 120\sqrt5 \cdot \tfrac{25}{24}$$ $$= 125\sqrt5$$`,
        'Write it with a 5', raw`$$5^3 \cdot 5^{1/2} = 5^{7/2}$$ $$x = \tfrac72$$`)),
    ],
    [
      p('ratio', raw`If $a : b : c = 3 : 1 : 5$, what does $\dfrac{2a + 3b}{4b + 3c}$ equal?`, number('9/19'), steps(
        'Use the parts', raw`Put in $a = 3$, $b = 1$ and $c = 5$. Any common factor would cancel. $$\frac{6 + 3}{4 + 15} = \frac{9}{19}$$`)),
      p('sequences', raw`A holiday savings account is set up in such a way that fifty weekly deposits are made that total \$12,500. If the deposits decrease by a fixed amount each week and the last deposit is \$5, what is the amount of the first deposit?`, number('495', { units: ['dollars'] }), steps(
        'Use the average', raw`The average deposit is $12500 \div 50 = 250$.`,
        'Find the first', raw`In an arithmetic sequence, the average is halfway between the first and the last: $$\frac{x + 5}{2} = 250$$ $$x = 495$$`)),
      p('similarity', raw`In $\triangle PQR$, $\overline{ST}$ is parallel to $\overline{PQ}$. $\overline{QU}$ bisects $\angle PQR$. $\overline{PU}$ bisects $\angle SPQ$. $PQ = 20$, $PR = 18$, and $RQ = 16$. Find the perimeter of $\triangle RST$.`, number('34'), steps(
        'Find isosceles triangles', raw`$\angle SUP = \angle UPQ$ because $ST$ is parallel to $PQ$, and $\angle UPQ = \angle SPU$. So $SU = SP$. In the same way, $TU = TQ$.`,
        'Add up the perimeter', raw`$$RS + SU + UT + TR$$ $$= (RS + SP) + (TQ + TR)$$`,
        'Use the sides', raw`$$PR + RQ = 18 + 16 = 34$$`), { figure: 's-2004-bisectors' }),
    ],
    [
      p('angles', raw`$MATH$ is a parallelogram in which $SK = 12$, $MK = \frac13MH$, and $ST = \frac13AT$. If the perimeter of $MASK$ is 40, find the perimeter of $MATH$.`, number('56'), steps(
        'Compare the two parts', raw`$MH = AT$, so $MK = ST$ and $KH = AS$. The sides of $MASK$ match the sides of $THKS$, so both perimeters are 40.`,
        'Add them', raw`Together they are 80. That counts $SK$ twice, and it is not a side of $MATH$: $$80 - 2(12) = 56$$`), { figure: 's-2004-math' }),
      p('trig-identities', raw`Evaluate the following expression: $$\sin^2 1° + \sin^2 2° + \sin^2 3°$$ $$+ \cdots + \sin^2 89° + \sin^2 90°$$`, number('91/2', { show: '45.5' }), steps(
        'Make pairs', raw`$\sin 89° = \cos 1°$, so $$\sin^2 1° + \sin^2 89° = 1$$ The same works for 2° and 88°, and so on up to 44° and 46°. That is 44 pairs.`,
        'Add what is left', raw`$\sin^2 45° = \frac12$ and $\sin^2 90° = 1$: $$44 + \tfrac12 + 1 = 45.5$$`)),
      p('logs', raw`If $x = \log_8 \sqrt2$ and $y = \log_8 \sqrt[3]{\frac{1}{16}}$, what is the value of $x + y$? Give the answer in simplest form.`, number('-5/18'), steps(
        'Find x', raw`$2 = 8^{1/3}$, so $\sqrt2 = 8^{1/6}$ and $x = \frac16$.`,
        'Find y', raw`$$\sqrt[3]{2^{-4}} = 2^{-4/3} = 8^{-4/9}$$ so $y = -\frac49$.`,
        'Add', raw`$$\tfrac{3}{18} - \tfrac{8}{18} = -\tfrac{5}{18}$$`)),
    ],
    [
      p('probability', raw`A number is chosen at random from the natural numbers 50 to 70 inclusive. Find the probability that the number is prime.`, number('4/21'), steps(
        'Count the numbers', raw`$$70 - 50 + 1 = 21$$`,
        'Count the primes', raw`53, 59, 61 and 67: there are 4.`,
        'Divide', raw`$\frac{4}{21}$`)),
      p('areas', raw`Find the area of the region enclosed by the graph of $|y| + |2x| = 6$.`, number('36'), steps(
        'Find the corners', raw`When $x = 0$, $y = \pm6$. When $y = 0$, $x = \pm3$.`,
        'Find the area', raw`It is a rhombus with diagonals of 12 and 6: $$\tfrac12(12)(6) = 36$$`)),
      p('exponents', raw`Solve for $x$, if $$\left(x^2 - 5x + 5\right)^{x^2 - 9x + 20} = 1$$`, values('1', '2', '3', '4', '5'), steps(
        'Make the power 0', raw`$$(x - 4)(x - 5) = 0$$ $x = 4$ or 5. The base isn't 0 at either one.`,
        'Make the base 1', raw`$$x^2 - 5x + 4 = 0$$ $$(x - 1)(x - 4) = 0$$ $x = 1$ or 4.`,
        'Make the base -1', raw`$$x^2 - 5x + 6 = 0$$ $$(x - 2)(x - 3) = 0$$ This needs an even power. At $x = 2$ the power is 6, and at $x = 3$ it is 2. Both work.`,
        'List them all', raw`1, 2, 3, 4 and 5`)),
    ],
  ],
  team: [
    [
      p('areas', raw`An equilateral triangle is formed from four equilateral triangles as shown. If the area of one of the small triangles is $25\sqrt3$, find the perimeter of the large triangle.`, number('60'), steps(
        'Find a small side', raw`$$\frac{s^2\sqrt3}{4} = 25\sqrt3$$ $$s^2 = 100$$ $$s = 10$$`,
        'Find the perimeter', raw`Each large side is 2 small ones, so there are 6: $6(10) = 60$`), { figure: 's-2004-four' }),
      p('number-theory', raw`Find the largest value of $n$ for which $2^n$ will be a factor of $20!$.`, number('18'), steps(
        'Count the multiples', raw`From 1 to 20 there are 10 multiples of 2, 5 of 4, 2 of 8 and 1 of 16. Each one gives one more factor of 2.`,
        'Add', raw`$$10 + 5 + 2 + 1 = 18$$`)),
      p('logs', raw`Positive integers $x$, $y$ and $z$, with no common factor greater than 1, exist such that $$x\log_{200}5 + y\log_{200}2 = z$$ Find the value of $x + y + z$.`, number('6'), steps(
        'Write one log', raw`$$\log_{200}(5^x \cdot 2^y) = z$$ $$5^x \cdot 2^y = 200^z$$`,
        'Factor 200', raw`$200 = 5^2 \cdot 2^3$, so $x = 2z$ and $y = 3z$.`,
        'Use no common factor', raw`$z = 1$, $x = 2$ and $y = 3$: $$2 + 3 + 1 = 6$$`)),
      p('conics', raw`Find all points $(x, y)$ that have an $x$-coordinate twice the value of the $y$-coordinate, and that lie on the circle of radius 5 with center at $(2, 6)$.`, points([['6', '3'], ['2', '1']]), steps(
        'Put in x = 2y', raw`$$(x - 2)^2 + (y - 6)^2 = 25$$ $$(2y - 2)^2 + (y - 6)^2 = 25$$`,
        'Simplify', raw`$$5y^2 - 20y + 40 = 25$$ $$y^2 - 4y + 3 = 0$$`,
        'Factor', raw`$$(y - 3)(y - 1) = 0$$ $y = 3$ gives $(6, 3)$, and $y = 1$ gives $(2, 1)$.`)),
      p('number-theory', raw`A peddler is taking eggs to market to sell. The eggs are in a cart that holds up to 500 eggs. If the eggs are removed from the cart 2 at a time, 1 egg is left over. If they are removed 3 at a time, 1 egg is left over. Similarly if they are removed 4 or 5 or 6 at a time 1 egg is left over. But if they are removed 7 at a time no eggs are left over. What is the largest number of eggs in the cart?`, number('301'), steps(
        'Use the left over egg', raw`The LCM of 2, 3, 4, 5 and 6 is 60. So the number is 1 more than a multiple of 60: 61, 121, 181, 241, 301, 361, 421, 481.`,
        'Use the 7', raw`Of these, only $301 = 7(43)$ is a multiple of 7.`)),
      p('polynomials', raw`Find $m$ so that $x^{97} + mx - 5$ will have $x + 1$ as a factor.`, number('-6'), steps(
        'Use the factor theorem', raw`If $x + 1$ is a factor, putting in $-1$ gives 0: $$(-1)^{97} + m(-1) - 5 = 0$$`,
        'Solve', raw`$$-1 - m - 5 = 0$$ $$m = -6$$`)),
      p('areas', raw`Find the volume of a rhombic prism, that is, a prism with six identical rhombic faces, whose edges are 1 and whose face angles are 60° and 120°.`, expression('√2/2', { form: 'simplest' }), steps(
        'Look at one corner', raw`At one corner all three face angles are 60°. So that corner and the three next to it make a regular tetrahedron with edges of 1.`,
        'Find the height', raw`The tetrahedron's fourth corner is above the center of an equilateral triangle, which is $\frac{\sqrt3}{3}$ from each corner: $$\sqrt{1 - \tfrac13} = \frac{\sqrt6}{3}$$`,
        'Find the volume', raw`The base is a rhombus with area $\frac{\sqrt3}{2}$: $$\frac{\sqrt3}{2} \cdot \frac{\sqrt6}{3} = \frac{\sqrt{18}}{6} = \frac{\sqrt2}{2}$$`),
      review('answer', raw`The answer sheet has $\frac{3\sqrt3}{8}$. The worked solution has $\frac34$.`, raw`The answer is $\frac{\sqrt2}{2}$, about 0.707.`, raw`The PDF uses $\frac{\sqrt3}{2}$ as the height. That is the slanted height of a face, and the faces lean over, so the solid's own height is $\frac{\sqrt6}{3}$.`)),
      p('sequences', raw`My house is on a road where the numbers run consecutively 1, 2, 3, 4, and so on. The sum of all house numbers less than mine happens to equal the sum of all house numbers greater than mine. How many houses are on my road, if my house number is in the thirties?`, number('49'), steps(
        'Write an equation', raw`My number is $x$ and there are $y$ houses. Twice the sum below mine, plus mine, is the whole sum: $$x(x - 1) + x = \frac{y(y + 1)}{2}$$ $$2x^2 = y(y + 1)$$`,
        'Try the thirties', raw`$y$ and $y + 1$ must multiply to twice a square. Only $x = 35$ works: $$2(35)^2 = 2450 = 49(50)$$`,
        'Answer', raw`There are 49 houses.`)),
    ],
    [
      p('percent', raw`If $M$ is 30% of $Q$, $Q$ is 20% of $P$, and $N$ is 50% of $P$, find the value of $\frac MN$ in simplest fraction form.`, number('3/25'), steps(
        'Write both with P', raw`$$M = 0.3(0.2P) = 0.06P$$ $$N = 0.5P$$`,
        'Divide', raw`$$\frac{0.06P}{0.5P} = \frac{6}{50} = \frac{3}{25}$$`)),
      p('exponents', raw`List the following in descending order. Write the letters of the numbers, largest first. $$A = e^e \qquad B = \pi^\pi$$ $$C = e^\pi \qquad D = \pi^e$$`, { type: 'order', value: 'BCDA', help: 'Type four letters, like ABCD.' }, steps(
        'Find each number', raw`$$e^e \approx 15.15$$ $$\pi^\pi \approx 36.46$$ $$e^\pi \approx 23.14$$ $$\pi^e \approx 22.46$$`,
        'Put them in order', raw`$$\pi^\pi,\ e^\pi,\ \pi^e,\ e^e$$ That is B, C, D, A.`)),
      p('trig-mechanics', raw`In the figure, how long is $\overline{AC}$? Give the exact answer or round to the nearest hundredth.`, expression('√7'), steps(
        'Use the law of cosines', raw`In triangle $ABC$ the sides 2 and 1 meet at 120°: $$AC^2 = 2^2 + 1^2 - 2(2)(1)\cos 120°$$`,
        'Simplify', raw`$$AC^2 = 5 + 2 = 7$$ $$AC = \sqrt7 \approx 2.65$$`), { figure: 's-2004-pentagon' }),
      p('star-operations', raw`If $a$ and $b$ are two real numbers, then $a * b$ is defined to be $ab + 7a + 7b + 42$. Find a number $e$ such that $a * e = a$, for all values of $a$, except $a = -7$.`, number('-6'), steps(
        'Write the rule', raw`$$ae + 7a + 7e + 42 = a$$ $$ae + 6a + 7e + 42 = 0$$`,
        'Factor in groups', raw`$$a(e + 6) + 7(e + 6) = 0$$ $$(a + 7)(e + 6) = 0$$`,
        'Solve', raw`$a$ isn't $-7$, so $e = -6$.`)),
      p('number-theory', raw`Consider a base twenty-six number system wherein the letters of the alphabet are the digits. That is, A = 0, B = 1, C = 2, and so on to Z = 25 in base ten. Calculate TWO + TWO in this system. Express your answer as a base ten number.`, number('26860'), steps(
        'Find the digits', raw`T = 19, W = 22 and O = 14.`,
        'Write TWO in base ten', raw`$$19(26^2) + 22(26) + 14$$ $$= 12844 + 572 + 14 = 13430$$`,
        'Double it', raw`$$2(13430) = 26860$$`)),
      p('angles', raw`The total number of interior angles in two regular polygons is 17, and the total number of diagonals is 53. How many sides does each regular polygon have?`, all('6', '11'), steps(
        'Write an equation', raw`A polygon with $n$ sides has $\frac{n(n - 3)}{2}$ diagonals. The other one has $17 - n$ sides: $$\frac{n(n - 3)}{2} + \frac{(17 - n)(14 - n)}{2} = 53$$`,
        'Simplify', raw`$$2n^2 - 34n + 238 = 106$$ $$n^2 - 17n + 66 = 0$$`,
        'Factor', raw`$$(n - 6)(n - 11) = 0$$ They have 6 and 11 sides.`)),
      p('complex', raw`Find the following sum, where $i = \sqrt{-1}$: $$i^{0!} + i^{1!} + i^{2!} + i^{3!} + \cdots + i^{100!}$$`, complex('95 + 2i'), steps(
        'Find the first few', raw`$0!$ and $1!$ are 1, so they give $i$ and $i$. $2! = 2$ gives $-1$. $3! = 6$ gives $i^6 = -1$.`,
        'Find the rest', raw`From $4!$ on, every power is a multiple of 4, so each gives 1. There are 97 of them.`,
        'Add', raw`$$i + i - 1 - 1 + 97 = 95 + 2i$$`)),
      p('trig-mechanics', raw`A flagpole is standing vertically on a hill that has a 15° rise. From a point on the ground 100 meters directly down the hill from where the flagpole goes into the ground, the angle of elevation to the top of the flagpole is 31°. Find the height that the flagpole is above the ground to the nearest tenth of a meter.`, number('32.2', { units: ['meters', 'm'] }), steps(
        'Find the angles', raw`From the point, the angle between the hill and the top is $31° - 15° = 16°$. The pole makes an angle of $90° - 31° = 59°$ with the line to the top.`,
        'Use the law of sines', raw`$$\frac{h}{\sin 16°} = \frac{100}{\sin 59°}$$`,
        'Solve', raw`$$h = \frac{100\sin 16°}{\sin 59°} \approx 32.2$$`)),
    ],
  ],
});
