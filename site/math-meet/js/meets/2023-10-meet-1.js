// October 2023, Meet 1. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
// One place differs from the PDF: Team question 7 asks for 4C where the PDF prints 4D, as its own solution does.
import { raw, number, expression, interval, pair } from './helpers.js';

export default {
  id: '2023-10',
  meet: 1,
  date: 'October 2023',
  rounds: {
    'star-operations': {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Let $a * b = 2a^2 - 3b$ and $m \mathbin{@} n = 3n - 6m^2$. Find the value of $$(4 * 10) \mathbin{@} (5 * 12)$$`,
          answer: number('18'),
          steps: [
            { title: 'Work out each star', body: raw`$$4 * 10 = 2(4)^2 - 3(10) = 32 - 30 = 2$$ $$5 * 12 = 2(5)^2 - 3(12) = 50 - 36 = 14$$` },
            { title: 'Do the @ operation', body: raw`Here $m = 2$ and $n = 14$: $$2 \mathbin{@} 14 = 3(14) - 6(2)^2 = 42 - 24 = 18$$` },
          ],
        },
        {
          points: 4,
          text: raw`If $p * q = p\sqrt{p^2 + q}$, $\; r \wedge s = s(r - s)^2$, and $a \otimes b = \sqrt{b^2 - 5a} + ab$, find the value of $$(8 * 17) + \big((10 \wedge 8) + (4 \otimes 6)\big)^2$$`,
          answer: number('3672'),
          steps: [
            { title: 'Work out 8 * 17', body: raw`$$8\sqrt{8^2 + 17} = 8\sqrt{81} = 72$$` },
            { title: 'Work out 10 ∧ 8', body: raw`$$8(10 - 8)^2 = 8 \cdot 4 = 32$$` },
            { title: 'Work out 4 ⊗ 6', body: raw`$$\sqrt{6^2 - 5(4)} + 4 \cdot 6 = \sqrt{16} + 24 = 28$$` },
            { title: 'Put them together', body: raw`$$72 + (32 + 28)^2 = 72 + 3600 = 3672$$` },
          ],
        },
        {
          points: 5,
          text: raw`Eva saw a sun hat in a store, but it cost more than she was willing to pay. By the time she came back to check it out, the price had gone through several revisions. The hat had been reduced by 40%. Then that price was reduced by 20%. Then that new price was increased by 20%. She bought it at this time for \$46.08. What was the price of the hat when she saw it the first time?`,
          answer: number('80', { units: ['dollars'] }),
          steps: [
            { title: 'Turn each change into a multiplier', body: raw`Let $p$ be the first price. Taking off 40% leaves 0.6 of it. Taking off 20% leaves 0.8. Adding 20% makes 1.2.` },
            { title: 'Multiply them', body: raw`$$1.2 \cdot 0.8 \cdot 0.6\,p = 0.576p$$` },
            { title: 'Solve', body: raw`$$0.576p = 46.08$$ $$p = 80$$ The hat was **\$80** at first.` },
          ],
        },
      ],
    },
    inequalities: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`The solutions for $x$ in the equation $|7x + 8| = 69$ are $a$ and $b$. Find the largest possible value of $a - b$.`,
          answer: number('138/7'),
          steps: [
            { title: 'Split the absolute value', body: raw`$7x + 8$ is 69 or $-69$: $$7x = 61 \quad\text{or}\quad 7x = -77$$ $$x = \tfrac{61}{7} \quad\text{or}\quad x = -11$$` },
            { title: 'Take the smaller from the larger', body: raw`$$\tfrac{61}{7} - (-11) = \tfrac{61}{7} + \tfrac{77}{7} = \tfrac{138}{7} = 19\tfrac57$$` },
          ],
        },
        {
          points: 4,
          text: raw`3 siblings of different ages between 10 and 20 are Ashley, Ben and Carl. Ashley is older than 11, Ben is younger than 19 and Carl is less than 13. The sum of Ashley's and Ben's ages is 33. The sum of Ben's and Carl's ages is 29. What is the largest sum of all their ages?`,
          answer: number('45'),
          steps: [
            { title: 'Start with Carl', body: raw`Carl is over 10 and under 13, so he is 11 or 12.` },
            { title: 'Find the others', body: raw`Ben is $29 - \text{Carl}$, and Ashley is $33 - \text{Ben}$: $$\begin{array}{ccc|c} \text{Carl} & \text{Ben} & \text{Ashley} & \text{sum} \\ \hline 11 & 18 & 15 & 44 \\ 12 & 17 & 16 & 45 \end{array}$$ Both rows follow all the rules.` },
            { title: 'Pick the larger sum', body: raw`The largest sum is **45**.` },
          ],
        },
        {
          points: 5,
          text: raw`Find all values of $x$, such that $$\frac{4}{3x + 1} \le \frac{5}{2x - 7}$$`,
          answer: interval('-33/7 ≤ x < -1/3 or x > 7/2'),
          steps: [
            { title: 'Move everything to one side', body: raw`$$\frac{4}{3x + 1} - \frac{5}{2x - 7} \le 0$$ $$\frac{4(2x - 7) - 5(3x + 1)}{(3x + 1)(2x - 7)} \le 0$$ $$\frac{-7x - 33}{(3x + 1)(2x - 7)} \le 0$$` },
            { title: 'Find the critical points', body: raw`The top is 0 at $x = -\frac{33}{7} = -4\frac57$. The bottom is 0 at $x = -\frac13$ and $x = \frac72$.` },
            { title: 'Test a number in each part', body: raw`$$\begin{array}{c|c|c} x & \text{left and right} & \text{true?} \\ \hline -5 & -\frac{4}{14} \le -\frac{5}{17} & \text{no} \\ -2 & -\frac45 \le -\frac{5}{11} & \text{yes} \\ 1 & 1 \le -1 & \text{no} \\ 4 & \frac{4}{13} \le 5 & \text{yes} \end{array}$$` },
            { title: 'Check the ends', body: raw`At $x = -\frac{33}{7}$ both sides are $-\frac{7}{23}$, and the sign is $\le$, so it counts. $-\frac13$ and $\frac72$ make a denominator 0, so they don't. $$-\tfrac{33}{7} \le x < -\tfrac13 \;\text{ or }\; x > \tfrac72$$` },
          ],
        },
      ],
    },
    matrices: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Find the ordered pair $(x, y)$ such that $3x + 4y = 3$ and $5x + 8y = 1$.`,
          answer: pair('5', '-3'),
          steps: [
            { title: 'Eliminate y', body: raw`Multiply the first equation by $-2$, then add: $$\begin{aligned} -6x - 8y &= -6 \\ 5x + 8y &= 1 \\ \hline -x &= -5 \end{aligned}$$ $$x = 5$$` },
            { title: 'Find y', body: raw`$$3(5) + 4y = 3$$ $$4y = -12$$ $$y = -3$$ The ordered pair is $(5, -3)$.` },
          ],
        },
        {
          points: 4,
          text: raw`Find the sum of the entries in the product $AB$, if $$A = \begin{bmatrix} 5 & -2 & 4 \\ -3 & 4 & -1 \\ 2 & 3 & -5 \end{bmatrix}, \; B = \begin{bmatrix} 3 & -2 \\ 2 & 5 \\ -1 & 3 \end{bmatrix}$$`,
          answer: number('35'),
          steps: [
            { title: 'Multiply rows by columns', body: raw`$$\begin{bmatrix} 15 - 4 - 4 & -10 - 10 + 12 \\ -9 + 8 + 1 & 6 + 20 - 3 \\ 6 + 6 + 5 & -4 + 15 - 15 \end{bmatrix}$$ $$AB = \begin{bmatrix} 7 & -8 \\ 0 & 23 \\ 17 & -4 \end{bmatrix}$$` },
            { title: 'Add the entries', body: raw`$$7 - 8 + 0 + 23 + 17 - 4 = 35$$` },
          ],
        },
        {
          points: 5,
          text: raw`Find the sum of all real values for $x$ which satisfy the following: $$\begin{vmatrix} x+1 & -3 & x-1 \\ 1 & 2x+1 & 4 \\ 2 & -3 & x-2 \end{vmatrix} = 21$$`,
          answer: number('3'),
          steps: [
            { title: 'Expand along the top row', body: raw`$$\begin{aligned} &(x+1)\big[(2x+1)(x-2) + 12\big] \\ &+ 3\big[(x-2) - 8\big] \\ &+ (x-1)\big[-3 - 2(2x+1)\big] \end{aligned}$$` },
            { title: 'Multiply out each line', body: raw`$$\begin{aligned} &2x^3 - x^2 + 7x + 10 \\ &+ 3x - 30 \\ &- 4x^2 - x + 5 \end{aligned}$$ They add up to $$2x^3 - 5x^2 + 9x - 15$$` },
            { title: 'Set it equal to 21 and factor', body: raw`$$2x^3 - 5x^2 + 9x - 36 = 0$$ $x = 3$ works, because $54 - 45 + 27 - 36 = 0$. Divide by $x - 3$: $$(x - 3)(2x^2 + x + 12) = 0$$` },
            { title: 'Look for more real solutions', body: raw`The discriminant of $2x^2 + x + 12$ is $1 - 4 \cdot 2 \cdot 12 = -95$. It is negative, so there are no more real solutions. The sum is just **3**.` },
          ],
        },
      ],
    },
    'number-theory': {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Change 526 into a base three number.`,
          answer: number('201111', { units: ['(base 3)', 'base 3', 'base three', '_3'] }),
          steps: [
            { title: 'Divide by 3 again and again', body: raw`$$\begin{aligned} 526 \div 3 &= 175 \text{ R } 1 \\ 175 \div 3 &= 58 \text{ R } 1 \\ 58 \div 3 &= 19 \text{ R } 1 \\ 19 \div 3 &= 6 \text{ R } 1 \\ 6 \div 3 &= 2 \text{ R } 0 \\ 2 \div 3 &= 0 \text{ R } 2 \end{aligned}$$` },
            { title: 'Read the remainders from the bottom up', body: raw`$$526 = 201{,}111_3$$ Check: $$486 + 0 + 27 + 9 + 3 + 1 = 526$$` },
          ],
        },
        {
          points: 4,
          text: raw`Find the sum of the integers from 2 to 9 inclusive which are factors of 243,576.`,
          answer: number('32'),
          steps: [
            { title: 'Look at the last digits', body: raw`It is even, so 2 is a factor. 76 divides by 4, so 4 is. 576 divides by 8, so 8 is. It doesn't end in 0 or 5, so 5 is not.` },
            { title: 'Add the digits', body: raw`$$2 + 4 + 3 + 5 + 7 + 6 = 27$$ 27 divides by 3 and by 9, so both are factors. It is even too, so 6 is a factor.` },
            { title: 'Test 7', body: raw`$243{,}576 \div 7$ is $34{,}796$ with 4 left over, so 7 is not a factor.` },
            { title: 'Add the factors', body: raw`$$2 + 3 + 4 + 6 + 8 + 9 = 32$$` },
          ],
        },
        {
          points: 5,
          text: raw`What is the sum of the remainders when 35,786 is divided by each of the whole numbers 2 through 12?`,
          answer: number('24'),
          steps: [
            { title: 'Use the last digits for 2, 4, 5, 8 and 10', body: raw`It is even, so 2 leaves 0. $86 \div 4$ leaves 2. The last digit 6 leaves 1 for 5, and 6 for 10. $786 \div 8$ leaves 2.` },
            { title: 'Use the digit sum for 3 and 9', body: raw`$3 + 5 + 7 + 8 + 6 = 29$. It leaves 2 for 3 and 2 for 9.` },
            { title: 'Find 6, 7, 11 and 12', body: raw`For 6, the number is 2 more than a multiple of 3 and is even, so it leaves 2. For 12, it leaves 2 for both 3 and 4, so it leaves 2. $35{,}786 = 7 \cdot 5112 + 2$ leaves 2. For 11, add and subtract the digits from the right: $6 - 8 + 7 - 5 + 3 = 3$, so it leaves 3.` },
            { title: 'Add them', body: raw`From 2 up to 12: $$0 + 2 + 2 + 1 + 2 + 2$$ $$+\, 2 + 2 + 6 + 3 + 2 = 24$$ The sum is **24**.` },
          ],
        },
      ],
    },
    similarity: {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`Triangle $ABC$ is similar to triangle $DEF$. Determine the value of $y - x$.`,
          figure: 'similar-pair',
          answer: number('16/5'),
          steps: [
            { title: 'Find the scale', body: raw`$AB = 5$ matches $DE = 8$, so each side of triangle $DEF$ is $\frac85$ of its match.` },
            { title: 'Find x and y', body: raw`$$x = \tfrac85 \cdot 11 = \tfrac{88}{5} = 17\tfrac35$$ $$y = \tfrac85 \cdot 13 = \tfrac{104}{5} = 20\tfrac45$$` },
            { title: 'Subtract', body: raw`$$y - x = \tfrac{16}{5} = 3\tfrac15$$` },
          ],
        },
        {
          points: 4,
          text: raw`Given isosceles triangles $PQR$, $RST$ and $WRV$, all are similar, $\overline{PQ} \cong \overline{PR}$, $PQ = 75$, $QR = 30$, $PS = 15$, and $\dfrac{PS}{SR} = \dfrac{TW}{WR}$. Find the length of segment $RV$.`,
          figure: 'isosceles-chain',
          answer: number('96/5'),
          steps: [
            { title: 'Find SR and TR', body: raw`$PR = PQ = 75$, so $$SR = 75 - 15 = 60$$ Triangle $RST$ is isosceles too, so $TR = 60$.` },
            { title: 'Find WR', body: raw`Let $TW = x$, so $WR = 60 - x$: $$\frac{15}{60} = \frac{x}{60 - x}$$ $$60 - x = 4x$$ $$x = 12$$ $$WR = 60 - 12 = 48$$` },
            { title: 'Use the similar triangles', body: raw`Triangle $WRV$ matches triangle $PQR$: $$\frac{RV}{QR} = \frac{WR}{PQ}$$ $$\frac{RV}{30} = \frac{48}{75}$$ $$RV = \tfrac{96}{5} = 19.2$$` },
          ],
        },
        {
          points: 5,
          text: raw`Given the figure as marked, find the perimeter of $\triangle ADE$. $AB = EC$, $EF = FC$, and the angles at $B$ and $C$ are right angles.`,
          figure: 'marked-trapezoid',
          answer: expression('8√10 + 30 + 2√265'),
          steps: [
            { title: 'Find similar triangles', body: raw`$EF = FC$, so $\angle FEC = \angle FCE$. Triangles $ABC$ and $DCE$ also each have a right angle, so they are similar.` },
            { title: 'Find BC and BE', body: raw`The marks show $EC = AB = 24$. $$\frac{AB}{BC} = \frac{DC}{CE}$$ $$\frac{24}{BC} = \frac{18}{24}$$ $$BC = 32$$ $$BE = 32 - 24 = 8$$` },
            { title: 'Find AE and DE', body: raw`Use the Pythagorean Theorem in triangles $ABE$ and $DCE$: $$AE = \sqrt{24^2 + 8^2} = \sqrt{640} = 8\sqrt{10}$$ $$DE = \sqrt{18^2 + 24^2} = 30$$` },
            { title: 'Find AD', body: raw`Draw a line across from $D$ to $AB$. It makes a right triangle with legs $32$ and $24 - 18 = 6$: $$AD = \sqrt{32^2 + 6^2} = \sqrt{1060} = 2\sqrt{265}$$`, figure: 'marked-trapezoid-solved' },
            { title: 'Add', body: raw`$$8\sqrt{10} + 30 + 2\sqrt{265} \approx 87.8559$$` },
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
          text: raw`$\overline{PQ} \parallel \overline{MN} \parallel \overline{ST}$, $PR : MP : SM = 1 : 2 : 2$ and the perimeter of triangle $RMN$ is 30. Find the perimeter of triangle $RST$.`,
          figure: 'three-parallels',
          answer: number('50'),
          steps: [
            { title: 'Compare the sides', body: raw`The lines are parallel, so triangles $RMN$ and $RST$ are similar. $RM = 1 + 2 = 3$ parts and $RS = 1 + 2 + 2 = 5$ parts.` },
            { title: 'Use the same ratio for the perimeters', body: raw`$$\frac35 = \frac{30}{\text{perimeter of } RST}$$ The perimeter is **50**.` },
          ],
        },
        {
          points: 3,
          category: 'similarity',
          text: raw`Two rectangular solids, $A$ and $B$, are similar. Each of the edges of solid $B$ is 10% shorter than the corresponding edge of solid $A$. By what percent is the volume of solid $B$ less than the volume of solid $A$?`,
          answer: number('27.1', { units: ['%', 'percent'] }),
          steps: [
            { title: 'Compare the volumes', body: raw`Each edge of $B$ is 0.9 of its match. A volume multiplies three edges, so $$0.9^3 = 0.729$$ $B$ has 72.9% of the volume of $A$.` },
            { title: 'Subtract from 100%', body: raw`$$100\% - 72.9\% = 27.1\%$$` },
          ],
        },
        {
          points: 3,
          category: 'star-operations',
          text: raw`$a * b = 2b^2 - 3a$ and $a \circ b = \sqrt{a^2 + b^2}$. Find the value of $(5 \circ 12) * (7 \circ 24)$.`,
          answer: number('1211'),
          steps: [
            { title: 'Work inside the parentheses', body: raw`$$5 \circ 12 = \sqrt{25 + 144} = 13$$ $$7 \circ 24 = \sqrt{49 + 576} = 25$$` },
            { title: 'Do the star', body: raw`$$13 * 25 = 2(25)^2 - 3(13)$$ $$= 1250 - 39 = 1211$$` },
          ],
        },
        {
          points: 4,
          category: 'similarity',
          text: raw`At an ice cream parlor, a cone filled with ice cream is topped with a hemisphere of ice cream with the same diameter as the top of the cone. The slant height of the cone is 6 inches and the diameter of the cone is 2 inches. The proprietor of the shop wants to downsize to a similar shaped cone with a slant height of 5 inches. What will be the volume of the new cone, including a hemisphere of ice cream on top?`,
          answer: expression('125(2 + √35)π/648', { units: ['cubic inches', 'cubic in', 'cu in', 'in^3'] }),
          steps: [
            { title: 'Find the height of the old cone', body: raw`The radius is 1 and the slant height is 6: $$h = \sqrt{6^2 - 1^2} = \sqrt{35}$$`, figure: 'ice-cream-cone' },
            { title: 'Find the old volume', body: raw`The cone is $\frac13 \pi r^2 h$ and the hemisphere is $\frac23 \pi r^3$: $$\tfrac{\sqrt{35}}{3}\pi + \tfrac23\pi = \frac{2 + \sqrt{35}}{3}\pi$$` },
            { title: 'Shrink it', body: raw`Lengths shrink by $\frac56$, so the volume shrinks by $\left(\frac56\right)^3 = \frac{125}{216}$: $$\frac{125}{216} \cdot \frac{2 + \sqrt{35}}{3}\pi$$ $$= \frac{125(2 + \sqrt{35})\pi}{648} \approx 4.7973$$` },
          ],
        },
        {
          points: 4,
          category: 'matrices',
          text: raw`Let matrix $A = \begin{bmatrix} 13 & -9 \\ 11 & -3 \end{bmatrix}$. Find the sum of the entries of $A^{-1}$, the inverse of the matrix.`,
          answer: number('2/15'),
          steps: [
            { title: 'Find the determinant', body: raw`$$13(-3) - (-9)(11) = -39 + 99 = 60$$` },
            { title: 'Write the inverse', body: raw`Switch the 13 and $-3$, change the signs of the other two, and divide by 60: $$A^{-1} = \frac{1}{60} \begin{bmatrix} -3 & 9 \\ -11 & 13 \end{bmatrix}$$` },
            { title: 'Add the entries', body: raw`$$\frac{-3 + 9 - 11 + 13}{60} = \frac{8}{60} = \frac{2}{15}$$` },
          ],
        },
        {
          points: 4,
          category: 'matrices',
          text: raw`If $$\begin{aligned} &\begin{bmatrix} a & b \\ c & d \end{bmatrix} \begin{bmatrix} 2 & -8 \\ 5 & 3 \end{bmatrix} \\[4pt] &\quad = \begin{bmatrix} 28 & 72 \\ 54 & 14 \end{bmatrix}, \end{aligned}$$ find the value of $abcd$.`,
          answer: number('-960'),
          steps: [
            { title: 'Use the top row', body: raw`$$\begin{aligned} 2a + 5b &= 28 \\ -8a + 3b &= 72 \end{aligned}$$ Add 4 times the first to the second: $$23b = 184$$ $$b = 8, \quad a = -6$$` },
            { title: 'Use the bottom row', body: raw`$$\begin{aligned} 2c + 5d &= 54 \\ -8c + 3d &= 14 \end{aligned}$$ The same way: $$23d = 230$$ $$d = 10, \quad c = 2$$` },
            { title: 'Multiply', body: raw`$$(-6)(8)(2)(10) = -960$$` },
          ],
        },
        {
          points: 5,
          review: {
            kind: 'wording',
            pdf: raw`It prints $2A + 3B + 4D + 5D$.`,
            app: raw`The question asks for $2A + 3B + 4C + 5D$.`,
            why: raw`The worked solution in the PDF uses $4C$ to get 77, so the first $D$ looks like a typing mistake.`,
          },
          category: 'star-operations',
          text: raw`Let $p * q =$ the units digit of the number resulting from expanding $p^q$. If $A = 2012 * 2020$, $B = 2013 * 2022$, $C = 2017 * 2021$ and $D = 2018 * 2023$, find the value of $$2A + 3B + 4C + 5D$$`,
          answer: number('77'),
          steps: [
            { title: 'Find the repeating units digits', body: raw`Only the last digit of $p$ matters. The units digits of the powers repeat every 4: $$\begin{array}{c|cccc} \text{ends in} & 1\text{st} & 2\text{nd} & 3\text{rd} & 4\text{th} \\ \hline 2 & 2 & 4 & 8 & 6 \\ 3 & 3 & 9 & 7 & 1 \\ 7 & 7 & 9 & 3 & 1 \\ 8 & 8 & 4 & 2 & 6 \end{array}$$` },
            { title: 'Divide each exponent by 4', body: raw`2020 leaves 0, so use the 4th: $A = 6$. 2022 leaves 2: $B = 9$. 2021 leaves 1: $C = 7$. 2023 leaves 3: $D = 2$.` },
            { title: 'Add', body: raw`$$2(6) + 3(9) + 4(7) + 5(2)$$ $$= 12 + 27 + 28 + 10 = 77$$` },
          ],
        },
        {
          points: 5,
          category: 'inequalities',
          text: raw`Find the values of $x$, such that $$\left|\frac{3}{4x - 1}\right| \ge \frac{2}{2x + 5}$$`,
          answer: interval('x < -5/2 or -13/14 ≤ x ≤ 17/2, x ≠ 1/4'),
          steps: [
            { title: 'Find where the right side is negative', body: raw`When $x < -\frac52$, the right side is negative and the left side is positive, so it is always true. $x$ can't be $-\frac52$ or $\frac14$, because they make a denominator 0.` },
            { title: 'Clear the fractions when x > −5/2', body: raw`Now $2x + 5$ and $|4x - 1|$ are both positive: $$3(2x + 5) \ge 2|4x - 1|$$ That means both of these are true: $$6x + 15 \ge 8x - 2$$ $$6x + 15 \ge -8x + 2$$` },
            { title: 'Solve both', body: raw`The first gives $x \le \frac{17}{2}$. The second gives $14x \ge -13$, so $x \ge -\frac{13}{14}$.` },
            { title: 'Put the pieces together', body: raw`$$x < -\tfrac52 \;\text{ or }\; -\tfrac{13}{14} \le x \le \tfrac{17}{2}$$ but $x \ne \frac14$.` },
          ],
        },
        {
          points: 5,
          category: 'number-theory',
          text: raw`What is the smallest positive integer with more than 13 positive divisors?`,
          answer: number('120'),
          steps: [
            { title: 'Count divisors from the prime factors', body: raw`Add 1 to each exponent, then multiply. For example, $2^3 \cdot 3 \cdot 5$ has $4 \cdot 2 \cdot 2 = 16$ divisors.` },
            { title: 'Find the smallest number for each count', body: raw`Put the bigger exponents on the smaller primes: $$\begin{array}{c|l} \text{divisors} & \text{smallest number} \\ \hline 14 & 2^6 \cdot 3 = 192 \\ 15 & 2^4 \cdot 3^2 = 144 \\ 16 & 2^3 \cdot 3 \cdot 5 = 120 \\ 18 & 2^2 \cdot 3^2 \cdot 5 = 180 \end{array}$$` },
            { title: 'Pick the smallest', body: raw`Every number under 120 has 12 divisors or fewer, so the answer is **120**.` },
          ],
        },
      ],
    },
  },
};
