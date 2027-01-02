// February 1995, Meet 4. See `older` in helpers.js.
import { raw, number, expression, interval, pair, equation, values, steps, q, older4 } from './helpers.js';

export default older4('1995-02', 'February 1995', {
  literal: [
    q(raw`A single elimination softball tournament is to be played by 16 teams. Two umpires are to be hired for each game. The homeplate umpire is to be paid \$20 per game, while the umpire for the bases is to be paid \$15 per game. How much money should be allotted for the umpires for all the games?`, number('525', { units: ['dollars'], show: '$525' }), steps(
      'Count the games', raw`Each game knocks out one team. 15 teams must be knocked out, so there are 15 games.`,
      'Multiply', raw`$$15(20 + 15) = 525$$`)),
    q(raw`Solve for $a$ in terms of $b$ in the equation $$\frac{a^2}{2ax + bx} = \frac{-b}{x}$$ where $a$, $b$ and $x$ are not equal to zero.`, expression('-b'), steps(
      'Take x out of the bottom', raw`$$\frac{a^2}{x(2a + b)} = \frac{-b}{x}$$ Multiply both sides by $x(2a + b)$: $$a^2 = -b(2a + b)$$`,
      'Solve', raw`$$a^2 + 2ab + b^2 = 0$$ $$(a + b)^2 = 0$$ $$a = -b$$`)),
    q(raw`Solve the following equation for the numerical value of $x$: $$\frac{-rx^2 + 4r - sx^2 + 4s}{rx - 2r + sx - 2s} = 1$$`, number('-3'), steps(
      'Factor by grouping', raw`$$\frac{(r + s)(4 - x^2)}{(r + s)(x - 2)}$$`,
      'Cancel', raw`$4 - x^2 = -(x - 2)(x + 2)$, so the fraction is $-(x + 2)$.`,
      'Solve', raw`$$-(x + 2) = 1$$ $$x = -3$$`)),
  ],
  logs: [
    q(raw`Evaluate the expression $$\frac{\log_{64} 8 - \log_7 49}{\log_3\frac13 + \log_2(2^{-4})}$$`, number('3/10'), steps(
      'Find each log', raw`$\log_{64} 8 = \frac12$, $\log_7 49 = 2$, $\log_3\frac13 = -1$ and $\log_2(2^{-4}) = -4$.`,
      'Put them in', raw`$$\frac{\frac12 - 2}{-1 - 4} = \frac{-\frac32}{-5} = \frac{3}{10}$$`)),
    q(raw`The average score $A$ for a group of students who took a test $t$ months after the completion of a course is given by the equation $$A = 80 - \log(t + 1)^{12}$$ Determine how long it would take the average score to fall to 72. Find the answer to the nearest tenth of a month. You need a calculator for this one.`, number('3.6', { units: ['months'] }), steps(
      'Move the power out', raw`$$72 = 80 - 12\log(t + 1)$$ $$\log(t + 1) = \tfrac{8}{12} = \tfrac23$$`,
      'Write it as a power', raw`$$t + 1 = 10^{\frac23} \approx 4.64$$ $$t \approx 3.6$$`)),
    q(raw`Solve for $x$ in terms of $y$, where $y > 0$: $$100^x - 4y(10^x) + 3y^2 = 0$$`, { ...values('log y', 'log(3y)'), log: true, show: 'log y or log(3y)' }, steps(
      'Use u for 10ˣ', raw`$$u^2 - 4yu + 3y^2 = 0$$ $$(u - y)(u - 3y) = 0$$`,
      'Go back to x', raw`$10^x = y$ gives $x = \log y$. $10^x = 3y$ gives $x = \log 3y$.`)),
  ],
  coordinate: [
    q(raw`Find the value of $k$ so that the points $(3, 3)$, $(-12, -22)$ and $(k, 7)$ are on the same line. Express $k$ as a mixed number.`, number('27/5', { show: '5 2/5' }), steps(
      'Find the slope', raw`$$\frac{3 - (-22)}{3 - (-12)} = \frac{25}{15} = \frac53$$`,
      'Go up 4 from (3, 3)', raw`That moves over $4 \div \frac53 = \frac{12}{5}$: $$k = 3 + 2\tfrac25 = 5\tfrac25$$`)),
    q(raw`The line $3x + ky = c$ is parallel to the line $5x + 7y = 15$ and contains the point $(8, -5)$. Find the ordered pair $(k, c)$.`, pair('21/5', '3'), steps(
      'Use the same ratio', raw`$$\frac k3 = \frac75$$ $$k = \tfrac{21}{5}$$`,
      'Put in the point', raw`$$c = 3(8) + \tfrac{21}{5}(-5) = 24 - 21 = 3$$`)),
    q(raw`Triangle $ABC$ with vertices $A(-1, -2)$, $B(2, 5)$ and $C(5, 1)$ is reflected about the $x$-axis and then about the line $y = x$. The new triangle $A'B'C'$ is congruent to triangle $ABC$. Find the equation of the line through $C'$ which is parallel to the line through $A'$ and $B'$. Give the answer in slope-intercept form.`, equation('y = -3/7 x + 32/7'), steps(
      'Move each point', raw`The $x$-axis switches the sign of $y$. Then $y = x$ swaps the two numbers: $(x, y)$ goes to $(-y, x)$. $$A' = (2, -1)$$ $$B' = (-5, 2)$$ $$C' = (-1, 5)$$`,
      'Find the slope', raw`$$\frac{2 - (-1)}{-5 - 2} = -\frac37$$`,
      'Write the line', raw`At $C'$: $5 = \frac37 + b$, so $b = 4\frac47 = \frac{32}{7}$. $$y = -\tfrac37x + \tfrac{32}{7}$$`)),
  ],
  functions: [
    q(raw`Find the value of $k$ such that $f(x) = x^2 + kx + 3$ satisfies $f(-1) = -2$.`, number('6'), steps(
      'Put in −1', raw`$$1 - k + 3 = -2$$ $$k = 6$$`)),
    q(raw`If $g(x) = x^2 - 2x$ and $h \ne 0$, simplify $$\frac{g(-1 + h) - g(-1)}{h}$$`, expression('h - 4'), steps(
      'Find each value', raw`$$g(-1) = 1 + 2 = 3$$ $$g(-1 + h) = 1 - 2h + h^2 + 2 - 2h$$ $$= h^2 - 4h + 3$$`,
      'Subtract and divide', raw`$$\frac{h^2 - 4h}{h} = h - 4$$`)),
    q(raw`If $f(x) = \frac{1}{x - 1}$ and $g(x) = 3x - 2$, find the domain of $h$, if $h(x) = f \circ g^{-1}(x)$.`, interval('x ≠ 1', { show: 'all real numbers except 1' }), steps(
      'Find the inverse of g', raw`$$g^{-1}(x) = \frac{x + 2}{3}$$ It has a value for every $x$.`,
      'Use f', raw`$f$ can't take 1: $$\frac{x + 2}{3} \ne 1$$ $$x \ne 1$$`)),
  ],
  'trig-mechanics': [
    q(raw`A rocket is fired at sea level and climbs at a constant angle of 75° through a distance of 10,000 feet. Approximate its altitude to the nearest foot.`, number('9659', { units: ['feet', 'ft'] }), steps(
      'Use sine', raw`The path is the hypotenuse, and the altitude is across from the 75° angle: $$10000\sin 75° \approx 9659$$`)),
    q(raw`Find the exact value of $h$ in the figure. The marked angles are $m\angle B = 30°$ and $m\angle C = 60°$, and $BC = 100$ in.`, expression('50√3', { form: 'simplest', units: ['in.', 'in', 'inches'] }), steps(
      'Find AC', raw`The 60° angle is outside triangle $ABC$, so $\angle BAC = 60 - 30 = 30°$. That makes $AC = BC = 100$.`,
      'Find h', raw`$h$ is across from 60° in a right triangle with a hypotenuse of 100: $$100 \cdot \frac{\sqrt3}{2} = 50\sqrt3$$`), { figure: 'o4-1995-4' }),
    q(raw`From a set of railroad tracks running east and west, a curious surveyor wanted to find out how high above the tracks a rock was on a hill near the track. As she faced east, she turned to her left and noted that the angle formed by the tracks and the line of sight to the rock was 72°. She then moved 3000 feet east on the straight tracks, turned to face up the tracks to make a second reading, which was 58°. At this point she also found that the angle of elevation to the rock was 16°. How high above the tracks is the rock, to the nearest foot?`, number('1027', { units: ['feet', 'ft'] }), steps(
      'Find the third angle', raw`The two spots and the rock make a triangle: $$180 - 72 - 58 = 50$$`,
      'Use the law of sines', raw`Let $d$ be the line of sight from the second spot. It is across from 72°: $$d = \frac{3000\sin 72°}{\sin 50°} \approx 3724.5$$`,
      'Use the elevation', raw`The line of sight goes up at 16°: $$3724.5\sin 16° \approx 1027$$`)),
  ],
});
