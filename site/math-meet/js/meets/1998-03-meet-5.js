// March 1998, Meet 5. The PDF has no statistics round for this meet. See `older` in helpers.js.
import { raw, number, expression, pair, trig, equation, points, values, steps, q, older5 } from './helpers.js';

export default older5('1998-03', 'March 1998', {
  'algebraic-fractions': [
    q(raw`Simplify: $$\frac{20b^2}{a^2 - 4b^2} - \frac{2a + b}{a - 2b} + \frac{3a - b}{a + 2b}$$`, expression('(a-10b)/(a+2b)', { form: 'fraction' }), steps(
      'Use one denominator', raw`$a^2 - 4b^2 = (a + 2b)(a - 2b)$. The tops are: $$20b^2$$ $$-(2a + b)(a + 2b) = -2a^2 - 5ab - 2b^2$$ $$(3a - b)(a - 2b) = 3a^2 - 7ab + 2b^2$$`,
      'Add and factor', raw`$$a^2 - 12ab + 20b^2$$ $$= (a - 2b)(a - 10b)$$`,
      'Cancel a − 2b', raw`$$\frac{a - 10b}{a + 2b}$$`)),
    q(raw`Factor completely: $$x^2a^2 - 4a^2y^2 - 9x^2 + 36y^2$$`, expression('(x-2y)(x+2y)(a-3)(a+3)', { form: 'factored completely' }), steps(
      'Group the terms', raw`$$a^2(x^2 - 4y^2) - 9(x^2 - 4y^2)$$ $$= (x^2 - 4y^2)(a^2 - 9)$$`,
      'Use the difference of squares', raw`$$(x - 2y)(x + 2y)(a - 3)(a + 3)$$`)),
    q(raw`Working together, Ben and Alex finish half of a certain task in two hours and 24 minutes. Ben can do the whole task alone in 4 hours more than Alex can do the whole task alone. How long would it take Ben to complete the task working alone?`, number('12', { units: ['hours', 'hrs'] }), steps(
      'Find the whole time', raw`Half takes 2.4 hours, so the whole task takes them 4.8 hours together.`,
      'Write an equation', raw`Let Ben take $b$ hours: $$\frac1b + \frac{1}{b - 4} = \frac{1}{4.8} = \frac{5}{24}$$`,
      'Solve', raw`$$24(2b - 4) = 5b(b - 4)$$ $$5b^2 - 68b + 96 = 0$$ $$(5b - 8)(b - 12) = 0$$`,
      'Pick the one that fits', raw`$b = 1.6$ would make Alex's time negative. Ben takes 12 hours.`)),
  ],
  'trig-identities': [
    q(raw`Solve for $\theta$, if $0° \le \theta < 360°$: $$\sin 2\theta - \cos\theta = 0$$`, values('30', '90', '150', '270'), steps(
      'Use the double angle', raw`$$2\sin\theta\cos\theta - \cos\theta = 0$$ $$\cos\theta(2\sin\theta - 1) = 0$$`,
      'Solve each part', raw`$\cos\theta = 0$ at 90° and 270°. $\sin\theta = \frac12$ at 30° and 150°.`)),
    q(raw`Express as a single trigonometric function in simplest form: $$\frac{\sin x}{\csc x - 1} + \frac{\sin x}{\csc x + 1}$$`, trig('2(tan(x))^2', 'one trig function'), steps(
      'Add the fractions', raw`$$\frac{\sin x(\csc x + 1 + \csc x - 1)}{\csc^2 x - 1}$$ $$= \frac{2\sin x\csc x}{\cot^2 x}$$`,
      'Simplify', raw`$\sin x\csc x = 1$: $$\frac{2}{\cot^2 x} = 2\tan^2 x$$`)),
    q(raw`Solve for $x$, where $0° \le x < 360°$: $$2\cos x - 2\sin x + 4\sin x\cos x = 1$$`, values('60', '210', '300', '330'), steps(
      'Factor by grouping', raw`$$4\sin x\cos x + 2\cos x - 2\sin x - 1 = 0$$ $$2\cos x(2\sin x + 1) - (2\sin x + 1) = 0$$ $$(2\cos x - 1)(2\sin x + 1) = 0$$`,
      'Solve each part', raw`$\cos x = \frac12$ at 60° and 300°. $\sin x = -\frac12$ at 210° and 330°.`)),
  ],
  circles: [
    q(raw`Arcs $AD$, $DC$ and $BC$ have the same measure, and the measure of arc $AB$ is 3 times that of arc $AD$. $AD = 8$. Find the perimeter of quadrilateral $ABCD$.`, number('40'), steps(
      'Find the arcs', raw`$$1 + 1 + 1 + 3 = 6 \text{ parts}$$ Each part is $360° \div 6 = 60°$.`,
      'Find the radius', raw`A 60° arc has a chord as long as the radius, so the radius is 8, and $DC$ and $BC$ are 8 too.`,
      'Find AB', raw`Arc $AB$ is 180°, so $AB$ is a diameter, 16.`,
      'Add', raw`$$8 + 8 + 8 + 16 = 40$$`), { figure: 'o5-1998-3' }),
    q(raw`Given: $PR = 8$, $TQ = 6$ and $QS = 7$. $P$ is the center of the circle. Find the perimeter of $\triangle PQR$ in exact form.`, number('286/7'), steps(
      'Find QR', raw`Line $QP$ goes on through the circle for a diameter, 16. Two secants from $Q$ have the same product: $$7 \cdot QR = 6(6 + 16)$$ $$QR = \tfrac{132}{7}$$`,
      'Find PQ', raw`$$PQ = 8 + 6 = 14$$`,
      'Add', raw`$$8 + 14 + \tfrac{132}{7} = \tfrac{286}{7} = 40\tfrac67$$`), { figure: 'o5-1998-4' }),
    q(raw`In the sphere, the circles have radii of 9 and 15 and are 4 units apart. Determine the length of $\overline{PQ}$, which passes through the line of centers. Express your answer in simplest radical form.`, expression('4√37', { form: 'simplest' }), steps(
      'Look at it from the side', raw`$P$ is at the left end of the circle of radius 15, and $Q$ is at the right end of the circle of radius 9.`,
      'Find the legs', raw`The trip across is $15 + 9 = 24$. The trip up is 4.`,
      'Use the Pythagorean theorem', raw`$$\sqrt{24^2 + 4^2} = \sqrt{592} = 4\sqrt{37}$$`), { figure: 'o5-1998-5' }),
  ],
  conics: [
    q(raw`Find the foci of the conic section $4x^2 - 16y^2 = -256$.`, points([['0', '4√5'], ['0', '-4√5']]), steps(
      'Divide by −256', raw`$$\frac{y^2}{16} - \frac{x^2}{64} = 1$$`,
      'Find c', raw`$$c^2 = 16 + 64 = 80$$ $$c = 4\sqrt5$$`,
      'Place the foci', raw`$y$ comes first, so they are above and below the center: $\left(0, \pm4\sqrt5\right)$.`)),
    q(raw`Find the focus of the new parabola when the parabola $x^2 - 8x - 8y = 0$ is rotated on its vertex 90° to open left.`, pair('2', '-2'), steps(
      'Find the vertex and p', raw`$$(x - 4)^2 = 8(y + 2)$$ The vertex is $(4, -2)$. $4p = 8$, so $p = 2$.`,
      'Move left', raw`The new parabola has the same vertex and the same $p$. Its focus is 2 to the left: $(2, -2)$.`)),
    q(raw`One of the endpoints of the diameter of a circle is $(15, 18)$. The circle is tangent to the line $3x + 4y = 17$ at the other endpoint. Determine the equation of the circle in the form $x^2 + y^2 + ax + by + c = 0$.`, equation('x^2+y^2-18x-20y+81=0'), steps(
      'Find the line of the diameter', raw`It is perpendicular to the tangent, so its slope is $\frac43$. Its points are $(15 - 3t, 18 - 4t)$.`,
      'Find the other end', raw`$$3(15 - 3t) + 4(18 - 4t) = 17$$ $$117 - 25t = 17$$ $$t = 4$$ The other end is $(3, 2)$.`,
      'Find the center and radius', raw`The center is $(9, 10)$, and the radius is $\sqrt{6^2 + 8^2} = 10$.`,
      'Write the equation', raw`$$(x - 9)^2 + (y - 10)^2 = 100$$ $$x^2 + y^2 - 18x - 20y + 81 = 0$$`)),
  ],
});
