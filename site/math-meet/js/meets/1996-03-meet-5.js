// March 1996, Meet 5. The PDF has no statistics round for this meet. See `older` in helpers.js.
import { raw, number, degrees, angles, expression, pair, trig, equation, points, values, steps, q, review, older5 } from './helpers.js';

export default older5('1996-03', 'March 1996', {
  'algebraic-fractions': [
    q(raw`Simplify: $$\frac{1 + \frac1x}{x - \frac1x}$$`, expression('1/(x-1)', { form: 'fraction' }), steps(
      'Multiply top and bottom by x', raw`$$\frac{x + 1}{x^2 - 1}$$`,
      'Factor and cancel', raw`$$\frac{x + 1}{(x + 1)(x - 1)} = \frac{1}{x - 1}$$`)),
    q(raw`Solve for $x$: $$\frac{1}{x^2 + 5x + 6} + \frac{2}{x + 3} = \frac{5x + 5}{3x + 6}$$`, values('0', '-14/5'), steps(
      'Find the common denominator', raw`The bottoms are $(x + 2)(x + 3)$, $x + 3$ and $3(x + 2)$. Multiply by $3(x + 2)(x + 3)$: $$3 + 6(x + 2) = (5x + 5)(x + 3)$$`,
      'Put it in order', raw`$$6x + 15 = 5x^2 + 20x + 15$$ $$5x^2 + 14x = 0$$`,
      'Solve', raw`$$x(5x + 14) = 0$$ $x = 0$ or $x = -\frac{14}{5}$. Neither makes a bottom 0.`)),
    q(raw`Find the values of $A$, $B$ and $C$ which make this equation an identity: $$\frac{11x^2 - 15x - 72}{x^3 - 9x} = \frac{A}{x + 3} - \frac{B}{x^2 - 3x} + \frac Cx$$ Write your answer as $(A, B, C)$.`, pair('4', '3', '7'), steps(
      'Clear the fractions', raw`The common denominator is $x(x + 3)(x - 3)$: $$\begin{aligned} &11x^2 - 15x - 72 \\ &= Ax(x - 3) - B(x + 3) + C(x^2 - 9) \end{aligned}$$`,
      'Use x = 3', raw`$$99 - 45 - 72 = -6B$$ $$-18 = -6B \qquad B = 3$$`,
      'Use x = −3', raw`$$99 + 45 - 72 = 18A$$ $$72 = 18A \qquad A = 4$$`,
      'Use x = 0', raw`$$-72 = -3B - 9C$$ $$-63 = -9C \qquad C = 7$$`)),
  ],
  'trig-identities': [
    q(raw`Find all values of $x$, where $0° \le x < 360°$, for which $\sin 70° = \cos x$.`, values('20', '340'), steps(
      'Use the other acute angle', raw`$$\sin 70° = \cos(90° - 70°) = \cos 20°$$`,
      'Find the other angle', raw`Cosine is positive in the fourth quadrant too: $$360° - 20° = 340°$$`)),
    q(raw`Express as a single trigonometric function in simplest form: $$\frac{\tan x}{1 + \sec x} + \frac{1 + \sec x}{\tan x}$$`, trig('2csc(x)', 'one trig function'), steps(
      'Use a common denominator', raw`$$\frac{\tan^2 x + (1 + \sec x)^2}{\tan x(1 + \sec x)}$$`,
      'Simplify the top', raw`$\tan^2 x + 1 = \sec^2 x$: $$2\sec^2 x + 2\sec x = 2\sec x(\sec x + 1)$$`,
      'Cancel', raw`$$\frac{2\sec x}{\tan x} = \frac{2}{\sin x} = 2\csc x$$`)),
    q(raw`Find all solutions for $x$, where $0° \le x < 360°$: $$2\csc^2 x - 3\cot x - 7 = 0$$ Find the angles to the nearest minute.`, angles('21°48′, 135°, 201°48′ and 315°', '21.8014094863518', '135', '201.801409486352', '315'), steps(
      'Use one function', raw`$\csc^2 x = 1 + \cot^2 x$: $$2\cot^2 x - 3\cot x - 5 = 0$$ $$(2\cot x - 5)(\cot x + 1) = 0$$`,
      'Use the first part', raw`$\cot x = \frac52$, so $\tan x = \frac25$: $$x \approx 21°48′ \text{ or } 201°48′$$`,
      'Use the second part', raw`$\cot x = -1$ at 135° and 315°.`)),
  ],
  circles: [
    q(raw`If arc $BC$ measures $x$, arc $AC$ measures $2x$ and arc $AB$ measures $3x$, find $m\angle B$.`, degrees('60'), steps(
      'Find x', raw`$$x + 2x + 3x = 360°$$ $$x = 60°$$`,
      'Take half of arc AC', raw`Arc $AC$ is 120°, and angle $B$ is half of it: 60°.`), { figure: 'o5-1996-3' }),
    q(raw`In circle $Q$, $\overline{XY}$ is tangent at $R$. The radius measures 4 cm, $QY = 5$ cm and $m\angle Q = 90°$. Find the exact cm length of $\overline{BX}$.`, number('8/3', { units: ['cm'] }), steps(
      'Draw QR', raw`The radius $QR$ meets the tangent at a right angle: $$RY = \sqrt{5^2 - 4^2} = 3$$`,
      'Use similar triangles', raw`Triangles $XQY$ and $QRY$ share angle $Y$, and each has a right angle: $$\frac{XQ}{QR} = \frac{QY}{RY}$$ $$\frac{XQ}{4} = \frac53$$ $$XQ = \frac{20}{3}$$`,
      'Subtract the radius', raw`$$\tfrac{20}{3} - 4 = \tfrac83$$`), { figure: 'o5-1996-4' }),
    q(raw`The two tangent circles have radii of 15 cm and 12 cm. Find the length of segment $AB$, which is tangent to both circles, in exact form.`, expression('12√5', { form: 'simplest', units: ['cm'] }), steps(
      'Draw a right triangle', raw`The centers are $15 + 12 = 27$ apart. The radii to $A$ and $B$ are both perpendicular to $AB$, and they differ by 3.`,
      'Solve', raw`$$AB = \sqrt{27^2 - 3^2} = \sqrt{720} = 12\sqrt5$$`), { figure: 'o5-1996-5' }),
  ],
  conics: [
    q(raw`Find the vertices of the hyperbola $$4x^2 - y^2 - 24x - 12y - 16 = 0$$`, points([['5', '-6'], ['1', '-6']]), steps(
      'Complete the squares', raw`$$4(x - 3)^2 - (y + 6)^2 = 16 + 36 - 36$$ $$\frac{(x - 3)^2}{4} - \frac{(y + 6)^2}{16} = 1$$`,
      'Find the vertices', raw`The center is $(3, -6)$ and $a = 2$. Go 2 to the right and 2 to the left: $(5, -6)$ and $(1, -6)$.`)),
    q(raw`Find the equation of the parabola with axis of symmetry parallel to the $y$-axis, whose vertex is $(3, -1)$ and which contains the point $(9, -4)$.`, equation('(x-3)^2=-12(y+1)'), steps(
      'Start with the vertex', raw`$$(x - 3)^2 = 4p(y + 1)$$`,
      'Put in (9, −4)', raw`$$36 = 4p(-3)$$ $$4p = -12$$`,
      'Write the equation', raw`$$(x - 3)^2 = -12(y + 1)$$`)),
    q(raw`An ellipse with a horizontal major axis is tangent to both the $x$-axis and the $y$-axis, and has an eccentricity of $\frac45$. One of its foci is the center of $$x^2 + y^2 - 2x + 6y - 39 = 0$$ Find the equation of the ellipse in the form $$\frac{(x - h)^2}{a^2} + \frac{(y - k)^2}{b^2} = 1$$`, equation('(x-5)^2/25+(y+3)^2/9=1'), steps(
      'Find the focus', raw`$$(x - 1)^2 + (y + 3)^2 = 49$$ The focus is $(1, -3)$.`,
      'Find b', raw`The center is level with the focus, 3 below the $x$-axis. The ellipse touches that axis, so $b = 3$.`,
      'Find a and c', raw`The eccentricity is $\frac45$, so $c = \frac45a$ and $b = \frac35a$. Then $a = 5$ and $c = 4$.`,
      'Find the center', raw`The ellipse touches the $y$-axis, so the center is 5 from it. It is 4 from the focus, so it is $(5, -3)$: $$\frac{(x - 5)^2}{25} + \frac{(y + 3)^2}{9} = 1$$`),
    review('wording', raw`It doesn't say which way the major axis goes.`, raw`It says that the major axis is horizontal.`, raw`A second ellipse fits the PDF's words, with a vertical major axis: $(x - 1)^2 + \frac{9\left(y + \frac53\right)^2}{25} = 1$. The key has only the horizontal one.`)),
  ],
});
