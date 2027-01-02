// January 1990, Meet 4. See `older` in helpers.js.
import { raw, number, expression, interval, equations, steps, q, review, older4 } from './helpers.js';

export default older4('1990-01', 'January 1990', {
  logs: [
    q(raw`Find $x$ if $$\log x - 4\log 3 = -2$$ Each log is base 10.`, number('81/100'), steps(
      'Put the logs together', raw`$$\log x - \log 3^4 = -2$$ $$\log\frac{x}{81} = -2$$`,
      'Write it as a power', raw`$$\frac{x}{81} = 10^{-2}$$ $$x = \tfrac{81}{100}$$`),
    review('wording', raw`The equation is $\log(x - 4) \cdot \log 3 = -2$.`, raw`The equation is $\log x - 4\log 3 = -2$.`, raw`As printed, $x$ would be about 4.00006. The key's $\frac{81}{100}$ fits $\log x - 4\log 3 = -2$, so the parentheses seem to be in the wrong place.`)),
    q(raw`Find the numerical value of $N$ if $$N = (\log_6 24 - \log_6 12) \cdot \log_8 36$$`, number('2/3'), steps(
      'Subtract the logs', raw`$$\log_6\tfrac{24}{12} = \log_6 2$$`,
      'Multiply', raw`$\log_8 36 = 2\log_8 6$, and the 6s cancel in a chain: $$2\log_6 2 \cdot \log_8 6 = 2\log_8 2$$`,
      'Finish', raw`$8^{\frac13} = 2$, so $$2 \cdot \tfrac13 = \tfrac23$$`)),
    q(raw`If $\log_{10} 2 = b$, $\log_{10} 3 = a$, and $5^x \cdot 6^{1 - x} = \frac12$, find $x$ in terms of $a$ and $b$.`, expression('(a + 2b)/(a + 2b - 1)'), steps(
      'Write the logs you need', raw`$$\log 5 = \log\tfrac{10}{2} = 1 - b$$ $$\log 6 = a + b$$`,
      'Take the log of both sides', raw`$$x(1 - b) + (1 - x)(a + b) = -b$$`,
      'Solve', raw`$$x(1 - a - 2b) = -a - 2b$$ $$x = \frac{a + 2b}{a + 2b - 1}$$`)),
  ],
  coordinate: [
    q(raw`Find the value of $k$ so that the two straight lines $x - y = 6$ and $kx + 2y = -3$ are parallel.`, number('-2'), steps(
      'Find the slopes', raw`The first line has a slope of 1. The second has a slope of $-\frac k2$.`,
      'Make them equal', raw`$$-\tfrac k2 = 1$$ $$k = -2$$`)),
    q(raw`The vertices of a right triangle are $P(3, -3)$, $Q(2, 0)$, and $R(-3, -5)$. Find the length of the line segment joining the vertex of the right angle to the midpoint of the hypotenuse.`, expression('5√2/2'), steps(
      'Find the right angle', raw`$PQ$ has a slope of $-3$ and $PR$ has a slope of $\frac13$. Their product is $-1$, so the right angle is at $P$ and $QR$ is the hypotenuse.`,
      'Use the midpoint', raw`The midpoint of the hypotenuse is the same distance from all three corners: half of $QR$.`,
      'Find it', raw`$$QR = \sqrt{5^2 + 5^2} = 5\sqrt2$$ $$\tfrac12 \cdot 5\sqrt2 = \frac{5\sqrt2}{2}$$`)),
    q(raw`Find the equations of the angle bisectors of the lines whose equations are $12x + 5y = 5$ and $3x - 4y = 3$. Express your answers in $ax + by + c = 0$ form.`, equations('3x + 11y + 2 = 0', '99x - 27y - 64 = 0'), steps(
      'Use equal distances', raw`A point on a bisector is the same distance from both lines: $$\frac{12x + 5y - 5}{13} = \pm\frac{3x - 4y - 3}{5}$$`,
      'Use the plus sign', raw`$$60x + 25y - 25 = 39x - 52y - 39$$ $$21x + 77y + 14 = 0$$ $$3x + 11y + 2 = 0$$`,
      'Use the minus sign', raw`$$60x + 25y - 25 = -39x + 52y + 39$$ $$99x - 27y - 64 = 0$$`)),
  ],
  functions: [
    q(raw`If function $f$ is defined by $f(x) = x - 2$ and relation $F$ is defined by $F(x, y) = y^2 + x$, find $F(3, f(4))$.`, number('7'), steps(
      'Find f(4)', raw`$$4 - 2 = 2$$`,
      'Put x = 3 and y = 2 in F', raw`$$2^2 + 3 = 7$$`)),
    q(raw`Given $$f(x) = \sqrt{4 + 3x - x^2}$$ $$g(x) = \sqrt{9x^2 - 25}$$ find all values of $x$ which belong to the domain of $f$ that are also in the domain of $g$.`, interval('5/3 ≤ x ≤ 4'), steps(
      'Find the domain of f', raw`$$4 + 3x - x^2 \ge 0$$ $$(4 - x)(1 + x) \ge 0$$ So $-1 \le x \le 4$.`,
      'Find the domain of g', raw`$$x^2 \ge \tfrac{25}{9}$$ So $x \ge \frac53$ or $x \le -\frac53$.`,
      'Find where they overlap', raw`$-\frac53$ is less than $-1$, so only the right part overlaps: $$\tfrac53 \le x \le 4$$`)),
    q(raw`Let $f(x) = tx + t$, where $t \ne 0$. If $f(f(x)) = 4t$ and $f^{-1}(x) = \frac{3}{t^2}$, then what is the numerical value of $t$?`, number('-1'), steps(
      'Use the first fact', raw`$$t \cdot f(x) + t = 4t$$ $$f(x) = 3$$`,
      'Use the second fact', raw`$f^{-1}(x) = \frac{3}{t^2}$ means $f$ of $\frac{3}{t^2}$ is $x$: $$x = \frac3t + t$$`,
      'Put x in f', raw`$$t\left(\tfrac3t + t\right) + t = 3$$ $$t^2 + t = 0$$ $t$ isn't 0, so $t = -1$.`)),
  ],
});
