// March 1994, Meet 5. The PDF dates its first round November 1993. It has no statistics round. See `older` in helpers.js.
import { raw, number, interval, equation, values, steps, q, review, older5 } from './helpers.js';

export default older5('1994-03', 'March 1994', {
  'algebraic-fractions': [
    q(raw`Solve for $x$: $$x + 5 = \frac{1}{x + 1} - 3x + 1$$`, values('-1/2', '-3/2'), steps(
      'Get the fraction alone', raw`$$4x + 4 = \frac{1}{x + 1}$$ $$4(x + 1) = \frac{1}{x + 1}$$`,
      'Multiply by x + 1', raw`$$(x + 1)^2 = \tfrac14$$ $$x + 1 = \pm\tfrac12$$`,
      'Solve', raw`$x = -\frac12$ or $x = -\frac32$`)),
    q(raw`Simplify completely: $$1 + \cfrac{1}{1 + \cfrac{1}{1 + \cfrac{1}{1 + \cfrac12}}}$$`, number('13/8'), steps(
      'Start at the bottom', raw`$$1 + \tfrac12 = \tfrac32$$`,
      'Flip and add 1 each time', raw`$$1 + \tfrac23 = \tfrac53$$ $$1 + \tfrac35 = \tfrac85$$ $$1 + \tfrac58 = \tfrac{13}{8}$$`)),
    q(raw`Find all values of $x$ which satisfy: $$14x - \frac{3}{x^2 - 4} = \frac{6x}{x + 2} - \frac{9}{x - 2}$$`, values('3/7', '√10/2', '-√10/2'), steps(
      'Join the right side', raw`$$\frac{6x(x - 2) - 9(x + 2)}{x^2 - 4} = \frac{6x^2 - 21x - 18}{x^2 - 4}$$`,
      'Multiply by x² − 4', raw`$$14x^3 - 56x - 3 = 6x^2 - 21x - 18$$ $$14x^3 - 6x^2 - 35x + 15 = 0$$`,
      'Factor by grouping', raw`$$2x^2(7x - 3) - 5(7x - 3) = 0$$ $$(7x - 3)(2x^2 - 5) = 0$$`,
      'Solve', raw`$x = \frac37$, or $x^2 = \frac52$ and $x = \pm\frac{\sqrt{10}}{2}$.`)),
  ],
  'trig-identities': [
    q(raw`Find all real values of $x$, where $0 \le x < 2\pi$, for which $\sqrt3\csc x + 2 = 0$.`, values('4π/3', '5π/3'), steps(
      'Solve for sine', raw`$$\csc x = -\tfrac{2}{\sqrt3}$$ $$\sin x = -\tfrac{\sqrt3}{2}$$`,
      'Find the angles', raw`Sine is negative in the third and fourth quadrants: $$\pi + \tfrac\pi3 = \tfrac{4\pi}{3}$$ $$2\pi - \tfrac\pi3 = \tfrac{5\pi}{3}$$`)),
    q(raw`Find all values of $x$, if $0° \le x \le 180°$: $$2\sin x\cos x + \cos 2x = 1$$`, values('0', '45', '180'), steps(
      'Change the double angle', raw`$\cos 2x = 1 - 2\sin^2 x$: $$2\sin x\cos x - 2\sin^2 x = 0$$ $$2\sin x(\cos x - \sin x) = 0$$`,
      'Solve each part', raw`$\sin x = 0$ at 0° and 180°. $\cos x = \sin x$ at 45°.`)),
    q(raw`Find all real values of $x$, where $0° < x < 360°$, for which $\sin 2x \le \tan x$.`, interval('45 ≤ x < 90 or 135 ≤ x ≤ 180 or 225 ≤ x < 270 or 315 ≤ x < 360', { help: 'Use “or” between the parts, like 10 ≤ x < 20 or 30 ≤ x < 40.' }), steps(
      'Put it all on one side', raw`$$\tan x - 2\sin x\cos x \ge 0$$ $$\tan x(1 - 2\cos^2 x) \ge 0$$ $$-\tan x\cos 2x \ge 0$$ So $\tan x$ and $\cos 2x$ have opposite signs, or one is 0.`,
      'Find where the signs change', raw`$\cos 2x = 0$ at 45°, 135°, 225° and 315°. $\tan x$ changes sign at 90°, 180° and 270°.`,
      'Test each part', raw`It is true from 45° to 90°, 135° to 180°, 225° to 270° and 315° to 360°.`,
      'Check the ends', raw`$\tan x$ doesn't exist at 90° or 270°, so leave them out. At 180° both sides are 0, so keep it.`),
    review('answer', raw`The values go from 0° up to, but not including, 360°. The key has $45° \le x \le 90°$, $135° \le x \le 180°$, $225° \le x \le 270°$ and $315° \le x \le 360°$.`, raw`The values are between 0° and 360°. The answer leaves out 90°, 270° and 360°.`, raw`$\tan x$ doesn't exist at 90° or 270°, and 360° is outside the range. The key also leaves out 0°, where both sides are 0, so the question now starts just after it.`)),
  ],
  circles: [
    q(raw`Parallel planes $E$ and $F$ intersect sphere $O$, and plane $F$ goes through the center $O$. Parallel diameters $AB$ and $CD$ cut off arcs $BD$ and $AC$ on the sphere, each measuring 60°. If the diameter of the sphere is 12 cm long, find the length of $AB$.`, number('6', { units: ['cm'] }), steps(
      'Find the top arc', raw`Arcs $AC$, $AB$ and $BD$ make a half circle: $$180° - 60° - 60° = 60°$$`,
      'See the triangle', raw`Angle $AOB$ is 60° and $OA = OB = 6$, so triangle $AOB$ is equilateral. $AB$ is 6.`), { figure: 'o5-1994-3' }),
    q(raw`The segments $AB$ and $AC$ are tangent to the arc of a circle at points $B$ and $C$ as shown. If the radius of the circle is 8 and arc $BC$ has a measure of 240°, find the perimeter of the figure to the nearest 100th.`, number('61.22'), steps(
      'Find the long arc', raw`$$\tfrac{240}{360} \cdot 2\pi(8) = \tfrac{32\pi}{3} \approx 33.510$$`,
      'Find the angle at the center', raw`The rest of the circle is 120°. The line from the center $O$ to $A$ cuts it into two 60° angles.`,
      'Find each tangent', raw`$$AB = 8\tan 60° = 8\sqrt3 \approx 13.856$$`,
      'Add them up', raw`$$33.510 + 2(13.856) \approx 61.22$$`), { figure: 'o5-1994-4' }),
    q(raw`Triangle $ABC$ is a 17-17-16 triangle, where $A$ and $B$ are points of tangency. How far from the circle is point $C$? Give your answer in exact form as a fraction or as a decimal to the nearest 10th.`, number('51/5'), steps(
      'Find the height', raw`Let $M$ be the middle of $AB$. Then $AM = 8$ and $CM = \sqrt{17^2 - 8^2} = 15$.`,
      'Find the radius', raw`Let $O$ be the center. Triangles $OAC$ and $AMC$ are similar: $$\frac{OA}{17} = \frac{8}{15}$$ $$OA = \frac{136}{15}$$`,
      'Find OC', raw`$$\frac{OC}{17} = \frac{17}{15}$$ $$OC = \frac{289}{15}$$`,
      'Subtract the radius', raw`$$\frac{289 - 136}{15} = \frac{153}{15} = 10.2$$`), { figure: 'o5-1994-5' }),
  ],
  conics: [
    q(raw`The equation of a conic can be written as $$Ax^2 + By^2 + Cx + Dy + E = 0$$ Find $A + B + C + D + E$ for the hyperbola in the figure, with foci at $(\pm5, 0)$, if $A$ is positive and the numbers are relatively prime integers.`, number('-137'), steps(
      'Read the figure', raw`The vertices are 3 from the center, so $a = 3$. The foci are 5 from it, so $c = 5$: $$b^2 = 25 - 9 = 16$$`,
      'Write the equation', raw`$$\frac{x^2}{9} - \frac{y^2}{16} = 1$$ $$16x^2 - 9y^2 - 144 = 0$$`,
      'Add', raw`$$16 - 9 + 0 + 0 - 144 = -137$$`),
    { figure: 'o5-1994-conic', ...review('wording', raw`The marks for the foci and for 5 on the axes have slipped off the figure, to the top of the page. It doesn't say that $A$ is positive.`, raw`The figure has the foci at $(\pm5, 0)$ and the vertices at $(\pm3, 0)$, and $A$ is positive.`, raw`These fit the curve in the PDF and the key's answer. If every number had the other sign, the sum would be 137.`) }),
    q(raw`Find the equation of the parabola whose vertex is $(-2, 3)$ and whose latus rectum has endpoints of $\left(-\frac12, 0\right)$ and $\left(-\frac12, 6\right)$.`, equation('(y-3)^2=6(x+2)'), steps(
      'Find the focus', raw`The focus is the middle of the latus rectum, $\left(-\frac12, 3\right)$.`,
      'Find p', raw`It is $p = \frac32$ to the right of the vertex, so $4p = 6$.`,
      'Write the equation', raw`The parabola opens to the right: $$(y - 3)^2 = 6(x + 2)$$`)),
    q(raw`The graphs of $y = x^2$, $y = -x^2$, $x = 2y^2$ and $x = -2y^2$ cross each other at the origin and at four other points. A circle with its center at the origin goes through the four points. Find the equation of the circle, with $r^2$ to the nearest 1000th.`, equation('x^2+y^2=1.027'), steps(
      'Find one point', raw`Put $y = x^2$ into $x = 2y^2$: $$x = 2x^4$$ $$x^3 = \tfrac12$$ So $x \approx 0.7937$ and $y = x^2 \approx 0.6300$.`,
      'Find the radius squared', raw`$$x^2 + y^2 \approx 0.6300 + 0.3969$$ $$\approx 1.027$$`,
      'Write the equation', raw`The other points are reflections of this one, so they are on the same circle: $$x^2 + y^2 = 1.027$$`),
    review('wording', raw`“The points of intersection of the equations … are used to form a circle with its center.”`, raw`It says that the circle's center is the origin and that it goes through the other four points.`, raw`The PDF's sentence is cut short. The origin is a point of intersection too, and it can't be on the same circle as the other four. This reading gives the key's answer.`)),
  ],
});
