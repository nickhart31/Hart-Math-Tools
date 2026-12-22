// October 2022, Meet 1. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
const raw = String.raw;
const number = (value, extra) => ({ type: 'number', value, ...extra });

export default {
  id: '2022-10',
  meet: 1,
  date: 'October 2022',
  rounds: {
    'star-operations': {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`$a * b$ is defined as $a * b = 3a - 4b + 5$. Find the value of $2020 * 2022$.`,
          answer: number('-2023'),
          steps: [
            { title: 'Put in a = 2020 and b = 2022', body: raw`$$3(2020) - 4(2022) + 5$$` },
            { title: 'Multiply', body: raw`$$6060 - 8088 + 5$$` },
            { title: 'Subtract, then add', body: raw`$$-2028 + 5 = -2023$$` },
          ],
        },
        {
          points: 4,
          text: raw`Three different whole numbers have a product of 144 and a sum of 17. What is the sum of the squares of the three numbers?`,
          answer: number('109'),
          steps: [
            { title: 'Try each smallest number', body: raw`$144 = 2^4 \cdot 3^2$. Pick the smallest number, then see what the other two must multiply and add to: $$\begin{array}{c|cc|l} \text{smallest} & \text{product} & \text{sum} & \text{other two} \\ \hline 1 & 144 & 16 & \text{none} \\ 2 & 72 & 15 & \text{none} \\ 3 & 48 & 14 & 6 \text{ and } 8 \\ 4 & 36 & 13 & 4 \text{ and } 9 \end{array}$$ The smallest can't be more than 5, because the sum is 17, and 5 is not a factor of 144.` },
            { title: 'Pick the three different numbers', body: raw`4, 4 and 9 repeats a number, so the numbers are 3, 6 and 8.` },
            { title: 'Add the squares', body: raw`$$3^2 + 6^2 + 8^2 = 9 + 36 + 64 = 109$$` },
          ],
        },
        {
          points: 5,
          text: raw`If $x * y$ is defined as $x * y = \dfrac{|x - y|}{x + y}$, what is the value of $2 * (5 * (3 * 1))$?`,
          answer: number('13/31'),
          steps: [
            { title: 'Start with the inside parentheses', body: raw`$$3 * 1 = \frac{|3 - 1|}{3 + 1} = \frac24 = \frac12$$` },
            { title: 'Work out the next set', body: raw`$$5 * \tfrac12 = \frac{5 - \frac12}{5 + \frac12} = \frac{9/2}{11/2} = \frac{9}{11}$$` },
            { title: 'Do the last star', body: raw`$$2 * \tfrac{9}{11} = \frac{2 - \frac{9}{11}}{2 + \frac{9}{11}} = \frac{13/11}{31/11} = \frac{13}{31}$$` },
          ],
        },
      ],
    },
    inequalities: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`If $|a| = 27$ and $|b| = 42$, then what is the largest possible value of $a - b$?`,
          answer: number('69'),
          steps: [
            { title: 'List the possible values', body: raw`$a$ is 27 or $-27$, and $b$ is 42 or $-42$.` },
            { title: 'Make a − b as large as possible', body: raw`Use the largest $a$ and take away the smallest $b$: $$27 - (-42) = 69$$` },
          ],
        },
        {
          points: 4,
          text: raw`What is the greatest integer contained in the solution set of $$-3(x - 2) - x(x - 3) < -x^2 - 2x - 8\,?$$`,
          answer: number('-8'),
          steps: [
            { title: 'Distribute and combine like terms', body: raw`$$-3x + 6 - x^2 + 3x < -x^2 - 2x - 8$$ $$6 - x^2 < -x^2 - 2x - 8$$` },
            { title: 'Solve', body: raw`Add $x^2$ to both sides, then add 8. When you divide by $-2$, the inequality sign flips: $$6 < -2x - 8$$ $$14 < -2x$$ $$-7 > x$$` },
            { title: 'Find the greatest integer', body: raw`$x$ is less than $-7$, and $-7$ itself doesn't count. The greatest integer is **−8**.` },
          ],
        },
        {
          points: 5,
          text: raw`Find the value(s) of $x$, so that $|x^2 - 3x - 10| - 5x < 10$.`,
          answer: { type: 'interval', low: '0', high: '10' },
          steps: [
            { title: 'Get the absolute value alone', body: raw`$$|x^2 - 3x - 10| < 5x + 10$$` },
            { title: 'Split it into two inequalities', body: raw`$|A| < B$ means $A < B$ and $A > -B$. Both must be true: $$x^2 - 3x - 10 < 5x + 10$$ $$x^2 - 3x - 10 > -5x - 10$$` },
            { title: 'Solve the first one', body: raw`$$x^2 - 8x - 20 < 0$$ $$(x - 10)(x + 2) < 0$$ This is true between the zeros: $-2 < x < 10$.` },
            { title: 'Solve the second one', body: raw`$$x^2 + 2x > 0$$ $$x(x + 2) > 0$$ This is true outside the zeros: $x < -2$ or $x > 0$.` },
            { title: 'Keep what is in both', body: raw`$$0 < x < 10$$ Check with $x = 2$: $|4 - 6 - 10| - 10 = 2$, which is less than 10.` },
          ],
        },
      ],
    },
    matrices: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Solve for $x$ in the following: $$\begin{vmatrix} -12 & 3 \\ -10 & x \end{vmatrix} = -162$$`,
          answer: number('16'),
          steps: [
            { title: 'Write out the determinant', body: raw`Use $\begin{vmatrix} a & b \\ c & d \end{vmatrix} = ad - bc$: $$(-12)(x) - (3)(-10) = -162$$ $$-12x + 30 = -162$$` },
            { title: 'Solve', body: raw`$$-12x = -192$$ $$x = 16$$` },
          ],
        },
        {
          points: 4,
          text: raw`Solve for $x$ and $y$. State your answer as an ordered pair $(x, y)$. $$\begin{aligned} 0.4x + 0.5y &= 0.3 \\ 0.3x - 0.2y &= 0.8 \end{aligned}$$`,
          answer: { type: 'pair', value: ['2', '-1'] },
          steps: [
            { title: 'Clear the decimals', body: raw`Multiply both equations by 10: $$\begin{aligned} 4x + 5y &= 3 \\ 3x - 2y &= 8 \end{aligned}$$` },
            { title: 'Eliminate x', body: raw`Multiply the first by $-3$ and the second by 4, then add: $$\begin{aligned} -12x - 15y &= -9 \\ 12x - 8y &= 32 \\ \hline -23y &= 23 \end{aligned}$$ $$y = -1$$` },
            { title: 'Find x', body: raw`$$4x + 5(-1) = 3$$ $$4x = 8$$ $$x = 2$$` },
            { title: 'Write the ordered pair', body: raw`$$(2, -1)$$` },
          ],
        },
        {
          points: 5,
          text: raw`Find the determinant of the matrix $X$, if $$\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} X - \begin{bmatrix} 1 & -2 \\ -3 & 4 \end{bmatrix} = 2 \begin{bmatrix} 1 & 4 \\ 4 & 4 \end{bmatrix}$$`,
          answer: number('-3'),
          steps: [
            { title: 'Get the X term alone', body: raw`Multiply by the 2, then add the second matrix to both sides: $$\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} X = \begin{bmatrix} 2 & 8 \\ 8 & 8 \end{bmatrix} + \begin{bmatrix} 1 & -2 \\ -3 & 4 \end{bmatrix}$$ $$\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} X = \begin{bmatrix} 3 & 6 \\ 5 & 12 \end{bmatrix}$$` },
            { title: 'Take determinants of both sides', body: raw`You don't need to find $X$. The determinant of a product is the product of the determinants: $$(1 \cdot 4 - 2 \cdot 3) \cdot \det X = 3 \cdot 12 - 6 \cdot 5$$ $$-2 \cdot \det X = 6$$` },
            { title: 'Divide', body: raw`$$\det X = -3$$` },
          ],
        },
      ],
    },
    'number-theory': {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`What is the smallest positive integer that is a multiple of 13 and one more than a multiple of 7?`,
          answer: number('78'),
          steps: [
            { title: 'Find each multiple’s remainder', body: raw`We need a multiple of 13 that leaves a remainder of 1 when divided by 7. $$\begin{array}{c|cccccc} \text{multiple} & 13 & 26 & 39 & 52 & 65 & 78 \\ \hline \text{remainder} & 6 & 5 & 4 & 3 & 2 & 1 \end{array}$$` },
            { title: 'Check', body: raw`$78 = 6 \cdot 13$, and $78 = 7 \cdot 11 + 1$. The answer is **78**.` },
          ],
        },
        {
          points: 4,
          text: raw`Let $S = \{3, 4, 5, 6, 8, 9,$ $10, 11, 12\}$. Some or all the elements of $S$ are divisors of 7,021,500,420. What is the sum of these divisors?`,
          answer: number('51'),
          steps: [
            { title: 'Look at the last digits', body: raw`It ends in 0, so 5 and 10 are divisors. Its last two digits, 20, divide by 4, so 4 is a divisor. Its last three digits, 420, don't divide by 8, so 8 is not.` },
            { title: 'Add the digits', body: raw`$$7+0+2+1+5+0+0+4+2+0 = 21$$ 21 divides by 3 but not by 9, so 3 is a divisor and 9 is not.` },
            { title: 'Combine what you know', body: raw`It divides by 2 and 3, so 6 is a divisor. It divides by 3 and 4, so 12 is a divisor.` },
            { title: 'Test 11', body: raw`Add every other digit, starting from each end, and subtract: $$(7+2+5+0+2) - (0+1+0+4+0)$$ $$16 - 5 = 11$$ That divides by 11, so 11 is a divisor.` },
            { title: 'Add the divisors', body: raw`$$3 + 4 + 5 + 6 + 10 + 11 + 12 = 51$$` },
          ],
        },
        {
          points: 5,
          text: raw`Express the sum $1_2 + 12_3 + 123_4 + 1234_5$ in base 6.`,
          answer: number('1015', { units: ['(base 6)', 'base 6', '_6'] }),
          steps: [
            { title: 'Change each number to base 10', body: raw`$$\begin{aligned} 1_2 &= 1 \\ 12_3 &= 3 + 2 = 5 \\ 123_4 &= 16 + 8 + 3 = 27 \\ 1234_5 &= 125 + 50 + 15 + 4 = 194 \end{aligned}$$` },
            { title: 'Add', body: raw`$$1 + 5 + 27 + 194 = 227$$` },
            { title: 'Change 227 to base 6', body: raw`The places in base 6 are 216, 36, 6 and 1. $$227 = 1 \cdot 216 + 0 \cdot 36 + 1 \cdot 6 + 5 \cdot 1$$ So the sum is $1015_6$.` },
          ],
        },
      ],
    },
    similarity: {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`$2\frac12$ inches on a map represents 300 miles. On this map what does $5\frac34$ inches represent?`,
          answer: number('690', { units: ['miles', 'mile', 'mi'] }),
          steps: [
            { title: 'Find the miles for 1 inch', body: raw`$$300 \div 2.5 = 120 \text{ miles}$$` },
            { title: 'Multiply', body: raw`$$5.75 \cdot 120 = 690 \text{ miles}$$` },
          ],
        },
        {
          points: 4,
          text: raw`In triangle $MAT$, $\overline{MA} \perp \overline{AT}$, $H$ is on $\overline{MT}$ such that $\overline{AH} \perp \overline{MT}$, $MA = 5$ and $AT = 12$. Find $AH$.`,
          answer: number('60/13'),
          steps: [
            { title: 'Draw it and find MT', body: raw`The right angle is at $A$, so $$MT = \sqrt{5^2 + 12^2} = 13$$`, figure: 'altitude' },
            { title: 'Find similar triangles', body: raw`Triangles $MHA$ and $MAT$ share the angle at $M$, and each has a right angle, so they are similar.` },
            { title: 'Write a proportion', body: raw`Compare the side across from angle $M$ with the hypotenuse: $$\frac{AH}{MA} = \frac{AT}{MT}$$ $$\frac{AH}{5} = \frac{12}{13}$$ $$AH = \frac{60}{13} = 4\tfrac{8}{13}$$` },
          ],
        },
        {
          points: 5,
          text: raw`Triangle $RST$ is similar to triangle $DEF$. $DF = RS = 3x + 12$, $TR = 6x$, $DE = 4x + 1$ and $EF = 20$. Find the length of segment $TS$.`,
          answer: number('24'),
          steps: [
            { title: 'Match the sides', body: raw`The order of the letters gives the matching sides: $RS$ with $DE$, $ST$ with $EF$, and $TR$ with $FD$. $$\frac{TR}{FD} = \frac{RS}{DE}$$ $$\frac{6x}{3x + 12} = \frac{3x + 12}{4x + 1}$$` },
            { title: 'Cross multiply', body: raw`$$24x^2 + 6x = 9x^2 + 72x + 144$$ $$15x^2 - 66x - 144 = 0$$ $$5x^2 - 22x - 48 = 0$$` },
            { title: 'Factor', body: raw`$$(5x + 8)(x - 6) = 0$$ $x = -\frac85$ would make $TR$ negative, so $x = 6$.` },
            { title: 'Find the scale', body: raw`$TR = 6(6) = 36$ and $DF = 3(6) + 12 = 30$, so triangle $RST$ is $\frac{36}{30} = \frac65$ the size of triangle $DEF$.` },
            { title: 'Find TS', body: raw`$TS$ matches $EF$: $$TS = \tfrac65 \cdot 20 = 24$$` },
          ],
        },
      ],
    },
    team: {
      calculators: true,
      problems: [
        {
          points: 3,
          category: 'number-theory',
          text: raw`Find the sum of the digits of the expanded form of the integer represented by $192^3 \cdot 5^{19}$.`,
          answer: number('9'),
          steps: [
            { title: 'Factor 192', body: raw`$192 = 3 \cdot 64 = 3 \cdot 2^6$, so $$192^3 = 3^3 \cdot 2^{18}$$` },
            { title: 'Pair the 2s with 5s to make 10s', body: raw`$$3^3 \cdot 2^{18} \cdot 5^{19} = 27 \cdot 5 \cdot 10^{18}$$ $$= 135 \cdot 10^{18}$$` },
            { title: 'Add the digits', body: raw`The number is 135 followed by 18 zeros. $$1 + 3 + 5 = 9$$` },
          ],
        },
        {
          points: 3,
          category: 'number-theory',
          text: raw`How many positive integer values of $N$, where $1 \le N < 80$, is $\dfrac{N}{80}$ reducible?`,
          answer: number('47'),
          steps: [
            { title: 'Find what makes it reducible', body: raw`$80 = 2^4 \cdot 5$, so the fraction reduces when $N$ is a multiple of 2 or of 5.` },
            { title: 'Count the multiples of 2', body: raw`$2, 4, 6, \ldots, 78$ is **39** numbers.` },
            { title: 'Count the odd multiples of 5', body: raw`The even ones are already counted. That leaves 5, 15, 25, 35, 45, 55, 65 and 75, which is **8** numbers.` },
            { title: 'Add', body: raw`$$39 + 8 = 47$$` },
          ],
        },
        {
          points: 3,
          category: 'star-operations',
          text: raw`Let the operation $*$ be defined as $a * b =$ the sum of all twin primes between $a$ and $b$. Find $25 * 75$.`,
          answer: number('408'),
          steps: [
            { title: 'List the primes between 25 and 75', body: raw`29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71 and 73.` },
            { title: 'Pick out the twins', body: raw`Twin primes are two primes that differ by 2: $$29, 31 \quad 41, 43 \quad 59, 61 \quad 71, 73$$` },
            { title: 'Add', body: raw`$$60 + 84 + 120 + 144 = 408$$` },
          ],
        },
        {
          points: 4,
          category: 'similarity',
          text: raw`In a 15 by 20 rectangle, a segment is drawn from the corner, perpendicular to the diagonal. If the segment is $x$ units long, find $x$.`,
          answer: number('12'),
          steps: [
            { title: 'Draw it and find the diagonal', body: raw`$$\sqrt{15^2 + 20^2} = 25$$`, figure: 'rectangle-diagonal' },
            { title: 'Write the triangle’s area two ways', body: raw`Half the rectangle is a right triangle. Its base and height can be 20 and 15, or 25 and $x$: $$\tfrac12 \cdot 20 \cdot 15 = \tfrac12 \cdot 25 \cdot x$$` },
            { title: 'Solve', body: raw`$$300 = 25x$$ $$x = 12$$` },
          ],
        },
        {
          points: 4,
          category: 'matrices',
          text: raw`Find the value(s) of $a$, if $$\begin{vmatrix} 3 & a & 1 \\ -5 & 4 & -3 \\ 8 & 7 & a \end{vmatrix} = -8$$`,
          answer: { type: 'values', values: ['2', '2/5'] },
          steps: [
            { title: 'Expand along the top row', body: raw`$$3(4a + 21) - a(-5a + 24) + 1(-35 - 32)$$ $$12a + 63 + 5a^2 - 24a - 67$$ $$5a^2 - 12a - 4$$` },
            { title: 'Set it equal to −8', body: raw`$$5a^2 - 12a - 4 = -8$$ $$5a^2 - 12a + 4 = 0$$` },
            { title: 'Factor', body: raw`$$(5a - 2)(a - 2) = 0$$ $$a = \tfrac25 \quad\text{or}\quad a = 2$$` },
          ],
        },
        {
          points: 4,
          category: 'inequalities',
          text: raw`Find the value of $b$ such that the pair of graphs $y = |x|$ and $y = -|x| + b$ enclose an area of 32 square units.`,
          answer: number('8'),
          steps: [
            { title: 'Sketch the graphs', body: raw`$y = |x|$ is a V with its point at $(0, 0)$. $y = -|x| + b$ is an upside-down V with its point at $(0, b)$. The slopes are all 1 or $-1$, so they enclose a square standing on its corner.`, figure: 'two-vs' },
            { title: 'Find the diagonals', body: raw`The up-and-down diagonal goes from $(0, 0)$ to $(0, b)$, so it is $b$ long. A square's diagonals are equal, so the other one is $b$ too.` },
            { title: 'Use the area', body: raw`The area is half the product of the diagonals: $$\tfrac12 b^2 = 32$$ $$b^2 = 64$$ The point $(0, b)$ is above $(0, 0)$, so $b = 8$.` },
          ],
        },
        {
          points: 5,
          category: 'number-theory',
          text: raw`Find the number of positive factors of $3!\,5!\,7!$ that are perfect cubes.`,
          answer: number('6'),
          steps: [
            { title: 'Find the prime factorization', body: raw`$$\begin{aligned} 3! &= 2 \cdot 3 \\ 5! &= 2^3 \cdot 3 \cdot 5 \\ 7! &= 2^4 \cdot 3^2 \cdot 5 \cdot 7 \end{aligned}$$ $$3!\,5!\,7! = 2^8 \cdot 3^4 \cdot 5^2 \cdot 7$$` },
            { title: 'Choose exponents that are multiples of 3', body: raw`A perfect cube has only multiples of 3 as exponents. The exponent of 2 can be 0, 3 or 6. The exponent of 3 can be 0 or 3. 5 and 7 can't be used, because there are fewer than three of each.` },
            { title: 'Multiply the choices', body: raw`$$3 \cdot 2 = 6$$ They are 1, 8, 27, 64, 216 and 1728.` },
          ],
        },
        {
          points: 5,
          category: 'matrices',
          text: raw`If $y$ is the positive difference between the highest and the lowest values of $x$ which satisfy $$\begin{vmatrix} x-1 & x-5 & x \\ 2 & x+1 & 6 \\ 1 & x & x-2 \end{vmatrix} = -32,$$ find the value of $$\begin{vmatrix} y+2 & y & -2 \\ y+1 & 6 & y-1 \\ 3 & 2y+2 & 1 \end{vmatrix}$$`,
          answer: number('-72'),
          steps: [
            { title: 'Expand the first determinant along the top row', body: raw`$$\begin{aligned} &(x-1)\big[(x+1)(x-2) - 6x\big] \\ &- (x-5)\big[2(x-2) - 6\big] \\ &+ x\big[2x - (x+1)\big] \end{aligned}$$` },
            { title: 'Multiply out each line', body: raw`$$\begin{aligned} &x^3 - 8x^2 + 5x + 2 \\ &- (2x^2 - 20x + 50) \\ &+ x^2 - x \end{aligned}$$ They add up to $$x^3 - 9x^2 + 24x - 48$$` },
            { title: 'Set it equal to −32 and solve', body: raw`$$x^3 - 9x^2 + 24x - 16 = 0$$ $$(x - 1)(x - 4)^2 = 0$$ $x$ is 1 or 4, so $y = 4 - 1 = 3$.` },
            { title: 'Put y = 3 in the second determinant', body: raw`$$\begin{vmatrix} 5 & 3 & -2 \\ 4 & 6 & 2 \\ 3 & 8 & 1 \end{vmatrix}$$ $$5(6 - 16) - 3(4 - 6) - 2(32 - 18)$$ $$-50 + 6 - 28 = -72$$` },
          ],
        },
        {
          points: 5,
          category: 'similarity',
          text: raw`Many 30°-60°-90° triangles are attached to an original 30°-60°-90° triangle whose hypotenuse is 10 units long. The sides, where attached, will coincide. The first triangle has its short leg attached to the long leg of the original. The second triangle has its long leg attached to the hypotenuse of the first. The third triangle has its hypotenuse attached to the short leg of the second. The fourth triangle has its short leg attached to the long leg of the third. The fifth triangle has its long leg attached to the hypotenuse of the fourth. The pattern continues until 22 triangles have been attached. How long is the long leg of this triangle?`,
          answer: number('15'),
          steps: [
            { title: 'Find the original triangle’s sides', body: raw`In a 30°-60°-90° triangle the long leg is $\sqrt3$ times the short leg, and the hypotenuse is twice the short leg. With hypotenuse 10, the legs are $5$ and $5\sqrt3$.` },
            { title: 'Work out the first three triangles', body: raw`$$\begin{array}{c|ccc} & \text{short} & \text{long} & \text{hypotenuse} \\ \hline \text{original} & 5 & 5\sqrt3 & 10 \\ \text{first} & 5\sqrt3 & 15 & 10\sqrt3 \\ \text{second} & 10 & 10\sqrt3 & 20 \\ \text{third} & 5 & 5\sqrt3 & 10 \end{array}$$ The third triangle is the same size as the original.`, figure: 'triangle-chain' },
            { title: 'Use the pattern', body: raw`The sizes repeat every 3 triangles. $22 = 7 \cdot 3 + 1$, so the 22nd triangle is the same size as the first one. Its long leg is **15**.` },
          ],
        },
      ],
    },
  },
};
