// March 2006, Meet 5. See `older` in helpers.js.
import { raw, number, expression, pair, trig, equation, points, values, steps, q, review, older5 } from './helpers.js';

export default older5('2006-03', 'March 2006', {
  'algebraic-fractions': [
    q(raw`Simplify: $$\frac{6x - 18}{5x - 10} \div \frac{2x + 4}{3x - 6} \cdot \frac{7x + 14}{9x - 27}$$`, number('7/5'), steps(
      'Flip and factor', raw`$$\frac{6(x - 3)}{5(x - 2)} \cdot \frac{3(x - 2)}{2(x + 2)} \cdot \frac{7(x + 2)}{9(x - 3)}$$`,
      'Cancel', raw`Every part with an $x$ cancels: $$\frac{6 \cdot 3 \cdot 7}{5 \cdot 2 \cdot 9} = \frac75$$`)),
    q(raw`Alex takes 3 hours longer to complete a certain job than Barry does. If they can complete the job by working together in 3.6 hours, how long would it take Alex to complete the job working alone?`, number('9', { units: ['hours', 'hrs'] }), steps(
      'Write an equation', raw`Let Alex take $a$ hours: $$\frac1a + \frac{1}{a - 3} = \frac{1}{3.6} = \frac{5}{18}$$`,
      'Solve', raw`$$18(2a - 3) = 5a(a - 3)$$ $$5a^2 - 51a + 54 = 0$$ $$(5a - 6)(a - 9) = 0$$`,
      'Pick the one that fits', raw`$a = 1.2$ would make Barry's time negative. Alex takes 9 hours.`)),
    q(raw`Find the value(s) of $x$ such that $$\frac{-5x}{1 - x} - \frac{2}{x + 3} = \frac{8}{x^2 + 2x - 3}$$`, number('2/5'), steps(
      'Turn one bottom around', raw`$$\frac{-5x}{1 - x} = \frac{5x}{x - 1}$$`,
      'Clear the fractions', raw`$x^2 + 2x - 3 = (x - 1)(x + 3)$: $$5x(x + 3) - 2(x - 1) = 8$$ $$5x^2 + 13x - 6 = 0$$ $$(5x - 2)(x + 3) = 0$$`,
      'Check each one', raw`$x = -3$ makes a bottom 0, so the answer is $\frac25$.`)),
  ],
  'trig-identities': [
    q(raw`Find all values of $\theta$, where $-180° \le \theta \le 180°$ and $\sqrt3\sec\theta - 2 = 0$.`, values('30', '-30'), steps(
      'Solve for cosine', raw`$$\sec\theta = \tfrac{2}{\sqrt3}$$ $$\cos\theta = \tfrac{\sqrt3}{2}$$`,
      'Find the angles', raw`30° and $-30°$`)),
    q(raw`Express the following only in terms of $\sin x$ in simplest form: $$\frac{\sec x\sin x}{\tan x + \cot x}$$`, trig('(sin(x))^2', 'trig without fractions'), steps(
      'Simplify the top', raw`$$\sec x\sin x = \frac{\sin x}{\cos x}$$`,
      'Simplify the bottom', raw`$$\frac{\sin x}{\cos x} + \frac{\cos x}{\sin x} = \frac{1}{\sin x\cos x}$$`,
      'Divide', raw`$$\frac{\sin x}{\cos x} \cdot \sin x\cos x = \sin^2 x$$`)),
    q(raw`Find all values of $\theta$ for which $-180° \le \theta \le 180°$ and $$2\sin\theta - 2\cos\theta = 1 - 2\sin 2\theta$$`, values('30', '150', '120', '-120'), steps(
      'Use the double angle', raw`$$4\sin\theta\cos\theta + 2\sin\theta - 2\cos\theta - 1 = 0$$`,
      'Factor by grouping', raw`$$2\sin\theta(2\cos\theta + 1) - (2\cos\theta + 1) = 0$$ $$(2\sin\theta - 1)(2\cos\theta + 1) = 0$$`,
      'Solve each part', raw`$\sin\theta = \frac12$ at 30° and 150°. $\cos\theta = -\frac12$ at 120° and $-120°$.`)),
  ],
  circles: [
    q(raw`Given the circle as marked, find the numerical length of chord $AB$.`, number('11'), steps(
      'Use the two chords', raw`Their parts have the same product: $$x(x + 5) = 2x(x + 1)$$`,
      'Solve', raw`$x$ isn't 0, so divide by it: $$x + 5 = 2x + 2$$ $$x = 3$$`,
      'Find AB', raw`$$3 + 8 = 11$$`), { figure: 'o5-2006-3' }),
    q(raw`The circles are tangent and have radii of 8 and 5. Tangent $AC$ passes through the center $D$ of the larger circle and is tangent to the smaller circle at $C$. Find the length of segment $AB$, where $B$ is the center of the smaller circle.`, expression('5√17', { form: 'simplest' }), steps(
      'Find DC', raw`$DB = 8 + 5 = 13$, and $BC = 5$ meets the tangent at a right angle: $$DC = \sqrt{13^2 - 5^2} = 12$$`,
      'Use triangle ACB', raw`$AC = 8 + 12 = 20$: $$AB = \sqrt{20^2 + 5^2} = \sqrt{425} = 5\sqrt{17}$$`), { figure: 'o5-2006-4' }),
    q(raw`The radii of the three concentric circles are 6, 12 and 18. Tangent segments $BC$ and $AD$ have points of tangency which are collinear with the circles' center. Find the length of segment $DC$ in simplest and exact form.`, expression('6√(9-2√15)'), steps(
      'Find half of each segment', raw`$BC$ touches the circle of radius 6 and ends on the one of radius 12: $$\sqrt{12^2 - 6^2} = 6\sqrt3$$ $AD$ touches the circle of radius 12 and ends on the one of radius 18: $$\sqrt{18^2 - 12^2} = 6\sqrt5$$`,
      'Draw a right triangle', raw`The segments are parallel and $12 - 6 = 6$ apart. $D$ is $6\sqrt5 - 6\sqrt3$ farther out than $C$.`,
      'Solve', raw`$$DC^2 = 36 + 36(\sqrt5 - \sqrt3)^2$$ $$= 36(1 + 8 - 2\sqrt{15})$$ $$DC = 6\sqrt{9 - 2\sqrt{15}}$$`), { figure: 'o5-2006-5' }),
  ],
  conics: [
    q(raw`Find the endpoints of the major axis of the ellipse $x^2 + 4y^2 = 16$.`, points([['4', '0'], ['-4', '0']]), steps(
      'Divide by 16', raw`$$\frac{x^2}{16} + \frac{y^2}{4} = 1$$`,
      'Find the ends', raw`$a = 4$, along the $x$-axis: $(4, 0)$ and $(-4, 0)$.`)),
    q(raw`The center of an ellipse is $(-2, 5)$. The ellipse is tangent to both axes. Find the equation of the ellipse in the form $$Ax^2 + By^2 + Cx + Dy + E = 0$$`, equation('25x^2+4y^2+100x-40y+100=0'), steps(
      'Find the half axes', raw`The center is 2 from the $y$-axis and 5 from the $x$-axis: $$\frac{(x + 2)^2}{4} + \frac{(y - 5)^2}{25} = 1$$`,
      'Multiply it out', raw`$$25(x + 2)^2 + 4(y - 5)^2 = 100$$ $$\begin{aligned} 25x^2 + 4y^2 + 100x& \\ - 40y + 100 &= 0 \end{aligned}$$`)),
    q(raw`Find the equation of the locus of points which are the same distance from the point $(9, 5)$ as they are from the line $x = -1$.`, equation('(y-5)^2=20(x-4)'), steps(
      'Name the shape', raw`It is a parabola with its focus at $(9, 5)$ and its directrix at $x = -1$.`,
      'Find the vertex and p', raw`The vertex is halfway between them, $(4, 5)$, and $p = 5$.`,
      'Write the equation', raw`It opens to the right: $$(y - 5)^2 = 20(x - 4)$$`)),
  ],
  statistics: [
    q(raw`If the following fractions were arranged in descending order, which would be the first and which would be the last? $$\tfrac{23}{31}, \ \tfrac{35}{49}, \ \tfrac{47}{63}, \ \tfrac{51}{69}, \ \tfrac{63}{89}$$ Write your answer as (first, last).`, pair('47/63', '63/89'), steps(
      'Change them to decimals', raw`$$\begin{aligned} \tfrac{23}{31} &\approx .7419 & \tfrac{35}{49} &\approx .7143 \\ \tfrac{47}{63} &\approx .7460 & \tfrac{51}{69} &\approx .7391 \\ \tfrac{63}{89} &\approx .7079 \end{aligned}$$`,
      'Find the ends', raw`Descending order starts with the largest, $\frac{47}{63}$, and ends with the smallest, $\frac{63}{89}$.`)),
    q(raw`The mean of a set of 5 numbers is 12. Four numbers of the set are 9, 12, 14 and 11. Find the mean of the mode and the median of the set.`, number('13'), steps(
      'Find the fifth number', raw`$$5(12) - (9 + 12 + 14 + 11) = 14$$`,
      'Find the mode and median', raw`In order, they are 9, 11, 12, 14, 14. The mode is 14 and the median is 12.`,
      'Find their mean', raw`$$\frac{14 + 12}{2} = 13$$`)),
    q(raw`In a dart game the following numbers of points were hit the given number of times: 8 points 12 times, 12 points 15 times, 20 points 16 times, and 15 points 9 times. If the mean is rounded to the nearest whole number, find the sum of the mean, median, and mode of the number of points.`, number('46'), steps(
      'Find the mean', raw`There are 52 hits: $$96 + 180 + 320 + 135 = 731$$ $$731 \div 52 \approx 14.06$$ That rounds to 14.`,
      'Find the median', raw`The middle hits are the 26th and 27th. Hits 13 to 27 are all 12 points, so the median is 12.`,
      'Find the mode', raw`20 points was hit the most times.`,
      'Add', raw`$$14 + 12 + 20 = 46$$`),
    review('answer', raw`The key says 47.`, raw`The answer is 46.`, raw`The mean is $731 \div 52 \approx 14.06$, which rounds to 14, not 15. The median is 12 and the mode is 20, so the sum is 46.`)),
  ],
});
