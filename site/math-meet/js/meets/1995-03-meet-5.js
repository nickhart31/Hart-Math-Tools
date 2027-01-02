// March 1995, Meet 5. The PDF has no statistics round for this meet. See `older` in helpers.js.
import { raw, number, expression, pair, trig, equation, values, steps, q, p, review, older5 } from './helpers.js';

export default older5('1995-03', 'March 1995', {
  'algebraic-fractions': [
    q(raw`Find the values of $A$, $B$ and $C$, which are constants, for which the following is true for all values of $x$ except $-1$: $$\frac{2}{x + 1} - \frac{Ax^2 + Bx + C}{(x + 1)(x^2 - 2x + 3)} = \frac{x - 1}{x^2 - 2x + 3}$$ Write your answer as $(A, B, C)$.`, pair('1', '-4', '7'), steps(
      'Clear the fractions', raw`$$2(x^2 - 2x + 3) - (Ax^2 + Bx + C)$$ $$= (x - 1)(x + 1)$$`,
      'Get the new part alone', raw`$$Ax^2 + Bx + C$$ $$= 2x^2 - 4x + 6 - (x^2 - 1)$$ $$= x^2 - 4x + 7$$`,
      'Match the numbers', raw`$A = 1$, $B = -4$ and $C = 7$.`)),
    q(raw`Luke can paint a wall in five hours less than Peter can. Yesterday, Luke started, and Peter came to help two hours later. They completed the work $4\frac45$ hours after Peter's arrival. In how many hours can Peter paint the wall alone?`, number('15', { units: ['hours', 'hrs'] }), steps(
      'Find how long each worked', raw`Peter worked 4.8 hours and Luke worked 6.8 hours.`,
      'Write an equation', raw`Let Peter take $p$ hours alone: $$\frac{4.8}{p} + \frac{6.8}{p - 5} = 1$$`,
      'Solve', raw`$$4.8(p - 5) + 6.8p = p(p - 5)$$ $$p^2 - 16.6p + 24 = 0$$ $$(p - 15)(p - 1.6) = 0$$`,
      'Pick the one that fits', raw`With $p = 1.6$, Luke's time would be negative. Peter takes 15 hours.`)),
    q(raw`Simplify: $$\frac{3x + 7}{x + 2} - \frac{x^2 - 7}{x^2 + x - 2} + \frac{4x - 1}{1 - x}$$`, expression('(1-2x)/(x-1)', { form: 'fraction' }), steps(
      'Find the common denominator', raw`$x^2 + x - 2 = (x + 2)(x - 1)$, and the last fraction is $-\frac{4x - 1}{x - 1}$.`,
      'Write the tops', raw`$$(3x + 7)(x - 1) = 3x^2 + 4x - 7$$ $$-(x^2 - 7) = -x^2 + 7$$ $$-(4x - 1)(x + 2) = -4x^2 - 7x + 2$$`,
      'Add and factor', raw`$$-2x^2 - 3x + 2 = (1 - 2x)(x + 2)$$`,
      'Cancel x + 2', raw`$$\frac{1 - 2x}{x - 1}$$`)),
  ],
  'trig-identities': [
    q(raw`Solve for $x$, where $0 \le x < 2\pi$: $$\csc^2 x - 2 = 0$$`, values('π/4', '3π/4', '5π/4', '7π/4'), steps(
      'Solve for sine', raw`$$\csc^2 x = 2$$ $$\sin x = \pm\tfrac{\sqrt2}{2}$$`,
      'Find the angles', raw`There is one in each quadrant: $\frac\pi4$, $\frac{3\pi}{4}$, $\frac{5\pi}{4}$ and $\frac{7\pi}{4}$.`)),
    q(raw`Express in terms of $x$ without any trigonometric functions: $$\cos(\text{Arctan } 1 + \text{Arccos } x)$$`, expression('(x√2-√(2-2x^2))/2'), steps(
      'Name the angles', raw`$\text{Arctan } 1 = 45°$. Let $B = \text{Arccos } x$. Then $\cos B = x$ and $\sin B = \sqrt{1 - x^2}$.`,
      'Use the cosine of a sum', raw`$$\cos 45°\cos B - \sin 45°\sin B$$ $$= \tfrac{\sqrt2}{2}x - \tfrac{\sqrt2}{2}\sqrt{1 - x^2}$$`,
      'Write one fraction', raw`$$\frac{x\sqrt2 - \sqrt{2 - 2x^2}}{2}$$`)),
    q(raw`Simplify, and write without fractions: $$\frac{\sin^3 y}{1 - \cos y} + \frac{\cos^3 y}{1 + \sin y}$$`, trig('sin(y)+cos(y)'), steps(
      'Split the cubes', raw`$$\sin^2 y = (1 - \cos y)(1 + \cos y)$$ $$\cos^2 y = (1 - \sin y)(1 + \sin y)$$`,
      'Cancel', raw`$$\sin y(1 + \cos y) + \cos y(1 - \sin y)$$`,
      'Multiply it out', raw`$\sin y\cos y$ cancels: $$\sin y + \cos y$$`)),
  ],
  circles: [
    q(raw`Two spheres, each having a radius of 13 cm, intersect so that their centers are 24 cm apart. Find the radius of their circle of intersection.`, number('5', { units: ['cm'] }), steps(
      'Draw a right triangle', raw`The circle is halfway between the centers, 12 from each. Its radius is a leg, and the sphere's radius is the hypotenuse.`,
      'Solve', raw`$$\sqrt{13^2 - 12^2} = 5$$`)),
    q(raw`$BA$ is tangent to this circle at $A$. $P$ is the center. Chord $GD$ crosses $\overline{PE}$ at $C$. $GC = 8$, $CD = 5$, $BE = 18$ and $AB = 24$. Find the length of $CE$.`, number('4'), steps(
      'Find the diameter', raw`Let line $BP$ meet the far side of the circle at $F$: $$24^2 = 18 \cdot BF$$ $$BF = 32$$ The diameter $EF$ is $32 - 18 = 14$.`,
      'Use the two chords', raw`Let $CE = x$. Then $CF = 14 - x$: $$x(14 - x) = 8 \cdot 5$$ $$x^2 - 14x + 40 = 0$$ $$(x - 4)(x - 10) = 0$$`,
      'Use the figure', raw`$C$ is between $P$ and $E$, so $CE$ is less than 7. It is 4.`),
    { figure: 'o5-1995-4', ...review('wording', raw`The chord starts at $A$, so $AC = 8$ and $CD = 5$.`, raw`The chord starts at a new point $G$, so $GC = 8$ and $CD = 5$.`, raw`The PDF's figure can't be drawn with its numbers. With $BE = 18$, $AB = 24$ and $CE = 4$, the chord from $A$ would have $AC = 6.8$, not 8. With its own chord, every number fits and the answer is still 4.`) }),
    q(raw`The diagonals of a 5 by 12 rectangle are drawn. Circles are inscribed in the two triangles formed by the diagonals and the sides of length 5. How far apart are the centers of the circles?`, number('26/3'), steps(
      'Find the triangles', raw`A diagonal is 13, so each triangle has sides 5, 6.5 and 6.5. Its height is half of 12, which is 6.`,
      'Find the radius', raw`The area is $\frac12(5)(6) = 15$ and half the perimeter is 9: $$r = \tfrac{15}{9} = \tfrac53$$`,
      'Find the distance', raw`Each center is $\frac53$ from its side of 5, and the sides are 12 apart: $$12 - 2\left(\tfrac53\right) = \tfrac{26}{3}$$`)),
  ],
  conics: [
    q(raw`Each side of the arch is the arc of a circle that has radius 12 feet and center at the base of the opposite side. Determine the height $h$ of the arch, at the point directly above the center of the base. Express it in exact form.`, expression('6√3', { form: 'simplest', units: ['feet', 'ft'] }), steps(
      'Find the base', raw`Each arc starts at the base of one side and has its center at the other, so the base is 12 feet.`,
      'See the triangle', raw`The top is 12 from both ends of the base, so the three points make an equilateral triangle.`,
      'Find its height', raw`$$\sqrt{12^2 - 6^2} = \sqrt{108} = 6\sqrt3$$`), { figure: 'o5-1995-arch' }),
    q(raw`Find the exact distance between the two points $P_1$ and $P_2$, where $P_1$ is the focus of the parabola $y^2 = -6x$ and $P_2$ is the center of the ellipse $4x^2 + y^2 - 8y - 20 = 0$.`, expression('√73/2', { form: 'simplest' }), steps(
      'Find the focus', raw`$4p = 6$, so $p = \frac32$. The parabola opens left, so the focus is $\left(-\frac32, 0\right)$.`,
      'Find the center', raw`$$4x^2 + (y - 4)^2 = 36$$ The center is $(0, 4)$.`,
      'Find the distance', raw`$$\sqrt{\tfrac94 + 16} = \sqrt{\tfrac{73}{4}} = \tfrac{\sqrt{73}}{2}$$`)),
    q(raw`The endpoints of the conjugate axis of a hyperbola are the vertices of the parabolas $y = x^2$ and $y = 16 - x^2$. The endpoints of the transverse axis are the points of intersection of the parabolas. Find the equation of the hyperbola.`, equation('x^2/8-(y-8)^2/64=1'), steps(
      'Find the vertices', raw`They are $(0, 0)$ and $(0, 16)$, so the center is $(0, 8)$ and $b = 8$.`,
      'Find where the parabolas meet', raw`$$x^2 = 16 - x^2$$ $$x^2 = 8 \qquad y = 8$$ So $a^2 = 8$.`,
      'Write the equation', raw`The transverse axis is horizontal, so $x$ comes first: $$\frac{x^2}{8} - \frac{(y - 8)^2}{64} = 1$$`)),
  ],
});
