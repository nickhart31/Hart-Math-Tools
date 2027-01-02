// October 2001, Meet 1. See `older` in helpers.js.
import { raw, number, expression, interval, pair, values, steps, q, review, older } from './helpers.js';

const shared = raw`In the diagram, $\angle C \cong \angle AEB$, $AE = 1.2n$, $AC = 1.5n$, $AD = 1.4n$ and $CD = n$.`;
const twoN = review('wording', raw`It gives $AD = 2n$, for questions 2 and 3.`, raw`Both questions say $AD = 1.4n$.`,
  raw`With $AD = 2n$, $AB$ would be $0.8(2n) = 1.6n$. That is longer than $AC = 1.5n$, so $B$ could not be on $\overline{AC}$. $AD$ is not used to solve either question, so the answers stay the same as the key.`);

export default older('2001-10', 'October 2001', {
  'star-operations': [
    q(raw`A farmer told his workers to go out and weed the 4th and 5th rows of beans. The worker returned and asked, “From which end?” The farmer responded, “It's the same from either end.” How many rows of beans are there?`, number('8', { units: ['rows'] }), steps(
      'Count from both ends', raw`The 4th row from one end has to be the 5th row from the other end.`,
      'Count the rows', raw`There are 3 rows before the 4th, then the 4th and 5th, and then 3 rows after the 5th: $$3 + 2 + 3 = 8$$`,
      'Check', raw`In 8 rows, counting from the other end, the 5th is the 4th and the 4th is the 5th.`)),
    q(raw`Write the simplest form as a mixed number or improper fraction: $$1 + \cfrac{2}{1 + \cfrac{3}{1 + \cfrac{4}{1 + 5}}}$$`, number('12/7'), steps(
      'Start at the bottom', raw`$$1 + 5 = 6$$ $$1 + \tfrac46 = \tfrac53$$`,
      'Go up one level', raw`Dividing by $\frac53$ is multiplying by $\frac35$: $$3 \div \tfrac53 = \tfrac95$$ $$1 + \tfrac95 = \tfrac{14}{5}$$`,
      'Finish', raw`$$2 \div \tfrac{14}{5} = \tfrac{10}{14} = \tfrac57$$ $$1 + \tfrac57 = \tfrac{12}{7}$$`)),
    q(raw`If $a * b = ab - a^2$ and $a \mathbin{\Delta} b = \dfrac{a}{b - a}$, then find $$(2137 * 2136) \div (2137 \mathbin{\Delta} 2136)$$`, number('1'), steps(
      'Factor the first rule', raw`$$ab - a^2 = a(b - a)$$`,
      'Use b − a', raw`Here $b - a = 2136 - 2137 = -1$. So the first is $2137(-1) = -2137$, and the second is $\frac{2137}{-1} = -2137$.`,
      'Divide', raw`$$-2137 \div (-2137) = 1$$`)),
  ],
  inequalities: [
    q(raw`Find all values of $x$ such that $|2x + 3| \le 4x - 1$.`, interval('x ≥ 2'), steps(
      'Write both cases', raw`$$2x + 3 \le 4x - 1$$ $$-(2x + 3) \le 4x - 1$$`,
      'Solve them', raw`The first gives $4 \le 2x$, so $x \ge 2$. The second gives $-2 \le 6x$, so $x \ge -\frac13$.`,
      'Keep what fits both', raw`Both have to be true, so $x \ge 2$.`,
      'Check', raw`At $x = 2$: $7 \le 7$. At $x = 1$: $5 \le 3$ is false.`)),
    q(raw`Find the solution for $x^2 - 3x < 2x$.`, interval('0 < x < 5'), steps(
      'Bring to one side and factor', raw`$$x^2 - 5x < 0$$ $$x(x - 5) < 0$$`,
      'Use the signs', raw`A product is negative when the signs are different. That happens between the zeros: $0 < x < 5$.`,
      'Check', raw`At $x = 1$: $-2 < 2$ is true. At $x = 6$: $18 < 12$ is false.`)),
    q(raw`Find all possible value(s) of $x$ such that $$\big||x - 1| - |x + 1|\big| + |x| = 4$$`, values('2', '-2'), steps(
      'When x is at least 1', raw`$$(x - 1) - (x + 1) = -2$$ Its absolute value is 2, so $2 + x = 4$ and $x = 2$.`,
      'When x is at most −1', raw`$$(1 - x) - (-x - 1) = 2$$ Its absolute value is 2, so $2 - x = 4$ and $x = -2$.`,
      'When x is between them', raw`$$(1 - x) - (x + 1) = -2x$$ So $2|x| + |x| = 4$, and $|x| = \frac43$. That is not between $-1$ and 1.`,
      'Check', raw`For $x = 2$: $|1 - 3| + 2 = 4$. For $x = -2$: $|3 - 1| + 2 = 4$.`)),
  ],
  matrices: [
    q(raw`Find the sum of $x$ and $y$, if $$\begin{bmatrix} 2 & 1 & 3 \\ 1 & -1 & 1 \end{bmatrix} \begin{bmatrix} 2 & 3 \\ 4 & 5 \\ x & y \end{bmatrix} = \begin{bmatrix} 8 & 8 \\ -2 & -3 \end{bmatrix}$$`, number('-1'), steps(
      'Use the top left entry', raw`$$2(2) + 1(4) + 3x = 8$$ $$x = 0$$`,
      'Use the top right entry', raw`$$2(3) + 1(5) + 3y = 8$$ $$3y = -3$$ $$y = -1$$`,
      'Check the bottom row', raw`$$2 - 4 + 0 = -2$$ $$3 - 5 - 1 = -3$$`,
      'Add', raw`$$0 + (-1) = -1$$`),
    review('wording', raw`The last entry of the matrix on the right is $-1$.`, raw`The last entry is $-3$.`, raw`With $-1$ the two rows do not agree. The top row gives $y = -1$, but the bottom row would give $3 - 5 + y = -1$, so $y = 1$. Changing it to $-3$ makes both rows fit, and keeps the key's answer, $-1$.`)),
    q(raw`Find the ordered triple $(x, y, z)$ such that $$\begin{aligned} 2x + y + z &= 8 \\ x - y - z &= 1 \\ x - 2y - 3z &= -1 \end{aligned}$$`, pair('3', '2', '0'), steps(
      'Add the first two', raw`$y$ and $z$ cancel: $$3x = 9$$ $$x = 3$$`,
      'Put x in the others', raw`The first gives $y + z = 2$. The third gives $2y + 3z = 4$.`,
      'Solve for z and y', raw`Double the first of these: $2y + 2z = 4$. Subtract it from the other, and $z = 0$. Then $y = 2$.`,
      'Check', raw`$6 + 2 + 0 = 8$, $3 - 2 - 0 = 1$, and $3 - 4 - 0 = -1$.`)),
    q(raw`If $A = \begin{bmatrix} -1 & 2 \\ 1 & x \end{bmatrix}$, find all value(s) of $x$ such that the determinant of $A^2 + 2A$ is $-3$.`, values('1', '-3'), steps(
      'Factor', raw`$A^2 + 2A = A(A + 2I)$, and the determinant of a product is the product of the determinants.`,
      'Find each determinant', raw`$$|A| = -1(x) - 2(1) = -x - 2$$ Adding $2I$ adds 2 to the corners: $$\begin{vmatrix} 1 & 2 \\ 1 & x + 2 \end{vmatrix} = x + 2 - 2 = x$$`,
      'Solve', raw`$$x(-x - 2) = -3$$ $$x^2 + 2x - 3 = 0$$ $$(x - 1)(x + 3) = 0$$ So $x = 1$ or $x = -3$.`,
      'Check', raw`For $x = 1$: $1(-3) = -3$. For $x = -3$: $-3(1) = -3$.`),
    review('answer', raw`The answer key says 3 or $-1$.`, raw`The answer is 1 or $-3$.`, raw`For $x = 3$ the determinant is $3(-5) = -15$, and for $x = -1$ it is $-1(-1) = 1$. Neither is $-3$. The key has the signs the wrong way around.`)),
  ],
  'number-theory': [
    q(raw`If $x$ and $y$ are prime numbers and $x - y = 2$, then $x$ and $y$ are called “twin” primes. Find the sum of all “twin” primes $x$ and $y$, such that $x$ and $y$ are between 30 and 60.`, number('84'), steps(
      'List the primes', raw`Between 30 and 60: 31, 37, 41, 43, 47, 53 and 59.`,
      'Find the twins', raw`Only 41 and 43 are 2 apart. 29 and 31 are twins, and so are 59 and 61, but 29 and 61 are outside.`,
      'Add', raw`$$41 + 43 = 84$$`)),
    q(raw`Find the positive difference between any two numbers between 300 and 400 that have an odd number of factors.`, number('37'), steps(
      'Say which numbers work', raw`Factors come in pairs, except when a factor is paired with itself. So only perfect squares have an odd number of factors.`,
      'Find the squares', raw`$17^2 = 289$ is too small and $20^2 = 400$ is not between. That leaves $18^2 = 324$ and $19^2 = 361$.`,
      'Subtract', raw`$$361 - 324 = 37$$`)),
    q(raw`$x$, $y$, and $z$ are distinct prime numbers. Determine the total number of factors for the number which is the LCM for $x^4y^5z^6$, $x^2yz^7$, and $xy^6z$.`, number('280'), steps(
      'Find the LCM', raw`Take the biggest exponent of each prime: $$x^4y^6z^7$$`,
      'Count the factors', raw`A factor can use 0 to 4 of $x$, 0 to 6 of $y$ and 0 to 7 of $z$: $$5 \cdot 7 \cdot 8 = 280$$`)),
  ],
  similarity: [
    q(raw`In the diagram, segment $BE$ is parallel to segment $CD$. $AB = 4$, $BC = 8$ and $CD = 15$. Find the length of segment $BE$.`, number('5'), steps(
      'Name the similar triangles', raw`$BE$ is parallel to $CD$, so triangle $ABE$ is similar to triangle $ACD$.`,
      'Find the scale', raw`$$\frac{AB}{AC} = \frac{4}{4 + 8} = \frac13$$`,
      'Find BE', raw`$$BE = \tfrac13(15) = 5$$`), {
      figure: 'o-2001-3',
      ...review('wording', raw`The letters are printed away from the picture, and one corner is called $F$ instead of $D$.`, raw`The picture is redrawn with the letters in place, and the corner is $D$.`, raw`The question is about segment $CD$, so the corner has to be $D$.`),
    }),
    q(raw`${shared} Find the length of segment $BE$ in decimal form in terms of $n$.`, expression('0.8n', { show: '0.8n' }), steps(
      'Find similar triangles', raw`Triangles $AEB$ and $ACD$ share angle $A$, and angle $AEB$ equals angle $C$. So they are similar: $E$ goes with $C$, and $B$ goes with $D$.`,
      'Find the scale', raw`$AE$ matches $AC$: $$\frac{1.2n}{1.5n} = 0.8$$`,
      'Find BE', raw`$BE$ matches $DC$, which is $n$: $$BE = 0.8n$$`), { figure: 'o-2001-4', ...twoN }),
    q(raw`${shared} Find the square unit measure of the area of quadrilateral $BEDC$, if the area of triangle $ABE$ equals 12 square units.`, number('27/4', { units: ['square units'], show: '6 3/4' }), steps(
      'Find the scale', raw`Triangles $AEB$ and $ACD$ share angle $A$, and have equal angles at $E$ and $C$. They are similar, with scale $$\frac{1.2n}{1.5n} = 0.8$$`,
      'Square it for area', raw`$0.8^2 = 0.64$, so the big triangle has area $$12 \div 0.64 = 18.75$$`,
      'Subtract', raw`$$18.75 - 12 = 6.75 = 6\tfrac34$$`), { figure: 'o-2001-4', ...twoN }),
  ],
});
