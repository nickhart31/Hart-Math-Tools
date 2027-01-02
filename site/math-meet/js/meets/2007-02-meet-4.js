// February 2007, Meet 4. See `older` in helpers.js.
import { raw, number, expression, interval, pair, equation, points, steps, q, review, older4 } from './helpers.js';

export default older4('2007-02', 'February 2007', {
  literal: [
    q(raw`$a + b = d$ and $2d - a = 2b + 1$. Find the value of $a$.`, number('1'), steps(
      'Put a + b in for d', raw`$$2a + 2b - a = 2b + 1$$ $$a = 1$$`)),
    q(raw`Find all values of $x$ such that $$\frac{\left(x - \frac1x\right)^2 - \left(\frac1x + x\right)^2}{x} = -2$$`, number('2'), steps(
      'Work out the top', raw`The squares differ only in their middle terms: $$-2 - 2 = -4$$`,
      'Solve', raw`$$\frac{-4}{x} = -2$$ $$x = 2$$`)),
    q(raw`If Mr. Kia reduces his normal speed by 9 mph, it will take him one hour longer to travel 270 miles. Find Mr. Kia's normal speed.`, number('54', { units: ['mph'] }), steps(
      'Write an equation', raw`$$\frac{270}{s - 9} - \frac{270}{s} = 1$$`,
      'Multiply by s(s − 9)', raw`$$270(9) = s^2 - 9s$$ $$s^2 - 9s - 2430 = 0$$`,
      'Solve', raw`$$(s - 54)(s + 45) = 0$$ A speed is positive, so it is 54 mph.`)),
  ],
  logs: [
    q(raw`If $\log_a b = 1.5$, find $\log_b\sqrt a$.`, number('1/3'), steps(
      'Swap the base and the number', raw`That flips the log: $$\log_b a = \frac{1}{1.5} = \frac23$$`,
      'Use the root', raw`A square root is half the log: $$\tfrac12 \cdot \tfrac23 = \tfrac13$$`)),
    q(raw`Given that $\log 5 = .6990$ and $\log 3 = .4771$, find the value of $\log 1.5$ to the same accuracy.`, number('0.1761'), steps(
      'Find log 2', raw`$$\log 2 = \log 10 - \log 5$$ $$= 1 - .6990 = .3010$$`,
      'Find log 1.5', raw`$$\log 3 - \log 2 = .4771 - .3010$$ $$= .1761$$`)),
    q(raw`Find all real values for $x$ if $$\log_x(x + 1) + \log_{x^2} 4 = 2$$`, expression('1 + √3'), steps(
      'Use base x', raw`$4 = 2^2$, so $\log_{x^2} 4 = \log_x 2$.`,
      'Write one log', raw`$$\log_x 2(x + 1) = 2$$ $$2x + 2 = x^2$$`,
      'Solve', raw`$$x = 1 \pm \sqrt3$$ A base must be positive, so $x = 1 + \sqrt3$.`)),
  ],
  coordinate: [
    q(raw`Find the equation, in $y = mx + b$ form, for the line perpendicular to the line $3x - 2y = 8$ passing through $(4, -1)$.`, equation('y = -2/3 x + 5/3'), steps(
      'Find the slope', raw`The line has a slope of $\frac32$, so the new slope is $-\frac23$.`,
      'Use the point', raw`$$-1 = -\tfrac83 + b$$ $$b = \tfrac53$$ $$y = -\tfrac23x + \tfrac53$$`)),
    q(raw`If a parallelogram is to be formed using $A(-3, 2)$, $B(-5, -3)$ and $C(2, -1)$ as three of its vertices, find all possible coordinates of the fourth vertex.`, points([['4', '4'], ['0', '-6'], ['-10', '0']]), steps(
      'See the rule', raw`The fourth vertex is across from one of the three. Add the other two points and subtract that one.`,
      'Across from A', raw`$$(-5 + 2 + 3, -3 - 1 - 2) = (0, -6)$$`,
      'Across from B', raw`$$(-3 + 2 + 5, 2 - 1 + 3) = (4, 4)$$`,
      'Across from C', raw`$$(-3 - 5 - 2, 2 - 3 + 1) = (-10, 0)$$`)),
    q(raw`If a kite with an area of 15 sq. units is plotted on the coordinate plane with three vertices located at $(4, 0)$, $(4, 3)$ and $(1, 3)$, find the equation for the line containing the longer diagonal. State your answer in $ax + by = c$ form.`, equation('x - y = 1'), steps(
      'Find the equal sides', raw`$(4, 3)$ is 3 units from each of the other two. So one diagonal joins $(4, 0)$ and $(1, 3)$, and its length is $3\sqrt2$.`,
      'Find the other diagonal', raw`The area is half the product of the diagonals: $$\tfrac12(3\sqrt2)d = 15$$ $$d = 5\sqrt2$$ This one is longer.`,
      'Write its line', raw`It goes through $(4, 3)$ and is perpendicular to the first one, which has a slope of $-1$. So its slope is 1: $$x - y = 1$$`)),
  ],
  functions: [
    q(raw`Find the range of the function $f$, if $f(x) = x^2 - 4x$.`, interval('y ≥ -4'), steps(
      'Complete the square', raw`$$f(x) = (x - 2)^2 - 4$$`,
      'Read the smallest value', raw`It is $-4$, and it grows without end: $y \ge -4$.`)),
    q(raw`Define a function $f$ by $f(x) = \frac{1}{1 - x}$, where $x \ne 0$ and $x \ne 1$. What is $f(f(f(a)))$ in simplest form?`, expression('a'), steps(
      'Use f twice', raw`$$f(f(a)) = \frac{1}{1 - \frac{1}{1 - a}} = \frac{1 - a}{-a} = \frac{a - 1}{a}$$`,
      'Use f once more', raw`$$\frac{1}{1 - \frac{a - 1}{a}} = \frac{a}{a - a + 1} = a$$`),
    review('wording', raw`It says “$x \ne 0$ or $x \ne -1$.”`, raw`It says $x \ne 0$ and $x \ne 1$.`, raw`$f(1)$ divides by 0, and so does $f(f(0))$. Nothing goes wrong at $-1$. The answer is the same.`)),
    q(raw`Let $f_n$ be a positive integer, such that $f_n = f_{n-1}(f_{n-1} - 2) + 2$ where $f_0 = 3$. Find $f_4$.`, number('65537'), steps(
      'Go up one at a time', raw`$$f_1 = 3(1) + 2 = 5$$ $$f_2 = 5(3) + 2 = 17$$ $$f_3 = 17(15) + 2 = 257$$ $$f_4 = 257(255) + 2 = 65537$$`,
      'See why', raw`The rule is $(f_{n-1} - 1)^2 + 1$. So each one is 1 more than a power of 2: $65537 = 2^{16} + 1$.`)),
  ],
  'trig-mechanics': [
    q(raw`A safety regulation states that the maximum angle of elevation for a rescue ladder is 72°. If a fire department's longest ladder is 110 feet long, what is the maximum safe rescue height for this ladder? Give the answer to the nearest 10th of a foot.`, number('104.6', { units: ['feet', 'ft'] }), steps(
      'Use sine', raw`The ladder is the hypotenuse: $$110\sin 72° \approx 104.6$$`)),
    q(raw`To measure the distance between $A$ and $B$ on different sides of a lake, a surveyor measures from point $A$ to point $C$, and then measures from point $B$ to point $C$. If these distances are 80 yds and 110 yds respectively, and if the angle formed by the segments $CA$ and $CB$ is 98°, how far is it from $A$ to $B$? Round your answer to the nearest 10th of a yard.`, number('144.7', { units: ['yds', 'yards', 'yd'] }), steps(
      'Use the law of cosines', raw`$$80^2 + 110^2 - 2(80)(110)\cos 98°$$ $$\approx 20949.4$$`,
      'Take the root', raw`$$\sqrt{20949.4} \approx 144.7$$`)),
    q(raw`At what bearing and speed should a pilot head, if he wants to fly due south at 520 mph, when the wind is blowing from the east at 40 mph? Round your answers to the nearest tenth. Due north is 0°. Give your answer as (bearing, speed).`, pair('175.6', '521.5'), steps(
      'See what the plane must do', raw`The wind pushes it west at 40 mph. So it must fly 520 mph south and 40 mph east through the air.`,
      'Find the speed', raw`$$\sqrt{520^2 + 40^2} \approx 521.5$$`,
      'Find the bearing', raw`South is 180°. Turn toward the east: $$\tan\theta = \tfrac{40}{520}$$ $$\theta \approx 4.4°$$ $$180 - 4.4 = 175.6$$`),
    review('answer', raw`The key says 521.1 mph.`, raw`The speed is 521.5 mph. The bearing is the same as the key's, 175.6°.`, raw`$\sqrt{520^2 + 40^2} = \sqrt{272000} \approx 521.54$.`)),
  ],
});
