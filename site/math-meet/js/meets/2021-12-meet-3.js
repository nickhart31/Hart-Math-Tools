// December 2021, Meet 3. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
// Team question 8 says that the root is simplified, so a and b have only one value.
import { raw, number } from './helpers.js';

export default {
  id: '2021-12',
  meet: 3,
  date: 'December 2021',
  rounds: {
    probability: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`In a box there are 5 red, 6 white and 4 blue poker chips. Matt chooses a chip at random and places it on the table. He then chooses another chip and places it on the table. He then chooses a third chip and places it on the table. What is the probability that he chooses a red, then a white, then a blue chip?`,
          answer: number('4/91'),
          steps: [
            { title: 'Find each probability', body: raw`The chips stay on the table, so there are 15, then 14, then 13 chips in the box. Red is $\frac{5}{15}$, then white is $\frac{6}{14}$, then blue is $\frac{4}{13}$.` },
            { title: 'Multiply', body: raw`$$\tfrac{5}{15} \cdot \tfrac{6}{14} \cdot \tfrac{4}{13} = \tfrac13 \cdot \tfrac37 \cdot \tfrac{4}{13}$$ $$= \tfrac{4}{91}$$` },
          ],
        },
        {
          points: 4,
          text: raw`A certain committee in the U.S. Senate is composed of 4 Democrats, 5 Republicans and 3 Independents. 5 are to be selected at random to represent the committee before the House. What is the probability that those chosen are 2 Democrats, 2 Republicans and 1 Independent?`,
          answer: number('5/22'),
          steps: [
            { title: 'Count the groups we want', body: raw`$$\binom42 \binom52 \binom31 = 6 \cdot 10 \cdot 3 = 180$$` },
            { title: 'Count all the groups', body: raw`There are 12 people: $$\binom{12}{5} = 792$$` },
            { title: 'Divide', body: raw`$$\tfrac{180}{792} = \tfrac{5}{22}$$` },
          ],
        },
        {
          points: 5,
          text: raw`A weighted die is created so that the side showing either a 1 or a 2 will occur 3 times as often as each of the sides showing 3, 4, 5, or 6. If the die is thrown twice, what is the probability that the sum of the two top faces is 7?`,
          answer: number('7/50'),
          steps: [
            { title: 'Find each side’s probability', body: raw`Give 3, 4, 5 and 6 one share each, and give 1 and 2 three shares each. That is $4 + 6 = 10$ shares. So 1 and 2 are each $\frac{3}{10}$, and the others are each $\frac{1}{10}$.` },
            { title: 'Find the ways to make 7', body: raw`$$1, 6: \ \tfrac{3}{10} \cdot \tfrac{1}{10} = \tfrac{3}{100}$$ $$2, 5: \ \tfrac{3}{10} \cdot \tfrac{1}{10} = \tfrac{3}{100}$$ $$3, 4: \ \tfrac{1}{10} \cdot \tfrac{1}{10} = \tfrac{1}{100}$$` },
            { title: 'Count both orders', body: raw`The two throws can come in either order, so double the sum: $$2 \cdot \tfrac{7}{100} = \tfrac{7}{50}$$` },
          ],
        },
      ],
    },
    exponents: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Simplify: $$\frac{\sqrt[6]{27^2 \cdot 8^2 \cdot 125^4}}{\sqrt[8]{25^4 \cdot 16^2 \cdot 81^4}}$$`,
          answer: number('5/3'),
          steps: [
            { title: 'Write everything with primes', body: raw`$$\frac{\sqrt[6]{3^6 \cdot 2^6 \cdot 5^{12}}}{\sqrt[8]{5^8 \cdot 2^8 \cdot 3^{16}}}$$` },
            { title: 'Take the roots', body: raw`Divide each exponent by 6 on top and by 8 on the bottom: $$\frac{3 \cdot 2 \cdot 5^2}{5 \cdot 2 \cdot 3^2} = \frac{150}{90} = \frac53$$` },
          ],
        },
        {
          points: 4,
          text: raw`Find all the integral values of $x$, such that $$2^{2x^2 - 9x + 4} = 5^{x^2 - x - 12}$$`,
          answer: number('4'),
          steps: [
            { title: 'Compare the two sides', body: raw`A power of 2 can equal a power of 5 only when both exponents are 0, because $2^0 = 5^0 = 1$.` },
            { title: 'Make the first exponent 0', body: raw`$$(2x - 1)(x - 4) = 0$$ $$x = \tfrac12 \text{ or } x = 4$$` },
            { title: 'Make the second exponent 0', body: raw`$$(x - 4)(x + 3) = 0$$ $$x = 4 \text{ or } x = -3$$` },
            { title: 'Find the value in both', body: raw`Both exponents are 0 only when $x = 4$.` },
          ],
        },
        {
          points: 5,
          text: raw`The fraction $$\frac{30}{\sqrt3 + \sqrt5 + \sqrt8}$$ can be expressed as $p\sqrt3 + q\sqrt5 + r\sqrt8 + s\sqrt{30}$. Find the value of the expression $p + q + r + s$.`,
          answer: number('6'),
          steps: [
            { title: 'Multiply by a conjugate', body: raw`Multiply the top and bottom by $\sqrt3 + \sqrt5 - \sqrt8$. The bottom becomes $$(\sqrt3 + \sqrt5)^2 - 8$$ $$= 3 + 2\sqrt{15} + 5 - 8 = 2\sqrt{15}$$` },
            { title: 'Simplify the number in front', body: raw`$$\frac{30}{2\sqrt{15}} = \frac{15}{\sqrt{15}} = \sqrt{15}$$` },
            { title: 'Distribute', body: raw`$$\sqrt{15}(\sqrt3 + \sqrt5 - \sqrt8)$$ $$= \sqrt{45} + \sqrt{75} - \sqrt{120}$$ $$= 3\sqrt5 + 5\sqrt3 - 2\sqrt{30}$$` },
            { title: 'Add', body: raw`$p = 5$, $q = 3$, $r = 0$ and $s = -2$. $$5 + 3 + 0 - 2 = 6$$` },
          ],
        },
      ],
    },
    angles: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Find the number of degrees in each interior angle of a regular polygon with 9-inch sides, if its perimeter is the same as an equilateral triangle with 15-inch sides.`,
          answer: number('108', { units: ['degrees', '°'] }),
          steps: [
            { title: 'Find the number of sides', body: raw`The triangle’s perimeter is $3 \cdot 15 = 45$ inches. $$45 \div 9 = 5 \text{ sides}$$` },
            { title: 'Find an interior angle', body: raw`Each exterior angle is $360 \div 5 = 72$ degrees. $$180 - 72 = 108$$` },
          ],
        },
        {
          points: 4,
          text: raw`The side lengths of two triangles are positive integers. The first has sides measuring $4$, $b$, $c$ and the second has sides measuring $4$, $b$, $d$. If $4 < b$, find the maximum value of $c - d$.`,
          answer: number('6'),
          steps: [
            { title: 'Make c as long as possible', body: raw`A side is less than the sum of the other two, so $c < b + 4$. The longest whole number is $c = b + 3$.` },
            { title: 'Make d as short as possible', body: raw`A side is more than the difference of the other two, so $d > b - 4$. The shortest whole number is $d = b - 3$.` },
            { title: 'Subtract', body: raw`$$(b + 3) - (b - 3) = 6$$` },
          ],
        },
        {
          points: 5,
          text: raw`Each angle of a regular $N$-gon measures $167\frac17$ degrees. How many diagonals are there in an $(N + 6)$-gon?`,
          answer: number('527', { units: ['diagonals'] }),
          steps: [
            { title: 'Find an exterior angle', body: raw`$$180 - 167\tfrac17 = 12\tfrac67 = \tfrac{90}{7}$$` },
            { title: 'Find N', body: raw`The exterior angles add to 360 degrees: $$N = 360 \div \tfrac{90}{7} = 360 \cdot \tfrac{7}{90} = 28$$` },
            { title: 'Count the diagonals', body: raw`The new polygon has $28 + 6 = 34$ sides. An $n$-gon has $\frac{n(n - 3)}{2}$ diagonals: $$\frac{34 \cdot 31}{2} = 527$$` },
          ],
        },
      ],
    },
    complex: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`The Complex Cookie House sells cookies for $(1 - i)$ dollars each. How much will $3 + 3i$ cookies cost?`,
          answer: number('6', { units: ['dollars'] }),
          steps: [
            { title: 'Multiply', body: raw`$$(3 + 3i)(1 - i) = 3(1 + i)(1 - i)$$` },
            { title: 'Use i² = −1', body: raw`$$3(1 - i^2) = 3(1 + 1) = 6$$` },
          ],
        },
        {
          points: 4,
          text: raw`Evaluate the following: $$\frac{-6i}{\dfrac{1}{4 + 3i} - \dfrac{1}{4 - 3i}}$$`,
          answer: number('25'),
          steps: [
            { title: 'Subtract on the bottom', body: raw`The common denominator is $(4 + 3i)(4 - 3i) = 16 + 9 = 25$. $$\frac{(4 - 3i) - (4 + 3i)}{25} = \frac{-6i}{25}$$` },
            { title: 'Divide', body: raw`$$-6i \cdot \frac{25}{-6i} = 25$$` },
          ],
        },
        {
          points: 5,
          text: raw`The complex numbers $a$ and $b$ are reciprocals that have a sum of 1. Find the square of their difference.`,
          answer: number('-3'),
          steps: [
            { title: 'Write what we know', body: raw`Reciprocals multiply to 1, so $ab = 1$. Also $a + b = 1$.` },
            { title: 'Connect the sum and the difference', body: raw`$$(a - b)^2 = (a + b)^2 - 4ab$$` },
            { title: 'Substitute', body: raw`$$1^2 - 4(1) = -3$$` },
          ],
        },
      ],
    },
    percent: {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`A merchant had an item selling for \$85. It was doing so well, he decided to increase the price by 20%. The sales dropped, so he reduced the new selling price by 15%. What was the new cost of the item?`,
          answer: number('86.70', { show: '$86.70', units: ['dollars'] }),
          steps: [
            { title: 'Raise the price', body: raw`$$85(1.20) = 102$$` },
            { title: 'Lower the new price', body: raw`Taking off 15% leaves 85%: $$102(0.85) = 86.70$$` },
          ],
        },
        {
          points: 4,
          text: raw`A light-year is to an astronomical unit (AU) as a mile is to an inch. This rule of thumb can help us approximate the vast distances that astronomers refer to. (An AU is slightly less than the average distance from the earth to the sun.) If a light-year is 63,240 AU, find the percent error in the estimate of a light-year given by the mile:inch analogy. Round your answer to the nearest hundredth of a percent.`,
          answer: number('0.19', { units: ['%', 'percent'], show: '0.19%' }),
          steps: [
            { title: 'Find the estimate', body: raw`A mile has 5280 feet, and each has 12 inches: $$5280 \cdot 12 = 63{,}360$$` },
            { title: 'Find the error', body: raw`$$63{,}360 - 63{,}240 = 120$$` },
            { title: 'Divide by the true value', body: raw`$$\frac{120}{63{,}240} \approx 0.0018975$$ That is about 0.19%.` },
          ],
        },
        {
          points: 5,
          text: raw`Five fossil hunters counted their individual finds at the end of the day’s pursuit. A mathematician among them noted that the mean was 13, the mode was 9 and the range was 14. Find the sum of the possibilities for the greatest number of fossils found by any one of the hunters.`,
          answer: number('66'),
          steps: [
            { title: 'Set up the five numbers', body: raw`They add to $5 \cdot 13 = 65$, and at least two are 9. If the least is $m$, the greatest is $m + 14$. The least can’t be more than 9.` },
            { title: 'Find the last number', body: raw`When $m$ is less than 9, the numbers are $m$, 9, 9, $m + 14$ and one more: $$65 - 18 - m - (m + 14) = 33 - 2m$$` },
            { title: 'Try each least number', body: raw`$$\begin{array}{c|c|c} \text{least} & \text{last one} & \text{greatest} \\ \hline 6 & 21 & 20 \\ 7 & 19 & 21 \\ 8 & 17 & 22 \end{array}$$ 6 fails, because 21 would be the greatest. Anything below 6 fails the same way. 7 and 8 work.` },
            { title: 'Try 9 as the least', body: raw`The greatest is 23. The others are 9, 9 and two that add to 24, such as 10 and 14. This works too.` },
            { title: 'Add the greatest numbers', body: raw`$$21 + 22 + 23 = 66$$` },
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
          text: raw`By what percent does the value of $2^{(2^3)}$ decrease when re-expressed as $(2^2)^3$?`,
          answer: number('75', { units: ['%', 'percent'], show: '75%' }),
          steps: [
            { title: 'Find both values', body: raw`$$2^{(2^3)} = 2^8 = 256$$ $$(2^2)^3 = 4^3 = 64$$` },
            { title: 'Find the percent decrease', body: raw`$$\frac{256 - 64}{256} = \frac{192}{256} = 75\%$$` },
          ],
        },
        {
          points: 3,
          category: 'angles',
          text: raw`The measure of the supplement of the complement of angle $R$ is four times the measure of angle $R$. Give the measure of the complement of angle $R$ in degrees.`,
          answer: number('60', { units: ['degrees', '°'] }),
          steps: [
            { title: 'Write the angles', body: raw`The complement of $R$ is $90 - R$. Its supplement is $180 - (90 - R) = 90 + R$.` },
            { title: 'Solve for R', body: raw`$$90 + R = 4R$$ $$R = 30$$` },
            { title: 'Find the complement', body: raw`$$90 - 30 = 60$$` },
          ],
        },
        {
          points: 3,
          category: 'exponents',
          text: raw`Find the value of $(7^3 - 3^5)^{-\frac12}$.`,
          answer: number('1/10'),
          steps: [
            { title: 'Find the powers', body: raw`$$7^3 - 3^5 = 343 - 243 = 100$$` },
            { title: 'Use the exponent', body: raw`The $\frac12$ means a square root, and the negative sign means a reciprocal: $$100^{-\frac12} = \frac{1}{\sqrt{100}} = \frac{1}{10}$$` },
          ],
        },
        {
          points: 4,
          category: 'angles',
          text: raw`In a normal convex kite, the short diagonal measures 40 and divides the long diagonal into segments measuring 15 and 48. Find the perimeter of the kite.`,
          answer: number('154'),
          steps: [
            { title: 'Draw the kite', body: raw`The diagonals of a kite meet at right angles, and the long one cuts the short one into two halves of 20.`, figure: 'kite' },
            { title: 'Find the sides', body: raw`$$\sqrt{15^2 + 20^2} = 25$$ $$\sqrt{48^2 + 20^2} = 52$$` },
            { title: 'Add', body: raw`There are two of each: $$2(25) + 2(52) = 154$$` },
          ],
        },
        {
          points: 4,
          category: 'percent',
          text: raw`Find the sum of all the two-digit positive integers such that reversing the digits results in another two-digit positive integer that is 75% larger than the original number.`,
          answer: number('120'),
          steps: [
            { title: 'Write an equation', body: raw`Let the number be $10x + y$. Reversed, it is $10y + x$. $$1.75(10x + y) = 10y + x$$` },
            { title: 'Simplify', body: raw`$$17.5x + 1.75y = 10y + x$$ $$16.5x = 8.25y$$ $$y = 2x$$` },
            { title: 'List and add', body: raw`The second digit is double the first: $$12 + 24 + 36 + 48 = 120$$` },
          ],
        },
        {
          points: 4,
          category: 'probability',
          text: raw`A drawer contains $n$ socks, of which 16 are striped. Two socks are pulled from the drawer in the dark. What is the largest possible value of $n$, if the probability that both socks are striped is greater than $\frac12$?`,
          answer: number('22'),
          steps: [
            { title: 'Write the probability', body: raw`$$\frac{16}{n} \cdot \frac{15}{n - 1} > \frac12$$` },
            { title: 'Clear the fractions', body: raw`$$n(n - 1) < 480$$` },
            { title: 'Try values', body: raw`$22 \cdot 21 = 462$ works, and $23 \cdot 22 = 506$ is too big. The largest $n$ is **22**.` },
          ],
        },
        {
          points: 5,
          category: 'probability',
          text: raw`A square geoboard with 16 pegs has 4 vertical pegs (each the same distance apart) in 4 columns and this makes 4 horizontal pegs (each the same distance apart) in 4 rows. If 3 pegs are selected at random, what is the probability that the 3 pegs are vertices of a triangle?`,
          figure: 'geoboard',
          answer: number('129/140'),
          steps: [
            { title: 'Count all the choices', body: raw`$$\binom{16}{3} = 560$$` },
            { title: 'Count 3 pegs in a line', body: raw`The 4 rows, 4 columns and 2 long diagonals have 4 pegs each. Each has $\binom43 = 4$ choices, which makes $10 \cdot 4 = 40$. The 4 shorter diagonals with 3 pegs add 4 more, so 44 choices are in a line.` },
            { title: 'Find the probability', body: raw`$$\frac{560 - 44}{560} = \frac{516}{560} = \frac{129}{140}$$` },
          ],
        },
        {
          points: 5,
          review: {
            kind: 'wording',
            pdf: raw`The side is $a\sqrt[4]{b}$, with nothing about simplifying the root.`,
            app: raw`The question says that the root is fully simplified.`,
            why: raw`Without that, $a$ and $b$ could be many pairs of numbers, and $\frac ba$ would change with each pair. The answer, 18, is the same as the sheet.`,
          },
          category: 'exponents',
          text: raw`Each side of a regular hexagon is 12. The side of the square with the same area is $a\sqrt[4]{b}$, where the root is fully simplified. Find the value of $\frac ba$.`,
          answer: number('18'),
          steps: [
            { title: 'Find the hexagon’s area', body: raw`It is 6 equilateral triangles with side 12: $$6 \cdot \frac{\sqrt3}{4} \cdot 12^2 = 216\sqrt3$$` },
            { title: 'Find the square’s side', body: raw`$$\sqrt{216\sqrt3} = \sqrt{36 \cdot 6\sqrt3} = 6\sqrt{6\sqrt3}$$` },
            { title: 'Write it as a fourth root', body: raw`$6\sqrt3 = \sqrt{36 \cdot 3} = \sqrt{108}$, so the side is $$6\sqrt{\sqrt{108}} = 6\sqrt[4]{108}$$` },
            { title: 'Divide', body: raw`$$\frac ba = \frac{108}{6} = 18$$` },
          ],
        },
        {
          points: 5,
          category: 'probability',
          text: raw`If $X$ is randomly chosen from the integers $\{1, 2, \ldots, 98, 99, 100\}$, what is the probability that $X!$ ($X$ factorial) ends with at least 7 zeros?`,
          answer: number('71/100'),
          steps: [
            { title: 'See where zeros come from', body: raw`Each zero needs a 2 and a 5. There are plenty of 2s, so count the 5s.` },
            { title: 'Find when there are seven 5s', body: raw`5, 10, 15 and 20 give one each. 25 gives two, which makes 6. Then 30 gives the seventh. So $30!$ is the first with 7 zeros.` },
            { title: 'Find the probability', body: raw`The numbers from 30 to 100 all work. There are $100 - 30 + 1 = 71$ of them: $$\frac{71}{100}$$` },
          ],
        },
      ],
    },
  },
};
