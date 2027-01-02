// February 1997, Meet 4. See `older` in helpers.js.
import { raw, number, degrees, expression, pair, equation, equations, steps, q, review, older4 } from './helpers.js';

export default older4('1997-02', 'February 1997', {
  literal: [
    q(raw`A group of teachers are surveyed about church attendance and playing golf. 15 attend church and play golf. 20 play golf but do not attend church. 3 attend church but do not play golf. 5 do not attend church and do not play golf. To the nearest 10th of a percent, what percent of the teachers attend church?`, number('41.9', { units: ['%', 'percent'], show: '41.9%' }), steps(
      'Count', raw`$15 + 3 = 18$ attend church. In all there are $15 + 20 + 3 + 5 = 43$.`,
      'Divide', raw`$$18 \div 43 \approx 0.419$$ That is 41.9%.`)),
    q(raw`What is the units digit of $47^{34}$ when multiplied out?`, number('9'), steps(
      'Find the pattern', raw`Powers of 7 end in 7, 9, 3, 1, and repeat every 4.`,
      'Use the exponent', raw`34 leaves 2 when divided by 4, so it ends like $7^2 = 49$: in 9.`)),
    q(raw`If $5n = \frac72(a + p)$ and $\frac13(p - a) = 2(n - 1)$, find $a$ in terms of $n$. Express the answer in simplest form.`, expression('(21 - 16n)/7'), steps(
      'Get a + p and p − a', raw`$$a + p = \tfrac{10}{7}n$$ $$p - a = 6n - 6$$`,
      'Subtract', raw`$$2a = \tfrac{10}{7}n - 6n + 6$$ $$2a = -\tfrac{32}{7}n + 6$$`,
      'Divide by 2', raw`$$a = -\tfrac{16}{7}n + 3 = \frac{21 - 16n}{7}$$`)),
  ],
  logs: [
    q(raw`If $\log_8 2 = k$, what does $\log_2 8$ equal in terms of $k$?`, expression('1/k'), steps(
      'Swap the base and the number', raw`Swapping them flips the log: $$\log_2 8 = \frac{1}{\log_8 2} = \frac1k$$`)),
    q(raw`If $\log\sqrt[3]{x^2} = 0.2738$, determine the value of $\log\left(x\sqrt[3]{x^2}\right)$.`, number('0.6845'), steps(
      'Find log x', raw`$$\tfrac23\log x = 0.2738$$ $$\log x = 0.4107$$`,
      'Add the logs', raw`$$0.4107 + 0.2738 = 0.6845$$`)),
    q(raw`Solve for $x$: $$\log_{27} x + \log_3\frac1x = \frac43$$`, number('1/9'), steps(
      'Use base 3', raw`Let $u = \log_3 x$. Then $\log_{27} x = \frac u3$ and $\log_3\frac1x = -u$.`,
      'Solve', raw`$$\tfrac u3 - u = \tfrac43$$ $$-\tfrac23u = \tfrac43$$ $$u = -2$$`,
      'Go back to x', raw`$$x = 3^{-2} = \tfrac19$$`)),
  ],
  coordinate: [
    q(raw`Three vertices of rectangle $ABCD$ have coordinates $A(0, 3)$, $B(9, 0)$ and $C(0, -27)$. Find the coordinates of $D$.`, pair('-9', '-24'), steps(
      'Go across from B', raw`In a rectangle, $D = A + C - B$: $$(0 + 0 - 9, 3 - 27 - 0) = (-9, -24)$$`)),
    q(raw`A circle has its center at $(2, 3)$. A tangent line is drawn to the circle intersecting it at $(-1, 4)$. Find the equation of the tangent line. Leave your answer in simplest $y = mx + b$ form.`, equation('y = 3x + 7'), steps(
      'Find the slope of the radius', raw`$$\frac{4 - 3}{-1 - 2} = -\frac13$$`,
      'Flip it and switch the sign', raw`A tangent is perpendicular to the radius, so its slope is 3.`,
      'Write the line', raw`At $(-1, 4)$: $4 = -3 + b$, so $b = 7$. $$y = 3x + 7$$`)),
    q(raw`Find the equations of the lines passing through $(2, -16)$ whose slope is 2 times the $x$-intercept. Write your answers in $y = mx + b$ form.`, equations('y = 8x - 32', 'y = -4x - 8'), steps(
      'Write an equation', raw`Let the $x$-intercept be $p$. The slope is $2p$: $$-16 = 2p(2 - p)$$`,
      'Solve', raw`$$p^2 - 2p - 8 = 0$$ $$(p - 4)(p + 2) = 0$$`,
      'Write each line', raw`$p = 4$: $y = 8(x - 4)$, which is $y = 8x - 32$. $p = -2$: $y = -4(x + 2)$, which is $y = -4x - 8$.`)),
  ],
  functions: [
    q(raw`If $f(x) = 3x^2 - 2x + 5$ and $f(1) = 6$, find $f(x + 1)$ in simplest form.`, expression('3x^2 + 4x + 6', { form: 'expanded' }), steps(
      'Put in x + 1', raw`$$3(x + 1)^2 - 2(x + 1) + 5$$`,
      'Multiply it out', raw`$$3x^2 + 6x + 3 - 2x - 2 + 5$$ $$= 3x^2 + 4x + 6$$`),
    review('answer', raw`The key says 6.`, raw`The answer is $3x^2 + 4x + 6$.`, raw`6 is $f(1)$, which the problem already gives. It asks for $f(x + 1)$. The key may have lost the start of its answer.`)),
    q(raw`If $f(x) = x^2 - 3x + 7$ and $$f(2x + h) = 4x^2 - 26x + 47$$ find $h$.`, number('-5'), steps(
      'Put in 2x + h', raw`$$(2x + h)^2 - 3(2x + h) + 7$$ The $x$ term is $(4h - 6)x$.`,
      'Compare the x terms', raw`$$4h - 6 = -26$$ $$h = -5$$`,
      'Check the last number', raw`$$h^2 - 3h + 7 = 25 + 15 + 7 = 47$$`)),
    q(raw`Find the equations of all asymptotes of the function $f$, if $$f(x) = \frac{x^3 + 2x^2 - 36x - 72}{2x^3 + 5x^2 - 42x}$$`, equations('x = 0', 'x = 7/2', 'y = 1/2'), steps(
      'Factor', raw`$$\frac{(x + 2)(x - 6)(x + 6)}{x(2x - 7)(x + 6)}$$ $x + 6$ cancels, so it makes a hole and not an asymptote.`,
      'Find the vertical ones', raw`The bottom is still 0 at $x = 0$ and $x = \frac72$.`,
      'Find the horizontal one', raw`For large $x$, the $x^3$ terms take over: $y = \frac12$.`)),
  ],
  'trig-mechanics': [
    q(raw`If $A = -\frac{13}{6}\pi$ radians and $B = \frac25\pi$ radians, express $A + B$ in degrees.`, degrees('-318'), steps(
      'Change each to degrees', raw`$\pi$ radians is 180°: $$-\tfrac{13}{6}(180) = -390$$ $$\tfrac25(180) = 72$$`,
      'Add', raw`$$-390 + 72 = -318$$`)),
    q(raw`The perimeter of a parallelogram is 30 cm. Find the area of the parallelogram to the nearest 100th square cm, if the longest side is 10 cm and the smallest angle is 40 degrees.`, number('32.14'), steps(
      'Find the other side', raw`$$15 - 10 = 5$$`,
      'Use sine for the height', raw`$$10 \cdot 5\sin 40° \approx 32.14$$`)),
    q(raw`A bench saw rotates at 2400 RPM. If the blade is 8 inches in diameter, find its cutting speed in feet per second. Express the answer to the nearest 10th.`, number('83.8', { units: ['feet per second', 'ft/sec', 'ft/s'] }), steps(
      'Find the turns each second', raw`$$2400 \div 60 = 40$$`,
      'Find the distance in one turn', raw`The edge goes $8\pi$ inches, which is $\frac{2\pi}{3}$ feet.`,
      'Multiply', raw`$$40 \cdot \frac{2\pi}{3} \approx 83.8$$`)),
  ],
});
