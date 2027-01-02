// March 1993, Meet 5. The PDF dates its first round November 1992. It has no statistics round. See `older` in helpers.js.
import { raw, number, degrees, angles, expression, pair, equation, equations, steps, q, older5 } from './helpers.js';

export default older5('1993-03', 'March 1993', {
  'algebraic-fractions': [
    q(raw`Simplify, and leave the answer in factored form: $$\frac{x + 1}{x^2 - x - 6} - \frac{x + 4}{x^2 - 4x + 3} + \frac{x + 3}{x^2 + x - 2}$$`, expression('(x^2-6x-18)/((x-3)(x+2)(x-1))', { form: 'fraction' }), steps(
      'Factor the bottoms', raw`They are $(x - 3)(x + 2)$, $(x - 3)(x - 1)$ and $(x + 2)(x - 1)$. The common denominator is $(x - 3)(x + 2)(x - 1)$.`,
      'Write the tops', raw`$$(x + 1)(x - 1) = x^2 - 1$$ $$-(x + 4)(x + 2) = -x^2 - 6x - 8$$ $$(x + 3)(x - 3) = x^2 - 9$$`,
      'Add them', raw`$$\frac{x^2 - 6x - 18}{(x - 3)(x + 2)(x - 1)}$$`)),
    q(raw`An oil tank can be filled in 12 hours and drained in 15 hours. How many hours will it take to fill the tank if it is half full and both the intake and outlet valves are open?`, number('30', { units: ['hours', 'hrs'] }), steps(
      'Find the rate', raw`In one hour, the tank gains $$\tfrac{1}{12} - \tfrac{1}{15} = \tfrac{1}{60}$$ of a tank.`,
      'Fill half', raw`$$\tfrac12 \div \tfrac{1}{60} = 30$$`)),
    q(raw`If the following equation is an identity, find the values of $A$, $B$ and $C$: $$\frac{2x - 3}{(x^2 - 4)(x + 1)} = \frac{A}{x - 2} + \frac{B}{x + 2} + \frac{C}{x + 1}$$ Write your answer as $(A, B, C)$.`, pair('1/12', '-7/4', '5/3'), steps(
      'Clear the fractions', raw`$$\begin{aligned} 2x - 3 = {}& A(x + 2)(x + 1) \\ &+ B(x - 2)(x + 1) \\ &+ C(x - 2)(x + 2) \end{aligned}$$`,
      'Use x = 2', raw`$$1 = A(4)(3)$$ $$A = \tfrac{1}{12}$$`,
      'Use x = −2', raw`$$-7 = B(-4)(-1)$$ $$B = -\tfrac74$$`,
      'Use x = −1', raw`$$-5 = C(-3)(1)$$ $$C = \tfrac53$$`)),
  ],
  'trig-identities': [
    q(raw`Find the exact value of: $$\frac{\tan 210° - \cos 300°}{\csc 120° - \cot 150°}$$`, expression('(2-√3)/10', { form: 'simplest' }), steps(
      'Find each value', raw`$\tan 210° = \frac{\sqrt3}{3}$, $\cos 300° = \frac12$, $\csc 120° = \frac{2\sqrt3}{3}$ and $\cot 150° = -\sqrt3$.`,
      'Simplify top and bottom', raw`$$\text{Top: } \tfrac{\sqrt3}{3} - \tfrac12 = \tfrac{2\sqrt3 - 3}{6}$$ $$\text{Bottom: } \tfrac{2\sqrt3}{3} + \sqrt3 = \tfrac{5\sqrt3}{3}$$`,
      'Divide', raw`$$\frac{2\sqrt3 - 3}{6} \cdot \frac{3}{5\sqrt3} = \frac{2\sqrt3 - 3}{10\sqrt3}$$`,
      'Clear the root', raw`Multiply the top and the bottom by $\sqrt3$: $$\frac{6 - 3\sqrt3}{30} = \frac{2 - \sqrt3}{10}$$`)),
    q(raw`For obtuse triangle $WHY$, find the degree measure of $\angle H$ if $HY = 42$, $YW = 21\sqrt6$ and $m\angle W = 45°$.`, degrees('120'), steps(
      'Use the law of sines', raw`$HY$ is across from $W$, and $YW$ is across from $H$: $$\frac{\sin H}{21\sqrt6} = \frac{\sin 45°}{42}$$`,
      'Solve', raw`$$\sin H = \frac{21\sqrt6 \cdot \sqrt2}{84} = \frac{\sqrt3}{2}$$ So $H$ is 60° or 120°.`,
      'Use the word obtuse', raw`If $H$ is 60°, then $Y$ is 75° and no angle is obtuse. So $H$ is 120°.`)),
    q(raw`Solve, where $0° \le x < 360°$: $$\tan x(1 - \tan x) = 4\tan x - 3$$ Express your answers to the nearest minute.`, angles('38°21′, 104°47′, 218°21′ and 284°47′', '38.3541404161789', '104.775961937977', '218.354140416179', '284.775961937977'), steps(
      'Make a quadratic', raw`Let $t = \tan x$: $$t - t^2 = 4t - 3$$ $$t^2 + 3t - 3 = 0$$`,
      'Use the quadratic formula', raw`$$t = \frac{-3 \pm \sqrt{21}}{2}$$ So $t \approx 0.791288$ or $t \approx -3.791288$.`,
      'Find the angles', raw`The first gives 38°21′. The second gives 104°47′.`,
      'Add 180° to each', raw`Tangent repeats every 180°, so 218°21′ and 284°47′ work too.`)),
  ],
  circles: [
    q(raw`Two concentric circles have diameters 42 cm and 70 cm. How long is a chord of the larger which is tangent to the smaller?`, number('56', { units: ['cm'] }), steps(
      'Draw a right triangle', raw`The radii are 21 and 35. The small radius meets the chord at its middle, at a right angle: $$\sqrt{35^2 - 21^2} = 28$$`,
      'Double it', raw`$$2(28) = 56$$`)),
    q(raw`Side $BC$ of square $ABCD$ is a diameter of circle $P$. $\overline{AP}$ intersects circle $P$ at $Q$. If $BC$ is 10, find the length of $\overline{AQ}$.`, expression('5√5-5', { form: 'simplest' }), steps(
      'Find AP', raw`$AB = 10$ and $BP = 5$: $$AP = \sqrt{10^2 + 5^2} = 5\sqrt5$$`,
      'Subtract the radius', raw`$PQ$ is a radius, which is 5: $$AQ = 5\sqrt5 - 5$$`), { figure: 'o5-1993-4' }),
    q(raw`$\overline{CD}$ is tangent to circle $O$ at $D$. If $m\angle CDE = 128°$ and $m\angle E = 20°$, find the measure of arc $AG$.`, degrees('18'), steps(
      'Use the tangent', raw`The angle between the tangent and chord $DG$ is half of arc $DBAG$: $$\text{arc } DBAG = 2(128°) = 256°$$`,
      'Take out the half circle', raw`$AB$ is a diameter, so arc $BA$ is 180°: $$\text{arc } DB + \text{arc } AG = 76°$$`,
      'Use angle E', raw`It is half the difference of the same two arcs: $$\text{arc } DB - \text{arc } AG = 40°$$`,
      'Solve', raw`Subtract the two equations: $$2(\text{arc } AG) = 36°$$ Arc $AG$ is 18°.`), { figure: 'o5-1993-5' }),
  ],
  conics: [
    q(raw`Find the distance between the foci of the conic section whose equation is $$4x^2 - 9y^2 + 16x + 54y - 101 = 0$$`, expression('2√13', { form: 'simplest' }), steps(
      'Complete the squares', raw`$$4(x + 2)^2 - 9(y - 3)^2$$ $$= 101 + 16 - 81 = 36$$`,
      'Divide by 36', raw`$$\frac{(x + 2)^2}{9} - \frac{(y - 3)^2}{4} = 1$$`,
      'Find c', raw`For a hyperbola, $c^2 = 9 + 4 = 13$. The foci are $2c = 2\sqrt{13}$ apart.`)),
    q(raw`An ellipse is inscribed in a rectangle. The perimeter of the rectangle is 20, and the coordinates of the ends of one side of the rectangle are $(-4, 3)$ and $(-4, -1)$. What are the possible equations of the ellipse?`, equations('(x+7)^2/9+(y-1)^2/4=1', '(x+1)^2/9+(y-1)^2/4=1'), steps(
      'Find the other side', raw`The given side is 4 long. Half the perimeter is 10, so the other side is 6.`,
      'Find the centers', raw`The center is 3 to the left or to the right of the given side: $(-7, 1)$ or $(-1, 1)$.`,
      'Write the equations', raw`Half of each side is 3 and 2: $$\frac{(x + 7)^2}{9} + \frac{(y - 1)^2}{4} = 1$$ $$\frac{(x + 1)^2}{9} + \frac{(y - 1)^2}{4} = 1$$`)),
    q(raw`Write the equation of the line containing the longest chord of the conic section $$x^2 + y^2 - 8x + 6y - 15 = 0$$ if one point of intersection of the chord and the circle is $(-2, -1)$. Express your answer in $y = mx + b$ form.`, equation('y=-x/3-5/3'), steps(
      'Find the center', raw`The longest chord is a diameter, so the line goes through the center: $$(x - 4)^2 + (y + 3)^2 = 40$$ The center is $(4, -3)$.`,
      'Find the slope', raw`$$\frac{-3 - (-1)}{4 - (-2)} = -\frac13$$`,
      'Write the line', raw`$$y + 1 = -\tfrac13(x + 2)$$ $$y = -\tfrac13x - \tfrac53$$`)),
  ],
});
