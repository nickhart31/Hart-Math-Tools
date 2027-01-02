// February 2010, Meet 4. See `older` in helpers.js.
import { raw, number, degrees, expression, interval, pair, steps, q, review, older4 } from './helpers.js';

export default older4('2010-02', 'February 2010', {
  literal: [
    q(raw`If $$ax = \frac{a^2bx + abp}{ax + p}$$ where $a > 0$ and $ax \ne -p$, find $x$ in simplest form.`, expression('b'), steps(
      'Factor the top', raw`$$ax = \frac{ab(ax + p)}{ax + p} = ab$$`,
      'Divide by a', raw`$$x = b$$`)),
    q(raw`A grocery store had a sale on eggs, selling thirteen eggs for the usual price of a dozen eggs. As a result, the price of the eggs was reduced by 4 cents a dozen. What was the original price for a dozen eggs, in cents?`, number('52', { units: ['cents'] }), steps(
      'Find the new price of a dozen', raw`12 of the 13 eggs cost $\frac{12}{13}$ of the old price.`,
      'Use the drop', raw`The other $\frac{1}{13}$ is 4 cents: $$13(4) = 52$$`)),
    q(raw`If $x = \frac{1}{4 - y}$, compute $$\frac1x + 4x + y - yx - 1$$`, number('4'), steps(
      'Use 1/x', raw`$\frac1x = 4 - y$, so $\frac1x + y = 4$.`,
      'Group the x terms', raw`$$4x - yx = x(4 - y) = 1$$`,
      'Add', raw`$$4 + 1 - 1 = 4$$`)),
  ],
  logs: [
    q(raw`Find $c$, if $\log_c 100 = 10$. Express the answer in radical form.`, expression('10^(1/5)', { show: '10^(1/5)', help: 'Type a fifth root as a power, like 7^(1/5).' }), steps(
      'Write it as a power', raw`$$c^{10} = 100 = 10^2$$`,
      'Take the 10th root', raw`$$c = 10^{\frac{2}{10}} = \sqrt[5]{10}$$`)),
    q(raw`Solve the following: $$\log_2(2x + 3) - \log_2(3x + 2) = 1$$`, number('-1/4'), steps(
      'Write one log', raw`$$\frac{2x + 3}{3x + 2} = 2$$`,
      'Solve', raw`$$2x + 3 = 6x + 4$$ $$x = -\tfrac14$$`,
      'Check', raw`$2x + 3 = 2.5$ and $3x + 2 = 1.25$. Both are positive, and the first is twice the second.`)),
    q(raw`Find all values of $x$ such that $$2\log_5(12 + x) = \log_5 3 + \log_5(15 - 4x)$$`, number('-3'), steps(
      'Write each side as one log', raw`$$(12 + x)^2 = 3(15 - 4x)$$`,
      'Solve', raw`$$x^2 + 36x + 99 = 0$$ $$(x + 3)(x + 33) = 0$$`,
      'Check', raw`$x = -33$ makes $12 + x$ negative, so it fails. At $-3$: $81 = 3(27)$.`)),
  ],
  coordinate: [
    q(raw`$(3, 6)$, $(-2, 3)$ and $(13, k)$ are collinear. Find $k$.`, number('12'), steps(
      'Find the slope', raw`$$\frac{6 - 3}{3 - (-2)} = \frac35$$`,
      'Go from (3, 6)', raw`From 3 to 13 is 10 over, so go up 6: $k = 12$.`)),
    q(raw`Line segment $AB$ has endpoints $A(3, -1)$ and $B(13, -5)$. Find the point of intersection of the line $3x - 4y = 8$ and the perpendicular bisector of segment $AB$.`, pair('12', '7'), steps(
      'Write the bisector', raw`The midpoint is $(8, -3)$. $AB$ has a slope of $-\frac25$, so the new slope is $\frac52$: $$y = \tfrac52x - 23$$`,
      'Put it in the line', raw`$$3x - 10x + 92 = 8$$ $$x = 12 \qquad y = 7$$`)),
    q(raw`Triangle $ABC$ has vertices $A(1, 2)$, $B(7, 8)$ and $C(11, -6)$. Find the coordinates of the centroid, which is the point of concurrency of the medians of the triangle.`, pair('19/3', '4/3'), steps(
      'Average the corners', raw`$$\left(\tfrac{1 + 7 + 11}{3}, \tfrac{2 + 8 - 6}{3}\right)$$ $$= \left(\tfrac{19}{3}, \tfrac43\right)$$`)),
  ],
  functions: [
    q(raw`If $f(x + 1) = 2x - 3$, where $f$ is a linear function, find $f(x + 3)$.`, expression('2x + 1'), steps(
      'Move over 2', raw`Put $x + 2$ in for $x$: $$f(x + 3) = 2(x + 2) - 3$$ $$= 2x + 1$$`)),
    q(raw`If $$f(x) = \frac{x - 2}{x + 3} - \frac{x + 3}{x - 2}$$ find the domain of $f$.`, interval('x ≠ -3, 2', { show: 'all real numbers except -3 and 2' }), steps(
      'Keep each bottom from being 0', raw`$x + 3 \ne 0$ and $x - 2 \ne 0$, so $x$ can't be $-3$ or 2.`)),
    q(raw`The number $r$ is said to be a fixed point of the function $f$, if $f(r) = r$. For which $b$, in terms of $a$, does the function $f(x) = x^2 + ax + b$ have exactly one fixed point?`, expression('((a - 1)/2)^2'), steps(
      'Write the equation', raw`$$x^2 + ax + b = x$$ $$x^2 + (a - 1)x + b = 0$$`,
      'Use the discriminant', raw`There is one answer when it is 0: $$(a - 1)^2 - 4b = 0$$ $$b = \left(\frac{a - 1}{2}\right)^2$$`),
    review('wording', raw`It asks for all ordered pairs $(a, b)$ for which there is exactly one fixed point.`, raw`It asks for $b$ in terms of $a$.`, raw`There is no end of pairs, so the answer is a rule for them. This way the app can check it. The answer means the same as the key's.`)),
  ],
  'trig-mechanics': [
    q(raw`The lengths of the sides of an isosceles triangle are 23, 23, and 36. To the nearest degree, find the measure of a base angle.`, degrees('38'), steps(
      'Cut it in half', raw`The height cuts the base into two 18s: $$\cos\theta = \tfrac{18}{23}$$`,
      'Use inverse cosine', raw`$$\theta \approx 38.49995°$$ That is just under 38.5, so it rounds to 38°.`)),
    q(raw`Find the measure of angle $P$. Express the answer to the nearest minute.`, { type: 'angle', value: '57.727493381513' }, steps(
      'Use the law of cosines', raw`$$\cos P = \frac{257^2 + 428^2 - 363^2}{2(257)(428)}$$ $$\approx 0.5340$$`,
      'Use inverse cosine', raw`$$P \approx 57.727°$$ $0.727(60) \approx 44$, so it is 57°44′.`), { figure: 'o4-2010-4' }),
    q(raw`From a lighthouse on a small island in the ocean, an observer sighted a buoy at an angle of depression of 11°38′, due north. He then turned due east and sighted a second buoy at an angle of depression of 7°24′. If the sighting takes place 204 feet above sea level, how far apart are the two buoys? Give the answer to the nearest foot.`, number('1857', { units: ['feet', 'ft'] }), steps(
      'Find each distance along the water', raw`$$\frac{204}{\tan 11°38'} \approx 990.9$$ $$\frac{204}{\tan 7°24'} \approx 1570.7$$`,
      'Use the right angle', raw`North and east are 90° apart: $$\sqrt{990.9^2 + 1570.7^2} \approx 1857$$`)),
  ],
});
