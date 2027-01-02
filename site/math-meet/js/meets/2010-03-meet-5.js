// March 2010, Meet 5. See `older` in helpers.js.
import { raw, number, degrees, expression, trig, equation, points, values, steps, q, older5 } from './helpers.js';

export default older5('2010-03', 'March 2010', {
  'algebraic-fractions': [
    q(raw`Express the following as a single fraction in simplest form: $$\cfrac{1}{x + \cfrac{1}{2 + \cfrac{1}{x + 2}}}$$`, expression('(2x+5)/(2x^2+6x+2)', { form: 'fraction' }), steps(
      'Start at the bottom', raw`$$2 + \frac{1}{x + 2} = \frac{2x + 5}{x + 2}$$`,
      'Flip it and add x', raw`$$x + \frac{x + 2}{2x + 5} = \frac{2x^2 + 6x + 2}{2x + 5}$$`,
      'Flip it again', raw`$$\frac{2x + 5}{2x^2 + 6x + 2}$$`)),
    q(raw`Simplify: $$\frac{x + 2}{x - 3} - \frac{3x - 5}{2x + 1} + \frac{3x^2 + 2x + 23}{2x^2 - 5x - 3}$$`, expression('(x+10)/(x-3)', { form: 'fraction' }), steps(
      'Write the tops', raw`$2x^2 - 5x - 3 = (x - 3)(2x + 1)$: $$(x + 2)(2x + 1) = 2x^2 + 5x + 2$$ $$-(3x - 5)(x - 3) = -3x^2 + 14x - 15$$ $$3x^2 + 2x + 23$$`,
      'Add and factor', raw`$$2x^2 + 21x + 10 = (2x + 1)(x + 10)$$`,
      'Cancel 2x + 1', raw`$$\frac{x + 10}{x - 3}$$`)),
    q(raw`Find all value(s) of $x$ such that $$\frac{x + 1}{x - 2} - \frac{x - 2}{x + 1} = \frac56$$`, values('1/5', '8'), steps(
      'Join the left side', raw`$$\frac{(x + 1)^2 - (x - 2)^2}{(x - 2)(x + 1)} = \frac{6x - 3}{x^2 - x - 2}$$`,
      'Cross multiply', raw`$$6(6x - 3) = 5(x^2 - x - 2)$$ $$5x^2 - 41x + 8 = 0$$ $$(5x - 1)(x - 8) = 0$$`,
      'Solve', raw`$x = \frac15$ or $x = 8$`)),
  ],
  'trig-identities': [
    q(raw`Express as a single trig function in simplest form: $$\sin x + \tan x - \tan x\cos x$$`, trig('tan(x)', 'one trig function'), steps(
      'Simplify the last part', raw`$$\tan x\cos x = \frac{\sin x}{\cos x} \cdot \cos x = \sin x$$`,
      'Subtract', raw`$$\sin x + \tan x - \sin x = \tan x$$`)),
    q(raw`Solve the following for $x$, where $0° \le x < 360°$: $$2\csc^2 x - 3\csc x = 2$$`, values('30', '150'), steps(
      'Factor', raw`$$2\csc^2 x - 3\csc x - 2 = 0$$ $$(2\csc x + 1)(\csc x - 2) = 0$$`,
      'Solve each part', raw`$\csc x = -\frac12$ can't happen, since a cosecant is never between $-1$ and 1. $\csc x = 2$ means $\sin x = \frac12$.`,
      'Find the angles', raw`30° and 150°`)),
    q(raw`Find all values of $x$, where $0° \le x \le 180°$: $$\tan^3 2x = \tan 2x$$`, values('0', '90', '180', '22.5', '67.5', '112.5', '157.5'), steps(
      'Factor', raw`$$\tan 2x(\tan 2x - 1)(\tan 2x + 1) = 0$$`,
      'Use tan 2x = 0', raw`$2x$ is 0°, 180° or 360°, so $x$ is 0°, 90° or 180°.`,
      'Use tan 2x = ±1', raw`$2x$ is 45°, 135°, 225° or 315°, so $x$ is $22\frac12°$, $67\frac12°$, $112\frac12°$ or $157\frac12°$.`)),
  ],
  circles: [
    q(raw`If arc $BC$ measures 35° and $m\angle BTD = 152°$, find the measure of arc $AD$.`, degrees('21'), steps(
      'Find the angle next to it', raw`$$m\angle BTC = 180° - 152° = 28°$$`,
      'Use the two arcs', raw`It is half the sum of arcs $BC$ and $AD$: $$28° = \tfrac12(35° + \text{arc } AD)$$ Arc $AD$ is 21°.`), { figure: 'o5-2010-3' }),
    q(raw`Point $P$ is 10 cm from a circle in a plane. If one of the tangent segments to the circle is 20 cm long, what is the length of the radius of the circle?`, number('15', { units: ['cm'] }), steps(
      'Use the tangent and the secant', raw`The line from $P$ through the center has an outside part of 10: $$20^2 = 10(10 + 2r)$$`,
      'Solve', raw`$$40 = 10 + 2r$$ $$r = 15$$`)),
    q(raw`A point $P$ is 17 cm from the center of a sphere. A tangent segment from $P$ to the sphere is 15 cm long. How long is the radius of the circle made by all the points of tangency from $P$ to the sphere?`, number('120/17', { units: ['cm'] }), steps(
      'Find the sphere’s radius', raw`The radius meets the tangent at a right angle: $$\sqrt{17^2 - 15^2} = 8$$`,
      'Use the area two ways', raw`The circle's radius is the height of the 8-15-17 triangle to its longest side: $$\tfrac12(17)h = \tfrac12(8)(15)$$ $$h = \tfrac{120}{17}$$`)),
  ],
  conics: [
    q(raw`Find the coordinates of the endpoints of the major axis of the ellipse $$16x^2 + 25y^2 = 10{,}000$$`, points([['25', '0'], ['-25', '0']]), steps(
      'Divide by 10,000', raw`$$\frac{x^2}{625} + \frac{y^2}{400} = 1$$`,
      'Find the ends', raw`$a = 25$, along the $x$-axis: $(25, 0)$ and $(-25, 0)$.`)),
    q(raw`The vertices of a hyperbola are $(-3, 9)$ and $(-3, 1)$. Its eccentricity is $\frac{\sqrt5}{2}$. Find its equation.`, equation('(y-5)^2/16-(x+3)^2/4=1'), steps(
      'Find the center and a', raw`The center is $(-3, 5)$ and $a = 4$.`,
      'Find c and b', raw`$$c = 4 \cdot \tfrac{\sqrt5}{2} = 2\sqrt5$$ $$b^2 = 20 - 16 = 4$$`,
      'Write the equation', raw`The vertices are one above the other, so $y$ comes first: $$\frac{(y - 5)^2}{16} - \frac{(x + 3)^2}{4} = 1$$`)),
    q(raw`A circle is tangent to the lines $5x + 12y = -21$ and $5x + 12y = 83$. Its center is on the line $2x + 3y = 7$. Find the equation of the circle.`, equation('(x+1)^2+(y-3)^2=16'), steps(
      'Find the middle line', raw`The two lines are parallel. The center is halfway between them: $$5x + 12y = \tfrac{-21 + 83}{2} = 31$$`,
      'Find the center', raw`Multiply $2x + 3y = 7$ by 4 and subtract: $$3x = 28 - 31 = -3$$ $$x = -1 \qquad y = 3$$`,
      'Find the radius', raw`The distance from $(-1, 3)$ to either line: $$\frac{83 - 31}{\sqrt{5^2 + 12^2}} = \frac{52}{13} = 4$$`,
      'Write the equation', raw`$$(x + 1)^2 + (y - 3)^2 = 16$$`)),
  ],
  statistics: [
    q(raw`The mean for a set of 20 basketball games is 42.3. Two of the extreme scores are 96 and 11. If these two scores are removed, by how much does the mean change? Give your answer to the nearest 10th, with a minus sign if the new mean is lower than the original mean.`, number('-1.2'), steps(
      'Find the sum', raw`$$20(42.3) = 846$$ $$846 - 96 - 11 = 739$$`,
      'Find the new mean', raw`$$739 \div 18 \approx 41.06$$`,
      'Subtract', raw`$$41.06 - 42.3 \approx -1.2$$ The new mean is 1.2 lower.`)),
    q(raw`Find the base four number which is the product of $321_4$ and $123_4$.`, number('120003'), steps(
      'Change to base 10', raw`$$321_4 = 48 + 8 + 1 = 57$$ $$123_4 = 16 + 8 + 3 = 27$$`,
      'Multiply', raw`$$57 \cdot 27 = 1539$$`,
      'Change to base 4', raw`$$1539 = 1(1024) + 2(256) + 3$$ There are no 64s, 16s or 4s: $120003_4$.`)),
    q(raw`There are three integral values of $x$ such that the mean is equal to the median of the data set $\{x, 2, 9, -7, 1, -6\}$. Find the three values.`, { type: 'values', values: ['10', '-14', '-2'], show: '10, -14 and -2' }, steps(
      'Write the mean', raw`The five numbers add up to $-1$, so the mean is $\frac{x - 1}{6}$.`,
      'Try x as 2 or more', raw`The middle two are 1 and 2, so the median is 1.5: $$x - 1 = 9 \qquad x = 10$$`,
      'Try x as −6 or less', raw`The middle two are $-6$ and 1, so the median is $-2.5$: $$x - 1 = -15 \qquad x = -14$$`,
      'Try x in the middle', raw`The middle two are $x$ and 1: $$\frac{x + 1}{2} = \frac{x - 1}{6}$$ $$3x + 3 = x - 1$$ $$x = -2$$`)),
  ],
});
