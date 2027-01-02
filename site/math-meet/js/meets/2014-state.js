// State Meet 2014. See `state`, `p` and `s` in helpers.js.
import { raw, number, expression, interval, pair, steps, review, p, s, state } from './helpers.js';

const multiple = (n) => raw`Find the smallest whole number $x$ so that $${n} + x$ is a multiple of 11.`;
const multipleSteps = (n, q, r) => steps(
  'Divide by 11', raw`$$${n} = 11(${q}) + ${r}$$`,
  'Fill in the rest', raw`The remainder is ${r}, so add $11 - ${r} = ${11 - r}$.`);
const fence = (list) => raw`Fence posts of a certain type must be placed no further than 10 feet apart. Find the minimum number of fence posts required to fully enclose a quadrilateral-shaped plot of land measuring ${list} on its four sides.`;
const fenceSteps = (...sides) => {
  const gaps = sides.map((side) => Math.ceil(side / 10));
  return steps(
    'Count the gaps on each side', raw`Divide by 10 and round up: ${gaps.join(', ')}.`,
    'Add them', raw`The fence closes up, so there are as many posts as gaps: $$${gaps.join(' + ')} = ${gaps.reduce((a, b) => a + b)}$$`);
};
const parallel = (ab, bc, ac, de) => raw`In triangle $DBE$, $AB = ${ab}$, $BC = ${bc}$, $AC = ${ac}$, $DE = ${de}$ and $\overline{AC} \parallel \overline{DE}$. Find $AE$.`;
const parallelSteps = (ab, bc, ac, de) => steps(
  'Find CE', raw`$DE$ is twice $AC$, and the triangles are similar. So $BE$ is twice $BC$, and $CE = ${bc}$.`,
  'Look for a right angle', raw`$$${ac}^2 + ${bc}^2 = ${ab}^2$$ So $\angle ACB$ is 90°, and so is $\angle ACE$.`,
  'Find AE', raw`Triangle $ACE$ has the same legs as triangle $ACB$, so $AE = AB = ${ab}$.`);
const remainder = (n) => raw`Find the remainder if $$2x^3 - 15x^2 + 9x - 12$$ is divided by $x - ${n}$.`;
const cards = (kind, side) => raw`Two cards are drawn without replacement from a standard deck of cards and then a fair coin is flipped. Find the probability both cards are ${kind} and the coin flip is ${side}.`;
const letters = (posts, set) => raw`${posts} posts in a yard at a birthday party must each be labeled with a unique letter selected from the set $\{${set}\}$ for a game. In how many ways can this be done?`;
const manure = (bags, long, wide) => raw`It requires $${bags}$ bags of manure to fertilize a rectangular garden plot measuring ${long} feet by ${wide} feet. Find the side length in feet of the largest square plot that could be fertilized with 1 bag of manure.`;
const manureSteps = (bags, long, wide, each, side) => steps(
  'Find the area for one bag', raw`$$${long}(${wide}) = ${long * wide}$$ $$${long * wide} \div ${bags} = ${each}$$`,
  'Find the side of the square', raw`$$\sqrt{${each}} = ${side}$$`);
const apart = (a, b, c) => raw`In right triangle $ABC$, with $AB = ${a}$, $BC = ${b}$ and $AC = ${c}$, the altitude and the median are both drawn from vertex $B$ to the hypotenuse. How far apart are their intersection points with the hypotenuse? Give the answer as a decimal number.`;
const apartSteps = (a, c, near, half, gap) => steps(
  'Find where the altitude lands', raw`By similar triangles, its distance from $A$ is $$\frac{${a}^2}{${c}} = ${near}$$`,
  'Find where the median lands', raw`It goes to the middle of the hypotenuse, ${half} from $A$.`,
  'Subtract', raw`$$${half} - ${near} = ${gap}$$`);
const oneRoot = (a, c) => raw`If the quadratic equation $${a}x^2 + bx + ${c} = 0$, where $b$ is a real number, has only one solution and that solution is positive, find it.`;
const oneRootSteps = (r, t, x) => steps(
  'Write it as a square', raw`With only one solution, it is a perfect square. The solution is positive, so there is a minus sign: $$${r} = 0$$`,
  'Solve', raw`$$${t}$$ $$x = ${x}$$`);
const equals0 = (a, c) => review('wording', raw`It calls $y = ${a}x^2 + bx + ${c}$ a quadratic equation with only one solution.`, raw`It says $${a}x^2 + bx + ${c} = 0$.`, raw`With a $y$ in it, the equation has endless solutions. The worked solution sets it equal to 0. The answer is the same.`);
const around = (a, b, c) => raw`In right triangle $ABC$, with $AB = ${a}$, $BC = ${b}$ and $AC = ${c}$, the altitude and median are both drawn from vertex $B$, intersecting with the hypotenuse at points $D$ and $E$, respectively. Find the perimeter of triangle $DBE$. Give the answer as a mixed number.`;
const aroundSteps = (a, b, c, alt, half, near, gap, total) => steps(
  'Find the altitude BD', raw`The area is the same either way: $$BD = \frac{${a}(${b})}{${c}} = ${alt}$$`,
  'Find the median BE', raw`The median to the hypotenuse is half of it: $$BE = ${half}$$`,
  'Find DE', raw`$AE = ${half}$, and $AD = \frac{${a}^2}{${c}} = ${near}$: $$DE = ${half} - ${near} = ${gap}$$`,
  'Add', raw`$$${alt} + ${half} + ${gap} = ${total}$$`);

export default state(2014, {
  individual: [
    [
      p('similarity', raw`Two similar rectangles have corresponding sides in the ratio of $5:4$. By what percent is the area of the smaller rectangle less than the area of the larger rectangle?`, number('36', { units: ['%', 'percent'] }), steps(
        'Square the ratio', raw`The areas are in the ratio $25 : 16$.`,
        'Compare the difference with the larger one', raw`$$\frac{25 - 16}{25} = \frac{9}{25} = 36\%$$`)),
      p('number-theory', raw`Find the least possible value of positive integer $A$ so that the sum of one quadrillion and $A$ is a multiple of 99.`, number('89'), steps(
        'Look at powers of 100', raw`$100 = 99 + 1$, so every power of 100 leaves a remainder of 1.`,
        'Use one quadrillion', raw`$$10^{15} = 10 \cdot 100^7$$ It leaves a remainder of 10.`,
        'Fill in the rest', raw`$$99 - 10 = 89$$`)),
      p('trig-mechanics', raw`Line segment $L$ has endpoints at $(0, 0)$ and $(4, 3)$. Line segment $M$ has endpoints at $(0, 0)$ and $(5, 12)$. Find the cosine of the acute angle formed by $L$ and $M$ at the origin.`, number('56/65'), steps(
        'Find the lengths', raw`$L = 5$ and $M = 13$.`,
        'Find the third side', raw`From $(4, 3)$ to $(5, 12)$: $$1^2 + 9^2 = 82$$`,
        'Use the law of cosines', raw`$$82 = 25 + 169 - 2(5)(13)\cos\theta$$ $$130\cos\theta = 112$$ $$\cos\theta = \tfrac{56}{65}$$`)),
    ],
    [
      p('number-theory', raw`From the set of whole numbers $\{80, 81, 82, \ldots, 89\}$, find the one that has the most whole number factors.`, number('84'), steps(
        'Factor the ones with small primes', raw`$80 = 2^4 \cdot 5$ has $5(2) = 10$. $81 = 3^4$ has 5. $84 = 2^2 \cdot 3 \cdot 7$ has $3(2)(2) = 12$. $88 = 2^3 \cdot 11$ has $4(2) = 8$.`,
        'Pick the most', raw`The others have even fewer, so it is **84**.`)),
      p('number-theory', raw`Pencils are packed in boxes with $X$ pencils in each row and $Y$ rows so that $X \ge Y$, $X < 4Y$, and $XY$ is the number of pencils in the box. In how many ways can 720 pencils be packed into a single box?`, number('5'), steps(
        'Find how small Y can be', raw`$X < 4Y$ means $720 < 4Y^2$, so $Y^2 > 180$ and $Y$ is at least 14.`,
        'Find how large Y can be', raw`$X \ge Y$ means $Y^2 \le 720$, so $Y$ is at most 26.`,
        'List the factors', raw`15, 16, 18, 20 and 24 go into 720. That is 5 ways.`)),
      p('circles', raw`After running a 4-lap race on a circular track, Elmer walked 200 feet on a straight line from one point on the track to where he had dropped his hat on another part of the track. The furthest he was from the track on one side of his walk was 20 feet. How long was the race in feet?`, expression('2080π', { units: ['feet', 'ft'] }), steps(
        'Draw a diameter', raw`His walk is a chord. The diameter through its middle is cut into 20 and $x$.`,
        'Use the chords rule', raw`$$20x = 100(100)$$ $$x = 500$$`,
        'Find the race', raw`The diameter is 520, so a lap is $520\pi$: $$4(520\pi) = 2080\pi$$`)),
    ],
    [
      p('areas', raw`A property management company recently announced the renovation of a 122,500 square foot property into a retail store. If the property is only one story tall and is in the shape of a perfect square, how many feet does it measure on a side?`, number('350', { units: ['feet', 'ft'] }), steps(
        'Take the square root', raw`$$\sqrt{122500} = \sqrt{1225} \cdot \sqrt{100}$$ $$= 35(10) = 350$$`)),
      p('trig-mechanics', raw`In triangle $ABC$, $\angle ABC$ measures 30°, $AB = 8$ and $AC = x$. Find the range of possible values of $x$.`, interval('x ≥ 4'), steps(
        'Find the shortest one', raw`$AC$ is shortest when it makes a right angle with $\overline{BC}$. Then triangle $ABC$ is 30-60-90 with hypotenuse 8, so $x = 4$.`,
        'Look for a longest one', raw`Move $C$ further from $B$. Then $x$ gets as large as you like: $$x \ge 4$$`), { figure: 's-2014-ray' }),
      p('counting', raw`At the Maine State Math Meet, 16 identical souvenir pencils are divided among 10 different players on a team so that each player receives at least 1 pencil. How many different outcomes are possible? Any two outcomes are different if and only if at least one particular player receives a different number of pencils.`, number('5005'), steps(
        'Put the pencils in a row', raw`There are 15 spaces between the 16 pencils.`,
        'Put in dividers', raw`9 dividers in different spaces make 10 groups, one for each player.`,
        'Count the ways', raw`$$\binom{15}{9} = 5005$$`)),
    ],
    [
      p('matrices', raw`Find $k$ so that $$\begin{vmatrix} \begin{bmatrix} 4 & -1 \\ 2 & -3 \end{bmatrix} \begin{bmatrix} -2 & k \\ 1 & -3 \end{bmatrix} \end{vmatrix} = 200$$ The upright bars are for determinant, not absolute value.`, number('26'), steps(
        'Find each determinant', raw`The determinant of a product is the product of the determinants: $$-12 + 2 = -10$$ $$6 - k$$`,
        'Solve', raw`$$-10(6 - k) = 200$$ $$6 - k = -20$$ $$k = 26$$`)),
      p('number-theory', raw`How many of the following equal 2.5 when rounded to one decimal place? $$2.445 \quad 2.45 \quad 2.545$$ $$2.\overline4 \quad 2.\overline{45} \quad 2.4\overline5 \quad 2.\overline{54}$$ $$2\tfrac{9}{20} \quad 2\tfrac{11}{20} \quad \frac{3}{1\frac{11}{49}}$$`, number('7'), steps(
        'Know what rounds to 2.5', raw`Numbers from 2.45 up to, but not including, 2.55.`,
        'Change the fractions', raw`$2\frac{9}{20} = 2.45$ and $2\frac{11}{20} = 2.55$. The last one is $3 \cdot \frac{49}{60} = 2.45$.`,
        'Find the ones that fail', raw`2.445 and $2.\overline4$ are too small. 2.55 is too large.`,
        'Subtract', raw`$$10 - 3 = 7$$`)),
      p('trig-mechanics', raw`The floors in the Acme Building where Jenny works are ten feet apart. When Jenny looks out her 1st floor window toward the top of the Math Tower 1200 feet above her height, she looks 60° up from horizontal. When Cheri looks out her window in the Acme Building, the top of the Math Tower is 30° up from horizontal. On what floor is Cheri?`, number('81', { units: ['st', 'st floor'] }), steps(
        'Find how far away the tower is', raw`$$\frac{1200}{\tan 60°} = 400\sqrt3$$`,
        'Find how far up Cheri looks', raw`$$400\sqrt3\tan 30° = 400$$`,
        'Find how high Cheri is', raw`$1200 - 400 = 800$ feet above Jenny, which is 80 floors. $$1 + 80 = 81$$`)),
    ],
    [
      p('sequences', raw`Calculate: $$(-19) + (-17) + (-15)$$ $$+ \cdots + 55 + 57 + 59$$`, number('800'), steps(
        'Count the terms', raw`$$\frac{59 + 19}{2} + 1 = 40$$`,
        'Use the average', raw`$$40\left(\frac{-19 + 59}{2}\right) = 40(20) = 800$$`)),
      p('counting', raw`If telephone numbers are 7 digits long with a first digit greater than or equal to 1, how many ascending telephone numbers are possible? Define an ascending telephone number to be one in which each digit after the first is greater than the preceding digit.`, number('36'), steps(
        'See what you pick', raw`All 7 digits are different, and they come from 1 to 9. Once you pick them, there is only one order.`,
        'Count the ways', raw`$$\binom97 = 36$$`)),
      p('counting', raw`In a game of darts, a throw can score any whole number from 1 to 20, two times any of those numbers, three times any of those numbers, 25 or 50. Find the number of positive integers less than or equal to 60 that cannot be a score on one throw in a game of darts.`, number('17'), steps(
        'Look at 21 to 40', raw`These need to be a multiple of 2 or 3, or 25. The ones that fail are 23, 29, 31, 35 and 37.`,
        'Look at 41 to 60', raw`These need to be a multiple of 3, or 50. The ones that fail are 41, 43, 44, 46, 47, 49, 52, 53, 55, 56, 58 and 59.`,
        'Add', raw`$$5 + 12 = 17$$`),
      review('wording', raw`It names four sets, $S_1$ to $S_4$, with set notation, and uses their union.`, 'It says the same rules in words.', 'The set notation is long and hard to read on a phone. The scores and the answer are the same.')),
    ],
    [
      p('exponents', raw`How many of the square roots of integers from 1 through 1000 are irrational?`, number('969'), steps(
        'Count the perfect squares', raw`$31^2 = 961$ and $32^2 = 1024$, so there are 31. Their square roots are rational.`,
        'Subtract', raw`$$1000 - 31 = 969$$`)),
      p('circles', raw`Circle $O$ is centered at $(10, 16)$. Circle $P$ is externally tangent to circle $O$. If the equation of Circle $P$ is $$x^2 + y^2 - 4x - 2y = 4$$ find the greatest value of the $y$-coordinate of any point on circle $O$.`, number('30'), steps(
        'Find circle P', raw`$$(x - 2)^2 + (y - 1)^2 = 9$$ The center is $(2, 1)$ and the radius is 3.`,
        'Find the distance between centers', raw`$$\sqrt{8^2 + 15^2} = 17$$`,
        'Find the radius of circle O', raw`The circles touch: $17 - 3 = 14$.`,
        'Go to the top of circle O', raw`$$16 + 14 = 30$$`)),
      p('circles', raw`A circular racing track surrounds exactly four acres of a grass lawn. Using the facts that there are 640 acres in a square mile and 5280 feet in a mile, determine the circumference of the inside of the track in feet.`, expression('264√(10π)'), steps(
        'Change to square feet', raw`$$\frac{4(5280)^2}{640} = 174240$$`,
        'Find the radius', raw`$$\pi r^2 = 174240 = 132^2(10)$$ $$r = 132\sqrt{\frac{10}{\pi}}$$`,
        'Find the circumference', raw`$$2\pi r = 264\pi\sqrt{\frac{10}{\pi}}$$ $$= 264\sqrt{10\pi}$$`)),
    ],
  ],
  relays: [
    [
      s('number-theory', multiple(8758), '9', 'A^2', '9^2', '81', multipleSteps(8758, 796, 2)),
      s('number-theory', fence('101 feet, 89 feet, 61 feet and 51 feet'), '33', 'X - B', '81 - 33', '48', fenceSteps(101, 89, 61, 51)),
      s('similarity', parallel(17, 15, 8, 16), '17', raw`\sqrt{X + C - 1}`, raw`\sqrt{48 + 17 - 1}`, '8', parallelSteps(17, 15, 8, 16), { figure: 's-2014-blue' }),
      s('polynomials', remainder(7), '2', raw`\frac{7X + 12}{D^2}`, raw`\frac{56 + 12}{4}`, '17', steps(
        'Use the remainder theorem', raw`Put in $x = 7$: $$2(343) - 15(49) + 9(7) - 12$$`,
        'Work it out', raw`$$686 - 735 + 63 - 12 = 2$$`)),
      s('probability', cards('clubs', 'tails'), '1/34', raw`\frac XE`, raw`17 \div \tfrac{1}{34}`, '578', steps(
        'Find the chance of two clubs', raw`$$\tfrac{13}{52} \cdot \tfrac{12}{51} = \tfrac{1}{17}$$`,
        'Flip the coin', raw`$$\tfrac{1}{17} \cdot \tfrac12 = \tfrac{1}{34}$$`)),
    ],
    [
      s('number-theory', multiple(4764), '10', 'A^2', '10^2', '100', multipleSteps(4764, 433, 1)),
      s('number-theory', fence('91 feet, 82 feet, 51 feet and 49 feet'), '30', 'X - B', '100 - 30', '70', fenceSteps(91, 82, 51, 49)),
      s('similarity', parallel(25, 24, 7, 14), '25', raw`\sqrt{X + C + 5}`, raw`\sqrt{70 + 25 + 5}`, '10', parallelSteps(25, 24, 7, 14), { figure: 's-2014-green' }),
      s('polynomials', remainder(6), '-66', raw`\frac{D - 4}{X}`, raw`\frac{-70}{10}`, '-7', steps(
        'Use the remainder theorem', raw`Put in $x = 6$: $$2(216) - 15(36) + 9(6) - 12$$`,
        'Work it out', raw`$$432 - 540 + 54 - 12 = -66$$`)),
      s('probability', cards('jacks', 'heads'), '1/442', raw`\frac{E^{-1} - 1}{X}`, raw`\frac{442 - 1}{-7}`, '-63', steps(
        'Find the chance of two jacks', raw`$$\tfrac{4}{52} \cdot \tfrac{3}{51} = \tfrac{1}{221}$$`,
        'Flip the coin', raw`$$\tfrac{1}{221} \cdot \tfrac12 = \tfrac{1}{442}$$`)),
    ],
    [
      s('counting', letters('Three', 'A, B, C, D, E, F'), '120', 'A - 50', '120 - 50', '70', steps(
        'Count the choices for each post', raw`6, then 5, then 4: $$6 \cdot 5 \cdot 4 = 120$$`)),
      s('ratio', manure(raw`7\frac25`, 37, 20), '10', raw`\frac XB`, raw`\frac{70}{10}`, '7', manureSteps('7.4', 37, 20, 100, 10)),
      s('similarity', apart(3, 4, 5), ['0.7', number('0.7')], raw`\frac XC`, raw`\frac{7}{0.7}`, '10', apartSteps(3, 5, '1.8', '2.5', '0.7')),
      s('polynomials', oneRoot(45, 20), '2/3', 'D^{-1}X', raw`\tfrac32(10)`, '15', oneRootSteps('5(3x - 2)^2', '3x = 2', raw`\tfrac23`), equals0(45, 20)),
      s('similarity', around(8, 15, 17), ['20\\tfrac{5}{17}', number('345/17')], 'EX + 2E', raw`17\left(\tfrac{345}{17}\right)`, '345', aroundSteps(8, 15, 17, raw`\tfrac{120}{17}`, raw`\tfrac{17}{2}`, raw`\tfrac{64}{17}`, raw`\tfrac{161}{34}`, raw`\tfrac{345}{17} = 20\tfrac{5}{17}`)),
    ],
    [
      s('counting', letters('Two', 'A, B, C, D, E, F, G'), '42', raw`\frac A2`, raw`\frac{42}{2}`, '21', steps(
        'Count the choices for each post', raw`7, then 6: $$7 \cdot 6 = 42$$`)),
      s('ratio', manure(raw`1\frac{5}{16}`, 35, 15), '20', 'BX', '20(21)', '420', manureSteps(raw`\tfrac{21}{16}`, 35, 15, 400, 20)),
      s('similarity', apart(6, 8, 10), ['1.4', number('1.4')], raw`\frac XC`, raw`\frac{420}{1.4}`, '300', apartSteps(6, 10, '3.6', '5', '1.4')),
      s('polynomials', oneRoot(25, 16), '4/5', 'D^{-1}X', raw`\tfrac54(300)`, '375', oneRootSteps('(5x - 4)^2', '5x = 4', raw`\tfrac45`), equals0(25, 16)),
      s('similarity', around(9, 12, 15), ['16\\tfrac45', number('84/5')], 'EX', raw`\tfrac{84}{5}(375)`, '6300', aroundSteps(9, 12, 15, '7.2', '7.5', '5.4', '2.1', raw`16.8 = 16\tfrac45`)),
    ],
  ],
  team: [
    [
      p('literal', raw`The Law of #16 Rubber Bands is $F = \frac{10}{23}(x - 7)$, where $F$ is the tension force in Newtons and $x$ is the number of centimeters of separation, where $7 \le x \le 38$. Find $x$ in centimeters if $F = 12$ Newtons.`, number('34.6', { units: ['centimeters', 'cm'] }), steps(
        'Put in 12', raw`$$12 = \tfrac{10}{23}(x - 7)$$`,
        'Solve', raw`$$x - 7 = 27.6$$ $$x = 34.6$$`)),
      p('counting', raw`If the operators (the ∘'s) in the expression $1 \circ 2 \circ 2$ are each replaced with any one of the four operators from the set $\{+, -, \times, \div\}$ and the expression is evaluated, how many different values are possible? (Examples: $1 + 2 - 2$, $1 + 2 + 2$)`, number('9'), steps(
        'Work out all 16', raw`$$\begin{array}{c|cccc} & +2 & -2 & \times 2 & \div 2 \\ \hline 1 + 2 & 5 & 1 & 5 & 2 \\ 1 - 2 & 1 & -3 & -3 & 0 \\ 1 \times 2 & 4 & 0 & 4 & 1 \\ 1 \div 2 & \frac52 & -\frac32 & 1 & \frac14 \end{array}$$ Multiply and divide before you add or subtract.`,
        'Count the different values', raw`$-3$, $-\frac32$, 0, $\frac14$, 1, 2, $\frac52$, 4 and 5. That is 9.`)),
      p('inequalities', raw`When the equation $2|x - 1| + |y| = 5$ is graphed, the result is a familiar geometric figure. What is the most restrictive name of this figure?`, { type: 'phrase', value: 'rhombus', also: ['a rhombus'], help: 'Type the name of the figure, like triangle.' }, steps(
        'Find the corners', raw`When $y = 0$, $x = -\frac32$ or $\frac72$. When $x = 1$, $y = 5$ or $-5$.`,
        'Look at the shape', raw`The four sides are the same length. One diagonal is 5 and the other is 10, so it is not a square. It is a **rhombus**.`)),
      p('statistics', raw`A data set contains ninety-five 86's, seventy-six 84's, fifty-seven 82's, thirty-eight 80's and nineteen 78's. What is the value of the single element that could be added to the data set to make its arithmetic mean equal to exactly 85?`, number('560'), steps(
        'Compare each one with 85', raw`$$\begin{aligned} & 95(1) + 76(-1) \\ & + 57(-3) + 38(-5) \\ & + 19(-7) = -475 \end{aligned}$$`,
        'Make up the difference', raw`The new number has to be 475 more than 85: $$85 + 475 = 560$$`)),
      p('polynomials', raw`Suppose $k$ has a value such that $x + 3$ is a factor of $$3x^4 + kx^3 - 2x^2 - 8x + 21$$ Find the value of the coefficient of $x$ in the quotient resulting from division of the fourth-degree expression by $x + 3$.`, number('-5'), steps(
        'Find k', raw`The value at $x = -3$ is 0: $$243 - 27k - 18 + 24 + 21 = 0$$ $$k = 10$$`,
        'Divide', raw`$$\begin{array}{r|rrrrr} -3 & 3 & 10 & -2 & -8 & 21 \\ & & -9 & -3 & 15 & -21 \\ \hline & 3 & 1 & -5 & 7 & 0 \end{array}$$`,
        'Read the coefficient of x', raw`The quotient is $3x^3 + x^2 - 5x + 7$, so it is **-5**.`)),
      p('ratio', raw`It takes 18 minutes to fill a wading pool using a hose with diameter $\frac12$ inch. Assuming the water flows at the same speed, how many minutes would it take to fill the same wading pool using a hose with diameter $\frac34$ inch?`, number('8', { units: ['minutes', 'min'] }), steps(
        'Compare the openings', raw`The diameters are in the ratio $2 : 3$, so the areas are in the ratio $4 : 9$.`,
        'Find the time', raw`More water means less time: $$18\left(\tfrac49\right) = 8$$`)),
      p('sequences', raw`Find the sum, $Q_1 + Q_2 + Q_3 + Q_4$, of the next term in each of the following sequences: $$97, 101, 103, 107, 109, 113, 115, Q_1$$ $$343, 512, 729, 1000, 1331, Q_2$$ $$1, 2, 3, 4, 5, 8, 7, Q_3$$ $$1, 1, 1, 2, 2, 4, 3, 4, 9, 4, 8, Q_4$$`, number('1879'), steps(
        'Find the first one', raw`It goes up by 4, then 2, then 4, then 2. Next is 4: $Q_1 = 119$.`,
        'Find the second one', raw`These are the cubes of 7, 8, 9, 10 and 11: $Q_2 = 12^3 = 1728$.`,
        'Find the third one', raw`Two patterns take turns: $1, 3, 5, 7$ and $2, 4, 8$. So $Q_3 = 16$.`,
        'Find the fourth one', raw`Three patterns take turns: $1, 2, 3, 4$ and $1, 2, 4, 8$ and $1, 4, 9$. So $Q_4 = 16$.`,
        'Add', raw`$$119 + 1728 + 16 + 16 = 1879$$`),
      review('wording', raw`The second sequence has 1313.`, raw`It has 1331.`, raw`The worked solution says these are cubes, and $11^3 = 1331$. Two digits were switched.`)),
      p('probability', raw`A game has 7 squares, numbered 0, 1, 2, 3, 4, 5 and 6, on which tokens can be placed. When a token is on square $N$, for $N = 1, 2, 3, 4, 5$, a single die is rolled. If the number rolled is greater than $N$, the token is moved to square $N + 1$. If the number rolled is less than or equal to $N$, the token is moved to square $N - 1$. If the token reaches square 6, the game ends and the token wins. If the token reaches square 0, the game ends and the token loses. Find the probability a token beginning the game on square 1 will ultimately win.`, number('5/13'), steps(
        'Start at square 3', raw`Up and down are equally likely there, and the rules are the same in both directions. So the chance to win from square 3 is $\frac12$.`,
        'Write equations', raw`Let $a$ and $b$ be the chances from squares 1 and 2: $$a = \tfrac56b$$ $$b = \tfrac46 \cdot \tfrac12 + \tfrac26a$$`,
        'Solve', raw`$$b = \tfrac13 + \tfrac13 \cdot \tfrac56b$$ $$\tfrac{13}{18}b = \tfrac13$$ $$b = \tfrac{6}{13}$$`,
        'Find a', raw`$$a = \tfrac56 \cdot \tfrac{6}{13} = \tfrac{5}{13}$$`)),
    ],
    [
      p('functions', raw`How many integers are NOT in the domain of $y = \dfrac{\sqrt{x^2 - 8}}{x + 8}$?`, number('6'), steps(
        'Look at the bottom', raw`$x = -8$ makes it 0.`,
        'Look at the root', raw`$x^2 - 8$ is negative for $-2$, $-1$, 0, 1 and 2.`,
        'Add', raw`$$1 + 5 = 6$$`)),
      p('number-theory', raw`Find the greatest prime factor of 2413, which equals $13^3 + 6^3$.`, number('127'), steps(
        'Use the sum of cubes', raw`$13 + 6 = 19$ is a factor: $$2413 = 19 \cdot 127$$`,
        'Check 127', raw`2, 3, 5, 7 and 11 don't go into it, and $13^2$ is more than 127. So 127 is prime.`)),
      p('sequences', raw`Jimmy attempts to count from 1 to 85. As he does so, Joy adds all the numbers Jimmy says. If Jimmy missed one number and Joy's total is 3602, what number did Jimmy skip?`, number('53'), steps(
        'Add all the numbers', raw`$$\frac{85(86)}{2} = 3655$$`,
        'Subtract', raw`$$3655 - 3602 = 53$$`)),
      p('ratio', raw`Suppose the orbital period is directly proportional to the $\frac23$ power of the orbital radius, $T = kR^{2/3}$. Moon A of Planet X has an orbital radius of 27 units and an orbital period of 12 days. Find the orbital period in days of Planet X's Moon B, which has an orbital radius of 216 units.`, number('48', { units: ['days'] }), steps(
        'Find k', raw`$$12 = k(27)^{2/3} = 9k$$ $$k = \tfrac43$$`,
        'Find the period of Moon B', raw`$$\tfrac43(216)^{2/3} = \tfrac43(36) = 48$$`),
      review('wording', raw`It says "According to Kepler's Law" the period goes with the $\frac23$ power of the radius.`, raw`It says "Suppose" and doesn't name Kepler.`, raw`Kepler's Law uses the $\frac32$ power. The problem only works out to 48 with $\frac23$, so the app keeps $\frac23$ and leaves out the name.`)),
      p('number-theory', raw`If $a$ and $b$ can be any integers, how many of the natural numbers in the set $\{1, 2, 3, 4, \ldots, 99, 100\}$ can be expressed in the form $8a + 5b$?`, number('100'), steps(
        'Make 1', raw`$$8(2) + 5(-3) = 1$$`,
        'Make any number', raw`For a number $n$, use $n$ times as many of each: $a = 2n$ and $b = -3n$. So all **100** can be made.`)),
      p('number-theory', raw`How many of the following nine cannot be evaluated as finite real numbers? $$\sqrt{2^7 + 20^2 - 23^2} \qquad \sin^{-1}(\tan 134°)$$ $$1 + \tfrac23 + \tfrac34 + \tfrac45 + \cdots \qquad 2^{-\infty}$$ $$\sqrt[5]{-243} \qquad \dfrac{\begin{vmatrix} 5 & 2 \\ 10 & 8 \end{vmatrix}}{\begin{vmatrix} 12 & 6 \\ 8 & 4 \end{vmatrix}}$$ $$|A^{-1}| \text{, if } A = \begin{bmatrix} -16 & 5 \\ -32 & 10 \end{bmatrix}$$ $$\log\left[\left(-\tfrac{1}{16}\right)^5\right] \qquad \sec^{-1}\left(\tfrac3\pi\right)$$`, number('7'), steps(
        'Find the two that work', raw`$2^{-\infty}$ is 0 and $\sqrt[5]{-243} = -3$.`,
        'Check the roots and sums', raw`$128 + 400 - 529 = -1$ has no real square root. The sum keeps adding numbers near 1, so it never ends.`,
        'Check the trig', raw`$\tan 134°$ is less than $-1$, and a sine can't be. $\frac3\pi$ is between 0 and 1, and a secant can't be.`,
        'Check the rest', raw`The bottom determinant is $48 - 48 = 0$. $A$ has determinant $-160 + 160 = 0$, so it has no inverse. The log is of a negative number.`,
        'Count', raw`$$9 - 2 = 7$$`)),
      p('coordinate', raw`The position of an object moving in the $xy$-coordinate plane as a function of time $(t)$ is given by the equations $x(t) = 2\cos t$ and $y(t) = 2\sin t$. If the distance from the object to a point $P$ in the $xy$-plane is given by the expression $\sqrt{5 + 4\sin t}$, find the coordinates of $P$.`, pair('0', '-1'), steps(
        'Write the distance', raw`With $P = (a, b)$, the distance squared is $$(2\cos t - a)^2 + (2\sin t - b)^2$$ $$= 4 + a^2 + b^2 - 4a\cos t - 4b\sin t$$`,
        'Match the parts', raw`There is no $\cos t$, so $a = 0$. $-4b = 4$, so $b = -1$.`,
        'Check', raw`$$4 + 0 + 1 = 5$$ So $P = (0, -1)$.`)),
      p('circles', raw`A 20 foot length of string of negligible thickness is wrapped around a 10 foot section of cylindrical pipe in a spiral pattern, always maintaining the same angle. If the string circles the pipe ten times between the two ends, what is the diameter of the pipe in feet?`, expression('√3/π'), steps(
        'Look at one turn', raw`It uses 2 feet of string and goes 1 foot along the pipe.`,
        'Unroll the pipe', raw`The string is the hypotenuse of a right triangle. One leg is 1 and the other is the circumference: $$\sqrt{2^2 - 1^2} = \sqrt3$$`,
        'Find the diameter', raw`$$\pi d = \sqrt3$$ $$d = \frac{\sqrt3}{\pi}$$`)),
    ],
  ],
});
