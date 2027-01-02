// March 1992, Meet 5. The PDF dates its first round November 1991. It has no statistics round. See `older` in helpers.js.
import { raw, number, degrees, expression, equation, equations, values, steps, q, review, older5 } from './helpers.js';

export default older5('1992-03', 'March 1992', {
  'algebraic-fractions': [
    q(raw`Perform the indicated operations and simplify: $$\frac{x^2 + x - 6}{x^2 - 4x - 5} \div \frac{x + 1}{x - 5} \cdot \frac{x^2 + x}{x^2 - 7x + 10}$$`, expression('x(x+3)/((x-5)(x+1))', { form: 'fraction' }), steps(
      'Flip and factor', raw`$$\frac{(x + 3)(x - 2)}{(x - 5)(x + 1)} \cdot \frac{x - 5}{x + 1} \cdot \frac{x(x + 1)}{(x - 2)(x - 5)}$$`,
      'Cancel', raw`$x - 2$, one $x - 5$ and one $x + 1$ cancel: $$\frac{x(x + 3)}{(x - 5)(x + 1)}$$`)),
    q(raw`Solve for $a$: $$\frac{a + 5}{a + 3} + \frac{a + 6}{3 - a} = \frac{a^2 - 6a - 39}{a^2 - 9}$$`, number('2'), steps(
      'Turn one bottom around', raw`$$\frac{a + 6}{3 - a} = -\frac{a + 6}{a - 3}$$`,
      'Multiply by (a + 3)(a − 3)', raw`$$(a + 5)(a - 3) - (a + 6)(a + 3)$$ $$= a^2 + 2a - 15 - a^2 - 9a - 18$$ $$= -7a - 33$$`,
      'Solve', raw`$$-7a - 33 = a^2 - 6a - 39$$ $$a^2 + a - 6 = 0$$ $$(a + 3)(a - 2) = 0$$`,
      'Check each one', raw`$a = -3$ makes a bottom 0, so the answer is 2.`)),
    q(raw`Solve for $x$: $$4 = x + \frac{2 + \dfrac{3 + \frac1x}{x}}{x + 1}$$`, values('1', '(3+√13)/2', '(3-√13)/2'), steps(
      'Simplify the top', raw`$$2 + \frac{3x + 1}{x^2} = \frac{2x^2 + 3x + 1}{x^2}$$ $$= \frac{(2x + 1)(x + 1)}{x^2}$$`,
      'Cancel x + 1', raw`$$4 = x + \frac{2x + 1}{x^2}$$ $$x^3 - 4x^2 + 2x + 1 = 0$$`,
      'Find the first answer', raw`1 works: $1 - 4 + 2 + 1 = 0$. Divide by $x - 1$: $$(x - 1)(x^2 - 3x - 1) = 0$$`,
      'Use the quadratic formula', raw`$$x = \frac{3 \pm \sqrt{13}}{2}$$`)),
  ],
  'trig-identities': [
    q(raw`A 30-foot ladder should not be raised to an angle greater than 60° with the horizontal. What is the exact maximum height of a window that could safely be reached with such a ladder?`, expression('15√3', { form: 'simplest', units: ['feet', 'ft'] }), steps(
      'Use sine', raw`The ladder is the hypotenuse: $$\sin 60° = \frac{h}{30}$$`,
      'Solve', raw`$$h = 30 \cdot \tfrac{\sqrt3}{2} = 15\sqrt3$$`)),
    q(raw`Find all real values of $x$ for which the angles $x + 4$ and $3x^2 + 2$ are equal. These are two of the solutions of $$\sin(x + 4) \cdot \csc(3x^2 + 2) = 1$$`, values('1', '-2/3'), steps(
      'See why equal angles work', raw`The equation says that $\sin(x + 4) = \sin(3x^2 + 2)$. Equal angles have equal sines.`,
      'Set the angles equal', raw`$$3x^2 + 2 = x + 4$$ $$3x^2 - x - 2 = 0$$ $$(3x + 2)(x - 1) = 0$$`,
      'Solve', raw`$x = 1$ or $x = -\frac23$`),
    review('wording', raw`“Solve: $\sin(x + 4)\csc(3x^2 + 2) = 1$”`, raw`It asks only for the values that make the two angles equal.`, raw`Angles can have the same sine without being equal, such as when they add up to $\pi$ or are $2\pi$ apart. So the equation has endlessly many solutions, and the key's 1 and $-\frac23$ are only the ones with equal angles.`)),
    q(raw`For what value or values of $x$, where $0 \le x \le 2\pi$, will $\sin 2x = \sqrt2\cos x$?`, values('π/4', '3π/4', 'π/2', '3π/2'), steps(
      'Use the double angle', raw`$$2\sin x\cos x - \sqrt2\cos x = 0$$ $$\cos x(2\sin x - \sqrt2) = 0$$`,
      'Use the first part', raw`$\cos x = 0$ at $\frac\pi2$ and $\frac{3\pi}{2}$.`,
      'Use the second part', raw`$\sin x = \frac{\sqrt2}{2}$ at $\frac\pi4$ and $\frac{3\pi}{4}$.`),
    review('answer', raw`The key says $\frac\pi4$ or $\frac{3\pi}{4}$.`, raw`The answers are $\frac\pi4$, $\frac\pi2$, $\frac{3\pi}{4}$ and $\frac{3\pi}{2}$.`, raw`The key divides by $\cos x$ and loses the angles where it is 0. At $\frac\pi2$ both sides are 0, and at $\frac{3\pi}{2}$ too.`)),
  ],
  circles: [
    q(raw`$\overline{AD}$ is tangent to circle $E$ at $D$, and $E$ is the center. If arc $DB$ measures 70°, find $m\angle EDB$.`, degrees('55'), steps(
      'Use the tangent', raw`The angle between a tangent and a chord is half of the arc: $$m\angle ADB = 70° \div 2 = 35°$$`,
      'Subtract from 90°', raw`The radius $ED$ meets the tangent at 90°: $$90° - 35° = 55°$$`), { figure: 'o5-1992-3' }),
    q(raw`The circle has its center at $C$. $\overline{AE} \parallel \overline{BD}$, arc $ABE$ measures 140° and $m\angle BCE = 90°$. Find $m\angle BCD$.`, degrees('40'), steps(
      'Find arc AB', raw`The central angle $BCE$ is 90°, so arc $BE$ is 90°: $$\text{arc } AB = 140° - 90° = 50°$$`,
      'Use the parallel chords', raw`Parallel chords cut off equal arcs, so arc $DE$ is 50° too.`,
      'Find arc BD', raw`$$90° - 50° = 40°$$ The central angle $BCD$ is 40°.`), { figure: 'o5-1992-4' }),
    q(raw`Plane $E$ intersects sphere $S$. $P$ is the center of $S$. $A$, $B$, $C$ and $M$ are in $E$, and $C$ is on $\overline{AB}$. $A$ and $B$ are on $S$. $\overline{PM} \perp E$, $\overline{AM} \perp \overline{MB}$, $AC = BC$, $AM = PM$ and $AB = 5$. Find the length of $\overline{PC}$.`, expression('5√3/2', { form: 'simplest' }), steps(
      'Find AM', raw`$M$ is the center of the circle where the plane meets the sphere, so $AM = BM$. Triangle $AMB$ is a 45-45-90 triangle: $$AM^2 = \frac{25}{2}$$ $PM^2$ is $\frac{25}{2}$ too.`,
      'Find MC', raw`$C$ is the middle of the hypotenuse, so $MC$ is half of $AB$: $MC = \frac52$.`,
      'Use triangle PMC', raw`$$PC^2 = \tfrac{25}{2} + \tfrac{25}{4} = \tfrac{75}{4}$$ $$PC = \frac{5\sqrt3}{2}$$`), { figure: 'o5-1992-5' }),
  ],
  conics: [
    q(raw`Find the radius of the circle $x^2 + y^2 - 4x - 6y = -9$.`, number('2'), steps(
      'Complete the squares', raw`$$(x - 2)^2 + (y - 3)^2 = -9 + 4 + 9 = 4$$`,
      'Take the root', raw`$$r = 2$$`)),
    q(raw`Find the equations of the asymptotes of $$4x^2 - 9y^2 + 8x + 90y - 257 = 0$$ Leave your answers in $Ax + By + C = 0$ form.`, equations('2x-3y+17=0', '2x+3y-13=0'), steps(
      'Complete the squares', raw`$$4(x + 1)^2 - 9(y - 5)^2 = 257 + 4 - 225$$ $$4(x + 1)^2 - 9(y - 5)^2 = 36$$`,
      'Put 0 on the right', raw`$$2(x + 1) = \pm 3(y - 5)$$`,
      'Write each line', raw`$$2x - 3y + 17 = 0$$ $$2x + 3y - 13 = 0$$`)),
    q(raw`The foci of a conic are $(7, 3)$ and $(7, -13)$. Find the equation of the conic if its eccentricity is $\frac{8}{17}$.`, equation('(x-7)^2/225+(y+5)^2/289=1'), steps(
      'Find the center and c', raw`The center is $(7, -5)$, and each focus is $c = 8$ from it.`,
      'Find a and b', raw`The eccentricity is $\frac ca = \frac{8}{17}$, so $a = 17$. It is less than 1, so this is an ellipse: $$b^2 = 17^2 - 8^2 = 225$$`,
      'Write the equation', raw`The foci are one above the other, so 289 goes under $y$: $$\frac{(x - 7)^2}{225} + \frac{(y + 5)^2}{289} = 1$$`)),
  ],
});
