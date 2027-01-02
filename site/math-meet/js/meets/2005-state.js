// State Meet 2005. See `state`, `p` and `s` in helpers.js.
import { raw, number, expression, interval, complex, values, equation, steps, p, s, state } from './helpers.js';

const power = (k, n) => raw`If $${k}x - 1 = \frac1${n}$, find the value of $A$, if $$A = (${k}x - 1)^{\frac{1}{${k}x - 1}} + x$$`;
const coins = (ask) => raw`Chris has \$3.15 in nickels, dimes and quarters. He has 2 more dimes than nickels and twice as many quarters as dimes. How many ${ask}?`;
const coinSteps = (title, last) => steps(
  'Write each number', raw`Say there are $d$ dimes. Then there are $d - 2$ nickels and $2d$ quarters.`,
  'Add up the cents', raw`$$5(d - 2) + 10d + 25(2d) = 315$$ $$65d = 325$$ $$d = 5$$`,
  title, last);
const lunch = (o, pears, a, his) => raw`Pat has ${o} oranges, ${pears} pears and ${a} apples in ${his} crisper. Pat takes three for lunch, choosing them at random. What is the probability of getting one of each kind?`;
const lunchSteps = (o, pears, a) => steps(
  'Count all the ways', raw`$$\binom{10}{3} = 120$$`,
  'Count one of each', raw`$$${o}(${pears})(${a}) = 30$$`,
  'Divide', raw`$$\tfrac{30}{120} = \tfrac14$$`);
const across = (one, two) => raw`Find the slope of the line perpendicular to the line containing $${one}$ and $${two}$.`;
const reciprocal = (range) => raw`If $B ${range} 1$ and the sum of $B$ and its reciprocal is $\frac{58}{21}$, find the value of $B$.`;
const reciprocalSteps = (answer, size) => steps(
  'Write a quadratic', raw`Multiply $B + \frac1B = \frac{58}{21}$ by $21B$: $$21B^2 - 58B + 21 = 0$$`,
  'Factor', raw`$$(7B - 3)(3B - 7) = 0$$ $$B = \tfrac37 \text{ or } \tfrac73$$`,
  'Pick one', raw`The one that is ${size} than 1 is $${answer}$.`);
const domes = (one, two) => raw`The areas of the domes of two hemispheres are $${one}\pi$ and $${two}\pi$. If the domes are placed on a table, one inside the other, the volume of the shell bounded by them is $C\pi$. Find $C$.`;
const domeSteps = (one, two, R, r) => steps(
  'Find each radius', raw`A dome is half a sphere, so its area is $2\pi r^2$: $$2R^2 = ${one}, \quad R = ${R}$$ $$2r^2 = ${two}, \quad r = ${r}$$`,
  'Subtract the volumes', raw`Half a sphere holds $\frac23\pi r^3$: $$\tfrac23(${R ** 3} - ${r ** 3}) = ${(2 * (R ** 3 - r ** 3)) / 3}$$`);
const term = (nth) => raw`The 8th term of an arithmetic sequence is 94, and the 14th is 130. Find the ${nth} term.`;
const termSteps = (n, answer) => steps(
  'Find the step', raw`$$\frac{130 - 94}{14 - 8} = \frac{36}{6} = 6$$`,
  'Go on from the 14th term', raw`$$130 + ${n - 14}(6) = ${answer}$$`);

export default state(2005, {
  individual: [
    [
      p('areas', raw`A rectangle is twice as long as it is wide. If its perimeter is 42 inches, what is its area?`, number('98', { units: ['square inches', 'sq in', 'in^2'] }), steps(
        'Find the sides', raw`Call the width $w$ and the length $2w$: $$2(w + 2w) = 42$$ $$w = 7$$ The length is 14.`,
        'Multiply', raw`$$7(14) = 98$$`)),
      p('matrices', raw`If $3x + 4y = 1$ and $5x + 3y = 20$, what will $7x + 6y$ equal?`, number('19'), steps(
        'Get rid of y', raw`Multiply the first by 3 and the second by 4: $$9x + 12y = 3$$ $$20x + 12y = 80$$ Subtract: $11x = 77$, so $x = 7$.`,
        'Find y', raw`$$21 + 4y = 1$$ $$y = -5$$`,
        'Put them in', raw`$$7(7) + 6(-5) = 49 - 30 = 19$$`)),
      p('number-theory', raw`If $123_x + 123_{x+1} = 131_{x+3}$, find $x$.`, number('5'), steps(
        'Write out each number', raw`$$123_x = x^2 + 2x + 3$$ $$123_{x+1} = (x + 1)^2 + 2(x + 1) + 3$$ $$131_{x+3} = (x + 3)^2 + 3(x + 3) + 1$$`,
        'Simplify', raw`$$2x^2 + 6x + 9 = x^2 + 9x + 19$$ $$x^2 - 3x - 10 = 0$$`,
        'Factor', raw`$$(x - 5)(x + 2) = 0$$ A base can't be negative, so $x = 5$.`)),
    ],
    [
      p('exponents', raw`$\sqrt{3.11}$ is approximately equal to $1.7a$, where $1.7a$ is a three-digit decimal with 7 in the tenths place and $a$ in the hundredths place. Find the most accurate value for $a$.`, number('6'), steps(
        'Square some numbers', raw`$$1.75^2 = 3.0625$$ $$1.76^2 = 3.0976$$ $$1.77^2 = 3.1329$$`,
        'Pick the closest', raw`3.11 is closer to 3.0976, and $1.765^2 = 3.115$ is already too big. So the root rounds to 1.76, and $a = 6$.`)),
      p('percent', raw`If the perimeter of a square is increased by 40%, by what percent is its area increased?`, number('96', { units: ['%', 'percent'] }), steps(
        'Find the change in the side', raw`The side grows by 40% too, so it is 1.4 times as long.`,
        'Square it', raw`$$1.4^2 = 1.96$$`,
        'Find the increase', raw`1.96 is 96% more than 1.`)),
      p('matrices', raw`Find the sum $a + b + c$ if: $$a + 2b + 3c = 5$$ $$a + b - c = 1$$ $$3a + 4b - 2c = 4$$`, number('3'), steps(
        'Get rid of a', raw`Subtract the second from the first: $$b + 4c = 4$$ Subtract 3 times the second from the third: $$b + c = 1$$`,
        'Solve', raw`Subtract: $3c = 3$, so $c = 1$ and $b = 0$. Then $a = 1 - 0 + 1 = 2$.`,
        'Add', raw`$$2 + 0 + 1 = 3$$`)),
    ],
    [
      p('angles', raw`The measures of the angles of a triangle are in the ratio $2 : 5 : 8$. Find the measure of the largest angle of the triangle.`, number('96', { units: ['degrees', '°'] }), steps(
        'Find one part', raw`There are $2 + 5 + 8 = 15$ parts: $$180 \div 15 = 12$$`,
        'Find the largest', raw`$$8(12) = 96$$`)),
      p('areas', raw`A circle is circumscribed about a regular hexagon. The length of each side of the hexagon is 10 cm. Find the area of the region bounded by the hexagon and the circle. Express the answer in terms of $\pi$ in simplest radical form.`, expression('100π - 150√3', { form: 'simplest' }), steps(
        'Find the circle', raw`A regular hexagon is 6 equilateral triangles, so the radius is 10 too. The circle's area is $100\pi$.`,
        'Find the hexagon', raw`$$6 \cdot \frac{10^2\sqrt3}{4} = 150\sqrt3$$`,
        'Subtract', raw`$$100\pi - 150\sqrt3$$`)),
      p('inequalities', raw`Find the solution for: $$\frac{|x + 3|}{|x|} < |x - 1|$$`, interval('x < -1 or x > 3'), steps(
        'Clear the fraction', raw`$|x|$ is never negative, and $x$ can't be 0: $$|x + 3| < |x^2 - x|$$`,
        'Find where they are equal', raw`$x^2 - x = x + 3$ gives $(x - 3)(x + 1) = 0$, so $x = 3$ or $-1$. $x^2 - x = -x - 3$ gives $x^2 = -3$, which has no real answers.`,
        'Test each part', raw`At $x = -2$: $\frac12 < 3$ is true. At $x = 1$: $4 < 0$ is false. At $x = 4$: $\frac74 < 3$ is true. So $x < -1$ or $x > 3$.`)),
    ],
    [
      p('areas', raw`The circumference of a sphere is $12\pi$. Find its volume in terms of $\pi$.`, expression('288π'), steps(
        'Find the radius', raw`$$2\pi r = 12\pi$$ $$r = 6$$`,
        'Find the volume', raw`$$\tfrac43\pi(6)^3 = \tfrac43(216)\pi = 288\pi$$`)),
      p('probability', raw`The probability that an archer hits the bulls-eye is $\frac23$. Find the probability that the archer hits the bulls-eye at least 3 out of 5 attempts. Express the answer as a fraction in lowest terms.`, number('64/81'), steps(
        'Find each part', raw`$$\text{3 hits: } 10\left(\tfrac23\right)^3\left(\tfrac13\right)^2 = \tfrac{80}{243}$$ $$\text{4 hits: } 5\left(\tfrac23\right)^4\left(\tfrac13\right) = \tfrac{80}{243}$$ $$\text{5 hits: } \left(\tfrac23\right)^5 = \tfrac{32}{243}$$`,
        'Add', raw`$$\tfrac{192}{243} = \tfrac{64}{81}$$`)),
      p('areas', raw`A partially hollow sphere of 1 inch thick copper has inner radius of 3 inches and outer radius of 4 inches. It is cut in half on a plane through its center to form two hemispherical shells. Find the entire surface area of one of these shells. Express your answer in exact form in terms of $\pi$.`, expression('57π', { units: ['square inches', 'sq in', 'in^2'] }), steps(
        'Find the outside', raw`Half of $4\pi r^2$: $2\pi(16) = 32\pi$`,
        'Find the inside', raw`$$2\pi(9) = 18\pi$$`,
        'Find the flat ring', raw`$$16\pi - 9\pi = 7\pi$$`,
        'Add', raw`$$32\pi + 18\pi + 7\pi = 57\pi$$`)),
    ],
    [
      p('circles', raw`In the figure, $\overline{BD}$ bisects $\overline{AC}$, $BQ = 4.5$ units, and $DQ = 8$ units. Find the length of $\overline{AC}$.`, number('12'), steps(
        'Multiply the parts of each chord', raw`$AQ$ and $QC$ are equal. Call each one $x$: $$x \cdot x = 4.5(8)$$`,
        'Solve', raw`$$x^2 = 36$$ $$x = 6$$`,
        'Double it', raw`$$AC = 6 + 6 = 12$$`), { figure: 's-2005-chords' }),
      p('counting', raw`Find all value(s) of $A$ such that the 5th term of the expansion of $(0.2x - Ay)^7$ is $2800x^3y^4$.`, values('10', '-10'), steps(
        'Write the 5th term', raw`$$\binom74(0.2x)^3(-Ay)^4$$`,
        'Match the coefficients', raw`$$35(0.008)A^4 = 2800$$ $$0.28A^4 = 2800$$ $$A^4 = 10000$$`,
        'Solve', raw`$A = 10$ or $-10$. The even power makes both work.`)),
      p('complex', raw`If $i = \sqrt{-1}$, find $M$ so that $M^2 = 21 - 20i$.`, complex('±(5 - 2i)'), steps(
        'Write M with letters', raw`If $M = a + bi$, then $a^2 - b^2 = 21$ and $2ab = -20$.`,
        'Solve', raw`$ab = -10$, so try pairs: $a = 5$ and $b = -2$ give $25 - 4 = 21$.`,
        'Get both answers', raw`The opposite works too: $5 - 2i$ or $-5 + 2i$.`)),
    ],
    [
      p('inequalities', raw`Find the solution for $$\frac{3 - 2x}{2} - 2 > \frac{5(1 - x)}{4}$$`, interval('x > 7'), steps(
        'Multiply by 4', raw`$$2(3 - 2x) - 8 > 5(1 - x)$$ $$-4x - 2 > 5 - 5x$$`,
        'Solve', raw`$$x > 7$$`)),
      p('coordinate', raw`$A$ is the point $(5, 1)$. $B$ = the reflection of $A$ across the main diagonal ($y = x$). $C$ = the rotation of $B$ about the origin 90° counterclockwise. Find the area of triangle $ABC$.`, number('20'), steps(
        'Find B and C', raw`Reflecting over $y = x$ swaps the coordinates: $B(1, 5)$. Turning $(x, y)$ counterclockwise gives $(-y, x)$: $C(-5, 1)$.`,
        'Find the area', raw`$AC$ is flat and 10 long. $B$ is 4 above it: $$\tfrac12(10)(4) = 20$$`)),
      p('functions', raw`Find all the vertical asymptotes for $f(x)$ if $$f(x) = \frac{x^3 + 3x^2 - 10x - 24}{x^3 - 5x^2 - 2x + 24}$$`, equation('x = 4'), steps(
        'Factor the top', raw`$x = 3$ makes it 0. Divide by $x - 3$: $$(x - 3)(x + 2)(x + 4)$$`,
        'Factor the bottom', raw`$x = 3$ makes it 0 too: $$(x - 3)(x + 2)(x - 4)$$`,
        'Cancel', raw`$x - 3$ and $x + 2$ cancel, so they only leave holes. The asymptote is $x = 4$.`)),
    ],
  ],
  relays: [
    [
      s('exponents', power(2, 2), '1', '8A', '8(1)', '8', steps(
        'Find the power', raw`$$\left(\tfrac12\right)^2 = \tfrac14$$`,
        'Find x', raw`$$2x = \tfrac32$$ $$x = \tfrac34$$`,
        'Add', raw`$$\tfrac14 + \tfrac34 = 1$$`)),
      s('literal', coins('coins does Chris have altogether'), '18', raw`\frac{B + 6}{X}`, raw`\frac{24}{8}`, '3', coinSteps('Add the coins', raw`$$3 + 5 + 10 = 18$$`)),
      s('circles', raw`Given: $BC = 10$, $AB = 8$, $DE = 7$. Find $AD$.`, '9', 'C + X^2', '9 + 9', '18', steps(
        'Multiply the parts of each secant', raw`From $A$, the outside part times the whole is the same for both: $$AD(AD + 7) = 8(18)$$`,
        'Solve', raw`$$x^2 + 7x - 144 = 0$$ $$(x - 9)(x + 16) = 0$$ A length is positive, so $AD = 9$.`), { figure: 's-2005-secants' }),
      s('counting', raw`Find the numerical coefficient of the 3rd term in the expansion of $(2 - y)^5$.`, '80', '2D - 5X', '160 - 90', '70', steps(
        'Write the 3rd term', raw`$$\binom52(2)^3(-y)^2$$`,
        'Multiply', raw`$$10(8) = 80$$`)),
      s('probability', lunch(3, 2, 5, 'a'), '1/4', raw`8E + \tfrac15X`, '2 + 14', '16', lunchSteps(3, 2, 5)),
    ],
    [
      s('exponents', power(3, 3), '13/27', '81A', raw`81 \cdot \tfrac{13}{27}`, '39', steps(
        'Find the power', raw`$$\left(\tfrac13\right)^3 = \tfrac{1}{27}$$`,
        'Find x', raw`$$3x = \tfrac43$$ $$x = \tfrac49$$`,
        'Add', raw`$$\tfrac{1}{27} + \tfrac{12}{27} = \tfrac{13}{27}$$`)),
      s('literal', coins('quarters does Chris have'), '10', 'X - 2B', '39 - 20', '19', coinSteps('Find the quarters', raw`$$2(5) = 10$$`)),
      s('circles', raw`Given: $BC = 10$, $AD = 9$ and $DE = 7$. Find $AB$.`, '8', '3X - 6C', '57 - 48', '9', steps(
        'Multiply the parts of each secant', raw`From $A$, the outside part times the whole is the same for both: $$AB(AB + 10) = 9(16)$$`,
        'Solve', raw`$$x^2 + 10x - 144 = 0$$ $$(x - 8)(x + 18) = 0$$ A length is positive, so $AB = 8$.`), { figure: 's-2005-secants' }),
      s('counting', raw`Find the numerical coefficient of the 3rd term in the expansion of $(3 - y)^6$.`, '1215', raw`\tfrac{D}{15} - 7X`, '81 - 63', '18', steps(
        'Write the 3rd term', raw`$$\binom62(3)^4(-y)^2$$`,
        'Multiply', raw`$$15(81) = 1215$$`)),
      s('probability', lunch(2, 5, 3, 'a'), '1/4', raw`\tfrac12X - 12E`, '9 - 3', '6', lunchSteps(2, 5, 3)),
    ],
    [
      s('coordinate', across('(2, -13)', '(-1, -5)'), '3/8', '1 - A', raw`1 - \tfrac38`, '5/8', steps(
        'Find the slope', raw`$$\frac{-5 - (-13)}{-1 - 2} = -\frac83$$`,
        'Turn it', raw`Flip it and change the sign: $\frac38$`)),
      s('algebraic-fractions', reciprocal('>'), '7/3', '6B - 8X', '14 - 5', '9', reciprocalSteps(raw`\tfrac73`, 'more')),
      s('areas', domes(72, 18), '126', raw`\tfrac12C - 5X`, '63 - 45', '18', domeSteps(72, 18, 6, 3)),
      s('matrices', raw`Find the sum of the solutions for $x$, if: $$\begin{vmatrix} x & 1 & x + 1 \\ 3 & 1 & -1 \\ x & -3 & 2 \end{vmatrix} = -43$$`, '-12', '2D + 2X', '-24 + 36', '12', steps(
        'Go along the top row', raw`$$x(2 - 3) - 1(6 + x)$$ $$+\ (x + 1)(-9 - x)$$`,
        'Multiply it out', raw`$$-x - 6 - x - x^2 - 10x - 9$$ $$= -x^2 - 12x - 15$$`,
        'Set it equal to -43', raw`$$x^2 + 12x - 28 = 0$$ $$(x + 14)(x - 2) = 0$$`,
        'Add the solutions', raw`$$-14 + 2 = -12$$`)),
      s('sequences', term('21st'), '172', raw`\tfrac14E + \tfrac13X`, '43 + 4', '47', termSteps(21, 172)),
    ],
    [
      s('coordinate', across('(-4, 7)', '(2, -2)'), '2/3', '1 - A', raw`1 - \tfrac23`, '1/3', steps(
        'Find the slope', raw`$$\frac{-2 - 7}{2 - (-4)} = -\frac96 = -\frac32$$`,
        'Turn it', raw`Flip it and change the sign: $\frac23$`)),
      s('algebraic-fractions', reciprocal('<'), '3/7', '7B - 6X', '3 - 2', '1', reciprocalSteps(raw`\tfrac37`, 'less')),
      s('areas', domes(50, 8), '78', raw`\tfrac12C - 9X`, '39 - 9', '30', domeSteps(50, 8, 5, 2)),
      s('matrices', raw`Find the positive solution for $x$, if: $$\begin{vmatrix} 2 & 1 & x \\ x & 1 & -1 \\ x - 1 & -3 & 2 \end{vmatrix} = -43$$`, '3', raw`\tfrac13X + 2D`, '10 + 6', '16', steps(
        'Go along the top row', raw`$$2(2 - 3) - 1(2x + x - 1)$$ $$+\ x(-3x - x + 1)$$`,
        'Multiply it out', raw`$$-2 - 3x + 1 - 4x^2 + x$$ $$= -4x^2 - 2x - 1$$`,
        'Set it equal to -43', raw`$$4x^2 + 2x - 42 = 0$$ $$2(2x + 7)(x - 3) = 0$$`,
        'Pick the positive one', raw`$x = 3$`)),
      s('sequences', term('31st'), '232', raw`\tfrac18E - \tfrac12X`, '29 - 8', '21', termSteps(31, 232)),
    ],
  ],
  team: [
    [
      p('star-operations', raw`If $a * b = 2a - b$ and $a \diamond b = 2b - a$, solve for $x$ where $(x * 3) \diamond 5 = 9$.`, number('2'), steps(
        'Do the parentheses', raw`$$x * 3 = 2x - 3$$`,
        'Do the diamond', raw`$$2(5) - (2x - 3) = 9$$`,
        'Solve', raw`$$13 - 2x = 9$$ $$x = 2$$`)),
      p('polynomials', raw`Find the LCM of $x^2 - 5x + 6$ and $x^2 - 2x - 3$. Express the answer as a polynomial in unfactored form.`, expression('x³ - 4x² + x + 6', { form: 'expanded' }), steps(
        'Factor', raw`$$(x - 2)(x - 3)$$ $$(x - 3)(x + 1)$$`,
        'Use each factor once', raw`$$(x - 2)(x - 3)(x + 1)$$`,
        'Multiply it out', raw`$$(x^2 - 5x + 6)(x + 1)$$ $$= x^3 - 4x^2 + x + 6$$`)),
      p('circles', raw`In the figure $B$ and $D$ are endpoints of the diameter. $AB = 2$, $BC = 4$, and $CD = 3$. Find $DE$.`, expression('11√5/5', { form: 'simplest' }), steps(
        'Find a right angle', raw`$BD$ is a diameter, so angle $BCD$ is a right angle.`,
        'Find AD', raw`In right triangle $ACD$: $$AD = \sqrt{6^2 + 3^2} = 3\sqrt5$$`,
        'Multiply the parts of each secant', raw`$$AE \cdot AD = AB \cdot AC$$ $$AE(3\sqrt5) = 2(6)$$ $$AE = \frac{4}{\sqrt5} = \frac{4\sqrt5}{5}$$`,
        'Subtract', raw`$$3\sqrt5 - \frac{4\sqrt5}{5} = \frac{11\sqrt5}{5}$$`), { figure: 's-2005-diameter' }),
      p('probability', raw`Two of the numerals 1 through 9 are selected at random without replacement. The first numeral selected represents the tens digit and the second represents the units digit of a two-digit number. What is the probability of creating a prime number? Express the answer as a fraction in lowest terms.`, number('5/18'), steps(
        'Count all the numbers', raw`$$9(8) = 72$$`,
        'Count the primes', raw`There are 21 two-digit primes. 11 repeats a digit, so 20 are left: 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89 and 97.`,
        'Divide', raw`$$\tfrac{20}{72} = \tfrac{5}{18}$$`)),
      p('inequalities', raw`Find the solution for: $$|x - 1| < |x^2 - 3x + 2|$$`, interval('x < 1 or x > 3'), steps(
        'Factor the right side', raw`$$|x - 1| < |x - 1| \cdot |x - 2|$$`,
        'Divide', raw`$x = 1$ gives $0 < 0$, which is false. For any other $x$, divide by $|x - 1|$: $$1 < |x - 2|$$`,
        'Solve', raw`$x - 2 > 1$ gives $x > 3$. $x - 2 < -1$ gives $x < 1$.`)),
      p('trig-mechanics', raw`In the figure, find the measure of angle $A$ to the nearest minute.`, { type: 'angle', value: '45.6328706429', minutes: true, show: '45°38′', help: 'Type degrees and minutes like 12°34\'. You can type deg for °.' }, steps(
        'Find the side they share', raw`Use the law of cosines in the bottom triangle: $$XY^2 = 6^2 + 5^2 - 2(6)(5)\cos 40°$$ $$\approx 61 - 45.963 = 15.037$$`,
        'Use it in the top triangle', raw`$$15.037 = 5^2 + 5^2 - 2(5)(5)\cos A$$ $$\cos A \approx 0.69925$$`,
        'Find the angle', raw`$$A \approx 45.63°$$ The minutes are $0.63(60) \approx 38$, so it is 45°38′.`), { figure: 's-2005-triangles' }),
      p('logs', raw`Find the sum of the mean, median and mode for the following numbers. Express the answer to the nearest 1000th. $$e^2,\ \log_27,\ \sqrt[3]{30},\ \log_3\sqrt{30},\ \sqrt[6]{900}$$`, number('9.806'), steps(
        'Find each number', raw`$$e^2 \approx 7.3891$$ $$\log_27 \approx 2.8074$$ $$\sqrt[3]{30} \approx 3.1072$$ $$\log_3\sqrt{30} \approx 1.5480$$ $$\sqrt[6]{900} = \sqrt[3]{30} \approx 3.1072$$`,
        'Find the mean, median and mode', raw`The mean is $17.9589 \div 5 \approx 3.5918$. The middle number is 3.1072, and it is also the one that repeats.`,
        'Add', raw`$$3.5918 + 2(3.1072) \approx 9.806$$`)),
      p('circles', raw`Circle $A$ is $x^2 + y^2 - 2x - 4y = 20$. Circle $B$ is $x^2 + y^2 - 26x - 14y = -182$. The endpoints of one of the common external tangents of $A$ and $B$ are connected to the centers of $A$ and $B$ to form a quadrilateral. Find its area. Express in simplest radical form.`, expression('11√42', { form: 'simplest' }), steps(
        'Complete the squares', raw`$$(x - 1)^2 + (y - 2)^2 = 25$$ $$(x - 13)^2 + (y - 7)^2 = 36$$ The radii are 5 and 6.`,
        'Find the distance between centers', raw`$$\sqrt{12^2 + 5^2} = 13$$`,
        'Find the tangent', raw`The two radii are perpendicular to it, so they are parallel. Their lengths differ by 1: $$\sqrt{13^2 - 1^2} = \sqrt{168} = 2\sqrt{42}$$`,
        'Find the area', raw`It is a trapezoid: $$\tfrac12(5 + 6)(2\sqrt{42}) = 11\sqrt{42}$$`)),
    ],
    [
      p('functions', raw`If $f(x) = x^2 - 2$ and $g(x) = 3^x$, find the sum of the digits of the value of $g(f(4))$.`, number('45'), steps(
        'Work from the inside', raw`$$f(4) = 16 - 2 = 14$$ $$g(14) = 3^{14} = 4{,}782{,}969$$`,
        'Add the digits', raw`$$4 + 7 + 8 + 2 + 9 + 6 + 9 = 45$$`)),
      p('circles', raw`If $AF = 6$, $FG = 2$, $GE = 2$, $FC = 4$, $GD = 3$, find the perimeter of triangle $BGF$.`, number('40/3'), steps(
        'Find BF', raw`$AE$ and $BC$ cross at $F$: $$BF \cdot 4 = 6(2 + 2)$$ $$BF = 6$$`,
        'Find BG', raw`$AE$ and $BD$ cross at $G$: $$BG \cdot 3 = (6 + 2)(2)$$ $$BG = \tfrac{16}{3}$$`,
        'Add', raw`$$6 + 2 + \tfrac{16}{3} = \tfrac{40}{3}$$`), { figure: 's-2005-crossing' }),
      p('exponents', raw`If $\sqrt[4]8 \cdot \sqrt[6]{27}$ is changed to $a\sqrt[n]b$ in simplest form, find the value of $a + b + n$.`, number('77'), steps(
        'Use powers', raw`$$8^{1/4} \cdot 27^{1/6} = 2^{3/4} \cdot 3^{3/6}$$ $$= 2^{3/4} \cdot 3^{2/4}$$`,
        'Write one root', raw`$$\sqrt[4]{2^3 \cdot 3^2} = \sqrt[4]{72}$$`,
        'Add', raw`There is no number in front, so $a = 1$: $$1 + 72 + 4 = 77$$`)),
      p('inequalities', raw`Solve for $x$ over the set of real numbers, if: $$(x - 3)^2 + (x + 2)^2 > x^2 - 2x + 13$$`, interval('x < 0 or x > 0'), steps(
        'Multiply it out', raw`$$2x^2 - 2x + 13 > x^2 - 2x + 13$$`,
        'Simplify', raw`$$x^2 > 0$$`,
        'Solve', raw`A square is positive unless the number is 0. So it is every real number except 0.`)),
      p('conics', raw`Find the area of the region bounded by $$x^2 + y^2 - 4x - 2y = 0$$ and $$16x^2 + 25y^2 - 64x - 50y = 311$$ Express the answer in terms of $\pi$.`, expression('15π'), steps(
        'Complete the squares', raw`$$(x - 2)^2 + (y - 1)^2 = 5$$ $$16(x - 2)^2 + 25(y - 1)^2 = 400$$`,
        'Find each area', raw`The first is a circle with area $5\pi$. The second is an ellipse with half-lengths 5 and 4, so its area is $20\pi$. They have the same center, and the circle is inside.`,
        'Subtract', raw`$$20\pi - 5\pi = 15\pi$$`)),
      p('complex', raw`Express $\left(\dfrac{3\sqrt3}{2} + \dfrac32i\right)^3$ in the form $a + bi$ in simplest form.`, complex('27i'), steps(
        'Take out a 3', raw`$$3^3\left(\tfrac{\sqrt3}{2} + \tfrac12i\right)^3$$`,
        'Use the angle', raw`The number inside is $\cos 30° + i\sin 30°$. Cubing it makes the angle 3 times as big: $$\cos 90° + i\sin 90° = i$$`,
        'Multiply', raw`$$27i$$`)),
      p('sequences', raw`A ball is dropped from a height of 3 meters. It has a return bounce of 65% of the previous height. It will bounce infinitely. What is the total distance that the ball will travel? Express as a rational number in the form $\frac AB$, where $A$ and $B$ are relatively prime.`, number('99/7'), steps(
        'Look at the bounces', raw`After the first 3 meters, each bounce goes up and comes down. The first is $2(3)(0.65) = 3.9$ meters, and each is 0.65 times the last.`,
        'Add them all', raw`$$\frac{3.9}{1 - 0.65} = \frac{390}{35} = \frac{78}{7}$$`,
        'Add the first drop', raw`$$3 + \tfrac{78}{7} = \tfrac{99}{7}$$`)),
      p('counting', raw`How many different combinations of 6 X's, 5 Y's and 4 Z's can be arranged in a line given that the first and last letters must be the same?`, number('186186'), steps(
        'Put the same letter at both ends', raw`That leaves 13 letters in the middle. Divide out the repeats in each case.`,
        'Count each case', raw`$$\text{X: } \frac{13!}{4!\,5!\,4!} = 90090$$ $$\text{Y: } \frac{13!}{6!\,3!\,4!} = 60060$$ $$\text{Z: } \frac{13!}{6!\,5!\,2!} = 36036$$`,
        'Add', raw`$$90090 + 60060 + 36036 = 186186$$`)),
    ],
  ],
});
