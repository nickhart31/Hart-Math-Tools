// March 2009, Meet 5. See `older` in helpers.js.
import { raw, number, degrees, expression, trig, equation, points, values, all, steps, q, review, older5 } from './helpers.js';

export default older5('2009-03', 'March 2009', {
  'algebraic-fractions': [
    q(raw`Find all value(s) of $x$ such that: $$\frac{x + 3}{x - 1} + \frac{x + 5}{x + 1} = \frac{x^2 + 3x - 8}{x^2 - 1}$$`, values('-2', '-3'), steps(
      'Clear the fractions', raw`$$(x + 3)(x + 1) + (x + 5)(x - 1)$$ $$= x^2 + 3x - 8$$`,
      'Put it in order', raw`$$2x^2 + 8x - 2 = x^2 + 3x - 8$$ $$x^2 + 5x + 6 = 0$$ $$(x + 2)(x + 3) = 0$$`,
      'Solve', raw`$x = -2$ or $x = -3$. Neither makes a bottom 0.`)),
    q(raw`Find the coefficient of $x^{29}$ in the polynomial quotient of $\dfrac{x^{53} + 1}{x + 1}$.`, number('-1'), steps(
      'Start the division', raw`$$x^{52} - x^{51} + x^{50} - x^{49} + \cdots - x + 1$$`,
      'See the pattern', raw`Even powers have a plus sign and odd powers have a minus sign. 29 is odd, so its coefficient is $-1$.`)),
    q(raw`Simplify. Assume no denominator is 0. $$\frac{4x^4 - 17x^2 + 4}{2x^2 + 3x - 2} + 2$$`, expression('2x^2-3x', { form: 'polynomial' }), steps(
      'Factor', raw`$$\frac{(4x^2 - 1)(x^2 - 4)}{(2x - 1)(x + 2)}$$ $$= \frac{(2x - 1)(2x + 1)(x - 2)(x + 2)}{(2x - 1)(x + 2)}$$`,
      'Cancel', raw`$$(2x + 1)(x - 2) = 2x^2 - 3x - 2$$`,
      'Add 2', raw`$$2x^2 - 3x$$`)),
  ],
  'trig-identities': [
    q(raw`Simplify: $\sin 2\theta - (\sin\theta + \cos\theta)^2$`, number('-1'), steps(
      'Multiply out the square', raw`$$\sin^2\theta + 2\sin\theta\cos\theta + \cos^2\theta$$ $$= 1 + \sin 2\theta$$`,
      'Subtract', raw`$$\sin 2\theta - 1 - \sin 2\theta = -1$$`)),
    q(raw`If $0° \le \theta < 90°$ and $\cos\theta = a$, find $\tan\theta$ in terms of $a$.`, expression('√(1-a^2)/a'), steps(
      'Find the sine', raw`It isn't negative in the first quadrant: $$\sin\theta = \sqrt{1 - a^2}$$`,
      'Divide by the cosine', raw`$$\tan\theta = \frac{\sqrt{1 - a^2}}{a}$$`)),
    q(raw`Meter sticks (each of length 1 meter) are laid out on a flat surface to make regular polygons with varying numbers of sides. Using cosecant (csc) and no other trigonometric function, give the exact diameter in meters of the circumscribed circle of the polygon with $n$ sides. Write the angle in radians.`, trig('csc(π/n)', 'one trig function', { help: 'Put parentheses around the angle, like csc(2π/n).' }), steps(
      'Draw a right triangle', raw`Join the center to both ends of a side and to its middle. Half the side is $\frac12$. The angle at the center is half of $\frac{2\pi}{n}$, which is $\frac\pi n$.`,
      'Use sine', raw`$$\sin\frac\pi n = \frac{1/2}{r}$$ $$2r = \frac{1}{\sin\frac\pi n}$$`,
      'Write the diameter', raw`$$d = \csc\frac\pi n$$ In degrees, the angle is $\frac{180°}{n}$.`)),
  ],
  circles: [
    q(raw`Round Pond is circular with a diameter of 400 meters and it is still covered with ice that is great for skating. Kate can walk from her house to the closest part of the pond using a straight path 400 meters long. She can also take a different path that's also straight and reaches the pond in 500 meters. If she walks along the second path then skates across part of the pond in the same direction as the path she took, how many meters will she skate before getting to the shore?`, number('140', { units: ['meters', 'm'] }), steps(
      'Use the first path', raw`The closest path points at the center. It would cross the whole diameter, so the far shore is $400 + 400 = 800$ away.`,
      'Use two secants', raw`Let her skate $s$ meters: $$500(500 + s) = 400 \cdot 800$$`,
      'Solve', raw`$$500 + s = 640$$ $$s = 140$$`)),
    q(raw`In the figure, $m\angle A = 43°$ and $m\angle DFE = 75°$. Find the measure of minor arc $CE$.`, degrees('148'), steps(
      'Use angle DFE', raw`It is half the sum of arcs $DE$ and $BC$, so they add up to 150°. The other two arcs add up to the rest: $$\text{arc } CE + \text{arc } BD = 210°$$`,
      'Use angle A', raw`It is half the difference of the same two arcs: $$\text{arc } CE - \text{arc } BD = 86°$$`,
      'Solve', raw`Add the two equations: $$2(\text{arc } CE) = 296°$$ Arc $CE$ is 148°.`), { figure: 'o5-2009-4' }),
    q(raw`Four tangent segments are drawn to a sphere from point $P$. The points of tangency form the vertices of a square. The measure of the angle between consecutive tangents from $P$ is 60°. If the length of one of the tangent segments is 20, how far is $P$ from the sphere?`, expression('20√2-20', { form: 'simplest' }), steps(
      'Find the square', raw`Two tangents and a side make a triangle with two sides of 20 and a 60° angle between them. So the side of the square is 20 too, and half of its diagonal is $10\sqrt2$.`,
      'Find the angle at P', raw`Let $M$ be the middle of the square. A tangent is 20 and the half diagonal is $10\sqrt2$, so the angle between $PM$ and the tangent is 45°.`,
      'Find the center', raw`The radius meets the tangent at a right angle. With a 45° angle at $P$, the radius is 20 and $P$ is $20\sqrt2$ from the center.`,
      'Subtract the radius', raw`$$20\sqrt2 - 20$$`)),
  ],
  conics: [
    q(raw`Circles centered at the origin pass through the following points: $(3, 10)$, $(5, 8)$, $(6, 7)$, $(4, 9)$. What is the equation of the smallest circle?`, equation('x^2+y^2=85'), steps(
      'Find each radius squared', raw`$$9 + 100 = 109$$ $$25 + 64 = 89$$ $$36 + 49 = 85$$ $$16 + 81 = 97$$`,
      'Use the smallest', raw`$$x^2 + y^2 = 85$$`)),
    q(raw`Find the ordered pairs $(x, y)$ which are the coordinates of the endpoints of the minor axis of the ellipse whose equation is $$9x^2 + 25y^2 - 90x + 150y + 225 = 0$$`, points([['5', '-6'], ['5', '0']]), steps(
      'Complete the squares', raw`$$9(x - 5)^2 + 25(y + 3)^2 = 225$$ $$\frac{(x - 5)^2}{25} + \frac{(y + 3)^2}{9} = 1$$`,
      'Find the ends', raw`The center is $(5, -3)$ and $b = 3$. Go 3 up and 3 down: $(5, 0)$ and $(5, -6)$.`),
    review('wording', raw`The equation has $-9x$.`, raw`The equation has $-90x$.`, raw`The key's points $(5, -6)$ and $(5, 0)$ need a center with $x = 5$. That takes $-90x$, so a 0 is missing in the PDF.`)),
    q(raw`The equations of the asymptotes of a hyperbola are $5x - 4y = -59$ and $5x + 4y = -11$. If one of the vertices of the hyperbola is $(13, 6)$, find the equation of the hyperbola.`, equation('(x+7)^2/400-(y-6)^2/625=1'), steps(
      'Find the center', raw`Add the equations: $10x = -70$. So $x = -7$ and $y = 6$.`,
      'Find a', raw`The vertex $(13, 6)$ is 20 to the right of the center. The hyperbola opens left and right, and $a = 20$.`,
      'Find b', raw`The asymptotes have slopes of $\pm\frac54$: $$\frac ba = \frac54 \qquad b = 25$$`,
      'Write the equation', raw`$$\frac{(x + 7)^2}{400} - \frac{(y - 6)^2}{625} = 1$$`),
    review('answer', raw`The key says $\frac{(y - 6)^2}{400} - \frac{(x + 7)^2}{256} = 1$.`, raw`The answer is $\frac{(x + 7)^2}{400} - \frac{(y - 6)^2}{625} = 1$.`, raw`The key's hyperbola opens up and down, with vertices at $(-7, 26)$ and $(-7, -14)$. It doesn't go through $(13, 6)$.`)),
  ],
  statistics: [
    q(raw`Find the two smallest positive integers $a$ and $b$ which differ by 4, such that when one is divided by 6 it has a remainder of 5, and when the other is divided by 7 it has a remainder of 3.`, all('31', '35'), steps(
      'List the first kind', raw`Remainder 5 when divided by 6: 5, 11, 17, 23, 29, 35 and so on.`,
      'List the second kind', raw`Remainder 3 when divided by 7: 3, 10, 17, 24, 31, 38 and so on.`,
      'Find two that are 4 apart', raw`The first are 35 and 31.`)),
    q(raw`What element can be added to the data set $\{27, 15, 6, 19, 0, 31, 23, 15\}$ without changing the range, mode, mean, or median?`, number('17'), steps(
      'Find the mean', raw`$$136 \div 8 = 17$$ Only a 17 keeps the mean the same.`,
      'Check the others', raw`In order, they are 0, 6, 15, 15, 19, 23, 27, 31. The median is 17, and a 17 goes right in the middle. The range and the mode don't change.`)),
    q(raw`The chart shows the averages per game and the number of games bowled each month of a December through February bowling league season. Find the minimum number of games bowler B must have bowled in January so that B's average for the whole three month season is no more than 7 less than A's average. $$\begin{array}{l|ccc} & \text{Dec} & \text{Jan} & \text{Feb} \\ \hline \text{A average} & 174 & 208 & 171 \\ \text{A games} & 56 & 51 & 64 \\ \text{B average} & 164 & 199 & 166 \\ \text{B games} & 58 & ? & 61 \end{array}$$`, number('57', { units: ['games'] }), steps(
      'Find A’s average', raw`$$9744 + 10{,}608 + 10{,}944 = 31{,}296$$ $$31{,}296 \div 171 \approx 183.018$$`,
      'Find B’s average', raw`Let B bowl $x$ games in January. B needs at least $183.018 - 7 = 176.018$: $$\frac{9512 + 199x + 10{,}126}{119 + x} \ge 176.018$$`,
      'Solve', raw`$$19{,}638 + 199x \ge 20{,}946.1 + 176.018x$$ $$22.982x \ge 1308.1$$ $$x \ge 56.92$$ The minimum is 57.`),
    review('wording', raw`“So that B's average … is 7 less than A's average.”`, raw`It says “no more than 7 less.”`, raw`No whole number of games makes B's average exactly 7 less. The words “minimum number” and the key's 57 fit this reading.`)),
  ],
});
