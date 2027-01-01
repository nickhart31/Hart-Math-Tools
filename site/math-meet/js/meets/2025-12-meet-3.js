// December 2025, Meet 3. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
// Two questions are reworded where the meet accepted other answers on appeal: in Probability 5 points, a
// player can win only on their own toss, and in Team question 5 the first triangle is T₀, so the labels agree.
import { raw, number, expression, complex, values } from './helpers.js';

export default {
  id: '2025-12',
  meet: 3,
  date: 'December 2025',
  rounds: {
    probability: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Two digits are selected at random, without replacement, from the digits 1, 2, 4 and 8. What is the probability that the sum of the digits is a multiple of 3?`,
          answer: number('2/3'),
          steps: [
            { title: 'List the pairs and their sums', body: raw`$$1 + 2 = 3 \qquad 2 + 4 = 6$$ $$1 + 4 = 5 \qquad 2 + 8 = 10$$ $$1 + 8 = 9 \qquad 4 + 8 = 12$$` },
            { title: 'Count the multiples of 3', body: raw`3, 9, 6 and 12 work. That is 4 of the 6 pairs: $$\tfrac46 = \tfrac23$$` },
          ],
        },
        {
          points: 4,
          text: raw`The probability that a two-digit prime will have each digit prime is written as $\frac pq$, where $p$ and $q$ are relatively prime. Find the value of $q - p$.`,
          answer: number('17'),
          steps: [
            { title: 'Count the two-digit primes', body: raw`There are 25 primes below 100, and 4 of them have one digit. That leaves 21.` },
            { title: 'Find those with prime digits', body: raw`The prime digits are 2, 3, 5 and 7. The primes made from them are 23, 37, 53 and 73. That is 4.` },
            { title: 'Subtract', body: raw`The probability is $\frac{4}{21}$. $$21 - 4 = 17$$` },
          ],
        },
        {
          points: 5,
          review: {
            kind: 'wording',
            pdf: raw`It does not say if a player can win on the other player’s toss.`,
            app: raw`The question says that each player can win only on their own toss.`,
            why: raw`The meet accepted two more answers after an appeal, because this was not clear. The app uses one meaning, with the answer 117/1024.`,
          },
          text: raw`Allie and Bobbie have two fair tetrahedral dice. One die has faces of 2, 3, 5 and 7. The other has faces of 3, 5, 7 and 11. Players take turns tossing both dice, until one or the other wins. On her own toss, Allie wins if the sum on the faces is prime. On his or her own toss, Bobbie wins if the sum of the faces is a perfect square or a perfect cube. If Allie tosses first, find the probability that Allie wins on her second toss.`,
          answer: number('117/1024'),
          steps: [
            { title: 'List the 16 sums', body: raw`$$\begin{array}{c|cccc} & 3 & 5 & 7 & 11 \\ \hline 2 & 5 & 7 & 9 & 13 \\ 3 & 6 & 8 & 10 & 14 \\ 5 & 8 & 10 & 12 & 16 \\ 7 & 10 & 12 & 14 & 18 \end{array}$$` },
            { title: 'Find each player’s chance', body: raw`The primes are 5, 7 and 13, so Allie wins a toss with probability $\frac{3}{16}$. The squares and cubes are 9, 16, 8 and 8, so Bobbie wins a toss with probability $\frac{4}{16}$.` },
            { title: 'Follow the tosses', body: raw`Allie misses, then Bobbie misses, then Allie wins: $$\tfrac{13}{16} \cdot \tfrac{12}{16} \cdot \tfrac{3}{16} = \tfrac{117}{1024}$$` },
          ],
        },
      ],
    },
    exponents: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Solve for $x$ over the real numbers: $5^{x - 1} = 125^{2x + 3}$.`,
          answer: number('-2'),
          steps: [
            { title: 'Use the same base', body: raw`$125 = 5^3$, so the right side is $5^{6x + 9}$.` },
            { title: 'Match the exponents', body: raw`$$x - 1 = 6x + 9$$ $$-10 = 5x$$ $$x = -2$$` },
          ],
        },
        {
          points: 4,
          text: raw`Solve for $x$ in the equation $\sqrt{x + 8} + \sqrt{x - 32} = 20$.`,
          answer: number('113'),
          steps: [
            { title: 'Move one root', body: raw`$$\sqrt{x + 8} = 20 - \sqrt{x - 32}$$` },
            { title: 'Square both sides', body: raw`$$x + 8 = 400 - 40\sqrt{x - 32} + x - 32$$ $$40\sqrt{x - 32} = 360$$ $$\sqrt{x - 32} = 9$$` },
            { title: 'Square again', body: raw`$$x - 32 = 81$$ $$x = 113$$` },
            { title: 'Check', body: raw`$$\sqrt{121} + \sqrt{81} = 11 + 9 = 20$$` },
          ],
        },
        {
          points: 5,
          text: raw`Solve the following over the set of real numbers: $$4x^{\frac45} - 5x^{\frac25} + 1 = 0$$`,
          answer: { ...values('1', '-1', '1/32', '-1/32'), show: '±1 or ±1/32' },
          steps: [
            { title: 'Use a shortcut letter', body: raw`Let $n = x^{\frac25}$. Then $x^{\frac45} = n^2$: $$4n^2 - 5n + 1 = 0$$ $$(4n - 1)(n - 1) = 0$$ $$n = \tfrac14 \text{ or } n = 1$$` },
            { title: 'Go back to x', body: raw`$x^{\frac25}$ is the fifth root of $x^2$. Raise both sides to the 5th power: $$x^2 = 1 \ \text{ or } \ x^2 = \left(\tfrac14\right)^5 = \tfrac{1}{1024}$$` },
            { title: 'Take square roots', body: raw`$$x = \pm 1 \ \text{ or } \ x = \pm\tfrac{1}{32}$$ All four work, because $x$ is squared.` },
          ],
        },
      ],
    },
    angles: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`What is the sum of the measures of the interior angles of a convex pentagon?`,
          answer: number('540', { units: ['degrees', '°'] }),
          steps: [
            { title: 'Cut it into triangles', body: raw`Diagonals from one corner cut a pentagon into 3 triangles.` },
            { title: 'Multiply', body: raw`$$3 \cdot 180 = 540$$` },
          ],
        },
        {
          points: 4,
          text: raw`Each angle of a regular $n$-gon has a measure of $178\frac27$ degrees. A side is $2\frac13$ cm long. Find the perimeter of the $n$-gon.`,
          answer: number('490', { units: ['cm'], show: '490 cm' }),
          steps: [
            { title: 'Find an exterior angle', body: raw`$$180 - 178\tfrac27 = 1\tfrac57 = \tfrac{12}{7}$$` },
            { title: 'Find the number of sides', body: raw`$$360 \div \tfrac{12}{7} = 360 \cdot \tfrac{7}{12} = 210$$` },
            { title: 'Find the perimeter', body: raw`$$210 \cdot \tfrac73 = 490 \text{ cm}$$` },
          ],
        },
        {
          points: 5,
          text: raw`The bases of isosceles trapezoid $ABCD$ are 6 and 10. Find the length of segment $QR$ that contains the intersection of the diagonals $P$, is parallel to the bases, and meets side $AB$ at $Q$ and side $CD$ at $R$.`,
          figure: 'trapezoid-diagonals',
          answer: number('7.5'),
          steps: [
            { title: 'Find how P cuts a diagonal', body: raw`Triangles $PBC$ and $PDA$ are similar, with sides in the ratio $6 : 10 = 3 : 5$. So $PD$ is $\frac58$ of $BD$.` },
            { title: 'Find PR', body: raw`Triangles $DPR$ and $DBC$ are similar, because $PR$ is parallel to $BC$: $$PR = \tfrac58 \cdot 6 = \tfrac{15}{4}$$` },
            { title: 'Double it', body: raw`The trapezoid is isosceles, so $QP = PR$: $$QR = 2 \cdot \tfrac{15}{4} = 7.5$$` },
          ],
        },
      ],
    },
    complex: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Given that $i = \sqrt{-1}$, solve the following equation for $x$: $(x + i)(x - i) = 10$.`,
          answer: { ...values('3', '-3'), show: '±3' },
          steps: [
            { title: 'Multiply', body: raw`$$x^2 - i^2 = 10$$ $$x^2 + 1 = 10$$` },
            { title: 'Solve', body: raw`$$x^2 = 9$$ $$x = \pm 3$$` },
          ],
        },
        {
          points: 4,
          text: raw`Express the following in simplest form: $$\frac{5 + 2i}{2 - i} - \frac{1 - i}{3 + 4i}$$`,
          answer: complex('41/25 + 52/25 i'),
          steps: [
            { title: 'Simplify the first fraction', body: raw`$$\frac{(5 + 2i)(2 + i)}{4 + 1} = \frac{8 + 9i}{5} = \frac{40 + 45i}{25}$$` },
            { title: 'Simplify the second fraction', body: raw`$$\frac{(1 - i)(3 - 4i)}{9 + 16} = \frac{-1 - 7i}{25}$$` },
            { title: 'Subtract', body: raw`$$\frac{40 + 45i + 1 + 7i}{25} = \frac{41}{25} + \frac{52}{25}i$$` },
          ],
        },
        {
          points: 5,
          text: raw`Find the non-real solutions of the following equation: $$3x^3 + 11x^2 + 11x + 15 = 0$$`,
          answer: complex('-1/3 ± (√14/3) i'),
          steps: [
            { title: 'Find the real root', body: raw`Try $x = -3$: $$-81 + 99 - 33 + 15 = 0$$ It works.` },
            { title: 'Divide by x + 3', body: raw`The other factor is $3x^2 + 2x + 5$.` },
            { title: 'Use the quadratic formula', body: raw`$$x = \frac{-2 \pm \sqrt{4 - 60}}{6} = \frac{-2 \pm 2\sqrt{14}\,i}{6}$$ $$= -\tfrac13 \pm \tfrac{\sqrt{14}}{3}i$$` },
          ],
        },
      ],
    },
    percent: {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`The number of pennies in my 10,000 penny coin collection changes weekly. After week 1, the number of pennies increased by 10%. After week 2, it again increased by 10%. For each of the next two weeks, the number of pennies decreased by 10%. How many pennies are in the collection at the end of the four-week period?`,
          answer: number('9801', { units: ['pennies'] }),
          steps: [
            { title: 'Two increases', body: raw`$$10{,}000(1.1)(1.1) = 12{,}100$$` },
            { title: 'Two decreases', body: raw`$$12{,}100(0.9)(0.9) = 9801$$` },
          ],
        },
        {
          points: 4,
          text: raw`What percentage of all three-digit positive integers are palindromic? (Palindromic numbers are numbers that read the same forward as backwards.)`,
          answer: number('10', { units: ['%', 'percent'], show: '10%' }),
          steps: [
            { title: 'Count the palindromes', body: raw`The first digit has 9 choices and the middle has 10. The last must match the first: $$9 \cdot 10 = 90$$` },
            { title: 'Divide', body: raw`There are 900 three-digit numbers: $$\tfrac{90}{900} = 10\%$$` },
          ],
        },
        {
          points: 5,
          text: raw`How old would a person have been in the year 2000 on August 4th, if on August 4th in the year $n^2$ the person celebrated his or her $n$th birthday? The person was born after 1900.`,
          answer: number('20', { units: ['years old', 'years'] }),
          steps: [
            { title: 'Try perfect squares', body: raw`The birth year is $n^2 - n$. $$44^2 - 44 = 1892$$ $$45^2 - 45 = 1980$$ $$46^2 - 46 = 2070$$` },
            { title: 'Pick the one that fits', body: raw`1892 is before 1900, and 2070 is after the year 2000. So the person was born in 1980.` },
            { title: 'Find the age', body: raw`$$2000 - 1980 = 20$$` },
          ],
        },
      ],
    },
    team: {
      calculators: true,
      problems: [
        {
          points: 3,
          category: 'probability',
          text: raw`A fair 50-sided die, numbered 1 to 50, is rolled once. Compute the probability of rolling a prime number. That is, the top face is a prime number.`,
          answer: number('3/10'),
          steps: [
            { title: 'Count the primes', body: raw`2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43 and 47. That is 15.` },
            { title: 'Divide', body: raw`$$\tfrac{15}{50} = \tfrac{3}{10}$$` },
          ],
        },
        {
          points: 3,
          category: 'complex',
          text: raw`If $$(2 + i)(3 - i)(5 + 2i) = A + Bi$$ find the value of $A + B$.`,
          answer: number('52'),
          steps: [
            { title: 'Multiply the first two', body: raw`$$(2 + i)(3 - i) = 6 + i + 1 = 7 + i$$` },
            { title: 'Multiply by the third', body: raw`$$(7 + i)(5 + 2i) = 35 + 19i - 2$$ $$= 33 + 19i$$` },
            { title: 'Add', body: raw`$$33 + 19 = 52$$` },
          ],
        },
        {
          points: 3,
          category: 'probability',
          text: raw`Two fair, regular 6-sided dice are rolled. What is the probability that the product of the top faces on the two dice is odd?`,
          answer: number('1/4'),
          steps: [
            { title: 'See when a product is odd', body: raw`Both numbers must be odd. Each die is odd with probability $\frac12$.` },
            { title: 'Multiply', body: raw`$$\tfrac12 \cdot \tfrac12 = \tfrac14$$` },
          ],
        },
        {
          points: 4,
          category: 'probability',
          text: raw`Three fair, regular 6-sided dice are tossed. What is the probability that the sum of the dice is 6? Give your answer as a fraction.`,
          answer: number('5/108'),
          steps: [
            { title: 'List the ways to make 6', body: raw`1, 1, 4 can come in 3 orders. 1, 2, 3 can come in 6 orders. 2, 2, 2 has 1 order. That is 10.` },
            { title: 'Divide', body: raw`$$\frac{10}{6^3} = \frac{10}{216} = \frac{5}{108}$$` },
          ],
        },
        {
          points: 4,
          review: {
            kind: 'wording',
            pdf: raw`It calls the first triangle $T_1$, but its rule for $T_n$ makes the first one $T_0$.`,
            app: raw`The question calls the first triangle $T_0$.`,
            why: raw`The meet also accepted $16n - 8$ after an appeal, because the labels did not agree. Now only $16n + 8$ fits.`,
          },
          category: 'areas',
          text: raw`A sequence of isosceles triangles have bases on the positive $x$-axis and vertices on the line $y = 2x$. The base of the first triangle, $T_0$, has endpoints $(0, 0)$ and $(4, 0)$. The next triangle, $T_1$, has endpoints $(4, 0)$ and $(8, 0)$, etc. If the endpoints of the base of $T_n$ are $(4n, 0)$ and $(4n + 4, 0)$, what is the area of triangle $T_n$? Give your answer in simplest form with all possible calculations completed.`,
          answer: expression('16n + 8'),
          steps: [
            { title: 'Find the top vertex', body: raw`An isosceles triangle’s top is above the middle of its base, where $x = 4n + 2$.` },
            { title: 'Find the height', body: raw`The vertex is on $y = 2x$: $$2(4n + 2) = 8n + 4$$` },
            { title: 'Find the area', body: raw`The base is 4: $$\tfrac12 \cdot 4(8n + 4) = 16n + 8$$` },
            { title: 'Check with the first triangle', body: raw`When $n = 0$, the base is 4 and the height is $2(2) = 4$. The area is 8, which matches.` },
          ],
        },
        {
          points: 4,
          category: 'probability',
          text: raw`All possible 3-4-5 triangles are placed on the $xy$-plane, so that one vertex of each triangle is at the origin and one side lies on the positive $y$-axis. All the vertices that result are used for a probability event. Although several vertices from different triangles may coincide, such as at the origin, such a vertex is only counted once. If a vertex is chosen at random, what is the probability that it lies outside of the circle $x^2 + y^2 = 16$?`,
          answer: number('5/16'),
          steps: [
            { title: 'Find the vertices on the y-axis', body: raw`The side on the axis is 3, 4 or 5 long. That gives $(0, 0)$, $(0, 3)$, $(0, 4)$ and $(0, 5)$.` },
            { title: 'Find the third vertices', body: raw`Each triangle can point right or left. With the side of 3 on the axis: $(\pm4, 0)$ and $(\pm4, 3)$. With the side of 4: $(\pm3, 0)$ and $(\pm3, 4)$. With the side of 5: $\left(\pm\frac{12}{5}, \frac95\right)$ and $\left(\pm\frac{12}{5}, \frac{16}{5}\right)$.`, figure: 'three-four-five' },
            { title: 'Count', body: raw`There are $4 + 12 = 16$ vertices. Only the ones 5 from the origin are outside the circle: $(0, 5)$, $(\pm4, 3)$ and $(\pm3, 4)$. That is 5. $$\tfrac{5}{16} = 31.25\%$$` },
          ],
        },
        {
          points: 5,
          category: 'angles',
          text: raw`Regular polygon $ABCDEFGHIJKL$ has a side length of 16. Compute the area of quadrilateral $ABCD$.`,
          answer: expression('128 + 64√3'),
          steps: [
            { title: 'Find the angles', body: raw`The polygon has 12 sides, so each exterior angle is 30° and each interior angle is 150°. $ABCD$ is an isosceles trapezoid, so its angles at $A$ and $D$ are 30°.` },
            { title: 'Drop two heights', body: raw`Each makes a 30-60-90 triangle with a hypotenuse of 16. Its height is 8 and its base is $8\sqrt3$.`, figure: 'dodecagon-piece' },
            { title: 'Find the area', body: raw`$AD = 16 + 16\sqrt3$. $$\tfrac12(8)(16 + 16 + 16\sqrt3) = 128 + 64\sqrt3$$ That is about 238.8513.` },
          ],
        },
        {
          points: 5,
          category: 'complex',
          text: raw`Solve for $x$, if $$(x - 1 - 2i)^4 = 225 - 16(x - 1 - 2i)^2$$`,
          answer: complex('1 + 7i', '1 - 3i', '4 + 2i', '-2 + 2i'),
          steps: [
            { title: 'Use a shortcut letter', body: raw`Let $u = x - 1 - 2i$: $$u^4 + 16u^2 - 225 = 0$$ $$(u^2 + 25)(u^2 - 9) = 0$$` },
            { title: 'Solve for u', body: raw`$u^2 = -25$ gives $u = \pm5i$. $u^2 = 9$ gives $u = \pm3$.` },
            { title: 'Go back to x', body: raw`$x = 1 + 2i + u$: $$1 + 2i \pm 5i = 1 + 7i \text{ or } 1 - 3i$$ $$1 + 2i \pm 3 = 4 + 2i \text{ or } -2 + 2i$$` },
          ],
        },
        {
          points: 5,
          category: 'exponents',
          text: raw`$\sqrt{12 - 4\sqrt5}$ may be written as $\sqrt A - \sqrt B$. Find the value of $A - B$.`,
          answer: number('8'),
          steps: [
            { title: 'Square both sides', body: raw`$$12 - 4\sqrt5 = A + B - 2\sqrt{AB}$$` },
            { title: 'Match the parts', body: raw`$A + B = 12$. Also $2\sqrt{AB} = 4\sqrt5$, so $AB = 20$.` },
            { title: 'Find A and B', body: raw`10 and 2 add to 12 and multiply to 20. The root is positive, so $A$ is the bigger one. $$10 - 2 = 8$$` },
          ],
        },
      ],
    },
  },
};
