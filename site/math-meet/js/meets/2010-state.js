// State Meet 2010. See `state`, `p` and `s` in helpers.js.
import { raw, number, expression, values, steps, review, p, s, state } from './helpers.js';

const paint = (off) => raw`Paint goes on sale next week at ${off}% off the regular price. How many gallons can be purchased next week for what 6 gallons would cost this week?`;
const paintSteps = (off, answer) => steps(
  'Find the sale price', raw`It is ${100 - off}% of the regular price.`,
  'Divide', raw`$$\frac{6}{${(100 - off) / 100}} = ${answer}$$`);
const rectangles = (r, q, times) => raw`The area of rectangle $R$ is ${r} and the area of rectangle $Q$ is ${q}. If the width of $Q$ is $\frac${times}$ times the width of $R$, by what percent is the length of $Q$ less than the length of $R$? (Your answer $C$ is the amount of the percent; that is $C$%.)`;
const rectangleSteps = (r, q, times, part, answer) => steps(
  'Compare the areas', raw`$Q$ has $\frac{${q}}{${r}} = 1.2$ times the area of $R$.`,
  'Compare the lengths', raw`Area is width times length, so divide by the width's change: $$1.2 \div \tfrac${times} = ${part}$$`,
  'Find the percent less', raw`The length is ${100 - answer}% as long, so it is ${answer}% less.`);
const sequenceTerm = (first, second, third, last) => raw`The first three terms of an arithmetic sequence are $${first}$, $${second}$, and $${third}$. Which term is ${last}?`;
const termNote = (which) => review('wording', raw`It says "a sequence".`, raw`It says "an arithmetic sequence".`, raw`Three terms alone don't fix what comes next. The worked solution adds ${which} each time, which makes it arithmetic.`);
const termSteps = (first, last, step) => steps(
  'Find the step', raw`It goes up by ${step} each time.`,
  'Count the steps', raw`$$\frac{${last} + ${-first}}{${step}} = ${(last - first) / step}$$`,
  'Find the term', raw`The first term has 0 steps, so add 1: $$${(last - first) / step} + 1 = ${(last - first) / step + 1}$$`);
const gas = (name, miles) => raw`There are 3 teaspoons in a tablespoon, 4 tablespoons in a quarter cup, 2 cups in a pint, 2 pints in a quart, 4 quarts in a gallon, and 5280 feet in a mile. ${name}'s street rod gets ${miles} miles per gallon of gas. How many feet can ${name} drive on a teaspoon of gas?`;
const gasSteps = (miles) => steps(
  'Find the teaspoons in a gallon', raw`A cup has 4 quarter cups: $$3 \cdot 4 \cdot 4 = 48$$ A gallon has $2 \cdot 2 \cdot 4 = 16$ cups: $$48(16) = 768$$`,
  'Find the feet for a gallon', raw`$$${miles}(5280) = ${miles * 5280}$$`,
  'Divide', raw`$$\frac{${miles * 5280}}{768} = ${(miles * 5280) / 768}$$`);
const cube = (area) => raw`The surface area of a cube is ${area}. Find the length of the longest interior diagonal.`;
const proportion = (a, b, which) => raw`There are two values of $x$ satisfying the following proportion: $x$ is to ${a} as ${b} is to $x$. Find the ${which} of these two values.`;
const sevenDigits = (kind) => raw`How many ${kind} 7-digit numbers, each less than 3,000,000, can be made from the set $\{1, 2, 3, 4, 5, 6, 7\}$, if the digits are distinct?`;

export default state(2010, {
  individual: [
    [
      p('counting', raw`The State Math Meet is sponsored by MAML, the Maine Association of Math Leagues. How many of the possible arrangements of the four letters in MAML do not have the two M's next to each other?`, number('6'), steps(
        'Place the M\'s', raw`They can be in places 1 and 3, 1 and 4, or 2 and 4. That is 3 ways.`,
        'Place the A and the L', raw`They have 2 orders: $$3(2) = 6$$`)),
      p('inequalities', raw`Find the value of the constant $k$ so that the solution to $|k - 2x| < 7$ is $3 < x < 10$.`, number('13'), steps(
        'Look at the ends', raw`$|k - 2x|$ is 7 at both ends, so $k$ is 7 away from $2(3) = 6$ and from $2(10) = 20$.`,
        'Find the middle', raw`$$k = \frac{6 + 20}{2} = 13$$`)),
      p('probability', raw`Maine is divided into 16 counties. The towns of Southwest Harbor, Solon, Upton, Baileyville, and Millinocket are all in different counties. Find the probability that 5 different counties selected at random will contain at least 2 of the 5 named towns. Express the answer as a fraction reduced to lowest form.`, number('47/91'), steps(
        'Count all the ways', raw`$$\binom{16}{5} = 4368$$`,
        'Count the ways with 0 or 1 town', raw`11 counties have none of the towns: $$\binom{11}{5} = 462$$ $$5\binom{11}{4} = 5(330) = 1650$$`,
        'Subtract', raw`$$4368 - 462 - 1650 = 2256$$`,
        'Divide', raw`$$\frac{2256}{4368} = \frac{47}{91}$$`)),
    ],
    [
      p('polynomials', raw`How many whole numbers less than or equal to 100 satisfy $(x - 1)^2 = (1 - x)^2$?`, number('101'), steps(
        'Compare the sides', raw`$1 - x$ is the opposite of $x - 1$. Opposites have the same square, so it is always true.`,
        'Count the whole numbers', raw`From 0 to 100 there are 101.`)),
      p('trig-mechanics', raw`In right triangle $ABC$ the tangent of angle $A$ is $\frac{24}{7}$. What is the cosine of the complement of angle $A$?`, number('24/25'), steps(
        'Find the hypotenuse', raw`The legs are 24 and 7: $$\sqrt{24^2 + 7^2} = 25$$`,
        'Use the complement', raw`The cosine of the complement of $A$ is the sine of $A$: $$\sin A = \tfrac{24}{25}$$`)),
      p('conics', raw`A circle with its center on the $y$-axis passes through the points $(-7, -6)$ and $(20, 3)$. The circle intersects the positive $x$-axis at $(a, 0)$. Find $a$.`, expression('√301'), steps(
        'Find the center', raw`Let it be $(0, k)$. Both points are the same distance from it: $$49 + (k + 6)^2 = 400 + (k - 3)^2$$`,
        'Solve', raw`$$85 + 12k = 409 - 6k$$ $$k = 18$$`,
        'Find the radius', raw`$$r^2 = 49 + 24^2 = 625$$`,
        'Use y = 0', raw`$$a^2 + 18^2 = 625$$ $$a = \sqrt{301}$$`)),
    ],
    [
      p('literal', raw`If $P = iV$ and $V = iR$, find $P$, if $i = 5$ and $R = 22$.`, number('550'), steps(
        'Find V', raw`$$V = 5(22) = 110$$`,
        'Find P', raw`$$P = 5(110) = 550$$`)),
      p('trig-identities', raw`If $\cos^2\theta = \frac34$, find the maximum possible value of $1 - \sin\theta$.`, number('3/2'), steps(
        'Find the sine', raw`$$\sin^2\theta = 1 - \tfrac34 = \tfrac14$$ $$\sin\theta = \pm\tfrac12$$`,
        'Pick the one that gives more', raw`Use $-\frac12$: $$1 + \tfrac12 = \tfrac32$$`)),
      p('areas', raw`The sides of a triangle are 17, 25, and 28. Find the length of the altitude to the longest side.`, number('15'), steps(
        'Split the longest side', raw`Let the altitude $h$ cut 28 into $x$ (next to 17) and $28 - x$: $$17^2 - x^2 = 25^2 - (28 - x)^2$$`,
        'Solve', raw`$$289 = 56x - 159$$ $$x = 8$$`,
        'Find the altitude', raw`$$h = \sqrt{17^2 - 8^2} = 15$$`)),
    ],
    [
      p('probability', raw`Find the probability that a person turning 17 years old in 2010 will have a birthday in April. Assume the same number of people are born each day, and express your answer as a common fraction in simplest form.`, number('6/73'), steps(
        'Count the days', raw`April has 30 days. 2010 was not a leap year, so it had 365.`,
        'Divide', raw`$$\tfrac{30}{365} = \tfrac{6}{73}$$`)),
      p('functions', raw`What integer is not in the domain of the function $$f(x) = \frac{\sqrt{x^2 - 2x + 1}}{x^4 + 4x^3 + 6x^2 + 4x + 1}$$`, number('-1'), steps(
        'Look at the top', raw`$x^2 - 2x + 1 = (x - 1)^2$ is never negative, so the root is fine.`,
        'Look at the bottom', raw`The numbers 1, 4, 6, 4, 1 are a row of Pascal's Triangle, so it is $(x + 1)^4$. It is 0 when $x = -1$.`)),
      p('literal', raw`Find $a$ in terms of $b$ and $c$ in simplest form, if $5a^2 - 20b^2 = 12abc$.`, { ...values('(6bc + 2b√(9c^2 + 25))/5', '(6bc - 2b√(9c^2 + 25))/5'), show: '(6bc ± 2b√(9c² + 25))/5', help: 'You can type ± as +/-, like (b +/- 3 sqrt(c^2 + 1))/2.' }, steps(
        'Put it in order', raw`$$5a^2 - 12bc \cdot a - 20b^2 = 0$$`,
        'Use the quadratic formula', raw`$$a = \frac{12bc \pm \sqrt{144b^2c^2 + 400b^2}}{10}$$`,
        'Simplify the root', raw`$16b^2$ comes out: $$\sqrt{16b^2(9c^2 + 25)}$$ $$= 4b\sqrt{9c^2 + 25}$$`,
        'Divide by 2', raw`$$a = \frac{6bc \pm 2b\sqrt{9c^2 + 25}}{5}$$`)),
    ],
    [
      p('ratio', raw`If an inchworm crawls an inch 8 times a minute, how many hours will it take the inchworm to travel half a mile?`, number('66', { units: ['hours', 'hr'] }), steps(
        'Find the speed', raw`$$8(60) = 480 \text{ inches an hour}$$ That is 40 feet an hour.`,
        'Divide', raw`Half a mile is 2640 feet: $$2640 \div 40 = 66$$`)),
      p('sequences', raw`An infinite geometric series has a first term of 8 and a sum of 6. Find the 4th term of the series.`, number('-8/27'), steps(
        'Find the ratio', raw`$$\frac{8}{1 - r} = 6$$ $$1 - r = \tfrac43$$ $$r = -\tfrac13$$`,
        'Find the 4th term', raw`$$8\left(-\tfrac13\right)^3 = -\tfrac{8}{27}$$`)),
      p('percent', raw`In conducting a recent study, a survey firm divided Maine into two parts. The study found that 11% of the teenagers in Southern Maine owned a pair of mittens and 23% of the teenagers in Northern Maine owned a pair of mittens. Statewide, 17.36% owned mittens. What percent of Maine's teenagers live in what the survey firm called Northern Maine?`, number('53', { units: ['%', 'percent'] }), steps(
        'Write an equation', raw`Let $n$ be the part in Northern Maine: $$23n + 11(1 - n) = 17.36$$`,
        'Solve', raw`$$12n = 6.36$$ $$n = 0.53$$ That is 53%.`)),
    ],
    [
      p('counting', raw`Sara's favorite place to sit and rest while climbing the Beachcroft Trail to Huguenot Head in Acadia National Park is by a pine tree on a mountainside right at the 14th switchback. A "switchback" is a place marked on the trail where a climber can switch and go back down the mountain. When coming back down the mountain from the top her favorite spot is the 7th switchback from the top. How many switchbacks are on the trail?`, number('20', { units: ['switchbacks'] }), steps(
        'Count around the spot', raw`There are 13 switchbacks below it and 6 above it.`,
        'Add', raw`$$13 + 1 + 6 = 20$$`)),
      p('counting', raw`How many distinct equilateral triangles can be formed by drawing three segments between vertices of a cube?`, number('8', { units: ['triangles'] }), steps(
        'Find the sides', raw`Three equal segments that meet in a triangle must all be diagonals of faces.`,
        'Match each triangle to a corner', raw`Each one joins the three corners next to one corner of the cube. A cube has 8 corners, so there are 8 triangles.`)),
      p('number-theory', raw`Suppose $\frac1x$ is added to $\frac{1}{100}$ and the sum is expressed as a fully reduced common fraction. For how many values of $x$ selected from the set $\{1, 2, 3, 4, \ldots, 99\}$ will the denominator of the sum equal $100x$?`, number('40'), steps(
        'Add', raw`$$\frac1x + \frac{1}{100} = \frac{100 + x}{100x}$$`,
        'Decide when it can\'t be reduced', raw`If a prime divides both $x$ and 100, it divides the top and bottom. If no prime does, nothing cancels. So $x$ can't have a factor of 2 or 5.`,
        'Count', raw`From 1 to 99 there are 49 even numbers, and 10 odd multiples of 5: $$99 - 49 - 10 = 40$$`)),
    ],
  ],
  relays: [
    [
      s('inequalities', raw`Solve for $x$: $\big||4 - x| - |x + 2|\big| = 0$`, '1', 'A^2 + 2A + 1', '1 + 2 + 1', '4', steps(
        'Make the two parts equal', raw`$$|4 - x| = |x + 2|$$`,
        'Find the middle', raw`$x$ is the same distance from 4 as from $-2$: $$\frac{4 - 2}{2} = 1$$`)),
      s('percent', paint(40), '10', raw`\frac{2B}{X}`, raw`\frac{20}{4}`, '5', paintSteps(40, 10)),
      s('percent', rectangles(35, 42, '43'), '10', '2CX', '2(10)(5)', '100', rectangleSteps(35, 42, '43', 0.9, 10)),
      s('polynomials', raw`Solve for $x$: $\frac{25}{2}x^2 - 10x + 2 = 0$`, '2/5', 'DX', raw`\tfrac25(100)`, '40', steps(
        'Multiply by 2', raw`$$25x^2 - 20x + 4 = 0$$`,
        'Factor', raw`$$(5x - 2)^2 = 0$$ $$x = \tfrac25$$`)),
      s('sequences', sequenceTerm(-211, -202, -193, 356), '64', 'E - X', '64 - 40', '24', termSteps(-211, 356, 9), termNote(9)),
    ],
    [
      s('inequalities', raw`Solve for $x$: $\big||x + 7| - |1 - x|\big| = 0$`, '-3', 'A^2 + 4A + 4', '9 - 12 + 4', '1', steps(
        'Make the two parts equal', raw`$$|x + 7| = |1 - x|$$`,
        'Find the middle', raw`$x$ is the same distance from $-7$ as from 1: $$\frac{-7 + 1}{2} = -3$$`)),
      s('percent', paint(25), '8', raw`\frac{2B}{X + 1}`, raw`\frac{16}{2}`, '8', paintSteps(25, 8)),
      s('percent', rectangles(45, 54, '32'), '20', 'CX', '20(8)', '160', rectangleSteps(45, 54, '32', 0.8, 20)),
      s('polynomials', raw`Solve for $x$: $\frac92x^2 - 6x + 2 = 0$`, '2/3', raw`\frac XD`, raw`160 \div \tfrac23`, '240', steps(
        'Multiply by 2', raw`$$9x^2 - 12x + 4 = 0$$`,
        'Factor', raw`$$(3x - 2)^2 = 0$$ $$x = \tfrac23$$`)),
      s('sequences', sequenceTerm(-307, -296, -285, 210), '48', raw`\frac XE`, raw`\frac{240}{48}`, '5', termSteps(-307, 210, 11), termNote(11)),
    ],
    [
      s('literal', raw`Solve for $q$: $$\frac{2 - 7q}{4} = \frac{7 - 2q}{4}$$`, '-1', 'A^4', '(-1)^4', '1', steps(
        'Drop the 4s', raw`$$2 - 7q = 7 - 2q$$`,
        'Solve', raw`$$-5q = 5$$ $$q = -1$$`)),
      s('ratio', gas('Elmer', 8), '55', 'B - X', '55 - 1', '54', gasSteps(8)),
      s('areas', cube(36), [raw`3\sqrt2`, expression('3√2', { form: 'simplest' })], raw`\frac{X}{C^2}`, raw`\frac{54}{18}`, '3', steps(
        'Find a side', raw`Each of the 6 faces is $36 \div 6 = 6$: $$s = \sqrt6$$`,
        'Find the diagonal', raw`It is $s\sqrt3$: $$\sqrt6 \cdot \sqrt3 = \sqrt{18} = 3\sqrt2$$`)),
      s('ratio', proportion(40, 45, 'larger'), [raw`30\sqrt2`, expression('30√2', { form: 'simplest' })], raw`\frac{D^2}{X^2}`, raw`\frac{1800}{9}`, '200', steps(
        'Write the proportion', raw`$$\frac{x}{40} = \frac{45}{x}$$ $$x^2 = 1800$$`,
        'Take the positive root', raw`$$x = \sqrt{900 \cdot 2} = 30\sqrt2$$`)),
      s('counting', sevenDigits('odd'), '840', raw`\frac XE`, raw`\frac{200}{840}`, '5/21', steps(
        'Start with 1', raw`The last digit can be 3, 5 or 7. The other 5 digits go in $5! = 120$ orders: $$3(120) = 360$$`,
        'Start with 2', raw`The last digit can be 1, 3, 5 or 7: $$4(120) = 480$$`,
        'Add', raw`$$360 + 480 = 840$$`)),
    ],
    [
      s('literal', raw`Solve for $q$: $$\frac{5 - 3q}{53} = \frac{15 - 13q}{53}$$`, '1', 'A^4 - 1', '1 - 1', '0', steps(
        'Drop the 53s', raw`$$5 - 3q = 15 - 13q$$`,
        'Solve', raw`$$10q = 10$$ $$q = 1$$`)),
      s('ratio', gas('Alva', 16), '110', 'B - X + 1', '110 - 0 + 1', '111', gasSteps(16),
        review('answer', raw`The answer sheet passes back 100. The worked solution passes back 111.`, 'It passes back 111.', raw`$B = 110$ and $X = 0$, so $B - X + 1 = 111$. Seat C uses 111 too. The 100 looks like a typing mistake.`)),
      s('areas', cube(72), '6', raw`\frac{2X}{C}`, raw`\frac{222}{6}`, '37', steps(
        'Find a side', raw`Each of the 6 faces is $72 \div 6 = 12$: $$s = \sqrt{12}$$`,
        'Find the diagonal', raw`It is $s\sqrt3$: $$\sqrt{12} \cdot \sqrt3 = \sqrt{36} = 6$$`)),
      s('ratio', proportion(36, 49, 'lesser'), '-42', 'X + D', '37 - 42', '-5', steps(
        'Write the proportion', raw`$$\frac{x}{36} = \frac{49}{x}$$ $$x^2 = 36(49)$$`,
        'Take the negative root', raw`$$x = -6(7) = -42$$`)),
      s('counting', sevenDigits('even'), '600', raw`\frac{E}{|X|}`, raw`\frac{600}{5}`, '120', steps(
        'Start with 1', raw`The last digit can be 2, 4 or 6. The other 5 digits go in $5! = 120$ orders: $$3(120) = 360$$`,
        'Start with 2', raw`The last digit can be 4 or 6: $$2(120) = 240$$`,
        'Add', raw`$$360 + 240 = 600$$`)),
    ],
  ],
  team: [
    [
      p('ratio', raw`Trig McMaml had a life span of 2.7 billion seconds. What was Trig's age on his last birthday?`, number('85', { units: ['years', 'years old'] }), steps(
        'Find the seconds in a year', raw`$$60(60)(24)(365.25) = 31557600$$`,
        'Divide', raw`$$\frac{2700000000}{31557600} \approx 85.56$$ The last birthday was the 85th.`)),
      p('exponents', raw`Find the greatest integer $x$, such that $x^7 < 100{,}000{,}000$.`, number('13'), steps(
        'Take the 7th root', raw`$$\sqrt[7]{100000000} \approx 13.9$$`,
        'Check', raw`$13^7 = 62748517$ is small enough. $14^7 = 105413504$ is too big. So $x = 13$.`)),
      p('number-theory', raw`How many natural numbers when written as numerals in base 8 and as numerals in base 12 have exactly three digits in both of them?`, number('368'), steps(
        'Find the limits in base 8', raw`Three digits are from $8^2 = 64$ to $8^3 - 1 = 511$.`,
        'Find the limits in base 12', raw`Three digits are from $12^2 = 144$ to $12^3 - 1 = 1727$.`,
        'Count the ones in both', raw`They go from 144 to 511: $$511 - 144 + 1 = 368$$`)),
      p('polynomials', raw`The equation $$x^4 - 6x^3 + tx^2 + wx - 40 = 0$$ has two roots $4 + \sqrt{11}$ and $4 - \sqrt{11}$. Find the integer value of $t + w$.`, number('55'), steps(
        'Write a factor from the roots', raw`$(x - 4)^2 = 11$, so the factor is $$x^2 - 8x + 5$$`,
        'Find the other factor', raw`The last term is $-40 \div 5 = -8$. For $-6x^3$, the middle term is $2x$: $$x^2 + 2x - 8$$`,
        'Multiply', raw`$$t = -8 - 16 + 5 = -19$$ $$w = 64 + 10 = 74$$`,
        'Add', raw`$$-19 + 74 = 55$$`)),
      p('logs', raw`If $$\frac{1}{\log_3x} + \frac{1}{\log_4x} + \frac{1}{\log_5x} = \frac1a$$ find $a$ in simplest form.`, { type: 'phrase', value: 'log_60 x', also: ['log60 x', 'log60x', 'log_60x', 'a = log_60 x', 'a = log60 x', 'a = log60x', 'log base 60 of x', 'log base 60 x', '(log x)/(log 60)', 'logx/log60', '(ln x)/(ln 60)', 'lnx/ln60'], help: 'Type a base after an underscore, like log_7 x.' }, steps(
        'Flip each log', raw`$\frac{1}{\log_3x} = \log_x3$, and the others work the same way: $$\log_x3 + \log_x4 + \log_x5$$`,
        'Add', raw`Adding logs multiplies the numbers: $$\log_x(3 \cdot 4 \cdot 5) = \log_x60$$`,
        'Flip back', raw`$\frac1a = \log_x60$, so $$a = \log_{60}x$$`)),
      p('number-theory', raw`Find the sum of the positive factors of 720.`, number('2418'), steps(
        'Factor 720', raw`$$720 = 2^4 \cdot 3^2 \cdot 5$$`,
        'Add the powers of each prime', raw`$$1 + 2 + 4 + 8 + 16 = 31$$ $$1 + 3 + 9 = 13$$ $$1 + 5 = 6$$`,
        'Multiply', raw`Multiplied out, these sums give every factor once: $$31 \cdot 13 \cdot 6 = 2418$$`)),
      p('areas', raw`A right triangle has a hypotenuse of 8 and altitude to the hypotenuse of 2. Find the perimeter of the triangle.`, expression('8 + 4√6'), steps(
        'Find the area two ways', raw`With legs $a$ and $b$: $$\tfrac12ab = \tfrac12(8)(2)$$ $$ab = 16$$`,
        'Use the Pythagorean Theorem', raw`$a^2 + b^2 = 64$: $$(a + b)^2 = 64 + 2(16) = 96$$`,
        'Find the perimeter', raw`$$a + b = \sqrt{96} = 4\sqrt6$$ The perimeter is $8 + 4\sqrt6$.`)),
      p('number-theory', raw`Determine which of the statements below are always true. Add the points given after each true statement. Write the sum as your answer. $$\sec\theta = \tfrac{1}{\sin\theta} \quad (1)$$ $$\sqrt{360} \text{ is rational} \quad (2)$$ $$\log\left(\tfrac1x\right) = -\log x \quad (4)$$ $$\text{There are infinitely many primes} \quad (8)$$ $$i^{-1} = -i \quad (16)$$ $$\pi > e \quad (32)$$ $$\log x < x \text{ for all } x > 0 \quad (64)$$ $$\text{2010 has 32 integer factors} \quad (128)$$ $$\sqrt A < A \text{ for all } A > 0 \quad (256)$$ $$f(x) = \tfrac4x \text{ is its own inverse} \quad (512)$$`, number('764'), steps(
        'Find the false ones', raw`$\sec\theta$ is $\frac{1}{\cos\theta}$. 360 is not a perfect square. $\sqrt A < A$ is false for $A = 1$.`,
        'Check the harder true ones', raw`$\frac1i = \frac{-i}{1} = -i$. $2010 = 2 \cdot 3 \cdot 5 \cdot 67$ has 16 positive factors and 16 negative ones. $4 \div \frac4x = x$.`,
        'Add the points', raw`$$4 + 8 + 16 + 32$$ $$+ 64 + 128 + 512 = 764$$`)),
    ],
    [
      p('areas', raw`Both diagonals are drawn in a 10 by 16 rectangle, forming 4 non-overlapping triangles. Find the largest area of any of these triangles.`, number('40'), steps(
        'Find the top and bottom triangles', raw`The base is 16 and the height is half of 10: $$\tfrac12(16)(5) = 40$$`,
        'Find the side triangles', raw`The base is 10 and the height is half of 16: $$\tfrac12(10)(8) = 40$$ All four are 40.`)),
      p('areas', raw`An 850 foot guy wire is attached to the top of an 840 foot radio tower. How many feet at the most away from the base of the tower will the wire be able to touch the ground? Assume the ground is level.`, number('130', { units: ['feet', 'ft'] }), steps(
        'Use the Pythagorean Theorem', raw`$$\sqrt{850^2 - 840^2}$$ $$= \sqrt{(10)(1690)} = 130$$`)),
      p('counting', raw`The first two entries in a particular row of Pascal's Triangle are 1 and 2010. Find the next entry in this row.`, number('2019045'), steps(
        'Name the row', raw`The second entry is the row number, so the entries are $\binom{2010}{0}$, $\binom{2010}{1}$ and $\binom{2010}{2}$.`,
        'Work it out', raw`$$\frac{2010(2009)}{2} = 2019045$$`)),
      p('counting', raw`In the mini-Sudoku puzzle shown, each row of 4, each column of 4, and each of the 2 by 2 boxes must contain all the numbers 1, 2, 3, 4. The puzzle doesn't have enough information for a unique solution. Find the sum of all possible entries into the box labeled "X" that are part of a proper solution.`, number('8'), steps(
        'Rule out 2', raw`Row 2 already has a 2 on the right. So in the top left box, the 2 must be in row 1, next to the 1. That is in the same column as X, so X can't be 2.`,
        'Try the others', raw`Each one works. Here is a full solution for each, one row at a time: X = 1 with 1243, 4312, 2431, 3124. X = 3 with 1243, 3412, 2134, 4321. X = 4 with 1243, 4312, 2134, 3421.`,
        'Add', raw`$$1 + 3 + 4 = 8$$`), { figure: 's-2010-sudoku' }),
      p('number-theory', raw`Find the probability that the 8th power of a randomly selected whole number will have a units digit of 1.`, number('2/5'), steps(
        'Look at each units digit', raw`Squaring three times gives the 8th power. Keep only the units digit. 1, 3, 7 and 9 end in 1: for example, $3, 9, 1, 1$. Even digits stay even, and 5 stays 5.`,
        'Divide', raw`$$\tfrac{4}{10} = \tfrac25$$`)),
      p('polynomials', raw`Consider the set of all 4th degree polynomials with real number coefficients. To each polynomial, assign an ordered pair of whole numbers $(r, c)$, where $r$ is the number of distinct real roots of the polynomial and $c$ is the number of distinct roots that are not real. How many unique $(r, c)$ ordered pairs will be assigned?`, number('8'), steps(
        'Use what we know about the roots', raw`There are 4 roots, counting repeats. The ones that are not real come in pairs.`,
        'All four real', raw`Some may repeat: $(4, 0)$, $(3, 0)$, $(2, 0)$, $(1, 0)$.`,
        'Two real', raw`The two real ones can be different or the same: $(2, 2)$, $(1, 2)$.`,
        'None real', raw`The two pairs can be different or the same: $(0, 4)$, $(0, 2)$.`,
        'Count', raw`$$4 + 2 + 2 = 8$$`),
      review('wording', raw`$c$ is "the number of distinct complex roots".`, raw`$c$ is the number of distinct roots that are not real.`, 'Real numbers are complex numbers too. The worked solution counts only the roots that are not real.')),
      p('number-theory', raw`A right triangle has hypotenuse 85 and integer leg lengths. Find the sum of all possible lengths for the shorter leg of this triangle.`, number('140'), steps(
        'Use smaller triangles', raw`$85 = 5(17)$. Multiply 3-4-5 by 17: 51, 68. Multiply 8-15-17 by 5: 40, 75.`,
        'Find the ones with no common factor', raw`Write 85 as a sum of two squares, $m^2 + n^2$. The legs are $m^2 - n^2$ and $2mn$: $$81 + 4: \ 77 \text{ and } 36$$ $$49 + 36: \ 13 \text{ and } 84$$`,
        'Add the shorter legs', raw`$$51 + 40 + 36 + 13 = 140$$`)),
      p('number-theory', raw`Mr. Math runs a Whole Number Shop in which he sells primes for $\$3$ apiece, composites for $\$2$ apiece, and the numbers 0 and 1 for $\$1$ apiece. Elmer buys a set of distinct whole numbers for $\$25$. What is the least possible sum of the numbers in Elmer's set?`, number('56'), steps(
        'Buy the smallest numbers', raw`0 and 1 cost $\$2$. The primes 2, 3, 5, 7 cost $\$12$. The composites 4, 6, 8, 9 cost $\$8$. That is $\$22$, and the sum is 45.`,
        'Spend the last $3', raw`The next prime is 11: $$45 + 11 = 56$$`,
        'Check the other ways', raw`10 costs $\$2$ and leaves $\$1$ over, so something must be given back. Giving back 9 and buying 10 and 11 makes $45 - 9 + 21 = 57$. Every swap gives more than 56.`)),
    ],
  ],
});
