// March 2013, Meet 5. See `older` in helpers.js.
import { raw, number, degrees, expression, equation, values, steps, q, older5 } from './helpers.js';

export default older5('2013-03', 'March 2013', {
  'algebraic-fractions': [
    q(raw`Find, in simplest form, as a single fraction, for $x > 0$: $$\frac{x^4 + 2x^3 + x^2}{4} \div \frac{2x^3 + 3x^2 + x}{6}$$ Leave no parentheses in your answer, apart from the ones around the top and the bottom.`, expression('(3x^2+3x)/(4x+2)', { form: 'unfactored fraction' }), steps(
      'Flip and factor', raw`$$\frac{x^2(x + 1)^2}{4} \cdot \frac{6}{x(2x + 1)(x + 1)}$$`,
      'Cancel', raw`$$\frac{3x(x + 1)}{2(2x + 1)}$$`,
      'Multiply it out', raw`$$\frac{3x^2 + 3x}{4x + 2}$$`)),
    q(raw`Simplify and write as a binomial without parentheses: $$\frac{8x^4 - 24x^3 - 32x^2 + 96x}{8x - \frac{32}{x}}$$`, expression('x^3-3x^2', { form: 'polynomial' }), steps(
      'Factor the top', raw`$$8x(x^3 - 3x^2 - 4x + 12)$$ $$= 8x(x - 3)(x^2 - 4)$$`,
      'Simplify the bottom', raw`$$\frac{8x^2 - 32}{x} = \frac{8(x^2 - 4)}{x}$$`,
      'Flip and cancel', raw`$$x \cdot x(x - 3) = x^3 - 3x^2$$`)),
    q(raw`Find all values of $x$ such that $$\frac{x - 2}{2x - 3} + \frac{2x - 7}{1 - x} = \frac{x^2 - 3x - 3}{2x^2 - 5x + 3}$$`, number('4'), steps(
      'Clear the fractions', raw`$2x^2 - 5x + 3 = (2x - 3)(x - 1)$, and the second fraction is $-\frac{2x - 7}{x - 1}$: $$(x - 2)(x - 1) - (2x - 7)(2x - 3)$$ $$= x^2 - 3x - 3$$`,
      'Put it in order', raw`$$-3x^2 + 17x - 19 = x^2 - 3x - 3$$ $$4x^2 - 20x + 16 = 0$$ $$4(x - 1)(x - 4) = 0$$`,
      'Check each one', raw`$x = 1$ makes a bottom 0, so the answer is 4.`)),
  ],
  'trig-identities': [
    q(raw`If $0° \le \theta < 360°$, find all values of $\theta$ satisfying: $$\frac{\sin\theta}{5} - \frac{\sin\theta}{3} = \frac{\sqrt3}{15}$$`, values('240', '300'), steps(
      'Multiply by 15', raw`$$3\sin\theta - 5\sin\theta = \sqrt3$$ $$\sin\theta = -\tfrac{\sqrt3}{2}$$`,
      'Find the angles', raw`Sine is negative in the third and fourth quadrants: 240° and 300°.`)),
    q(raw`Let $A = \sec x$. Find both values of $A$ for which $\cot x = 2$.`, values('√5/2', '-√5/2'), steps(
      'Find the tangent', raw`$$\tan x = \tfrac12$$`,
      'Use sec² = 1 + tan²', raw`$$A^2 = 1 + \tfrac14 = \tfrac54$$ $$A = \pm\tfrac{\sqrt5}{2}$$`)),
    q(raw`On the domain $0 \le x < \pi$, find all values of $x$ satisfying $$4\sin^2 x + 6\cos x = 8\sin^2 x\cos x + 3$$`, values('π/3', '2π/3'), steps(
      'Factor by grouping', raw`$$4\sin^2 x(1 - 2\cos x) - 3(1 - 2\cos x) = 0$$ $$(4\sin^2 x - 3)(1 - 2\cos x) = 0$$`,
      'Solve each part', raw`$\cos x = \frac12$ at $\frac\pi3$. $\sin x = \frac{\sqrt3}{2}$ at $\frac\pi3$ and $\frac{2\pi}{3}$. Sine isn't negative on this domain.`)),
  ],
  circles: [
    q(raw`Points $A$, $B$ and $D$ lie on the circle $O$. $O$ is the center. Line segment $AC$ passes through points $O$ and $B$. Line segment $CD$ is tangent to $O$ at point $D$. Line segment $BD$ is a chord of circle $O$. If angle $DCB$ measures 34°, find the measure of angle $OBD$.`, degrees('62'), steps(
      'Find angle DOB', raw`The radius meets the tangent at a right angle, so triangle $ODC$ has a 90° angle at $D$: $$90° - 34° = 56°$$`,
      'Use the two radii', raw`$OD = OB$, so the other two angles of triangle $DOB$ are equal: $$(180° - 56°) \div 2 = 62°$$`), { figure: 'o5-2013-3' }),
    q(raw`Two balls are rolled the length of a 10 foot table. The larger ball makes 10 revolutions and the smaller ball makes 12 revolutions. How many inches greater is the radius of the larger ball than the radius of the smaller ball? Give an exact answer.`, expression('1/π', { units: ['inches', 'in'] }), steps(
      'Find each circumference', raw`The table is 120 inches. One turn of the larger ball is 12 inches, and one of the smaller ball is 10 inches.`,
      'Find each radius', raw`$$\frac{12}{2\pi} = \frac6\pi \qquad \frac{10}{2\pi} = \frac5\pi$$`,
      'Subtract', raw`$$\frac6\pi - \frac5\pi = \frac1\pi$$`)),
    q(raw`In the drawing, $\overline{PT}$ is a tangent with length 6. $\overline{PB}$ is a secant passing through point $D$ on the circle. $\overline{AT}$ is a chord intersecting $\overline{PB}$ at $C$. If $PD = 3$, $DC = 4$ and $CT = \sqrt{13}$, find the distance from $\overline{BD}$ to the center of the circle.`, expression('3√13/13', { form: 'simplest' }), steps(
      'Find PB', raw`$$6^2 = 3 \cdot PB$$ $PB = 12$, so $BD = 9$.`,
      'Put P at (0, 0)', raw`Let line $PB$ be the $x$-axis, with $D(3, 0)$, $C(7, 0)$, $B(12, 0)$ and $T(x, y)$: $$x^2 + y^2 = 36$$ $$(x - 7)^2 + y^2 = 13$$`,
      'Find T', raw`Subtract: $14x - 49 = 23$, so $x = \frac{36}{7}$. Then $y^2 = \frac{468}{49}$ and $y = \frac{6\sqrt{13}}{7}$.`,
      'Find the center', raw`It is over the middle of $BD$, at $\left(\frac{15}{2}, k\right)$. The radius to $T$ is perpendicular to $PT$, which makes $$\tfrac{36}{7} \cdot \tfrac{15}{2} + \tfrac{6\sqrt{13}}{7}k = 36$$ $$k = -\tfrac{3}{\sqrt{13}}$$`,
      'Write the distance', raw`$$\frac{3}{\sqrt{13}} = \frac{3\sqrt{13}}{13}$$`), { figure: 'o5-2013-5' }),
  ],
  conics: [
    q(raw`Find the distance from the origin, $(0, 0)$, to the center of the circle whose equation is $$x^2 + 8x + y^2 - 6y + 21 = 0$$`, number('5'), steps(
      'Find the center', raw`$$(x + 4)^2 + (y - 3)^2 = 4$$ The center is $(-4, 3)$.`,
      'Find the distance', raw`$$\sqrt{4^2 + 3^2} = 5$$`)),
    q(raw`An ellipse with major axis parallel to the $x$-axis is inscribed in a rectangle with vertices $(0, 15)$, $(0, 17)$, $(8, 17)$ and $(8, 15)$. Find $d$ if the equation of the ellipse is written in the form $x^2 + ay^2 + bx + cy = d$.`, number('-4096'), steps(
      'Write the ellipse', raw`The center is $(4, 16)$. Half the sides are 4 and 1: $$\frac{(x - 4)^2}{16} + (y - 16)^2 = 1$$`,
      'Multiply by 16', raw`$$(x - 4)^2 + 16(y - 16)^2 = 16$$ $$\begin{aligned} x^2 + 16y^2 - 8x - 512y& \\ + 16 + 4096 &= 16 \end{aligned}$$`,
      'Move the numbers', raw`$$d = 16 - 16 - 4096 = -4096$$`)),
    q(raw`The vertices of a hyperbola are $(-7, 5)$ and $(1, 5)$. The slopes of the asymptotes are $\pm\frac12$. Find the equation of the hyperbola.`, equation('(x+3)^2/16-(y-5)^2/4=1'), steps(
      'Find the center and a', raw`The center is $(-3, 5)$ and $a = 4$.`,
      'Find b', raw`$$\frac ba = \frac12 \qquad b = 2$$`,
      'Write the equation', raw`$$\frac{(x + 3)^2}{16} - \frac{(y - 5)^2}{4} = 1$$`)),
  ],
  statistics: [
    q(raw`A data set of three samples of positive integers has a sum of 93. One of the samples is the mean of the data set and the range is 8. Find the largest sample of the set.`, number('35'), steps(
      'Find the mean', raw`$$93 \div 3 = 31$$`,
      'Place the other two', raw`31 is one of the numbers, so the others add up to 62. They are the same distance from 31.`,
      'Use the range', raw`They are 8 apart, so each is 4 from 31. The largest is 35.`)),
    q(raw`The following chart shows a student's quiz grades on all math quizzes so far through his high school career. He has two quizzes left to take. $$\begin{array}{c|c} \text{Grade} & \text{Number} \\ \hline 70 & 2 \\ 75 & 5 \\ 80 & 8 \\ 85 & 11 \\ 90 & 19 \\ 95 & 16 \\ 100 & 18 \end{array}$$ What must he average on the last two quizzes in order to finish high school with exactly a 90 math quiz average?`, number('85'), steps(
      'Measure from 90', raw`Add up how far each grade is from 90: $$-20(2) - 15(5) - 10(8) - 5(11)$$ $$+ 5(16) + 10(18) = 10$$`,
      'Balance it', raw`He is 10 points ahead. The last two quizzes can be 10 points under 90 together, or 5 points each: 85.`)),
    q(raw`For a data set, define the MS Index (“Makes Sense”) as $$\frac{|\text{Median} - \text{Mean}|}{\text{Range}}$$ Find the value of the smallest MS Index among the following data sets: $$\{1, 2, 9\} \quad \{1, 2, 3, 12\}$$ $$\{1, 17, 24\} \quad \{1, 19, 19, 21\}$$ $$\{1, 2, 14, 15, 23\}$$`, number('3/23'), steps(
      'Find each index', raw`$$\begin{aligned} \{1, 2, 9\}&: \tfrac{|2 - 4|}{8} = .25 \\ \{1, 2, 3, 12\}&: \tfrac{|2.5 - 4.5|}{11} \approx .182 \\ \{1, 17, 24\}&: \tfrac{|17 - 14|}{23} \approx .130 \\ \{1, 19, 19, 21\}&: \tfrac{|19 - 15|}{20} = .2 \\ \{1, 2, 14, 15, 23\}&: \tfrac{|14 - 11|}{22} \approx .136 \end{aligned}$$`,
      'Pick the smallest', raw`$$\tfrac{3}{23} \approx .1304$$`)),
  ],
});
