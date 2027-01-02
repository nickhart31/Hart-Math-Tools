// January 2014, Meet 4. See `older` in helpers.js.
import { raw, number, degrees, expression, interval, pair, all, steps, q, review, older4 } from './helpers.js';

export default older4('2014-01', 'January 2014', {
  literal: [
    q(raw`Solve the following for $H$: $$S = 2LW + 2LH + 2WH$$`, expression('(s - 2lw)/(2l + 2w)', { show: '(S - 2LW)/(2L + 2W)' }), steps(
      'Get the H terms alone', raw`$$S - 2LW = H(2L + 2W)$$`,
      'Divide', raw`$$H = \frac{S - 2LW}{2L + 2W}$$`)),
    q(raw`Solve the following for $c$: $$x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$$`, expression('-ax^2 - bx'), steps(
      'See what it solves', raw`This is the quadratic formula, so $x$ makes $$ax^2 + bx + c = 0$$`,
      'Get c alone', raw`$$c = -ax^2 - bx$$`)),
    q(raw`Consider an interesting five-digit number $A$. If 1 is placed at the end of $A$ to make a six-digit number, it is 3 times the number made by placing 1 in front of $A$ to make a six-digit number. Find $A$.`, number('42857'), steps(
      'Write each number', raw`At the end it is $10A + 1$. In front it is $100000 + A$.`,
      'Solve', raw`$$10A + 1 = 300000 + 3A$$ $$7A = 299999$$ $$A = 42857$$`)),
  ],
  logs: [
    q(raw`Find the sum: $$\begin{aligned} &\log_3 27 + \log_9 27 + \log_{27} 27 \\ &+ \log_{81} 27 + \log_{243} 27 \end{aligned}$$`, number('137/20'), steps(
      'Find each log', raw`Each base is a power of 3, and $27 = 3^3$: $$3 + \tfrac32 + \tfrac33 + \tfrac34 + \tfrac35$$`,
      'Add', raw`$$\tfrac{60 + 30 + 20 + 15 + 12}{20} = \tfrac{137}{20}$$`)),
    q(raw`Simplify completely: $8^{\log_2 5}$`, number('125'), steps(
      'Use base 2', raw`$$2^{3\log_2 5} = 2^{\log_2 125}$$`,
      'Undo the log', raw`$$125$$`)),
    q(raw`Solve for $x$: $$3\log_8(9x + 5) - 2\log_4(x^2 - 1) = 2$$`, number('3'), steps(
      'Use base 2', raw`$3\log_8 N = \log_2 N$ and $2\log_4 N = \log_2 N$: $$\log_2\frac{9x + 5}{x^2 - 1} = 2$$`,
      'Solve', raw`$$9x + 5 = 4x^2 - 4$$ $$4x^2 - 9x - 9 = 0$$ $$(x - 3)(4x + 3) = 0$$`,
      'Check', raw`$x = -\frac34$ makes $x^2 - 1$ negative, so it fails. At 3: $\log_2\frac{32}{8} = 2$.`)),
  ],
  coordinate: [
    q(raw`Find the $y$-intercept in $(x, y)$ form of the line passing through $(-3, 6)$ and $(5, 10)$.`, pair('0', '7.5'), steps(
      'Find the slope', raw`$$\tfrac48 = \tfrac12$$`,
      'Go to the y-axis', raw`From $-3$ to 0 is 3 over, so go up 1.5: $(0, 7.5)$.`)),
    q(raw`Find the next highest point $(x, y)$ on the line $5x - 12y = -6$ which is beyond the point $(6, 3)$ that also has integral values for both $x$ and $y$.`, pair('18', '8'), steps(
      'Use the slope', raw`The slope is $\frac{5}{12}$, which is in lowest terms. The next one is 12 over and 5 up: $(18, 8)$.`)),
    q(raw`Line $m$ passing through the point $(-3, 15)$ is perpendicular to the line $p$, whose equation is $3x - 4y = -27$. How far is the $y$-intercept of $m$ from line $p$?`, number('17/5'), steps(
      'Find the y-intercept of m', raw`$p$ has a slope of $\frac34$, so $m$ has a slope of $-\frac43$. From $-3$ to 0 it goes down 4, to $(0, 11)$.`,
      'Use the distance formula', raw`$$\frac{|3(0) - 4(11) + 27|}{5} = \frac{17}{5}$$`)),
  ],
  functions: [
    q(raw`If $f(x) = x^2 - 5x - 8$, find all values of $x$ such that $f(x) = 6$.`, all('7', '-2'), steps(
      'Solve', raw`$$x^2 - 5x - 14 = 0$$ $$(x - 7)(x + 2) = 0$$`)),
    q(raw`If $f(x) = \frac{x - 3}{x + 2}$, find $f^{-1}(2)$.`, number('-7'), steps(
      'Find the x that gives 2', raw`$$x - 3 = 2(x + 2)$$ $$x = -7$$`)),
    q(raw`If $f(x) = \frac{2x - 3}{3x + 2}$ and $g(x) = \frac{5x + 2}{4x - 3}$, find the domain of $f \circ g(x)$.`, interval('x ≠ 0, 3/4', { show: 'all real numbers except 0 and 3/4' }), steps(
      'Find where g has no value', raw`$$4x - 3 = 0$$ $$x = \tfrac34$$`,
      'Find where f has no value', raw`$f$ can't take $-\frac23$: $$\frac{5x + 2}{4x - 3} = -\frac23$$ $$15x + 6 = -8x + 6$$ $$x = 0$$`),
    review('answer', raw`The key leaves out $-\frac23$ too.`, raw`It leaves out only 0 and $\frac34$.`, raw`$-\frac23$ can't go into $f$, but it can go into $g$: $g\left(-\frac23\right) = \frac{4}{17}$. So $f(g(x))$ has a value there.`)),
  ],
  'trig-mechanics': [
    q(raw`A water balloon is dropped from point $C$ and hits the ground at point $B$, 59 ft from point $A$. If $A$ is 74 ft from $C$, find the measure of angle $ACB$ to the nearest 10th of a degree. (Assume the ground is flat.)`, degrees('52.9'), steps(
      'See the right triangle', raw`The balloon falls straight down, so the right angle is at $B$ and $AC$ is the hypotenuse.`,
      'Use sine', raw`$$\sin C = \tfrac{59}{74}$$ $$C \approx 52.9°$$`)),
    q(raw`In the figure, find the length of $CD$ to the nearest 100th. Angles $ABC$ and $BCD$ are right angles, $AC = 8.62$, $m\angle A = 37°15'$ and $m\angle D = 41°45'$.`, number('5.85'), steps(
      'Find BC', raw`$$8.62\sin 37°15' \approx 5.2177$$`,
      'Find CD', raw`$$\frac{5.2177}{\tan 41°45'} \approx 5.85$$`), { figure: 'o4-2014-4' }),
    q(raw`A hot-air balloon is 2400 ft directly above Interstate 80 in Nebraska, which extends for miles in a straight line. The angle of depression to a truck on Interstate 80 is 16°42′. Directly ahead of the truck at an angle of depression of 7°24′ is a tall statue on the side of the road of I-80. To the nearest 10 ft., how far from the statue is the truck?`, number('10480', { units: ['ft', 'ft.', 'feet'] }), steps(
      'Find each distance along the road', raw`$$\frac{2400}{\tan 16°42'} \approx 8000$$ $$\frac{2400}{\tan 7°24'} \approx 18479$$`,
      'Subtract', raw`$$18479 - 8000 = 10479$$ To the nearest 10 ft, that is 10,480.`)),
  ],
});
