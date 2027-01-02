// October 2004, Meet 1. See `older` in helpers.js.
import { raw, number, interval, pair, all, steps, q, older } from './helpers.js';

export default older('2004-10', 'October 2004', {
  'star-operations': [
    q(raw`If $a * b = a^b - b^a$, find $5 * 2$.`, number('-7'), steps(
      'Use the rule', raw`$$5 * 2 = 5^2 - 2^5$$`,
      'Work it out', raw`$$25 - 32 = -7$$`)),
    q(raw`If $a \mathbin{\Delta} b = ab - 1$ and $x \mathbin{\nabla} y = x^2 - y^2$, find $[4 \mathbin{\Delta} (2 \mathbin{\nabla} 3)] \mathbin{\nabla} 1$.`, number('440'), steps(
      'Start inside', raw`$$2 \mathbin{\nabla} 3 = 4 - 9 = -5$$`,
      'Do the brackets', raw`$$4 \mathbin{\Delta} (-5) = -20 - 1 = -21$$`,
      'Do the last one', raw`$$(-21) \mathbin{\nabla} 1 = 441 - 1 = 440$$`)),
    q(raw`In simplest form, find the value of this expression: $$\frac{\left(1 + \frac{17}{1}\right)\left(1 + \frac{17}{2}\right) \cdots \left(1 + \frac{17}{19}\right)}{\left(1 + \frac{19}{1}\right)\left(1 + \frac{19}{2}\right) \cdots \left(1 + \frac{19}{17}\right)}$$`, number('1'), steps(
      'Write each part as one fraction', raw`On top, $1 + \frac{17}{1} = \frac{18}{1}$, then $\frac{19}{2}$, and so on to $\frac{36}{19}$: $$\frac{18 \cdot 19 \cdots 36}{1 \cdot 2 \cdots 19}$$`,
      'Do the same on the bottom', raw`$1 + \frac{19}{1} = \frac{20}{1}$, and the last is $\frac{36}{17}$: $$\frac{20 \cdot 21 \cdots 36}{1 \cdot 2 \cdots 17}$$`,
      'Divide', raw`The numbers 20 to 36 cancel, which leaves $18 \cdot 19$ on top. The numbers 1 to 17 cancel too, which leaves $18 \cdot 19$ on the bottom: $$\frac{18 \cdot 19}{18 \cdot 19} = 1$$`)),
  ],
  inequalities: [
    q(raw`Solve over the set of real numbers: $|6 - (y - 3)| \le 9$.`, interval('0 ≤ x ≤ 18', { show: '0 ≤ y ≤ 18' }), steps(
      'Clean up the inside', raw`$$6 - y + 3 = 9 - y$$`,
      'Open the absolute value', raw`$9 - y$ is at most 9 away from 0, so $y$ is within 9 of 9: $$0 \le y \le 18$$`,
      'Check', raw`At $y = 0$: $|9| \le 9$. At $y = 18$: $|-9| \le 9$. At $y = 20$: $11 \le 9$ is false.`)),
    q(raw`Solve for $m$, if $m^2 > 2m$.`, interval('x < 0 or x > 2', { show: 'm < 0 or m > 2' }), steps(
      'Bring to one side and factor', raw`Don't divide by $m$, because it could be negative: $$m^2 - 2m > 0$$ $$m(m - 2) > 0$$`,
      'Use the signs', raw`The product is positive when both factors have the same sign. That is outside the zeros: $m < 0$ or $m > 2$.`,
      'Check', raw`At $m = -1$: $1 > -2$. At $m = 1$: $1 > 2$ is false.`)),
    q(raw`Solve over the set of reals: $|x - 2| \le 3x$.`, interval('x ≥ 1/2'), steps(
      'Write both cases', raw`$$x - 2 \le 3x$$ $$-(x - 2) \le 3x$$`,
      'Solve them', raw`The first gives $x \ge -1$. The second gives $2 \le 4x$, so $x \ge \frac12$.`,
      'Keep what fits both', raw`$x \ge \frac12$.`,
      'Check', raw`At $x = \frac12$: $\frac32 \le \frac32$. At $x = 0$: $2 \le 0$ is false.`)),
  ],
  matrices: [
    q(raw`Find the ordered pair $(x, y)$ such that $$\begin{bmatrix} x - y & x + y \end{bmatrix} = \begin{bmatrix} 6 & -2 \end{bmatrix}$$`, pair('2', '-4'), steps(
      'Match the entries', raw`$$x - y = 6$$ $$x + y = -2$$`,
      'Add them', raw`$$2x = 4$$ $$x = 2$$`,
      'Find y and check', raw`$2 + y = -2$, so $y = -4$. And $2 - (-4) = 6$.`)),
    q(raw`Solve for the ordered pair $(x, y)$, if $$\begin{bmatrix} -1 & 2 \\ 3 & 4 \end{bmatrix} \begin{bmatrix} x \\ y \end{bmatrix} = \begin{bmatrix} -6 \\ 8 \end{bmatrix}$$`, pair('4', '-1'), steps(
      'Write the equations', raw`$$-x + 2y = -6$$ $$3x + 4y = 8$$`,
      'Get rid of y', raw`Double the first and subtract it from the second: $$-2x + 4y = -12$$ $$5x = 20$$ $$x = 4$$`,
      'Find y and check', raw`$-4 + 2y = -6$, so $y = -1$. And $3(4) + 4(-1) = 8$.`)),
    q(raw`If $A = \begin{bmatrix} -7 & 4 \\ -9 & -4 \end{bmatrix}$ and $B = \begin{bmatrix} 3 & 3 \\ 0 & 3 \end{bmatrix}$, find the determinant of $AB$.`, number('576'), steps(
      'Use a shortcut', raw`The determinant of a product is the product of the determinants.`,
      'Find each one', raw`$$|A| = (-7)(-4) - 4(-9) = 28 + 36 = 64$$ $$|B| = 3(3) - 3(0) = 9$$`,
      'Multiply', raw`$$64 \cdot 9 = 576$$`)),
  ],
  'number-theory': [
    q(raw`Find the two-digit number, the sum of whose digits is equal to the square of its cube root.`, number('27'), steps(
      'List the two-digit cubes', raw`The cube root has to be a whole number, because its square is a sum of digits. The two-digit cubes are $3^3 = 27$ and $4^3 = 64$.`,
      'Test each one', raw`For 27: $2 + 7 = 9$, and $3^2 = 9$. They match. For 64: $6 + 4 = 10$, and $4^2 = 16$. They don't.`)),
    q(raw`How many 3-digit numbers in base 4 are also 3-digit numbers in base 3?`, number('11'), steps(
      'Find the 3-digit numbers in base 4', raw`They go from $100_4 = 16$ up to $333_4 = 63$.`,
      'Find the 3-digit numbers in base 3', raw`They go from $100_3 = 9$ up to $222_3 = 26$.`,
      'Count the overlap', raw`Both lists have 16 to 26: $$26 - 16 + 1 = 11$$`)),
    q(raw`If you have a balancing scale and a minimum number of weights to weigh any integral number of pounds from 1 to 40 inclusive (using weights on either side of the scale), what weights would you need?`, all('1', '3', '9', '27'), steps(
      'See what each weight can do', raw`A weight can go on the left, on the right, or stay off. That is 3 choices each.`,
      'Count how many weights', raw`Three weights have $3^3 = 27$ ways. One way is all off, and the other 26 come in pairs that are mirror images. So they weigh at most 13 different amounts. Four weights have $81$ ways, and $\frac{81 - 1}{2} = 40$, which is just enough.`,
      'Pick the weights', raw`Use powers of 3: **1, 3, 9 and 27**. They add to 40.`,
      'Check a few', raw`$2 = 3 - 1$, $5 = 9 - 3 - 1$, and $20 = 27 - 9 + 3 - 1$.`)),
  ],
  similarity: [
    q(raw`In the figure, $AB = CB$, quadrilaterals $ABDE$ and $CBFG$ are both rectangles, and $m\angle BAC = 70°$. Find $m\angle DBF$.`, { type: 'angle', value: '140', show: '140°' }, steps(
      'Find angle ABC', raw`$AB = CB$, so the angles at $A$ and $C$ are both 70°: $$180 - 70 - 70 = 40$$`,
      'Go all the way around B', raw`The four angles at $B$ add to 360°. Two of them are corners of the rectangles: $$360 - 90 - 90 - 40 = 140$$`), { figure: 'o-2004-3' }),
    q(raw`Triangle $A$ has sides of lengths 4 cm, 8 cm and 10 cm. Triangle $B$ has sides of lengths 6 cm, 12 cm and 15 cm. What is the ratio of the area of $A$ to $B$? Express your answer in simplest form.`, { type: 'ratio', value: '4:9' }, steps(
      'Check that they are similar', raw`$$\tfrac46 = \tfrac{8}{12} = \tfrac{10}{15} = \tfrac23$$ All the ratios match.`,
      'Square it for area', raw`$$\left(\tfrac23\right)^2 = \tfrac49$$ The ratio is $4:9$.`)),
    q(raw`Rhombus $BDEF$ is inscribed in triangle $ABC$ as shown. If $AB = 10$ ft and $BC = 15$ ft, find the length of segment $DE$.`, number('6', { units: ['ft', 'feet'] }), steps(
      'Name the side', raw`All four sides of a rhombus are equal. Call each one $s$, so $BD = DE = s$ and $DC = 15 - s$.`,
      'Find similar triangles', raw`$DE$ is parallel to $BA$, so triangle $EDC$ is similar to triangle $ABC$: $$\frac{s}{10} = \frac{15 - s}{15}$$`,
      'Solve', raw`$$15s = 150 - 10s$$ $$25s = 150$$ $$s = 6$$`,
      'Check', raw`$\frac{6}{10} = \frac{9}{15}$.`), { figure: 'o-2004-5' }),
  ],
});
