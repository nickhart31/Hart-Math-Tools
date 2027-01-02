// March 2001, Meet 5. See `older` in helpers.js.
import { raw, number, degrees, expression, trig, equation, points, values, steps, q, review, older5 } from './helpers.js';

export default older5('2001-03', 'March 2001', {
  'algebraic-fractions': [
    q(raw`Simplify completely: $$\frac{x^2 + 6x + 9}{x^2 + 5x + 6} \cdot \frac{x^2 - 2x - 8}{x^2 - 5x + 4} \cdot (1 - x)$$`, expression('-x-3', { form: 'polynomial' }), steps(
      'Factor', raw`$$\frac{(x + 3)^2}{(x + 2)(x + 3)} \cdot \frac{(x - 4)(x + 2)}{(x - 4)(x - 1)} \cdot (1 - x)$$`,
      'Cancel', raw`$1 - x$ is $-(x - 1)$, so that leaves $-1$: $$-(x + 3) = -x - 3$$`)),
    q(raw`Factor into a product of two binomials: $$128xz - 72yz - 48x^2 + 27xy$$`, expression('(16x-9y)(8z-3x)', { form: 'factored' }), steps(
      'Group the terms', raw`$$8z(16x - 9y) - 3x(16x - 9y)$$`,
      'Take out what they share', raw`$$(16x - 9y)(8z - 3x)$$`)),
    q(raw`Solve for $x$: $$\frac{x - 3}{x - 2} + \frac{x - 5}{4 - x} = \frac{x^2 - 6x - 5}{x^2 - 6x + 8}$$`, values('7', '-1'), steps(
      'Clear the fractions', raw`$x^2 - 6x + 8 = (x - 2)(x - 4)$, and the second fraction is $-\frac{x - 5}{x - 4}$: $$(x - 3)(x - 4) - (x - 5)(x - 2)$$ $$= x^2 - 6x - 5$$`,
      'Simplify the left side', raw`$$x^2 - 7x + 12 - x^2 + 7x - 10 = 2$$`,
      'Solve', raw`$$x^2 - 6x - 7 = 0$$ $$(x - 7)(x + 1) = 0$$ $x = 7$ or $x = -1$`)),
  ],
  'trig-identities': [
    q(raw`If $0° \le \theta < 360°$, for how many values of $\theta$ is the equation $5\sin^2\theta + \sin\theta - 4 = 0$ true?`, number('3'), steps(
      'Factor', raw`$$(5\sin\theta - 4)(\sin\theta + 1) = 0$$`,
      'Count the angles', raw`$\sin\theta = \frac45$ has two, one in the first quadrant and one in the second. $\sin\theta = -1$ has one, 270°. That makes 3.`)),
    q(raw`Express as a single trigonometric function without a denominator: $$\frac{\sec x + \tan x}{\sin x}(1 - \sin x)$$`, trig('cot(x)', 'trig without fractions'), steps(
      'Join the top', raw`$$\sec x + \tan x = \frac{1 + \sin x}{\cos x}$$`,
      'Multiply', raw`$$\frac{(1 + \sin x)(1 - \sin x)}{\cos x\sin x} = \frac{\cos^2 x}{\cos x\sin x}$$`,
      'Cancel', raw`$$\frac{\cos x}{\sin x} = \cot x$$`)),
    q(raw`If $$\sin 4x = A\sin x\cos x + B\sin^3 x\cos x$$ for all values of $x$, find $A + B$.`, number('-4'), steps(
      'Use the double angle twice', raw`$$\sin 4x = 2\sin 2x\cos 2x$$ $$= 2(2\sin x\cos x)(1 - 2\sin^2 x)$$`,
      'Multiply it out', raw`$$4\sin x\cos x - 8\sin^3 x\cos x$$`,
      'Add', raw`$$4 + (-8) = -4$$`)),
  ],
  circles: [
    q(raw`Given that arc $AB$ measures 110° and $m\angle AXB = 80°$, find $m\angle DEC$. Express your answer in degrees.`, degrees('25'), steps(
      'Find arc DC', raw`Angle $AXB$ is half the sum of its two arcs: $$80° = \tfrac12(110° + \text{arc } DC)$$ Arc $DC$ is 50°.`,
      'Take half', raw`$$m\angle DEC = 50° \div 2 = 25°$$`), { figure: 'o5-2001-3' }),
    q(raw`A spherical bowling ball with a radius of 6 inches has a hollow, concentric interior with a radius of 2 inches. Inside the interior is a spherical marble with a radius of $\frac38$ inch. As the bowling ball rolls, the marble also rolls so that it is always at the bottom of the interior. How many revolutions does the marble make while the bowling ball makes 60 revolutions?`, number('320', { units: ['revolutions'] }), steps(
      'Find how far the inside wall goes', raw`In one turn of the bowling ball, the inside wall moves $2\pi(2) = 4\pi$ inches past the marble.`,
      'Find one turn of the marble', raw`$$2\pi \cdot \tfrac38 = \tfrac{3\pi}{4}$$`,
      'Divide', raw`$$4\pi \div \tfrac{3\pi}{4} = \tfrac{16}{3}$$ The marble makes $\frac{16}{3}$ turns for each one of the ball: $$60 \cdot \tfrac{16}{3} = 320$$`)),
    q(raw`Given: $P$ is the center, $\overline{CD} \perp \overline{AB}$, $\overline{QB}$ is tangent at $B$, $DE = 8$, $BE = 12$ and $QR = 6$, where $R$ is the point of the circle on $\overline{PQ}$. Find $BQ$. Express your answer in simplest radical form.`, expression('8√3', { form: 'simplest' }), steps(
      'Find the radius', raw`The diameter cuts $AB$ in half, so $AE = 12$. Let $CE = x$: $$8x = 12 \cdot 12$$ $$x = 18$$ The diameter is $18 + 8 = 26$.`,
      'Use the tangent and the secant', raw`Line $QP$ goes on through the circle for a diameter: $$BQ^2 = 6(6 + 26) = 192$$`,
      'Simplify', raw`$$BQ = \sqrt{192} = 8\sqrt3$$`),
    { figure: 'o5-2001-5', ...review('wording', raw`In the figure, $\overline{QP}$ goes on to $A$, the other end of the chord.`, raw`$\overline{QP}$ stops at $P$, in the question and in the figure.`, raw`If $Q$, $P$ and $A$ were on one line, $QR$ would have to be about 5.46, not 6. The answer never uses that line, so it stays the same.`) }),
  ],
  conics: [
    q(raw`Find the foci of the ellipse $16x^2 + 4y^2 = 64$.`, points([['0', '2√3'], ['0', '-2√3']]), steps(
      'Divide by 64', raw`$$\frac{x^2}{4} + \frac{y^2}{16} = 1$$`,
      'Find c', raw`$$c^2 = 16 - 4 = 12$$ $$c = 2\sqrt3$$`,
      'Place the foci', raw`The larger number is under $y$, so they are above and below the center: $\left(0, \pm2\sqrt3\right)$.`)),
    q(raw`Find the equation of the hyperbola whose vertices are $(5, 5)$ and $(-11, 5)$ and whose foci are $(-20, 5)$ and $(14, 5)$.`, equation('(x+3)^2/64-(y-5)^2/225=1'), steps(
      'Find the center', raw`It is halfway between the vertices: $(-3, 5)$.`,
      'Find a, c and b', raw`$a = 8$ and $c = 17$: $$b^2 = 17^2 - 8^2 = 225$$`,
      'Write the equation', raw`$$\frac{(x + 3)^2}{64} - \frac{(y - 5)^2}{225} = 1$$`)),
    q(raw`There are two tangent segments from the point $(10, 7)$ to the circle $$x^2 + y^2 + 6x - 14y + 33 = 0$$ Find the points of tangency.`, points([['-14/13', '151/13'], ['-14/13', '31/13']]), steps(
      'Find the circle', raw`$$(x + 3)^2 + (y - 7)^2 = 25$$ The center is $(-3, 7)$ and the radius is 5. The point $(10, 7)$ is 13 to its right.`,
      'Draw the right triangle', raw`The radius meets the tangent at a right angle. The sides are 5, 12 and 13.`,
      'Find the point', raw`The angle at the center has a cosine of $\frac{5}{13}$ and a sine of $\frac{12}{13}$. From the center, go across $5 \cdot \frac{5}{13} = \frac{25}{13}$ and up or down $5 \cdot \frac{12}{13} = \frac{60}{13}$.`,
      'Add to the center', raw`$$x = -3 + \tfrac{25}{13} = -\tfrac{14}{13}$$ $$y = 7 \pm \tfrac{60}{13} = \tfrac{151}{13} \text{ or } \tfrac{31}{13}$$`)),
  ],
  statistics: [
    q(raw`Determine the product of the mean, median and mode for 2, 5, 4, 7, 3, 5, 9.`, number('125'), steps(
      'Find the mean', raw`$$35 \div 7 = 5$$`,
      'Find the median and mode', raw`In order, they are 2, 3, 4, 5, 5, 7, 9. The median is 5 and the mode is 5.`,
      'Multiply', raw`$$5 \cdot 5 \cdot 5 = 125$$`)),
    q(raw`The variance of a list of samples is defined as $$V = \frac{\displaystyle\sum_{i=1}^n (x_i)^2 - \frac{\left(\sum_{i=1}^n x_i\right)^2}{n}}{n}$$ Find the variance for the list 1, 5, 7, 8, 4.`, number('6'), steps(
      'Find the sums', raw`The numbers add up to 25. Their squares add up to $$1 + 25 + 49 + 64 + 16 = 155$$`,
      'Use the rule', raw`$$\frac{155 - \frac{25^2}{5}}{5} = \frac{155 - 125}{5} = 6$$`)),
    q(raw`How many 3-digit numbers in base 5 are 3-digit numbers in base 8?`, number('61'), steps(
      'Find the base 5 numbers', raw`Three digits in base 5 go from $5^2 = 25$ to $5^3 - 1 = 124$.`,
      'Find the base 8 numbers', raw`Three digits in base 8 go from $8^2 = 64$ to $8^3 - 1 = 511$.`,
      'Count the ones in both', raw`From 64 to 124 there are $124 - 64 + 1 = 61$.`)),
  ],
});
