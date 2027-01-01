// October 2024, Meet 1. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
// Team question 4 says that the segments are evenly spaced, which the PDF only shows with tick marks.
import { raw, number, expression, interval } from './helpers.js';

export default {
  id: '2024-10',
  meet: 1,
  date: 'October 2024',
  rounds: {
    'star-operations': {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`If $A * B = A^2 - B^2$, find $(4 * 3) * (5 * 2)$.`,
          answer: number('-392'),
          steps: [
            { title: 'Work inside the parentheses', body: raw`$$4 * 3 = 16 - 9 = 7$$ $$5 * 2 = 25 - 4 = 21$$` },
            { title: 'Do the last star', body: raw`$$7 * 21 = 49 - 441 = -392$$` },
          ],
        },
        {
          points: 4,
          text: raw`Given $X * Y * Z = X(Y - Z)$, find $$\big((8 * 7 * 3) * 12 * (4 * 2 * 6)\big) * 9 * 5$$`,
          answer: number('3584'),
          steps: [
            { title: 'Start with the inside parentheses', body: raw`$$8 * 7 * 3 = 8(7 - 3) = 32$$ $$4 * 2 * 6 = 4(2 - 6) = -16$$` },
            { title: 'Work out the next set', body: raw`$$32 * 12 * (-16) = 32(12 + 16) = 896$$` },
            { title: 'Finish', body: raw`$$896 * 9 * 5 = 896(9 - 5) = 3584$$` },
          ],
        },
        {
          points: 5,
          text: raw`The blocks in this diagram are arranged so that the value of each block is the square root of the product of the two values in the two blocks directly below this block. Find the number in the top block. Express your answer in simplest form.`,
          figure: 'blocks',
          answer: expression('36√5', { form: 'simplest' }),
          steps: [
            { title: 'Work down from 60', body: raw`Let $n$ be the block left of 36. Then $\sqrt{36n} = 60$, so $36n = 3600$ and $n = 100$.` },
            { title: 'Find the bottom row', body: raw`$\sqrt{625a} = 100$ gives $a = 16$. Then $\sqrt{16b} = 36$ gives $b = 81$.` },
            { title: 'Work back up the right side', body: raw`$$\sqrt{81 \cdot 1296} = 9 \cdot 36 = 324$$ $$\sqrt{36 \cdot 324} = 6 \cdot 18 = 108$$`, figure: 'blocks-solved' },
            { title: 'Find the top block', body: raw`$$\sqrt{60 \cdot 108} = \sqrt{6480}$$ $$= \sqrt{1296 \cdot 5} = 36\sqrt5$$` },
          ],
        },
      ],
    },
    inequalities: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Find all values of $x$ such that $|2x + 5| < 7$.`,
          answer: interval('-6 < x < 1'),
          steps: [
            { title: 'Write it without the absolute value', body: raw`$$-7 < 2x + 5 < 7$$` },
            { title: 'Solve', body: raw`Subtract 5, then divide by 2: $$-12 < 2x < 2$$ $$-6 < x < 1$$` },
          ],
        },
        {
          points: 4,
          text: raw`Solve for $x$: $$\frac{1}{x - 1} > 4$$`,
          answer: interval('1 < x < 5/4'),
          steps: [
            { title: 'Find the sign of x − 1', body: raw`The fraction must be more than 4, so it is positive. That means $x - 1 > 0$, so $x > 1$.` },
            { title: 'Multiply by x − 1', body: raw`It is positive, so the sign stays the same: $$1 > 4(x - 1)$$ $$5 > 4x$$ $$x < \tfrac54$$` },
            { title: 'Put them together', body: raw`$$1 < x < \tfrac54$$` },
          ],
        },
        {
          points: 5,
          text: raw`Find all values of $x$ such that $$\frac{6x^2 + 13x - 5}{|5x^3 - 10|} < 0$$`,
          answer: interval('-5/2 < x < 1/3'),
          steps: [
            { title: 'Look at the denominator', body: raw`An absolute value is never negative. So the fraction is negative just when the top is, as long as the bottom isn't 0. The bottom is 0 at $x = \sqrt[3]{2}$.` },
            { title: 'Factor the top', body: raw`$$(3x - 1)(2x + 5) < 0$$ The zeros are $x = \frac13$ and $x = -\frac52$. The product is negative between them.` },
            { title: 'Check the value we left out', body: raw`$\sqrt[3]{2}$ is more than 1, so it isn't between them, and nothing has to be taken out. $$-\tfrac52 < x < \tfrac13$$` },
          ],
        },
      ],
    },
    matrices: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`If $\begin{vmatrix} 8 & 3x - 6 \\ 7 & 2x - 1 \end{vmatrix} = -1$, find $x$.`,
          answer: number('7'),
          steps: [
            { title: 'Write out the determinant', body: raw`$$8(2x - 1) - 7(3x - 6) = -1$$ $$16x - 8 - 21x + 42 = -1$$` },
            { title: 'Solve', body: raw`$$-5x + 34 = -1$$ $$-5x = -35$$ $$x = 7$$` },
          ],
        },
        {
          points: 4,
          text: raw`Don and his sons went to an NBA game. They bought 5 hot dogs and 2 bags of popcorn for \$22.50. When they went a second time, they bought 6 hot dogs and 6 bags of popcorn for \$28.50, but the popcorn was half price. If they would have bought 5 hot dogs and 3 bags of popcorn at the first game, what would it have cost them?`,
          answer: number('25', { units: ['dollars'] }),
          steps: [
            { title: 'Write two equations', body: raw`6 bags at half price cost as much as 3 bags: $$\begin{aligned} 5h + 2p &= 22.50 \\ 6h + 3p &= 28.50 \end{aligned}$$` },
            { title: 'Eliminate p', body: raw`Multiply the first by 3 and the second by $-2$, then add: $$\begin{aligned} 15h + 6p &= 67.50 \\ -12h - 6p &= -57.00 \\ \hline 3h &= 10.50 \end{aligned}$$ $$h = 3.50$$` },
            { title: 'Find p', body: raw`$$5(3.50) + 2p = 22.50$$ $$p = 2.50$$` },
            { title: 'Find the new cost', body: raw`One more bag than the first game: $$22.50 + 2.50 = 25$$ It would have cost **\$25**.` },
          ],
        },
        {
          points: 5,
          text: raw`$$A = \begin{bmatrix} 2 & 1 \\ -1 & 3 \\ 3 & -2 \end{bmatrix} \text{ and } B = \begin{bmatrix} 4 & -2 & 3 \\ -3 & 2 & 1 \end{bmatrix}$$ Find the sum of the determinants of $AB$ and $BA$.`,
          answer: number('-21'),
          steps: [
            { title: 'Multiply AB', body: raw`$$AB = \begin{bmatrix} 5 & -2 & 7 \\ -13 & 8 & 0 \\ 18 & -10 & 7 \end{bmatrix}$$` },
            { title: 'Find its determinant', body: raw`The bottom row is the top row minus the middle row: $5 + 13 = 18$, $-2 - 8 = -10$ and $7 - 0 = 7$. When one row is made from the others like this, the determinant is **0**.` },
            { title: 'Multiply BA', body: raw`$$BA = \begin{bmatrix} 19 & -8 \\ -5 & 1 \end{bmatrix}$$ $$19(1) - (-8)(-5) = 19 - 40 = -21$$` },
            { title: 'Add', body: raw`$$0 + (-21) = -21$$` },
          ],
        },
      ],
    },
    'number-theory': {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Find the GCF of the following numbers: 75, 105, 120`,
          answer: number('15'),
          steps: [
            { title: 'Factor each number', body: raw`$$\begin{aligned} 75 &= 3 \cdot 5 \cdot 5 \\ 105 &= 3 \cdot 5 \cdot 7 \\ 120 &= 2 \cdot 2 \cdot 2 \cdot 3 \cdot 5 \end{aligned}$$` },
            { title: 'Multiply what they share', body: raw`$$3 \cdot 5 = 15$$` },
          ],
        },
        {
          points: 4,
          text: raw`How many integers between 1 and 100 are not divisible by 2, 3, 5 or 7?`,
          answer: number('21'),
          steps: [
            { title: 'See what is left', body: raw`A composite number up to 100 has a prime factor of 10 or less, which must be 2, 3, 5 or 7. So the numbers left are the primes bigger than 7.` },
            { title: 'List them', body: raw`11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89 and 97. There are **21**.` },
          ],
        },
        {
          points: 5,
          text: raw`Find the following sum expressed in base 5. $$234_6 + 234_8$$`,
          answer: number('2000', { units: ['(base 5)', 'base 5', 'base five', '_5'] }),
          steps: [
            { title: 'Change each number to base 10', body: raw`$$234_6 = 2(36) + 3(6) + 4 = 94$$ $$234_8 = 2(64) + 3(8) + 4 = 156$$` },
            { title: 'Add', body: raw`$$94 + 156 = 250$$` },
            { title: 'Change 250 to base 5', body: raw`The places in base 5 are 125, 25, 5 and 1. $250 = 2 \cdot 125$ exactly, so the sum is $2000_5$.` },
          ],
        },
      ],
    },
    similarity: {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`Two triangles are similar. The sides of one triangle are 6, 8 and 10. Two sides of the second triangle are $2\frac23$ and $3\frac13$. Find the third side of the second triangle.`,
          answer: number('2'),
          steps: [
            { title: 'Match the sides', body: raw`$2\frac23 = \frac83$ and $3\frac13 = \frac{10}{3}$. They are 8 and 10, each divided by 3.` },
            { title: 'Divide the last side too', body: raw`$$6 \div 3 = 2$$` },
          ],
        },
        {
          points: 4,
          text: raw`Given equilateral triangle $ABC$ with point $P$ on the base of the triangle as shown. What is the sum of the distances from $P$ to the other two sides of the triangle, that is, what is $PD + PE$? Use $s$ for the length of a side of the triangle and give your answer in terms of $s$.`,
          figure: 'equilateral-point',
          answer: expression('s√3/2'),
          steps: [
            { title: 'Find PD and PE', body: raw`The angles at $A$ and $C$ are 60°, so $APD$ and $CPE$ are 30°-60°-90° triangles. The longer leg is $\frac{\sqrt3}{2}$ of the hypotenuse: $$PD = \tfrac{\sqrt3}{2} AP \qquad PE = \tfrac{\sqrt3}{2} PC$$` },
            { title: 'Add', body: raw`$AP + PC$ is the whole side, $s$: $$PD + PE = \tfrac{\sqrt3}{2}(AP + PC) = \tfrac{\sqrt3}{2}s$$ That is the height of the triangle, wherever $P$ is.` },
          ],
        },
        {
          points: 5,
          text: raw`Given that $ABDE$ is a unit square with $F$ on segment $DE$ and $G$ on the extension of segment $AE$ such that $EF = EG$. $\overline{HG}$ is perpendicular to segment $\overline{AG}$. If $EF = x$, find the length of $HG$ in terms of $x$.`,
          figure: 'unit-square',
          answer: expression('x²'),
          steps: [
            { title: 'Draw a line across from H', body: raw`Let it meet $DE$ at $K$. Then $KH = EG = x$ and $KE = HG$.`, figure: 'unit-square-solved' },
            { title: 'Find similar triangles', body: raw`Triangles $BDF$ and $HKF$ each have a right angle, and their angles at $F$ are equal, so they are similar: $$\frac{KF}{KH} = \frac{DF}{BD}$$` },
            { title: 'Solve', body: raw`$KF = x - HG$ and $DF = 1 - x$: $$\frac{x - HG}{x} = \frac{1 - x}{1}$$ $$x - HG = x - x^2$$ $$HG = x^2$$` },
          ],
        },
      ],
    },
    team: {
      calculators: true,
      problems: [
        {
          points: 3,
          category: 'star-operations',
          text: raw`Given that $x \mathbin{@} y = x^2 - xy$, find the value of $b \mathbin{@} (b \mathbin{@} a)$. Give your answer without any parentheses.`,
          answer: expression('b² - b³ + ab²', { form: 'expanded' }),
          steps: [
            { title: 'Work inside the parentheses', body: raw`$$b \mathbin{@} a = b^2 - ab$$` },
            { title: 'Put that in for y', body: raw`$$b \mathbin{@} (b^2 - ab) = b^2 - b(b^2 - ab)$$ $$= b^2 - b^3 + ab^2$$` },
          ],
        },
        {
          points: 3,
          category: 'matrices',
          text: raw`Yellow weights each weigh the same, and blue weights each weigh the same on a scale. The right side of a scale has 7 yellow weights and 1 blue weight, and is lighter than the left side by 11 grams. The left side of the scale has 8 yellow weights and 1 blue weight. If the right side has one more blue weight and 3 fewer yellow weights, the scale would be in balance. Find the weight of a blue weight.`,
          answer: number('44', { units: ['grams', 'gram', 'g'] }),
          steps: [
            { title: 'Find a yellow weight', body: raw`The left side has one more yellow weight than the right and is 11 grams heavier: $$8y + b = 7y + b + 11$$ $$y = 11$$` },
            { title: 'Write the balanced scale', body: raw`The right side now has $7 - 3 = 4$ yellow and 2 blue: $$4y + 2b = 8y + b$$ $$b = 4y$$` },
            { title: 'Solve', body: raw`$$b = 4(11) = 44 \text{ grams}$$` },
          ],
        },
        {
          points: 3,
          category: 'number-theory',
          text: raw`Find the sum of all positive two-digit numbers such that the sum of the digits equals the product of the digits.`,
          answer: number('22'),
          steps: [
            { title: 'Write an equation', body: raw`Let the digits be $a$ and $b$: $$ab = a + b$$ $$ab - a - b + 1 = 1$$ $$(a - 1)(b - 1) = 1$$` },
            { title: 'Solve', body: raw`Two whole numbers multiply to 1 only when both are 1, or both are $-1$. $-1$ would make both digits 0, so $a = b = 2$. The only number is 22, so the sum is **22**.` },
          ],
        },
        {
          points: 4,
          review: {
            kind: 'wording',
            pdf: raw`Only the tick marks in the picture show that the segments are evenly spaced.`,
            app: raw`The question says it in words: the points divide the side into equal parts.`,
            why: raw`A student could miss the tick marks, and the problem cannot be solved without them. The answer is the same as the sheet.`,
          },
          category: 'similarity',
          text: raw`$\triangle AGM \sim \triangle AMN$. Segments are drawn from $B$, $C$, $D$, $E$ and $F$ to $\overline{AM}$ parallel to $\overline{GM}$. The points divide $\overline{AG}$ into equal parts. $AG = 40$, $GM = 20$ and $AM = 36$. Segments are drawn from the points on $\overline{AM}$, where the parallel segments meet, to $\overline{AN}$, all parallel to $\overline{MN}$. Find the length of the segment on $\overline{AN}$ which corresponds to $BF$ on $\overline{AG}$.`,
          figure: 'similar-fan',
          answer: number('21.6'),
          steps: [
            { title: 'Find what part of AG is BF', body: raw`The points cut $AG$ into 6 equal parts, and $BF$ is 4 of them: $\frac46 = \frac23$. Parallel lines keep the same ratios, so the matching segment is $\frac23$ of $AN$.` },
            { title: 'Find AN', body: raw`$$\frac{AG}{AM} = \frac{AM}{AN}$$ $$\frac{40}{36} = \frac{36}{AN}$$ $$AN = \frac{36 \cdot 36}{40} = 32.4$$` },
            { title: 'Take two thirds', body: raw`$$\tfrac23 \cdot 32.4 = 21.6$$` },
          ],
        },
        {
          points: 4,
          category: 'matrices',
          text: raw`Find the value of $x$ such that $$\begin{vmatrix} 4 & x \\ 2 & 3x \end{vmatrix} = \begin{vmatrix} 3 & 4 & -1 \\ 0 & 8 & x \\ 7 & 1 & 2 \end{vmatrix} + 1$$`,
          answer: number('-7'),
          steps: [
            { title: 'Find the left side', body: raw`$$4(3x) - 2x = 10x$$` },
            { title: 'Expand the 3 by 3 determinant along the top row', body: raw`$$3(16 - x) - 4(0 - 7x) - 1(0 - 56)$$ $$48 - 3x + 28x + 56$$ $$25x + 104$$` },
            { title: 'Solve', body: raw`$$10x = 25x + 104 + 1$$ $$-15x = 105$$ $$x = -7$$` },
          ],
        },
        {
          points: 4,
          category: 'inequalities',
          text: raw`Bob pays the boy next door \$5 each time he mows his lawn. If the lawn is mowed 4 times a month, it takes 1 hour and 1 gallon of gas each time. If he mows 3 times a month, it takes 1 hour and 45 minutes and 1.8 gallons of gas each time. What is the minimum price, to the nearest cent, that gas could be for Bob to save money by having the lawn mowed 4 times per month?`,
          answer: number('3.58', { units: ['dollars', 'per gallon', 'a gallon'] }),
          steps: [
            { title: 'Write the two costs', body: raw`Let gas cost $g$ dollars a gallon. 4 times costs $20 + 4g$. 3 times uses $3 \cdot 1.8 = 5.4$ gallons and costs $15 + 5.4g$. The boy is paid by the mowing, so the hours don't matter.` },
            { title: 'Make 4 times cheaper', body: raw`$$20 + 4g < 15 + 5.4g$$ $$5 < 1.4g$$ $$g > 3.5714\ldots$$` },
            { title: 'Round up', body: raw`\$3.57 isn't quite enough, so the lowest price is **\$3.58**.` },
          ],
        },
        {
          points: 5,
          category: 'number-theory',
          text: raw`How many pairs of positive integers $(a, b)$ with $a + b \le 100$ satisfy the equation $$\frac{a + b^{-1}}{a^{-1} + b} = 13\,?$$`,
          answer: number('7'),
          steps: [
            { title: 'Simplify the fraction', body: raw`$$a + \frac1b = \frac{ab + 1}{b} \qquad \frac1a + b = \frac{1 + ab}{a}$$ Divide, and $ab + 1$ cancels: $$\frac{ab + 1}{b} \cdot \frac{a}{1 + ab} = \frac ab$$` },
            { title: 'Solve', body: raw`$\frac ab = 13$, so $a = 13b$. Then $$13b + b \le 100$$ $$b \le 7\tfrac17$$` },
            { title: 'Count the pairs', body: raw`$b$ can be 1 through 7: $(13, 1)$, $(26, 2)$, $(39, 3)$ and so on up to $(91, 7)$. There are **7**.` },
          ],
        },
        {
          points: 5,
          category: 'star-operations',
          text: raw`$a * b = a(a - b) - (b - a^2)$. Find the sum of the values of $x * (x + 1)$, where $x$ takes on the integers 1 through 8.`,
          answer: number('124'),
          steps: [
            { title: 'Put in a = x and b = x + 1', body: raw`$$x(-1) - (x + 1 - x^2)$$ $$= x^2 - 2x - 1$$` },
            { title: 'Find each value', body: raw`$$\begin{array}{c|cccccccc} x & 1 & 2 & 3 & 4 & 5 & 6 & 7 & 8 \\ \hline & -2 & -1 & 2 & 7 & 14 & 23 & 34 & 47 \end{array}$$` },
            { title: 'Add', body: raw`$$-2 - 1 + 2 + 7 + 14 + 23 + 34 + 47$$ $$= 124$$` },
          ],
        },
        {
          points: 5,
          category: 'number-theory',
          text: raw`What is the smallest positive integer with more than 13 positive divisors?`,
          answer: number('120'),
          steps: [
            { title: 'Count divisors from the prime factors', body: raw`Add 1 to each exponent, then multiply. For example, $6 = 2^1 \cdot 3^1$ has $2 \cdot 2 = 4$ divisors: 1, 2, 3 and 6.` },
            { title: 'Find the smallest number for each count', body: raw`Put the bigger exponents on the smaller primes: $$\begin{array}{c|l} \text{divisors} & \text{smallest number} \\ \hline 14 & 2^6 \cdot 3 = 192 \\ 15 & 2^4 \cdot 3^2 = 144 \\ 16 & 2^3 \cdot 3 \cdot 5 = 120 \\ 18 & 2^2 \cdot 3^2 \cdot 5 = 180 \\ 20 & 2^4 \cdot 3 \cdot 5 = 240 \end{array}$$` },
            { title: 'Pick the smallest', body: raw`Every number under 120 has 12 divisors or fewer, so the answer is **120**.` },
          ],
        },
      ],
    },
  },
};
