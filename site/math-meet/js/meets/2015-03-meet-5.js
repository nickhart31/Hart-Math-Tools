// March 2015, Meet 5. See `older` in helpers.js.
import { raw, number, expression, pair, equation, values, steps, q, p, older5 } from './helpers.js';

export default older5('2015-03', 'March 2015', {
  'algebraic-fractions': [
    q(raw`Solve for $x$: $$\frac{x + 1}{6} = \frac2x$$`, values('-4', '3'), steps(
      'Cross multiply', raw`$$x(x + 1) = 12$$ $$x^2 + x - 12 = 0$$`,
      'Factor', raw`$$(x + 4)(x - 3) = 0$$ $x = -4$ or $x = 3$`)),
    q(raw`In a certain city a birth occurs on the average every 24 minutes, and a death every half hour. A resident moves out of the city every 1.5 hours and a new person moves in every 4.5 hours. How long, in hours, does it take on average for the population to increase by one person?`, number('18', { units: ['hours', 'hrs'] }), steps(
      'Find each change in an hour', raw`Births add $60 \div 24 = \frac52$. Deaths take away 2. Moving out takes away $\frac23$. Moving in adds $\frac29$.`,
      'Add them', raw`$$\tfrac52 - 2 - \tfrac23 + \tfrac29 = \tfrac{45 - 36 - 12 + 4}{18} = \tfrac{1}{18}$$`,
      'Find the time', raw`The city gains $\frac{1}{18}$ of a person each hour, so one person takes 18 hours.`)),
    q(raw`An experienced plumber made \$800 for working on a certain job. His apprentice, who makes \$5 less per hour, also made \$800. However, the apprentice worked 8 hours more than the plumber. How much does the plumber make per hour?`, number('25', { units: ['dollars'], show: '$25' }), steps(
      'Write an equation', raw`Let the plumber make $p$ dollars per hour: $$\frac{800}{p - 5} - \frac{800}{p} = 8$$`,
      'Solve', raw`Divide by 8 and clear the fractions: $$100p - 100(p - 5) = p(p - 5)$$ $$p^2 - 5p - 500 = 0$$ $$(p - 25)(p + 20) = 0$$`,
      'Pick the one that fits', raw`Pay isn't negative, so it is \$25.`)),
  ],
  'trig-identities': [
    q(raw`Find all values of $x$ from 0° to 360° for which $\tan x = -\frac{1}{\sqrt3}$.`, values('150', '330'), steps(
      'Find the small angle', raw`$\tan 30° = \frac{1}{\sqrt3}$`,
      'Find the angles', raw`Tangent is negative in the second and fourth quadrants: $$180° - 30° = 150°$$ $$360° - 30° = 330°$$`)),
    q(raw`Compute the value of the following: $$\cos\left(\text{Arccos } \tfrac35 + \text{Arcsin } \tfrac35\right)$$`, number('0'), steps(
      'See the two angles', raw`In a 3-4-5 triangle, one acute angle has a cosine of $\frac35$ and the other has a sine of $\frac35$.`,
      'Add them', raw`The two acute angles of a right triangle add up to 90°: $$\cos 90° = 0$$`)),
    q(raw`What is the value of the sum $$\cos\tfrac\pi6 + \cos\tfrac\pi3 + \cos\tfrac\pi2 + \cdots + \cos\tfrac{2017\pi}{6}?$$`, expression('√3/2', { form: 'simplest' }), steps(
      'Find the pattern', raw`The angles go up by $\frac\pi6$, so they make a full turn every 12 terms. Opposite angles cancel, so each full turn adds up to 0.`,
      'See what is left', raw`$$2017 = 12(168) + 1$$ One term is left, and it equals the first one: $$\cos\tfrac\pi6 = \tfrac{\sqrt3}{2}$$`)),
  ],
  circles: [
    q(raw`In the figure, $QP = 6$, $QR = 8$ and $PT = 22$. Find $RS$.`, number('13'), steps(
      'Use the two secants', raw`$$QP \cdot QT = QR \cdot QS$$ $$6 \cdot 28 = 8 \cdot QS$$ $$QS = 21$$`,
      'Subtract', raw`$$21 - 8 = 13$$`), { figure: 'o5-2015-3' }),
    q(raw`A circle is inscribed in a 40°-60°-80° triangle. The points of tangency are connected to form a triangle inscribed in the circle. State the measures of the angles of the inscribed triangle in numerical order from least to greatest.`, pair('50', '60', '70'), steps(
      'Use the equal tangents', raw`The two tangents from a corner are equal. At the 40° corner, they make a triangle with two angles of $(180° - 40°) \div 2 = 70°$.`,
      'Do the other corners', raw`The 60° corner gives 60°, and the 80° corner gives 50°.`,
      'Find the inscribed angles', raw`An angle between a tangent and a chord equals the inscribed angle across from that chord. So the angles are 50°, 60° and 70°.`)),
    q(raw`$\overline{AB}$ is tangent to the smaller of the two concentric circles at $B$ as shown. $\overline{AC}$ is tangent to the larger circle at $C$. $O$ is the center of the circles. $\overline{OA}$ intersects the larger circle at $D$. $AC = 20$, $AB = 24$ and $AD = 10$. Find the length of the radius of the smaller circle.`, number('7'), steps(
      'Find the large radius', raw`The line from $A$ through $O$ has an outside part of 10: $$20^2 = 10(10 + 2R)$$ $$R = 15$$`,
      'Use triangle ABO', raw`$OA = 10 + 15 = 25$, and $OB$ meets the tangent at a right angle: $$\sqrt{25^2 - 24^2} = 7$$`), { figure: 'o5-2015-5' }),
  ],
  conics: [
    q(raw`Find the center and the radius of the circle whose equation is $$2x^2 + 2y^2 + 2x - 6y - 3 = 0$$ If the center is $(h, k)$ and the radius is $r$, write your answer as $(h, k, r)$.`, pair('-1/2', '3/2', '2'), steps(
      'Divide by 2', raw`$$x^2 + y^2 + x - 3y = \tfrac32$$`,
      'Complete the squares', raw`$$\left(x + \tfrac12\right)^2 + \left(y - \tfrac32\right)^2$$ $$= \tfrac32 + \tfrac14 + \tfrac94 = 4$$`,
      'Read the parts', raw`The center is $\left(-\frac12, \frac32\right)$ and the radius is 2.`)),
    q(raw`Find the equation of the conic whose center is $(-5, 3)$, whose focus is $(-5, -12)$ and whose vertex is $(-5, 15)$.`, equation('(y-3)^2/144-(x+5)^2/81=1'), steps(
      'Name the conic', raw`The focus is 15 from the center and the vertex is 12 from it. The focus is farther out, so this is a hyperbola.`,
      'Find b', raw`$$b^2 = 15^2 - 12^2 = 81$$`,
      'Write the equation', raw`The vertex is above the center, so $y$ comes first: $$\frac{(y - 3)^2}{144} - \frac{(x + 5)^2}{81} = 1$$`)),
    q(raw`Find the equation of the ellipse with foci $(-4, 0)$ and $(4, 0)$ that passes through the point $\left(3, \sqrt{15}\right)$. Give your answer in the form $$\frac{(x - h)^2}{a^2} + \frac{(y - k)^2}{b^2} = 1$$`, equation('x^2/36+y^2/20=1'), steps(
      'Find the distances to the foci', raw`$$\sqrt{7^2 + 15} = 8$$ $$\sqrt{1^2 + 15} = 4$$`,
      'Find a and b', raw`They add up to $2a$, so $a = 6$. The foci give $c = 4$: $$b^2 = 36 - 16 = 20$$`,
      'Write the equation', raw`$$\frac{x^2}{36} + \frac{y^2}{20} = 1$$`)),
  ],
  statistics: [
    q(raw`Find a set of five positive integers with a mean of 4, a range of 6, a mode of 1, and a median of 5. List your numbers in increasing order.`, pair('1', '1', '5', '6', '7'), steps(
      'Use the mode and median', raw`The mode is 1, so there are two 1s, and they come first. The 3rd number is 5.`,
      'Use the range', raw`The largest is $1 + 6 = 7$.`,
      'Use the sum', raw`$$5(4) - (1 + 1 + 5 + 7) = 6$$ The set is 1, 1, 5, 6, 7.`)),
    q(raw`Find all the distinct real numbers $x$, such that the median of the five numbers $x, 4, 6, 1, 9$ is equal to the mean of the same 5 numbers.`, values('0', '5', '10'), steps(
      'Write the mean', raw`$$\frac{20 + x}{5}$$`,
      'Try each median', raw`If $x$ is 4 or less, the median is 4: $20 + x = 20$ and $x = 0$. If $x$ is 6 or more, the median is 6: $20 + x = 30$ and $x = 10$.`,
      'Try x in the middle', raw`If $x$ is between 4 and 6, it is the median: $$20 + x = 5x$$ $$x = 5$$`)),
    q(raw`In a group of five people, the sums of the ages of each group of four of them are 124, 128, 130, 136, and 142. What is the age of the youngest?`, number('23'), steps(
      'Add all the sums', raw`Each person is in four of the groups, so the sums count everyone four times: $$660 \div 4 = 165$$`,
      'Leave out the youngest', raw`The largest sum leaves out the youngest: $$165 - 142 = 23$$`)),
  ],
});
