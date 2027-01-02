// March 1990, Meet 5. The PDF dates its first round November 1989. It has no statistics round. See `older` in helpers.js.
import { raw, number, degrees, expression, interval, trig, equation, values, steps, q, review, older5 } from './helpers.js';

export default older5('1990-03', 'March 1990', {
  'algebraic-fractions': [
    q(raw`Simplify: $$\frac{\dfrac{1}{w^2 - w} + \dfrac{w + 1}{w}}{\dfrac{w - 1}{w} - \dfrac{1}{w^2 - w}}$$`, expression('w/(w-2)', { form: 'fraction' }), steps(
      'Multiply top and bottom', raw`$w^2 - w = w(w - 1)$. Multiply the top and the bottom by it: $$\frac{1 + (w + 1)(w - 1)}{(w - 1)^2 - 1}$$`,
      'Simplify each part', raw`$$\frac{w^2}{w^2 - 2w} = \frac{w^2}{w(w - 2)}$$`,
      'Cancel a w', raw`$$\frac{w}{w - 2}$$`)),
    q(raw`Solve for all $X$: $$5 - \cfrac{4}{3 - \cfrac{2}{1 - \frac1X}} = 1 - \frac{8}{X - 3}$$`, interval('x ≠ 0, 1, 3', { help: 'Type it like x ≠ 2, 5 or all reals except 2, 5.' }), steps(
      'Work from the inside', raw`$$\frac{2}{1 - \frac1X} = \frac{2X}{X - 1}$$ $$3 - \frac{2X}{X - 1} = \frac{X - 3}{X - 1}$$`,
      'Finish the left side', raw`$$5 - \frac{4(X - 1)}{X - 3} = \frac{X - 11}{X - 3}$$`,
      'Write the right side', raw`$$1 - \frac{8}{X - 3} = \frac{X - 11}{X - 3}$$ The two sides are always equal.`,
      'Find what X can’t be', raw`The bottoms are 0 when $X$ is 0, 1 or 3. Every other real number works.`)),
    q(raw`$$\frac{a + b}{b + c} = \frac{c + d}{d + a}$$ If $a = 5$, find all possible values for $c$ in terms of only $b$, $d$ or numerical values.`, values('5', '-5-b-d'), steps(
      'Cross multiply', raw`$$(a + b)(a + d) = (c + d)(c + b)$$ $$a^2 + ab + ad = c^2 + bc + cd$$`,
      'Factor', raw`$$a^2 - c^2 + b(a - c) + d(a - c) = 0$$ $$(a - c)(a + c + b + d) = 0$$`,
      'Put in a = 5', raw`Either $c = 5$, or $5 + c + b + d = 0$ and $c = -5 - b - d$.`)),
  ],
  'trig-identities': [
    q(raw`Express as a polynomial in terms of $\sin X$: $$\frac{\tan X - \cot X}{\tan X + \cot X}$$`, trig('2(sin(x))^2-1'), steps(
      'Use sine and cosine', raw`Multiply the top and the bottom by $\sin X\cos X$: $$\frac{\sin^2 X - \cos^2 X}{\sin^2 X + \cos^2 X}$$`,
      'Simplify', raw`The bottom is 1, and $\cos^2 X = 1 - \sin^2 X$: $$\sin^2 X - (1 - \sin^2 X) = 2\sin^2 X - 1$$`)),
    q(raw`Find all values of $X$ which satisfy the equation: $$\arcsin X + \arccos(1 - X) = 0$$`, number('0'), steps(
      'Move one term', raw`$$\arccos(1 - X) = -\arcsin X$$ An arccosine is never negative, so $\arcsin X \le 0$ and $X \le 0$.`,
      'Look at 1 − X', raw`When $X < 0$, $1 - X$ is more than 1, and then it has no arccosine.`,
      'Check 0', raw`$$\arcsin 0 + \arccos 1 = 0 + 0 = 0$$ The only answer is 0.`)),
    q(raw`Solve for $0 \le X < 2\pi$: $$\sin X - \sqrt3\cos X = 1$$`, values('π/2', '7π/6'), steps(
      'Write it as one sine', raw`Divide by 2: $$\tfrac12\sin X - \tfrac{\sqrt3}{2}\cos X = \tfrac12$$ $$\sin\left(X - \tfrac\pi3\right) = \tfrac12$$`,
      'Find the angles', raw`$X - \frac\pi3$ is $\frac\pi6$ or $\frac{5\pi}{6}$.`,
      'Add π/3', raw`$X$ is $\frac\pi2$ or $\frac{7\pi}{6}$.`)),
  ],
  circles: [
    q(raw`$O$ is the center of the circle. Arc $AB$ measures 40° and $m\angle EPD = 70°$. Find $m\angle CED$.`, degrees('40'), steps(
      'Find arc ED', raw`Angle $EPD$ is half the sum of its two arcs: $$70° = \tfrac12(\text{arc } ED + 40°)$$ Arc $ED$ is 100°.`,
      'Find arc CD', raw`$CE$ is a diameter, so arcs $ED$ and $CD$ make 180°. Arc $CD$ is 80°.`,
      'Take half', raw`$$m\angle CED = 80° \div 2 = 40°$$`), { figure: 'o5-1990-3' }),
    q(raw`Two perpendicular chords intersect within a circle. The segments of one chord are six inches and eight inches, and the segments of the other are twelve inches and four inches. Find the area of the circle in square inches. Give your answer in terms of $\pi$.`, expression('65π', { units: ['square inches', 'sq in', 'in²'] }), steps(
      'Place the chords', raw`Put the crossing at $(0, 0)$. One chord goes from $(-6, 0)$ to $(8, 0)$. The other goes from $(0, -4)$ to $(0, 12)$.`,
      'Find the center', raw`The center is over the middle of one chord and level with the middle of the other: $(1, 4)$.`,
      'Find the radius', raw`From $(1, 4)$ to $(8, 0)$: $$r^2 = 7^2 + 4^2 = 65$$ The area is $65\pi$.`)),
    q(raw`$\overline{PA}$ is a secant and $\overline{PB}$ is tangent to circle $O$ at $B$. $PA = 16$ and $PB = 12$. Find $BC$. State your answer in simplest radical form.`, expression('3√7', { form: 'simplest' }), steps(
      'Find PC', raw`The tangent squared is the secant times its outside part: $$12^2 = 16 \cdot PC$$ $$PC = 9$$`,
      'Find the right angle', raw`$AB$ is a diameter, so angle $ACB$ is 90°. Then angle $PCB$ is 90° too.`,
      'Use triangle PCB', raw`$$BC = \sqrt{12^2 - 9^2} = \sqrt{63} = 3\sqrt7$$`), { figure: 'o5-1990-5' }),
  ],
  conics: [
    q(raw`Find the distance between the foci of the conic whose equation is $49x^2 + 9y^2 = 441$. State your answer in simplest radical form.`, expression('4√10', { form: 'simplest' }), steps(
      'Divide by 441', raw`$$\frac{x^2}{9} + \frac{y^2}{49} = 1$$`,
      'Find c', raw`$$c^2 = 49 - 9 = 40$$ $$c = 2\sqrt{10}$$`,
      'Double it', raw`The foci are $2c = 4\sqrt{10}$ apart.`)),
    q(raw`Find the equation of the hyperbola whose vertices are $P(3, -3)$ and $Q(3, 7)$ if the point $(9, 15)$ lies on the hyperbola.`, equation('(y-2)^2/25-4(x-3)^2/25=1'), steps(
      'Find the center and a', raw`The center is halfway between the vertices, at $(3, 2)$, and $a = 5$: $$\frac{(y - 2)^2}{25} - \frac{(x - 3)^2}{b^2} = 1$$`,
      'Put in (9, 15)', raw`$$\frac{169}{25} - \frac{36}{b^2} = 1$$ $$\frac{36}{b^2} = \frac{144}{25}$$ $$b^2 = \frac{25}{4}$$`,
      'Write the equation', raw`$$\frac{(y - 2)^2}{25} - \frac{4(x - 3)^2}{25} = 1$$`),
    review('answer', raw`The key has $\frac{2(x - 3)^2}{75}$ for its second term.`, raw`The second term is $\frac{4(x - 3)^2}{25}$.`, raw`The point $(9, 15)$ does not fit the key's equation: $\frac{169}{25} - \frac{72}{75} = 5.8$, not 1. With $b^2 = \frac{25}{4}$ it is $6.76 - 5.76 = 1$.`)),
    q(raw`Find the equation of the locus of the centers of all circles with a diameter of 5 units that are externally tangent to the curve whose equation is $$4x^2 + 4y^2 - 16x + 24y + 43 = 0$$ State your answer in $(x - a)^2 + (y - b)^2 = k$ form.`, equation('(x-2)^2+(y+3)^2=16'), steps(
      'Find the given circle', raw`Divide by 4 and complete the squares: $$(x - 2)^2 + (y + 3)^2 = 13 - \tfrac{43}{4} = \tfrac94$$ Its center is $(2, -3)$ and its radius is 1.5.`,
      'Add the radii', raw`The centers of tangent circles are $1.5 + 2.5 = 4$ apart. So the locus is a circle of radius 4: $$(x - 2)^2 + (y + 3)^2 = 16$$`)),
  ],
});
