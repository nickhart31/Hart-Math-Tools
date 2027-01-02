// March 2011, Meet 5. See `older` in helpers.js.
import { raw, number, degrees, expression, trig, equation, values, steps, q, review, older5 } from './helpers.js';

export default older5('2011-03', 'March 2011', {
  'algebraic-fractions': [
    q(raw`The reciprocal of half a number increased by half the reciprocal of the number is $\frac12$. Find the number.`, number('5'), steps(
      'Write an equation', raw`The reciprocal of $\frac n2$ is $\frac2n$: $$\frac2n + \frac{1}{2n} = \frac12$$`,
      'Solve', raw`$$\frac{5}{2n} = \frac12$$ $$n = 5$$`)),
    q(raw`Simplify: $$\frac{x^{2n} - 2x^ny^n + y^{2n}}{x^{2n} + 3x^ny^n - 4y^{2n}}$$`, expression('(x^n-y^n)/(x^n+4y^n)', { form: 'fraction', help: 'Type it like (x^n + 2y^n)/(x^n - y^n).' }), steps(
      'Factor', raw`Treat $x^n$ and $y^n$ like single letters: $$\frac{(x^n - y^n)^2}{(x^n + 4y^n)(x^n - y^n)}$$`,
      'Cancel', raw`$$\frac{x^n - y^n}{x^n + 4y^n}$$`)),
    q(raw`Find all real values of $x$ such that $$\frac{\dfrac{1}{x^2} - x^2}{\dfrac1x + x} = \frac32$$`, values('-2', '1/2'), steps(
      'Factor the top', raw`It is a difference of squares: $$\left(\tfrac1x - x\right)\left(\tfrac1x + x\right)$$`,
      'Cancel', raw`$$\frac1x - x = \frac32$$`,
      'Solve', raw`$$2 - 2x^2 = 3x$$ $$2x^2 + 3x - 2 = 0$$ $$(2x - 1)(x + 2) = 0$$ $x = \frac12$ or $x = -2$`)),
  ],
  'trig-identities': [
    q(raw`Find the value in simplest form of: $$\cos\tfrac\pi4\cos\tfrac{\pi}{12} + \sin\tfrac\pi4\sin\tfrac{\pi}{12}$$`, expression('√3/2', { form: 'simplest' }), steps(
      'Use the cosine of a difference', raw`$$\cos\left(\tfrac\pi4 - \tfrac{\pi}{12}\right) = \cos\tfrac\pi6$$`,
      'Find its value', raw`$$\cos\tfrac\pi6 = \tfrac{\sqrt3}{2}$$`)),
    q(raw`If $\tan\alpha = -\frac{8}{15}$ and $\tan\beta = \frac34$, find the value of $\tan(\alpha + \beta)$.`, number('13/84'), steps(
      'Use the tangent of a sum', raw`$$\frac{-\frac{8}{15} + \frac34}{1 - \left(-\frac{8}{15}\right)\left(\frac34\right)}$$`,
      'Multiply top and bottom by 60', raw`$$\frac{-32 + 45}{60 + 24} = \frac{13}{84}$$`)),
    q(raw`Simplify the following to an expression in terms of a single trig function of $x$ in simplest form. $$\frac{2\tan\frac x2}{1 + \tan^2\frac x2}$$`, trig('sin(x)', 'one trig function'), steps(
      'Simplify the bottom', raw`$$1 + \tan^2\tfrac x2 = \sec^2\tfrac x2 = \frac{1}{\cos^2\frac x2}$$`,
      'Multiply', raw`$$2 \cdot \frac{\sin\frac x2}{\cos\frac x2} \cdot \cos^2\tfrac x2 = 2\sin\tfrac x2\cos\tfrac x2$$`,
      'Use the double angle', raw`$$\sin x$$`)),
  ],
  circles: [
    q(raw`In the circle, the measure of arc $AD$ is 40° and the measure of arc $BC$ is 120°. Find the measure of angle $DPC$.`, degrees('100'), steps(
      'Find the angle for those arcs', raw`Angle $BPC$ is half the sum of arcs $AD$ and $BC$: $$\tfrac12(40° + 120°) = 80°$$`,
      'Use the straight line', raw`Angles $BPC$ and $DPC$ make a straight line: $$180° - 80° = 100°$$`), { figure: 'o5-2011-3' }),
    q(raw`Points $A$ and $B$ lie on a sphere of radius 12. The length of the chord joining $A$ and $B$ is $12\sqrt3$. What is the length of the shortest path from $A$ to $B$, if every point on the path lies on the sphere?`, expression('8π'), steps(
      'Find the angle at the center', raw`Half the chord is $6\sqrt3$: $$\sin\tfrac\theta2 = \frac{6\sqrt3}{12} = \frac{\sqrt3}{2}$$ So $\frac\theta2 = 60°$ and $\theta = 120°$.`,
      'Find the arc', raw`The shortest path is on a circle with the sphere's center: $$\tfrac{120}{360} \cdot 2\pi(12) = 8\pi$$`)),
    q(raw`A circular table in the diagram is pushed against two perpendicular walls. The point $P$, on the part of the circumference nearest the corner, is a distance of 2 feet from one wall and 9 feet from the other wall. What is the radius of the table?`, number('17', { units: ['feet', 'ft'] }), steps(
      'Place the center', raw`The table touches both walls, so its center is $r$ from each. $P$ is $r - 2$ and $r - 9$ from the center along the walls: $$(r - 2)^2 + (r - 9)^2 = r^2$$`,
      'Solve', raw`$$r^2 - 22r + 85 = 0$$ $$(r - 5)(r - 17) = 0$$`,
      'Pick the one that fits', raw`With a radius of 5, a point 9 feet from a wall would be on the far side of the table. The radius is 17.`), { figure: 'o5-2011-5' }),
  ],
  conics: [
    q(raw`Find an equation for the ellipse with foci at $(8, 0)$ and $(-8, 0)$ and $y$-intercepts at 6 and $-6$.`, equation('x^2/100+y^2/36=1'), steps(
      'Find a', raw`$c = 8$ and $b = 6$: $$a^2 = 64 + 36 = 100$$`,
      'Write the equation', raw`$$\frac{x^2}{100} + \frac{y^2}{36} = 1$$`)),
    q(raw`Find an equation of the parabola with vertex $\left(\frac12, -\frac14\right)$ and directrix on the line having equation $y = -\frac12$.`, equation('y=x^2-x'), steps(
      'Find p', raw`The directrix is $\frac14$ below the vertex, so the parabola opens up and $4p = 1$.`,
      'Write the equation', raw`$$\left(x - \tfrac12\right)^2 = y + \tfrac14$$`,
      'Multiply it out', raw`$$y = x^2 - x$$`)),
    q(raw`Find an equation for the hyperbola with foci at $(0, 4)$ and $(0, -4)$ and passing through the point $\left(\sqrt5, 3\right)$.`, equation('y^2/6-x^2/10=1'), steps(
      'Find the distances to the foci', raw`$$\sqrt{5 + 7^2} = \sqrt{54} = 3\sqrt6$$ $$\sqrt{5 + 1^2} = \sqrt6$$`,
      'Find a', raw`Their difference is $2a$: $$2a = 2\sqrt6 \qquad a^2 = 6$$`,
      'Find b', raw`$$b^2 = 16 - 6 = 10$$`,
      'Write the equation', raw`$$\frac{y^2}{6} - \frac{x^2}{10} = 1$$`),
    review('answer', raw`The key has no answer for this question. It lists the first answer twice, as $\frac{x^2}{100} + \frac{y^2}{36} = 1$ and $9x^2 + 25y^2 = 900$, and then $y = x^2 - x$.`, raw`The answer is $\frac{y^2}{6} - \frac{x^2}{10} = 1$.`, raw`$y = x^2 - x$ is the answer to the question before this one. The app's answer goes through $(\sqrt5, 3)$, since $\frac96 - \frac{5}{10} = 1$, and has $c^2 = 6 + 10 = 16$.`)),
  ],
  statistics: [
    q(raw`Find a group of five positive integers such that the mean, median, range and only mode are all 12. List the numbers from smallest to largest. There is more than one right answer.`, { type: 'phrase', value: '6, 12, 12, 12, 18', also: ['7, 10, 12, 12, 19', '5, 12, 12, 14, 17'], help: 'Type five numbers with commas between them.' }, steps(
      'Use the sum and the median', raw`They add up to 60, and the 3rd number is 12. If the smallest is $a$, the largest is $a + 12$.`,
      'Try a = 6', raw`The largest is 18, and the other two add up to 24. They can be 12 and 12: 6, 12, 12, 12, 18.`,
      'Look for others', raw`$a = 7$ gives 7, 10, 12, 12, 19. $a = 5$ gives 5, 12, 12, 14, 17. Any other smallest number leaves no 12 to repeat, or makes a second mode.`)),
    q(raw`At Deering High the mean score of 50 students on the MEA science test was 75. At Portland High the mean score of 40 students on the same test was 80. What is the mean score of all 90 students? Round your answer to the nearest 10th.`, number('77.2'), steps(
      'Find the sums', raw`$$50(75) + 40(80) = 6950$$`,
      'Divide', raw`$$6950 \div 90 \approx 77.2$$`)),
    q(raw`If the mean of the data $x + 5$, $x$, $x - 1$, $\frac x2$, $2x$, $x^2$ and $x^2 + 1$ is $1\frac{5}{28}$, where $x$ is a positive real number, find the numerical value of the median.`, number('1/2'), steps(
      'Write an equation', raw`There are seven numbers: $$2x^2 + \tfrac{11}{2}x + 5 = 7 \cdot \tfrac{33}{28} = \tfrac{33}{4}$$`,
      'Solve', raw`Multiply by 4: $$8x^2 + 22x - 13 = 0$$ $$(2x - 1)(4x + 13) = 0$$ $x$ is positive, so $x = \frac12$.`,
      'Put the numbers in order', raw`$$-\tfrac12, \ \tfrac14, \ \tfrac14, \ \tfrac12, \ 1, \ 1\tfrac14, \ 5\tfrac12$$ The median is $\frac12$.`)),
  ],
});
