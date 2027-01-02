// January 2013, Meet 4. See `older` in helpers.js.
import { raw, number, expression, pair, all, steps, q, older4 } from './helpers.js';

export default older4('2013-01', 'January 2013', {
  literal: [
    q(raw`Solve $L = a + (n - 1)d$ for $n$. Express your answer as a single fraction in simplest form.`, expression('(l - a + d)/d', { show: '(L - a + d)/d', form: 'fraction' }), steps(
      'Multiply it out', raw`$$L = a + nd - d$$`,
      'Solve', raw`$$nd = L - a + d$$ $$n = \frac{L - a + d}{d}$$`)),
    q(raw`$P$ is increased by 20%. The new value of $P$ is then decreased by 30%. What percent of $P$ is the final result?`, number('84', { units: ['%', 'percent'], show: '84%' }), steps(
      'Multiply', raw`$$1.2(0.7) = 0.84$$ That is 84%.`)),
    q(raw`If $$\frac{a + 2}{m - 1} + \frac{b - 2}{m + 1} = \frac{a - 2b + 8}{m^2 - 1}$$ where $m \ne 1$ or $-1$, solve for $m$. Express your answer as a single fraction in simplest form.`, expression('(4 - b)/(a + b)'), steps(
      'Multiply by m² − 1', raw`$$(a + 2)(m + 1) + (b - 2)(m - 1)$$ $$= a - 2b + 8$$`,
      'Collect the m terms', raw`$$m(a + b) + a - b + 4$$ $$= a - 2b + 8$$`,
      'Solve', raw`$$m(a + b) = 4 - b$$ $$m = \frac{4 - b}{a + b}$$`)),
  ],
  logs: [
    q(raw`Find $x$, if $\log_x 128 = \frac73$.`, number('8'), steps(
      'Write it as a power', raw`$$x^{\frac73} = 128 = 2^7$$`,
      'Undo the power', raw`$$x = (2^7)^{\frac37} = 2^3 = 8$$`)),
    q(raw`If $$\begin{aligned} \log_4 P = {}& \tfrac23\log_4 27 - \tfrac32\log_4 25 \\ &+ 4\log_4\sqrt{15} - 6\log_4\sqrt6 \end{aligned}$$ find $P$ in simplest form.`, number('3/40'), steps(
      'Move the numbers in as powers', raw`$27^{\frac23} = 9$, $25^{\frac32} = 125$, $(\sqrt{15})^4 = 225$ and $(\sqrt6)^6 = 216$.`,
      'Multiply and divide', raw`$$P = \frac{9 \cdot 225}{125 \cdot 216} = \frac{3}{40}$$`)),
    q(raw`Find all values of $x$ such that $$\begin{aligned} &\log_5(2x^2 - 5) + \log_5(x - 1) \\ &= \log_5(13x^2 - 42x + 35) \end{aligned}$$`, all('2', '5/2', '3'), steps(
      'Write one log on each side', raw`$$(2x^2 - 5)(x - 1)$$ $$= 13x^2 - 42x + 35$$`,
      'Put it on one side', raw`$$2x^3 - 15x^2 + 37x - 30 = 0$$`,
      'Factor', raw`2 works, so divide by $x - 2$: $$(x - 2)(2x^2 - 11x + 15) = 0$$ $$(x - 2)(2x - 5)(x - 3) = 0$$`,
      'Check', raw`All three make $2x^2 - 5$ and $x - 1$ positive, so all three work.`)),
  ],
  coordinate: [
    q(raw`Two lines pass through the point $(-4, -7)$ in the $xy$-coordinate plane. One line has slope $m_1$ and a $y$-intercept at $(0, 9)$. The other line has slope $m_2$ and a $y$-intercept at $(0, 10)$. Find the value of $m_2 - m_1$.`, number('1/4'), steps(
      'Find each slope', raw`$$m_1 = \tfrac{9 + 7}{4} = 4$$ $$m_2 = \tfrac{10 + 7}{4} = \tfrac{17}{4}$$`,
      'Subtract', raw`$$\tfrac{17}{4} - 4 = \tfrac14$$`)),
    q(raw`Line segment $L$ has endpoints at $(a, 2a)$ and $(5a, 4a)$ for some $a \ne 0$. In terms of $a$, find the point at which the perpendicular bisector of $L$ crosses the $y$-axis.`, pair('0', '9a'), steps(
      'Find the midpoint', raw`$$(3a, 3a)$$`,
      'Find the slope', raw`$L$ has a slope of $\frac{2a}{4a} = \frac12$, so the new slope is $-2$.`,
      'Go to the y-axis', raw`That is $3a$ to the left, so go up $6a$: $(0, 9a)$.`)),
    q(raw`The coordinates of $\triangle ABC$ are $A(6, 11)$, $B(-2, 1)$ and $C(10, -1)$. $AD$ is the median from $A$ to side $BC$. Point $E$ on line $AD$ has an $x$-coordinate of 8. Find the $x$-intercept of the line through $E$ perpendicular to line $AD$.`, number('129'), steps(
      'Find line AD', raw`$D = (4, 0)$, so the slope is $\frac{11}{2}$.`,
      'Find E', raw`It is 4 to the right of $D$: $$\tfrac{11}{2}(4) = 22$$ So $E = (8, 22)$.`,
      'Go down to the x-axis', raw`The new slope is $-\frac{2}{11}$. To go down 22, go over 121: $$8 + 121 = 129$$`)),
  ],
  functions: [
    q(raw`$f(x) = x^2 - 3x + 7$. If $x > 0$ and $f(x) = 11$, find $x$.`, number('4'), steps(
      'Write an equation', raw`$$x^2 - 3x - 4 = 0$$ $$(x - 4)(x + 1) = 0$$ $x$ is positive, so it is 4.`)),
    q(raw`When Alice gets a number, she doubles it and tells the result to Bill. Bill adds 7 and tells the result to Carol. Carol subtracts what she gets from 100 and tells the result to Don. Don adds 65 and says the result. Call these functions $A(x)$, $B(x)$, $C(x)$, $D(x)$, respectively, and let $E(x) = D(C(B(A(x))))$. Find $E^{-1}(52)$.`, number('53'), steps(
      'Undo Don', raw`$$52 - 65 = -13$$`,
      'Undo Carol', raw`$$100 - (-13) = 113$$`,
      'Undo Bill and Alice', raw`$$113 - 7 = 106$$ $$106 \div 2 = 53$$`)),
    q(raw`Let $f$ be a real-valued function such that $$f(x) + 2f\left(\tfrac{2002}{x}\right) = 3x$$ Find $f(2)$ in simplest form.`, number('2000'), steps(
      'Use x = 2 and x = 1001', raw`$$f(2) + 2f(1001) = 6$$ $$f(1001) + 2f(2) = 3003$$`,
      'Lose f(1001)', raw`Double the second and subtract the first: $$3f(2) = 6006 - 6 = 6000$$ $$f(2) = 2000$$`)),
  ],
  'trig-mechanics': [
    q(raw`Find the perimeter of triangle $ABC$. Round to the nearest unit.`, number('30', { units: ['units'] }), steps(
      'Find the legs', raw`$$13\cos 67.38° \approx 5$$ $$13\sin 67.38° \approx 12$$`,
      'Add', raw`$$13 + 5 + 12 = 30$$`), { figure: 'o4-2013-3' }),
    q(raw`At time $t = 0$, ship $A$ is 40 nm (nautical miles) west of ship $B$ and is traveling due east at 10 knots. Ship $B$ is heading due north at 8 knots. Find the value of $t$ in hours when ship $B$ will be 50 degrees north of east as measured from ship $A$. Round the answer to the nearest 100th of an hour.`, number('2.39', { units: ['hours'] }), steps(
      'Find where they are', raw`After $t$ hours, $B$ is $40 - 10t$ east and $8t$ north of $A$.`,
      'Use tangent', raw`$$\tan 50° = \frac{8t}{40 - 10t}$$ $$1.19175(40 - 10t) = 8t$$`,
      'Solve', raw`$$47.67 = 19.9175t$$ $$t \approx 2.39$$`)),
    q(raw`The ground in a field slopes upward 3° over the horizontal in the direction from a kite string holder to her kite. The kite is flying on 400 feet of straight string, and its shadow is 327 ft from the holder (measured along the ground) when the sun is directly overhead. Because the wind is so strong, she is standing on the spool of string so the kite won't blow away. Measured perpendicular to the ground, how high is the kite in feet? Round the answer to the nearest tenth of a foot.`, number('213.6', { units: ['feet', 'ft'] }), steps(
      'Draw the triangle', raw`The kite is straight above its shadow. The ground back to the holder goes down at 3°, so the angle at the shadow is $90 + 3 = 93°$.`,
      'Use the law of cosines', raw`Let $h$ be the height straight up: $$400^2 = 327^2 + h^2 - 654h\cos 93°$$ $$h^2 + 34.23h - 53071 = 0$$ $$h \approx 213.89$$`,
      'Tilt it', raw`Perpendicular to the ground is 3° off from straight up: $$213.89\cos 3° \approx 213.6$$`)),
  ],
});
