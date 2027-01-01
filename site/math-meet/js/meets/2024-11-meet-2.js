// November 2024, Meet 2. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
// The 5 point counting answer is a³/16. The answer sheet has a³/(2b³), with b left in for the 2 of (a + 2)⁸.
import { raw, number, expression } from './helpers.js';

export default {
  id: '2024-11',
  meet: 2,
  date: 'November 2024',
  rounds: {
    ratio: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Four pirates found a chest of gold coins. They decided to split the treasure equally when they got to port. Before reaching port, the captain secretly took 1/3 of the coins. After him the first mate secretly took 1/3 of the coins. The other two pirates did the same thing. At port each pirate took 400 coins. How many coins were in the chest originally?`,
          answer: number('8100', { units: ['coins'] }),
          steps: [
            { title: 'Find how many coins were left at port', body: raw`$$4 \cdot 400 = 1600$$` },
            { title: 'Write what each pirate left', body: raw`Taking $\frac13$ leaves $\frac23$, and that happened 4 times: $$\left(\tfrac23\right)^4 x = 1600$$` },
            { title: 'Solve', body: raw`$$x = 1600 \cdot \tfrac{81}{16} = 8100$$` },
          ],
        },
        {
          points: 4,
          text: raw`Find the sum of this finite series: $$\frac{1}{4^1} + \frac{1}{4^2} + \frac{1}{4^3} + \frac{1}{4^4} + \frac{1}{4^5}$$`,
          answer: number('341/1024'),
          steps: [
            { title: 'Use a common denominator', body: raw`$4^5 = 1024$, so $$\frac{4^4 + 4^3 + 4^2 + 4 + 1}{1024}$$` },
            { title: 'Add', body: raw`$$\frac{256 + 64 + 16 + 4 + 1}{1024} = \frac{341}{1024}$$` },
          ],
        },
        {
          points: 5,
          text: raw`A pair of pants costs 50% more than a tie. A shirt costs 25% more than the same tie. By what percentage is the cost of the pair of pants greater than the cost of the shirt?`,
          answer: number('20', { units: ['%', 'percent'] }),
          steps: [
            { title: 'Pick an easy price for the tie', body: raw`Let the tie cost \$100. Then the pants cost \$150 and the shirt costs \$125.` },
            { title: 'Compare the pants with the shirt', body: raw`$$\frac{150 - 125}{125} = \frac{25}{125} = 20\%$$` },
          ],
        },
      ],
    },
    sequences: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Find the sum of the odd integers from 1 to 999.`,
          answer: number('250000'),
          steps: [
            { title: 'Count them', body: raw`Half of the numbers from 1 to 1000 are odd, so there are 500.` },
            { title: 'Multiply by the average', body: raw`$$500 \cdot \frac{1 + 999}{2} = 500 \cdot 500 = 250{,}000$$` },
          ],
        },
        {
          points: 4,
          text: raw`The first three terms of an infinite geometric series are 40, 16 and $6\frac25$. What is the sum of the series?`,
          answer: number('200/3'),
          steps: [
            { title: 'Find the common ratio', body: raw`$$\frac{16}{40} = \frac25$$` },
            { title: 'Use the infinite sum formula', body: raw`$$\frac{a}{1 - r} = \frac{40}{3/5} = \frac{200}{3} = 66\tfrac23$$` },
          ],
        },
        {
          points: 5,
          text: raw`A woodsman stacks $8k + 15$ logs in such a way that there are $k$ layers with 8 logs on the top layer. Each layer below contains one more log than the layer immediately above. Find the number of logs in the stack.`,
          answer: number('63', { units: ['logs'] }),
          steps: [
            { title: 'Add up the layers', body: raw`The layers are 8, 9, 10 and so on. Each has 8 logs plus some extra: 0, 1, 2, up to $k - 1$. The total is $$8k + \frac{k(k - 1)}{2}$$` },
            { title: 'Compare with 8k + 15', body: raw`$$\frac{k(k - 1)}{2} = 15$$ $$k(k - 1) = 30$$ $$k = 6$$` },
            { title: 'Find the number of logs', body: raw`$$8(6) + 15 = 63$$` },
          ],
        },
      ],
    },
    counting: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`How many words (they do not have to make sense) can Matt make by rearranging the letters a, b, c, d, e, f, g and h if he uses 3 letters at a time? (Example: abc, cab, bac)`,
          answer: number('336'),
          steps: [
            { title: 'Fill one place at a time', body: raw`There are 8 letters for the first place, then 7, then 6: $$8 \cdot 7 \cdot 6 = 336$$` },
          ],
        },
        {
          points: 4,
          text: raw`An organization of 18 members is to form a committee of 5 members to represent the organization at a rally. How many different committees can be formed?`,
          answer: number('8568'),
          steps: [
            { title: 'Write the combination', body: raw`The order doesn't matter: $$\binom{18}{5} = \frac{18 \cdot 17 \cdot 16 \cdot 15 \cdot 14}{5 \cdot 4 \cdot 3 \cdot 2 \cdot 1}$$` },
            { title: 'Cancel, then multiply', body: raw`$15 = 5 \cdot 3$ and $16 = 4 \cdot 2 \cdot 2$: $$18 \cdot 17 \cdot 2 \cdot 14 = 8568$$` },
          ],
        },
        {
          points: 5,
          review: {
            kind: 'answer',
            pdf: raw`The answer sheet says $\frac{a^3}{2b^3}$.`,
            app: raw`The answer is $\frac{a^3}{16}$.`,
            why: raw`The problem is about $(a + 2)^8$, so $b$ is 2. Putting 2 in for $b$ gives $\frac{a^3}{16}$.`,
          },
          text: raw`Find the quotient of the 3rd term divided by the 6th term in the expansion of $(a + 2)^8$. Express your answer as a single fraction with positive exponents.`,
          answer: expression('a³/16'),
          steps: [
            { title: 'Write the 3rd term', body: raw`It uses 2 twice: $$\binom 82 a^6 \cdot 2^2 = 28a^6 \cdot 2^2$$` },
            { title: 'Write the 6th term', body: raw`It uses 2 five times: $$\binom 85 a^3 \cdot 2^5 = 56a^3 \cdot 2^5$$` },
            { title: 'Divide', body: raw`$$\frac{28a^6 \cdot 2^2}{56a^3 \cdot 2^5} = \frac{a^3}{2 \cdot 2^3} = \frac{a^3}{16}$$` },
          ],
        },
      ],
    },
    polynomials: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`The equation $x^3 + 4x^2 - 45x = 0$ has three real roots. Find the sum of the smallest root and the square of the largest root of the equation.`,
          answer: number('16'),
          steps: [
            { title: 'Factor', body: raw`$$x(x^2 + 4x - 45) = 0$$ $$x(x + 9)(x - 5) = 0$$ The roots are $-9$, 0 and 5.` },
            { title: 'Put them together', body: raw`$$-9 + 5^2 = 16$$` },
          ],
        },
        {
          points: 4,
          text: raw`Find the sum of the coefficients and the constant of the polynomial resulting from: $$(x + 2)(x - 5)(x^2 - x - 7)$$`,
          answer: number('84'),
          steps: [
            { title: 'Put in x = 1', body: raw`Every power of $x$ becomes 1, so the value is the sum of the coefficients and the constant. You don't need to multiply it out: $$(3)(-4)(-7) = 84$$` },
          ],
        },
        {
          points: 5,
          text: raw`Find the sum of the two largest roots of the polynomial equation $$2x^4 - 17x^3 + 25x^2 + 74x - 120 = 0$$`,
          answer: number('9'),
          steps: [
            { title: 'Look for whole number roots', body: raw`They must be factors of 120. $x = 5$ works: $$1250 - 2125 + 625 + 370 - 120 = 0$$ Divide by $x - 5$ to get $2x^3 - 7x^2 - 10x + 24$.` },
            { title: 'Find another', body: raw`$x = 4$ works in that: $$128 - 112 - 40 + 24 = 0$$ Divide by $x - 4$ to get $2x^2 + x - 6$.` },
            { title: 'Factor the rest', body: raw`$$(2x - 3)(x + 2)$$ The roots are 5, 4, $\frac32$ and $-2$.` },
            { title: 'Add the two largest', body: raw`$$5 + 4 = 9$$` },
          ],
        },
      ],
    },
    areas: {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`The diagonals of the base of a square pyramid are each 10. The congruent sides of the 4 triangles of the upright sides are each 13. Find the volume of the pyramid.`,
          answer: number('200'),
          steps: [
            { title: 'Find the area of the base', body: raw`A square has half the product of its diagonals: $$\tfrac12 \cdot 10 \cdot 10 = 50$$` },
            { title: 'Find the height', body: raw`From the middle of the base to a corner is 5, and the edge up from that corner is 13. That is a 5-12-13 triangle, so the height is 12.` },
            { title: 'Find the volume', body: raw`$$\tfrac13 \cdot 50 \cdot 12 = 200$$` },
          ],
        },
        {
          points: 4,
          text: raw`Find the sum of the lengths of the 3 altitudes of an 8-15-17 triangle.`,
          answer: number('511/17'),
          steps: [
            { title: 'Find two of them', body: raw`$8^2 + 15^2 = 17^2$, so it is a right triangle. The legs 8 and 15 are two of the altitudes.` },
            { title: 'Find the third', body: raw`Write twice the area two ways: $$17h = 8 \cdot 15$$ $$h = \tfrac{120}{17} = 7\tfrac{1}{17}$$` },
            { title: 'Add', body: raw`$$8 + 15 + 7\tfrac{1}{17} = 30\tfrac{1}{17}$$` },
          ],
        },
        {
          points: 5,
          text: raw`A 7-24-25 triangle is rotated over its longest side to create a solid. What is the volume of the solid generated?`,
          answer: expression('9408π/25'),
          steps: [
            { title: 'Picture the solid', body: raw`It is two cones that share a base. Together their heights make the side of 25. The radius is the triangle's height to that side.`, figure: 'two-cones' },
            { title: 'Find the radius', body: raw`$$25r = 7 \cdot 24$$ $$r = \tfrac{168}{25} = 6.72$$` },
            { title: 'Find the volume', body: raw`The two cones have the same base, so add their heights: $$\tfrac13 \pi (6.72)^2 (25) = 376.32\pi$$ That is about 1182.2441.` },
          ],
        },
      ],
    },
    team: {
      calculators: true,
      problems: [
        {
          points: 3,
          category: 'similarity',
          text: raw`In the figure $\overline{AD} \perp \overline{AC}$, $\overline{BE} \perp \overline{DC}$, $DC = 35$, $AD = 15$, $BE = 8$. Find $AB$.`,
          figure: 'nested-right-triangles',
          answer: expression('10√10 - 56/3'),
          steps: [
            { title: 'Find AC', body: raw`$$AC = \sqrt{35^2 - 15^2} = \sqrt{1000} = 10\sqrt{10}$$` },
            { title: 'Find BC', body: raw`Triangles $BEC$ and $DAC$ share the angle at $C$, and each has a right angle, so they are similar: $$\frac{BC}{DC} = \frac{BE}{DA}$$ $$BC = \tfrac{8}{15} \cdot 35 = \tfrac{56}{3}$$` },
            { title: 'Subtract', body: raw`$$AB = 10\sqrt{10} - \tfrac{56}{3} \approx 12.9561$$` },
          ],
        },
        {
          points: 3,
          category: 'areas',
          text: raw`A right circular cone has a height of 10 cm and a slant height of 15 cm. Find its volume in cm³.`,
          answer: expression('1250π/3', { units: ['cm^3', 'cubic cm', 'cubic centimeters'] }),
          steps: [
            { title: 'Find the radius', body: raw`$$r^2 = 15^2 - 10^2 = 125$$` },
            { title: 'Find the volume', body: raw`$$\tfrac13 \pi (125)(10) = \tfrac{1250}{3}\pi \approx 1308.9969$$` },
          ],
        },
        {
          points: 3,
          category: 'counting',
          text: raw`What is the sum of the exponents of $x$ and $y$ in the $k\text{th}$ term of the expansion of $(x + y)^n$? Assume $1 \le k \le n$.`,
          answer: expression('n'),
          steps: [
            { title: 'Think about how a term is made', body: raw`$(x + y)^n$ is $n$ factors multiplied. Each term takes one letter, $x$ or $y$, from each factor.` },
            { title: 'Count the letters', body: raw`So every term has $n$ letters in all, and its exponents add to **n**. For example, $(x + y)^3$ has $3x^2y$, and $2 + 1 = 3$.` },
          ],
        },
        {
          points: 4,
          review: {
            kind: 'wording',
            pdf: raw`It says that there are two values, and then asks for the difference between these two terms.`,
            app: raw`The question says two values of $n$, and asks for the difference between these two values.`,
            why: raw`The answer, 25, is the difference between the two values of $n$, not between two terms of the sequence.`,
          },
          category: 'sequences',
          text: raw`The first three terms of an arithmetic sequence are 76, 72 and 68. There are two values of $n$ such that the sum of the first $n$ terms is 448. Find the absolute value of the difference between these two values.`,
          answer: number('25'),
          steps: [
            { title: 'Write the sum', body: raw`$$\tfrac n2\big[2(76) + (n - 1)(-4)\big] = 448$$ $$78n - 2n^2 = 448$$` },
            { title: 'Solve', body: raw`$$n^2 - 39n + 224 = 0$$ $$(n - 32)(n - 7) = 0$$` },
            { title: 'Subtract', body: raw`$$32 - 7 = 25$$` },
          ],
        },
        {
          points: 4,
          category: 'sequences',
          text: raw`Examine the pattern and determine how many more shaded squares than unshaded squares will be in the 100th diagram in the sequence.`,
          figure: 'square-pattern',
          answer: number('100'),
          steps: [
            { title: 'See how each diagram grows', body: raw`Each diagram adds an L-shaped border to the one before. The borders have 1, 3, 5, 7, … squares. They go unshaded, shaded, unshaded, shaded and so on.` },
            { title: 'Pair the borders', body: raw`The 100th diagram has 100 borders, which is 50 pairs of unshaded and then shaded. In each pair the shaded one has 2 more squares.` },
            { title: 'Multiply', body: raw`$$50 \cdot 2 = 100$$` },
          ],
        },
        {
          points: 4,
          category: 'polynomials',
          text: raw`Give the factorization of $1 + x^2 + x^4$ into two quadratic factors with real coefficients.`,
          answer: expression('(x² - x + 1)(x² + x + 1)', { form: 'factored' }),
          steps: [
            { title: 'Make a perfect square', body: raw`Add $x^2$ and take it away again: $$x^4 + 2x^2 + 1 - x^2$$ $$(x^2 + 1)^2 - x^2$$` },
            { title: 'Factor the difference of squares', body: raw`$$(x^2 + 1 - x)(x^2 + 1 + x)$$ $$= (x^2 - x + 1)(x^2 + x + 1)$$` },
          ],
        },
        {
          points: 5,
          category: 'counting',
          text: raw`How many 3-digit positive integers have an odd number of even digits?`,
          answer: number('450'),
          steps: [
            { title: 'Fix the first two digits', body: raw`There are $9 \cdot 10 = 90$ ways to choose the first two digits.` },
            { title: 'Choose the last digit', body: raw`If the first two have an odd number of even digits, the last must be odd. If not, it must be even. Either way there are 5 choices.` },
            { title: 'Multiply', body: raw`$$90 \cdot 5 = 450$$` },
          ],
        },
        {
          points: 5,
          category: 'areas',
          text: raw`A cylinder is inscribed in a cube touching all sides of the cube. If the longest diagonal of the cube is 20 units long, how long is the diameter of a sphere whose volume is equal to the volume of the cube outside the volume of the cylinder? Round to 4 decimal places.`,
          answer: expression('(20/√3)(6/π - 3/2)^(1/3)', { show: '8.5772', units: ['units'] }),
          steps: [
            { title: 'Find the cube’s edge', body: raw`The longest diagonal is $\sqrt3$ times the edge $e$: $$e = \frac{20}{\sqrt3}$$` },
            { title: 'Find the volume outside the cylinder', body: raw`The cylinder has radius $\frac e2$ and height $e$: $$e^3 - \pi\left(\tfrac e2\right)^2 e = e^3\left(1 - \tfrac\pi4\right) \approx 330.411$$` },
            { title: 'Find the sphere', body: raw`$$\tfrac43 \pi r^3 \approx 330.411$$ $$r^3 \approx 78.880$$ $$r \approx 4.28862$$` },
            { title: 'Double it', body: raw`The diameter is about **8.5772**.` },
          ],
        },
        {
          points: 5,
          category: 'polynomials',
          text: raw`The expression $$x^4 + 11x^3 + 30x^2 + 53x - 7$$ factors into two non-factorable quadratics with integral coefficients and constants. Find the sum of all the coefficients and constants of the two quadratics.`,
          answer: number('19'),
          steps: [
            { title: 'Set up the factors', body: raw`The constants multiply to $-7$. Try 7 and $-1$: $$(x^2 + ax + 7)(x^2 + cx - 1)$$` },
            { title: 'Match the x³ and x terms', body: raw`$$\begin{aligned} a + c &= 11 \\ 7c - a &= 53 \end{aligned}$$ Add them: $8c = 64$, so $c = 8$ and $a = 3$.` },
            { title: 'Check the x² term', body: raw`$$-1 + 3 \cdot 8 + 7 = 30$$ It matches.` },
            { title: 'Add all the numbers', body: raw`The quadratics are $x^2 + 3x + 7$ and $x^2 + 8x - 1$: $$(1 + 3 + 7) + (1 + 8 - 1) = 19$$` },
          ],
        },
      ],
    },
  },
};
