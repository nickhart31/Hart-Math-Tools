// November 2021, Meet 2. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
import { raw, number, expression } from './helpers.js';

export default {
  id: '2021-11',
  meet: 2,
  date: 'November 2021',
  rounds: {
    ratio: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Three pumpkins are weighed, and each weighs an integer number of pounds. Pumpkin A weighs 42 pounds, which is 3/8 of the total weight of all three pumpkins. If pumpkin A weighs more than either of the other two, find the least possible weight of the lightest of the three pumpkins.`,
          answer: number('29', { units: ['pounds', 'lbs', 'lb'] }),
          steps: [
            { title: 'Find the total weight', body: raw`$$\tfrac38 T = 42$$ $$T = 42 \cdot \tfrac83 = 112$$` },
            { title: 'Find what the other two weigh together', body: raw`$$112 - 42 = 70$$` },
            { title: 'Make one as heavy as it can be', body: raw`It must weigh less than 42 pounds, so at most 41. Then the lightest weighs $$70 - 41 = 29 \text{ pounds}$$` },
          ],
        },
        {
          points: 4,
          text: raw`If $\dfrac{1 + A}{7 + A} = \dfrac34$ and $\dfrac{1 + B}{7 + B} = \dfrac{94}{97}$, find $\dfrac BA$.`,
          answer: number('11'),
          steps: [
            { title: 'Find A', body: raw`Cross multiply: $$4 + 4A = 21 + 3A$$ $$A = 17$$` },
            { title: 'Find B', body: raw`$$97 + 97B = 658 + 94B$$ $$3B = 561$$ $$B = 187$$` },
            { title: 'Divide', body: raw`$$\frac BA = \frac{187}{17} = 11$$` },
          ],
        },
        {
          points: 5,
          text: raw`In a count of school pride tokens, it is determined that Alice has 2.5 times as many as Bert, Celeste has 1/3 as many as Donald, Evie has 5/7 as many as Felix, Bert has twice as many as Felix, and Alice has 3 times as many as Celeste. If Bert gives 6 pride tokens to Felix, the group consisting of Alice and Bert would have the same number of tokens as the group consisting of Donald, Evie and Felix. How many tokens does Celeste have?`,
          answer: number('70', { units: ['tokens'] }),
          steps: [
            { title: 'Write everyone using Felix', body: raw`Let Felix have $f$. $$\begin{aligned} \text{Bert} &= 2f \\ \text{Alice} &= 2.5(2f) = 5f \\ \text{Evie} &= \tfrac57 f \\ \text{Celeste} &= \tfrac13(5f) = \tfrac53 f \\ \text{Donald} &= 3 \cdot \tfrac53 f = 5f \end{aligned}$$` },
            { title: 'Move 6 tokens from Bert to Felix', body: raw`$$5f + 2f - 6 = 5f + \tfrac57 f + f + 6$$ $$7f - 6 = \tfrac{47}{7}f + 6$$` },
            { title: 'Solve', body: raw`$$\tfrac{2}{7}f = 12$$ $$f = 42$$` },
            { title: 'Find Celeste’s tokens', body: raw`$$\tfrac53 \cdot 42 = 70$$` },
          ],
        },
      ],
    },
    sequences: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`A 50-term arithmetic sequence has a first term of 1 and a last term of 92. Find the second term.`,
          answer: number('20/7'),
          steps: [
            { title: 'Find the common difference', body: raw`There are 49 steps from the 1st term to the 50th: $$d = \frac{92 - 1}{49} = \frac{91}{49} = \frac{13}{7}$$` },
            { title: 'Add it once', body: raw`$$1 + \tfrac{13}{7} = \tfrac{20}{7} = 2\tfrac67$$` },
          ],
        },
        {
          points: 4,
          text: raw`Sand is passing through two hourglass shapes from top to bottom. The bigger glass has 2000 mg of sand passing through in the first minute and it decreases at a rate of 0.8% each subsequent minute thereafter. The smaller glass has 1800 mg of sand passing through in the first minute and it decreases at a rate of 1.2% each subsequent minute. If both hourglass shapes are allowed to operate an infinite number of minutes, find the sum of the measures of sand that must be in the two glasses. Give your answer in grams.`,
          answer: number('400', { units: ['grams', 'gram', 'g'] }),
          steps: [
            { title: 'Use the infinite geometric sum', body: raw`Each minute has a fixed part of the sand of the minute before, so the sum is $\frac{a}{1 - r}$.` },
            { title: 'Bigger glass', body: raw`$r = 1 - 0.008$, so $1 - r = 0.008$: $$\frac{2000}{0.008} = 250{,}000 \text{ mg}$$` },
            { title: 'Smaller glass', body: raw`$$\frac{1800}{0.012} = 150{,}000 \text{ mg}$$` },
            { title: 'Add, and change to grams', body: raw`$$400{,}000 \text{ mg} = 400 \text{ grams}$$` },
          ],
        },
        {
          points: 5,
          text: raw`Find the sum of the series $$15 + 16 + 18 + 32 + 33 + 35$$ $$+\, 49 + 50 + 52 + 66 + 67 + 69$$ $$+ \cdots + 134 + 135 + 137$$`,
          answer: number('1820'),
          steps: [
            { title: 'Group the terms in threes', body: raw`Each group is 17 more than the one before: 15, 32, 49 and so on, up to 134. $134 - 15 = 119 = 7 \cdot 17$, so there are 8 groups.` },
            { title: 'Add the three arithmetic series', body: raw`The sum is the number of terms times the average of the first and last: $$\begin{aligned} 15 + \cdots + 134 &= 8 \cdot \tfrac{149}{2} = 596 \\ 16 + \cdots + 135 &= 8 \cdot \tfrac{151}{2} = 604 \\ 18 + \cdots + 137 &= 8 \cdot \tfrac{155}{2} = 620 \end{aligned}$$` },
            { title: 'Add them', body: raw`$$596 + 604 + 620 = 1820$$` },
          ],
        },
      ],
    },
    counting: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Five dice are rolled. Each cube has a different number 1 through 6 on its six sides. The numbers showing on the top of each die are then added. How many different sums are possible?`,
          answer: number('26'),
          steps: [
            { title: 'Find the smallest and largest sums', body: raw`All 1s make 5, and all 6s make 30.` },
            { title: 'Count the sums', body: raw`You can raise the sum by 1 each time by turning one die, so every sum from 5 to 30 is possible: $$30 - 5 + 1 = 26$$` },
          ],
        },
        {
          points: 4,
          text: raw`Raven vows to wear a different outfit each weekday, Monday through Friday, of each week beginning on Monday, November 8. For her, an outfit consists of one of her 5 tops, one of her 3 pairs of jeans and one of her 2 pairs of sneakers. She considers any two outfits different unless they consist of the same top, the same pair of jeans and the same pair of sneakers. If she continues to do this until she is finished, what is her finishing date (month and day number)? Note: she never wears one sneaker from one pair with one from another.`,
          answer: { type: 'date', value: 'December 17' },
          steps: [
            { title: 'Count the outfits', body: raw`$$5 \cdot 3 \cdot 2 = 30$$` },
            { title: 'Count the weeks', body: raw`She wears 5 a week, so it takes 6 weeks.` },
            { title: 'Find the last Friday', body: raw`The Mondays are November 8, 15, 22, 29, December 6 and 13. The Friday of that last week is **December 17**.` },
          ],
        },
        {
          points: 5,
          text: raw`Find the least integer value of $n$, where $n \ge 2$, for which the coefficient of the term containing $y^2$ in the expansion of $(2x + 5y)^n$ is greater than 1000.`,
          answer: number('5'),
          steps: [
            { title: 'Write the coefficient', body: raw`The $y^2$ term uses $5y$ twice and $2x$ the other $n - 2$ times: $$\binom n2 \cdot 2^{n-2} \cdot 5^2$$` },
            { title: 'Try values of n', body: raw`$$\begin{aligned} n = 4{:}&\quad 6 \cdot 4 \cdot 25 = 600 \\ n = 5{:}&\quad 10 \cdot 8 \cdot 25 = 2000 \end{aligned}$$ It grows with $n$, so the least value is **5**.` },
          ],
        },
      ],
    },
    polynomials: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Find the numerical remainder when $3x^2 - 7x - 4$ is divided by $x - 1$.`,
          answer: number('-8'),
          steps: [
            { title: 'Use the Remainder Theorem', body: raw`The remainder when you divide by $x - 1$ is the value at $x = 1$.` },
            { title: 'Put in 1', body: raw`$$3(1)^2 - 7(1) - 4 = -8$$` },
          ],
        },
        {
          points: 4,
          text: raw`For how many values of $k$ will $x^2 - kx - 48$ have two distinct integer roots?`,
          answer: number('10'),
          steps: [
            { title: 'Use the product of the roots', body: raw`The roots multiply to $-48$ and add to $k$. So one is positive and one is negative, and they are always different.` },
            { title: 'List the factor pairs of 48', body: raw`1 and 48, 2 and 24, 3 and 16, 4 and 12, 6 and 8. That is 5 pairs.` },
            { title: 'Choose the signs', body: raw`In each pair either number can be the negative one. The sums are $\pm47$, $\pm22$, $\pm13$, $\pm8$ and $\pm2$, which is **10** values of $k$.` },
          ],
        },
        {
          points: 5,
          text: raw`The function $$f(x) = x^4 - 12x^3 + 52x^2 - 96x + 68$$ is graphed for $-100 \le x \le 100$. In tracing the graph from left to right, how many times does one cross from one side of the line $y = 4$ to the other?`,
          answer: number('0', { units: ['times'] }),
          steps: [
            { title: 'Compare f(x) with 4', body: raw`$$f(x) - 4 = x^4 - 12x^3 + 52x^2 - 96x + 64$$` },
            { title: 'Factor', body: raw`It is a perfect square: $$(x^2 - 6x + 8)^2 = (x - 2)^2(x - 4)^2$$` },
            { title: 'Look at the sign', body: raw`A square is never negative, so the graph is never below $y = 4$. It touches the line at $x = 2$ and $x = 4$ but turns back. It crosses **0** times.` },
          ],
        },
      ],
    },
    areas: {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`The sum of the lengths of the diagonals of a rhombus is 10 inches and their positive difference is 4 inches. Find the area of the rhombus.`,
          answer: number('10.5', { units: ['square inches', 'sq in', 'in^2'] }),
          steps: [
            { title: 'Find the diagonals', body: raw`$$\begin{aligned} a + b &= 10 \\ a - b &= 4 \end{aligned}$$ Add them: $2a = 14$, so $a = 7$ and $b = 3$.` },
            { title: 'Use the area formula', body: raw`A rhombus has half the product of its diagonals: $$\tfrac12 \cdot 7 \cdot 3 = 10.5$$` },
          ],
        },
        {
          points: 4,
          text: raw`A rectangular sheet of paper $a$ inches by $x$ inches, where $x \ge a$, is cut into three congruent pieces by two straight cuts as shown. Find the number of square inches in the original rectangle in terms of $x$.`,
          figure: 'three-pieces',
          answer: expression('2x²/3'),
          steps: [
            { title: 'Find the size of each piece', body: raw`The left piece is $a$ tall. The two on the right share that height, so each is $\frac a2$ tall. All three match, so each piece is $a$ by $\frac a2$.` },
            { title: 'Write x using a', body: raw`Across the top are a short side and a long side: $$x = \tfrac a2 + a = \tfrac32 a$$ $$a = \tfrac23 x$$` },
            { title: 'Find the area', body: raw`$$a \cdot x = \tfrac23 x^2$$` },
          ],
        },
        {
          points: 5,
          text: raw`The area of rectangle $ABCD$ is 48. The midpoint of $AB$ is $M$ and $N$ is 1/3 the distance from $C$ to $B$. Find the area of triangle $DMN$.`,
          figure: 'rectangle-triangle',
          answer: number('20'),
          steps: [
            { title: 'Cut off the three outside triangles', body: raw`Let the rectangle be $b$ wide and $h$ tall, so $bh = 48$.` },
            { title: 'Find their areas', body: raw`$$\begin{aligned} ADM &= \tfrac12 \cdot b \cdot \tfrac h2 = \tfrac{48}{4} = 12 \\ DCN &= \tfrac12 \cdot \tfrac b3 \cdot h = \tfrac{48}{6} = 8 \\ MBN &= \tfrac12 \cdot \tfrac{2b}{3} \cdot \tfrac h2 = \tfrac{48}{6} = 8 \end{aligned}$$` },
            { title: 'Subtract', body: raw`$$48 - 12 - 8 - 8 = 20$$` },
          ],
        },
      ],
    },
    team: {
      calculators: true,
      problems: [
        {
          points: 3,
          category: 'counting',
          text: raw`How many 4-digit positive integers are palindromes?`,
          answer: number('90'),
          steps: [
            { title: 'Choose the digits', body: raw`A palindrome reads the same backwards. The first digit can be 1 to 9, and the last must match it. The second can be 0 to 9, and the third must match it.` },
            { title: 'Multiply', body: raw`$$9 \cdot 10 = 90$$` },
          ],
        },
        {
          points: 3,
          category: 'ratio',
          text: raw`The fan on an air cleaner has three settings: OFF; LOW (550 RPM); and HIGH (1330 RPM). How many more revolutions per second does the fan make at the HIGH setting than at the LOW setting?`,
          answer: number('13'),
          steps: [
            { title: 'Subtract', body: raw`$$1330 - 550 = 780 \text{ per minute}$$` },
            { title: 'Change minutes to seconds', body: raw`$$780 \div 60 = 13 \text{ per second}$$` },
          ],
        },
        {
          points: 3,
          category: 'areas',
          text: raw`The ratio of the volumes of two spheres is $8 : 27$. If the surface area of the smaller sphere is $64\pi$, what is the radius of the larger sphere?`,
          answer: number('6'),
          steps: [
            { title: 'Find the smaller radius', body: raw`$$4\pi r^2 = 64\pi$$ $$r = 4$$` },
            { title: 'Find the ratio of the radii', body: raw`Volumes go with the cube of the radius: $$\sqrt[3]{\tfrac{8}{27}} = \tfrac23$$` },
            { title: 'Find the larger radius', body: raw`$$4 \div \tfrac23 = 6$$` },
          ],
        },
        {
          points: 4,
          category: 'counting',
          text: raw`If the constant term of $\left(km^2 - \dfrac{1}{4m}\right)^9$ is 84, then give the value of the coefficient $k$.`,
          answer: number('16'),
          steps: [
            { title: 'Find which term is constant', body: raw`The powers of $m$ must cancel. Each $m^2$ needs two of $\frac1m$, so the 9 factors split into 3 and 6.` },
            { title: 'Write the constant term', body: raw`$$\binom 93 k^3 \left(-\tfrac14\right)^6 = 84 \cdot \frac{k^3}{4^6}$$` },
            { title: 'Solve', body: raw`$$84 \cdot \frac{k^3}{4^6} = 84$$ $$k^3 = 4^6$$ $$k = 4^2 = 16$$` },
          ],
        },
        {
          points: 4,
          category: 'polynomials',
          text: raw`For polynomial $$P(x) = -3x^4 - 2x^3 + kx^2 + 5x + 4,$$ $P(2) = -26$. Find $P(-3)$.`,
          answer: number('-146'),
          steps: [
            { title: 'Use P(2) to find k', body: raw`$$-48 - 16 + 4k + 10 + 4 = -26$$ $$4k - 50 = -26$$ $$k = 6$$` },
            { title: 'Find P(−3)', body: raw`$$-3(81) - 2(-27) + 6(9) + 5(-3) + 4$$ $$-243 + 54 + 54 - 15 + 4 = -146$$` },
          ],
        },
        {
          points: 4,
          category: 'areas',
          text: raw`A liter is defined as the volume of a cube measuring 10 cm on a side. Find the volume in liters of a tank in the shape of a right circular cylinder with height of 4 m and a base diameter of 1 m. Round to the nearest integer.`,
          answer: number('3142', { units: ['liters', 'l'] }),
          steps: [
            { title: 'Find the volume in cubic meters', body: raw`The radius is $\frac12$ m: $$\pi \left(\tfrac12\right)^2 \cdot 4 = \pi$$` },
            { title: 'Change to liters', body: raw`10 cm is a tenth of a meter, so a cubic meter holds $10^3 = 1000$ liters. $$1000\pi \approx 3141.59$$ That rounds to **3142** liters.` },
          ],
        },
        {
          points: 5,
          category: 'sequences',
          text: raw`Find the sum of the first 7 terms of the sequence $270, 180, 120, \ldots$`,
          answer: number('20590/27'),
          steps: [
            { title: 'Find the common ratio', body: raw`$$\frac{180}{270} = \frac23$$` },
            { title: 'Use the sum formula', body: raw`$$\frac{270\left(1 - \left(\frac23\right)^7\right)}{1 - \frac23} = 810\left(1 - \tfrac{128}{2187}\right)$$` },
            { title: 'Simplify', body: raw`$$810 - \tfrac{1280}{27} = \tfrac{20590}{27}$$ $$= 762\tfrac{16}{27} \approx 762.5926$$` },
          ],
        },
        {
          points: 5,
          category: 'polynomials',
          text: raw`Find the largest positive value attained by the function $f$, if $$f(x) = \sqrt{8x - x^2} - \sqrt{14x - x^2 - 48}$$`,
          answer: expression('2√3'),
          steps: [
            { title: 'Find where f exists', body: raw`$8x - x^2 \ge 0$ when $0 \le x \le 8$. The second root is $\sqrt{(x - 6)(8 - x)}$, which needs $6 \le x \le 8$. So $x$ must be from 6 to 8.` },
            { title: 'Rewrite it', body: raw`Both roots have a factor of $\sqrt{8 - x}$: $$f(x) = \sqrt{8 - x}\left(\sqrt x - \sqrt{x - 6}\right)$$` },
            { title: 'See how it changes', body: raw`From 6 to 8, $\sqrt{8 - x}$ gets smaller. $\sqrt x - \sqrt{x - 6}$ gets smaller too, because $\sqrt{x - 6}$ grows faster. So the largest value is at $x = 6$.` },
            { title: 'Find f(6)', body: raw`$$\sqrt{48 - 36} - \sqrt0 = \sqrt{12} = 2\sqrt3$$` },
          ],
        },
        {
          points: 5,
          category: 'areas',
          text: raw`The spherical ball of radius $R$ in a certain sport has a core of radius $\frac R2$. Half of the mass of the ball is in this core. Let $p_{\text{core}}$ equal the mass density of the core and $p_{\text{non-core}}$ equal the mass density of the non-core region of the ball, both measured in units of mass divided by units of volume. Find the ratio of $p_{\text{core}}$ to $p_{\text{non-core}}$.`,
          answer: { type: 'ratio', value: '7:1' },
          steps: [
            { title: 'Compare the volumes', body: raw`The core has half the radius, so it has $\left(\frac12\right)^3 = \frac18$ of the volume. The rest of the ball is $\frac78$.` },
            { title: 'Compare the densities', body: raw`The masses are equal, and the outside has 7 times the volume. So the core is 7 times as dense: $$7 : 1$$` },
          ],
        },
      ],
    },
  },
};
