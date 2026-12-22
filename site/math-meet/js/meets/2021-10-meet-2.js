// October 2021, Meet 2. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
// The Team Round is not here yet. Its questions, solutions and diagrams were drafted in commit ec6bfc9.
const raw = String.raw;
const number = (value, extra) => ({ type: 'number', value, ...extra });

export default {
  id: '2021-10',
  meet: 2,
  date: 'October 2021',
  rounds: {
    'star-operations': {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`If $x * y = 4x^4 + 3x^3 - (2y^3 + y^4)$, find the value of $2 * 3$.`,
          answer: number('-47'),
          steps: [
            { title: 'Put in x = 2 and y = 3', body: raw`$$4(2)^4 + 3(2)^3 - \left(2(3)^3 + 3^4\right)$$` },
            { title: 'Work out the powers, then multiply', body: raw`$$4 \cdot 16 + 3 \cdot 8 - (2 \cdot 27 + 81)$$ $$64 + 24 - (54 + 81)$$` },
            { title: 'Subtract', body: raw`$$88 - 135 = -47$$` },
          ],
        },
        {
          points: 4,
          text: raw`Let $A * B = -3A + 2B$ and $A \,\#\, B = 13A - B$. Find $X$, if $(7 * X) * (X \,\#\, 2) = 19X$.`,
          answer: number('-59'),
          steps: [
            { title: 'Work out each set of parentheses', body: raw`$$7 * X = -3(7) + 2X = -21 + 2X$$ $$X \,\#\, 2 = 13X - 2$$` },
            { title: 'Star the two results', body: raw`The first result is $A$ and the second is $B$ in $-3A + 2B$: $$-3(-21 + 2X) + 2(13X - 2)$$ $$63 - 6X + 26X - 4 = 20X + 59$$` },
            { title: 'Set it equal to 19X and solve', body: raw`$$20X + 59 = 19X$$ $$X = -59$$` },
          ],
        },
        {
          points: 5,
          text: raw`Let $X * Y = X^2 + XY + Y^2$. Find the product $ab$ of positive integers $a$ and $b$, if $a * b = 37$.`,
          answer: number('12'),
          steps: [
            { title: 'Limit the choices', body: raw`We need $a^2 + ab + b^2 = 37$. Every term is positive, so $a^2$ is less than 37 and $a$ is at most 6.` },
            { title: 'Try each value of a', body: raw`$$\begin{array}{c|l} a & \text{what } b \text{ must satisfy} \\ \hline 1 & b(b+1) = 36 \quad \text{no} \\ 2 & b(b+2) = 33 \quad \text{no} \\ 3 & b(b+3) = 28 \quad b = 4 \\ 4 & b(b+4) = 21 \quad b = 3 \\ 5 & b(b+5) = 12 \quad \text{no} \\ 6 & b(b+6) = 1 \quad\ \ \text{no} \end{array}$$` },
            { title: 'Multiply', body: raw`The two integers are 3 and 4, in either order. Check: $9 + 12 + 16 = 37$. $$ab = 3 \cdot 4 = 12$$` },
          ],
        },
      ],
    },
    inequalities: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Solve for $x$: $\;|x| = |x - 8|$.`,
          answer: number('4'),
          steps: [
            { title: 'Split into two cases', body: raw`Two numbers have the same absolute value when they are equal or opposites: $$x = x - 8 \quad\text{or}\quad x = -(x - 8)$$` },
            { title: 'Solve each case', body: raw`The first says $0 = -8$, so it has no solution. The second gives $$x = -x + 8$$ $$2x = 8$$ $$x = 4$$` },
            { title: 'Check', body: raw`$|4| = 4$ and $|4 - 8| = 4$. This makes sense on a number line: 4 is the point the same distance from 0 and from 8.` },
          ],
        },
        {
          points: 4,
          text: raw`For $|x| \le 8$, the graph of the equation $|x| = |y|$ looks like the letter “X”. What alphabetical letter does the graph of $y = 2\,\bigl||x| - 4\bigr|$ look like on the domain $|x| \le 8$?`,
          answer: { type: 'letter', value: 'W' },
          steps: [
            { title: 'Make a table', body: raw`$$\begin{array}{c|ccccc} x & 0 & 2 & 4 & 6 & 8 \\ \hline y & 8 & 4 & 0 & 4 & 8 \end{array}$$ Because of the $|x|$, a negative $x$ gives the same $y$ as its opposite, so the left side is a mirror image of the right.` },
            { title: 'Plot the points and connect them', body: raw`The graph touches the $x$-axis at $-4$ and $4$ and rises to 8 at both ends and in the middle. It looks like a W.`, figure: 'letter-w' },
          ],
        },
        {
          points: 5,
          text: raw`For how many integral values of $x$, such that $|x| \le 4$, is the following inequality both defined and true? $$\frac{x-3}{3-x} \le \frac{4}{3x+1}$$`,
          answer: number('7'),
          steps: [
            { title: 'Simplify the left side', body: raw`$x - 3$ and $3 - x$ are opposites, so the left side is $-1$ for every $x$ except 3, where it is $\frac{0}{0}$ and not defined. The right side is defined at every integer.` },
            { title: 'Check the integers from 0 to 4', body: raw`We need $-1 \le \frac{4}{3x+1}$. When $x$ is 0 or more, the right side is positive, so it is true. Leaving out 3, that gives 0, 1, 2 and 4: **4 values**.` },
            { title: 'Check the negative integers', body: raw`$$\begin{array}{c|cccc} x & -1 & -2 & -3 & -4 \\ \hline \frac{4}{3x+1} & -2 & -\frac45 & -\frac12 & -\frac{4}{11} \end{array}$$ Only $x = -1$ fails, because $-1 \le -2$ is false. That gives **3 values**.` },
            { title: 'Count', body: raw`$$4 + 3 = 7$$` },
          ],
        },
      ],
    },
    matrices: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Solve for $x$: $$\begin{vmatrix} -4 & 3 \\ 7 & x \end{vmatrix} = \begin{vmatrix} 2 & x \\ -1 & -5 \end{vmatrix}$$`,
          answer: number('-11/5'),
          steps: [
            { title: 'Write out each determinant', body: raw`Use $\begin{vmatrix} a & b \\ c & d \end{vmatrix} = ad - bc$: $$(-4)(x) - (3)(7) = (2)(-5) - (x)(-1)$$ $$-4x - 21 = -10 + x$$` },
            { title: 'Solve', body: raw`$$-5x = 11$$ $$x = -\frac{11}{5} = -2\tfrac15$$` },
          ],
        },
        {
          points: 4,
          text: raw`If $A = \begin{bmatrix} -2 & 5 \\ 3 & -1 \end{bmatrix}$ and $B = \begin{bmatrix} 1 & 7 \\ 0 & -3 \end{bmatrix}$, find the determinant of $B^{-1} \cdot A^{-1}$.`,
          answer: number('1/39'),
          steps: [
            { title: 'Use the determinant rules', body: raw`You don't need to find either inverse. The determinant of a product is the product of the determinants, and $\det(A^{-1}) = \frac{1}{\det A}$. So $$\det(B^{-1} \cdot A^{-1}) = \frac{1}{\det B} \cdot \frac{1}{\det A}$$` },
            { title: 'Find the two determinants', body: raw`$$\det A = (-2)(-1) - (5)(3) = -13$$ $$\det B = (1)(-3) - (7)(0) = -3$$` },
            { title: 'Multiply', body: raw`$$\frac{1}{-3} \cdot \frac{1}{-13} = \frac{1}{39}$$` },
          ],
        },
        {
          points: 5,
          text: raw`Find the value of $a + b + c$, if $$\begin{aligned} 3a - b + 6c &= -2 \\ 2a + 2b + c &= -8 \\ -4a - 3b + 4c &= 4 \end{aligned}$$`,
          answer: number('-14/3'),
          steps: [
            { title: 'Eliminate b two ways', body: raw`Number the equations (1), (2) and (3). Twice (1) plus (2): $$8a + 13c = -12$$ $-3$ times (1) plus (3): $$-13a - 14c = 10$$` },
            { title: 'Eliminate a', body: raw`Multiply the first new equation by 13 and the second by 8, then add: $$\begin{aligned} 104a + 169c &= -156 \\ -104a - 112c &= 80 \\ \hline 57c &= -76 \end{aligned}$$ $$c = -\frac{76}{57} = -\frac43$$` },
            { title: 'Find a', body: raw`$$8a + 13\left(-\tfrac43\right) = -12$$ $$8a = \tfrac{16}{3}$$ $$a = \tfrac23$$` },
            { title: 'Find b from equation (1)', body: raw`$$3\left(\tfrac23\right) - b + 6\left(-\tfrac43\right) = -2$$ $$2 - b - 8 = -2$$ $$b = -4$$` },
            { title: 'Add', body: raw`$$\tfrac23 + (-4) + \left(-\tfrac43\right) = -\tfrac{14}{3} = -4\tfrac23$$` },
          ],
        },
      ],
    },
    'number-theory': {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`What Lowest Common Denominator (LCD) should be used to add the following fractions? $\tfrac12 + \tfrac13 + \tfrac14 + \tfrac15 + {}$ $\tfrac16 + \tfrac17 + \tfrac18 + \tfrac19 + \tfrac1{10}$`,
          answer: number('2520'),
          steps: [
            { title: 'Find the highest power of each prime', body: raw`The LCD is the least common multiple of 2 through 10. The primes that appear are 2, 3, 5 and 7. The most 2s are in $8 = 2^3$, and the most 3s are in $9 = 3^2$. 5 and 7 appear once each.` },
            { title: 'Multiply them', body: raw`$$2^3 \cdot 3^2 \cdot 5 \cdot 7 = 72 \cdot 35 = 2520$$` },
          ],
        },
        {
          points: 4,
          text: raw`The product of two positive integers is 486,000. If the greatest common factor of the two integers is 90, what is the least common multiple of the two integers?`,
          answer: number('5400'),
          steps: [
            { title: 'Connect the GCF and the LCM', body: raw`For any two positive integers, $$\text{GCF} \cdot \text{LCM} = \text{product of the integers}$$` },
            { title: 'Divide', body: raw`$$\text{LCM} = \frac{486{,}000}{90} = 5400$$` },
          ],
        },
        {
          points: 5,
          text: raw`Find the sum of the 3 smallest positive integers such that when each is divided by 4 the remainder will be 1, when each is divided by 5 the remainder will be 2, and when each is divided by 6 the remainder will be 3.`,
          answer: number('351'),
          steps: [
            { title: 'Look for a pattern in the remainders', body: raw`Each remainder is 3 less than the number we divide by: $4 - 1 = 3$, $5 - 2 = 3$ and $6 - 3 = 3$. So if $N$ is one of these integers, $N + 3$ divides evenly by 4, 5 and 6.` },
            { title: 'Use the least common multiple', body: raw`The LCM of 4, 5 and 6 is 60, so $N + 3$ is 60, 120, 180, and so on. The three smallest values of $N$ are $$57, \quad 117, \quad 177$$` },
            { title: 'Add', body: raw`$$57 + 117 + 177 = 351$$` },
          ],
        },
      ],
    },
    similarity: {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`In the drawing $\overline{AG}$, $\overline{BH}$, $\overline{CI}$, $\overline{DJ}$ and $\overline{EK}$ are parallel. If $AB = BC = CD = {}$ $DE = EF$ and $GJ = 39$, find $HF$.`,
          figure: 'parallel-segments',
          answer: number('52'),
          steps: [
            { title: 'Compare the two lines', body: raw`Parallel lines that cut equal pieces on one line cut equal pieces on any other line. So $$GH = HI = IJ = JK = KF$$` },
            { title: 'Find one piece', body: raw`$GJ$ is 3 pieces long, so each piece is $39 \div 3 = 13$.` },
            { title: 'Count the pieces in HF', body: raw`$HF$ is 4 pieces long: $$HF = 4 \cdot 13 = 52$$` },
          ],
        },
        {
          points: 4,
          text: raw`A baby red squirrel has exactly similar shape and mass density as her mother but is $\frac58$ as long. If the mother has a mass of 305 grams, what is the mass of her baby in grams?`,
          answer: number('38125/512', { units: ['grams', 'gram', 'g'] }),
          steps: [
            { title: 'Scale all three dimensions', body: raw`The baby is $\frac58$ as long, $\frac58$ as wide and $\frac58$ as tall. So her volume is $\left(\frac58\right)^3$ of her mother's. With the same density, her mass scales the same way.` },
            { title: 'Multiply', body: raw`$$305\left(\frac58\right)^3 = 305 \cdot \frac{125}{512} = \frac{38125}{512}$$` },
            { title: 'Write it as a decimal or a mixed number', body: raw`$$\frac{38125}{512} = 74\tfrac{237}{512} \approx 74.4629 \text{ grams}$$` },
          ],
        },
        {
          points: 5,
          text: raw`In the drawing shown, five mutually tangent squares are drawn, each with a bottom side on segment $AB$ and each with a top left vertex on segment $PQ$. If the side lengths of the first two squares on the left are 3 and 5 respectively, find the side length of the largest square.`,
          figure: 'five-squares',
          answer: number('625/27'),
          steps: [
            { title: 'Look at the triangle on top of each square', body: raw`On top of the first square, line $PQ$ goes across 3 and up $5 - 3 = 2$. The triangles on top of the other squares are similar to it, so the rise is always $\frac23$ of the square's side.` },
            { title: 'Find the pattern', body: raw`Each square is as tall as the one before plus that rise: $$s + \tfrac23 s = \tfrac53 s$$ So every side is $\frac53$ times the one before it. Check: $3 \cdot \frac53 = 5$.` },
            { title: 'Go to the fifth square', body: raw`$$3, \quad 5, \quad \tfrac{25}{3}, \quad \tfrac{125}{9}, \quad \tfrac{625}{27}$$ $$\frac{625}{27} = 23\tfrac{4}{27} \approx 23.1481$$`, figure: 'five-squares-solved' },
          ],
        },
      ],
    },
  },
};
