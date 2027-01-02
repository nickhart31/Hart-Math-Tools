// February 1992, Meet 4. See `older` in helpers.js.
import { raw, number, interval, equation, equations, steps, q, p, review, older4 } from './helpers.js';

export default older4('1992-02', 'February 1992', {
  logs: [
    q(raw`Solve: $$\log_6(x + 2) + \log_6(x - 3) = 1$$`, number('4'), steps(
      'Write one log', raw`$$\log_6(x + 2)(x - 3) = 1$$ $$(x + 2)(x - 3) = 6$$`,
      'Solve', raw`$$x^2 - x - 12 = 0$$ $$(x - 4)(x + 3) = 0$$`,
      'Check', raw`$x = -3$ makes $x + 2$ negative, so it fails. At 4: $\log_6(6 \cdot 1) = 1$.`)),
    q(raw`Find $\log_b\sqrt[3]{\frac78}$, if $\log_b 7 = 0.6263$ and $\log_b 4 = 0.4462$. Round your answer to 4 decimal places.`, number('-0.0143'), steps(
      'Find the log of 8', raw`$\log_b 2$ is half of $\log_b 4$, which is 0.2231. So $$\log_b 8 = 3(0.2231) = 0.6693$$`,
      'Use the cube root', raw`$$\tfrac13(0.6263 - 0.6693) = \tfrac13(-0.0430)$$ $$\approx -0.0143$$`),
    review('answer', raw`The key says $-0.0144$.`, raw`The answer is $-0.0143$.`, raw`$-0.0430 \div 3 = -0.01433$, which rounds to $-0.0143$.`)),
    q(raw`Express $\log_{13} 462$ as a number correct to four decimal places. You need a calculator for this one.`, number('2.3921'), steps(
      'Change the base', raw`$$\log_{13} 462 = \frac{\log 462}{\log 13}$$`,
      'Divide', raw`$$\frac{2.66464}{1.11394} \approx 2.3921$$`)),
  ],
  coordinate: [
    q(raw`Find the equation of the line that passes through the midpoint of $(3, 4)$ and $(-2, 1)$ and is perpendicular to the line that connects these points. Write it as $Ax + By + C = 0$, where $A$, $B$ and $C$ are integers with a greatest common factor of 1.`, equation('5x + 3y - 10 = 0'), steps(
      'Find the midpoint', raw`$$\left(\tfrac12, \tfrac52\right)$$`,
      'Find the slope', raw`The line through the points has a slope of $\frac35$, so the new slope is $-\frac53$.`,
      'Write the line', raw`A slope of $-\frac53$ means $5x + 3y$ stays the same: $$5\left(\tfrac12\right) + 3\left(\tfrac52\right) = 10$$ $$5x + 3y - 10 = 0$$`)),
    q(raw`Find the value of $k$ so that the lines $kx + y + 2 = 0$ and $2x - ky - 5 = 0$ intersect at $(1, 1)$.`, number('-3'), steps(
      'Use the first line', raw`$$k + 1 + 2 = 0$$ $$k = -3$$`,
      'Check the second line', raw`$$2 + 3 - 5 = 0$$`)),
    q(raw`Find the equations of the lines that contain the point $(-2, 3)$ and whose intercepts add up to 6. Write them as $Ax + By + C = 0$, where $A$, $B$ and $C$ are integers with a greatest common factor of 1.`, equations('3x - y + 9 = 0', 'x + 2y - 4 = 0'), steps(
      'Use the intercepts', raw`Let the $x$-intercept be $p$. The $y$-intercept is $6 - p$: $$\frac xp + \frac{y}{6 - p} = 1$$`,
      'Put in the point', raw`$$\frac{-2}{p} + \frac{3}{6 - p} = 1$$ $$-2(6 - p) + 3p = p(6 - p)$$`,
      'Solve', raw`$$p^2 - p - 12 = 0$$ $$(p - 4)(p + 3) = 0$$`,
      'Write each line', raw`$p = 4$: $\frac x4 + \frac y2 = 1$, which is $x + 2y - 4 = 0$. $p = -3$: $-\frac x3 + \frac y9 = 1$, which is $3x - y + 9 = 0$.`)),
  ],
  functions: [
    q(raw`Evaluate $$\frac{f(-2) + f(3)}{f(0) + f(10)}$$ if $$f(x) = \begin{cases} 3x & \text{if } x \le -2 \\ 2x - 2 & \text{if } -2 < x \le 3 \\ 7 - x & \text{if } x > 3 \end{cases}$$`, number('2/5'), steps(
      'Find each value', raw`$f(-2) = 3(-2) = -6$. $f(3) = 6 - 2 = 4$. $f(0) = -2$. $f(10) = 7 - 10 = -3$.`,
      'Put them in', raw`$$\frac{-6 + 4}{-2 - 3} = \frac{-2}{-5} = \frac25$$`)),
    q(raw`Let $f(x) = 4x + 6$ and $g(x) = 3x + k$. Determine $k$ so that $(f \circ g)(x) = (g \circ f)(x)$.`, number('4'), steps(
      'Write each side', raw`$$f(g(x)) = 4(3x + k) + 6$$ $$g(f(x)) = 3(4x + 6) + k$$`,
      'Compare', raw`Both have $12x$: $$4k + 6 = 18 + k$$ $$k = 4$$`)),
    q(raw`Let $f(x) = (x^2 + 1)^2$. It has no inverse over all real numbers. But it has one on $x \ge 0$, and another one on $x \le 0$. Find the domain of $f^{-1}(x)$, which is the same for both.`, interval('x ≥ 1'), steps(
      'Swap domain and range', raw`The domain of $f^{-1}$ is the range of $f$.`,
      'Find the range', raw`$x^2 + 1$ is at least 1 on either side of 0, and it grows without end. So its square is at least 1 too: $x \ge 1$.`),
    review('wording', raw`It writes $f(x)$ as a root with an index of $\frac12$, and says “For certain intervals of $x$ in the domain of $f$… the inverse function does not exist. Find the domain of $f^{-1}(x)$ for each interval.”`, raw`It writes $(x^2 + 1)^2$, and names the two parts where $f$ has an inverse.`, raw`A root with an index of $\frac12$ is the same as a square. I think the PDF means the two halves of the graph. The key's $x \ge 1$ fits both.`)),
  ],
});
