// December 2023, Meet 3. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
// Team question 4 is 100P/(100 − P). The answer sheet has 100/(100 − P), which is what to multiply the
// price by, not the percent to raise it. Team question 7 says how the places are picked, to match the sheet.
import { raw, number, expression, complex } from './helpers.js';

export default {
  id: '2023-12',
  meet: 3,
  date: 'December 2023',
  rounds: {
    probability: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Eleven chips with numbers 2, 3, 5, 6, 8, 10, 11, 12, 14, 18, 20 are placed in a bag. Chelsea draws one chip at random. What is the probability that she draws a chip with a multiple of three on it?`,
          answer: number('4/11'),
          steps: [
            { title: 'Count the multiples of 3', body: raw`They are 3, 6, 12 and 18. That is 4 of the 11 chips: $$\tfrac{4}{11}$$` },
          ],
        },
        {
          points: 4,
          text: raw`A bag has 4 green marbles, 3 blue marbles, 5 red marbles, and 6 yellow marbles in it. Two marbles are drawn from the bag one at a time without replacement. What is the probability that both marbles, selected at random, are the same color?`,
          answer: number('2/9'),
          steps: [
            { title: 'Count all the draws', body: raw`There are 18 marbles, then 17: $$18 \cdot 17 = 306$$` },
            { title: 'Count the matching draws', body: raw`Green, blue, red and yellow: $$4 \cdot 3 + 3 \cdot 2 + 5 \cdot 4 + 6 \cdot 5 = 68$$` },
            { title: 'Divide', body: raw`$$\tfrac{68}{306} = \tfrac29$$` },
          ],
        },
        {
          points: 5,
          text: raw`A person goes to a casino with \$128. He plays a game which is Double or Nothing, which means that he wins as much as he puts down or he loses all of what he puts down. He puts down half of what he has each time he plays. He plays the game three times and wins all three. He decides to continue and loses the next three and stops. How much money does he have left?`,
          answer: number('54', { units: ['dollars'], show: '$54' }),
          steps: [
            { title: 'See what each game does', body: raw`A win adds half of what he has, so it multiplies his money by $\frac32$. A loss multiplies it by $\frac12$.` },
            { title: 'Three wins', body: raw`$$128 \cdot \left(\tfrac32\right)^3 = 432$$` },
            { title: 'Three losses', body: raw`$$432 \cdot \left(\tfrac12\right)^3 = 54$$ He has \$54 left.` },
          ],
        },
      ],
    },
    exponents: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`The expression below is simplified into the form $x^a y^b$. What is the value of $a + b$? $$\left(\frac{xy^4}{x^{-3}y^7}\right)^3$$`,
          answer: number('3'),
          steps: [
            { title: 'Subtract exponents', body: raw`$$\frac{xy^4}{x^{-3}y^7} = x^{1 - (-3)}y^{4 - 7} = x^4y^{-3}$$` },
            { title: 'Cube it', body: raw`$$(x^4y^{-3})^3 = x^{12}y^{-9}$$` },
            { title: 'Add', body: raw`$$12 + (-9) = 3$$` },
          ],
        },
        {
          points: 4,
          text: raw`Simplify the following: $$\big((2^3 + 7^0)^{\frac32} + (27^{\frac13} - 36^{\frac12})^2\big)^{\frac12}$$`,
          answer: number('6'),
          steps: [
            { title: 'Work out the first part', body: raw`$$(8 + 1)^{\frac32} = (\sqrt9)^3 = 27$$` },
            { title: 'Work out the second part', body: raw`$$(3 - 6)^2 = 9$$` },
            { title: 'Add and take the root', body: raw`$$(27 + 9)^{\frac12} = \sqrt{36} = 6$$` },
          ],
        },
        {
          points: 5,
          text: raw`Solve for $x$: $$\frac{5^{12x + 1}}{3^{2x}} = \sqrt{\frac{15^{4x}}{9^{4x}}}$$`,
          answer: number('-1/10'),
          steps: [
            { title: 'Simplify under the root', body: raw`$\frac{15}{9} = \frac53$, so the right side is $$\sqrt{\left(\tfrac53\right)^{4x}} = \frac{5^{2x}}{3^{2x}}$$` },
            { title: 'Match the tops', body: raw`Both sides have $3^{2x}$ on the bottom, so $$5^{12x + 1} = 5^{2x}$$` },
            { title: 'Solve', body: raw`$$12x + 1 = 2x$$ $$x = -\tfrac{1}{10}$$` },
          ],
        },
      ],
    },
    angles: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Lines $LN$ and $EP$ intersect at $A$, as shown. $m\angle LAE = (3y + 4)°$, $m\angle NAP = (x - 5)°$, and $m\angle LAP = (2x + 50)°$. Find the value of $y$.`,
          figure: 'crossing-lines',
          answer: number('12'),
          steps: [
            { title: 'Find x', body: raw`Angles $LAP$ and $NAP$ make a straight line: $$(2x + 50) + (x - 5) = 180$$ $$3x + 45 = 180$$ $$x = 45$$` },
            { title: 'Find angle NAP', body: raw`$$45 - 5 = 40$$` },
            { title: 'Use vertical angles', body: raw`Angle $LAE$ is vertical to angle $NAP$, so they are equal: $$3y + 4 = 40$$ $$y = 12$$` },
          ],
        },
        {
          points: 4,
          text: raw`Lines $AB$ and $CD$ are parallel. What is the value of $x$?`,
          figure: 'zigzag',
          answer: number('5'),
          steps: [
            { title: 'Draw a third parallel line', body: raw`Draw it through the corner in the middle. It splits that angle in two. By alternate interior angles, the top part equals $2x + 25$ and the bottom part equals 40.`, figure: 'zigzag-solved' },
            { title: 'Solve', body: raw`$$(2x + 25) + 40 = x + 70$$ $$x = 5$$` },
          ],
        },
        {
          points: 5,
          text: raw`Two regular polygons have an interior angle difference of 20°. The exterior angle of one is 3 times the exterior angle of the other. How many sides does the polygon with more sides have?`,
          answer: number('36', { units: ['sides'] }),
          steps: [
            { title: 'Compare exterior angles', body: raw`An exterior angle is 180 minus the interior angle, so the exterior angles differ by 20° too.` },
            { title: 'Solve', body: raw`Let the smaller one be $e$. The other is $3e$: $$3e - e = 20$$ $$e = 10$$` },
            { title: 'Find the sides', body: raw`The polygon with more sides has the smaller exterior angle: $$360 \div 10 = 36$$` },
          ],
        },
      ],
    },
    complex: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`If $(3 - i)(2 + 9i) = a + bi$, find the value of $a + b$.`,
          answer: number('40'),
          steps: [
            { title: 'Multiply', body: raw`$$6 + 27i - 2i - 9i^2$$` },
            { title: 'Use i² = −1', body: raw`$$6 + 25i + 9 = 15 + 25i$$` },
            { title: 'Add', body: raw`$$15 + 25 = 40$$` },
          ],
        },
        {
          points: 4,
          text: raw`If $\bar z$ is the complex conjugate of $z$, find the value of $z \cdot \bar z - z^2$, if $z = 4 - 3i$.`,
          answer: complex('18 + 24i'),
          steps: [
            { title: 'Multiply by the conjugate', body: raw`$$(4 - 3i)(4 + 3i) = 16 + 9 = 25$$` },
            { title: 'Square z', body: raw`$$(4 - 3i)^2 = 16 - 24i - 9 = 7 - 24i$$` },
            { title: 'Subtract', body: raw`$$25 - (7 - 24i) = 18 + 24i$$` },
          ],
        },
        {
          points: 5,
          text: raw`If $-3 + 2i$ is a root of the equation $x^2 + bx + c = 0$, where $b$ and $c$ are real numbers, find the value of $bc$.`,
          answer: number('78'),
          steps: [
            { title: 'Find the other root', body: raw`With real coefficients, the conjugate $-3 - 2i$ is a root too.` },
            { title: 'Use the sum and product', body: raw`The roots add to $-6$, so $b = 6$. They multiply to $9 + 4 = 13$, so $c = 13$.` },
            { title: 'Multiply', body: raw`$$6 \cdot 13 = 78$$` },
          ],
        },
      ],
    },
    percent: {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`5 is 20% of what number?`,
          answer: number('25'),
          steps: [
            { title: 'Write an equation', body: raw`$$5 = 0.2n$$` },
            { title: 'Divide', body: raw`$$n = 5 \div 0.2 = 25$$` },
          ],
        },
        {
          points: 4,
          text: raw`Among the 500 spectators at a basketball game, 30% were not students. Among the students, 30% were sophomores. Among the sophomores, 60% wore glasses. How many of the sophomore spectators at the game did not wear glasses?`,
          answer: number('42'),
          steps: [
            { title: 'Find the students', body: raw`70% were students: $$0.7(500) = 350$$` },
            { title: 'Find the sophomores', body: raw`$$0.3(350) = 105$$` },
            { title: 'Find those without glasses', body: raw`40% did not wear glasses: $$0.4(105) = 42$$` },
          ],
        },
        {
          points: 5,
          text: raw`Below are the first 4 rows in a pattern. What is the sum of the numbers in the 21st row? $$\begin{array}{c} 1 \\ 3 \quad 5 \\ 7 \quad 9 \quad 11 \\ 13 \quad 15 \quad 17 \quad 19 \end{array}$$`,
          answer: number('9261'),
          steps: [
            { title: 'Add the first rows', body: raw`The sums are 1, 8, 27 and 64. These are $1^3$, $2^3$, $3^3$ and $4^3$.` },
            { title: 'See why', body: raw`Row $n$ has $n$ numbers, and the middle of the row is $n^2$. So the sum is $n \cdot n^2 = n^3$.` },
            { title: 'Use row 21', body: raw`$$21^3 = 9261$$` },
          ],
        },
      ],
    },
    team: {
      calculators: true,
      problems: [
        {
          points: 3,
          category: 'angles',
          text: raw`If each exterior angle of a regular polygon measures $1\frac23$ degrees, how many sides does the polygon have?`,
          answer: number('216', { units: ['sides'] }),
          steps: [
            { title: 'Divide 360 by the angle', body: raw`$$360 \div \tfrac53 = 360 \cdot \tfrac35 = 216$$` },
          ],
        },
        {
          points: 3,
          category: 'angles',
          text: raw`A regular 23-gon has how many more diagonals than sides?`,
          answer: number('207'),
          steps: [
            { title: 'Count the diagonals', body: raw`$$\frac{23(23 - 3)}{2} = 230$$` },
            { title: 'Subtract the sides', body: raw`$$230 - 23 = 207$$` },
          ],
        },
        {
          points: 3,
          category: 'complex',
          text: raw`Find the value of $a + b$, if $(i + 1)^8 = a + bi$.`,
          answer: number('16'),
          steps: [
            { title: 'Square three times', body: raw`$$(i + 1)^2 = i^2 + 2i + 1 = 2i$$ $$(2i)^2 = -4$$ $$(-4)^2 = 16$$` },
            { title: 'Add', body: raw`$a = 16$ and $b = 0$, so the sum is 16.` },
          ],
        },
        {
          points: 4,
          review: {
            kind: 'answer',
            pdf: raw`The answer sheet says $\frac{100}{100 - P}$.`,
            app: raw`The answer is $\frac{100P}{100 - P}$.`,
            why: raw`The sheet gives the number to multiply the price by, not the percent to raise it. Try $P = 20$: a price of 100 drops to 80, and it takes a 25% raise to get back. The app gives 25, and the sheet gives 1.25.`,
          },
          category: 'percent',
          text: raw`The price of a kitchen mixer is reduced by $P$ percent. By what percent must the new price be raised in order to return to the original price? Give your answer in terms of $P$.`,
          answer: expression('100P/(100 - P)', { units: ['%', 'percent'] }),
          steps: [
            { title: 'Start with a price of $100', body: raw`After the cut, the price is $100 - P$ dollars. It has to go up by $P$ dollars to get back to 100.` },
            { title: 'Write that as a percent', body: raw`Compare the increase with the new price: $$\frac{P}{100 - P} \cdot 100 = \frac{100P}{100 - P}$$` },
            { title: 'Check with a number', body: raw`If $P = 20$, the price drops to 80 dollars. The formula gives $\frac{2000}{80} = 25$ percent, and $80(1.25) = 100$. The meet’s answer sheet has $\frac{100}{100 - P}$. That is the number to multiply the price by, not the percent.` },
          ],
        },
        {
          points: 4,
          category: 'exponents',
          text: raw`$$3^{-x}(9^{2x^2}(27^{-7x}(243^{-\frac25}))) = 3^M$$ Find $M$ in terms of $x$.`,
          answer: expression('4x² - 22x - 2'),
          steps: [
            { title: 'Write each part as a power of 3', body: raw`$$9^{2x^2} = 3^{4x^2}$$ $$27^{-7x} = 3^{-21x}$$ $$243^{-\frac25} = (3^5)^{-\frac25} = 3^{-2}$$` },
            { title: 'Add the exponents', body: raw`$$M = -x + 4x^2 - 21x - 2$$ $$M = 4x^2 - 22x - 2$$` },
          ],
        },
        {
          points: 4,
          category: 'polynomials',
          text: raw`For the equation $$4x^4 + 2x^3 + 6x^2 - 7x - 5 = 0$$ let $A$ = the sum of the imaginary roots and let $B$ = the sum of the rational roots. Find $A - B$.`,
          answer: number('-3/2'),
          steps: [
            { title: 'Find the rational roots', body: raw`$x = 1$ gives $4 + 2 + 6 - 7 - 5 = 0$. Divide by $x - 1$: $$4x^3 + 6x^2 + 12x + 5$$ $x = -\frac12$ makes this 0. Divide by $2x + 1$: $$2x^2 + 2x + 5$$` },
            { title: 'Add each kind', body: raw`$B = 1 - \frac12 = \frac12$. The last quadratic has $2^2 - 4(2)(5) < 0$, so its roots are imaginary. They add to $-\frac22$, so $A = -1$.` },
            { title: 'Subtract', body: raw`$$A - B = -1 - \tfrac12 = -\tfrac32$$` },
          ],
        },
        {
          points: 5,
          review: {
            kind: 'wording',
            pdf: raw`It does not say how the places are picked.`,
            app: raw`The question says that each time they pick at random from the places that still fit the plan.`,
            why: raw`The chance depends on how they pick. This is the way that gives 3/1100, the answer on the sheet.`,
          },
          category: 'probability',
          text: raw`There are 3 Asian restaurants, 3 coffee shops, 2 fast food restaurants and 3 fancy restaurants that the Daleys go to near their home. In the next four weeks, they intend to go to 2 places per week, but not to the same place twice during that four week period. They have decided to go to 1 fast food, 3 coffee shops, 2 Asian restaurants and 2 fancy restaurants. Each time, they pick at random from the places that still fit this plan. What is the probability that they go to 2 Asian restaurants, 1 fast food, 2 fancy restaurants and 3 coffee shops in this order?`,
          answer: number('3/1100'),
          steps: [
            { title: 'Pick 2 Asian restaurants', body: raw`All 11 places fit at first, and then 10 are left: $$\tfrac{3}{11} \cdot \tfrac{2}{10} = \tfrac{3}{55}$$` },
            { title: 'Pick 1 fast food', body: raw`The Asian part of the plan is done. That leaves 8 places, and 2 are fast food: $$\tfrac28 = \tfrac14$$` },
            { title: 'Pick 2 fancy restaurants', body: raw`Now only 3 coffee shops and 3 fancy restaurants fit: $$\tfrac36 \cdot \tfrac25 = \tfrac15$$` },
            { title: 'Finish and multiply', body: raw`Only coffee shops are left, so the rest is certain. $$\tfrac{3}{55} \cdot \tfrac14 \cdot \tfrac15 = \tfrac{3}{1100}$$` },
          ],
        },
        {
          points: 5,
          category: 'probability',
          text: raw`All possible diagonals are drawn in a regular icosagon (20-sided polygon). Two of these diagonals are selected at random. Find the probability that the two selected have a common endpoint.`,
          answer: number('32/169'),
          steps: [
            { title: 'Count the diagonals', body: raw`$$\frac{20 \cdot 17}{2} = 170$$ So there are $\binom{170}{2} = 14{,}365$ pairs.` },
            { title: 'Count pairs that share an endpoint', body: raw`Each of the 20 corners has 17 diagonals: $$20 \cdot \binom{17}{2} = 20 \cdot 136 = 2720$$` },
            { title: 'Divide', body: raw`$$\frac{2720}{14{,}365} = \frac{32}{169} \approx 0.1893$$` },
          ],
        },
        {
          points: 5,
          category: 'angles',
          text: raw`In a convex polygon, the degree measures of the interior angles form an arithmetic progression. If the smallest angle is 159° and the largest is 177°, how many sides does the polygon have?`,
          answer: number('30', { units: ['sides'] }),
          steps: [
            { title: 'Find the average angle', body: raw`In an arithmetic progression, the average is halfway between the ends: $$\frac{159 + 177}{2} = 168$$` },
            { title: 'Write the sum two ways', body: raw`$$168n = 180(n - 2)$$` },
            { title: 'Solve', body: raw`$$360 = 12n$$ $$n = 30$$` },
          ],
        },
      ],
    },
  },
};
