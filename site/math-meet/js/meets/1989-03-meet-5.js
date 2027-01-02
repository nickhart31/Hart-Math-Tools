// March 1989, Meet 5. The PDF dates its first round November 1988. It has no statistics round. See `older` in helpers.js.
import { raw, number, degrees, expression, equation, equations, points, steps, q, review, older5 } from './helpers.js';

export default older5('1989-03', 'March 1989', {
  'algebraic-fractions': [
    q(raw`Simplify: $$\frac{1}{x^2 + x} - \frac{4}{x^2 - 1} + \frac{1}{x^2 - x}$$`, expression('-2/((x+1)(x-1))', { form: 'fraction' }), steps(
      'Factor the bottoms', raw`$$\frac{1}{x(x + 1)} - \frac{4}{(x + 1)(x - 1)} + \frac{1}{x(x - 1)}$$ The common denominator is $x(x + 1)(x - 1)$.`,
      'Add the tops', raw`$$(x - 1) - 4x + (x + 1) = -2x$$`,
      'Cancel the x', raw`$$\frac{-2x}{x(x + 1)(x - 1)} = \frac{-2}{(x + 1)(x - 1)}$$`)),
    q(raw`Solve for $x$: $$\frac{3x + 2}{x - 1} + \frac{2x}{x + 1} = \frac{7x + 3}{x^2 - 1}$$`, number('-1/5'), steps(
      'Clear the fractions', raw`Multiply each side by $(x - 1)(x + 1)$: $$(3x + 2)(x + 1) + 2x(x - 1) = 7x + 3$$`,
      'Put it in order', raw`$$5x^2 + 3x + 2 = 7x + 3$$ $$5x^2 - 4x - 1 = 0$$ $$(5x + 1)(x - 1) = 0$$`,
      'Check each one', raw`$x = 1$ makes a bottom 0, so it doesn't work. The answer is $-\frac15$.`)),
    q(raw`Find the smallest positive common fraction, in lowest terms, for which adding 7 to both numerator and denominator has the same effect as subtracting 2 from the numerator and 8 from the denominator.`, number('5/13'), steps(
      'Write an equation', raw`Let the fraction be $\frac xy$: $$\frac{x + 7}{y + 7} = \frac{x - 2}{y - 8}$$`,
      'Cross multiply', raw`$$(x + 7)(y - 8) = (x - 2)(y + 7)$$ $$-8x + 7y - 56 = 7x - 2y - 14$$ $$9y = 15x + 42$$ $$3y = 5x + 14$$`,
      'Try whole numbers', raw`$5x + 14$ is a multiple of 3 when $x$ is 2, 5, 8 and so on.`,
      'Find the first that is in lowest terms', raw`$x = 2$ gives $\frac28$, which is not in lowest terms. $x = 5$ gives $\frac{5}{13}$. The fractions get larger after that.`)),
  ],
  'trig-identities': [
    q(raw`Find the exact value of $\cos 75°$.`, expression('(√6-√2)/4', { form: 'simplest' }), steps(
      'Split the angle', raw`$75° = 45° + 30°$, so use the cosine of a sum.`,
      'Put in the values', raw`$$\cos 45°\cos 30° - \sin 45°\sin 30°$$ $$= \tfrac{\sqrt2}{2}\cdot\tfrac{\sqrt3}{2} - \tfrac{\sqrt2}{2}\cdot\tfrac12$$ $$= \frac{\sqrt6 - \sqrt2}{4}$$`)),
    q(raw`$$[4\sin(30° + A)][\sin(30° - A)] = 1 + K\sin^2 A$$ If $K$ is a constant integer and this is true for all $A$, find the value of $K$.`, number('-4'), steps(
      'Write out the two sines', raw`$$\sin(30° \pm A) = \tfrac12\cos A \pm \tfrac{\sqrt3}{2}\sin A$$`,
      'Multiply', raw`The product is a difference of squares: $$4\left(\tfrac14\cos^2 A - \tfrac34\sin^2 A\right)$$ $$= \cos^2 A - 3\sin^2 A$$`,
      'Change cosine to sine', raw`$$1 - \sin^2 A - 3\sin^2 A = 1 - 4\sin^2 A$$ So $K = -4$.`)),
    q(raw`Find all values of $A$, where $0 \le A < 2\pi$, such that $$\tan A + \sec A + 1 = 0$$ Give your answer in radians.`, expression('π'), steps(
      'Multiply by cos A', raw`$$\sin A + 1 + \cos A = 0$$ $$\sin A + \cos A = -1$$`,
      'Find where that is true', raw`On the unit circle, $x + y = -1$ only at $(-1, 0)$ and $(0, -1)$. Those are $\pi$ and $\frac{3\pi}{2}$.`,
      'Check each one', raw`$\cos\frac{3\pi}{2} = 0$, so the tangent and secant don't exist there. At $\pi$: $$0 + (-1) + 1 = 0$$`)),
  ],
  circles: [
    q(raw`In the figure, $m\angle SRV = 85°$ and arc $RS$ measures 40°. Find $m\angle RTV$.`, degrees('75'), steps(
      'Find the arc of angle SRV', raw`An inscribed angle is half of its arc, so arc $STV$ is $2(85°) = 170°$.`,
      'Find arc VR', raw`The rest of the circle is arc $VR$: $$360° - 170° - 40° = 150°$$`,
      'Take half', raw`Angle $RTV$ opens to arc $VR$: $$150° \div 2 = 75°$$`), { figure: 'o5-1989-3' }),
    q(raw`A hole 60 cm in diameter is cut in a sheet of plywood, and a sphere 80 cm in diameter is set in this hole. How many centimeters below the surface of the plywood will the sphere extend? Give your answer in simplest radical form.`, expression('40-10√7', { form: 'simplest', units: ['cm', 'centimeters'] }), steps(
      'Draw a right triangle', raw`The sphere's radius is 40 and the hole's radius is 30. Let $d$ be the distance from the sphere's center down to the plywood: $$d = \sqrt{40^2 - 30^2} = 10\sqrt7$$`,
      'Subtract from the radius', raw`The bottom of the sphere is 40 below its center: $$40 - 10\sqrt7$$`)),
    q(raw`Find the radius, in centimeters, of the inscribed circle of $\triangle ABC$ if $AC = 36$ cm, $BC = 15$ cm and $AB = 39$ cm.`, number('6', { units: ['cm', 'centimeters'] }), steps(
      'See the right triangle', raw`$$15^2 + 36^2 = 1521 = 39^2$$ The area is $\frac12(15)(36) = 270$.`,
      'Use half the perimeter', raw`The area is the radius times half the perimeter: $$270 = r \cdot \tfrac12(36 + 15 + 39)$$ $$270 = 45r$$ $$r = 6$$`)),
  ],
  conics: [
    q(raw`Find the equations of the asymptotes of the hyperbola whose equation is $$y^2 - 4x^2 - 24x - 52 = 0$$`, equations('y=2(x+3)', 'y=-2(x+3)'), steps(
      'Complete the square', raw`$$y^2 - 4(x^2 + 6x + 9) = 52 - 36$$ $$y^2 - 4(x + 3)^2 = 16$$`,
      'Put 0 on the right', raw`The asymptotes have the same equation with 0 on the right: $$y^2 = 4(x + 3)^2$$ $$y = \pm 2(x + 3)$$`)),
    q(raw`Find the equation for the locus of all points $P$ interior to the region bounded by $x^2 + y^2 = 1$ such that the sum of the squares of the distances from $P$ to the endpoints of the diameter is 3. State your answer in simplest form.`, equation('x^2+y^2=1/2'), steps(
      'Pick a diameter', raw`Use $(1, 0)$ and $(-1, 0)$, and let $P$ be $(x, y)$.`,
      'Add the squares of the distances', raw`$$(x - 1)^2 + y^2 + (x + 1)^2 + y^2 = 3$$ $$2x^2 + 2y^2 + 2 = 3$$`,
      'Simplify', raw`$$x^2 + y^2 = \tfrac12$$`)),
    q(raw`Find the coordinates $(x, y)$ of the points of intersection of the line $3x - 2y = 24$ and the parabola whose directrix has the equation $y = -6$ and whose focus $F$ is $(2, 0)$.`, points([['14', '9'], ['8', '0']]), steps(
      'Write the parabola', raw`The vertex is halfway between the focus and the directrix, at $(2, -3)$. It is 3 from the focus, so $4p = 12$: $$(x - 2)^2 = 12(y + 3)$$`,
      'Put in the line', raw`The line gives $y = \frac{3x - 24}{2}$: $$x^2 - 4x + 4 = 18x - 144 + 36$$ $$x^2 - 22x + 112 = 0$$ $$(x - 8)(x - 14) = 0$$`,
      'Find each y', raw`$x = 8$ gives $y = 0$. $x = 14$ gives $y = 9$.`),
    review('answer', raw`The key says $(4, 9)$ and $(8, 0)$.`, raw`The answer is $(14, 9)$ and $(8, 0)$.`, raw`$(4, 9)$ is not on the line: $3(4) - 2(9) = -6$. The point $(14, 9)$ is on the line and on the parabola, so the key is missing a 1.`)),
  ],
});
