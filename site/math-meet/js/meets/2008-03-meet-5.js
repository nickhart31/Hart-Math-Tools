// March 2008, Meet 5. See `older` in helpers.js.
import { raw, number, degrees, expression, equation, values, steps, q, older5 } from './helpers.js';

export default older5('2008-03', 'March 2008', {
  'algebraic-fractions': [
    q(raw`Solve for $x$, if $\frac1x + \frac3x = x$.`, values('2', '-2'), steps(
      'Add the fractions', raw`$$\frac4x = x$$`,
      'Solve', raw`$$x^2 = 4$$ $$x = \pm2$$`)),
    q(raw`Find all value(s) of $x$ such that $$\frac{x - 20}{x} + \frac{x}{72} = \frac32$$`, values('-24', '60'), steps(
      'Multiply by 72x', raw`$$72(x - 20) + x^2 = 108x$$ $$x^2 - 36x - 1440 = 0$$`,
      'Factor', raw`$$(x - 60)(x + 24) = 0$$ $x = 60$ or $x = -24$`)),
    q(raw`Find all real value(s) of $x$ which satisfy the equation: $$\frac{x}{x^2 - 3x + 2} - \frac{x - 1}{x + 1} = \frac{x^2 - 5x + 5}{x^2 - 1}$$`, number('4'), steps(
      'Clear the fractions', raw`Multiply by $(x - 1)(x - 2)(x + 1)$: $$x(x + 1) - (x - 1)^2(x - 2)$$ $$= (x^2 - 5x + 5)(x - 2)$$`,
      'Multiply it out', raw`$$-x^3 + 5x^2 - 4x + 2$$ $$= x^3 - 7x^2 + 15x - 10$$ $$2x^3 - 12x^2 + 19x - 12 = 0$$`,
      'Factor', raw`4 works: $128 - 192 + 76 - 12 = 0$. $$(x - 4)(2x^2 - 4x + 3) = 0$$`,
      'Check the other part', raw`$2x^2 - 4x + 3$ has $16 - 24 < 0$ under the root, so it has no real answers. The only one is 4.`)),
  ],
  'trig-identities': [
    q(raw`Solve for $x$, where $0 \le x \le 2\pi$ and $3\sin x = -1.5$.`, values('7π/6', '11π/6'), steps(
      'Solve for sine', raw`$$\sin x = -\tfrac12$$`,
      'Find the angles', raw`Sine is negative in the third and fourth quadrants: $\frac{7\pi}{6}$ and $\frac{11\pi}{6}$.`)),
    q(raw`If $\cos x = .8$ and $0° \le x \le 90°$, find the value of $\cos 2x + \sin 2x$.`, number('1.24'), steps(
      'Find the sine', raw`$$\sin x = \sqrt{1 - .64} = .6$$`,
      'Use the double angles', raw`$$\cos 2x = .64 - .36 = .28$$ $$\sin 2x = 2(.6)(.8) = .96$$`,
      'Add', raw`$$.28 + .96 = 1.24$$`)),
    q(raw`Find all value(s) of $x$ such that $\sin\frac12x - \cos x = 0$ and $0° \le x < 360°$.`, values('60', '300'), steps(
      'Use half of x', raw`Let $s = \sin\frac12x$. Then $\cos x = 1 - 2s^2$: $$s - 1 + 2s^2 = 0$$ $$(2s - 1)(s + 1) = 0$$`,
      'Find the angles', raw`$\frac12x$ is from 0° to 180°, where sine isn't negative. So $s = \frac12$, and $\frac12x$ is 30° or 150°.`,
      'Double them', raw`$x$ is 60° or 300°.`)),
  ],
  circles: [
    q(raw`In the figure, $m\angle A = 25°$ and arc $DE$ measures 50°. Find the degree measure of $\angle CEB$.`, degrees('50'), steps(
      'Find arc CB', raw`The outside angle is half the difference of its arcs: $$25° = \tfrac12(\text{arc } CB - 50°)$$ Arc $CB$ is 100°.`,
      'Take half', raw`$$m\angle CEB = 100° \div 2 = 50°$$`), { figure: 'o5-2008-3' }),
    q(raw`$\overline{AB}$ and $\overline{CD}$ are chords of the circle. $\overline{CD}$ bisects $\overline{AB}$ at $Q$. $AQ$ is 3 units longer than $CQ$ and 4 units shorter than $DQ$. Find the length of segment $CD$.`, number('25'), steps(
      'Use the two chords', raw`Let $AQ = BQ = x$. Then $CQ = x - 3$ and $DQ = x + 4$: $$x^2 = (x - 3)(x + 4)$$`,
      'Solve', raw`$$x^2 = x^2 + x - 12$$ $$x = 12$$`,
      'Find CD', raw`$$9 + 16 = 25$$`), { figure: 'o5-2008-4' }),
    q(raw`Chord $\overline{BC}$ of the larger circle is the perpendicular bisector of chord $\overline{AD}$ at $P$, the center of the smaller circle. $E$ is the endpoint of the diameter $\overline{BE}$ of the smaller circle and the center of the larger circle. Find the ratio of $AD$ to $BE$. Write it as a fraction.`, expression('√3', { form: 'simplest' }), steps(
      'Use one letter', raw`Let the smaller radius be $r$. Then $BE = 2r$, which is the radius of the larger circle.`,
      'Find AP', raw`In triangle $APE$, $PE = r$ and $AE = 2r$: $$AP = \sqrt{4r^2 - r^2} = r\sqrt3$$`,
      'Write the ratio', raw`$$\frac{AD}{BE} = \frac{2r\sqrt3}{2r} = \frac{\sqrt3}{1}$$`), { figure: 'o5-2008-5' }),
  ],
  conics: [
    q(raw`Find the equation of the set of all points which are exactly 5 units away from the origin on the $xy$ coordinate plane.`, equation('x^2+y^2=25'), steps(
      'Name the shape', raw`It is a circle with its center at $(0, 0)$ and a radius of 5.`,
      'Write the equation', raw`$$x^2 + y^2 = 25$$`)),
    q(raw`The foci of a hyperbola are $(-10, -4)$ and $(-6, -4)$. Find its equation if its eccentricity is 2.`, equation('(x+8)^2-(y+4)^2/3=1'), steps(
      'Find the center and c', raw`The center is $(-8, -4)$ and $c = 2$.`,
      'Find a and b', raw`$$\frac ca = 2 \qquad a = 1$$ $$b^2 = 4 - 1 = 3$$`,
      'Write the equation', raw`$$\frac{(x + 8)^2}{1} - \frac{(y + 4)^2}{3} = 1$$`)),
    q(raw`Circle $A$ and ellipse $B$ intersect at points $P$, $Q$, $R$ and $S$. The line $4x - 3y = 0$ contains the points $P$ and $R$ and the center of both the circle and the ellipse. The line $4x + 3y = 24$ contains the points $Q$ and $S$ and the center of the circle and the ellipse. Point $Q$ is on the $y$-axis. Find the equation of the circle in standard form.`, equation('(x-3)^2+(y-4)^2=25'), steps(
      'Find the center', raw`It is where the lines meet. Add them: $$8x = 24$$ $$x = 3 \qquad y = 4$$`,
      'Find Q', raw`On the $y$-axis, $x = 0$ and $3y = 24$, so $Q$ is $(0, 8)$.`,
      'Find the radius', raw`$$r^2 = 3^2 + 4^2 = 25$$`,
      'Write the equation', raw`$$(x - 3)^2 + (y - 4)^2 = 25$$`)),
  ],
  statistics: [
    q(raw`Find the GCF for the numbers 120, 255, and 405.`, number('15'), steps(
      'Factor each number', raw`$$120 = 2^3 \cdot 3 \cdot 5$$ $$255 = 3 \cdot 5 \cdot 17$$ $$405 = 3^4 \cdot 5$$`,
      'Multiply what they share', raw`$$3 \cdot 5 = 15$$`)),
    q(raw`In the data set $\{x, 5, 6, 3, 7, 5, 4\}$, find $x$ such that the mean of the set minus the median of the set equals 15.`, number('110'), steps(
      'Find the median', raw`$x$ has to be large for the mean to be so high. Then the order is 3, 4, 5, 5, 6, 7, $x$, and the median is 5.`,
      'Find x', raw`The mean is 20: $$\frac{30 + x}{7} = 20$$ $$x = 110$$`)),
    q(raw`Below is a frequency chart. Find the least number of 3.6s that must be added so that the mean and median of the set are equal. $$\begin{array}{c|c} \text{Number} & \text{Frequency} \\ \hline 3.1 & 4 \\ 3.2 & 3 \\ 3.3 & 7 \\ 3.4 & 6 \\ 3.5 & 7 \\ 3.6 & ? \\ 3.7 & 2 \end{array}$$`, number('6'), steps(
      'Find the median without any 3.6s', raw`There are 29 numbers. The 15th is 3.4, and it stays 3.4 as long as there are no more than 10 of the 3.6s.`,
      'Measure from 3.4', raw`Add up how far each number is from 3.4: $$-.3(4) - .2(3) - .1(7)$$ $$+ .1(7) + .3(2) = -1.2$$`,
      'Balance it', raw`Each 3.6 adds .2. The mean is 3.4 when they bring the total to 0: $$1.2 \div .2 = 6$$`)),
  ],
});
