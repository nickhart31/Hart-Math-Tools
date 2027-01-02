// State Meet 2023. See `state`, `p` and `s` in helpers.js.
import { raw, number, expression, trig, values, pair, all, steps, review, p, s, state } from './helpers.js';

const root = (n) => [raw`\sqrt{${n}}`, expression(`√${n}`)];
const slope = (k) => raw`Determine $m$ given that $m > 0$ and the points $(m, ${k})$ and $(1, m)$ lie on a line with slope $m$.`;
const slopeSteps = (k) => steps(
  'Write the slope', raw`$$m = \frac{${k} - m}{m - 1}$$`,
  'Solve', raw`$$m^2 - m = ${k} - m$$ $$m^2 = ${k}$$ $m$ is positive, so $m = \sqrt{${k}}$.`);
const mix = (small, a, large, b, total) => raw`A full ${small} bottle of liquid is ${a}% alcohol. A full ${large}-quart bottle is ${b}% alcohol. If the contents are mixed together, what is the percent of alcohol in the ${total}-quart mixture?`;
const orbit = (n) => raw`Define a sequence of complex numbers by $Z_1 = 0$, $Z_{n + 1} = (Z_n)^2 + i$ for $n \ge 1$. In the complex plane, how far from the origin is $Z_{${n}}$? $i = \sqrt{-1}$.`;
const orbitSteps = (n) => steps(
  'Find the first few', raw`$$Z_2 = 0^2 + i = i$$ $$Z_3 = i^2 + i = -1 + i$$ $$Z_4 = (-1 + i)^2 + i = -i$$ $$Z_5 = (-i)^2 + i = -1 + i$$`,
  'See the pattern', raw`From $Z_3$ on, it goes back and forth between $-1 + i$ and $-i$. The odd ones are $-1 + i$, and ${n} is odd.`,
  'Find the distance', raw`$$\sqrt{(-1)^2 + 1^2} = \sqrt2$$`);
const circle = (a, b, c) => raw`${a === 8 ? 'An' : 'A'} ${a}-${b}-${c} triangle is inscribed in a circle. The circumference of the circle is $C\pi$. Find $C$.`;
const circleSteps = (a, b, c) => steps(
  'See what kind of triangle it is', raw`$${a}^2 + ${b}^2 = ${c}^2$, so it is a right triangle.`,
  'Find the diameter', raw`A right angle on a circle faces a diameter, so the hypotenuse, ${c}, is the diameter. The circumference is $${c}\pi$.`);
const absolute = (k) => raw`Find the sum of the values of $y$ that satisfy $|y - ${k}| = \frac y2$.`;
const phone = (price) => raw`A cell phone originally priced at \$${price} is discounted in succession 10%, 20% and 30%. Each discount was on the price at that time. What is the price of the phone after the third discount?`;
const diagonals = (n) => raw`How many diagonals are there in a regular ${n}-gon?`;
const diagonalSteps = (n, count) => steps(
  'Count from one corner', raw`Each corner has a diagonal to all but itself and its 2 neighbors: $${n} - 3 = ${n - 3}$.`,
  'Count them all', raw`Each diagonal gets counted from both ends, so divide by 2: $$\frac{${n}(${n - 3})}{2} = ${count}$$`);
const roots = (one) => raw`If $${one}$ is one root of the quadratic function $f(x) = x^2 + Ax + B$, where $A$ and $B$ are real numbers, find $A + B$. $i = \sqrt{-1}$.`;
const discount = (price, one, two, three) => steps(
  'Take each discount', raw`The price is multiplied by 0.9, then 0.8, then 0.7: $$${price} \to ${one} \to ${two} \to ${three}$$`,
  'Answer', raw`The price is \$${three}.`);

export default state(2023, {
  individual: [
    [
      p('probability', raw`Three pennies, showing 2 heads and 1 tail, lie on a table. Two coins are selected at random and turned over. What is the probability that all three coins are now the same?`, number('1/3'), steps(
        'List the pairs', raw`There are 3 ways to pick two coins: both heads, or one head and the tail (2 ways).`,
        'Turn them over', raw`Turning both heads gives three tails. Turning a head and the tail still leaves 2 heads and 1 tail.`,
        'Write the probability', raw`1 of the 3 ways works: $$\tfrac13$$`)),
      p('polynomials', raw`For all integers $a$, when $ka$ is subtracted from $49a^2 + 16$, the result is a perfect square. Find the value(s) of $k$.`, all('56', '-56'), steps(
        'Write the square', raw`$49a^2 = (7a)^2$ and $16 = 4^2$, so the square has to be $(7a + 4)^2$ or $(7a - 4)^2$.`,
        'Multiply out', raw`$$49a^2 + 56a + 16$$ $$49a^2 - 56a + 16$$`,
        'Match the middle', raw`The middle is $-ka$, so $k = -56$ or $k = 56$.`)),
      p('logs', raw`Find all real value(s) of $x$ such that: $$\log_2(\log_2 x) = \log_4(\log_4 x)$$`, expression('√2'), steps(
        'Use one letter', raw`Let $u = \log_2 x$. Then $\log_4 x = \frac u2$: $$\log_2 u = \log_4 \tfrac u2$$`,
        'Use the same base', raw`$\log_2 u = \log_4 u^2$: $$u^2 = \tfrac u2$$ $$u\left(u - \tfrac12\right) = 0$$`,
        'Pick the one that works', raw`There is no log of 0, so $u = \frac12$: $$x = 2^{1/2} = \sqrt2$$`)),
    ],
    [
      p('angles', raw`Find the measure of angle $z$ in the diagram, given that the two horizontal segments are parallel.`, number('100', { units: ['degrees', '°'] }), steps(
        'Draw parallel lines', raw`Draw a horizontal line through each corner, and use the angles that parallel lines make.`,
        'Go down from the top', raw`The top side makes $180° - 145° = 35°$ with the horizontal. At the 90° corner, 35° is above the line, so 55° is below it. That 55° is also the top part of $z$.`,
        'Go up from the bottom', raw`The bottom side makes $180° - 135° = 45°$. At the other 90° corner that leaves $90° - 45° = 45°$, which is also the bottom part of $z$.`,
        'Add', raw`$$55° + 45° = 100°$$`), { figure: 's-2023-zigzag' }),
      p('areas', raw`Let $T_n$ be a triangle with vertices $(2n, 1)$, $(2n + 2, 1)$ and $(-4n, -3)$. Find the sum of the areas of the set of triangles $\{T_1, T_2, T_3, \ldots, T_{100}\}$.`, number('400'), steps(
        'Find one area', raw`The first two points are on the line $y = 1$ and are 2 apart. The third is on $y = -3$, which is 4 below: $$\tfrac12(2)(4) = 4$$`,
        'Add all 100', raw`The area is 4 for every $n$: $$100(4) = 400$$`)),
      p('sequences', raw`For the sequence $1, -2, 3, -4, 5, -6, 7, \ldots$, what is the difference between the sum of the first 400 terms and the sum of the first 200 terms?`, number('-100', { also: ['100'] }), steps(
        'Add in pairs', raw`$1 - 2 = -1$, $3 - 4 = -1$, and so on. Every pair adds to $-1$.`,
        'Find each sum', raw`400 terms are 200 pairs, which add to $-200$. 200 terms are 100 pairs, which add to $-100$.`,
        'Subtract', raw`$$-200 - (-100) = -100$$ The key also takes 100, for how far apart they are.`)),
    ],
    [
      p('circles', raw`An old video game featured a hungry creature in the form of a circle with a sector removed, its mouth. The missing piece has a radius of one and a central angle of 60°. What is the exact perimeter of the creature? $C$ is the center of the circle. Give the answer in terms of $\pi$.`, expression('5π/3 + 2'), steps(
        'Find the arc', raw`The mouth takes 60° of 360°, so $\frac56$ of the circle is left: $$\tfrac56(2\pi)(1) = \tfrac{5\pi}{3}$$`,
        'Add the mouth', raw`The mouth has two radii of 1: $$\tfrac{5\pi}{3} + 2$$`), { figure: 's-2023-creature' }),
      p('number-theory', raw`Allen has made 15 baskets out of 28 shots. Ben has made 20 out of 43. Allen takes $c$ more shots and Ben takes $d$ more shots. What is the least value of $c + d$, where $c \ge 1$ and $d \ge 1$, so that Allen and Ben could have the same average?`, number('5'), steps(
        'Try small numbers of shots', raw`Allen's fraction has a bottom of 29, 30, 31 and so on. Ben's has 44, 45, 46 and so on. We need equal fractions with bottoms as small as possible.`,
        'Find a match', raw`If Allen takes 2 shots and misses both, he has $\frac{15}{30} = \frac12$. If Ben takes 3 and makes all 3, he has $\frac{23}{46} = \frac12$. That is $2 + 3 = 5$ shots.`,
        'Check that fewer can\'t work', raw`With 4 shots or fewer, Allen's bottom is 29, 30 or 31, and Ben's is 44, 45 or 46. Since 29 and 31 are prime, only 30 can match. With 44, Ben needs 22 but can have only 21. With 45, he needs 24 to match $\frac{16}{30}$ but can have only 22.`),
      review('wording', raw`The solution page says the answer is 6 ($\frac{15}{33} = \frac{20}{44}$), but the answer sheet says 5.`, raw`The answer is 5.`, raw`With $c = 2$ and $d = 3$, Allen can have $\frac{15}{30}$ and Ben $\frac{23}{46}$, and both are $\frac12$. So 5 is possible, and a check of every smaller total finds no match.`)),
      p('complex', raw`For how many integers $n$ is $(n + i)^4$ an integer? $i = \sqrt{-1}$.`, number('3'), steps(
        'Expand', raw`$$n^4 + 4n^3i - 6n^2 - 4ni + 1$$`,
        'Make the i part 0', raw`$$4n^3 - 4n = 0$$ $$4n(n - 1)(n + 1) = 0$$`,
        'Count', raw`$n$ can be 0, 1 or $-1$. That is **3** integers.`)),
    ],
    [
      p('star-operations', raw`Let the operation # be defined by $a \mathbin{\#} b = a^2 + 3b$. What is the value of $(2 \mathbin{\#} 0) \mathbin{\#} (0 \mathbin{\#} 1)$?`, number('25'), steps(
        'Do the parentheses', raw`$$2 \mathbin{\#} 0 = 4 + 0 = 4$$ $$0 \mathbin{\#} 1 = 0 + 3 = 3$$`,
        'Do the last one', raw`$$4 \mathbin{\#} 3 = 16 + 9 = 25$$`)),
      p('functions', raw`The function $f(x) = 0.5x + 10$ is evaluated at a positive number $n$. The result is then plugged into the same function and the result is $n^2$. Find all value(s) of $n$.`, number('4'), steps(
        'Use f twice', raw`$$0.5(0.5n + 10) + 10 = n^2$$ $$0.25n + 15 = n^2$$`,
        'Solve', raw`$$4n^2 - n - 60 = 0$$ $$(n - 4)(4n + 15) = 0$$ $n$ is positive, so $n = 4$.`,
        'Check', raw`$f(4) = 12$ and $f(12) = 16 = 4^2$.`)),
      p('areas', raw`Cube $A$ has a surface area that is 125% more than the surface area of cube $B$. If the volume of $B$ is $x$% less than the volume of $A$, find $x$ to the nearest integer.`, number('70', { units: ['%', 'percent'] }), steps(
        'Compare the sides', raw`125% more means $2.25$ times as much. Area goes with the square of the side, so the sides of $A$ are $\sqrt{2.25} = \frac32$ times as long.`,
        'Compare the volumes', raw`The volume of $B$ is $\left(\frac23\right)^3 = \frac{8}{27}$ of the volume of $A$.`,
        'Find the percent less', raw`$$1 - \tfrac{8}{27} = \tfrac{19}{27} \approx 0.704$$ That is about 70%.`)),
    ],
    [
      p('number-theory', raw`Determine the smallest positive integer value of $A$ that will make (4410 times $A$) a perfect cube.`, number('2100'), steps(
        'Factor 4410', raw`$$4410 = 2 \cdot 3^2 \cdot 5 \cdot 7^2$$`,
        'Fill up each power to 3', raw`We need two more 2s, one 3, two 5s and one 7: $$2^2 \cdot 3 \cdot 5^2 \cdot 7 = 2100$$`)),
      p('sequences', raw`Use the recurrence formula $$a_n = \frac{3a_{n - 1} + 2a_{n - 2}}{3}$$ to find $a_3$, knowing that $a_0 = 2$ and $a_1 = 4$.`, number('8'), steps(
        'Find the next term', raw`$$a_2 = \frac{3(4) + 2(2)}{3} = \frac{16}{3}$$`,
        'Use it again', raw`$$a_3 = \frac{3\left(\frac{16}{3}\right) + 2(4)}{3}$$ $$= \frac{16 + 8}{3} = 8$$`)),
      p('counting', raw`In the expansion of $(x + y + z)^7$, determine the coefficient of the term $x^3y^2z^2$.`, number('210'), steps(
        'See what the coefficient counts', raw`It is the number of ways to pick which of the 7 factors give $x$, $y$ and $z$.`,
        'Pick the places', raw`Pick 2 for $z$ from 7, then 2 for $y$ from the 5 left. The rest give $x$: $$21 \cdot 10 = 210$$`)),
    ],
    [
      p('functions', raw`$f(x) = \frac12x^2$ and $g(x) = kx$. Find the value of $k$ so that the amount of change in $f(x)$ as $x$ increases from $-4$ to $-1$ equals the amount of change in $g(x)$ as $x$ increases from $-4$ to $-1$.`, number('-5/2', { also: ['5/2'] }), steps(
        'Find the change in f', raw`$$f(-1) - f(-4) = \tfrac12 - 8 = -\tfrac{15}{2}$$`,
        'Find the change in g', raw`$$g(-1) - g(-4) = -k + 4k = 3k$$`,
        'Set them equal', raw`$$3k = -\tfrac{15}{2}$$ $$k = -\tfrac52$$ The key also takes $\frac52$, which changes by the same amount the other way.`)),
      p('number-theory', raw`What is the greatest possible remainder when a two-digit number is divided by the sum of its digits?`, number('15'), steps(
        'Start with the largest digit sums', raw`The remainder is less than the digit sum, so we want a large sum. Sum 18: $99$ leaves 9. Sum 17: $98$ leaves 13 and $89$ leaves 4.`,
        'Try a sum of 16', raw`$97$ leaves 1, $88$ leaves 8 and $79$ leaves **15**, since $79 = 16(4) + 15$.`,
        'See that it is the most', raw`A digit sum of 15 or less leaves at most 14.`)),
      p('similarity', raw`Three squares are arranged as shown. Calculate $m\angle ABD + m\angle ACD$ in degrees.`, number('45', { units: ['degrees', '°'] }), steps(
        'Find each tangent', raw`Let each side be 1. Then $\tan ABD = \frac13$ and $\tan ACD = \frac12$.`,
        'Use the tangent of a sum', raw`$$\frac{\frac13 + \frac12}{1 - \frac13 \cdot \frac12} = \frac{5/6}{5/6} = 1$$`,
        'Find the angle', raw`Both angles are small, so the sum is the acute angle with tangent 1: **45°**.`), { figure: 's-2023-squares' }),
    ],
  ],
  relays: [
    [
      s('coordinate', slope(3), root(3), 'A^2 + 1', '3 + 1', '4', slopeSteps(3)),
      s('percent', mix('quart', 10, '3', 30, 4), '25', raw`X + \frac B5`, raw`4 + \frac{25}{5}`, '9', steps(
        'Find the alcohol', raw`$$0.10(1) + 0.30(3) = 1 \text{ quart}$$`,
        'Write the percent', raw`1 quart out of 4 is 25%.`)),
      s('circles', circle(8, 15, 17), '17', 'X + C', '9 + 17', '26', circleSteps(8, 15, 17)),
      s('exponents', raw`Find all real values of $x$ such that $2x + \sqrt x - 1 = 0$.`, '1/4', raw`X\sqrt D`, raw`26\left(\tfrac12\right)`, '13', steps(
        'Use one letter', raw`Let $u = \sqrt x$: $$2u^2 + u - 1 = 0$$ $$(2u - 1)(u + 1) = 0$$`,
        'Pick the one that works', raw`A square root can't be $-1$, so $u = \frac12$ and $x = \frac14$.`)),
      s('complex', orbit(111), root(2), 'X - E^2', '13 - 2', '11', orbitSteps(111)),
    ],
    [
      s('coordinate', slope(5), root(5), 'A^2 + 1', '5 + 1', '6', slopeSteps(5)),
      s('percent', mix('2-quart', 20, '6', 60, 8), '50', raw`X + \frac B5`, raw`6 + \frac{50}{5}`, '16', steps(
        'Find the alcohol', raw`$$0.20(2) + 0.60(6) = 4 \text{ quarts}$$`,
        'Write the percent', raw`4 quarts out of 8 is 50%.`)),
      s('circles', circle(9, 12, 15), '15', 'X + C', '16 + 15', '31', circleSteps(9, 12, 15)),
      s('exponents', raw`Find all real values of $x$ such that $3x + 2\sqrt x - 1 = 0$.`, '1/9', raw`(X - 1)\sqrt D`, raw`30\left(\tfrac13\right)`, '10', steps(
        'Use one letter', raw`Let $u = \sqrt x$: $$3u^2 + 2u - 1 = 0$$ $$(3u - 1)(u + 1) = 0$$`,
        'Pick the one that works', raw`A square root can't be $-1$, so $u = \frac13$ and $x = \frac19$.`)),
      s('complex', orbit(119), root(2), 'X - E^2', '10 - 2', '8', orbitSteps(119)),
    ],
    [
      s('inequalities', absolute('1.5'), '4', '2A', '2(4)', '8', steps(
        'Write two equations', raw`$$y - 1.5 = \tfrac y2$$ $$y - 1.5 = -\tfrac y2$$`,
        'Solve each', raw`The first gives $y = 3$. The second gives $\frac32y = 1.5$, so $y = 1$.`,
        'Add', raw`$$3 + 1 = 4$$`)),
      s('percent', phone(500), '252', raw`B \div (X \div 2)`, raw`252 \div 4`, '63', discount(500, 450, 360, 252)),
      s('angles', diagonals(19), '152', 'C - 2X', '152 - 2(63)', '26', diagonalSteps(19, 152)),
      s('complex', roots('3 + 2i'), '7', raw`D - \frac X2`, '7 - 13', '-6', steps(
        'Find the other root', raw`$A$ and $B$ are real, so the other root is $3 - 2i$.`,
        'Use the sum and product', raw`The roots add to 6, so $A = -6$. They multiply to $9 + 4 = 13$, so $B = 13$.`,
        'Add', raw`$$-6 + 13 = 7$$`)),
      s('sequences', raw`Find the sum of the infinite series: $5 + \frac{10}{3} + \frac{20}{9} + \cdots$`, '15', 'X + E', '-6 + 15', '9', steps(
        'Find the ratio', raw`Each term is $\frac23$ of the one before.`,
        'Use the sum formula', raw`$$\frac{5}{1 - \frac23} = 5(3) = 15$$`)),
    ],
    [
      s('inequalities', absolute('4.5'), '12', raw`\frac A2`, raw`\frac{12}{2}`, '6', steps(
        'Write two equations', raw`$$y - 4.5 = \tfrac y2$$ $$y - 4.5 = -\tfrac y2$$`,
        'Solve each', raw`The first gives $y = 9$. The second gives $\frac32y = 4.5$, so $y = 3$.`,
        'Add', raw`$$9 + 3 = 12$$`)),
      s('percent', phone(250), '126', raw`B \div (X \div 2)`, raw`126 \div 3`, '42', discount(250, 225, 180, 126)),
      s('angles', diagonals(20), '170', 'C - 2X', '170 - 2(42)', '86', diagonalSteps(20, 170)),
      s('complex', roots('2 + 3i'), '9', raw`D - \frac X2`, '9 - 43', '-34', steps(
        'Find the other root', raw`$A$ and $B$ are real, so the other root is $2 - 3i$.`,
        'Use the sum and product', raw`The roots add to 4, so $A = -4$. They multiply to $4 + 9 = 13$, so $B = 13$.`,
        'Add', raw`$$-4 + 13 = 9$$`)),
      s('sequences', raw`Find the sum of the infinite series: $15 + 10 + \frac{20}{3} + \cdots$`, '45', 'X + E', '-34 + 45', '11', steps(
        'Find the ratio', raw`Each term is $\frac23$ of the one before.`,
        'Use the sum formula', raw`$$\frac{15}{1 - \frac23} = 15(3) = 45$$`)),
    ],
  ],
  team: [
    [
      p('sequences', raw`The sides of a right triangle with integral lengths are in arithmetic progression. What is the length of the hypotenuse of the smallest triangle whose perimeter is greater than 2023?`, number('845'), steps(
        'Find the shape', raw`Call the sides $x - d$, $x$ and $x + d$: $$(x - d)^2 + x^2 = (x + d)^2$$ $$x^2 = 4dx$$ So $x = 4d$, and the sides are $3d$, $4d$ and $5d$.`,
        'Find the smallest', raw`The perimeter is $12d$, and $2023 \div 12$ is about 168.6, so $d = 169$.`,
        'Find the hypotenuse', raw`$$5(169) = 845$$`)),
      p('coordinate', raw`Find the number of square units contained in the region bounded by the graphs of the functions $y = 3x$, $x = 3y$, and $3x + y = 30$.`, number('60'), steps(
        'Find the corners', raw`$y = 3x$ and $x = 3y$ meet at $(0, 0)$. $y = 3x$ meets $3x + y = 30$ at $(5, 15)$. $x = 3y$ meets it at $(9, 3)$.`,
        'Look for a right angle', raw`$x = 3y$ has slope $\frac13$ and $3x + y = 30$ has slope $-3$, so there is a right angle at $(9, 3)$.`,
        'Find the area', raw`The legs are $\sqrt{81 + 9} = 3\sqrt{10}$ and $\sqrt{16 + 144} = 4\sqrt{10}$: $$\tfrac12(3\sqrt{10})(4\sqrt{10}) = 60$$`)),
      p('circles', raw`The two semicircles in the figure are tangent to each other and their diameters are on the $x$-axis and $y$-axis. The arc has a radius of 2 and a center $(0, 0)$. Find the length of the diameter of the smaller semicircle.`, number('4/3'), steps(
        'Connect the centers', raw`The large semicircle has radius 1 and center $(1, 0)$. Let the small one have radius $r$. Its center is $(0, 2 - r)$. The centers are $1 + r$ apart.`,
        'Use the Pythagorean Theorem', raw`$$(2 - r)^2 + 1^2 = (1 + r)^2$$ $$5 - 4r = 1 + 2r$$ $$r = \tfrac23$$`,
        'Double it', raw`The diameter is $\frac43$.`), { figure: 's-2023-semicircles' }),
      p('logs', raw`Find the solution(s) when $x > \frac25$ for the equation $\log_x(5x - 2) = 3$.`, { ...values('2', '-1 + √2'), show: '2 and -1 + √2' }, steps(
        'Undo the log', raw`$$x^3 = 5x - 2$$ $$x^3 - 5x + 2 = 0$$`,
        'Factor', raw`$x = 2$ works, so divide out $x - 2$: $$(x - 2)(x^2 + 2x - 1) = 0$$`,
        'Solve the rest', raw`$$x = \frac{-2 \pm \sqrt8}{2} = -1 \pm \sqrt2$$`,
        'Check the limits', raw`$-1 + \sqrt2 \approx 0.414$ is more than $\frac25$, so it works. $-1 - \sqrt2$ is negative, so it doesn't.`)),
      p('probability', raw`Bill Payer wrote six checks and addressed 6 envelopes for the corresponding six different bills. If he were to randomly put 1 check into each envelope, what is the probability that only two of the envelopes have the wrong check?`, number('1/48'), steps(
        'Count all the ways', raw`6 checks can go in 6 envelopes in $6! = 720$ ways.`,
        'Count the ways with two wrong', raw`If only two are wrong, those two checks are switched. There are $\frac{6 \cdot 5}{2} = 15$ pairs to switch.`,
        'Divide', raw`$$\tfrac{15}{720} = \tfrac{1}{48}$$`)),
      p('angles', raw`In the diagram, $\triangle ABC$ is a right triangle and $AD = DF = FE$ $= EC = CB$. Find the measure of angle $A$.`, number('18', { units: ['degrees', '°'] }), steps(
        'Start with the first triangle', raw`Let $\angle A = a$. $AD = DF$, so $\angle DFA = a$. An outside angle is the sum of the two far angles, so $\angle FDE = 2a$.`,
        'Keep going', raw`$DF = FE$, so $\angle FED = 2a$. From triangle $AFE$, $\angle EFC = a + 2a = 3a$. $FE = EC$, so $\angle ECF = 3a$. From triangle $AEC$, $\angle CEB = a + 3a = 4a$. $EC = CB$, so $\angle B = 4a$.`,
        'Use the right triangle', raw`$\angle A$ and $\angle B$ add to 90°: $$a + 4a = 90$$ $$a = 18$$`), { figure: 's-2023-ladder' }),
      p('exponents', raw`If $x + x^{-1} = 3$, $x^2 + x^{-2} = a$, and $x^3 + x^{-3} = b$, find the numerical value of $a + b$.`, number('25'), steps(
        'Square both sides', raw`$$x^2 + 2 + x^{-2} = 9$$ $$a = 7$$`,
        'Cube both sides', raw`$$x^3 + 3(x + x^{-1}) + x^{-3} = 27$$ $$b = 27 - 9 = 18$$`,
        'Add', raw`$$7 + 18 = 25$$`)),
      p('counting', raw`Let $S$ denote the set of positive integers less than or equal to 18. How many subsets of $S$ contain numbers whose sum is greater than 85?`, number('131072'), steps(
        'Add the whole set', raw`$$1 + 2 + \cdots + 18 = 171$$ Half of that is 85.5.`,
        'Pair up the subsets', raw`Pair each subset with the numbers it leaves out. The two sums add to 171, so exactly one of them is more than 85.`,
        'Take half', raw`There are $2^{18}$ subsets, and half of them work: $$2^{17} = 131072$$`)),
    ],
    [
      p('matrices', raw`Solve the system below. State your answer in ordered pair form $(x, y)$. $$5\sqrt x - 2\sqrt y = 4\sqrt2$$ $$2\sqrt x + 3\sqrt y = 13\sqrt2$$`, pair('8', '18'), steps(
        'Make the y terms cancel', raw`Multiply the first by 3 and the second by 2, then add: $$19\sqrt x = 38\sqrt2$$ $$\sqrt x = 2\sqrt2$$ $$x = 8$$`,
        'Find y', raw`$$4\sqrt2 + 3\sqrt y = 13\sqrt2$$ $$\sqrt y = 3\sqrt2$$ $$y = 18$$ The answer is $(8, 18)$.`)),
      p('ratio', raw`The ratio of $w$ to $x$ is $4 : 3$, of $y$ to $z$ is $3 : 2$, and of $z$ to $x$ is $1 : 6$. What is the ratio of $w$ to $y$?`, { type: 'ratio', value: '16:3' }, steps(
        'Pick an easy number', raw`Let $z = 2$. Then $y = 3$, and $x = 6(2) = 12$.`,
        'Find w', raw`$$w = \tfrac43(12) = 16$$`,
        'Write the ratio', raw`$w : y = 16 : 3$.`)),
      p('algebraic-fractions', raw`Simplify completely, if $c \neq 4d$: $$\frac{4}{c^2 - 4cd} - \frac{1}{cd - 4d^2} - \frac{2}{cd}$$`, expression('-3/(cd)'), steps(
        'Factor the bottoms', raw`$$\frac{4}{c(c - 4d)} - \frac{1}{d(c - 4d)} - \frac{2}{cd}$$`,
        'Use one bottom', raw`$$\frac{4d - c - 2(c - 4d)}{cd(c - 4d)}$$ $$= \frac{12d - 3c}{cd(c - 4d)}$$`,
        'Cancel', raw`The top is $-3(c - 4d)$: $$-\frac{3}{cd}$$`)),
      p('conics', raw`A whispering room is built with an elliptical floor, such that when one stands at one of the foci, a whisper can be heard from the other focus. The dimensions of the room are 42 ft wide and 58 ft long. How far apart are the foci?`, number('40', { units: ['ft', 'feet'] }), steps(
        'Find a and b', raw`Half of each size: $a = 29$ and $b = 21$.`,
        'Find c', raw`$$c^2 = 29^2 - 21^2 = 841 - 441 = 400$$ $$c = 20$$`,
        'Double it', raw`The foci are $2(20) = 40$ feet apart.`)),
      p('trig-identities', raw`Simplify: $\dfrac{\cos\theta\cot\theta}{1 - \sin\theta} - 1$`, trig('csc x', 'one trig function', { show: 'csc θ', help: 'Type it like 3 sin θ. You can type x or theta for θ.' }), steps(
        'Write it with sine and cosine', raw`$$\frac{\cos^2\theta}{\sin\theta(1 - \sin\theta)} - 1$$`,
        'Factor the top', raw`$\cos^2\theta = 1 - \sin^2\theta$, which is $(1 - \sin\theta)(1 + \sin\theta)$: $$\frac{1 + \sin\theta}{\sin\theta} - 1$$`,
        'Split it', raw`$$\csc\theta + 1 - 1 = \csc\theta$$`)),
      p('ratio', raw`Allen, Ben, and Chris run track. When all three raced, Allen beat Ben by 20 yds and Chris by 47 yds, and Ben finished 30 yds ahead of Chris. Find the distance that they raced.`, number('200', { units: ['yds', 'yards', 'yd'] }), steps(
        'Compare how far they run', raw`Let the race be $d$ yards. When Allen finishes, Ben has run $d - 20$ and Chris $d - 47$. When Ben finishes, he has run $d$ and Chris $d - 30$.`,
        'Write a proportion', raw`Ben and Chris keep the same speeds: $$\frac{d - 20}{d - 47} = \frac{d}{d - 30}$$`,
        'Solve', raw`$$d^2 - 50d + 600 = d^2 - 47d$$ $$3d = 600$$ $$d = 200$$`)),
      p('logs', raw`Given that $S_n = 1^7 + 2^7 + 3^7 + \cdots + n^7$ for all natural numbers $n$. Find the simplest form of the expression $\log_{\sqrt7}(S_{343} - S_{342})$.`, number('42'), steps(
        'Subtract the sums', raw`Only the last term is left: $343^7$.`,
        'Use powers of 7', raw`$343 = 7^3$, so $343^7 = 7^{21}$. And $7 = (\sqrt7)^2$, so it is $(\sqrt7)^{42}$.`,
        'Find the log', raw`The exponent is **42**.`)),
      p('trig-identities', raw`Suppose that $x$ is an acute angle for which $\sin x$, $\sin 2x$, and $\sin 4x$ form a strictly increasing arithmetic sequence. Compute the value of $\cos^3 x - \cos x$.`, number('-1/8'), steps(
        'Use equal gaps', raw`$$\sin 4x - \sin 2x = \sin 2x - \sin x$$ $$\sin 4x - 2\sin 2x = -\sin x$$`,
        'Use the double angle rule', raw`$\sin 4x = 2\sin 2x\cos 2x$: $$2\sin 2x(\cos 2x - 1) = -\sin x$$`,
        'Do it again', raw`$\sin 2x = 2\sin x\cos x$ and $\cos 2x - 1 = 2\cos^2 x - 2$: $$\begin{aligned} & 4\sin x\cos x(2\cos^2 x - 2) \\ & = -\sin x \end{aligned}$$`,
        'Divide by the sine', raw`$\sin x$ is not 0: $$8\cos^3 x - 8\cos x = -1$$ $$\cos^3 x - \cos x = -\tfrac18$$`)),
    ],
  ],
});
