// October 2021, Meet 1. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
// The paper's answer sheet says 342 for Team question 5, but its own solution (and the math) says 252.
import { raw, number } from './helpers.js';

export default {
  id: '2021-10',
  meet: 1,
  date: 'October 2021',
  rounds: {
    'star-operations': {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`If $$x * y = 4x^4 + 3x^3 - (2y^3 + y^4)$$ find the value of $2 * 3$.`,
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
    team: {
      calculators: true,
      problems: [
        {
          points: 3,
          category: 'star-operations',
          text: raw`A machine called STAR OPERATIONS has 3 input chutes, A, B, and C, and one output chute. The machine doubles the number put into chute A, then subtracts the number put into chute B and then adds 5 times the number put into chute C, and outputs the result. If you put 26 into A and 7 into B, what must you put into C to get an output of 100?`,
          answer: number('11'),
          steps: [
            { title: 'Write what the machine does', body: raw`$$2A - B + 5C$$` },
            { title: 'Put in the numbers you know', body: raw`$$2(26) - 7 + 5C = 100$$ $$45 + 5C = 100$$` },
            { title: 'Solve', body: raw`$$5C = 55$$ $$C = 11$$` },
          ],
        },
        {
          points: 3,
          category: 'inequalities',
          text: raw`The product of two numbers is 378 and their sum is 39. What is the absolute value of the difference between these two numbers?`,
          answer: number('3'),
          steps: [
            { title: 'Connect the sum, the product and the difference', body: raw`For any two numbers $a$ and $b$, $$(a - b)^2 = (a + b)^2 - 4ab$$` },
            { title: 'Put in the sum and the product', body: raw`$$39^2 - 4(378) = 1521 - 1512 = 9$$ $$|a - b| = \sqrt9 = 3$$` },
            { title: 'Check by finding the numbers', body: raw`$378 = 2 \cdot 3^3 \cdot 7 = 18 \cdot 21$, and $18 + 21 = 39$. Their difference is $21 - 18 = 3$.` },
          ],
        },
        {
          points: 3,
          category: 'number-theory',
          text: raw`The number $x$ is a 2-digit prime number. When the digits of $x$ are reversed, another 2-digit prime number $y$ is formed where $x \ne y$. When $x$ is added to the next highest prime, the sum forms a perfect square. When $x$ is added to the 2nd prime number after it, the sum is evenly divisible by 4. Find the THIRD prime number after $x$.`,
          answer: number('29'),
          steps: [
            { title: 'List the primes that reverse to a different prime', body: raw`$$13, 17, 31, 37, 71, 73, 79, 97$$` },
            { title: 'Add the next prime to each', body: raw`$$\begin{array}{ll} 13 + 17 = 30 & 71 + 73 = \mathbf{144} \\ 17 + 19 = \mathbf{36} & 73 + 79 = 152 \\ 31 + 37 = 68 & 79 + 83 = 162 \\ 37 + 41 = 78 & 97 + 101 = 198 \end{array}$$ Only 36 and 144 are perfect squares, so $x$ is 17 or 71.` },
            { title: 'Add the second prime after x', body: raw`$17 + 23 = 40$ is divisible by 4. $71 + 79 = 150$ is not. So $x = 17$.` },
            { title: 'Count three primes on', body: raw`After 17 come 19, 23 and **29**.` },
          ],
        },
        {
          points: 4,
          category: 'inequalities',
          text: raw`How many integral values of $x$, in the interval $|x| \le 10$, will satisfy $$\frac{1}{x+3} \le \frac{2}{x-2}\,?$$`,
          answer: number('13'),
          steps: [
            { title: 'Move everything to one side', body: raw`Don't cross multiply, because the denominators can be negative. Subtract instead: $$\frac{2}{x-2} - \frac{1}{x+3} \ge 0$$ $$\frac{2(x+3) - (x-2)}{(x-2)(x+3)} \ge 0$$ $$\frac{x+8}{(x-2)(x+3)} \ge 0$$` },
            { title: 'Find the sign on each interval', body: raw`The sign can only change at $-8$, $-3$ and $2$. $$\begin{array}{l|c} \text{interval} & \text{sign} \\ \hline x < -8 & - \\ -8 < x < -3 & + \\ -3 < x < 2 & - \\ x > 2 & + \end{array}$$ $x = -8$ makes it 0, which counts. $-3$ and $2$ make a denominator 0, so they don't.` },
            { title: 'Count the integers', body: raw`From $-8$ to $-4$ there are 5, and from 3 to 10 there are 8. $$5 + 8 = 13$$` },
          ],
        },
        {
          points: 4,
          review: {
            kind: 'answer',
            pdf: raw`The answer sheet says 342. The worked solution in the same PDF says 252.`,
            app: raw`The answer is 252.`,
            why: raw`Working the matrices out again gives 252, so 342 looks like a typing mistake on the answer sheet.`,
          },
          category: 'matrices',
          text: raw`Let the operation @ be defined $A @ B = {}$ $AB + (AA)B + A(BB)$. Determine the sum of the entries of the result of $$\begin{bmatrix} 7 & 3 \\ 2 & 0 \end{bmatrix} @ \begin{bmatrix} 1 & 4 \\ -3 & 1 \end{bmatrix}$$`,
          answer: number('252'),
          steps: [
            { title: 'Find AB', body: raw`$$AB = \begin{bmatrix} -2 & 31 \\ 2 & 8 \end{bmatrix}$$` },
            { title: 'Find (AA)B', body: raw`$$AA = \begin{bmatrix} 55 & 21 \\ 14 & 6 \end{bmatrix}$$ $$(AA)B = \begin{bmatrix} -8 & 241 \\ -4 & 62 \end{bmatrix}$$` },
            { title: 'Find A(BB)', body: raw`$$BB = \begin{bmatrix} -11 & 8 \\ -6 & -11 \end{bmatrix}$$ $$A(BB) = \begin{bmatrix} -95 & 23 \\ -22 & 16 \end{bmatrix}$$` },
            { title: 'Add the three matrices', body: raw`$$A @ B = \begin{bmatrix} -105 & 295 \\ -24 & 86 \end{bmatrix}$$` },
            { title: 'Add the entries', body: raw`$$-105 + 295 - 24 + 86 = 252$$` },
          ],
        },
        {
          points: 4,
          category: 'similarity',
          text: raw`Quadrilaterals $ABCD$, $AEGB$, $DEHF$, and $PHGQ$ are all similar. $BC = 100$, $AB = 80$. Find $CQ$.`,
          figure: 'nested-rectangles',
          answer: number('8'),
          steps: [
            { title: 'Find the ratio of the sides', body: raw`In $ABCD$ the short side is $\frac{80}{100} = \frac45$ of the long side. The other three are similar to it, so the same is true in each of them.` },
            { title: 'AEGB', body: raw`Its long side is $AB = 80$. $$AE = \tfrac45 \cdot 80 = 64$$ $$DE = 100 - 64 = 36$$` },
            { title: 'DEHF', body: raw`Its short side is $DE = 36$. $$EH = 36 \div \tfrac45 = 45$$ $$HG = 80 - 45 = 35$$` },
            { title: 'PHGQ', body: raw`Its long side is $HG = 35$. $$QG = \tfrac45 \cdot 35 = 28$$` },
            { title: 'Find CQ', body: raw`$CG = DE = 36$, so $$CQ = 36 - 28 = 8$$` },
          ],
        },
        {
          points: 5,
          category: 'similarity',
          text: raw`In the figure $\overline{AB} \perp \overline{BC}$, $\overline{EF} \parallel \overline{AC}$, $\overline{DC} \parallel \overline{AB}$, $\angle PFC \cong \angle BFE$, $AB = 5$, $BC = 12$, $DC = 3$. Find $AP$.`,
          figure: 'crossing-segments',
          answer: number('91/10'),
          steps: [
            { title: 'Find AC', body: raw`Triangle $ABC$ is a right triangle: $$AC = \sqrt{5^2 + 12^2} = 13$$` },
            { title: 'Match the angles', body: raw`$\overline{EF} \parallel \overline{AC}$, so $\angle BFE \cong \angle BCA$. We are told $\angle PFC \cong \angle BFE$, so $\angle PFC \cong \angle PCF$. That makes triangle $PFC$ isosceles, with $PF = PC$.` },
            { title: 'Find FC', body: raw`Right triangles $DCF$ and $ABC$ have matching angles at $F$ and $C$, so they are similar: $$\frac{FC}{DC} = \frac{BC}{AB}$$ $$FC = 3 \cdot \frac{12}{5} = 7.2$$` },
            { title: 'Find PC', body: raw`Drop a height from $P$ to $M$, the middle of $\overline{FC}$, so $MC = 3.6$. Triangle $PMC$ is similar to triangle $ABC$: $$\frac{PC}{MC} = \frac{AC}{BC}$$ $$PC = 3.6 \cdot \frac{13}{12} = 3.9$$`, figure: 'crossing-segments-altitude' },
            { title: 'Subtract', body: raw`$$AP = 13 - 3.9 = 9.1$$` },
          ],
        },
        {
          points: 5,
          category: 'number-theory',
          text: raw`$N$ is a positive integer with exactly 10 positive integer factors. If $N + 1$ has exactly 6 positive integer factors, find the least possible value for $N$.`,
          answer: number('368'),
          steps: [
            { title: 'Find what N looks like', body: raw`To count factors, add 1 to each exponent in the prime factorization and multiply. $10 = 5 \cdot 2$, or just 10, so $N$ is $p^4 \cdot q$ or $p^9$ for primes $p$ and $q$. The smallest $p^9$ is $2^9 = 512$.` },
            { title: 'Check the values of N in order', body: raw`$$\begin{array}{l|l|c} N & N + 1 & \text{factors} \\ \hline 2^4 \cdot 3 = 48 & 7^2 & 3 \\ 2^4 \cdot 5 = 80 & 3^4 & 5 \\ 2^4 \cdot 7 = 112 & 113 & 2 \\ 3^4 \cdot 2 = 162 & 163 & 2 \\ 2^4 \cdot 11 = 176 & 3 \cdot 59 & 4 \\ 2^4 \cdot 13 = 208 & 11 \cdot 19 & 4 \\ 2^4 \cdot 17 = 272 & 3 \cdot 7 \cdot 13 & 8 \\ 2^4 \cdot 19 = 304 & 5 \cdot 61 & 4 \\ 2^4 \cdot 23 = 368 & 3^2 \cdot 41 & \mathbf{6} \end{array}$$` },
            { title: 'Read off the answer', body: raw`The first $N$ whose $N + 1$ has exactly 6 factors is **368**.` },
          ],
        },
        {
          points: 5,
          category: 'matrices',
          text: raw`Find the value of $\frac{a}{d}$ for the following system: $$\begin{aligned} a &= \tfrac23 b + \tfrac13 e & b &= \tfrac23 c + \tfrac13 e \\ c &= \tfrac23 d + \tfrac13 e & d &= \tfrac23 + \tfrac13 e \\ e &= \tfrac23 a + \tfrac13 f & f &= \tfrac23 a \end{aligned}$$`,
          answer: number('72/91'),
          steps: [
            { title: 'Write a in terms of e', body: raw`Put $f = \frac23 a$ into the equation for $e$: $$e = \tfrac23 a + \tfrac13 \cdot \tfrac23 a = \tfrac89 a$$ $$a = \tfrac98 e$$` },
            { title: 'Work back to b', body: raw`$$\tfrac98 e = \tfrac23 b + \tfrac13 e$$ $$\tfrac23 b = \tfrac{19}{24} e$$ $$b = \tfrac{19}{16} e$$` },
            { title: 'Work back to c', body: raw`$$\tfrac{19}{16} e = \tfrac23 c + \tfrac13 e$$ $$\tfrac23 c = \tfrac{41}{48} e$$ $$c = \tfrac{41}{32} e$$` },
            { title: 'Work back to d', body: raw`$$\tfrac{41}{32} e = \tfrac23 d + \tfrac13 e$$ $$\tfrac23 d = \tfrac{91}{96} e$$ $$d = \tfrac{91}{64} e$$` },
            { title: 'Divide', body: raw`The $e$ cancels: $$\frac{a}{d} = \frac98 \cdot \frac{64}{91} = \frac{72}{91}$$ The equation $d = \frac23 + \frac13 e$ would give the actual sizes of the letters, but the ratio doesn't need it.` },
          ],
        },
      ],
    },
  },
};
