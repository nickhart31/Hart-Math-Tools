// February 1996, Meet 4. See `older` in helpers.js.
import { raw, number, expression, pair, equation, all, steps, q, older4 } from './helpers.js';

export default older4('1996-02', 'February 1996', {
  literal: [
    q(raw`For every 2 degrees rise in temperature, the volume of a certain gas expands 3 cc. If the volume of the gas is 36 cc when the temperature is 42 degrees, what was the volume of the gas when the temperature was 20 degrees?`, number('3', { units: ['cc'] }), steps(
      'Find the change', raw`The temperature is $42 - 20 = 22$ degrees less. That is 11 steps of 2 degrees: $$11(3) = 33$$`,
      'Subtract', raw`$$36 - 33 = 3$$`)),
    q(raw`Solve for $y$: $$y(a - 7) + 2a\left(\tfrac y2 + a\right) = 16$$`, expression('(16 - 2a^2)/(2a - 7)'), steps(
      'Multiply it out', raw`$$ay - 7y + ay + 2a^2 = 16$$`,
      'Collect the y terms', raw`$$y(2a - 7) = 16 - 2a^2$$`,
      'Divide', raw`$$y = \frac{16 - 2a^2}{2a - 7}$$`)),
    q(raw`Given the map, how many different ways are there of traveling from $A$ to $B$, if a person never travels westerly or southerly?`, number('20', { units: ['ways'] }), steps(
      'See what each trip is', raw`Every trip has 3 blocks east and 3 blocks north, in some order.`,
      'Count the orders', raw`Pick which 3 of the 6 blocks go east: $$\tbinom63 = 20$$`), { figure: 'o4-1996-map' }),
  ],
  logs: [
    q(raw`Find $x$ if $\log_x\frac18 = -\frac34$.`, number('16'), steps(
      'Write it as a power', raw`$$x^{-\frac34} = \tfrac18$$ $$x^{\frac34} = 8$$`,
      'Undo the power', raw`$$x = 8^{\frac43} = 2^4 = 16$$`)),
    q(raw`If $6^x = 600$, find $x$ to the nearest 1000th. You need a calculator for this one.`, number('3.570'), steps(
      'Use logs', raw`$$x = \frac{\log 600}{\log 6}$$`,
      'Divide', raw`$$\frac{2.77815}{0.77815} \approx 3.570$$`)),
    q(raw`If $$\log_2 x + \log_4 x - \log_8 x = 7$$ solve for $x$.`, number('64'), steps(
      'Use base 2', raw`Let $u = \log_2 x$. Then $\log_4 x = \frac u2$ and $\log_8 x = \frac u3$.`,
      'Solve', raw`$$u + \tfrac u2 - \tfrac u3 = 7$$ $$\tfrac76u = 7$$ $$u = 6$$`,
      'Go back to x', raw`$$x = 2^6 = 64$$`)),
  ],
  coordinate: [
    q(raw`Determine the equation of the vertical line which intersects the line $y = \frac23x - 6$ at the point $(a, a)$.`, equation('x = -18'), steps(
      'Find a', raw`$$a = \tfrac23a - 6$$ $$\tfrac13a = -6$$ $$a = -18$$`,
      'Write the line', raw`A vertical line has the same $x$ everywhere: $x = -18$.`)),
    q(raw`Find the value of $k$ so that $kx - 3y = 10$ contains the point of intersection of the diagonals of the parallelogram $ABCD$ determined by $A(-9, -4)$, $B(-4, -3)$, $C(-1, 8)$ and $D(-6, 7)$.`, number('-16/5'), steps(
      'Find where the diagonals meet', raw`They cut each other in half, so use the midpoint of $AC$: $$\left(\tfrac{-10}{2}, \tfrac42\right) = (-5, 2)$$`,
      'Put it in the line', raw`$$-5k - 6 = 10$$ $$k = -\tfrac{16}{5}$$`)),
    q(raw`Quadrilateral $ABCD$ is a rhombus with $A$ having coordinates $(-4, -2)$ and $C$ having coordinates $(2, 2)$. If side $AD$ is contained in the line $y = -8x - 34$, find the coordinates of $D$.`, pair('-5', '6'), steps(
      'Use the diagonals', raw`The diagonals of a rhombus cut each other in half at a right angle. So $D$ is on the perpendicular bisector of $AC$.`,
      'Write that line', raw`The midpoint of $AC$ is $(-1, 0)$ and its slope is $\frac23$, so the line is $$y = -\tfrac32(x + 1)$$`,
      'Find where the lines meet', raw`$$-\tfrac32x - \tfrac32 = -8x - 34$$ $$\tfrac{13}{2}x = -\tfrac{65}{2}$$ $$x = -5 \qquad y = 6$$`)),
  ],
  functions: [
    q(raw`If $f(x) = x^2 - 4x$ and $g(x) = x - 1$, find the zeros of $f(g(x))$.`, all('1', '5'), steps(
      'Find the zeros of f', raw`$$x(x - 4) = 0$$ They are 0 and 4.`,
      'Find when g gives them', raw`$x - 1 = 0$ gives 1. $x - 1 = 4$ gives 5.`)),
    q(raw`From the general form $f(x) = ax^2 + bx + c$, find the ordered triple $(a, b, c)$ of the quadratic function whose graph contains the points $(1, 4)$, $(-1, 14)$ and $(0, 6)$.`, pair('3', '-5', '6'), steps(
      'Use (0, 6)', raw`$$c = 6$$`,
      'Use the other two', raw`$$a + b + 6 = 4$$ $$a - b + 6 = 14$$`,
      'Solve', raw`Add them: $2a + 12 = 18$, so $a = 3$. Then $b = -5$.`)),
    q(raw`Find the inverse function for the part of $f(x) = x^2 - 2x - 1$ where $f(x)$ is increasing as $x$ increases.`, expression('√(x + 2) + 1'), steps(
      'Complete the square', raw`$$f(x) = (x - 1)^2 - 2$$ It is increasing when $x \ge 1$.`,
      'Swap x and y', raw`$$x = (y - 1)^2 - 2$$ $$(y - 1)^2 = x + 2$$`,
      'Solve', raw`$y$ is at least 1, so use the positive root: $$y = \sqrt{x + 2} + 1$$`)),
  ],
  'trig-mechanics': [
    q(raw`In a right triangle, $\tan\varphi = \frac18$. Find $\cos\varphi$ in simplest radical form.`, expression('8√65/65', { form: 'simplest' }), steps(
      'Find the hypotenuse', raw`The legs are 1 and 8: $$\sqrt{1 + 64} = \sqrt{65}$$`,
      'Write cosine', raw`$$\frac{8}{\sqrt{65}} = \frac{8\sqrt{65}}{65}$$`)),
    q(raw`A bug is sitting 6 cm from the center of a lazy Susan. Phil strolls along and gives it a spin. It spins at a rate of $\frac{7\pi}{3}$ radians in 2 sec. Find the exact speed of the bug in cm/min.`, expression('420π', { units: ['cm/min'] }), steps(
      'Find the distance in 2 seconds', raw`An arc is the radius times the angle: $$6 \cdot \frac{7\pi}{3} = 14\pi$$`,
      'Change to minutes', raw`A minute has 30 of these: $$30(14\pi) = 420\pi$$`)),
    q(raw`Two ships in the ocean were sighted straight ahead by the pilot of an airplane. How far apart are the ships, if they are at angles of depression of 11°10′ and 15°40′? The plane is at an altitude of 6300 ft. Give the answer to the nearest 10 ft.`, number('9450', { units: ['ft', 'feet'] }), steps(
      'Find each distance', raw`The distance along the water is the altitude over the tangent: $$\frac{6300}{\tan 11°10'} \approx 31914$$ $$\frac{6300}{\tan 15°40'} \approx 22463$$`,
      'Subtract', raw`$$31914 - 22463 = 9451$$ To the nearest 10 ft, that is 9450.`)),
  ],
});
