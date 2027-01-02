// February 2000, Meet 4. See `older` in helpers.js.
import { raw, number, degrees, expression, interval, pair, equation, steps, q, review, older4 } from './helpers.js';

export default older4('2000-02', 'February 2000', {
  logs: [
    q(raw`Find the value of $\log_8\sqrt[3]{16}$.`, number('4/9'), steps(
      'Write the number as a power of 2', raw`$$\sqrt[3]{16} = 2^{\frac43}$$`,
      'Write the base as a power of 2', raw`$8 = 2^3$, so divide the powers: $$\tfrac43 \div 3 = \tfrac49$$`)),
    q(raw`Simplify completely for positive $x$ and $y$: $$\frac{\log(x^2y) - \log y}{2} + \log\frac1x$$`, number('0'), steps(
      'Subtract the logs', raw`$$\log\frac{x^2y}{y} = \log x^2 = 2\log x$$`,
      'Divide by 2 and add', raw`$$\log x + \log\tfrac1x = \log x - \log x = 0$$`)),
    q(raw`Find all values of $x$ such that $$2\log_7(x + 3) = \log_7(x^2 - 9) + \log_7(x - 1)$$`, number('5'), steps(
      'Write each side as one log', raw`$$(x + 3)^2 = (x^2 - 9)(x - 1)$$`,
      'Divide by x + 3', raw`$x + 3$ must be positive, so we can divide: $$x + 3 = (x - 3)(x - 1)$$ $$x^2 - 5x = 0$$`,
      'Check', raw`$x = 0$ makes $x - 1$ negative, so it fails. At 5: $64 = 16 \cdot 4$.`)),
  ],
  coordinate: [
    q(raw`Find the equation of the line that is parallel to the line which passes through the points $(-2, 3)$ and $(15, -1)$, and that contains the point $(17, 19)$. Express the answer in standard form or slope-intercept form.`, equation('y = -4/17 x + 23'), steps(
      'Find the slope', raw`$$\frac{-1 - 3}{15 - (-2)} = -\frac{4}{17}$$`,
      'Use the point', raw`$$19 = -\tfrac{4}{17}(17) + b$$ $$b = 23$$`,
      'Write the line', raw`$$y = -\tfrac{4}{17}x + 23$$ In standard form it is $4x + 17y = 391$.`)),
    q(raw`The medians of a triangle all meet at the same point, called a centroid. Find the centroid of $\triangle ABC$, if $A = (2, 3)$, $B = (5, 10)$ and $C = (0, 1)$.`, pair('7/3', '14/3'), steps(
      'Average the corners', raw`The centroid is the average of the three points: $$\left(\tfrac{2 + 5 + 0}{3}, \tfrac{3 + 10 + 1}{3}\right)$$ $$= \left(\tfrac73, \tfrac{14}{3}\right)$$`)),
    q(raw`The line $5x + 2y = 7$ is reflected across the main diagonal $y = x$. The new line is reflected across the $y$-axis. That line is rotated 90° clockwise about the origin. Find the equation of the last line.`, equation('5x + 2y = 7'), steps(
      'Reflect across y = x', raw`Swap $x$ and $y$: $$2x + 5y = 7$$`,
      'Reflect across the y-axis', raw`Switch the sign of $x$: $$-2x + 5y = 7$$`,
      'Turn it', raw`A 90° clockwise turn moves $(x, y)$ to $(y, -x)$. So put $-y$ in for $x$, and $x$ in for $y$: $$2y + 5x = 7$$ It is back where it began.`),
    review('wording', raw`It lists the three moves but never says what to find.`, raw`It asks for the equation of the last line.`, raw`The key is an equation of a line, $5x + 2y = 7$, so that must be the question.`)),
  ],
  functions: [
    q(raw`Suppose $f(x) = 2x - 1$ and $g(x) = 6 - 4x$ for all $x$. Suppose further that there exists a function $h(x)$ such that $f(g(h(x))) = 3x$ for all $x$. Find $h(2)$.`, number('5/8'), steps(
      'Use x = 2', raw`$$f(g(h(2))) = 6$$`,
      'Undo f', raw`$$2g - 1 = 6$$ $$g = \tfrac72$$`,
      'Undo g', raw`$$6 - 4h = \tfrac72$$ $$h = \tfrac58$$`)),
    q(raw`$f(x)$ has a domain of the natural numbers 1 through 8 and obeys this chart: $$\begin{array}{c|cccccccc} x & 1 & 2 & 3 & 4 & 5 & 6 & 7 & 8 \\ \hline f(x) & 8 & 1 & 2 & 3 & 4 & 5 & 6 & 7 \end{array}$$ $f^{-1}(x)$ is the inverse function of $f(x)$. Find $$f^{-1}(f(f(f^{-1}(f(f^{-1}(3))))))$$`, number('3'), steps(
      'Start inside', raw`$f^{-1}(3) = 4$, and then $f(4) = 3$. An inverse undoes its function.`,
      'Keep going out', raw`$f^{-1}(3) = 4$, $f(4) = 3$, $f(3) = 2$, and last $f^{-1}(2) = 3$.`),
    review('answer', raw`The key says 4.`, raw`The answer is 3.`, raw`There are three $f$s and three $f^{-1}$s, so they all undo each other and leave 3.`)),
    q(raw`If $f(x) = \frac{4}{x^2 - x - 6}$ and $g(x) = \frac{1}{x + 1}$, find the domain of $g \circ f(x)$.`, interval('x ≠ -2, -1, 2, 3', { show: 'all real numbers except -2, -1, 2 and 3' }), steps(
      'Find where f has no value', raw`$$(x - 3)(x + 2) = 0$$ So $x$ can't be 3 or $-2$.`,
      'Find where g has no value', raw`$g$ can't take $-1$: $$\frac{4}{x^2 - x - 6} = -1$$ $$x^2 - x - 2 = 0$$ $$(x - 2)(x + 1) = 0$$ So $x$ can't be 2 or $-1$.`)),
  ],
  'trig-mechanics': [
    q(raw`Find the exact length of segment $BF$, given $AB = AF = 6$.`, expression('6√3', { form: 'simplest' }), steps(
      'Split the triangle', raw`The height from $A$ cuts $\angle A$ into two 60° angles and cuts $BF$ in half.`,
      'Use sine', raw`Half of $BF$ is $6\sin 60° = 3\sqrt3$, so $$BF = 6\sqrt3$$`), { figure: 'o4-2000-3' }),
    q(raw`Find the degree measure of angle $D$ to the nearest 10th of a degree.`, degrees('64.3'), steps(
      'Use the law of cosines', raw`$$\cos D = \frac{8^2 + (6\sqrt3)^2 - 10^2}{2(8)(6\sqrt3)}$$ $$= \frac{72}{96\sqrt3} \approx 0.4330$$`,
      'Use inverse cosine', raw`$$D \approx 64.3°$$`), { figure: 'o4-2000-4' }),
    q(raw`A surveyor uses a transit, which is sitting on a 5-foot tripod at the edge of a river, to estimate, to the nearest 10th of a foot, the height of a tree on the edge of the opposite shore. The angle of elevation to the top of the tree is 13°40′. He then makes an acute triangle $ABC$, where $C$ is where the tripod sits, $A$ is a spot on the water's edge 210 feet downstream, and $B$ is the tree. If $m\angle ACB = 72°50'$ and $m\angle CAB = 65°30'$, find the surveyor's answer.`, number('74.9', { units: ['feet', 'ft'] }), steps(
      'Find the third angle', raw`$$180° - 72°50' - 65°30' = 41°40'$$`,
      'Use the law of sines', raw`$CB$ is across from angle $A$: $$CB = \frac{210\sin 65°30'}{\sin 41°40'} \approx 287.44$$`,
      'Find the height', raw`The transit is 5 feet up: $$287.44\tan 13°40' + 5 \approx 74.9$$`)),
  ],
});
