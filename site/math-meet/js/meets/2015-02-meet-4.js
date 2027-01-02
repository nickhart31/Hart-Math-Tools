// February 2015, Meet 4. See `older` in helpers.js.
import { raw, number, degrees, expression, pair, equation, values, all, steps, q, older4 } from './helpers.js';

export default older4('2015-02', 'February 2015', {
  literal: [
    q(raw`If none of the variables in the equation $A - P = \frac{AB}{C}$ are equal to zero, solve for $A$ as a single fraction in simplest form.`, expression('cp/(c - b)', { show: 'CP/(C - B)' }), steps(
      'Multiply by C', raw`$$AC - CP = AB$$`,
      'Get the A terms together', raw`$$A(C - B) = CP$$ $$A = \frac{CP}{C - B}$$`)),
    q(raw`Find the remainder when the product $342(130)(234)$ is divided by 7.`, number('2'), steps(
      'Find each remainder', raw`342 leaves 6, 130 leaves 4 and 234 leaves 3.`,
      'Multiply the remainders', raw`$$6 \cdot 4 \cdot 3 = 72$$ 72 leaves 2.`)),
    q(raw`The surface area of a cylinder is $A = 2\pi r^2 + 2\pi rh$. Solve the equation for the radius $r$. Express your answer as a single fraction in simplest form.`, expression('(-πh + √(π^2h^2 + 2πa))/(2π)', { show: '(-πh + √(π²h² + 2πA))/(2π)' }), steps(
      'Write it as a quadratic', raw`$$2\pi r^2 + 2\pi hr - A = 0$$`,
      'Use the quadratic formula', raw`$$r = \frac{-2\pi h \pm \sqrt{4\pi^2h^2 + 8\pi A}}{4\pi}$$`,
      'Simplify', raw`A radius is positive, so use the plus sign, and divide by 2: $$r = \frac{-\pi h + \sqrt{\pi^2h^2 + 2\pi A}}{2\pi}$$`)),
  ],
  logs: [
    q(raw`If $6\log_x x = 2n$, solve for $n$.`, number('3'), steps(
      'Find the log', raw`$\log_x x = 1$: $$6 = 2n$$ $$n = 3$$`)),
    q(raw`Solve for $x$ if $$\log_6(x - 2) + \log_6(x + 3) = 2$$`, number('6'), steps(
      'Write one log', raw`$$(x - 2)(x + 3) = 36$$`,
      'Solve', raw`$$x^2 + x - 42 = 0$$ $$(x - 6)(x + 7) = 0$$`,
      'Check', raw`$x = -7$ makes $x - 2$ negative, so it fails. At 6: $4 \cdot 9 = 36$.`)),
    q(raw`$\log A = 2x + 1$ and $\log B = 2x - 1$. Find all values of $x$ such that $$\log_B A - \log_A B = \frac AB$$`, values('(1 + √2501)/100', '(1 - √2501)/100'), steps(
      'Write each side with x', raw`$\log\frac AB = 2$, so $\frac AB = 100$. And $\log_B A = \frac{2x + 1}{2x - 1}$: $$\frac{2x + 1}{2x - 1} - \frac{2x - 1}{2x + 1} = 100$$`,
      'Use one fraction', raw`$$\frac{8x}{4x^2 - 1} = 100$$ $$100x^2 - 2x - 25 = 0$$`,
      'Use the quadratic formula', raw`$$x = \frac{2 \pm \sqrt{10004}}{200} = \frac{1 \pm \sqrt{2501}}{100}$$`)),
  ],
  coordinate: [
    q(raw`If $(6, 9)$ and $(10, 3)$ are the coordinates of two opposite vertices of a square, what is the equation of the line that contains the other diagonal? State your answer in the form $y = mx + b$.`, equation('y = 2/3 x + 2/3'), steps(
      'Use the diagonals', raw`The diagonals of a square cut each other in half at a right angle. The midpoint is $(8, 6)$.`,
      'Find the slope', raw`The first one has a slope of $-\frac32$, so the other has a slope of $\frac23$.`,
      'Write the line', raw`$$6 = \tfrac23(8) + b$$ $$b = \tfrac23$$ $$y = \tfrac23x + \tfrac23$$`)),
    q(raw`Consider line $L$ which contains the points $(-3, 8)$ and $(6, -4)$. What is the length of the hypotenuse of the right triangle formed by $L$, the $x$-axis, and the $y$-axis?`, number('5'), steps(
      'Write the line', raw`The slope is $\frac{-12}{9} = -\frac43$, and the line is $y = -\frac43x + 4$.`,
      'Find the legs', raw`It crosses the axes at $(0, 4)$ and $(3, 0)$. Legs of 3 and 4 make a hypotenuse of 5.`)),
    q(raw`$A(0, 0)$, $B(2, 6)$, and $C(4, -2)$ are the coordinates of triangle $ABC$. Find the point $(x, y)$ which is the intersection of the median to side $AB$ and the perpendicular bisector of side $BC$.`, pair('41/23', '39/23'), steps(
      'Write the median', raw`It goes from $C$ to the midpoint of $AB$, $(1, 3)$. The slope is $-\frac53$: $$5x + 3y = 14$$`,
      'Write the bisector', raw`The midpoint of $BC$ is $(3, 2)$. $BC$ has a slope of $-4$, so the new slope is $\frac14$: $$x - 4y = -5$$`,
      'Find where they meet', raw`Put $x = 4y - 5$ in the first: $$23y = 39$$ $$y = \tfrac{39}{23} \qquad x = \tfrac{41}{23}$$`)),
  ],
  functions: [
    q(raw`Let $f(x) = 5x + 3$ and $g(x) = 7 - 2x$. Find $$\frac{f(x) - g(x)}{f(g(x))}$$ Express your answer as a single fraction in simplest form.`, expression('(7x - 4)/(38 - 10x)'), steps(
      'Find the top', raw`$$5x + 3 - 7 + 2x = 7x - 4$$`,
      'Find the bottom', raw`$$5(7 - 2x) + 3 = 38 - 10x$$`,
      'Divide', raw`$$\frac{7x - 4}{38 - 10x}$$`)),
    q(raw`If $f(x) = 5x + 2$ and $g(x) = x^2 - 1$, then find all values of $x$ such that $$f \circ g(x) + g \circ f(x) = 10$$`, all('1/3', '-1'), steps(
      'Write each part', raw`$$f(g(x)) = 5x^2 - 3$$ $$g(f(x)) = 25x^2 + 20x + 3$$`,
      'Solve', raw`$$30x^2 + 20x = 10$$ $$3x^2 + 2x - 1 = 0$$ $$(3x - 1)(x + 1) = 0$$`)),
    q(raw`Suppose that $f(x)$ is a linear function such that $$3f(x) + 2f(1 - x) = 2x + 9$$ for every real number $x$. What is the value of $f(2)$?`, number('5'), steps(
      'Use x = 2 and x = −1', raw`$1 - 2 = -1$, so these two go together: $$3f(2) + 2f(-1) = 13$$ $$3f(-1) + 2f(2) = 7$$`,
      'Lose f(−1)', raw`Take 3 times the first minus 2 times the second: $$5f(2) = 39 - 14 = 25$$ $$f(2) = 5$$`)),
  ],
  'trig-mechanics': [
    q(raw`The legs of a right triangle are 2 and $\sqrt5$ units long. Let $\alpha$ be the smallest angle of the triangle. To the nearest degree, what is the measure of $\alpha$?`, degrees('42'), steps(
      'Use tangent', raw`The smallest angle is across from the shortest side, 2: $$\tan\alpha = \frac{2}{\sqrt5}$$ $$\alpha \approx 42°$$`)),
    q(raw`Two ladders, one twice as long as the other and each having one end resting on the floor, have their opposite ends reaching the same vertical height along a wall. The shorter ladder makes a 60 degree angle with the floor. What angle (to the nearest degree) does the longer ladder make with the floor?`, degrees('26'), steps(
      'Find the height', raw`Let the shorter ladder be 1. The height is $\sin 60° \approx 0.8660$.`,
      'Use the longer one', raw`$$\sin\theta = \frac{0.8660}{2}$$ $$\theta \approx 26°$$`)),
    q(raw`From the top of a building, the angle of elevation to the top of the building next to it is 23°46′. The angle of depression to the base of the building is 54°27′. If the taller building is 60 feet high, what is the distance between the buildings? Give your answer correct to 4 decimal places.`, number('32.6136', { units: ['feet', 'ft'] }), steps(
      'Split the taller building', raw`Let $d$ be the distance. The part above is $d\tan 23°46'$ and the part below is $d\tan 54°27'$.`,
      'Solve', raw`$$d(0.440355 + 1.399382) = 60$$ $$d \approx 32.6136$$`)),
  ],
});
