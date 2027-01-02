// November 1991, Meet 2. See `older` in helpers.js.
import { raw, number, complex, values, steps, q, review, older2 } from './helpers.js';

export default older2('1991-11', 'November 1991', {
  ratio: [
    q(raw`Simplify: $$5 + \cfrac{2}{3 - \cfrac{5}{2 - \cfrac{3}{5 - \cfrac23}}}$$`, number('18/7'), steps(
      'Start at the bottom', raw`$$5 - \tfrac23 = \tfrac{13}{3}$$ $$3 \div \tfrac{13}{3} = \tfrac{9}{13}$$`,
      'Go up one level', raw`$$2 - \tfrac{9}{13} = \tfrac{17}{13}$$ $$5 \div \tfrac{17}{13} = \tfrac{65}{17}$$`,
      'Go up again', raw`$$3 - \tfrac{65}{17} = -\tfrac{14}{17}$$ $$2 \div \left(-\tfrac{14}{17}\right) = -\tfrac{17}{7}$$`,
      'Finish', raw`$$5 - \tfrac{17}{7} = \tfrac{18}{7}$$`)),
    q(raw`Find the units digit of the number $N$ given that $57^{100} + 56^{100} + 55^{100} = N$.`, number('2'), steps(
      'Find each last digit', raw`Powers of 7 end in 7, 9, 3, 1 and repeat every 4. 100 is a multiple of 4, so it ends in 1. Powers of 6 end in 6, and powers of 5 end in 5.`,
      'Add', raw`$1 + 6 + 5 = 12$, so the last digit is 2.`)),
    q(raw`Find the smallest positive number such that if each of the following fractions were multiplied by it, the products would each be a whole number: $$\frac{9}{20}, \quad \frac{15}{28}, \quad \frac{21}{32}$$`, number('1120/3'), steps(
      'Think about the number as a fraction', raw`Its top must be a multiple of 20, 28 and 32. Its bottom must go into 9, 15 and 21.`,
      'Pick the smallest top and the biggest bottom', raw`The LCM of 20, 28 and 32 is 1120. The GCF of 9, 15 and 21 is 3.`,
      'Write it', raw`$$\frac{1120}{3} = 373\tfrac13$$`,
      'Check', raw`The products are 168, 200 and 245.`)),
  ],
  sequences: [
    q(raw`If $$3(1) + 3(2) + 3(3) + \cdots + 3(N) = 165$$ find $N$.`, number('10'), steps(
      'Divide by 3', raw`$$1 + 2 + 3 + \cdots + N = 55$$`,
      'Use the sum rule', raw`$$\frac{N(N + 1)}{2} = 55$$ $$N(N + 1) = 110$$ $$N = 10$$`)),
    q(raw`Find the sum of the following infinite series: $$48 + 40 + 36 + 30 + 27 + 22.5 + \cdots$$`, number('352'), steps(
      'Split it in two', raw`Every other term makes a geometric series: 48, 36, 27, … and 40, 30, 22.5, …. Both have a ratio of $\frac34$.`,
      'Find each sum', raw`$$\frac{48}{1 - \frac34} = 192$$ $$\frac{40}{1 - \frac34} = 160$$`,
      'Add', raw`$$192 + 160 = 352$$`)),
    q(raw`The second term of a geometric sequence is 54, and its fifth term is 16. An arithmetic sequence has the same 3rd term as the geometric sequence, but its 5th term equals the 4th term of the geometric sequence. Find the sum of the first ten terms of the arithmetic sequence.`, number('210'), steps(
      'Find the ratio', raw`$$r^3 = \tfrac{16}{54} = \tfrac{8}{27}$$ $$r = \tfrac23$$ The 3rd term is 36 and the 4th is 24.`,
      'Find the arithmetic sequence', raw`Its 3rd term is 36 and its 5th is 24, so the step is $-6$. Its first term is $36 + 12 = 48$.`,
      'Add ten terms', raw`The 10th term is $48 - 54 = -6$: $$\tfrac{10}{2}(48 - 6) = 210$$`)),
  ],
  polynomials: [
    q(raw`If $f(x) = 12x^3 - x^2 - 24x - 12$ and $f\left(-\frac23\right) = 0$, find all other zeroes of $f$.`, values('(3 + √105)/8', '(3 - √105)/8'), steps(
      'Divide by 3x + 2', raw`$$12x^3 - x^2 - 24x - 12$$ $$= (3x + 2)(4x^2 - 3x - 6)$$`,
      'Use the quadratic formula', raw`$$x = \frac{3 \pm \sqrt{9 + 96}}{8} = \frac{3 \pm \sqrt{105}}{8}$$`)),
    q(raw`Determine all values of $k$ so that the first polynomial is a factor of the second. $$x^2 - x + 2$$ $$x^3 + kx^2 + 5x - 6$$`, number('-4'), steps(
      'Find the other factor', raw`It starts with $x$, and $2$ times its last number is $-6$. So it is $x - 3$.`,
      'Multiply', raw`$$(x^2 - x + 2)(x - 3)$$ $$= x^3 - 4x^2 + 5x - 6$$`,
      'Match', raw`The $5x$ matches, and $k = -4$.`)),
    q(raw`One of the roots of the equation below is $-2i$. What are the others? $$2x^4 - x^3 + 2x^2 - 4x - 24 = 0$$`, complex('2i', '-3/2', '2'), steps(
      'Use the conjugate', raw`The coefficients are real, so $2i$ is a root too. Together they make the factor $x^2 + 4$.`,
      'Divide', raw`$$(x^2 + 4)(2x^2 - x - 6) = 0$$`,
      'Factor', raw`$$(2x + 3)(x - 2) = 0$$ The others are $2i$, $-\frac32$ and 2.`)),
  ],
  areas: [
    q(raw`$ABCD$ is a parallelogram. Segment $DP$ is a median of triangle $ABD$. The area of quadrilateral $APCD$ is 18. Find the area of quadrilateral $ABCD$.`, number('24'), steps(
      'Find what is left out', raw`$P$ is the midpoint of $AB$. Triangle $PBC$ has half the base and the same height as half the parallelogram. So it is $\frac14$ of $ABCD$.`,
      'Write an equation', raw`$APCD$ is the other $\frac34$: $$\tfrac34S = 18$$ $$S = 24$$`), { figure: 'o2-1991-3' }),
    q(raw`The area of the sector of a circle is $24\pi$. The length of the arc of the sector is $6\pi$. How long is the radius of the circle?`, number('8'), steps(
      'Use the sector rule', raw`The area is half the radius times the arc: $$\tfrac12r(6\pi) = 24\pi$$`,
      'Solve', raw`$$3r = 24$$ $$r = 8$$`,
      'Check', raw`A whole circle is $64\pi$ and $16\pi$ around. $\frac{24}{64}$ and $\frac{6}{16}$ are both $\frac38$.`),
    review('answer', raw`The key has $2\sqrt2$.`, raw`The answer is 8.`, raw`A sector's area is half the radius times the arc, so $3\pi r = 24\pi$. With $2\sqrt2$ the whole circle would have an area of only $8\pi$.`)),
    q(raw`The volumes of two similar cones are $375\pi$ and $1536\pi$. What is the ratio of the surface area of the smaller to that of the larger?`, { type: 'ratio', value: '25:64' }, steps(
      'Simplify the ratio of the volumes', raw`$$\frac{375}{1536} = \frac{125}{512}$$`,
      'Find the scale', raw`Volumes go by the cube: $$\sqrt[3]{\tfrac{125}{512}} = \tfrac58$$`,
      'Square it for area', raw`$$\left(\tfrac58\right)^2 = \tfrac{25}{64}$$`)),
  ],
});
