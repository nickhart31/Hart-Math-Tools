// February 2006, Meet 4. See `older` in helpers.js.
import { raw, number, expression, interval, pair, equation, steps, q, older4 } from './helpers.js';

export default older4('2006-02', 'February 2006', {
  literal: [
    q(raw`The area formula for a trapezoid is $$A = \tfrac12h(B + b)$$ Solve for $b$. Express your answer as a single fraction in simplest form. Use a capital $B$ and a small $b$ for the two bases.`, expression('(2A - Bh)/h', { cased: true, form: 'fraction' }), steps(
      'Undo the half', raw`$$2A = Bh + bh$$`,
      'Get b alone', raw`$$bh = 2A - Bh$$ $$b = \frac{2A - Bh}{h}$$`)),
    q(raw`If $$(3a - 2b)(x + 2y) = 3ax - 2by + a$$ solve for $a$ in terms of the other variables. Express it in simplest form.`, expression('(2bx + 2by)/(6y - 1)'), steps(
      'Multiply it out', raw`$$3ax + 6ay - 2bx - 4by$$ $$= 3ax - 2by + a$$`,
      'Get the a terms together', raw`$$6ay - a = 2bx + 2by$$`,
      'Divide', raw`$$a = \frac{2bx + 2by}{6y - 1}$$`)),
    q(raw`The sum of the digits of a 3-digit number is 26. The number is multiplied by 7, that number is then multiplied by 11, and finally this result is multiplied by 13. How many times will the digit 9 appear in the final product?`, number('4', { units: ['times'] }), steps(
      'Find the number', raw`26 is one less than $9 + 9 + 9$. So the digits are 9, 9 and 8.`,
      'Multiply', raw`$7 \cdot 11 \cdot 13 = 1001$, and that writes the number twice, such as 998998.`,
      'Count', raw`There are 2 nines each time, so 4.`)),
  ],
  logs: [
    q(raw`Simplify: $$\log_5 625 + \log_3\tfrac{1}{81}$$`, number('0'), steps(
      'Find each log', raw`$5^4 = 625$ and $3^{-4} = \frac{1}{81}$: $$4 - 4 = 0$$`)),
    q(raw`Solve for $x$: $$\log_7(x + 1) + \log_7(x - 5) = 1$$`, number('6'), steps(
      'Write one log', raw`$$(x + 1)(x - 5) = 7$$`,
      'Solve', raw`$$x^2 - 4x - 12 = 0$$ $$(x - 6)(x + 2) = 0$$`,
      'Check', raw`$x = -2$ makes $x + 1$ negative, so it fails. At 6: $\log_7(7 \cdot 1) = 1$.`)),
    q(raw`If $\log_b a = k$ and $c = a^2$, find $\log_b c$ in terms of $k$.`, expression('2k'), steps(
      'Move the power out', raw`$$\log_b a^2 = 2\log_b a = 2k$$`)),
  ],
  coordinate: [
    q(raw`Find the slope of the line which passes through the point $(5, 2)$ and is perpendicular to the line $3x - 5y = -7$.`, number('-5/3'), steps(
      'Find the slope of the line', raw`$$y = \tfrac35x + \tfrac75$$`,
      'Flip it and switch the sign', raw`$$-\tfrac53$$`)),
    q(raw`Three of the vertices of a parallelogram are $(-5, 15)$, $(12, 7)$ and $(-9, -4)$. Find the fourth vertex, which is in the first quadrant.`, pair('16', '26'), steps(
      'Pick the vertex across from it', raw`The farthest one from the first quadrant is $(-9, -4)$. Add the other two and subtract it: $$(-5 + 12 + 9, 15 + 7 + 4) = (16, 26)$$`,
      'Check the others', raw`The other two choices are $(8, -12)$ and $(-26, 4)$, which aren't in the first quadrant.`)),
    q(raw`The triangle $ABC$ has vertices at $A(-6, 2)$, $B(3, 7)$ and $C(8, -4)$. Find the equation of the line containing the median to side $BC$. Express your answer in the form $Ax + By = C$ where $A$, $B$, and $C$ are integers, $A$ is positive, and $A$, $B$, and $C$ are relatively prime.`, equation('x + 23y = 40', 'standard'), steps(
      'Find the midpoint of BC', raw`$$\left(\tfrac{11}{2}, \tfrac32\right)$$`,
      'Find the slope from A', raw`$$\frac{\frac32 - 2}{\frac{11}{2} + 6} = \frac{-\frac12}{\frac{23}{2}} = -\frac{1}{23}$$`,
      'Write the line', raw`A slope of $-\frac{1}{23}$ means $x + 23y$ stays the same. At $A$ it is $-6 + 46 = 40$. $$x + 23y = 40$$`)),
  ],
  functions: [
    q(raw`Find the range of the function $f$ if $f(x) = x^2 + 9$.`, interval('y ≥ 9'), steps(
      'Find the smallest value', raw`$x^2$ is at least 0, so $f(x)$ is at least 9, and it grows without end: $y \ge 9$.`)),
    q(raw`If $f(x) = \frac{x - 3}{x + 2}$ and $g(x) = \frac{x + 2}{x - 3}$, find the value of $x$ such that $g \circ f(x) = 0$.`, number('-1/3'), steps(
      'Find when g is 0', raw`The top is 0 when its input is $-2$. So $f(x) = -2$.`,
      'Solve', raw`$$x - 3 = -2x - 4$$ $$x = -\tfrac13$$`)),
    q(raw`$M$, $N$, and $P$ are functions defined by ordered pairs. $$\begin{aligned} M&: (3, 5), (5, 4), (7, -3), (8, 2) \\ N&: (7, 3), (6, 7), (9, 5), (8, 4) \\ P&: (5, 9), (8, 3), (4, -3), (6, 5) \end{aligned}$$ Find the value of the expression: $$\begin{aligned} &P \circ M \circ P(6) + P \circ M \circ N(7) \\ &- M \circ N \circ N(6) + M \circ N \circ P(5) \end{aligned}$$`, number('5'), steps(
      'The first one', raw`$P(6) = 5$, $M(5) = 4$, $P(4) = -3$`,
      'The second one', raw`$N(7) = 3$, $M(3) = 5$, $P(5) = 9$`,
      'The third one', raw`$N(6) = 7$, $N(7) = 3$, $M(3) = 5$`,
      'The fourth one', raw`$P(5) = 9$, $N(9) = 5$, $M(5) = 4$`,
      'Put them together', raw`$$-3 + 9 - 5 + 4 = 5$$`)),
  ],
  'trig-mechanics': [
    q(raw`A tree casts a shadow 86 feet long when the angle of elevation to the sun is 27°. How tall is the tree? Give the answer to the nearest tenth of a foot.`, number('43.8', { units: ['feet', 'ft'] }), steps(
      'Use tangent', raw`$$86\tan 27° \approx 43.8$$`)),
    q(raw`From a window 55 feet above the ground level in the Sheraton Motel, the angle of depression to the base of the Hirsh Building is 37°. The angle of elevation from this window to the top of the Hirsh Building is 63°. To the nearest tenth of a foot, how tall is the Hirsh Building?`, number('198.2', { units: ['feet', 'ft'] }), steps(
      'Find the distance across', raw`$$\frac{55}{\tan 37°} \approx 72.99$$`,
      'Find the part above the window', raw`$$72.99\tan 63° \approx 143.2$$`,
      'Add', raw`$$55 + 143.2 = 198.2$$`)),
    q(raw`In the 3-dimensional figure, $AC = 56$, $CP = 38$, $BC = 82$, $m\angle APB = 110°$, $\overline{PC} \perp \overline{AP}$ and $\overline{CP} \perp \overline{PB}$. To the nearest 100th, determine the length of segment $AB$.`, number('94.96'), steps(
      'Use the right triangles', raw`$$AP^2 = 56^2 - 38^2 = 1692$$ $$PB^2 = 82^2 - 38^2 = 5280$$`,
      'Use the law of cosines', raw`$$AB^2 = 1692 + 5280 - 2\sqrt{1692 \cdot 5280}\cos 110°$$ $$\approx 9016.6$$`,
      'Take the root', raw`$$AB \approx 94.96$$`), { figure: 'o4-2006-5' }),
  ],
});
