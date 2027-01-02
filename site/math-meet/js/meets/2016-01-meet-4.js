// January 2016, Meet 4. See `older` in helpers.js.
import { raw, number, expression, interval, pair, steps, q, p, review, older4 } from './helpers.js';

export default older4('2016-01', 'January 2016', {
  literal: [
    q(raw`Solve the following for $B$: $$\frac RB + \frac ST = 1$$`, expression('rt/(t - s)', { show: 'RT/(T - S)' }), steps(
      'Get R/B alone', raw`$$\frac RB = 1 - \frac ST = \frac{T - S}{T}$$`,
      'Flip both sides and multiply by R', raw`$$B = \frac{RT}{T - S}$$`)),
    q(raw`Find the smallest positive integer $k$ such that $11k$ divided by 19 has a remainder of 10.`, number('13'), steps(
      'Make a list', raw`Numbers that leave 10 are 10, 29, 48, 67, 86, 105, 124, 143.`,
      'Find a multiple of 11', raw`143 is the first one: $$143 = 11(13)$$`),
    review('wording', raw`It asks for the smallest integer $k$.`, raw`It asks for the smallest positive integer $k$.`, raw`Negative integers work too, such as $-6$, so there is no smallest one. The key's 13 is the smallest positive one.`)),
    q(raw`In general, $S = 1.2F - 24$ and $H = \frac16(S + 1)$, where $S$ is shoe size, $F$ is foot length in centimeters, and $H$ is height in meters. If a person is 1.9 meters tall, how long is their foot in centimeters according to these formulas? Round the answer to the nearest tenth.`, number('28.7', { units: ['cm', 'centimeters'] }), steps(
      'Find the shoe size', raw`$$S = 6(1.9) - 1 = 10.4$$`,
      'Find the foot length', raw`$$10.4 = 1.2F - 24$$ $$F = \tfrac{34.4}{1.2} \approx 28.7$$`)),
  ],
  logs: [
    q(raw`Simplify the following: $\log_{27} 9\sqrt[4]{27}$`, number('11/12'), steps(
      'Use powers of 3', raw`$$9\sqrt[4]{27} = 3^2 \cdot 3^{\frac34} = 3^{\frac{11}{4}}$$`,
      'Divide by 3', raw`$27 = 3^3$: $$\tfrac{11}{4} \div 3 = \tfrac{11}{12}$$`)),
    q(raw`Solve for $x$ if $$\begin{aligned} &\log_3(5x^2 - 8x - 4) \\ &- \log_3(x^2 - 6x + 8) = 3 \end{aligned}$$`, number('5'), steps(
      'Write one log', raw`$$\frac{(5x + 2)(x - 2)}{(x - 4)(x - 2)} = 27$$`,
      'Cancel and solve', raw`$$5x + 2 = 27x - 108$$ $$x = 5$$`,
      'Check', raw`At 5 the two parts are 81 and 3: $$\log_3 81 - \log_3 3 = 3$$`)),
    q(raw`Solve for $x$ if $$\frac{\log_2 3 \cdot \log_4 5 \cdot \log_6 7}{\log_4 3 \cdot \log_6 5 \cdot \log_8 7} = \log_{10}\frac1x$$`, number('1/1000'), steps(
      'Divide in pairs', raw`$\frac{\log_2 3}{\log_4 3} = \log_2 4$, $\frac{\log_4 5}{\log_6 5} = \log_4 6$ and $\frac{\log_6 7}{\log_8 7} = \log_6 8$.`,
      'Cancel in a chain', raw`$$\log_2 4 \cdot \log_4 6 \cdot \log_6 8 = \log_2 8 = 3$$`,
      'Solve', raw`$$\log_{10}\tfrac1x = 3$$ $$x = \tfrac{1}{1000}$$`)),
  ],
  coordinate: [
    q(raw`Line $m$ is parallel to the line $y = \frac35x + 7$ and passes through the point $(8, -5)$. What is the $y$-intercept of $m$?`, number('-49/5'), steps(
      'Use the point', raw`The slope is $\frac35$: $$-5 = \tfrac35(8) + b$$ $$b = -5 - \tfrac{24}{5} = -\tfrac{49}{5}$$`)),
    q(raw`The coordinates of $A$ and $B$ of right triangle $ABC$ are $(4, 1)$ and $(9, 8)$ respectively. If angle $B$ is the right angle, and point $C$ has coordinates $(a, -2)$, find $a$.`, number('23'), steps(
      'Find the slope of BC', raw`$AB$ has a slope of $\frac75$, so $BC$ has a slope of $-\frac57$.`,
      'Go from B to C', raw`That is 10 down, so go 14 over: $$9 + 14 = 23$$`)),
    q(raw`$(10, -2)$ and $(6, -4)$ are the vertices of the base of an isosceles triangle. The third vertex of the triangle is 10 units from the base of the triangle and is in the first quadrant. Find the coordinates of the third vertex.`, pair('8 - 2√5', '-3 + 4√5'), steps(
      'Start at the midpoint of the base', raw`It is $(8, -3)$. The third vertex is straight out from here.`,
      'Find the direction', raw`The base has a slope of $\frac12$, so go along a slope of $-2$: 1 left and 2 up, which is $\sqrt5$ units.`,
      'Go 10 units', raw`$10 \div \sqrt5 = 2\sqrt5$ of these: $$(8 - 2\sqrt5, -3 + 4\sqrt5)$$`,
      'Check the quadrant', raw`That is about $(3.5, 5.9)$, which is in the first quadrant.`)),
  ],
  functions: [
    q(raw`If $f(x) = 5x - 3$, $g(x) = 6x - 4$, and $h(x) = 7x - 5$, find the value of $$\frac{f(7) - g(5) + h(6) - 7}{f(5) - g(4) + h(3) - 6}$$`, number('3'), steps(
      'Find the top', raw`$$32 - 26 + 37 - 7 = 36$$`,
      'Find the bottom', raw`$$22 - 20 + 16 - 6 = 12$$`,
      'Divide', raw`$$36 \div 12 = 3$$`)),
    q(raw`$f(x) = 1 - x^2$, $g(x) = \frac{1}{x + 1}$, and $k(x) = \frac{x}{x - 1}$. Find the domain of $g(x)$ divided by $$\frac{k(x)}{f(x) + 3}$$`, interval('x ≠ -2, -1, 0, 1, 2', { show: 'all real numbers except -2, -1, 0, 1 and 2' }), steps(
      'Find where g and k have no value', raw`$x$ can't be $-1$ or 1.`,
      'Find where the fraction has no value', raw`$$f(x) + 3 = 4 - x^2$$ That is 0 at 2 and $-2$.`,
      'Find where it divides by 0', raw`$k(x) = 0$ at $x = 0$, and we can't divide by 0. So 0 is out too.`)),
    q(raw`If $f(n) = 2f(n - 1) - 3$ and $f(2) = 1$, find the value of $f(11) - f(12)$.`, number('1024'), steps(
      'Look for a pattern', raw`$f(2), f(3), f(4), f(5)$ are $1, -1, -5, -13$. Each is 3 minus a power of 2: $$f(n) = 3 - 2^{n - 1}$$`,
      'Subtract', raw`$$(3 - 2^{10}) - (3 - 2^{11})$$ $$= 2048 - 1024 = 1024$$`)),
  ],
  'trig-mechanics': [
    q(raw`A tree snapped in high winds and bent over so that its top made an angle of 37° with the ground. If the top touched the ground 26 feet from the center of its base, how tall was the tree before it snapped and bent over? Give the answer to the nearest tenth of a foot.`, number('52.1', { units: ['feet', 'ft'] }), steps(
      'Find the part still standing', raw`$$26\tan 37° \approx 19.59$$`,
      'Find the part that fell', raw`$$\frac{26}{\cos 37°} \approx 32.56$$`,
      'Add', raw`Keep all the digits until the end: 52.1.`)),
    q(raw`Two buildings of the same height are 72 feet apart. From a window in one of the buildings the angle of depression to the base of the other is 13°26′ and the angle of elevation to the top is 11°33′. How tall is each building to the nearest 100th of a foot?`, number('31.91', { units: ['feet', 'ft'] }), steps(
      'Find each part', raw`$$72\tan 13°26' \approx 17.197$$ $$72\tan 11°33' \approx 14.714$$`,
      'Add', raw`$$17.197 + 14.714 \approx 31.91$$`)),
    q(raw`The plot of land in the figure has measurements as indicated. Find the measure of $\angle ABC$ to the nearest minute if $m\angle BAD = 85°$.`, { type: 'angle', value: '80.373558619528' }, steps(
      'Draw BD', raw`$$BD^2 = 263^2 + 307^2 - 2(263)(307)\cos 85°$$ $$BD \approx 386.45$$`,
      'Find angle ABD', raw`$$\cos ABD = \frac{263^2 + BD^2 - 307^2}{2(263)(BD)}$$ $$ABD \approx 52.315°$$`,
      'Find angle DBC', raw`$$\cos DBC = \frac{242^2 + BD^2 - 207^2}{2(242)(BD)}$$ $$DBC \approx 28.058°$$`,
      'Add', raw`$$80.374° \approx 80°22'$$`), { figure: 'o4-2016-5' }),
  ],
  team: [
    p('coordinate', raw`The point $(2, -1)$ is rotated 90° counterclockwise about the origin. Express the coordinates of the destination of the point in $(x, y)$ form.`, pair('1', '2'), steps(
      'Use the rule', raw`A 90° counterclockwise turn moves $(x, y)$ to $(-y, x)$: $$(1, 2)$$`)),
    p('trig-mechanics', raw`In right triangle $ABC$, hypotenuse $AC = 10$ and $\sin A = \frac{\sqrt3}{3}$. Find $\tan C$.`, expression('√2'), steps(
      'Find the legs', raw`$\sin A = \frac{BC}{10}$, so $BC = \frac{10\sqrt3}{3}$: $$AB^2 = 100 - \tfrac{100}{3} = \tfrac{200}{3}$$`,
      'Use tangent', raw`$$\tan^2 C = \frac{AB^2}{BC^2} = \frac{200}{100} = 2$$ $$\tan C = \sqrt2$$`)),
    p('literal', raw`Given $C = \frac59(F - 32)$, find the value of $F$ at which $C$ has half the value of $F$.`, number('320', { units: ['°', 'degrees'] }), steps(
      'Put in F/2 for C', raw`$$\tfrac F2 = \tfrac59(F - 32)$$`,
      'Multiply by 18', raw`$$9F = 10F - 320$$ $$F = 320$$`)),
    p('coordinate', raw`The $xy$-coordinate plane is to be divided into regions using 2 lines and a parabola. Let $L$ be the least number of regions that can be created and $G$ the greatest number of regions that can be created. Find $L + G$.`, number('13'), steps(
      'Find the least', raw`The parabola makes 2 regions. Two parallel lines that miss it each add 1: $L = 4$.`,
      'Find the greatest', raw`A line that crosses the parabola twice is cut into 3 pieces, and each piece splits a region. That makes $2 + 3 = 5$.`,
      'Add the second line', raw`It can cross the parabola twice and the first line once. That is 4 pieces, so $G = 5 + 4 = 9$.`,
      'Add', raw`$$4 + 9 = 13$$`)),
    p('functions', raw`After the January Midterm, Mr. Snowy thought the math final was too hard. Looking at the grades, he decided to use a linear function to scale them. He let the low score of 16 be 40 and the high score of 80 be 100. What would the grade of 64 be scaled to?`, number('85'), steps(
      'Find the slope', raw`$$\frac{100 - 40}{80 - 16} = \frac{60}{64} = \frac{15}{16}$$`,
      'Go down from the top', raw`64 is 16 below 80: $$100 - 15 = 85$$`)),
    p('logs', raw`Solve for $e$ (all variables are positive): $$(m^e)^a \cdot (n^a)^e = mn^e$$`, expression('log(m)/(a log(mn) - log(n))', { show: 'log(m)/(a log(mn) - log(n))', help: 'Type logs with parentheses, like 2log(x)/log(5x).' }), steps(
      'Take the log of both sides', raw`$$ae\log m + ae\log n$$ $$= \log m + e\log n$$`,
      'Get the e terms together', raw`$$e(a\log mn - \log n) = \log m$$`,
      'Divide', raw`$$e = \frac{\log m}{a\log mn - \log n}$$`)),
    p('coordinate', raw`Find the radius of the circle which passes through $A(7, 5)$, $B(1, -7)$, and $C(9, -1)$.`, expression('5√2'), steps(
      'Write the bisector of BC', raw`The midpoint is $(5, -4)$. $BC$ has a slope of $\frac34$, so the new slope is $-\frac43$: $$4x + 3y = 8$$`,
      'Write the bisector of AC', raw`The midpoint is $(8, 2)$. $AC$ has a slope of $-3$, so the new slope is $\frac13$: $$x - 3y = 2$$`,
      'Find the center', raw`Add them: $5x = 10$, so the center is $(2, 0)$.`,
      'Find the radius', raw`The distance to $A$ is $$\sqrt{5^2 + 5^2} = 5\sqrt2$$`)),
    p('trig-mechanics', raw`The line $y = x + 5$ is rotated 15° about the point $(2, 7)$, both ways, producing lines $m$ and $n$. To 4 decimal places, find the sum of the $y$-intercepts of the new lines $m$ and $n$.`, number('9.3812'), steps(
      'Find the new slopes', raw`A slope of 1 is an angle of 45°. The new angles are 60° and 30°, with slopes of $\sqrt3$ and $\frac{1}{\sqrt3}$.`,
      'Find each y-intercept', raw`From $(2, 7)$ go 2 to the left: $7 - 2\sqrt3$ and $7 - \frac{2}{\sqrt3}$.`,
      'Add', raw`$$14 - 3.4641 - 1.1547 = 9.3812$$`)),
    p('functions', raw`The function $f(ax^n)$ is defined as $f(ax^n) = anx^{n-1}$, where $a$ and $n$ are nonzero real numbers. For example, $f(x^2) = 2x^{2-1} = 2x$. If $f(f(f(f(f(ax^n))))) = 480$, find the sum of $a$ and $n$.`, number('9'), steps(
      'See what each f does', raw`It multiplies by the power and then takes 1 off the power.`,
      'Find n', raw`After 5 times the power is $n - 5$. There is no $x$ left, so $n = 5$.`,
      'Find a', raw`$$a \cdot 5 \cdot 4 \cdot 3 \cdot 2 \cdot 1 = 480$$ $$a = 4$$`,
      'Add', raw`$$4 + 5 = 9$$`)),
  ],
});
