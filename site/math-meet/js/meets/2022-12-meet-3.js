// December 2022, Meet 3. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
import { raw, number, complex } from './helpers.js';

export default {
  id: '2022-12',
  meet: 3,
  date: 'December 2022',
  rounds: {
    probability: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Three people each flip a coin. Each coin has a head on one side and a tail on the other. What is the probability there is exactly 1 flip of tails?`,
          answer: number('3/8'),
          steps: [
            { title: 'Count all the results', body: raw`Each coin can land 2 ways: $$2 \cdot 2 \cdot 2 = 8$$` },
            { title: 'Count the ones with 1 tail', body: raw`They are THH, HTH and HHT. The probability is $\frac38$.` },
          ],
        },
        {
          points: 4,
          text: raw`It rains 40% of the days at random in a cross-country runner’s hometown. Find the probability that at least 4 of the next 5 days will be rain-free, so she can run rain-free outside.`,
          answer: number('1053/3125'),
          steps: [
            { title: 'Find one day’s probability', body: raw`A day is rain-free with probability $60\% = \frac35$, and has rain with probability $\frac25$.` },
            { title: 'Exactly 4 rain-free days', body: raw`Any of the 5 days could be the rainy one: $$5 \left(\tfrac35\right)^4 \left(\tfrac25\right) = \tfrac{810}{3125}$$` },
            { title: 'All 5 rain-free days', body: raw`$$\left(\tfrac35\right)^5 = \tfrac{243}{3125}$$` },
            { title: 'Add', body: raw`$$\tfrac{810}{3125} + \tfrac{243}{3125} = \tfrac{1053}{3125}$$` },
          ],
        },
        {
          points: 5,
          text: raw`Four people sitting around a table each have a standard 52-card deck of playing cards, with 13 cards in each of 4 different suits. Each person picks one card at random from his/her deck and shows it. Find the probability that two of the cards shown are from one suit and the other two cards are from another suit, with no cards shown representing the other two suits.`,
          answer: number('9/64'),
          steps: [
            { title: 'Count all the results', body: raw`Each person shows one of 4 suits: $$4^4 = 256$$` },
            { title: 'Pick the two suits', body: raw`$$\binom42 = 6$$` },
            { title: 'Pick who shows which suit', body: raw`Choose the 2 people with the first suit: $$\binom42 = 6$$` },
            { title: 'Divide', body: raw`$$\frac{6 \cdot 6}{256} = \frac{9}{64}$$` },
          ],
        },
      ],
    },
    exponents: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`When fully simplified, $\sqrt{\sqrt{37^2 - 35^2}}$ will equal $A\sqrt B$, where $A$ and $B$ are positive integers and $\sqrt B$ is completely simplified. Find $A^B$.`,
          answer: number('8'),
          steps: [
            { title: 'Subtract the squares', body: raw`$$37^2 - 35^2 = (37 - 35)(37 + 35)$$ $$= 2 \cdot 72 = 144$$` },
            { title: 'Take the roots', body: raw`$$\sqrt{\sqrt{144}} = \sqrt{12} = 2\sqrt3$$` },
            { title: 'Find the power', body: raw`$A = 2$ and $B = 3$: $$2^3 = 8$$` },
          ],
        },
        {
          points: 4,
          text: raw`What is the largest value of $n$ so that $\sqrt[n]{64 \cdot 27 \cdot 216}$ will be an integer?`,
          answer: number('3'),
          steps: [
            { title: 'Write it with primes', body: raw`$$2^6 \cdot 3^3 \cdot (2^3 \cdot 3^3) = 2^9 \cdot 3^6$$` },
            { title: 'Find the largest n', body: raw`$n$ has to go into both exponents, 9 and 6. The largest number that does is **3**. The root is $2^3 \cdot 3^2 = 72$.` },
          ],
        },
        {
          points: 5,
          text: raw`Rank the following in order from least to greatest. Write the five letters (A, B, C, D and E) in appropriate order for your answer. $$A = \left(\tfrac25\right)^{-2} \qquad B = \sqrt{289} - \sqrt{121}$$ $$C = \left(\tfrac{6}{11}\right)^{-3} \qquad D = \sqrt[4]{1297}$$ $$E = \left(\frac{343}{16\sqrt2}\right)^{2/3}$$`,
          answer: { type: 'order', value: 'BDECA' },
          steps: [
            { title: 'Find A, B and C', body: raw`$$A = \left(\tfrac52\right)^2 = 6.25$$ $$B = 17 - 11 = 6$$ $$C = \left(\tfrac{11}{6}\right)^3 = \tfrac{1331}{216} \approx 6.16$$` },
            { title: 'Estimate D', body: raw`$6^4 = 1296$, so $\sqrt[4]{1297}$ is just a little more than 6.` },
            { title: 'Find E', body: raw`$343 = 7^3$ and $16\sqrt2 = 2^{9/2}$: $$E = \frac{7^2}{2^3} = \frac{49}{8} = 6.125$$` },
            { title: 'Put them in order', body: raw`6, then a little over 6, 6.125, 6.16 and 6.25: **B, D, E, C, A**.` },
          ],
        },
      ],
    },
    angles: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`In the drawing, lines $L$ and $M$ are parallel, line $AB$ makes an acute angle of 50° with line $M$, and angle $ABC$ measures 70°. Find the degree measure of angle $BDE$.`,
          figure: 'cut-triangle',
          answer: number('120', { units: ['degrees', '°'] }),
          steps: [
            { title: 'Find the angle at A', body: raw`The angle inside triangle $ABD$ at $A$ is vertical to the 50° angle, so it is 50° too.`, figure: 'cut-triangle-solved' },
            { title: 'Use the exterior angle', body: raw`Angle $BDE$ is an exterior angle of the triangle, so it is the sum of the angles at $A$ and $B$: $$50 + 70 = 120$$` },
          ],
        },
        {
          points: 4,
          text: raw`Nonagon $ABCDEFGHI$ is drawn by removing side $\overline{AH}$ from regular octagon $ABCDEFGH$, placing $I$ at the center of the octagon, and then drawing sides $\overline{AI}$ and $\overline{HI}$, as shown. How many diagonals can be drawn in the nonagon that are entirely inside the interior of the nonagon as they connect from one vertex to another?`,
          figure: 'notched-octagon',
          answer: number('17', { units: ['diagonals'] }),
          steps: [
            { title: 'Know what to leave out', body: raw`The diagonals $AE$, $BF$, $CG$ and $DH$ pass through $I$, which is on the edge of the nonagon. Any that cross the notch $AIH$ go outside. Those don’t count.` },
            { title: 'List the rest', body: raw`From $A$: $AC$, $AD$. From $B$: $BD$, $BE$, $BI$. From $C$: $CE$, $CF$, $CI$. From $D$: $DF$, $DG$, $DI$. From $E$: $EG$, $EH$, $EI$. From $F$: $FH$, $FI$. From $G$: $GI$.`, figure: 'notched-octagon-solved' },
            { title: 'Add', body: raw`$$2 + 3 + 3 + 3 + 3 + 2 + 1 = 17$$` },
          ],
        },
        {
          points: 5,
          text: raw`If 1080 diagonals can be drawn in regular polygon $P$, find the absolute value of the difference between the measure of an interior angle of $P$ and an exterior angle of $P$.`,
          answer: number('165', { units: ['degrees', '°'] }),
          steps: [
            { title: 'Find the number of sides', body: raw`$$\frac{n(n - 3)}{2} = 1080$$ $$n(n - 3) = 2160 = 48 \cdot 45$$ So $n = 48$.` },
            { title: 'Find the angles', body: raw`The exterior angle is $360 \div 48 = 7.5$ degrees. The interior angle is $180 - 7.5 = 172.5$ degrees.` },
            { title: 'Subtract', body: raw`$$172.5 - 7.5 = 165$$` },
          ],
        },
      ],
    },
    complex: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Simplify: $$\frac{1 - i}{1 + i}$$`,
          answer: complex('-i'),
          steps: [
            { title: 'Multiply by the conjugate', body: raw`$$\frac{1 - i}{1 + i} \cdot \frac{1 - i}{1 - i} = \frac{1 - 2i + i^2}{1 - i^2}$$` },
            { title: 'Use i² = −1', body: raw`$$\frac{1 - 2i - 1}{1 + 1} = \frac{-2i}{2} = -i$$` },
          ],
        },
        {
          points: 4,
          text: raw`Find all values of $x$ satisfying $x^2 - 4ix + 5 = 0$.`,
          answer: complex('5i', '-i'),
          steps: [
            { title: 'Complete the square', body: raw`Half of $-4i$ is $-2i$, and $(-2i)^2 = -4$. Add $-4$ to both sides: $$x^2 - 4ix - 4 = -5 - 4$$ $$(x - 2i)^2 = -9$$` },
            { title: 'Take square roots', body: raw`$$x - 2i = \pm 3i$$ $$x = 5i \text{ or } x = -i$$` },
            { title: 'Check with the sum and product', body: raw`The roots add to $4i$, and $5i(-i) = -5i^2 = 5$. Both match the equation.` },
          ],
        },
        {
          points: 5,
          text: raw`In writing an exam question, the teacher wants the answer to be a polynomial of the form $$x^5 + ax^4 + bx^3 + cx^2 + dx + e$$ where $a$, $b$, $c$, $d$ and $e$ are integers. If it is specified in the question that $(2 - 3i)$, $(1 + i)$ and $5$ are all to be roots of the polynomial, find the value of $a$.`,
          answer: number('-11'),
          steps: [
            { title: 'Find the other roots', body: raw`With real coefficients, complex roots come in conjugate pairs. So $2 + 3i$ and $1 - i$ are roots too.` },
            { title: 'Add the roots', body: raw`The $i$ parts cancel in each pair: $$4 + 2 + 5 = 11$$` },
            { title: 'Find a', body: raw`The coefficient of $x^4$ is the opposite of the sum of the roots, so $a = -11$.` },
          ],
        },
      ],
    },
    percent: {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`If 1024 is increased by $12\frac12$% and the resulting number is increased by $12\frac12$% and this resulting number is also increased by $12\frac12$%, what is the result?`,
          answer: number('1458'),
          steps: [
            { title: 'Write the percent as a fraction', body: raw`$12\frac12\% = \frac18$, so each increase multiplies by $\frac98$.` },
            { title: 'Multiply three times', body: raw`$$1024 \cdot \left(\tfrac98\right)^3 = 1024 \cdot \tfrac{729}{512} = 1458$$` },
          ],
        },
        {
          points: 4,
          text: raw`A benefit payment is tied to the Consumer Price Index (CPI), as measured at the end of each year. Specifically, if the CPI at the end of year $X$ increases by $P$ percent over the CPI at the end of the previous year, the benefit increases by $\frac45 P$ percent for year $X + 1$. If the CPI at the end of year $Y$ is 143 and the CPI at the end of year $Y + 1$ is 150, by what percent does the benefit increase in year $Y + 2$?`,
          answer: number('560/143', { units: ['%', 'percent'], show: '3 131/143%' }),
          steps: [
            { title: 'Find the percent increase in the CPI', body: raw`$$P = \frac{150 - 143}{143} \cdot 100 = \frac{700}{143}$$` },
            { title: 'Take four fifths of it', body: raw`$$\tfrac45 \cdot \tfrac{700}{143} = \tfrac{560}{143} \approx 3.9161$$ The benefit increases by about 3.9161%.` },
          ],
        },
        {
          points: 5,
          text: raw`After the first 9 quizzes of the school term, Elmer has scored a total of 684 points. There are 3 quizzes remaining in the term. By what minimum percent must Elmer outscore his average, from the first 9 quizzes, through his final 3 quizzes to improve his quiz average to 80 for the entire term? Assume his final grade is rounded to the nearest whole number.`,
          answer: number('350/19', { units: ['%', 'percent'], show: '18 8/19%' }),
          steps: [
            { title: 'Find the average he needs', body: raw`A grade of 79.5 rounds up to 80. For 12 quizzes that is $$12 \cdot 79.5 = 954 \text{ points}$$` },
            { title: 'Find the last 3 quizzes', body: raw`$$954 - 684 = 270$$ $$270 \div 3 = 90$$ He must average 90.` },
            { title: 'Compare with his first average', body: raw`$684 \div 9 = 76$, and 90 is 14 more: $$\tfrac{14}{76} = \tfrac{7}{38} \approx 0.184211$$ That is $18\frac{8}{19}$%.` },
          ],
        },
      ],
    },
    team: {
      calculators: true,
      problems: [
        {
          points: 3,
          category: 'percent',
          text: raw`On a recent quiz Ned’s score was 20% higher than Mary’s score and Laura’s score was 20% lower than Mary’s score. By what percent was Ned’s score higher than Laura’s score?`,
          answer: number('50', { units: ['%', 'percent'], show: '50%' }),
          steps: [
            { title: 'Write the scores', body: raw`Let Mary’s score be $M$. Ned has $1.2M$ and Laura has $0.8M$.` },
            { title: 'Compare', body: raw`$$\frac{1.2M}{0.8M} = 1.5$$ Ned’s score is 50% higher.` },
          ],
        },
        {
          points: 3,
          category: 'percent',
          text: raw`Find the sum of all two-digit numbers, such that reversing the digits results in another two-digit number that is 75% larger than the original.`,
          answer: number('120'),
          steps: [
            { title: 'Write an equation', body: raw`Let the number be $10t + u$. $$1.75(10t + u) = 10u + t$$` },
            { title: 'Simplify', body: raw`$$16.5t = 8.25u$$ $$u = 2t$$` },
            { title: 'List and add', body: raw`$$12 + 24 + 36 + 48 = 120$$` },
          ],
        },
        {
          points: 3,
          category: 'percent',
          text: raw`If $w$ is 10% larger than $x$, $x$ is 20% larger than $y$ and $y$ is 25% smaller than $z$, by what percent is $w$ smaller than $z$?`,
          answer: number('1', { units: ['%', 'percent'], show: '1%' }),
          steps: [
            { title: 'Write each change as a product', body: raw`$w = 1.1x$, $x = 1.2y$ and $y = 0.75z$.` },
            { title: 'Put them together', body: raw`$$w = (1.1)(1.2)(0.75)z = 0.99z$$ $w$ is 1% smaller than $z$.` },
          ],
        },
        {
          points: 4,
          category: 'exponents',
          text: raw`The system $4^{x + y} = 8$ and $8^{x - y} = 4$ has solution $(x, y)$. Give the value of $\dfrac{10x}{y}$.`,
          answer: number('26'),
          steps: [
            { title: 'Write with powers of 2', body: raw`$$2^{2(x + y)} = 2^3$$ $$2^{3(x - y)} = 2^2$$ So $x + y = \frac32$ and $x - y = \frac23$.` },
            { title: 'Solve', body: raw`Add them: $2x = \frac{13}{6}$, so $x = \frac{13}{12}$. Subtract them: $2y = \frac56$, so $y = \frac{5}{12}$.` },
            { title: 'Find the value', body: raw`$$\frac{10x}{y} = 10 \cdot \frac{13}{5} = 26$$` },
          ],
        },
        {
          points: 4,
          category: 'probability',
          text: raw`A standard 52-card deck of cards with 13 cards in each of 4 suits is shuffled and 3 cards are drawn at random. Find the probability all 3 cards are from the SPADES suit.`,
          answer: number('11/850'),
          steps: [
            { title: 'Draw one card at a time', body: raw`$$\tfrac{13}{52} \cdot \tfrac{12}{51} \cdot \tfrac{11}{50}$$` },
            { title: 'Simplify', body: raw`$$\tfrac14 \cdot \tfrac{4}{17} \cdot \tfrac{11}{50} = \tfrac{11}{850} \approx 0.0129$$` },
          ],
        },
        {
          points: 4,
          category: 'percent',
          text: raw`Several pennies are lying on a table. Of them, $\frac15$ show heads. If Pat turns over 3 of the pennies showing tails, $\frac14$ of the pennies will now show heads. How many pennies are lying on the table?`,
          answer: number('60', { units: ['pennies'] }),
          steps: [
            { title: 'Write an equation', body: raw`Let $p$ be the number of pennies. Turning over 3 tails makes 3 more heads: $$\tfrac15 p + 3 = \tfrac14 p$$` },
            { title: 'Solve', body: raw`Multiply by 20: $$4p + 60 = 5p$$ $$p = 60$$` },
          ],
        },
        {
          points: 5,
          category: 'exponents',
          text: raw`Find all the integral values of $x$ such that $$2^{2x^2 - 9x + 4} = 5^{x^2 - x - 12}$$`,
          answer: number('4'),
          steps: [
            { title: 'Compare the two sides', body: raw`A power of 2 can equal a power of 5 only when both exponents are 0.` },
            { title: 'Solve both', body: raw`$$(2x - 1)(x - 4) = 0$$ $$(x - 4)(x + 3) = 0$$ Only $x = 4$ works in both.` },
          ],
        },
        {
          points: 5,
          category: 'angles',
          text: raw`The interior angle of a regular $p$-gon is 176°. Find the sum of the measures of the interior angles of a regular $(2p + 1)$-gon.`,
          answer: number('32220', { units: ['degrees', '°'] }),
          steps: [
            { title: 'Find p', body: raw`Each exterior angle is $180 - 176 = 4$ degrees. $$p = 360 \div 4 = 90$$` },
            { title: 'Find the new polygon', body: raw`$$2(90) + 1 = 181 \text{ sides}$$` },
            { title: 'Add its interior angles', body: raw`$$(181 - 2) \cdot 180 = 32{,}220$$` },
          ],
        },
        {
          points: 5,
          category: 'sequences',
          text: raw`Calculate: $$1^2 - 3^2 + 5^2 - 7^2 + 9^2 - 11^2$$ $$+ \cdots + 197^2 - 199^2$$`,
          answer: number('-20000'),
          steps: [
            { title: 'Work in pairs', body: raw`Factor each difference of squares: $$1^2 - 3^2 = (1 - 3)(1 + 3) = -2(1 + 3)$$ $$5^2 - 7^2 = -2(5 + 7)$$ Every pair gives $-2$ times the sum of its numbers.` },
            { title: 'Add the odd numbers', body: raw`So the total is $-2(1 + 3 + 5 + \cdots + 199)$. The sum of the first 100 odd numbers is $100^2$.` },
            { title: 'Multiply', body: raw`$$-2 \cdot 10{,}000 = -20{,}000$$` },
          ],
        },
      ],
    },
  },
};
