// State Meet 2003. See `state`, `p` and `s` in helpers.js.
import { raw, number, expression, interval, pair, values, all, complex, matrix, steps, review, p, s, state } from './helpers.js';

const apples = (ask) => raw`If 2 apples and 3 oranges cost \$3.30, while 3 apples and 2 oranges cost \$3.45, what would the total cost be if a person were to purchase ${ask} of each?`;
const appleSteps = (...last) => steps(
  'Add the two purchases', raw`Together they are 5 apples and 5 oranges for \$6.75.`,
  'Divide by 5', raw`One of each costs $6.75 \div 5 = 1.35$ dollars.`, ...last);
const money = raw`Sonny has \$3.60. Cher has \$11.10. How much money should Cher give Sonny so that he will then have $\frac34$ of what Cher has?`;
const moneySteps = steps(
  'Write an equation', raw`Cher gives $x$ dollars: $$3.60 + x = \tfrac34(11.10 - x)$$`,
  'Solve', raw`Multiply by 4: $$14.40 + 4x = 33.30 - 3x$$ $$7x = 18.90$$ $$x = 2.70$$`);
const altitude = (ask) => raw`In triangle $PQR$, $P = (-3, -5)$, $Q = (8, 3)$, and $R = (5, 2)$. If the equation of the altitude from $R$ to $PQ$ is $Ax + By = C$, where $A$, $B$ and $C$ are relatively prime integers, find the value of $${ask}$.`;
const altitudeSteps = (last) => steps(
  'Find the slope', raw`$PQ$ has slope $\frac{3 + 5}{8 + 3} = \frac{8}{11}$. The altitude is perpendicular, so its slope is $-\frac{11}{8}$.`,
  'Write the equation', raw`A line with that slope is $11x + 8y = C$. Put in $R$: $$11(5) + 8(2) = 71$$`,
  'Use the numbers', last);
const digits = (n, m) => raw`If $4^${n} \cdot 5^${m} \cdot 10^6$ were multiplied out to make a single whole number, how many digits would the whole number have?`;
const exam = (one, first, two, second) => raw`A test was given in two parts. In part I there were ${one} questions. Each student had to answer ${first} of them. In part II there were ${two} questions. Each student had to answer ${second} of them. In how many different ways could a student take the test?`;
const quadratic = (which) => raw`Find the ${which} solution to the equation $15x^2 - 19x - 10 = 0$.`;
const quadraticSteps = (which, answer) => steps(
  'Factor', raw`$$(5x + 2)(3x - 5) = 0$$ $$x = -\tfrac25 \text{ or } \tfrac53$$`,
  `Pick the ${which}`, raw`$x = ${answer}$`);
const angle = (ask) => raw`The supplement of an angle is 6 times its complement. Find the degree measure of ${ask}.`;
const angleSteps = (...last) => steps(
  'Write an equation', raw`$$180 - x = 6(90 - x)$$`,
  'Solve', raw`$$180 - x = 540 - 6x$$ $$5x = 360$$ $$x = 72$$`, ...last);
const hexagon = (ask) => raw`A regular hexagon has a perimeter of 48. The area of the hexagon is $m\sqrt n$ in simplest form. Find the value of $${ask}$.`;
const hexagonSteps = (last) => steps(
  'Find the area', raw`The side is 8, and it is 6 equilateral triangles: $$6 \cdot \frac{8^2\sqrt3}{4} = 96\sqrt3$$`,
  'Use the numbers', last);
const fractions = (which) => raw`Find the ${which} solution for the following equation: $$\frac{x}{x + 3} - \frac{x + 1}{2x + 1} = \frac{x - 3}{2x^2 + 7x + 3}$$`;
const fractionSteps = (which, answer) => steps(
  'Clear the fractions', raw`The last denominator is $(x + 3)(2x + 1)$. Multiply by it: $$x(2x + 1) - (x + 1)(x + 3) = x - 3$$`,
  'Simplify', raw`$$x^2 - 3x - 3 = x - 3$$ $$x^2 - 4x = 0$$ $$x = 0 \text{ or } 4$$`,
  `Pick the ${which}`, raw`Neither one makes a denominator 0, so it is **${answer}**.`);
const nobs = (ask) => raw`If 3 nobs = 5 nabs, and 4 nabs = 9 nibs, and 5 nubs = 8 nobs, how many ${ask}?`;

export default state(2003, {
  individual: [
    [
      p('statistics', raw`Given the numbers 9, 11, 13, 19, 13, the median is $A$, the mean is $B$ and the mode is $C$. Determine the value of $\dfrac{A + B + C}{3}$.`, number('13'), steps(
        'Put them in order', raw`9, 11, 13, 13, 19`,
        'Find each one', raw`The median is the middle one, 13. The mean is $65 \div 5 = 13$. The mode is 13.`,
        'Average them', raw`$$\frac{13 + 13 + 13}{3} = 13$$`)),
      p('coordinate', raw`Determine the $x$-intercept of the line which contains the points $(-6, 9)$ and $(6, 3)$.`, number('12'), steps(
        'Find the slope', raw`$$\frac{3 - 9}{6 - (-6)} = -\frac12$$`,
        'Go on from (6, 3)', raw`To get down to $y = 0$, go down 3. That takes 6 to the right: $6 + 6 = 12$`)),
      p('number-theory', raw`$x$ is a prime number between 50 and 60. $2x + 1$ is also a prime number. Find all values of $x$ that satisfy these conditions.`, number('53'), steps(
        'List the primes', raw`Between 50 and 60 they are 53 and 59.`,
        'Test each one', raw`$2(53) + 1 = 107$, which is prime. $2(59) + 1 = 119 = 7(17)$, which is not. So $x = 53$.`)),
    ],
    [
      p('exponents', raw`Express in simplest form with no negative exponents: $$(a^{-1})^{-7}(a^2)^{-6}(a^{-3})^5(a^4)^4$$`, expression('1/a⁴'), steps(
        'Multiply the powers', raw`$$a^7 \cdot a^{-12} \cdot a^{-15} \cdot a^{16}$$`,
        'Add the exponents', raw`$$7 - 12 - 15 + 16 = -4$$`,
        'Make it positive', raw`$$a^{-4} = \frac{1}{a^4}$$`)),
      p('percent', raw`A brine of salt and water is 30% salt. How much water must be added to 60 cc of this brine to make a brine which is only 20% salt?`, number('30', { units: ['cc', 'cm^3', 'ml'] }), steps(
        'Find the salt', raw`$$0.3(60) = 18$$`,
        'Find the new total', raw`The 18 cc of salt is now 20% of it: $$18 \div 0.2 = 90$$`,
        'Subtract', raw`$$90 - 60 = 30$$`)),
      p('probability', raw`Two numbers are drawn without replacement from the box containing the numbers 1 through 9. Find the probability that the sum of the two numbers is 11.`, number('1/9'), steps(
        'Count all the pairs', raw`$$\binom92 = 36$$`,
        'Count the ones with a sum of 11', raw`2 and 9, 3 and 8, 4 and 7, 5 and 6: there are 4.`,
        'Divide', raw`$$\tfrac{4}{36} = \tfrac19$$`)),
    ],
    [
      p('percent', raw`At a 20% discount sale an item sold for \$62.40. What was the original price of the item?`, number('78', { units: ['dollars'] }), steps(
        'Write an equation', raw`It sold for 80% of the price: $$0.8x = 62.40$$`,
        'Divide', raw`$$x = 78$$`)),
      p('number-theory', raw`Perform the column addition in base 6 and give the answer in base 6. $$\begin{array}{r} 5231 \\ 4432 \\ 3513 \\ 2453 \\ +\;2214 \\ \hline \end{array}$$`, number('31131', { units: ['base 6'] }), steps(
        'Add the ones', raw`$1 + 2 + 3 + 3 + 4 = 13$, which is 2 sixes and 1. Write 1 and carry 2.`,
        'Add the next column', raw`$2 + 3 + 3 + 1 + 5 + 1 = 15$, which is 2 sixes and 3. Write 3 and carry 2.`,
        'Add the next column', raw`$2 + 2 + 4 + 5 + 4 + 2 = 19$, which is 3 sixes and 1. Write 1 and carry 3.`,
        'Add the last column', raw`$3 + 5 + 4 + 3 + 2 + 2 = 19$, which is 3 sixes and 1. Write 31. The answer is **31131**.`)),
      p('number-theory', raw`A balancing scale has weights of 1, 3, 9, 27, and 81 grams, only one of each. Someone wants to check to see if an object weighs 52 grams. Since weights can be placed on either side, what weight or weights must be placed on the same side as the 52 gram object to make it balance?`, all('3', '27'), steps(
        'Start with the largest', raw`$1 + 3 + 9 + 27 = 40$ is less than 52, so 81 must be on the other side.`,
        'Make up the difference', raw`The object's side needs $81 - 52 = 29$ more. $29 = 27 + 3 - 1$, so 27 and 3 go with the object, and 1 goes with the 81.`,
        'Check', raw`$$52 + 27 + 3 = 82$$ $$81 + 1 = 82$$`)),
    ],
    [
      p('ratio', raw`A flask is $\frac89$ full. 52 fluid ounces are poured out. It is now $\frac23$ full. How many fluid ounces will it contain if it is filled to the top?`, number('234', { units: ['fluid ounces', 'fl oz', 'oz', 'ounces'] }), steps(
        'Find the part poured out', raw`$$\tfrac89 - \tfrac69 = \tfrac29$$`,
        'Find the whole', raw`$\frac29$ of it is 52, so $\frac19$ is 26: $$9(26) = 234$$`)),
      p('sequences', raw`A frog fell into a well. The water level was 20 ft. below the level of the ground. On day 1 the frog climbed up 4 feet. During the night it slid back 3 feet. If it climbs 4 ft each day and slides back 3 ft each night, on which day will it reach ground level?`, number('17', { units: ['th', 'th day'] }), steps(
        'Look at one day and night', raw`The frog goes up 1 foot in all.`,
        'Get close to the top', raw`After 16 days and nights it is 16 feet up.`,
        'Use the next day', raw`On day 17 it climbs 4 more feet and gets to 20. It is out before it can slide back.`)),
      p('complex', raw`The equation $6x^2 + 5ix + 4 = 0$ has two imaginary roots. Find each of them.`, complex('i/2', '-4i/3'), steps(
        'Use the quadratic formula', raw`$$x = \frac{-5i \pm \sqrt{(5i)^2 - 4(6)(4)}}{12}$$`,
        'Simplify the root', raw`$$\sqrt{-25 - 96} = \sqrt{-121} = 11i$$`,
        'Find both', raw`$$\frac{-5i + 11i}{12} = \frac i2$$ $$\frac{-5i - 11i}{12} = -\frac{4i}{3}$$`)),
    ],
    [
      p('areas', raw`Find the area of the triangle whose sides are 9, 12, and 15.`, number('54'), steps(
        'Spot a right triangle', raw`$$9^2 + 12^2 = 225 = 15^2$$`,
        'Use the legs', raw`$$\tfrac12(9)(12) = 54$$`)),
      p('counting', raw`Find the 4th term in the expansion of $\left(2a - \frac12b\right)^8$.`, expression('-224a⁵b³'), steps(
        'Write the 4th term', raw`$$\binom83(2a)^5\left(-\tfrac12b\right)^3$$`,
        'Multiply', raw`$$56 \cdot 32a^5 \cdot \left(-\tfrac18b^3\right)$$ $$= -224a^5b^3$$`)),
      p('circles', raw`Given: tangent $\overline{AB}$, $PE = 3$, $AD = 4$, $DC = 5$, and $\overline{DE} \parallel \overline{AB}$. Find the exact length of $\overline{BC}$ in simplest and correct form.`, expression('9√2/2', { form: 'simplest' }), steps(
        'Find the tangent', raw`$$AB^2 = AD \cdot AC = 4(9) = 36$$ $$AB = 6$$`,
        'Use similar triangles', raw`$DP$ is parallel to $AB$, so $\triangle CDP$ is $\frac59$ the size of $\triangle CAB$: $$DP = \tfrac59(6) = \tfrac{10}{3}$$ Also $PC : PB = 5 : 4$. Call them $5x$ and $4x$.`,
        'Multiply the parts of each chord', raw`$$(5x)(4x) = \tfrac{10}{3} \cdot 3 = 10$$ $$x^2 = \tfrac12$$ $$x = \tfrac{\sqrt2}{2}$$`,
        'Find BC', raw`$$9x = \frac{9\sqrt2}{2}$$`), { figure: 's-2003-tangent' }),
    ],
    [
      p('matrices', raw`Find the value of $$\begin{vmatrix} 3 & 2 & 3 \\ -1 & 4 & -1 \\ 2 & 3 & -2 \end{vmatrix}$$`, number('-56'), steps(
        'Go along the top row', raw`$$3(-8 + 3) - 2(2 + 2)$$ $$+\ 3(-3 - 8)$$`,
        'Add', raw`$$-15 - 8 - 33 = -56$$`)),
      p('ratio', raw`Alan can paint one side of a house in 12 hours. Ben can do the same job in 8 hours. If Alan paints alone for 4 hours, then asks Ben to help finish, how much longer will it take? Give the answer to the nearest minute.`, { type: 'phrase', value: '3 hours 12 minutes', also: ['3 hours and 12 minutes', '3 hr 12 min', '3 hrs 12 min', '3 hrs 12 mins', '3h 12m', '3 h 12 m', '3h 12min', '3hr 12min', '3 hours 12 min', '3:12', '192 minutes', '192 min', '192'], help: 'Type it like 1 hour 5 minutes.' }, steps(
        'Find what is left', raw`In 4 hours Alan does $\frac{4}{12} = \frac13$. So $\frac23$ is left.`,
        'Add their rates', raw`$$\tfrac{1}{12} + \tfrac18 = \tfrac{5}{24}$$`,
        'Divide', raw`$$\tfrac23 \div \tfrac{5}{24} = \tfrac{16}{5} = 3\tfrac15$$ $\frac15$ of an hour is 12 minutes, so it is 3 hours 12 minutes.`)),
      p('algebraic-fractions', raw`If $$\frac{4x^2 - 16x - 8}{x^3 - 4x} = \frac Ax - \frac{B}{x - 2} + \frac{C}{x + 2}$$ find the value of $3A - 2B + C$.`, number('5'), steps(
        'Clear the fractions', raw`$$4x^2 - 16x - 8 = A(x - 2)(x + 2)$$ $$-\ Bx(x + 2) + Cx(x - 2)$$`,
        'Put in numbers that make parts 0', raw`$x = 0$: $-8 = -4A$, so $A = 2$. $x = 2$: $-24 = -8B$, so $B = 3$. $x = -2$: $40 = 8C$, so $C = 5$.`,
        'Use them', raw`$$3(2) - 2(3) + 5 = 5$$`)),
    ],
  ],
  relays: [
    [
      s('matrices', apples('one'), ['1.35', number('1.35')], '100A', '100(1.35)', '135', appleSteps()),
      s('literal', money, ['2.70', number('2.7', { show: '2.70' })], raw`\frac{100B}{X}`, raw`\frac{270}{135}`, '2', moneySteps),
      s('coordinate', altitude('A + B + C'), '90', 'XC', '2(90)', '180', altitudeSteps(raw`$$11 + 8 + 71 = 90$$`)),
      s('exponents', digits(5, 4), '12', raw`\frac XD`, raw`\frac{180}{12}`, '15', steps(
        'Make tens', raw`$4^5 = 2^{10}$, and 4 of the 2's pair with the 5's: $$2^6 \cdot 10^4 \cdot 10^6 = 64 \cdot 10^{10}$$`,
        'Count the digits', raw`64 has 2 digits, and 10 zeros come after it: $2 + 10 = 12$`)),
      s('counting', exam(5, 3, 6, 4), '150', raw`\frac EX`, raw`\frac{150}{15}`, '10', steps(
        'Count each part', raw`$$\binom53 = 10$$ $$\binom64 = 15$$`,
        'Multiply', raw`$$10(15) = 150$$`)),
    ],
    [
      s('matrices', apples('2'), ['2.70', number('2.7', { show: '2.70' })], '100A', '100(2.70)', '270', appleSteps('Double it', raw`$$2(1.35) = 2.70$$`)),
      s('literal', money, ['2.70', number('2.7', { show: '2.70' })], raw`\frac{100B}{X}`, raw`\frac{270}{270}`, '1', moneySteps),
      s('coordinate', altitude('C - 3(A + B)'), '14', 'C + X', '14 + 1', '15', altitudeSteps(raw`$$71 - 3(11 + 8) = 71 - 57 = 14$$`)),
      s('exponents', digits(4, 5), '12', '3(X - D) + 5', '3(3) + 5', '14', steps(
        'Make tens', raw`$4^4 = 2^8$, and 5 of the 2's pair with the 5's: $$2^3 \cdot 10^5 \cdot 10^6 = 8 \cdot 10^{11}$$`,
        'Count the digits', raw`8 has 1 digit, and 11 zeros come after it: $1 + 11 = 12$`),
      review('wording', raw`“If $4^5 \cdot 5^5 \cdot 10^6$ were multiplied out.” The answer sheet has 12.`, raw`It is $4^4 \cdot 5^5 \cdot 10^6$, and the answer is 12.`, raw`The worked solution uses $4^4$. With $4^5$ the number is $32 \cdot 10^{11}$, which has 13 digits, and the last two numbers of the relay would change.`)),
      s('counting', exam(8, 6, 6, 4), '420', raw`\frac EX`, raw`\frac{420}{14}`, '30', steps(
        'Count each part', raw`$$\binom86 = 28$$ $$\binom64 = 15$$`,
        'Multiply', raw`$$28(15) = 420$$`)),
    ],
    [
      s('polynomials', quadratic('largest'), '5/3', '12A', raw`12 \cdot \tfrac53`, '20', quadraticSteps('largest', raw`\tfrac53`)),
      s('angles', angle('the angle'), '72', raw`\frac{B + 8}{X}`, raw`\frac{80}{20}`, '4', angleSteps()),
      s('areas', hexagon(raw`m \cdot n`), '288', raw`\frac{C}{X + 8}`, raw`\frac{288}{12}`, '24', hexagonSteps(raw`$$96(3) = 288$$`)),
      s('algebraic-fractions', fractions('largest'), '4', raw`\frac XD`, raw`\frac{24}{4}`, '6', fractionSteps('largest', 4)),
      s('ratio', nobs('nubs are there in 720 nibs'), '120', raw`\frac{E}{X + 2}`, raw`\frac{120}{8}`, '15', steps(
        'Nibs to nabs', raw`$$720 \cdot \tfrac49 = 320$$`,
        'Nabs to nobs', raw`$$320 \cdot \tfrac35 = 192$$`,
        'Nobs to nubs', raw`$$192 \cdot \tfrac58 = 120$$`)),
    ],
    [
      s('polynomials', quadratic('smallest'), '-2/5', '-20A', raw`-20\left(-\tfrac25\right)`, '8', quadraticSteps('smallest', raw`-\tfrac25`)),
      s('angles', angle('its complement'), '18', 'B - (X + 1)', '18 - 9', '9', angleSteps('Find the complement', raw`$$90 - 72 = 18$$`)),
      s('areas', hexagon('m + n'), '99', raw`\frac CX`, raw`\frac{99}{9}`, '11', hexagonSteps(raw`$$96 + 3 = 99$$`)),
      s('algebraic-fractions', fractions('smallest'), '0', '2X + D', '22 + 0', '22', fractionSteps('smallest', 0)),
      s('ratio', nobs('nibs are there in 120 nubs'), '720', raw`\frac{E}{X + 2}`, raw`\frac{720}{24}`, '30', steps(
        'Nubs to nobs', raw`$$120 \cdot \tfrac85 = 192$$`,
        'Nobs to nabs', raw`$$192 \cdot \tfrac53 = 320$$`,
        'Nabs to nibs', raw`$$320 \cdot \tfrac94 = 720$$`)),
    ],
  ],
  team: [
    [
      p('percent', raw`\$1000 is invested for three years at 3% compounded annually. To the nearest cent, how much is in the account at the end of the period?`, number('1092.73', { units: ['dollars'] }), steps(
        'Multiply by 1.03 each year', raw`$$1000(1.03)^3 = 1092.727$$`,
        'Round', raw`\$1092.73`)),
      p('statistics', raw`The mean of a set of 32 numbers is 80. What is the mean if the numbers 39 and 61 are removed from the set?`, number('82'), steps(
        'Find the sum', raw`$$32(80) = 2560$$`,
        'Take the two away', raw`$$2560 - 100 = 2460$$`,
        'Divide by 30', raw`$$2460 \div 30 = 82$$`)),
      p('ratio', raw`Sam started for Florida from exit 49 in Bangor at 1 PM and averaged 50 mph. Trent started for Florida from the same exit at 2 PM of the same day at 70 mph. At what time was Trent 50 mi ahead of Sam? Give the answer to the nearest minute.`, { type: 'time', value: '7:00 PM' }, steps(
        'Find the gap at 2 PM', raw`Sam is 50 miles ahead. Trent must make up those 50 miles and get 50 more, which is 100.`,
        'Divide by the gain', raw`Trent gains $70 - 50 = 20$ miles each hour: $$100 \div 20 = 5$$`,
        'Add it on', raw`5 hours after 2 PM is 7 PM.`)),
      p('trig-identities', raw`If $\sin A = \frac35$ and $\cos B = \frac{\sqrt3}{2}$, find $\sin(A + B)$. $A$ and $B$ are each less than 90°. Express in simplest form.`, expression('(3√3 + 4)/10', { form: 'simplest' }), steps(
        'Find the other two', raw`A 3-4-5 triangle gives $\cos A = \frac45$. $B$ is 30°, so $\sin B = \frac12$.`,
        'Use the sum rule', raw`$$\sin A\cos B + \cos A\sin B$$ $$= \tfrac35 \cdot \tfrac{\sqrt3}{2} + \tfrac45 \cdot \tfrac12$$ $$= \frac{3\sqrt3 + 4}{10}$$`)),
      p('areas', raw`In the plane of square $ABCD$ four semicircles are attached to the exterior of the square. Each side of the square serves as a diameter of one of the semicircles. Find the area of the entire region made in this fashion, using $\frac{22}{7}$ for $\pi$. The perimeter of the square is 28.`, number('126'), steps(
        'Find the square', raw`Each side is 7, so its area is 49.`,
        'Find the circles', raw`Four semicircles make two circles with radius $\frac72$: $$2 \cdot \tfrac{22}{7} \cdot \tfrac{49}{4} = 77$$`,
        'Add', raw`$$49 + 77 = 126$$`)),
      p('exponents', raw`Simplify completely: $$\sqrt[n]{\frac{9^{3n + 2} - 3^{6n + 3}}{54}}$$`, number('729'), steps(
        'Use powers of 3', raw`$$9^{3n + 2} = 3^{6n + 4} = 81 \cdot 3^{6n}$$ $$3^{6n + 3} = 27 \cdot 3^{6n}$$`,
        'Subtract and divide', raw`$$\frac{54 \cdot 3^{6n}}{54} = 3^{6n}$$`,
        'Take the root', raw`$$\sqrt[n]{3^{6n}} = 3^6 = 729$$`)),
      p('conics', raw`Find the closest point to the origin on the circle $$x^2 + y^2 - 24x - 10y + 144 = 0$$`, pair('96/13', '40/13'), steps(
        'Complete the squares', raw`$$(x - 12)^2 + (y - 5)^2 = 25$$ The center is $(12, 5)$ and the radius is 5.`,
        'Find the distance', raw`The center is $\sqrt{144 + 25} = 13$ from the origin. So the closest point is $13 - 5 = 8$ away, on the line to the center.`,
        'Go 8 of the 13 units', raw`$$\tfrac{8}{13}(12, 5) = \left(\tfrac{96}{13}, \tfrac{40}{13}\right)$$`)),
      p('probability', raw`Box A contains 3 red and 2 blue balls. Box B contains 4 red and 3 blue balls. Two balls are selected at random from each box, without replacement. Find the probability that 2 red and 2 blue balls are selected. Give the answer as a fraction in simplest form.`, number('29/70'), steps(
        'Count all the ways', raw`$$\binom52\binom72 = 10(21) = 210$$`,
        'Count the ways that work', raw`2 blue from A and 2 red from B: $1(6) = 6$. 2 red from A and 2 blue from B: $3(3) = 9$. One of each from both: $(3 \cdot 2)(4 \cdot 3) = 72$.`,
        'Add and divide', raw`$$\tfrac{6 + 9 + 72}{210} = \tfrac{87}{210} = \tfrac{29}{70}$$`)),
    ],
    [
      p('number-theory', raw`Determine the LCM of 28, 44, and 35.`, number('1540'), steps(
        'Factor each one', raw`$$28 = 2^2 \cdot 7$$ $$44 = 2^2 \cdot 11$$ $$35 = 5 \cdot 7$$`,
        'Use each prime the most times it shows up', raw`$$2^2 \cdot 5 \cdot 7 \cdot 11 = 1540$$`)),
      p('matrices', raw`Find the following product $$\begin{bmatrix} 4 & 2 & -3 \\ 5 & 1 & 6 \end{bmatrix} \begin{bmatrix} 3 & -2 \\ -1 & 3 \\ 2 & 4 \end{bmatrix}$$`, matrix('4, -14; 26, 17'), steps(
        'Use the top row', raw`$$4(3) + 2(-1) - 3(2) = 4$$ $$4(-2) + 2(3) - 3(4) = -14$$`,
        'Use the bottom row', raw`$$5(3) + 1(-1) + 6(2) = 26$$ $$5(-2) + 1(3) + 6(4) = 17$$`,
        'Write the matrix', raw`$$\begin{bmatrix} 4 & -14 \\ 26 & 17 \end{bmatrix}$$`)),
      p('logs', raw`If $\log 2 = p$ and $\log 3 = q$, find the value of $\log 15$ in terms of $p$ and $q$ in simplest form.`, expression('q - p + 1'), steps(
        'Write 15 with 2, 3 and 10', raw`$$15 = \frac{3 \cdot 10}{2}$$`,
        'Split the log', raw`$$\log 3 + \log 10 - \log 2$$ $$= q + 1 - p$$`)),
      p('angles', raw`A regular polygon has 35 diagonals. Find the measure of each angle.`, number('144', { units: ['degrees', '°'] }), steps(
        'Find the number of sides', raw`$$\frac{n(n - 3)}{2} = 35$$ $$n^2 - 3n - 70 = 0$$ $$(n - 10)(n + 7) = 0$$ It has 10 sides.`,
        'Find each angle', raw`$$180 - \tfrac{360}{10} = 144$$`)),
      p('areas', raw`The slant height of a right circular cone is 26 cm long. If the circumference of a cross-section halfway up the cone is $10\pi$, find its volume in terms of $\pi$.`, expression('800π', { units: ['cm^3', 'cubic cm', 'cubic centimeters'] }), steps(
        'Find the base', raw`Halfway up, the circle is half as wide. So the base has a circumference of $20\pi$ and a radius of 10.`,
        'Find the height', raw`$$\sqrt{26^2 - 10^2} = 24$$`,
        'Find the volume', raw`$$\tfrac13\pi(10)^2(24) = 800\pi$$`)),
      p('functions', raw`Find the domain of the function $f$, if $$f(x) = \frac{x + 3}{\sqrt{x^2 - 3x - 10}}$$`, interval('x < -2 or x > 5'), steps(
        'See what is allowed', raw`The root can't be of a negative number, and the bottom can't be 0: $$x^2 - 3x - 10 > 0$$`,
        'Factor', raw`$$(x - 5)(x + 2) > 0$$`,
        'Find where it is true', raw`Both parts are positive when $x > 5$. Both are negative when $x < -2$.`)),
      p('coordinate', raw`Determine the length of the altitude from $A$ to side $BC$ of triangle $ABC$, if $A = (7, 4)$, $B = (1, -3)$, and $C = (10, 0)$.`, expression('3√10/2', { form: 'simplest' }), steps(
        'Find the line BC', raw`Its slope is $\frac{0 + 3}{10 - 1} = \frac13$, so it is $x - 3y = 10$.`,
        'Use the distance rule', raw`$$\frac{|7 - 3(4) - 10|}{\sqrt{1^2 + 3^2}} = \frac{15}{\sqrt{10}}$$`,
        'Simplify', raw`$$\frac{15\sqrt{10}}{10} = \frac{3\sqrt{10}}{2}$$`)),
      p('counting', raw`A salad bar has tomatoes, cucumbers, lettuce, cauliflower, broccoli and celery. A person may choose one or any or all to make a salad. How many different choices are possible?`, number('63'), steps(
        'Decide on each one', raw`Each of the 6 is in or out: $2^6 = 64$`,
        'Leave out the empty salad', raw`$$64 - 1 = 63$$`)),
    ],
  ],
});
