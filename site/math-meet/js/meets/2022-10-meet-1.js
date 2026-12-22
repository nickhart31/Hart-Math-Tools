// October 2022, Meet 1. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
// The paper's Team Round is not here yet.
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
  },
};
