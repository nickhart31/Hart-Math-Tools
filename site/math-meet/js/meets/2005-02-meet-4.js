// February 2005, Meet 4. See `older` in helpers.js.
import { raw, number, degrees, expression, values, steps, q, review, older4 } from './helpers.js';

export default older4('2005-02', 'February 2005', {
  literal: [
    q(raw`Solve for $t$ if $A = P(1 + rt)$. Express it in simplest form.`, expression('(a - p)/(pr)', { show: '(A - P)/(Pr)' }), steps(
      'Multiply it out', raw`$$A = P + Prt$$ $$A - P = Prt$$`,
      'Divide', raw`$$t = \frac{A - P}{Pr}$$`)),
    q(raw`Each of the following numbers is a base 8 number. Find the value of the expression in base 8: $$27 \cdot 56 - 34$$`, number('2006'), steps(
      'Change to base 10', raw`$27_8 = 23$, $56_8 = 46$ and $34_8 = 28$.`,
      'Work it out', raw`$$23(46) - 28 = 1030$$`,
      'Change back', raw`$1030 = 2(512) + 6$, so it is 2006 in base 8.`)),
    q(raw`If $m = ap + amt$ and $n = pmt - ap$, find $n$ in terms of $a$, $p$, and $t$. Express the answer in simplest form, with no parentheses left to multiply out.`, expression('(ap^2t - ap + a^2pt)/(1 - at)'), steps(
      'Solve for m', raw`$$m(1 - at) = ap$$ $$m = \frac{ap}{1 - at}$$`,
      'Put it in n', raw`$$n = \frac{ap^2t}{1 - at} - ap$$`,
      'Use one fraction', raw`$$n = \frac{ap^2t - ap + a^2pt}{1 - at}$$`)),
  ],
  logs: [
    q(raw`Express in simplest form: $$8\log_{16} 2 - 6\log_{16} 4 + 4\log_{16} 8$$`, number('2'), steps(
      'Find each log', raw`They are $\frac14$, $\frac12$ and $\frac34$.`,
      'Put them in', raw`$$2 - 3 + 3 = 2$$`)),
    q(raw`Solve the following equation for $x$: $$\log_3(9x + 6) - \log_3(12x - 4) = 1$$`, number('2/3'), steps(
      'Write one log', raw`$$\frac{9x + 6}{12x - 4} = 3$$`,
      'Solve', raw`$$9x + 6 = 36x - 12$$ $$x = \tfrac{18}{27} = \tfrac23$$`,
      'Check', raw`$$\log_3 12 - \log_3 4 = \log_3 3 = 1$$`)),
    q(raw`Find all values of $x$ such that $$6(\log_2 x)^2 - \log_2 x^7 = 3$$`, { ...values('2^(-1/3)', '2√2'), show: '2^(-1/3) or 2√2', help: 'Type a cube root as a power, like 5^(1/3).' }, steps(
      'Use u for log₂x', raw`$$6u^2 - 7u - 3 = 0$$ $$(2u - 3)(3u + 1) = 0$$`,
      'Go back to x', raw`$u = \frac32$ gives $2^{\frac32} = 2\sqrt2$. $u = -\frac13$ gives $2^{-\frac13}$.`)),
  ],
  coordinate: [
    q(raw`Find the $y$-intercept of the line passing through $\left(-\frac32, -3\right)$ that has a slope of $-14$.`, number('-24'), steps(
      'Go over to the y-axis', raw`That is $\frac32$ to the right: $$-3 - 14\left(\tfrac32\right) = -24$$`)),
    q(raw`What is the $x$-coordinate of the intersection between the line $2x + 3y = 12$ and the line through the origin that is perpendicular to the line $2x + 3y = 12$?`, number('24/13'), steps(
      'Write the second line', raw`The slopes are $-\frac23$ and $\frac32$, so it is $y = \frac32x$.`,
      'Find where they meet', raw`$$2x + \tfrac92x = 12$$ $$x = \tfrac{24}{13}$$`)),
    q(raw`Square $ABCD$ is drawn on a Cartesian coordinate system with vertex $A$ at the origin and vertices $B$, $C$, and $D$ above the $x$-axis. If the slope of segment $AD$ equals $m$, where $m > 0$ and $m \ne 1$, find the slope of the diagonal $AC$. Express your answer in terms of $m$.`, expression('(1 + m)/(1 - m)'), steps(
      'Pick a D', raw`Let $D = (1, m)$.`,
      'Find B', raw`$AB$ is a 90° turn from $AD$ and is above the $x$-axis: $B = (-m, 1)$.`,
      'Find C', raw`$C = B + D = (1 - m, 1 + m)$, so the slope of $AC$ is $$\frac{1 + m}{1 - m}$$`)),
  ],
  functions: [
    q(raw`If $f(1) = 2$ and $f(x + 2) = x \cdot f(x - 2)$, find $f(9)$.`, number('42'), steps(
      'Use x = 3', raw`$$f(5) = 3 \cdot f(1) = 6$$`,
      'Use x = 7', raw`$$f(9) = 7 \cdot f(5) = 42$$`)),
    q(raw`A church steeple has the shape of a right circular cone, as shown. At the base ($h = 0$), the radius is 8 feet. At $h = 12$ feet, the radius is 2 feet. Find the function $r(h)$ that gives the radius in terms of the height.`, expression('8 - h/2'), steps(
      'Find how fast it shrinks', raw`The radius loses 6 feet over 12 feet of height: $\frac12$ foot for each foot.`,
      'Start at 8', raw`$$r(h) = 8 - \tfrac12h$$`), { figure: 'o4-2005-4' }),
    q(raw`Let $f(x) = 2x - 1$ and $g(x) = \frac1x$. If $h^{-1}(x) = f(g(x))$, find the sum of all integer values of $x$ for which $h(x)$ is an integer.`, number('-4'), steps(
      'Write the inverse', raw`$$h^{-1}(x) = \frac2x - 1$$`,
      'Find h', raw`$$x = \frac2y - 1$$ $$y = \frac{2}{x + 1}$$`,
      'Use the factors of 2', raw`$x + 1$ must be 1, $-1$, 2 or $-2$. So $x$ is 0, $-2$, 1 or $-3$.`,
      'Add', raw`$$0 - 2 + 1 - 3 = -4$$`),
    review('wording', raw`It asks for all values of $x$, and the key says “no solution.”`, raw`It asks for all integer values of $x$, and the answer is $-4$.`, raw`$h(x) = \frac{2}{x + 1}$. If $x$ can be any number, there is no end of them, such as $x = -\frac13$, where $h$ is 3. With integers there are four.`)),
  ],
  'trig-mechanics': [
    q(raw`In right triangle $ABC$, $a$ and $b$ are the legs and $c$ is the hypotenuse. Angle $\theta$ is across from $a$. Find $(\cot\theta)(\sec\theta)$ in terms of $a$, $b$, and/or $c$.`, expression('c/a', { also: ['√(a^2 + b^2)/a'] }), steps(
      'Write each one', raw`$\cot\theta = \frac ba$ and $\sec\theta = \frac cb$.`,
      'Multiply', raw`$$\frac ba \cdot \frac cb = \frac ca$$`),
    review('wording', raw`It doesn't say which angle $\theta$ is. A figure seems to be missing.`, raw`It says that $c$ is the hypotenuse and that $\theta$ is across from $a$.`, raw`The key's $\frac ca$ fits this.`)),
    q(raw`For small values of $\theta$, $\tan\theta$ approximately equals $\sin\theta$. Find the greatest positive integer value of $\theta$ in degrees, where $\theta < 45°$, such that $\tan\theta - \sin\theta < \frac{1}{50}$.`, degrees('19'), steps(
      'Try some values', raw`The difference grows as $\theta$ grows. At 19° it is $0.3443 - 0.3256 = 0.0188$. At 20° it is $0.3640 - 0.3420 = 0.0220$.`,
      'Compare with 0.02', raw`19° is under and 20° is over, so the answer is 19.`)),
    q(raw`While riding at 6000 feet altitude over flat ground in a hot air balloon, Elmer spots his own house at a 3° angle of depression 28° to the right of the balloon's heading. If Elmer's balloon continues at the same altitude and heading, what will be the greatest angle of depression to Elmer's house? Express your answer in degrees, rounded to the nearest tenth of a degree.`, degrees('6.4'), steps(
      'Find the distance along the ground', raw`$$\frac{6000}{\tan 3°} \approx 114487$$`,
      'Find the closest he gets', raw`That is across from 28° in a right triangle: $$114487\sin 28° \approx 53748$$`,
      'Find the angle', raw`$$\tan\theta = \frac{6000}{53748}$$ $$\theta \approx 6.4°$$`)),
  ],
});
