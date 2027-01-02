// State Meet 2001. See `state`, `p` and `s` in helpers.js.
import { raw, number, expression, interval, pair, points, trig, values, steps, p, s, state } from './helpers.js';

const drive = (ask) => raw`Mr. Smith started from Exeter on route 73 at 4 PM and drove at a certain rate. Mr. Jones started from Exeter an hour earlier at a rate which was 5 mph slower. At 10 PM Mr. Jones had driven 30 mi further than Mr. Smith. Find ${ask}.`;
const driveSteps = (...last) => steps(
  'Write an equation', raw`Smith drives 6 hours at $r$. Jones drives 7 hours at $r - 5$: $$7(r - 5) = 6r + 30$$`,
  'Solve', raw`$$r = 65$$`, ...last);
const chords = (ask) => raw`In the circle, $AE = 6$, $CE = 2$, $BD = 7$ and $BE < DE$. Find the length of segment ${ask}.`;
const chordSteps = (last) => steps(
  'Multiply the parts of each chord', raw`Call $BE$ $x$. Then $DE = 7 - x$: $$x(7 - x) = 6(2)$$`,
  'Solve', raw`$$x^2 - 7x + 12 = 0$$ $$(x - 3)(x - 4) = 0$$`,
  'Pick one', last);
const vertex = (ask) => raw`Find the ${ask} of the vertex of the parabola $y = x^2 - 4x + 7$.`;
const vertexSteps = (last) => steps(
  'Complete the square', raw`$$y = (x^2 - 4x + 4) + 3$$ $$= (x - 2)^2 + 3$$`,
  'Read the vertex', last);
const parabola = (letter) => raw`Find the value of $${letter}$ in $f(x) = ax^2 + bx + c$, if three points of the parabola are $(0, 1)$, $(1, 0)$ and $(-1, 6)$.`;
const parabolaSteps = (...last) => steps(
  'Use the points', raw`$(0, 1)$ gives $c = 1$. The others give: $$a + b = -1$$ $$a - b = 5$$`,
  'Add them', raw`$$2a = 4$$ $$a = 2$$`, ...last);
const percents = (n) => raw`Find $x$, if 30% of 40% of $x$ is ${n}.`;
const percentSteps = (n, answer) => steps(
  'Multiply the percents', raw`$$0.3(0.4) = 0.12$$`,
  'Divide', raw`$$x = ${n} \div 0.12 = ${answer}$$`);
const lunch = (ask) => raw`A restaurant charged \$21.30 for 3 hamburgers and 4 small salads. The same restaurant charged \$22.90 for 5 hamburgers and 2 small salads (tax not included). Find the cost of a ${ask}.`;
const lunchSteps = (...last) => steps(
  'Get rid of the salads', raw`Double the second order: 10 hamburgers and 4 salads are \$45.80. Take away the first order: $$7h = 24.50$$ $$h = 3.50$$`, ...last);
const isosceles = (side, base) => raw`Determine the area of an isosceles triangle with sides measuring ${side}, ${side}, and ${base}. Express the answer in simplest radical form.`;
const isoscelesSteps = (side, half, height, area) => steps(
  'Find the height', raw`It cuts the base in half: $$\sqrt{${side}^2 - ${half}^2} = ${height}$$`,
  'Find the area', raw`$$\tfrac12(${2 * half})(${height}) = ${area}$$`);
const prime = (digits, total) => raw`The sum of the 3rd and 4th terms of an arithmetic sequence is the smallest prime number whose digits add to ${digits}. The sum of the 1st and 4th terms of the same sequence is ${total}. Find the 1st term.`;
const primeSteps = (digits, n, why, total, d, a) => steps(
  'Find the prime', raw`The digits add to ${digits}: ${why} So it is ${n}.`,
  'Write two equations', raw`The 3rd and 4th terms are $a + 2d$ and $a + 3d$: $$2a + 5d = ${n}$$ $$2a + 3d = ${total}$$`,
  'Solve', raw`Subtract: $2d = ${2 * d}$, so $d = ${d}$. Then $2a = ${total} - ${3 * d}$ and $a = ${a}$.`);

export default state(2001, {
  individual: [
    [
      p('algebraic-fractions', raw`Simplify completely: $$1 + \cfrac{1}{1 + \cfrac{1}{1 + \frac12}}$$ Give the answer as an improper fraction.`, number('8/5'), steps(
        'Start at the bottom', raw`$1 + \frac12 = \frac32$, and flipping it gives $\frac23$.`,
        'Do the next level', raw`$1 + \frac23 = \frac53$, and flipping it gives $\frac35$.`,
        'Finish', raw`$$1 + \tfrac35 = \tfrac85$$`)),
      p('functions', raw`Find the domain of the function $g(x)$, if $g(x) = \sqrt{x^2 - 3}$.`, interval('x ≤ -√3 or x ≥ √3'), steps(
        'See what is allowed', raw`The number under the root can't be negative: $$x^2 \ge 3$$`,
        'Solve', raw`$x \ge \sqrt3$ or $x \le -\sqrt3$`)),
      p('matrices', raw`Find $x$ such that the solutions for $a$ in the following equation are two positive consecutive integers. $$a^2 + \begin{vmatrix} 5 & 3 \\ 1 & x \end{vmatrix}a + 12 = 0$$`, number('-4/5'), steps(
        'Find the solutions', raw`They multiply to 12 and are consecutive: 3 and 4.`,
        'Find the middle number', raw`$$(a - 3)(a - 4) = a^2 - 7a + 12$$ So the determinant is $-7$.`,
        'Solve', raw`$$5x - 3 = -7$$ $$x = -\tfrac45$$`)),
    ],
    [
      p('number-theory', raw`Find the GCF for 504 and 540.`, number('36'), steps(
        'Factor', raw`$$504 = 2^3 \cdot 3^2 \cdot 7$$ $$540 = 2^2 \cdot 3^3 \cdot 5$$`,
        'Use what they share', raw`$$2^2 \cdot 3^2 = 36$$`)),
      p('areas', raw`In the kite $ABCD$, $m\angle A = 60°$, $m\angle C = 120°$, and the area of the kite is $16\sqrt3$. Find the exact perimeter of the kite.`, expression('8 + 8√3', { form: 'simplest' }), steps(
        'Cut it along AC', raw`Each half has angles of 30° at $A$ and 60° at $C$, so the angle at $B$ is 90°.`,
        'Use the area', raw`If $BC = x$, then $AB = x\sqrt3$. The two halves have an area of $$2 \cdot \tfrac12(x)(x\sqrt3) = x^2\sqrt3$$ So $x^2 = 16$ and $x = 4$.`,
        'Add the sides', raw`$$2(4) + 2(4\sqrt3) = 8 + 8\sqrt3$$`), { figure: 's-2001-kite' }),
      p('probability', raw`Two socks are selected randomly without replacement from a drawer containing 8 green socks, 7 black socks and 6 red socks. Determine the probability that the two socks do not have the same color. Express your answer as a fraction in simplest form.`, number('73/105'), steps(
        'Count all the pairs', raw`$$\binom{21}{2} = 210$$`,
        'Count the ones that differ', raw`$$8(7) + 8(6) + 7(6) = 146$$`,
        'Divide', raw`$$\tfrac{146}{210} = \tfrac{73}{105}$$`)),
    ],
    [
      p('exponents', raw`Use the numbers 4, $\frac12$, and 9, one for each letter, so that $A^{\left(B^C\right)} = 64$. Write your answer as $(A, B, C)$.`, pair('4', '9', '1/2'), steps(
        'Look for a power that is 64', raw`$4^3 = 64$, so 9 and $\frac12$ must make 3.`,
        'Make 3', raw`A power of $\frac12$ is a square root: $9^{1/2} = 3$`,
        'Put them together', raw`$$4^{\left(9^{1/2}\right)} = 4^3 = 64$$`)),
      p('areas', raw`Eight congruent spheres are placed in a cubic container that measures 12 cm on a side. The eight spheres are tangent to each other and tangent to the container. Find the volume of a single sphere. Express your answer in terms of $\pi$.`, expression('36π', { units: ['cm^3', 'cubic cm', 'cubic centimeters'] }), steps(
        'Find the radius', raw`They sit 2 by 2 by 2, so two diameters are 12 cm. The radius is 3.`,
        'Find the volume', raw`$$\tfrac43\pi(3)^3 = 36\pi$$`)),
      p('coordinate', raw`Three vertices of a parallelogram are $(4, 5)$, $(7, 9)$ and $(17, 5)$. Find all possible ordered pairs for the 4th vertex.`, points([['-6', '9'], ['20', '9'], ['14', '1']]), steps(
        'Use the diagonals', raw`The diagonals cut each other in half. So two opposite corners add up to the same as the other two.`,
        'Try each corner as the opposite one', raw`Add two of the points and subtract the third: $$(4 + 7 - 17,\ 5 + 9 - 5) = (-6, 9)$$ $$(7 + 17 - 4,\ 9 + 5 - 5) = (20, 9)$$ $$(4 + 17 - 7,\ 5 + 5 - 9) = (14, 1)$$`)),
    ],
    [
      p('angles', raw`The measures of the angles of a pentagon are consecutive integers. Find the degree measure of the smallest angle.`, number('106', { units: ['degrees', '°'] }), steps(
        'Find the middle angle', raw`The angles add to 540, and the middle one is the average: $$540 \div 5 = 108$$`,
        'Go back 2', raw`$$108 - 2 = 106$$`)),
      p('algebraic-fractions', raw`Solve for $x$, if $$\frac{x^2 - 2 - x}{x^2 - 4} = \frac34$$`, { type: 'phrase', value: 'no solution', also: ['no solutions', 'none', 'no answer', 'no real solution', 'no x', 'there is no solution', 'there are no solutions'], help: 'Type a number. If there isn\'t one, type no solution.' }, steps(
        'Factor', raw`$$\frac{(x - 2)(x + 1)}{(x - 2)(x + 2)} = \frac34$$`,
        'Cancel and solve', raw`$$4(x + 1) = 3(x + 2)$$ $$x = 2$$`,
        'Check', raw`$x = 2$ makes the bottom $2^2 - 4 = 0$. It isn't allowed, so there is **no solution**.`)),
      p('trig-identities', raw`Find the sum of all $\theta$, where $0° \le \theta < 360°$, for which $$2\cos^2\theta + \sin\theta - 1 = 0$$`, number('630', { units: ['degrees', '°'] }), steps(
        'Use one trig function', raw`$\cos^2\theta = 1 - \sin^2\theta$: $$2 - 2\sin^2\theta + \sin\theta - 1 = 0$$ $$2\sin^2\theta - \sin\theta - 1 = 0$$`,
        'Factor', raw`$$(2\sin\theta + 1)(\sin\theta - 1) = 0$$ $$\sin\theta = -\tfrac12 \text{ or } 1$$`,
        'Find the angles', raw`They are 210°, 330° and 90°: $$210 + 330 + 90 = 630$$`)),
    ],
    [
      p('angles', raw`Find the degree measure of an angle whose complement is 25% of its supplement.`, number('60', { units: ['degrees', '°'] }), steps(
        'Write an equation', raw`$$90 - x = \tfrac14(180 - x)$$`,
        'Solve', raw`$$360 - 4x = 180 - x$$ $$3x = 180$$ $$x = 60$$`)),
      p('conics', raw`Find the area of the conic section $$x^2 + 2y^2 - 4x - 12y + 16 = 0$$ Express the answer in simplest radical form in terms of $\pi$.`, expression('3√2π', { form: 'simplest' }), steps(
        'Complete the squares', raw`$$(x - 2)^2 + 2(y - 3)^2$$ $$= -16 + 4 + 18 = 6$$`,
        'Divide by 6', raw`$$\frac{(x - 2)^2}{6} + \frac{(y - 3)^2}{3} = 1$$`,
        'Find the area', raw`The half-lengths are $\sqrt6$ and $\sqrt3$: $$\pi\sqrt6\sqrt3 = \pi\sqrt{18} = 3\sqrt2\,\pi$$`)),
      p('number-theory', raw`Determine the number of factor pairs there are for 1188. The product of each pair of positive integers only should be 1188.`, number('12'), steps(
        'Factor', raw`$$1188 = 2^2 \cdot 3^3 \cdot 11$$`,
        'Count the factors', raw`$$(2 + 1)(3 + 1)(1 + 1) = 24$$`,
        'Pair them up', raw`$$24 \div 2 = 12$$`)),
    ],
    [
      p('probability', raw`Determine the probability of selecting two socks of the same color in two random drawings without replacement, if there are 3 blue socks and 4 red socks from which to select. Express your answer as a fraction in simplest form.`, number('3/7'), steps(
        'Count all the pairs', raw`$$\binom72 = 21$$`,
        'Count the ones that match', raw`$$\binom32 + \binom42 = 3 + 6 = 9$$`,
        'Divide', raw`$$\tfrac{9}{21} = \tfrac37$$`)),
      p('functions', raw`Find the range of the function $f(x)$, where $f(x) = x^2 - 4x + 3$.`, interval('x ≥ -1', { show: 'y ≥ -1' }), steps(
        'Complete the square', raw`$$f(x) = (x - 2)^2 - 1$$`,
        'Find the lowest value', raw`A square is never below 0. So the lowest value is $-1$, and it goes up forever: $y \ge -1$`)),
      p('inequalities', raw`Solve for $x$, if $$\frac{2x}{x + 1} \le \frac{5}{x + 4}$$`, interval('-4 < x ≤ -5/2 or -1 < x ≤ 1'), steps(
        'Move everything to one side', raw`$$\frac{2x(x + 4) - 5(x + 1)}{(x + 1)(x + 4)} \le 0$$`,
        'Factor', raw`$$\frac{(2x + 5)(x - 1)}{(x + 1)(x + 4)} \le 0$$`,
        'Mark the numbers', raw`It can change sign at $-4$, $-\frac52$, $-1$ and 1. It is positive past 1, and the sign flips at each one.`,
        'Pick the negative parts', raw`$-4 < x \le -\frac52$ or $-1 < x \le 1$. Leave out $-4$ and $-1$, because they make the bottom 0.`)),
    ],
  ],
  relays: [
    [
      s('functions', raw`If $M = 3x + 2y$, $x = 5 - 2a$, $y = a(5 - 2)$, and $a = 4$, find $M$.`, '15', raw`\tfrac A3 + 5`, '5 + 5', '10', steps(
        'Find x and y', raw`$$x = 5 - 8 = -3$$ $$y = 4(3) = 12$$`,
        'Put them in', raw`$$3(-3) + 2(12) = 15$$`)),
      s('ratio', drive('Mr. Smith\'s speed'), '65', raw`\frac{B - 5}{X}`, raw`\frac{60}{10}`, '6', driveSteps()),
      s('circles', chords('$BE$'), '3', 'C^2 + X', '9 + 6', '15', chordSteps(raw`$BE$ is the shorter part, so it is **3**.`), { figure: 's-2001-chords' }),
      s('conics', vertex('$y$-coordinate'), '3', '100D - X^2', '300 - 225', '75', vertexSteps(raw`It is $(2, 3)$, so $y = 3$.`)),
      s('functions', parabola('a'), '2', raw`\frac{X + E}{5 + E}`, raw`\frac{77}{7}`, '11', parabolaSteps()),
    ],
    [
      s('functions', raw`Find $M$, if $M = 5x + 4y$, $x = 3a - 7$, $y = 7a - 3$, and $a = 2$.`, '39', 'A - 15', '39 - 15', '24', steps(
        'Find x and y', raw`$$x = 6 - 7 = -1$$ $$y = 14 - 3 = 11$$`,
        'Put them in', raw`$$5(-1) + 4(11) = 39$$`)),
      s('ratio', drive('the distance Mr. Jones traveled'), '420', '20X - B', '480 - 420', '60', driveSteps('Find Jones\'s distance', raw`$$7(65 - 5) = 420$$`)),
      s('circles', chords('$DE$'), '4', raw`\frac{X}{5C}`, raw`\frac{60}{20}`, '3', chordSteps(raw`$DE$ is the longer part, so it is **4**.`), { figure: 's-2001-chords' }),
      s('conics', vertex('$x$-coordinate'), '2', 'X^3 - D^4', '27 - 16', '11', vertexSteps(raw`It is $(2, 3)$, so $x = 2$.`)),
      s('functions', parabola('b'), '-3', '3X + 9E', '33 - 27', '6', parabolaSteps('Find b', raw`$$b = -1 - 2 = -3$$`)),
    ],
    [
      s('percent', percents(4.8), '40', 'A - 33', '40 - 33', '7', percentSteps(4.8, 40)),
      s('matrices', lunch('small salad'), ['2.70', number('2.7', { show: '2.70' })], '40B - X', '108 - 7', '101', lunchSteps('Find a salad', raw`$$3(3.50) + 4s = 21.30$$ $$s = 2.70$$`)),
      s('areas', isosceles(6, 4), [raw`8\sqrt2`, expression('8√2', { form: 'simplest' })], raw`\frac{XC}{\sqrt2}`, raw`\frac{101(8\sqrt2)}{\sqrt2}`, '808', isoscelesSteps(6, 2, raw`4\sqrt2`, raw`8\sqrt2`)),
      s('sequences', prime(11, 23), '7', 'X - D', '808 - 7', '801', primeSteps(11, 29, '29 comes first.', 23, 3, 7)),
      s('trig-identities', raw`Find the positive value for $n$, if $\csc\left(\tan^{-1}\frac12\right) = n$.`, [raw`\sqrt5`, expression('√5', { form: 'simplest' })], raw`\frac{X - 1}{E^2}`, raw`\frac{800}{5}`, '160', steps(
        'Draw a right triangle', raw`The tangent is $\frac12$, so the opposite side is 1 and the adjacent side is 2. The hypotenuse is $\sqrt5$.`,
        'Find the cosecant', raw`It is the hypotenuse over the opposite side: $\sqrt5$`)),
    ],
    [
      s('percent', percents(7.2), '60', '10A', '10(60)', '600', percentSteps(7.2, 60)),
      s('matrices', lunch('hamburger'), ['3.50', number('3.5', { show: '3.50' })], 'X - 100B', '600 - 350', '250', lunchSteps()),
      s('areas', isosceles(7, 6), [raw`6\sqrt{10}`, expression('6√10', { form: 'simplest' })], 'C^2 - X', '360 - 250', '110', isoscelesSteps(7, 3, raw`2\sqrt{10}`, raw`6\sqrt{10}`)),
      s('sequences', prime(13, 45), '6', '2X - 20D', '220 - 120', '100', primeSteps(13, 67, '49 and 58 are not prime, and 67 is.', 45, 11, 6)),
      s('trig-identities', raw`If $\sec\left(\cot^{-1}\frac13\right) = n$, find the positive value of $n$.`, [raw`\sqrt{10}`, expression('√10', { form: 'simplest' })], raw`\frac{X}{E^2 - 5}`, raw`\frac{100}{5}`, '20', steps(
        'Draw a right triangle', raw`The cotangent is $\frac13$, so the adjacent side is 1 and the opposite side is 3. The hypotenuse is $\sqrt{10}$.`,
        'Find the secant', raw`It is the hypotenuse over the adjacent side: $\sqrt{10}$`)),
    ],
  ],
  team: [
    [
      p('polynomials', raw`Find the value(s) of $x$ such that this equation is true for any value of $y$. $$8xy - 12y + 2x - 3 = 0$$`, number('3/2'), steps(
        'Factor in groups', raw`$$4y(2x - 3) + (2x - 3) = 0$$ $$(4y + 1)(2x - 3) = 0$$`,
        'Make one part 0', raw`For any $y$ to work, $2x - 3$ must be 0: $x = \frac32$`)),
      p('angles', raw`To the nearest 1000th of a radian, convert 62°53′4″ to radians.`, number('1.098', { units: ['radians', 'rad'] }), steps(
        'Write it in degrees', raw`$$62 + \tfrac{53}{60} + \tfrac{4}{3600} \approx 62.8844$$`,
        'Change to radians', raw`$$62.8844 \cdot \tfrac{\pi}{180} \approx 1.098$$`)),
      p('exponents', raw`Find the smallest sum, $a + b$, such that $3^8 \cdot 5^2 = a^b$, where both $a$ and $b$ are positive integers.`, number('407'), steps(
        'Share the powers', raw`The powers are 8 and 2, so $b$ can be 2 or 1.`,
        'Use b = 2', raw`$$3^8 \cdot 5^2 = (3^4 \cdot 5)^2 = 405^2$$`,
        'Add', raw`$405 + 2 = 407$. With $b = 1$ the sum is over 164,000.`)),
      p('logs', raw`Solve for $x$, if $$\log 10 + 2\log x + (\log x)^2 = 0$$`, number('1/10'), steps(
        'See the square', raw`$\log 10 = 1$: $$(\log x)^2 + 2\log x + 1 = 0$$ $$(\log x + 1)^2 = 0$$`,
        'Solve', raw`$$\log x = -1$$ $$x = 10^{-1} = \tfrac{1}{10}$$`)),
      p('sequences', raw`If $g(x) = 50\left(\frac23\right)^x$, determine $\displaystyle\sum_{x=3}^{\infty} g(x)$ as an improper fraction in lowest terms.`, number('400/9'), steps(
        'Find the first term', raw`$$50 \cdot \tfrac{8}{27} = \tfrac{400}{27}$$`,
        'Use the sum rule', raw`The ratio is $\frac23$: $$\frac{400}{27} \div \left(1 - \tfrac23\right) = \frac{400}{27} \cdot 3 = \frac{400}{9}$$`)),
      p('functions', raw`Find the domain of $g(f(x))$, if $f(x) = \frac1x$ and $g(x) = \sqrt{3 - x}$.`, interval('x < 0 or x ≥ 1/3'), steps(
        'Write the function', raw`$$g(f(x)) = \sqrt{3 - \tfrac1x}$$`,
        'See what is allowed', raw`$x$ can't be 0, and $\frac1x$ can be at most 3.`,
        'Look at each side of 0', raw`If $x$ is negative, $\frac1x$ is negative, so it works. If $x$ is positive, $1 \le 3x$, so $x \ge \frac13$.`)),
      p('sequences', raw`$16, a, b, 6\frac34, \ldots$ is a geometric sequence. Find the sum of the first five terms of the sequence. Express the answer as a fraction $\frac cd$, in lowest terms.`, number('781/16'), steps(
        'Find the ratio', raw`$$r^3 = \frac{27}{4} \div 16 = \frac{27}{64}$$ $$r = \tfrac34$$`,
        'List the terms', raw`$$16,\ 12,\ 9,\ \tfrac{27}{4},\ \tfrac{81}{16}$$`,
        'Add', raw`$$\frac{256 + 192 + 144 + 108 + 81}{16} = \frac{781}{16}$$`)),
      p('trig-identities', raw`Find $A$ as an expression in simplest form, if $$\frac{\tan\theta}{\sec\theta} + \sin^2\theta - \sec^2\theta$$ $$+ \tan^2\theta + A = \sin\theta$$`, trig('cos^2 x', undefined, { show: 'cos^2 θ' }), steps(
        'Simplify the fraction', raw`$$\frac{\tan\theta}{\sec\theta} = \frac{\sin\theta}{\cos\theta} \cdot \cos\theta = \sin\theta$$`,
        'Use an identity', raw`$\tan^2\theta - \sec^2\theta = -1$: $$\sin\theta + \sin^2\theta - 1 + A = \sin\theta$$`,
        'Solve for A', raw`$$A = 1 - \sin^2\theta = \cos^2\theta$$`)),
    ],
    [
      p('trig-mechanics', raw`Find the length of segment $DC$ to the nearest 100th.`, number('14.58'), steps(
        'Find BD', raw`$$BD = 47.6\sin 27° \approx 21.61$$`,
        'Find DC', raw`$$\tan 56° = \frac{BD}{DC}$$ $$DC = \frac{47.6\sin 27°}{\tan 56°} \approx 14.58$$`), { figure: 's-2001-height' }),
      p('sequences', raw`Find $P$ in simplest form, if $P = \displaystyle\sum_{n=5}^{8} n^2e^6$.`, expression('174e⁶'), steps(
        'Write the terms', raw`$$25e^6 + 36e^6 + 49e^6 + 64e^6$$`,
        'Add', raw`$$174e^6$$`)),
      p('polynomials', raw`Find all values of $x$ that make this equation true for any value of $y$. $$x^2y - 3x^2 - y + 3 = 0$$`, values('1', '-1'), steps(
        'Factor in groups', raw`$$x^2(y - 3) - (y - 3) = 0$$ $$(x^2 - 1)(y - 3) = 0$$`,
        'Make one part 0', raw`For any $y$ to work, $x^2 - 1$ must be 0: $x = 1$ or $-1$`)),
      p('logs', raw`Find all values of $x$ such that $f(x) = \log_x(8x + 3)$ and $f(x) = 3$.`, number('3'), steps(
        'Write it as a power', raw`$$x^3 = 8x + 3$$ $$x^3 - 8x - 3 = 0$$`,
        'Factor', raw`$x = 3$ works. Divide by $x - 3$: $$(x - 3)(x^2 + 3x + 1) = 0$$`,
        'Check the others', raw`$x^2 + 3x + 1 = 0$ has only negative answers, and a base must be positive. So $x = 3$.`)),
      p('number-theory', raw`The sum $311_5 + 422_6$ is expressed in base 8. What is the sum of the digits of that base eight number?`, number('15'), steps(
        'Change to base ten', raw`$$311_5 = 75 + 5 + 1 = 81$$ $$422_6 = 144 + 12 + 2 = 158$$ The sum is 239.`,
        'Change to base eight', raw`$$239 = 3(64) + 5(8) + 7 = 357_8$$`,
        'Add the digits', raw`$$3 + 5 + 7 = 15$$`)),
      p('statistics', raw`$A$, $B$, $C$, $D$ and $E$ are positive integers in a data pool. Their median is 6. Their range is 5. (Range = the difference between the highest and lowest number in the pool.) The mean is 5.8. There is no mode. Determine the largest possible number in this data pool.`, number('8'), steps(
        'Use the facts', raw`The sum is $5(5.8) = 29$. No mode means all five are different. In order they are $a$, $b$, 6, $d$, $a + 5$.`,
        'Write an equation', raw`$$2a + b + d + 11 = 29$$ $$2a + b + d = 18$$`,
        'Try each a', raw`$a = 4$ needs $b = 5$ and $d = 5$, which is too small. $a = 3$ needs $b + d = 12$: 5 and 7 work. $a = 2$ needs $b + d = 14$, but $d$ must be less than 7. So the numbers are 3, 5, 6, 7, 8.`)),
      p('trig-identities', raw`Find the sum of the solutions for $x$, where $0 \le x < 2\pi$, if $$\sec^2x + 3\csc^2x = 8$$`, expression('8π'), steps(
        'Use tangent', raw`$\sec^2x = \tan^2x + 1$ and $\csc^2x = \frac{1}{\tan^2x} + 1$: $$\tan^2x + \frac{3}{\tan^2x} = 4$$`,
        'Solve', raw`$$\tan^4x - 4\tan^2x + 3 = 0$$ $$(\tan^2x - 1)(\tan^2x - 3) = 0$$`,
        'List the angles', raw`$\tan x = \pm1$ gives $\frac\pi4, \frac{3\pi}{4}, \frac{5\pi}{4}, \frac{7\pi}{4}$, which add to $4\pi$. $\tan x = \pm\sqrt3$ gives $\frac\pi3, \frac{2\pi}{3}, \frac{4\pi}{3}, \frac{5\pi}{3}$, which also add to $4\pi$.`,
        'Add', raw`$$4\pi + 4\pi = 8\pi$$`)),
      p('inequalities', raw`Determine the solution set for $$\frac{2x}{x + 3} \le \frac{x^2}{x + 6}$$`, interval('-6 < x ≤ -4 or -3 < x ≤ 0 or x ≥ 3'), steps(
        'Move everything to one side', raw`$$\frac{x^2(x + 3) - 2x(x + 6)}{(x + 3)(x + 6)} \ge 0$$`,
        'Factor', raw`$$\frac{x(x + 4)(x - 3)}{(x + 3)(x + 6)} \ge 0$$`,
        'Mark the numbers', raw`It can change sign at $-6$, $-4$, $-3$, 0 and 3. It is positive past 3, and the sign flips at each one.`,
        'Pick the positive parts', raw`$-6 < x \le -4$, $-3 < x \le 0$, or $x \ge 3$. Leave out $-6$ and $-3$, because they make a bottom 0.`)),
    ],
  ],
});
