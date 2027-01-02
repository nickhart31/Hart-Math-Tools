// February 1993, Meet 4. See `older` in helpers.js.
import { raw, number, expression, pair, equation, values, all, steps, q, older4 } from './helpers.js';

export default older4('1993-02', 'February 1993', {
  literal: [
    q(raw`Solve $\frac{AB}{R} = R + RT$ for $R$, where $A$, $B$ and $T > 0$.`, { ...values('√(ab/(1 + t))', '-√(ab/(1 + t))'), show: '±√(AB/(1 + T))' }, steps(
      'Multiply by R', raw`$$AB = R^2 + R^2T$$ $$AB = R^2(1 + T)$$`,
      'Solve', raw`$$R^2 = \frac{AB}{1 + T}$$ $$R = \pm\sqrt{\frac{AB}{1 + T}}$$`)),
    q(raw`A merchant bought 20 pens at \$1.50 each. He kept some of them for himself, and sold the rest, charging 30 cents more for each pen than he paid for them. He still made a profit of \$2.40. How many pens did he keep for himself?`, number('2', { units: ['pens'] }), steps(
      'Find the money he took in', raw`He paid $20(1.50) = 30$ dollars, so he took in \$32.40.`,
      'Find the pens he sold', raw`Each sold for \$1.80: $$32.40 \div 1.80 = 18$$ He kept 2.`)),
    q(raw`List all the integers between 200 and 400 which, when divided by 6, have a remainder of 1; when divided by 5, have a remainder of 2; and when divided by 4, have a remainder of 3.`, all('247', '307', '367'), steps(
      'Find the smallest one', raw`7 works for all three: $6 + 1$, $5 + 2$ and $4 + 3$.`,
      'Find how often it repeats', raw`The LCM of 6, 5 and 4 is 60, so add 60s: $$7, 67, 127, 187, 247, 307, 367, 427$$`,
      'Pick the ones in range', raw`247, 307 and 367`)),
  ],
  logs: [
    q(raw`Find the exact value of $x$, if $\log x$ is the average of $\log 3$ and $\log 16$.`, expression('4√3', { form: 'simplest' }), steps(
      'Write the average', raw`$$\log x = \tfrac12(\log 3 + \log 16)$$ $$= \tfrac12\log 48$$`,
      'Use the half as a root', raw`$$x = \sqrt{48} = 4\sqrt3$$`)),
    q(raw`Solve for $x$: $$\log_3(x + 3) - \log_3(x - 5) = 2$$`, number('6'), steps(
      'Write one log', raw`$$\log_3\frac{x + 3}{x - 5} = 2$$ $$\frac{x + 3}{x - 5} = 9$$`,
      'Solve', raw`$$x + 3 = 9x - 45$$ $$x = 6$$`,
      'Check', raw`$$\log_3 9 - \log_3 1 = 2$$`)),
    q(raw`If \$3,000 is invested at 7.25%, compounded annually, how many years will it take before it is quintupled? Give a whole number. You need a calculator for this one.`, number('23', { units: ['years'] }), steps(
      'Write an equation', raw`Quintupled means 5 times as much: $$1.0725^n = 5$$`,
      'Use logs', raw`$$n = \frac{\log 5}{\log 1.0725} \approx 22.99$$ Interest is added once a year, so it takes 23 years.`)),
  ],
  coordinate: [
    q(raw`Find the value of $k$ so that the line $6x - 4y - 5 = 0$ is perpendicular to the line $-5x + ky + 20 = 0$.`, number('-15/2'), steps(
      'Use the numbers on x and y', raw`Two lines are perpendicular when the product of the $x$ numbers plus the product of the $y$ numbers is 0: $$6(-5) + (-4)k = 0$$`,
      'Solve', raw`$$k = -\tfrac{30}{4} = -\tfrac{15}{2}$$`)),
    q(raw`The vertices of a triangle are $A(-3, 4)$, $B(2, -1)$ and $C(9, -2)$. Write the equation of the line containing the median from $B$. Express your answer in $y = mx + b$ form.`, equation('y = 2x - 5'), steps(
      'Find the midpoint of AC', raw`$$\left(\tfrac{-3 + 9}{2}, \tfrac{4 - 2}{2}\right) = (3, 1)$$`,
      'Find the slope from B', raw`$$\frac{1 - (-1)}{3 - 2} = 2$$`,
      'Write the line', raw`At $(3, 1)$: $1 = 2(3) + b$, so $b = -5$. $$y = 2x - 5$$`)),
    q(raw`Write the equation of the line with a slope of $-\frac45$ and whose $y$-intercept is 4 more than its $x$-intercept. Express your answer in $y = mx + b$ form.`, equation('y = -4/5 x - 16'), steps(
      'Find the x-intercept', raw`$$0 = -\tfrac45x + b$$ $$x = \tfrac54b$$`,
      'Use the 4', raw`$$b = \tfrac54b + 4$$ $$-\tfrac14b = 4$$ $$b = -16$$`,
      'Write the line', raw`$$y = -\tfrac45x - 16$$`)),
  ],
  functions: [
    q(raw`Find the inverse of $g$ if $$g(x) = \frac{-2x + 3}{5}$$`, expression('(-5x + 3)/2'), steps(
      'Swap x and y', raw`$$x = \frac{-2y + 3}{5}$$`,
      'Solve for y', raw`$$5x = -2y + 3$$ $$y = \frac{-5x + 3}{2}$$`)),
    q(raw`If $$f(x) = x^2 - 5x + 12 - f(x)$$ find $f(3)$.`, number('3'), steps(
      'Put the f(x) terms together', raw`$$2f(x) = x^2 - 5x + 12$$`,
      'Put in 3', raw`$$2f(3) = 9 - 15 + 12 = 6$$ $$f(3) = 3$$`)),
    q(raw`If $f(x) = \sqrt{x - a} + b$, find the values of $a$ and $b$ so that $f(13.5) = 9$ and $f(4.5) = 6$. Give your answer as $(a, b)$.`, pair('4.5', '6'), steps(
      'Name the roots', raw`Let $p = \sqrt{13.5 - a}$ and $q = \sqrt{4.5 - a}$. The two values differ by 3, so $p - q = 3$.`,
      'Use their squares', raw`$$p^2 - q^2 = 13.5 - 4.5 = 9$$ $$(p - q)(p + q) = 9$$ $$p + q = 3$$`,
      'Solve', raw`$p = 3$ and $q = 0$. So $a = 4.5$ and $b = 6$.`)),
  ],
});
