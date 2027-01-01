// December 2024, Meet 3. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
// Two Team questions have words added to fit the answer sheet: in 6, a and b are positive integers, and in
// 9, everyone sits in one row (around a table the answer would be 2/5).
import { raw, number, expression, complex } from './helpers.js';

export default {
  id: '2024-12',
  meet: 3,
  date: 'December 2024',
  rounds: {
    probability: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`If a number is chosen at random from the integers 1 to 20, inclusive, what is the probability that it is prime?`,
          answer: number('2/5'),
          steps: [
            { title: 'Count the primes', body: raw`They are 2, 3, 5, 7, 11, 13, 17 and 19. That is 8.` },
            { title: 'Divide', body: raw`$$\tfrac{8}{20} = \tfrac25$$` },
          ],
        },
        {
          points: 4,
          text: raw`A number is selected at random from all three-digit numbers that can be formed from the digits 1, 2, 3, 4, 5, 7, 9, without repetition of digits. What is the probability that the number selected is even?`,
          answer: number('2/7'),
          steps: [
            { title: 'Look at the last digit', body: raw`Only the last digit decides if a number is even. Each of the 7 digits is equally likely to be last.` },
            { title: 'Count the even digits', body: raw`Only 2 and 4 are even: $$\tfrac27$$` },
          ],
        },
        {
          points: 5,
          text: raw`A jar contains 5 red marbles, 2 green marbles, 6 yellow marbles and 3 blue marbles. If 6 marbles are chosen at random from the jar, what is the probability that 2 red marbles and no green marbles are selected?`,
          answer: number('45/286'),
          steps: [
            { title: 'Count the choices we want', body: raw`Choose 2 of the 5 red. The other 4 come from the 9 yellow and blue: $$\binom52 \binom94 = 10 \cdot 126 = 1260$$` },
            { title: 'Count all the choices', body: raw`$$\binom{16}{6} = 8008$$` },
            { title: 'Divide', body: raw`$$\tfrac{1260}{8008} = \tfrac{45}{286}$$` },
          ],
        },
      ],
    },
    exponents: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Simplify: $$\frac{\sqrt{144} + \sqrt{324}}{\sqrt{25} + \sqrt{169}}$$`,
          answer: number('5/3'),
          steps: [
            { title: 'Take the roots', body: raw`$$\frac{12 + 18}{5 + 13} = \frac{30}{18}$$` },
            { title: 'Simplify', body: raw`$$\frac{30}{18} = \frac53$$` },
          ],
        },
        {
          points: 4,
          text: raw`If $$\frac{4^{16} \cdot 6^{12} \cdot 12^8}{18^6 \cdot 24^4} = 2^a \cdot 3^b$$ find the value of $a + b$.`,
          answer: number('46'),
          steps: [
            { title: 'Write the top with 2s and 3s', body: raw`$$2^{32} \cdot (2^{12} \cdot 3^{12}) \cdot (2^{16} \cdot 3^8)$$ $$= 2^{60} \cdot 3^{20}$$` },
            { title: 'Write the bottom with 2s and 3s', body: raw`$$(2^6 \cdot 3^{12}) \cdot (2^{12} \cdot 3^4) = 2^{18} \cdot 3^{16}$$` },
            { title: 'Subtract exponents, then add', body: raw`$$2^{60 - 18} \cdot 3^{20 - 16} = 2^{42} \cdot 3^4$$ $$42 + 4 = 46$$` },
          ],
        },
        {
          points: 5,
          text: raw`Find the real value(s) of $y$ such that $$\sqrt{10 + 3y} + \frac{16}{\sqrt{10 + 3y}} = \sqrt{10 + 5y}$$`,
          answer: number('18'),
          steps: [
            { title: 'Clear the fraction', body: raw`Multiply both sides by $\sqrt{10 + 3y}$: $$10 + 3y + 16 = \sqrt{(10 + 3y)(10 + 5y)}$$` },
            { title: 'Square both sides', body: raw`$$(3y + 26)^2 = (10 + 3y)(10 + 5y)$$ $$9y^2 + 156y + 676$$ $$= 15y^2 + 80y + 100$$` },
            { title: 'Solve', body: raw`$$6y^2 - 76y - 576 = 0$$ $$3y^2 - 38y - 288 = 0$$ $$(3y + 16)(y - 18) = 0$$` },
            { title: 'Check both', body: raw`$y = -\frac{16}{3}$ makes $10 + 3y = -6$, and that has no real square root. $y = 18$ gives $8 + 2 = 10$, which is true. So $y = 18$.` },
          ],
        },
      ],
    },
    angles: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`A polygon has 5 times as many diagonals as it has sides. How many sides does it have?`,
          answer: number('13', { units: ['sides'] }),
          steps: [
            { title: 'Write an equation', body: raw`$$\frac{n(n - 3)}{2} = 5n$$` },
            { title: 'Solve', body: raw`Divide both sides by $n$, which isn’t 0: $$n - 3 = 10$$ $$n = 13$$` },
          ],
        },
        {
          points: 4,
          text: raw`Lines $FK$ and $HJ$ are parallel, and lines $MP$ and $NQ$ are parallel. $m\angle BAD = 80$, $m\angle CBD = 3x$ and $m\angle ABD = x$. Find $m\angle BDJ$.`,
          figure: 'parallel-pairs',
          answer: number('105', { units: ['degrees', '°'] }),
          steps: [
            { title: 'Find x', body: raw`$ABCD$ is a parallelogram, so the angles at $A$ and $B$ add to 180: $$80 + 3x + x = 180$$ $$x = 25$$` },
            { title: 'Find the two parts of angle BDJ', body: raw`Angle $BDC$ equals angle $ABD$ by alternate interior angles, so it is 25. Angle $CDJ$ equals angle $BAD$ by corresponding angles, so it is 80.`, figure: 'parallel-pairs-solved' },
            { title: 'Add', body: raw`$$25 + 80 = 105$$` },
          ],
        },
        {
          points: 5,
          text: raw`The number of sides of 2 regular polygons is $n$ and $n + 1$. The positive difference between an exterior angle of each polygon is 4 degrees. What is the positive difference between the number of diagonals in the polygons?`,
          answer: number('8'),
          steps: [
            { title: 'Write an equation', body: raw`$$\frac{360}{n} - \frac{360}{n + 1} = 4$$` },
            { title: 'Solve', body: raw`Multiply by $n(n + 1)$ and divide by 4: $$90(n + 1) - 90n = n(n + 1)$$ $$n(n + 1) = 90 = 9 \cdot 10$$ The polygons have 9 and 10 sides.` },
            { title: 'Count the diagonals', body: raw`$$\frac{9 \cdot 6}{2} = 27 \qquad \frac{10 \cdot 7}{2} = 35$$ $$35 - 27 = 8$$` },
          ],
        },
      ],
    },
    complex: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Let $A = 4 + 8i$ and $B = 8 - 4i$. $C$ = the product of $A$ and its complex conjugate. $D$ = the product of $B$ and its complex conjugate. Find the value of $C + D$.`,
          answer: number('160'),
          steps: [
            { title: 'Find C', body: raw`$$(4 + 8i)(4 - 8i) = 16 + 64 = 80$$` },
            { title: 'Find D', body: raw`$$(8 - 4i)(8 + 4i) = 64 + 16 = 80$$` },
            { title: 'Add', body: raw`$$80 + 80 = 160$$` },
          ],
        },
        {
          points: 4,
          text: raw`Find the complex number(s), that cannot be written as a real number, that satisfy the equation $$x^3 + 9x^2 + 29x + 30 = 0$$`,
          answer: complex('(-7 ± √11 i)/2'),
          steps: [
            { title: 'Find the real root', body: raw`Try $x = -2$: $$-8 + 36 - 58 + 30 = 0$$ It works.` },
            { title: 'Divide by x + 2', body: raw`$$x^3 + 9x^2 + 29x + 30$$ $$= (x + 2)(x^2 + 7x + 15)$$` },
            { title: 'Use the quadratic formula', body: raw`$$x = \frac{-7 \pm \sqrt{49 - 60}}{2} = \frac{-7 \pm \sqrt{11}\,i}{2}$$` },
          ],
        },
        {
          points: 5,
          text: raw`Let $\bar A$ = the complex conjugate of $A$. If $A = 2 + 4i$ and $$\frac{(3 + 2i)A - 4\bar A}{(2 - 3i)A \cdot \bar A} = \frac{a + bi}{c}$$ find $a + b + c$, where $a$, $b$ and $c$ are relatively prime and $c$ is positive.`,
          answer: number('89'),
          steps: [
            { title: 'Find the top', body: raw`$$(3 + 2i)(2 + 4i) = 6 + 16i - 8 = -2 + 16i$$ $$-2 + 16i - 4(2 - 4i) = -10 + 32i$$` },
            { title: 'Find the bottom', body: raw`$A \cdot \bar A = 4 + 16 = 20$, so the bottom is $20(2 - 3i)$. Divide the top and bottom by 2: $$\frac{-5 + 16i}{10(2 - 3i)}$$` },
            { title: 'Multiply by the conjugate', body: raw`$$\frac{(-5 + 16i)(2 + 3i)}{10(4 + 9)}$$ $$= \frac{-10 + 17i - 48}{130} = \frac{-58 + 17i}{130}$$` },
            { title: 'Add', body: raw`$$-58 + 17 + 130 = 89$$` },
          ],
        },
      ],
    },
    percent: {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`A full-length mirror is priced at \$80. The price is discounted by 20%. Then the discounted price is increased by 20%. What is the final price of the mirror?`,
          answer: number('76.80', { units: ['dollars'], show: '$76.80' }),
          steps: [
            { title: 'Take the discount', body: raw`$$80(0.80) = 64$$` },
            { title: 'Raise the new price', body: raw`$$64(1.20) = 76.80$$` },
          ],
        },
        {
          points: 4,
          text: raw`If $125_{10} = 325_x$, find the base $x$.`,
          answer: number('6'),
          steps: [
            { title: 'Write 325 in base x', body: raw`$$3x^2 + 2x + 5 = 125$$ $$3x^2 + 2x - 120 = 0$$` },
            { title: 'Solve', body: raw`$$(3x + 20)(x - 6) = 0$$ A base is positive, so $x = 6$.` },
            { title: 'Check', body: raw`$$3(36) + 2(6) + 5 = 125$$` },
          ],
        },
        {
          points: 5,
          text: raw`An item increased by 30% and is now priced at \$58.50. If instead, the item was decreased by 30%, by what percentage is the increased price greater than the decreased price? If expressing the percent as a decimal, write the percentage rounded to 4 decimal places.`,
          answer: number('600/7', { units: ['%', 'percent'], show: '85 5/7%' }),
          steps: [
            { title: 'Find the first price', body: raw`$$58.50 \div 1.3 = 45$$` },
            { title: 'Find the decreased price', body: raw`$$45(0.7) = 31.50$$` },
            { title: 'Compare', body: raw`$$\frac{58.50 - 31.50}{31.50} = \frac{27}{31.5} = \frac67$$ As a percent, $\frac{600}{7} = 85\frac57$, or about 85.7143%.` },
          ],
        },
      ],
    },
    team: {
      calculators: true,
      problems: [
        {
          points: 3,
          category: 'complex',
          text: raw`If $(4 + 3i)^2 + (4 - 3i) + 10$ yields $a + bi$, find $ab$.`,
          answer: number('441'),
          steps: [
            { title: 'Square', body: raw`$$(4 + 3i)^2 = 16 + 24i - 9 = 7 + 24i$$` },
            { title: 'Add the rest', body: raw`$$7 + 24i + 4 - 3i + 10 = 21 + 21i$$` },
            { title: 'Multiply', body: raw`$$21 \cdot 21 = 441$$` },
          ],
        },
        {
          points: 3,
          category: 'exponents',
          text: raw`If $64^{3x - 4} = 16^{5x - 7}$, find $32^{4x - 5}$.`,
          answer: number('32768'),
          steps: [
            { title: 'Write both sides with base 2', body: raw`$$2^{6(3x - 4)} = 2^{4(5x - 7)}$$` },
            { title: 'Solve for x', body: raw`$$18x - 24 = 20x - 28$$ $$x = 2$$` },
            { title: 'Find the value', body: raw`$$32^{4(2) - 5} = 32^3 = 32{,}768$$` },
          ],
        },
        {
          points: 3,
          category: 'complex',
          text: raw`If the solutions for the equation $5x^2 + 7x + 8 = 0$ are in the form $\dfrac{a \pm \sqrt b\,i}{c}$, find $a + b + c$.`,
          answer: number('114'),
          steps: [
            { title: 'Use the quadratic formula', body: raw`$$x = \frac{-7 \pm \sqrt{49 - 160}}{10}$$ $$= \frac{-7 \pm \sqrt{111}\,i}{10}$$` },
            { title: 'Add', body: raw`$$-7 + 111 + 10 = 114$$` },
          ],
        },
        {
          points: 4,
          category: 'angles',
          text: raw`6% of the measure of angle $A$ will produce the measure of the exterior angle of a regular 80-gon. 2.4% of angle $A$ will produce the measure of an exterior angle of a regular $n$-gon. Find $n$.`,
          answer: number('200'),
          steps: [
            { title: 'Find angle A', body: raw`The exterior angle of an 80-gon is $360 \div 80 = 4.5$ degrees. $$0.06A = 4.5$$ $$A = 75$$` },
            { title: 'Find the other exterior angle', body: raw`$$0.024(75) = 1.8$$` },
            { title: 'Find n', body: raw`$$360 \div 1.8 = 200$$` },
          ],
        },
        {
          points: 4,
          category: 'angles',
          text: raw`Twice the complement of one third of the supplement of an angle is six degrees larger than the sum of the angle’s complement and supplement. Find the supplement of the complement of the angle.`,
          answer: number('171', { units: ['degrees', '°'] }),
          steps: [
            { title: 'Write the first part', body: raw`Let the angle be $x$. A third of its supplement is $\frac{180 - x}{3}$. Twice the complement of that is $$2\left(90 - \frac{180 - x}{3}\right) = 60 + \tfrac23 x$$` },
            { title: 'Write the second part', body: raw`$$6 + (90 - x) + (180 - x) = 276 - 2x$$` },
            { title: 'Solve', body: raw`$$60 + \tfrac23 x = 276 - 2x$$ $$\tfrac83 x = 216$$ $$x = 81$$` },
            { title: 'Answer the question', body: raw`The complement is $90 - 81 = 9$. Its supplement is $180 - 9 = 171$.` },
          ],
        },
        {
          points: 4,
          review: {
            kind: 'wording',
            pdf: raw`It does not say what kind of numbers $a$ and $b$ are.`,
            app: raw`The question says that $a$ and $b$ are positive integers.`,
            why: raw`If $a$ and $b$ could be fractions, $a + b$ could be many more whole numbers. The sheet has 24, which needs integers.`,
          },
          category: 'number-theory',
          text: raw`How many positive integral values exist for $a + b$, where $a$ and $b$ are positive integers, $a + b < 200$ and $$\frac{a + b^{-1}}{a^{-1} + b} = 7$$`,
          answer: number('24'),
          steps: [
            { title: 'Simplify the fraction', body: raw`$$\frac{a + \frac1b}{\frac1a + b} = \frac{\;\frac{ab + 1}{b}\;}{\frac{1 + ab}{a}} = \frac ab$$` },
            { title: 'Use it', body: raw`$\frac ab = 7$, so $a = 7b$ and $a + b = 8b$.` },
            { title: 'Count', body: raw`$8b < 200$ means $b < 25$. So $b$ can be 1 to 24, which is **24** values.` },
          ],
        },
        {
          points: 5,
          category: 'probability',
          text: raw`A standard deck of playing cards consists of 52 cards divided into four suits: hearts, diamonds, clubs, and spades. Each suit contains thirteen cards: Ace, numbered cards from 2 to 10, and three face cards: Jack, Queen, and King. A Royal Straight Flush is the ace, king, queen, jack and 10 of the same suit. The probability of drawing a Royal Straight Flush in 5 cards is $\frac ab$, where $a$ and $b$ are relatively prime. Find $b$.`,
          answer: number('649740'),
          steps: [
            { title: 'Count all the 5-card hands', body: raw`$$\binom{52}{5} = 2{,}598{,}960$$` },
            { title: 'Count the Royal Straight Flushes', body: raw`There is one in each suit, so 4.` },
            { title: 'Simplify', body: raw`$$\frac{4}{2{,}598{,}960} = \frac{1}{649{,}740}$$ So $b = 649{,}740$.` },
          ],
        },
        {
          points: 5,
          category: 'angles',
          text: raw`A trapezoid has two adjacent right angles and legs of 8 and 11. If the shorter upper base is 15, find the sum of the lengths of the two diagonals.`,
          answer: expression('17 + √(346 + 30√57)'),
          steps: [
            { title: 'Draw it', body: raw`The leg of 8 makes the right angles, so it is the height. Drop a height from the other top corner. The small triangle’s base is $$\sqrt{11^2 - 8^2} = \sqrt{57}$$`, figure: 'right-trapezoid' },
            { title: 'Find the first diagonal', body: raw`$$\sqrt{8^2 + 15^2} = 17$$` },
            { title: 'Find the second diagonal', body: raw`The bottom base is $15 + \sqrt{57}$: $$\sqrt{8^2 + (15 + \sqrt{57})^2}$$ $$= \sqrt{64 + 225 + 30\sqrt{57} + 57}$$ $$= \sqrt{346 + 30\sqrt{57}} \approx 23.9269$$` },
            { title: 'Add', body: raw`$$17 + \sqrt{346 + 30\sqrt{57}} \approx 40.9269$$` },
          ],
        },
        {
          points: 5,
          review: {
            kind: 'wording',
            pdf: raw`It says that they sit at a large table with 12 chairs.`,
            app: raw`The question says that they sit in one row of 12 chairs at a large table.`,
            why: raw`The sheet has 1/5, which is right for a row. Around a table the answer would be 2/5.`,
          },
          category: 'probability',
          text: raw`At a Halloween party there are 3 witches, 4 roaches, 3 angels and 2 goblins. They all sit down to eat in one row of 12 chairs at a large table. The witches and angels decide to sit together. The goblins decide to sit together also, but the roaches will sit anywhere. What is the probability that the roaches will end up sitting together?`,
          answer: number('1/5'),
          steps: [
            { title: 'Count the groups to arrange', body: raw`The witches and angels are one block, and the goblins are another. With 4 separate roaches, that is 6 things in a row, which can be arranged $6! = 720$ ways.` },
            { title: 'Put the roaches together', body: raw`Now there are 3 blocks, arranged $3!$ ways. The roaches can switch places in $4!$ ways: $$3! \cdot 4! = 6 \cdot 24 = 144$$` },
            { title: 'Divide', body: raw`Switching places inside the other blocks happens the same number of ways in both counts, so it cancels. $$\tfrac{144}{720} = \tfrac15$$` },
          ],
        },
      ],
    },
  },
};
