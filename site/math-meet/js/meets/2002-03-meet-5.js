// March 2002, Meet 5. The PDF dates its statistics round February 2002. See `older` in helpers.js.
import { raw, number, trig, equation, points, values, steps, q, older5 } from './helpers.js';

export default older5('2002-03', 'March 2002', {
  'algebraic-fractions': [
    q(raw`Simplify the following and express it in lowest terms: $$\frac{\dfrac{a - b}{a + b} + \dfrac{a + b}{a - b}}{\dfrac{a}{a - b} - \dfrac{b}{a + b}}$$`, number('2'), steps(
      'Multiply top and bottom', raw`Multiply both by $(a + b)(a - b)$: $$\frac{(a - b)^2 + (a + b)^2}{a(a + b) - b(a - b)}$$`,
      'Simplify', raw`$$\frac{2a^2 + 2b^2}{a^2 + b^2} = 2$$`)),
    q(raw`Find all values of $x$ such that $$\frac{1}{3 - x} + \frac{5}{x + 1} = \frac{8}{x^2 - 2x - 3}$$`, number('6'), steps(
      'Clear the fractions', raw`$x^2 - 2x - 3 = (x - 3)(x + 1)$, and the first fraction is $-\frac{1}{x - 3}$: $$-(x + 1) + 5(x - 3) = 8$$`,
      'Solve', raw`$$4x - 16 = 8$$ $$x = 6$$ It doesn't make a bottom 0.`)),
    q(raw`Solve for $x$, if $$\frac{x - 3}{x - 1} - \frac{x + 1}{x + 2} = \frac{x - 5}{x - 2}$$`, values('0', '-1', '4'), steps(
      'Join the left side', raw`$$\frac{(x - 3)(x + 2) - (x + 1)(x - 1)}{(x - 1)(x + 2)}$$ $$= \frac{-x - 5}{(x - 1)(x + 2)}$$`,
      'Cross multiply', raw`$$(-x - 5)(x - 2) = (x - 5)(x^2 + x - 2)$$ $$-x^2 - 3x + 10 = x^3 - 4x^2 - 7x + 10$$`,
      'Factor', raw`$$x^3 - 3x^2 - 4x = 0$$ $$x(x - 4)(x + 1) = 0$$ $x$ is 0, 4 or $-1$. None of them makes a bottom 0.`)),
  ],
  'trig-identities': [
    q(raw`Express as a single trig function in simplest form: $$\sin^2 x + \cos^2 x + \tan^2 x + \sec^2 x$$`, trig('2(sec(x))^2', 'one trig function'), steps(
      'Use sin² + cos² = 1', raw`$$1 + \tan^2 x + \sec^2 x$$`,
      'Use 1 + tan² = sec²', raw`$$\sec^2 x + \sec^2 x = 2\sec^2 x$$`)),
    q(raw`Find all values $\theta$ for which $\cos^2\theta - \sin\theta\cos\theta = 0$, if $0° \le \theta < 360°$.`, values('45', '90', '225', '270'), steps(
      'Factor', raw`$$\cos\theta(\cos\theta - \sin\theta) = 0$$`,
      'Solve each part', raw`$\cos\theta = 0$ at 90° and 270°. $\cos\theta = \sin\theta$ at 45° and 225°.`)),
    q(raw`Find all value(s) of $x$ such that $\sec^2 x + 3\csc^2 x = 8$, where $0 \le x < 2\pi$.`, values('π/3', '2π/3', '4π/3', '5π/3', 'π/4', '3π/4', '5π/4', '7π/4'), steps(
      'Use tangent', raw`Let $t = \tan^2 x$. Then $\sec^2 x = 1 + t$ and $\csc^2 x = 1 + \frac1t$: $$1 + t + 3 + \tfrac3t = 8$$`,
      'Solve for t', raw`$$t^2 - 4t + 3 = 0$$ $$(t - 1)(t - 3) = 0$$`,
      'Use t = 1', raw`$\tan x = \pm1$ at $\frac\pi4$, $\frac{3\pi}{4}$, $\frac{5\pi}{4}$ and $\frac{7\pi}{4}$.`,
      'Use t = 3', raw`$\tan x = \pm\sqrt3$ at $\frac\pi3$, $\frac{2\pi}{3}$, $\frac{4\pi}{3}$ and $\frac{5\pi}{3}$.`)),
  ],
  circles: [
    q(raw`Find the length of the tangent segment $CD$, if $AB = 7$ and $BC = 9$.`, number('12'), steps(
      'Use the tangent and the secant', raw`The tangent squared is the outside part times the whole secant: $$CD^2 = 9(9 + 7) = 144$$`,
      'Take the root', raw`$$CD = 12$$`), { figure: 'o5-2002-3' }),
    q(raw`$A$ and $D$ are centers. $AB = 12$, $BC = 8$ and $CD = 5$. Find the length of tangent $\overline{PQ}$.`, number('24'), steps(
      'Find the legs', raw`The centers are $12 + 8 + 5 = 25$ apart. The radii to $Q$ and $P$ are both perpendicular to $PQ$, and they differ by $12 - 5 = 7$.`,
      'Solve', raw`$$PQ = \sqrt{25^2 - 7^2} = 24$$`), { figure: 'o5-2002-4' }),
    q(raw`The circle is tangent to the two parallel lines $AB$ and $PL$. $\overline{AP}$ is tangent to the circle at $C$. $\overline{BC} \perp \overline{AP}$. If $AC = 15$, $BC = 20$ and $AB = 25$, find the length of segment $\overline{BT}$.`, number('5'), steps(
      'Find the tangent from B', raw`Let line $AB$ touch the circle at $U$. The two tangents from $A$ are equal, so $AU = 15$ and $BU = 10$.`,
      'Use the secant from B', raw`$$BU^2 = BT \cdot BC$$ $$100 = 20 \cdot BT$$ $$BT = 5$$`), { figure: 'o5-2002-5' }),
  ],
  conics: [
    q(raw`Find the vertices of the ellipse whose equation is $$x^2 + 4y^2 - 16x - 24y + 84 = 0$$ The vertices are the ends of the major axis.`, points([['12', '3'], ['4', '3']]), steps(
      'Complete the squares', raw`$$(x - 8)^2 + 4(y - 3)^2 = 16$$ $$\frac{(x - 8)^2}{16} + \frac{(y - 3)^2}{4} = 1$$`,
      'Find the vertices', raw`The center is $(8, 3)$ and $a = 4$. Go 4 to the right and 4 to the left: $(12, 3)$ and $(4, 3)$.`)),
    q(raw`The vertex and focus of a conic centered at the origin are $(0, 4)$ and $\left(0, 2\sqrt{13}\right)$ respectively. Find the equation of the conic.`, equation('y^2/16-x^2/36=1'), steps(
      'Name the conic', raw`The focus is farther out than the vertex, so this is a hyperbola.`,
      'Find b', raw`$a = 4$ and $c^2 = 52$: $$b^2 = 52 - 16 = 36$$`,
      'Write the equation', raw`The vertex is on the $y$-axis, so $y$ comes first: $$\frac{y^2}{16} - \frac{x^2}{36} = 1$$`)),
    q(raw`The circle with center $(12, 5)$ is tangent to the line $7x - 24y = 89$. Find the equation of the circle.`, equation('(x-12)^2+(y-5)^2=25'), steps(
      'Find the radius', raw`It is the distance from the center to the line: $$\frac{|7(12) - 24(5) - 89|}{\sqrt{7^2 + 24^2}} = \frac{125}{25} = 5$$`,
      'Write the equation', raw`$$(x - 12)^2 + (y - 5)^2 = 25$$`)),
  ],
  statistics: [
    q(raw`When the mode and median of the set of numbers $\{12, 2, 2, 32, 2, 16, 28\}$ are added to the set to form a new larger set, the mean of the new set is $M$. Find $M$.`, number('12'), steps(
      'Find the mode and median', raw`In order, they are 2, 2, 2, 12, 16, 28, 32. The mode is 2 and the median is 12.`,
      'Find the new mean', raw`The seven numbers add up to 94: $$\frac{94 + 2 + 12}{9} = 12$$`)),
    q(raw`The arithmetic mean or average of the ages of a group of doctors and lawyers is 40. If the average age of the doctors is 35 and the average age of the lawyers is 50, then what is the ratio of the number of doctors to the number of lawyers?`, { type: 'ratio', value: '2:1' }, steps(
      'Write an equation', raw`Let there be $d$ doctors and $l$ lawyers: $$35d + 50l = 40(d + l)$$`,
      'Solve', raw`$$10l = 5d$$ $$\frac dl = \frac21$$`)),
    q(raw`When Toni got a grade of 98 on a certain test, it raised her test average by one point. But when she got a grade of 70 on the next test, her new average went down by two points. Including these two tests, how many tests did Toni take?`, number('10', { units: ['tests'] }), steps(
      'Use the 98', raw`Let her average be $A$ after $n$ tests. The 98 is enough to bring all $n + 1$ tests to $A + 1$: $$98 - A = n + 1$$ $$A = 97 - n$$`,
      'Use the 70', raw`The average falls from $A + 1$ to $A - 1$ over $n + 2$ tests: $$(A + 1) - 70 = 2(n + 2)$$ $$A = 2n + 73$$`,
      'Solve', raw`$$97 - n = 2n + 73$$ $$n = 8$$ With the two new tests, she took 10.`)),
  ],
});
