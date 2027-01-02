// The pre-made problems for Meet 3. written.js says what each part means.
import { raw, number, degrees, pair, points, expression, values, complex, steps } from '../meets/helpers.js';
import { sketch, arrow, ticks } from '../draw.js';
import { w } from './written-kit.js';

const rad = (d) => (d * Math.PI) / 180;

/** A zigzag of equal segments between two rays from A: AB = BC = CD = DE. */
const zigzag = (() => {
  const x = 21;
  const on = (r, up) => (up ? [r * Math.cos(rad(x)), r * Math.sin(rad(x))] : [r, 0]);
  const AD = 1 + 2 * Math.cos(rad(2 * x));
  const AC = 2 * Math.cos(rad(x));
  return sketch({
    scale: 105,
    alt: 'Two rays from A. B and D are on the upper ray, and C and E are on the lower ray. AB, BC, CD and DE are equal. Y is farther out on the upper ray.',
    points: {
      A: [0, 0, -14, 5], B: [...on(1, true), -4, -10], C: [...on(AC), 0, 22], D: [...on(AD, true), -4, -10],
      E: [...on(AC + 2 * Math.cos(rad(3 * x))), 0, 22], Y: [...on(AD + 0.6, true), 4, -10], Z: [AD + 0.7, 0],
    },
    draw: (at, to) => [...to('AY', 'AZ', 'BC', 'CD', 'DE'), ticks(at('A'), at('B')), ticks(at('B'), at('C')), ticks(at('C'), at('D')), ticks(at('D'), at('E'))],
  });
})();

/** Triangle MNP with MP drawn on to R, and PO parallel to MN. */
const bisector = sketch({
  scale: 9,
  alt: 'Triangle MNP. Side MP goes on past P to R. Ray PO is between PN and PR, and it is parallel to MN.',
  points: { M: [0, 0, -14, 12], P: [25, 0, 0, 22], R: [41, 0, 12, 12], N: [10.58, 20.42, -6, -10], O: [32.4, 14.29, 10, -6] },
  draw: (at, to) => [...to('MN', 'NP', 'MR', 'PO'), arrow(at('P'), at('O')), arrow(at('P'), at('R'))],
});

export default [
  w('probability', '3w1', 'cards', '1997-12', raw`Two cards are chosen at random from a deck of 52. What is the probability that one of them is an ace and the other is a face card? (The face cards are the jacks, queens and kings.) Express the answer as a fraction in lowest terms.`, number('8/221'), steps(
    'Count all the pairs', raw`Order doesn't matter, so divide by 2: $$\frac{52 \cdot 51}{2} = 1326$$`,
    'Count the pairs that work', raw`There are 4 aces. There are 3 face cards in each of the 4 suits, which is 12. Any ace can go with any face card: $$4 \cdot 12 = 48$$`,
    'Divide', raw`$$\tfrac{48}{1326} = \tfrac{8}{221}$$`,
    'Check one card at a time', raw`An ace and then a face card, or a face card and then an ace: $$2 \cdot \tfrac{4}{52} \cdot \tfrac{12}{51} = \tfrac{96}{2652} = \tfrac{8}{221}$$`)),
  w('probability', '3w2', 'other', '1995-12', raw`Let set $A$ contain 12, 15, 21, 30, 34, and 38. Set $P$ has the numbers of set $A$ that are greater than the mean of set $A$, and set $Q$ has the ones that are less than the mean of set $A$. Find the difference of the means of sets $P$ and $Q$.`, number('18'), steps(
    'Find the mean of set A', raw`$$12 + 15 + 21 + 30 + 34 + 38 = 150$$ $$150 \div 6 = 25$$`,
    'Find the mean of set P', raw`The numbers greater than 25 are 30, 34 and 38: $$\frac{30 + 34 + 38}{3} = 34$$`,
    'Find the mean of set Q', raw`The numbers less than 25 are 12, 15 and 21: $$\frac{12 + 15 + 21}{3} = 16$$`,
    'Subtract', raw`$$34 - 16 = 18$$`)),
  w('probability', '4w1', 'cards', '2004-12', raw`From an ordinary deck of 52 playing cards, Nora is dealt three cards. What is the probability that the 3 cards are all the same color? Express it in simplest form.`, number('4/17'), steps(
    'Let the first card be anything', raw`The first card sets the color. Half of the deck, 26 cards, is red and half is black.`,
    'Find the chance that the second card matches', raw`25 of that color are left, and 51 cards are left: $$\tfrac{25}{51}$$`,
    'Find the chance that the third card matches', raw`Now 24 of that color are left, out of 50 cards: $$\tfrac{24}{50}$$`,
    'Multiply', raw`$$\tfrac{25}{51} \cdot \tfrac{24}{50} = \tfrac{600}{2550} = \tfrac{4}{17}$$ You could also start with all red, $\tfrac{26}{52} \cdot \tfrac{25}{51} \cdot \tfrac{24}{50}$, and double it.`)),
  w('probability', '4w2', 'other', '1997-12', raw`A dart hits a round target at random. The target is made of concentric circles. The center circle is red, the next ring is blue, and the outside ring is white. If $P(\text{blue}) = 3P(\text{red})$ and $P(\text{white}) = 5P(\text{red})$, find the radius of the red circle in cm, if the area of the entire target is $144\pi$ cm².`, number('4', { units: ['cm'] }), steps(
    'Use one letter', raw`Let $P(\text{red}) = x$. The dart hits one of the three colors, so the probabilities add to 1: $$x + 3x + 5x = 1$$ $$x = \tfrac19$$`,
    'Find the red area', raw`The probability of a color is its part of the area: $$\tfrac19 \cdot 144\pi = 16\pi$$`,
    'Find the radius', raw`$$\pi r^2 = 16\pi$$ $$r = 4$$`,
    'Check', raw`The blue ring is $48\pi$ and the white ring is $80\pi$. $$16 + 48 + 80 = 144$$`)),
  w('probability', '5w1', 'cards', '2022-12', raw`Four people sitting around a table each have a standard 52-card deck of playing cards, with 13 cards in each of 4 different suits. Each person picks one card at random from their own deck and shows it. Find the probability that exactly three of the cards shown are from the same suit.`, number('3/16'), steps(
    'Count all the results', raw`Look only at the suits. Each person has 4 equally likely suits: $$4^4 = 256$$`,
    'Count the ones that work', raw`Choose the suit that is there three times: 4 ways. Choose which three people have it: 4 ways. The other person has one of the 3 other suits. $$4 \cdot 4 \cdot 3 = 48$$`,
    'Divide', raw`$$\tfrac{48}{256} = \tfrac{3}{16}$$`)),
  w('probability', '5w2', 'series', '2025-12', raw`Allie and Bobbie take turns rolling one fair six-sided die until one of them wins. Allie wins with a 5 or a 6 on Allie's own roll. Bobbie wins with an even number on Bobbie's own roll. If Allie rolls first, find the probability that Allie wins on Allie's third roll.`, number('1/27'), steps(
    'Find each chance', raw`Allie wins a roll with probability $\tfrac26 = \tfrac13$ and doesn't with probability $\tfrac23$. Bobbie wins with probability $\tfrac36 = \tfrac12$ and doesn't with probability $\tfrac12$.`,
    'See what has to happen', raw`Nobody wins in the first two rounds. In one round, both of them have to miss: $$\tfrac23 \cdot \tfrac12 = \tfrac13$$`,
    'Multiply', raw`Two rounds of misses, and then Allie wins: $$\tfrac13 \cdot \tfrac13 \cdot \tfrac13 = \tfrac{1}{27}$$`)),

  w('exponents', '3w1', 'primes', '2001-12', raw`If $2^{12} \cdot 5^9$ was multiplied out to produce a whole number, how many digits would the whole number have?`, number('10', { units: ['digits'] }), steps(
    'Make tens', raw`A 2 and a 5 make a 10. There are nine 5s, so use nine of the 2s: $$2^{12} \cdot 5^9 = 2^3 \cdot (2 \cdot 5)^9$$`,
    'Multiply', raw`$$2^3 \cdot 10^9 = 8 \cdot 10^9$$`,
    'Count the digits', raw`That is an 8 with 9 zeros after it: $$8{,}000{,}000{,}000$$ It has 10 digits.`)),
  w('exponents', '3w2', 'numbers', '1993-12-lines', raw`Simplify: $$\sqrt{12 - \cfrac{6}{5 - \cfrac{4}{3 - \frac53}}}$$`, number('3'), steps(
    'Start at the bottom', raw`$$3 - \tfrac53 = \tfrac43$$`,
    'Work up one level', raw`Dividing by $\tfrac43$ is multiplying by $\tfrac34$: $$4 \cdot \tfrac34 = 3$$ $$5 - 3 = 2$$`,
    'Work up again', raw`$$6 \div 2 = 3$$ $$12 - 3 = 9$$`,
    'Take the square root', raw`$$\sqrt9 = 3$$`)),
  w('exponents', '4w1', 'factor', '1989-12', raw`Find all real numbers $x$ so that $$9^x + 9^{x + 1} = 270$$`, number('3/2'), steps(
    'Split the bigger power', raw`Adding 1 to the exponent multiplies by 9: $$9^{x + 1} = 9 \cdot 9^x$$`,
    'Put them together', raw`One $9^x$ and nine more of them make ten: $$10 \cdot 9^x = 270$$ $$9^x = 27$$`,
    'Use the same base', raw`$$3^{2x} = 3^3$$ $$2x = 3$$ $$x = \tfrac32$$`,
    'Check', raw`$9^{3/2}$ is $3^3 = 27$, and $9^{5/2}$ is $3^5 = 243$. $$27 + 243 = 270$$`)),
  w('exponents', '4w2', 'bottom', '1999-12', raw`Express in simplest form: $$\frac{2^{\frac92} + 2^4 + 2^{\frac72} + 8}{1 + \sqrt2}$$`, number('24'), steps(
    'Split the half powers', raw`Half of an exponent is a square root: $$2^{\frac92} = 2^4\sqrt2 \qquad 2^{\frac72} = 2^3\sqrt2$$`,
    'Group the top', raw`$$2^4(\sqrt2 + 1) + 2^3(\sqrt2 + 1)$$ $$= (16 + 8)(\sqrt2 + 1)$$`,
    'Cancel', raw`$1 + \sqrt2$ is on the top and on the bottom, so it leaves 1: $$16 + 8 = 24$$`)),
  w('exponents', '5w1', 'nested', '2006-12', raw`What is the value of $$\sqrt{9 - 4\sqrt5} + \sqrt{9 + 4\sqrt5}$$ in simplest form?`, expression('2√5'), steps(
    'Call it x and square it', raw`$$x^2 = (9 - 4\sqrt5) + (9 + 4\sqrt5) + 2\sqrt{(9 - 4\sqrt5)(9 + 4\sqrt5)}$$`,
    'Work out the parts', raw`The first two parts add to 18. Under the last root there is a difference of squares: $$81 - 16 \cdot 5 = 1$$`,
    'Add', raw`$$x^2 = 18 + 2\sqrt1 = 20$$`,
    'Take the square root', raw`Both roots are positive, so $x$ is positive: $$x = \sqrt{20} = 2\sqrt5$$`,
    'Check', raw`The roots are $\sqrt5 - 2$ and $\sqrt5 + 2$. Square them to see it. They add to $2\sqrt5$.`)),
  w('exponents', '5w2', 'radeq', '1991-12', raw`Find the solution set within the real numbers for $x$ in the equation: $$\sqrt{x + 5} + \sqrt{2x - 1} = \frac{3x + 4}{\sqrt{2x - 1}}$$`, number('6'), steps(
    'Clear the fraction', raw`Multiply both sides by $\sqrt{2x - 1}$: $$\sqrt{x + 5}\sqrt{2x - 1} + 2x - 1 = 3x + 4$$`,
    'Get the roots alone', raw`$$\sqrt{(x + 5)(2x - 1)} = x + 5$$`,
    'Square both sides', raw`$$(x + 5)(2x - 1) = (x + 5)^2$$ $$(x + 5)(2x - 1 - x - 5) = 0$$ $$(x + 5)(x - 6) = 0$$ So $x = -5$ or $x = 6$.`,
    'Check both answers', raw`$x = -5$ makes $2x - 1$ equal to $-11$, and it can't be under a square root. For $x = 6$, both roots are $\sqrt{11}$. The left side is $2\sqrt{11}$, and the right side is $\tfrac{22}{\sqrt{11}} = 2\sqrt{11}$.`)),

  w('angles', '3w1', 'similar', '2005-12', raw`The side lengths of a triangle are 4 cm, 7 cm, and 10 cm. One of the side lengths of a similar triangle is 28 cm. What is the maximum number of centimeters possible in the perimeter of the second triangle?`, number('147', { units: ['cm', 'centimeters'] }), steps(
    'Choose the biggest scale', raw`The 28 could match any of the three sides. The scale is biggest when it matches the shortest side: $$28 \div 4 = 7$$`,
    'Find the first perimeter', raw`$$4 + 7 + 10 = 21$$`,
    'Multiply', raw`Perimeters grow with the same scale: $$21 \cdot 7 = 147$$`,
    'Check', raw`The sides are 28, 49 and 70, and $$28 + 49 + 70 = 147$$`)),
  w('angles', '3w2', 'diagonals', '1993-02-lines', raw`Ted drew a large circle and labeled 31 distinct points on it. He then connected pairs of these points in as many ways as he possibly could. He found that there were $31N$ segments. Find $N$.`, number('15'), steps(
    'Count the segments', raw`Each of the 31 points connects to the 30 others. That counts each segment from both ends, so divide by 2: $$\frac{31 \cdot 30}{2} = 465$$`,
    'Find N', raw`$$31N = 465$$ $$N = 15$$ You don't need to multiply it out. Half of 30 is 15.`)),
  w('angles', '4w1', 'quads', '2006-12', raw`The diagonals of convex quadrilateral $ABCD$, $\overline{AC}$ and $\overline{BD}$, meet at $X$. $\overline{AC} \perp \overline{BD}$, $AC = 21$, $AX = 6$, and $BX = DX = 8$. Find the perimeter of $ABCD$.`, number('54'), steps(
    'Find XC', raw`$$21 - 6 = 15$$`,
    'Find AB and AD', raw`The diagonals are perpendicular, so each side is the hypotenuse of a right triangle. $$AB = AD = \sqrt{6^2 + 8^2} = 10$$`,
    'Find BC and CD', raw`$$BC = CD = \sqrt{15^2 + 8^2} = 17$$`,
    'Add', raw`$$2(10) + 2(17) = 54$$`)),
  w('angles', '4w2', 'lines', '2015-12', raw`Transversals $h$ and $m$ cross the two parallel lines $j$ and $k$. One angle formed where $h$ and $j$ cross measures 110 degrees, and one angle formed where $m$ and $k$ cross measures 65 degrees. Find the greatest possible measure of the acute angle formed where $h$ and $m$ cross.`, degrees('45'), steps(
    'Find the acute angle that each line makes', raw`$h$ makes a 110° angle, so it also makes an angle of $180 - 110 = 70$ degrees with the parallel lines. $m$ makes 65°.`,
    'Lean them toward each other', raw`Then $h$, $m$ and a parallel line make a triangle with angles of 70° and 65°: $$180 - 70 - 65 = 45$$`,
    'Lean them the same way', raw`Then the angle between them is the difference: $$70 - 65 = 5$$`,
    'Pick the greater one', raw`45° is greater than 5°, and it is acute.`)),
  { ...w('angles', '5w1', 'isos', '1991-12', raw`In the figure, $AB = BC = CD = DE$ and $m\angle EDY = 84°$. Find $m\angle A$, in degrees.`, degrees('21'), steps(
    'Name the smallest angle', raw`Let $m\angle A = x$. $AB = BC$, so the angle at $C$ in triangle $ABC$ is $x$ too.`,
    'Move to triangle BCD', raw`Angle $CBD$ is an exterior angle of triangle $ABC$, so it equals the two far angles added together: $$x + x = 2x$$ $BC = CD$, so angle $CDB$ is also $2x$.`,
    'Move to triangle CDE', raw`Angle $DCE$ is an exterior angle of triangle $ACD$: $$x + 2x = 3x$$ $CD = DE$, so angle $CED$ is also $3x$.`,
    'Use the last angle', raw`Angle $EDY$ is an exterior angle of triangle $ADE$: $$x + 3x = 4x$$ $$4x = 84$$ $$x = 21$$`)), figure: zigzag },
  { ...w('angles', '5w2', 'bisect', '1988-12', raw`In the figure, $\overline{MN} \parallel \overrightarrow{PO}$, and $\overrightarrow{PO}$ bisects $\angle NPR$. $$\begin{aligned} MN &= x + 3 \\ MP &= \tfrac{3x}{4} + 10 \\ NP &= 2x - 15 \end{aligned}$$ Find the perimeter of $\triangle MNP$.`, number('73'), steps(
    'Use the parallel lines', raw`Angle $M$ and angle $OPR$ are corresponding angles, so they are equal. Angle $N$ and angle $NPO$ are alternate interior angles, so they are equal too.`,
    'Use the bisector', raw`Angle $NPO$ = angle $OPR$. So angle $M$ = angle $N$, and the sides across from them are equal: $$MP = NP$$`,
    'Solve', raw`$$\tfrac{3x}{4} + 10 = 2x - 15$$ $$25 = \tfrac{5x}{4}$$ $$x = 20$$`,
    'Add the sides', raw`$MN = 20 + 3 = 23$, $MP = 15 + 10 = 25$ and $NP = 40 - 15 = 25$. $$23 + 25 + 25 = 73$$`)), figure: bisector },

  w('complex', '3w1', 'quad', '1999-12', raw`Find all solutions for $x$, in $a + bi$ form, if $$x^2 - 4x - 6ix - 5 + 12i = 0$$`, complex('2 + 3i'), steps(
    'Look for a perfect square', raw`The $x$ terms together are $-2(2 + 3i)x$. So try $(x - (2 + 3i))^2$.`,
    'Check the last part', raw`$$(2 + 3i)^2 = 4 + 12i + 9i^2$$ $$= -5 + 12i$$ It matches.`,
    'Solve', raw`$$(x - (2 + 3i))^2 = 0$$ $$x = 2 + 3i$$ It is the only solution.`)),
  w('complex', '3w2', 'quad', '2025-12', raw`Given that $i = \sqrt{-1}$, solve the following equation for $x$: $(x + 3i)(x - 3i) = 4$.`, complex('√5i', '-√5i'), steps(
    'Multiply', raw`The $i$ terms cancel, and $-9i^2 = +9$: $$x^2 + 9 = 4$$`,
    'Solve for x²', raw`$$x^2 = 4 - 9 = -5$$`,
    'Take the square root', raw`$$x = \pm\sqrt{-5} = \pm\sqrt5i$$`,
    'Check', raw`$(\sqrt5i)^2 = -5$, and $-5 + 9 = 4$.`)),
  w('complex', '4w1', 'polys', '2001-12', raw`One root of the equation $9x^2 + kx + 10 = 0$ is $\frac{1 + 3i}{3}$. If $k$ is real, find $k$.`, number('-6'), steps(
    'Find the other root', raw`The coefficients are real, so the conjugate is a root too: $$\frac{1 - 3i}{3}$$`,
    'Add the roots', raw`$$\frac{1 + 3i}{3} + \frac{1 - 3i}{3} = \frac23$$`,
    'Use the sum', raw`In $ax^2 + bx + c = 0$, the roots add to $-\frac ba$: $$-\frac k9 = \frac23$$ $$k = -6$$`,
    'Check the product', raw`The roots multiply to $\frac{1 + 9}{9} = \frac{10}{9}$, and $\frac ca$ is $\frac{10}{9}$ too.`)),
  w('complex', '4w2', 'powers', '1988-12', raw`For what real values of $k$ will $(k + 2i)^4$ be a real number?`, values('0', '2', '-2'), steps(
    'Square it', raw`$$(k + 2i)^2 = k^2 + 4ki + 4i^2$$ $$= (k^2 - 4) + 4ki$$`,
    'Square it again, and look at the i part', raw`The $i$ part of $(A + Bi)^2$ is $2AB$: $$2(k^2 - 4)(4k)$$`,
    'Make it 0', raw`$$8k(k^2 - 4) = 0$$ $$8k(k - 2)(k + 2) = 0$$ $$k = 0, \; 2, \; -2$$`,
    'Check one', raw`For $k = 2$: $(2 + 2i)^2 = 8i$, and $(8i)^2 = -64$, which is real.`)),
  w('complex', '5w1', 'sqroots', '1993-12-lines', raw`Find the 4 roots of the equation $z^4 = -4$.`, complex('1 + i', '1 - i', '-1 + i', '-1 - i'), steps(
    'Take a square root', raw`$$z^2 = 2i \text{ or } z^2 = -2i$$ Both of them squared are $-4$.`,
    'Solve z² = 2i', raw`Let $z = a + bi$. Then $z^2 = a^2 - b^2 + 2abi$, so $$a^2 - b^2 = 0$$ $$2ab = 2$$ So $a = b$ and $a^2 = 1$. $$z = 1 + i \text{ or } z = -1 - i$$`,
    'Solve z² = −2i', raw`Now $2ab = -2$, so $a = -b$ and $a^2 = 1$: $$z = 1 - i \text{ or } z = -1 + i$$`,
    'Check', raw`$(1 + i)^2 = 2i$, and $(2i)^2 = -4$.`)),
  w('complex', '5w2', 'quad', '2000-12', raw`Find all ordered pairs $(x, y)$ which are solutions of the system of equations: $$\begin{cases} xy = 13 \\ x + y = 4 \end{cases}$$`, points([['2 + 3i', '2 - 3i'], ['2 - 3i', '2 + 3i']], { show: '(2 + 3i, 2 - 3i) and (2 - 3i, 2 + 3i)' }), steps(
    'Use y = 4 − x', raw`$$x(4 - x) = 13$$ $$x^2 - 4x + 13 = 0$$`,
    'Solve', raw`$$b^2 - 4ac = 16 - 52 = -36$$ $$x = \frac{4 \pm 6i}{2} = 2 \pm 3i$$`,
    'Find y', raw`Subtract each $x$ from 4: $$(2 + 3i, 2 - 3i)$$ $$(2 - 3i, 2 + 3i)$$`,
    'Check', raw`$$(2 + 3i)(2 - 3i) = 4 + 9 = 13$$`)),

  w('percent', '3w1', 'puzzle', '1996-12', raw`Find the sum of these two decimals as a fraction in lowest terms. $$0.1\overline6 + 0.\overline{45}$$`, number('41/66'), steps(
    'Change the first one', raw`Let $x = 0.1666\ldots$ Then $10x = 1.666\ldots$ and $100x = 16.666\ldots$ Subtract: $$90x = 15$$ $$x = \tfrac{15}{90} = \tfrac16$$`,
    'Change the second one', raw`Let $y = 0.4545\ldots$ Two digits repeat, so use $100y = 45.4545\ldots$ Subtract: $$99y = 45$$ $$y = \tfrac{45}{99} = \tfrac{5}{11}$$`,
    'Add', raw`$$\tfrac16 + \tfrac{5}{11} = \tfrac{11}{66} + \tfrac{30}{66} = \tfrac{41}{66}$$`)),
  w('percent', '3w2', 'changes', '2001-12', raw`Priya took a picture to a copy machine and had a copy made, not realizing that someone had left the machine set for an enlargement to 160 percent of the original size. What percent setting will Priya have to use on the copy machine to get, from the big copy, a picture with the original dimensions?`, number('62.5', { units: ['%', 'percent'], show: '62.5%' }), steps(
    'Write what happened', raw`The copy is 1.6 times as big as the original.`,
    'Undo it', raw`To undo “times 1.6”, divide by 1.6: $$1 \div 1.6 = 0.625$$ That is a setting of 62.5%.`,
    'Check', raw`$$1.6 \cdot 0.625 = 1$$ Taking 60% off is a mistake, because 60% of the big copy is more than 60% of the original.`)),
  w('percent', '4w1', 'rates', '1995-12', raw`Sam can read $1\frac12$ pages per minute, and spends 40 minutes each day reading. How many books with 240 pages each can Sam finish in 30 days?`, number('7', { units: ['books'] }), steps(
    'Find the pages in one day', raw`$$1.5 \cdot 40 = 60$$`,
    'Find the pages in 30 days', raw`$$60 \cdot 30 = 1800$$`,
    'Divide by the pages in a book', raw`$$1800 \div 240 = 7.5$$ The last book is only half done, so Sam finishes 7 books.`)),
  w('percent', '4w2', 'factors', '2011-12', raw`Percent is defined as the number of one-hundredths $\left(\frac{1}{100}\right)$. Only 9 unit fractions (meaning the numerator is 1) can be written as a whole-number percent, such as $\frac14$, which is 25%. How many unit fractions could be written as a whole-number percent if percent were defined as the number of one-ninetieths $\left(\frac{1}{90}\right)$?`, number('12'), steps(
    'See when it works', raw`$\frac{1}{n}$ is the same as $\frac{90 \div n}{90}$. So the new percent is $90 \div n$, and it is whole when $n$ divides 90.`,
    'Factor 90', raw`$$90 = 2 \cdot 3^2 \cdot 5$$`,
    'Count the divisors', raw`Add 1 to each exponent and multiply: $$2 \cdot 3 \cdot 2 = 12$$`,
    'Check with 100', raw`$100 = 2^2 \cdot 5^2$ has $3 \cdot 3 = 9$ divisors, which matches the 9 in the problem.`)),
  w('percent', '5w1', 'puzzle', '2016-12', raw`The product of two natural numbers is 16 more than their sum. Neither number is 1. Find the value of the larger of the two numbers.`, number('18'), steps(
    'Write an equation', raw`$$ab = a + b + 16$$`,
    'Move the letters to one side and add 1', raw`Adding 1 lets the left side factor: $$ab - a - b + 1 = 17$$ $$(a - 1)(b - 1) = 17$$`,
    'Use the prime', raw`17 is a prime, so the factors are 1 and 17: $$a - 1 = 1 \qquad b - 1 = 17$$ $$a = 2 \qquad b = 18$$`,
    'Check', raw`The product is $2 \cdot 18 = 36$. The sum is $2 + 18 = 20$. $$36 - 20 = 16$$`)),
  w('percent', '5w2', 'rates', '2007-12', raw`A snowplow clears a path 11 feet wide, moving at an average speed of $1\frac12$ miles per hour. How many acres does it clear in 2 hours? Hint: there are 5,280 feet in a mile and 43,560 square feet in an acre.`, number('4', { units: ['acres'] }), steps(
    'Find how far it goes', raw`$$1.5 \cdot 2 = 3 \text{ miles}$$`,
    'Change miles to feet', raw`$$3 \cdot 5280 = 15840$$`,
    'Find the area', raw`The path is a long rectangle: $$15840 \cdot 11 = 174240$$`,
    'Change square feet to acres', raw`$$174240 \div 43560 = 4$$`)),
];
