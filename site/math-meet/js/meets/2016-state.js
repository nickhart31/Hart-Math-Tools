// State Meet 2016. See `state`, `p` and `s` in helpers.js.
import { raw, number, expression, all, values, steps, p, s, state } from './helpers.js';

const right = (line) => raw`If the graphs of $${line} = 0$ and $2x + ay - 11 = 0$ meet at right angles, then what is the value of $a$?`;
const rightSteps = (m, top, bottom, a) => steps(
  'Find the slopes', raw`The first line has slope $${m}$. The second has slope $-\frac2a$.`,
  'Use the right angle', raw`The slopes multiply to $-1$: $$${m}\left(-\tfrac2a\right) = -1$$ $$\tfrac{${top}}{${bottom}a} = 1$$`,
  'Solve', raw`$$a = ${a}$$`);
const families = (who) => raw`The Jones and Phelps families each started from a rest area on Interstate 84 heading south, the Joneses at 80 mph and the Phelpses at 65 mph. The Phelpses had to stop at another rest area for half an hour, and then continued at the same rate. How far have the ${who} traveled when they are 70 miles apart?`;
const familySteps = (...last) => steps(
  'Write an equation', raw`In $T$ hours the Joneses go $80T$ miles. The Phelpses drive for half an hour less: $$80T - 65\left(T - \tfrac12\right) = 70$$`,
  'Solve', raw`$$15T + 32.5 = 70$$ $$T = 2.5$$`, ...last);
const slice = (radius, far) => raw`A sphere of radius ${radius} cm is intersected by a plane passing ${far} cm from its center. Find the area of the circle of intersection in terms of $\pi$.`;
const sliceSteps = (radius, far, r) => steps(
  'Draw a right triangle', raw`The legs are ${far} and the radius $r$ of the small circle. The hypotenuse is the radius of the sphere: $$r^2 + ${far}^2 = ${radius}^2$$ $$r = ${r}$$`,
  'Find the area', raw`$$\pi(${r})^2 = ${r * r}\pi$$`);
const means = (change) => raw`The mean of $a$ and $b$ is $x$. The mean of $b$ and $x$ equals the mean of $a$ and $(b ${change})$. Find $a - b$.`;
const ages = (who) => raw`Alex is 10 years older than Ben. In 12 years Ben will be $\frac23$ as old as Alex. How old is ${who}?`;
const ageSteps = (...last) => steps(
  'Write an equation', raw`Let Ben be $x$ now, so Alex is $x + 10$. In 12 years: $$x + 12 = \tfrac23(x + 22)$$`,
  'Solve', raw`$$3x + 36 = 2x + 44$$ $$x = 8$$`, ...last);
const rhombus = (side, gap) => raw`A rhombus has sides of length ${side} and its diagonals differ by ${gap}. What is its area?`;
const rhombusSteps = (side, half, short, long) => steps(
  'Use half of each diagonal', raw`The diagonals cut each other in half at right angles. The halves differ by ${half}: $$x^2 + (x + ${half})^2 = ${side}^2$$`,
  'Solve', raw`$x = ${short}$, so the halves are ${short} and ${long}. The diagonals are ${2 * short} and ${2 * long}.`,
  'Find the area', raw`$$\tfrac12(${2 * short})(${2 * long}) = ${2 * short * long}$$`);
const bars = (tall, short) => raw`So that zip codes may be machine readable, the U.S. Postal Service encodes them as a group of five bars, some tall, some short. In how many distinct ways can ${tall} tall and ${short} short bars be arranged?`;
const powers = (bottom) => raw`Solve the following: $$\frac{2^{14x + 11}}{${bottom}} \cdot \frac{4^{21x - 1}}{32} = \frac{8^{7x + 10}}{128}$$`;

export default state(2016, {
  individual: [
    [
      p('counting', raw`Of 100 people in a room, 70 play tennis and 50 play golf. Every person plays one or the other or both sports. How many play only one sport?`, number('80'), steps(
        'Find how many play both', raw`$$70 + 50 - 100 = 20$$`,
        'Take them out', raw`$$100 - 20 = 80$$`)),
      p('logs', raw`Find all real values of $x$ for which $$(\log x^2)^2 + \log x^2 = 2$$`, values('√10', '-√10', '1/10', '-1/10'), steps(
        'Factor', raw`Let $u = \log x^2$: $$u^2 + u - 2 = 0$$ $$(u + 2)(u - 1) = 0$$`,
        'Use u = 1', raw`$$x^2 = 10$$ $$x = \pm\sqrt{10}$$`,
        'Use u = -2', raw`$$x^2 = \tfrac{1}{100}$$ $$x = \pm\tfrac{1}{10}$$`)),
      p('number-theory', raw`What is the largest prime factor of 8091?`, number('31'), steps(
        'Take out the 9', raw`$$8091 = 9 \cdot 899$$`,
        'Use a difference of squares', raw`$$899 = 30^2 - 1^2$$ $$= 29 \cdot 31$$`,
        'Pick the largest', raw`It is **31**.`)),
    ],
    [
      p('areas', raw`The numerical value of the area of a square plus two times the numerical value of its perimeter is equal to 20. What is the area of the square?`, number('4'), steps(
        'Write an equation', raw`With side $s$: $$s^2 + 2(4s) = 20$$`,
        'Solve', raw`$$s^2 + 8s - 20 = 0$$ $$(s + 10)(s - 2) = 0$$ A side is positive, so $s = 2$.`,
        'Find the area', raw`$$2^2 = 4$$`)),
      p('sequences', raw`Find the square root of the sum of the first 87 positive odd integers.`, number('87'), steps(
        'Look for a pattern', raw`$1 = 1^2$, $1 + 3 = 2^2$ and $1 + 3 + 5 = 3^2$. The first $n$ odd numbers add to $n^2$.`,
        'Take the square root', raw`$$\sqrt{87^2} = 87$$`)),
      p('similarity', raw`Suppose the volume of a sphere is equal to $\dfrac\pi6$ times the volume of a cube. What is the ratio of the surface area of the sphere to the surface area of the cube?`, expression('π/6'), steps(
        'Use the volumes', raw`$$\tfrac43\pi r^3 = \tfrac\pi6s^3$$ $$r^3 = \tfrac18s^3$$ $$r = \tfrac12s$$`,
        'Compare the surface areas', raw`$$\frac{4\pi r^2}{6s^2} = \frac{\pi s^2}{6s^2} = \frac\pi6$$`)),
    ],
    [
      p('literal', raw`Nora has $\$4.70$ consisting of nickels, dimes and quarters. She has 3 times as many nickels as quarters, and 16 more nickels than dimes. What is the value of all of the dimes in dollars and cents?`, number('1.10'), steps(
        'Name the coins', raw`$q$ quarters, $3q$ nickels and $3q - 16$ dimes.`,
        'Write an equation in cents', raw`$$25q + 5(3q) + 10(3q - 16) = 470$$`,
        'Solve', raw`$$70q = 630$$ $$q = 9$$`,
        'Find the dimes', raw`$3(9) - 16 = 11$ dimes, worth $\$1.10$.`)),
      p('exponents', raw`What is the sum of the digits of the integer solution to the equation $$\sqrt{14 + \sqrt{27 - \sqrt{x - 1}}} = 4$$`, number('8'), steps(
        'Square both sides', raw`$$14 + \sqrt{27 - \sqrt{x - 1}} = 16$$ $$\sqrt{27 - \sqrt{x - 1}} = 2$$`,
        'Square again', raw`$$27 - \sqrt{x - 1} = 4$$ $$\sqrt{x - 1} = 23$$`,
        'And once more', raw`$$x - 1 = 529$$ $$x = 530$$`,
        'Add the digits', raw`$$5 + 3 + 0 = 8$$`)),
      p('sequences', raw`If $x - 1$, $2x + 3$ and $5x - 1$ are the first three terms of an arithmetic sequence, compute the numerical value of the 17th term of this sequence.`, number('131'), steps(
        'Use the middle term', raw`It is the mean of the other two: $$2(2x + 3) = (x - 1) + (5x - 1)$$ $$4x + 6 = 6x - 2$$ $$x = 4$$`,
        'Find the terms', raw`3, 11, 19. They go up by 8.`,
        'Find the 17th term', raw`$$3 + 16(8) = 131$$`)),
    ],
    [
      p('areas', raw`A rectangular swimming pool is twice as long as it is wide and is surrounded by a 10 ft wide concrete border. If the concrete border has an area of 2800 square feet, what is the perimeter of the pool?`, number('240', { units: ['feet', 'ft'] }), steps(
        'Write an equation', raw`The pool is $w$ by $2w$. With the border it is 20 more each way: $$(w + 20)(2w + 20) - 2w^2 = 2800$$`,
        'Solve', raw`$$60w + 400 = 2800$$ $$w = 40$$`,
        'Find the perimeter', raw`$$2(40 + 80) = 240$$`)),
      p('logs', raw`If $$\log(x + 1) + \log(x + 2) = \log(2x + 22)$$ solve for $x$.`, number('4'), steps(
        'Put the logs together', raw`$$(x + 1)(x + 2) = 2x + 22$$`,
        'Solve', raw`$$x^2 + x - 20 = 0$$ $$(x + 5)(x - 4) = 0$$`,
        'Check', raw`$x = -5$ makes $x + 1$ negative, and a negative number has no log. So $x = 4$.`)),
      p('trig-identities', raw`Find all values of $x$ where $0° \le x < 360°$ and $\sin x = \cos 2x$.`, all('30', '150', '270'), steps(
        'Use a double angle rule', raw`$$\sin x = 1 - 2\sin^2 x$$`,
        'Factor', raw`$$2\sin^2 x + \sin x - 1 = 0$$ $$(2\sin x - 1)(\sin x + 1) = 0$$`,
        'Solve', raw`$\sin x = \frac12$ at 30° and 150°. $\sin x = -1$ at 270°.`)),
    ],
    [
      p('number-theory', raw`If the number 86 in base ten is represented as 321 in base $b$, what is the base ten representation of the base $b$ number 123?`, number('38'), steps(
        'Find the base', raw`$$3b^2 + 2b + 1 = 86$$ $$3b^2 + 2b - 85 = 0$$ $$(3b + 17)(b - 5) = 0$$ $$b = 5$$`,
        'Change 123 from base 5', raw`$$25 + 2(5) + 3 = 38$$`)),
      p('circles', raw`An "annulus" is a region bounded by two concentric circles. A chord of the larger circle is tangent to the smaller of two concentric circles. If the chord has a length of 12, what is the area of the annulus?`, expression('36π'), steps(
        'Draw a right triangle', raw`A radius $r$ of the small circle meets the chord at its middle, at a right angle. The hypotenuse is a radius $R$ of the large circle: $$R^2 - r^2 = 6^2 = 36$$`,
        'Subtract the areas', raw`$$\pi R^2 - \pi r^2 = 36\pi$$`)),
      p('exponents', raw`Simplify, and express your answer in simplest form: $$\sqrt{3 + 2\sqrt2} - \sqrt{3 - 2\sqrt2}$$`, number('2'), steps(
        'Square it', raw`Call it $x$. The two roots multiply to $\sqrt{9 - 8} = 1$: $$x^2 = 3 + 2\sqrt2 - 2(1) + 3 - 2\sqrt2$$ $$x^2 = 4$$`,
        'Take the square root', raw`The first root is the larger one, so $x$ is positive: **2**.`)),
    ],
    [
      p('percent', raw`In a bin at the Cumberland Convenience Store there are 200 candies. Of these candies, 90% are red and 10% are gold. After Bob buys some of the red candies, 80% of the remaining candies in the bin are red. How many candies did Bob buy?`, number('100'), steps(
        'Count the gold candies', raw`$10\%$ of 200 is 20. Bob doesn't buy any of them.`,
        'Find how many are left', raw`Now gold is 20% of the bin: $$20 \div 0.2 = 100$$`,
        'Subtract', raw`$$200 - 100 = 100$$`)),
      p('algebraic-fractions', raw`If $p$, $q$ and $r$ are positive integers, and $$p + \cfrac{1}{q + \cfrac1r} = \frac{25}{19}$$ find $q$.`, number('3'), steps(
        'Take out the whole number', raw`$\frac{25}{19} = 1 + \frac{6}{19}$, so $p = 1$.`,
        'Flip what is left', raw`$$q + \tfrac1r = \tfrac{19}{6} = 3 + \tfrac16$$ So $q = 3$ and $r = 6$.`)),
      p('coordinate', raw`Consider the circles that have radii $4\sqrt5$ and are tangent to the line $x - 2y = 20$ at the point $(6, -7)$. Find the sum of the $x$-coordinates of the centers of the circles.`, number('12'), steps(
        'Picture the circles', raw`There is one on each side of the line. Both centers are $4\sqrt5$ from $(6, -7)$, straight across from each other.`,
        'Use the middle', raw`So $(6, -7)$ is the midpoint of the centers, and their $x$-coordinates add to $2(6) = 12$.`,
        'Check', raw`The line through the centers has slope $-2$. The centers are $(2, 1)$ and $(10, -15)$.`)),
    ],
  ],
  relays: [
    [
      s('coordinate', right('3x - 5y + 4'), '6/5', '15A', raw`15\left(\tfrac65\right)`, '18', rightSteps(raw`\tfrac35`, 6, 5, raw`\tfrac65`)),
      s('ratio', families('Phelpses'), '130', '100X + B + 67', '1800 + 130 + 67', '1997', familySteps(
        'Find how far the Phelpses went', raw`They drove for 2 hours: $$65(2) = 130$$`)),
      s('circles', slice(25, 24), ['49\\pi', expression('49π')], raw`X - \frac C\pi`, '1997 - 49', '1948', sliceSteps(25, 24, 7)),
      s('sequences', raw`The fourth term of a positive geometric series is 20. The sixth term is $6!$. What is the fifth term?`, '120', raw`\frac X4 - D`, raw`\frac{1948}{4} - 120`, '367', steps(
        'Find the ratio', raw`$6! = 720$: $$20r^2 = 720$$ $$r = 6$$`,
        'Find the fifth term', raw`$$20(6) = 120$$`)),
      s('counting', raw`How many base 6 numbers are 4 digits long?`, '1080', '3X - E', '3(367) - 1080', '21', steps(
        'Count the choices', raw`The first digit can be 1 to 5. Each of the others can be 0 to 5.`,
        'Multiply', raw`$$5 \cdot 6 \cdot 6 \cdot 6 = 1080$$`)),
    ],
    [
      s('coordinate', right('5x - 3y - 4'), '10/3', '15A', raw`15\left(\tfrac{10}{3}\right)`, '50', rightSteps(raw`\tfrac53`, 10, 3, raw`\tfrac{10}{3}`)),
      s('ratio', families('Joneses'), '200', '8(X + B) - 44', '8(250) - 44', '1956', familySteps(
        'Find how far the Joneses went', raw`$$80(2.5) = 200$$`)),
      s('circles', slice(17, 15), ['64\\pi', expression('64π')], raw`X - \frac C\pi`, '1956 - 64', '1892', sliceSteps(17, 15, 8)),
      s('sequences', raw`The fifth term of a geometric series is $5!$ and the sixth term is $6!$. What is the fourth term?`, '20', raw`\frac X4 - D`, raw`\frac{1892}{4} - 20`, '453', steps(
        'Find the ratio', raw`$$\frac{6!}{5!} = 6$$`,
        'Go back one term', raw`$$120 \div 6 = 20$$`)),
      s('counting', raw`How many base 5 numbers are 5 digits long?`, '2500', 'E - 5X', '2500 - 5(453)', '235', steps(
        'Count the choices', raw`The first digit can be 1 to 4. Each of the others can be 0 to 4.`,
        'Multiply', raw`$$4 \cdot 5 \cdot 5 \cdot 5 \cdot 5 = 2500$$`)),
    ],
    [
      s('statistics', means('+ 1'), '-2', '8 - A', '8 + 2', '10', steps(
        'Write both equations', raw`$$a + b = 2x$$ $$b + x = a + b + 1$$`,
        'Use the second', raw`$$x = a + 1$$`,
        'Put it in the first', raw`$$a + b = 2a + 2$$ $$a - b = -2$$`)),
      s('ratio', ages('Alex'), '18', 'B - X', '18 - 10', '8', ageSteps('Find Alex', raw`$$8 + 10 = 18$$`)),
      s('areas', rhombus(15, 6), '216', raw`\frac CX`, raw`\frac{216}{8}`, '27', rhombusSteps(15, 3, 9, 12)),
      s('counting', bars('two', 'three'), '10', 'DX', '10(27)', '270', steps(
        'Pick places for the tall bars', raw`Choose 2 of the 5 places: $$\binom52 = 10$$`)),
      s('exponents', powers(8), '22/35', '7EX', raw`7\left(\tfrac{22}{35}\right)(270)`, '1188', steps(
        'Write each one with base 2', raw`The exponents on the left are $14x + 11 - 3$ and $42x - 2 - 5$. On the right it is $21x + 30 - 7$.`,
        'Set the exponents equal', raw`$$56x + 1 = 21x + 23$$`,
        'Solve', raw`$$35x = 22$$ $$x = \tfrac{22}{35}$$`)),
    ],
    [
      s('statistics', means('- 2'), '4', '8 - A', '8 - 4', '4', steps(
        'Write both equations', raw`$$a + b = 2x$$ $$b + x = a + b - 2$$`,
        'Use the second', raw`$$x = a - 2$$`,
        'Put it in the first', raw`$$a + b = 2a - 4$$ $$a - b = 4$$`)),
      s('ratio', ages('Ben'), '8', 'B - X', '8 - 4', '4', ageSteps()),
      s('areas', rhombus(10, 4), '96', raw`\frac CX`, raw`\frac{96}{4}`, '24', rhombusSteps(10, 2, 6, 8)),
      s('counting', bars('one', 'four'), '5', 'DX', '5(24)', '120', steps(
        'Pick a place for the tall bar', raw`It can go in any of the 5 places: **5** ways.`)),
      s('exponents', powers(raw`\sqrt2`), '39/70', '(X + 20)E', raw`140\left(\tfrac{39}{70}\right)`, '78', steps(
        'Write each one with base 2', raw`$\sqrt2 = 2^{1/2}$. The exponents on the left are $14x + 11 - \frac12$ and $42x - 2 - 5$. On the right it is $21x + 30 - 7$.`,
        'Set the exponents equal', raw`$$56x + 3\tfrac12 = 21x + 23$$`,
        'Solve', raw`$$35x = \tfrac{39}{2}$$ $$x = \tfrac{39}{70}$$`)),
    ],
  ],
  team: [
    [
      p('probability', raw`A fair coin is flipped and a fair six-sided die is rolled. What is the probability of getting a tail and a prime number?`, number('1/4'), steps(
        'Find each one', raw`A tail is $\frac12$. The primes on a die are 2, 3 and 5, so a prime is $\frac36 = \frac12$.`,
        'Multiply', raw`$$\tfrac12 \cdot \tfrac12 = \tfrac14$$`)),
      p('ratio', raw`If you add the denominator, 3, to both the denominator and numerator of the fraction $\frac13$, the value of the fraction will double. Find the fraction that will triple in value when its denominator is added to its numerator and its denominator.`, number('1/5'), steps(
        'Write an equation', raw`$$\frac{n + d}{2d} = \frac{3n}{d}$$`,
        'Solve', raw`Multiply by $2d$: $$n + d = 6n$$ $$d = 5n$$ The fraction is $\frac15$.`,
        'Check', raw`$$\frac{1 + 5}{5 + 5} = \frac35$$`)),
      p('polynomials', raw`What is the sum of the coefficients and constant in the expansion of $(3 - 4x)^5$?`, number('-1'), steps(
        'Put in x = 1', raw`That adds up all the coefficients and the constant: $$(3 - 4)^5 = -1$$`)),
      p('angles', raw`A ladder leans against a house with its base 15 ft away from the house. When the base of the ladder is pulled 9 ft further away from the house, the upper end of the ladder slides down 13 ft. How long is the ladder?`, number('25', { units: ['feet', 'ft'] }), steps(
        'Write the length two ways', raw`The top starts $h$ feet up: $$h^2 + 15^2 = (h - 13)^2 + 24^2$$`,
        'Solve', raw`$$225 = -26h + 169 + 576$$ $$26h = 520$$ $$h = 20$$`,
        'Find the ladder', raw`$$\sqrt{20^2 + 15^2} = 25$$`)),
      p('trig-identities', raw`For some fixed constant(s) $b$, the statement $\sin x = \cos(x + b)$ is an identity that is true for all $x$. Find the sum of all possible values of $b$ in radians for $0 \le b < 2\pi$.`, expression('3π/2'), steps(
        'Write sine as a cosine', raw`$$\sin x = \cos\left(x - \tfrac\pi2\right)$$`,
        'Go around once', raw`$-\frac\pi2$ is too small, so add $2\pi$: $$b = \tfrac{3\pi}{2}$$ It is the only one from 0 to $2\pi$.`)),
      p('similarity', raw`In the 30-60-90 triangle $ABC$, $m\angle A = 60°$ and $m\angle C = 30°$. Two squares are inscribed, with side lengths $a$ and $b$. Find $\dfrac ba$ in simplest radical form.`, expression('(3 - √3)/2'), steps(
        'Look at the small triangle above square b', raw`Its right angle is at the top left of square $b$. It is 30-60-90. Its long leg is $b$, and its short leg is $a - b$.`,
        'Use the 30-60-90 rule', raw`$$b = \sqrt3(a - b)$$ $$b(1 + \sqrt3) = a\sqrt3$$`,
        'Divide and simplify', raw`$$\frac ba = \frac{\sqrt3}{\sqrt3 + 1} \cdot \frac{\sqrt3 - 1}{\sqrt3 - 1}$$ $$= \frac{3 - \sqrt3}{2}$$`), { figure: 's-2016-squares' }),
      p('trig-mechanics', raw`Suppose the roots of the quadratic equation $x^2 + ax + b = 0$ are $\sin 15°$ and $\cos 15°$. What is the value of $a^4 - b^2$?`, number('35/16'), steps(
        'Use the sum of the roots', raw`$$a^2 = (\sin 15° + \cos 15°)^2$$ $$= 1 + 2\sin 15°\cos 15°$$ $$= 1 + \sin 30° = \tfrac32$$`,
        'Use the product of the roots', raw`$$b = \sin 15°\cos 15°$$ $$= \tfrac12\sin 30° = \tfrac14$$`,
        'Put them together', raw`$$\left(\tfrac32\right)^2 - \left(\tfrac14\right)^2 = \tfrac94 - \tfrac{1}{16} = \tfrac{35}{16}$$`)),
      p('circles', raw`Two circles whose centers are 10 cm apart have a common external tangent segment of length 8 cm and a common internal tangent segment of length $\sqrt{34}$ cm. Determine the product of the two radii.`, number('15/2'), steps(
        'Use the external tangent', raw`It is a leg of a right triangle. The other leg is the difference of the radii: $$(R - r)^2 = 10^2 - 8^2 = 36$$`,
        'Use the internal tangent', raw`Now the other leg is the sum of the radii: $$(R + r)^2 = 10^2 - 34 = 66$$`,
        'Subtract', raw`$$4Rr = 66 - 36 = 30$$ $$Rr = \tfrac{15}{2}$$`)),
    ],
    [
      p('probability', raw`Coming out of a grocery store, Ed had eight U.S. coins, each of which is under 50 cents. All eight were worth $\$1.45$. Unfortunately on the way home he lost one of them. What is the probability that the coin he lost was a nickel?`, number('1/4'), steps(
        'Rule out pennies', raw`The total ends in 5, so there would be 5 pennies or none. With 5 pennies, the other 3 coins would have to be worth $\$1.40$. That is too much for 3 coins.`,
        'Find the coins', raw`Divide by 5 cents. 8 coins of value 5, 2 and 1 make 29: $$5q + 2d + n = 29$$ $$q + d + n = 8$$ Subtract: $4q + d = 21$. So there are 5 quarters, 1 dime and 2 nickels.`,
        'Find the probability', raw`$$\tfrac28 = \tfrac14$$`)),
      p('polynomials', raw`The quadratic equation $x^2 + bx + c = 0$ has exactly one solution, $r$. Find $\dfrac bc$ in terms of $r$.`, expression('-2/r'), steps(
        'Write it as a square', raw`$$(x - r)^2 = x^2 - 2rx + r^2$$ So $b = -2r$ and $c = r^2$.`,
        'Divide', raw`$$\frac{-2r}{r^2} = -\frac2r$$`)),
      p('polynomials', raw`Find all real numbers $x$ such that $25|x| = x^2 + 144$.`, all('9', '-9', '16', '-16'), steps(
        'Use |x|', raw`$x^2 = |x|^2$, so let $u = |x|$: $$u^2 - 25u + 144 = 0$$ $$(u - 9)(u - 16) = 0$$`,
        'Go back to x', raw`$|x|$ is 9 or 16, so $x = \pm9$ or $\pm16$.`)),
      p('trig-mechanics', raw`If the lengths of the hour hand and minute hand of an analog clock are 4 cm and 6 cm respectively, what is the distance in cm between the tips of the hands at two o'clock? Give an exact answer in simplest form.`, expression('2√7', { form: 'simplest' }), steps(
        'Find the angle', raw`Two of the 12 hours: $$\tfrac{2}{12}(360°) = 60°$$`,
        'Use the law of cosines', raw`$$4^2 + 6^2 - 2(4)(6)\cos 60°$$ $$= 52 - 24 = 28$$`,
        'Take the square root', raw`$$\sqrt{28} = 2\sqrt7$$`)),
      p('ratio', raw`Frick and Frack want to paint a fence. Frick can paint the fence alone in 3 hours. Frack can paint it alone in 4 hours. At noon they start painting the fence together. At some point they fight for ten minutes and no painting gets done. After the fight Frack leaves and Frick paints what is left. If Frick finishes at 2:40 PM, at what time did the fight begin?`, { type: 'time', value: '12:40 PM' }, steps(
        'Find what Frick painted', raw`From noon to 2:40 is 160 minutes. Take out the 10 minute fight: 150 minutes, or 2.5 hours. That is $\frac{2.5}{3} = \frac56$ of the fence.`,
        'Find what Frack painted', raw`The other $\frac16$ took $$\tfrac16(4) = \tfrac23 \text{ hour}$$`,
        'Find the time', raw`Frack stopped when the fight began, 40 minutes after noon: **12:40 PM**.`)),
      p('exponents', raw`Determine the value of the infinite expression: $$\sqrt{20 + \sqrt{20 + \sqrt{20 + \cdots}}}$$`, number('5'), steps(
        'Name it', raw`Call it $x$. The part under the first root is $20 + x$: $$x^2 = 20 + x$$`,
        'Solve', raw`$$x^2 - x - 20 = 0$$ $$(x - 5)(x + 4) = 0$$ It is positive, so $x = 5$.`)),
      p('coordinate', raw`A square has its base on the $x$-axis and one vertex on each branch of the curve $y = \dfrac{1}{x^2}$. Find its area. Give your answer in simplest radical form.`, expression('2∛2', { help: 'You can type a cube root with a power, like 5*3^(1/3).' }), steps(
        'Set the width equal to the height', raw`The top corners are at $x$ and $-x$: $$2x = \frac{1}{x^2}$$ $$x^3 = \tfrac12$$`,
        'Find the area', raw`The side is $2x$, and $(2x)^3 = 8\left(\frac12\right) = 4$. So the side is $\sqrt[3]4$: $$\left(\sqrt[3]4\right)^2 = \sqrt[3]{16} = 2\sqrt[3]2$$`)),
      p('sequences', raw`Find the sum of the elements in the 100th row of this triangular array: $$\begin{array}{c} 1 \\ 2 \quad 3 \\ 4 \quad 5 \quad 6 \\ 7 \quad 8 \quad 9 \quad 10 \\ \vdots \end{array}$$`, number('500050'), steps(
        'Find the last number in the row', raw`Row $n$ has $n$ numbers, so count them all: $$1 + 2 + \cdots + 100 = 5050$$`,
        'Find the first number', raw`$$5050 - 99 = 4951$$`,
        'Add the row', raw`$$\tfrac{100}{2}(4951 + 5050) = 500050$$`)),
    ],
  ],
});
