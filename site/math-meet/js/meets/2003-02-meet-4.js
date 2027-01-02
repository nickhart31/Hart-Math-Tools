// February 2003, Meet 4. See `older` in helpers.js.
import { raw, number, expression, pair, values, all, steps, q, review, older4 } from './helpers.js';

export default older4('2003-02', 'February 2003', {
  literal: [
    q(raw`Solve for $a$ in terms of $b$: $$\tfrac12(a + b) = -7a + \tfrac b4$$`, expression('-b/30'), steps(
      'Multiply by 4', raw`$$2a + 2b = -28a + b$$`,
      'Solve', raw`$$30a = -b$$ $$a = -\tfrac{b}{30}$$`)),
    q(raw`Find $a + b$ in base 10, if $ab_7 = ba_5$. Here $a$ and $b$ are the digits in the respective bases, and $a \ne 0$, $b \ne 0$.`, number('5'), steps(
      'Write each number out', raw`$$7a + b = 5b + a$$ $$6a = 4b$$ $$3a = 2b$$`,
      'Find the digits', raw`Base 5 digits are less than 5, so $a = 2$ and $b = 3$. Their sum is 5.`)),
    q(raw`Solve for $a$ in terms of $b$: $$4a^2 - b^2 + 24a + 36 = 0$$`, values('-3 + b/2', '-3 - b/2'), steps(
      'Make a square', raw`$$4a^2 + 24a + 36 = b^2$$ $$(2a + 6)^2 = b^2$$`,
      'Take the root', raw`$$2a + 6 = \pm b$$ $$a = -3 \pm \tfrac b2$$`)),
  ],
  logs: [
    q(raw`Simplify $3\log_4 2 - 3\log_2 4$.`, number('-9/2'), steps(
      'Find each log', raw`$\log_4 2 = \frac12$ and $\log_2 4 = 2$.`,
      'Put them in', raw`$$\tfrac32 - 6 = -\tfrac92$$`)),
    q(raw`Solve for $x$: $$(\log x)^2 = \log(x^2)$$`, all('1', '100'), steps(
      'Move the power out', raw`$$(\log x)^2 = 2\log x$$`,
      'Solve', raw`$$\log x(\log x - 2) = 0$$ $\log x = 0$ gives 1. $\log x = 2$ gives 100.`)),
    q(raw`If $\log_a 2 = \log_b 4$, solve for $a$ in terms of $b$.`, expression('√b'), steps(
      'Change each to base 2', raw`$$\frac{1}{\log_2 a} = \frac{2}{\log_2 b}$$`,
      'Solve', raw`$$\log_2 a = \tfrac12\log_2 b$$ $$a = \sqrt b$$`),
    review('answer', raw`The key says $\sqrt6$.`, raw`The answer is $\sqrt b$.`, raw`The question asks for $a$ in terms of $b$. The 6 in the key looks like a $b$ that was typed wrong.`)),
  ],
  coordinate: [
    q(raw`The point $(4, 3)$ is reflected about the $x$-axis to a point $P$. Then $P$ is reflected about the $y$-axis to a point $Q$. What is the sum of the coordinates of $Q$?`, number('-7'), steps(
      'Reflect twice', raw`$P = (4, -3)$ and $Q = (-4, -3)$.`,
      'Add', raw`$$-4 - 3 = -7$$`)),
    q(raw`$\triangle ABC$ has $A(-3, -5)$, $B(13, -1)$ and $C(-9, 19)$. Find the point $(x, y)$ where the perpendicular bisector of side $AB$ intersects side $BC$.`, pair('2', '9'), steps(
      'Write the bisector', raw`The midpoint of $AB$ is $(5, -3)$. $AB$ has a slope of $\frac14$, so the new slope is $-4$: $$y = -4x + 17$$`,
      'Write line BC', raw`The slope is $\frac{20}{-22} = -\frac{10}{11}$: $$10x + 11y = 119$$`,
      'Find where they meet', raw`$$10x + 11(-4x + 17) = 119$$ $$-34x = -68$$ $$x = 2 \qquad y = 9$$`)),
    q(raw`Compute the maximum value of $x + y$ for all positive integer pairs $(x, y)$ that satisfy the equation $15x + 55y = 2000$.`, number('128'), steps(
      'Divide by 5', raw`$$3x + 11y = 400$$`,
      'Use a small y', raw`An $x$ costs 3 and a $y$ costs 11, so the sum is largest with the fewest $y$s. $y = 1$ gives $3x = 389$, which doesn't work. $y = 2$ gives $3x = 378$ and $x = 126$.`,
      'Add', raw`$$126 + 2 = 128$$`)),
  ],
  functions: [
    q(raw`Find the value of $$10f(1)[60f(3) - 40f(-4)] + f(2)$$ if $$f(x) = \begin{cases} x + 3 & \text{if } x < -2 \\ x + 1 & \text{if } -2 \le x \le 2 \\ x - 2 & \text{if } x > 2 \end{cases}$$`, number('2003'), steps(
      'Find each value', raw`$f(1) = 2$, $f(3) = 1$, $f(-4) = -1$ and $f(2) = 3$.`,
      'Put them in', raw`$$10(2)[60 + 40] + 3 = 2003$$`)),
    q(raw`Given $s(x) = x - 1$ and $t(x) = x^2 + 2$, find all values of $a$ so that $s(t(a)) = t(s(a))$.`, number('1'), steps(
      'Write each side', raw`$$s(t(a)) = a^2 + 1$$ $$t(s(a)) = (a - 1)^2 + 2 = a^2 - 2a + 3$$`,
      'Solve', raw`$$1 = -2a + 3$$ $$a = 1$$`)),
    q(raw`Solve for $a$ in terms of any of the other constants $b$, $c$ and $d$, so that the function defined by $$f(x) = \frac{ax + b}{cx + d}$$ is its own inverse. Here $ad - bc \ne 0$, $x$ is a real number, and $x \ne -\frac dc$.`, expression('-d'), steps(
      'Find the inverse', raw`$$x = \frac{ay + b}{cy + d}$$ $$cxy + dx = ay + b$$ $$y = \frac{-dx + b}{cx - a}$$`,
      'Compare it with f', raw`It matches $\frac{ax + b}{cx + d}$ when $a = -d$.`)),
  ],
  'trig-mechanics': [
    q(raw`In the figure, $\tan A = \frac12$ and the area of triangle $ABC$ is 9 square units. Find the unit measure of segment $AB$.`, expression('3√5'), steps(
      'Name the legs', raw`$\tan A = \frac{BC}{AC} = \frac12$, so let $BC = x$ and $AC = 2x$.`,
      'Use the area', raw`$$\tfrac12 \cdot x \cdot 2x = 9$$ $$x = 3$$`,
      'Find the hypotenuse', raw`$$\sqrt{3^2 + 6^2} = 3\sqrt5$$`), { figure: 'o4-2003-3' }),
    q(raw`In one complete stroke, the tip of a bird's wing travels .78 m. The wing is .3 m long. Through what angle does the wing move in one complete stroke? Give the answer to the nearest minute.`, { type: 'angle', value: '148.96902673395' }, steps(
      'Find the angle in radians', raw`An arc is the radius times the angle: $$.78 \div .3 = 2.6$$`,
      'Change to degrees', raw`$$2.6 \cdot \frac{180}{\pi} \approx 148.969°$$ $0.969(60) \approx 58$, so it is 148°58′.`)),
    q(raw`Given: $m\angle A = 100°$, $m\angle C = 60°$, $DC = AD = 6$ units, and $CB = 8$ units. Find the unit measure of $AB$ to the nearest 100th of a unit.`, number('3.09', { units: ['units'] }), steps(
      'Draw DB', raw`In triangle $DCB$: $$DB^2 = 36 + 64 - 2(6)(8)\cos 60° = 52$$`,
      'Use triangle DAB', raw`Let $AB = x$: $$52 = 36 + x^2 - 12x\cos 100°$$ $$x^2 + 2.0838x - 16 = 0$$`,
      'Use the quadratic formula', raw`The positive answer is $x \approx 3.09$.`), { figure: 'o4-2003-5' }),
  ],
});
