// February 2009, Meet 4. See `older` in helpers.js.
import { raw, number, expression, all, steps, q, review, older4 } from './helpers.js';

export default older4('2009-02', 'February 2009', {
  literal: [
    q(raw`If $m^2 + mt = r^2 - rt$, express $t$ in terms of $m$ and $r$ in simplest form.`, expression('r - m'), steps(
      'Get the t terms together', raw`$$mt + rt = r^2 - m^2$$ $$t(m + r) = (r - m)(r + m)$$`,
      'Divide', raw`$$t = r - m$$`)),
    q(raw`If $a = b - 3mp$ and $t = mb + 2p$, solve for $a$ in terms of $b$, $p$, and $t$. Express it in simplest form.`, expression('(b^2 + 6p^2 - 3pt)/b'), steps(
      'Solve for m', raw`$$m = \frac{t - 2p}{b}$$`,
      'Put it in', raw`$$a = b - \frac{3p(t - 2p)}{b}$$ $$a = \frac{b^2 - 3pt + 6p^2}{b}$$`)),
    q(raw`Find the sum of the numbers between 200 and 400 which when divided by 8 have a remainder of 7 and when divided by 6 have a remainder of 5.`, number('2392'), steps(
      'See what they share', raw`Each is 1 less than a multiple of both 8 and 6, so 1 less than a multiple of 24.`,
      'List them', raw`$$215, 239, 263, 287, 311, 335, 359, 383$$`,
      'Add', raw`There are 8, and they average 299: $$8(299) = 2392$$`)),
  ],
  logs: [
    q(raw`Express in simplest form: $$\log_8\sqrt[3]{16} - \log_{16}\sqrt8$$`, number('5/72'), steps(
      'Find the first log', raw`$\sqrt[3]{16} = 2^{\frac43}$ and $8 = 2^3$: $$\tfrac43 \div 3 = \tfrac49$$`,
      'Find the second log', raw`$\sqrt8 = 2^{\frac32}$ and $16 = 2^4$: $$\tfrac32 \div 4 = \tfrac38$$`,
      'Subtract', raw`$$\tfrac{32}{72} - \tfrac{27}{72} = \tfrac{5}{72}$$`),
    review('answer', raw`The key says $\frac{5}{27}$.`, raw`The answer is $\frac{5}{72}$.`, raw`The two digits on the bottom of the key are switched.`)),
    q(raw`If $\log_5 10 = 1.43$, find $\log_{10} 5$. Express the answer to the nearest 100th.`, number('0.70'), steps(
      'Swap the base and the number', raw`That flips the log: $$\frac{1}{1.43} \approx 0.70$$`)),
    q(raw`Find all values of $x$ such that $$2\log_4(3x + 5) - \log_4(13x + 11) = 1.5$$`, all('9', '-7/9'), steps(
      'Write one log', raw`$4^{1.5} = 8$: $$\frac{(3x + 5)^2}{13x + 11} = 8$$`,
      'Solve', raw`$$9x^2 + 30x + 25 = 104x + 88$$ $$9x^2 - 74x - 63 = 0$$ $$(9x + 7)(x - 9) = 0$$`,
      'Check', raw`Both make $3x + 5$ and $13x + 11$ positive, so both work.`)),
  ],
  coordinate: [
    q(raw`Find the value of the slope of the perpendicular bisector to the line segment with endpoints $(a, 2a)$ and $(b, 2b)$, for any values of $a$ and $b$, provided $a \ne b$.`, number('-1/2'), steps(
      'Find the slope of the segment', raw`$$\frac{2b - 2a}{b - a} = 2$$`,
      'Flip it and switch the sign', raw`$$-\tfrac12$$`),
    review('answer', raw`The key says $\frac12$.`, raw`The answer is $-\frac12$.`, raw`The segment has a slope of 2, and perpendicular slopes multiply to $-1$. The key lost its minus sign.`)),
    q(raw`Line $A$ passes through the origin and point $P$ in the first quadrant. Line $B$ passes through the origin and the reflection of $P$ about the line $y = x$. If the slope of $A$ is $m$, find the slope of $B$.`, expression('1/m'), steps(
      'Pick a point', raw`Let $P = (1, m)$. Its reflection is $(m, 1)$.`,
      'Find the slope', raw`$$\tfrac1m$$`)),
    q(raw`On a mechanical graph, a straight metal rod representing the line $y = 2x - 18$ is nailed to its $x$-intercept so that it is free to turn about the nail. If the rod is then turned so that it has a slope of $m$ on the graph, what is its $y$-intercept?`, expression('-9m'), steps(
      'Find the nail', raw`$2x - 18 = 0$ at $x = 9$.`,
      'Write the new line', raw`$$y = m(x - 9)$$ At $x = 0$ it is $-9m$.`)),
  ],
  functions: [
    q(raw`If $$f(x) = \begin{cases} 3x + 5 & \text{for } x < -3 \\ 2x - 3 & \text{for } -3 \le x \le 2 \\ 5x + 1 & \text{for } x > 2 \end{cases}$$ find $$\frac{f(8) + f(-4)}{f(-1) - f(f(-3))}$$`, number('2'), steps(
      'Find the top', raw`$f(8) = 41$ and $f(-4) = -7$: $$41 - 7 = 34$$`,
      'Find the bottom', raw`$f(-1) = -5$. $f(-3) = -9$, and $f(-9) = -22$: $$-5 + 22 = 17$$`,
      'Divide', raw`$$\tfrac{34}{17} = 2$$`)),
    q(raw`If $f(1 - x) = -2x - 1$, find $f(7)$.`, number('11'), steps(
      'Find x', raw`$$1 - x = 7$$ $$x = -6$$`,
      'Put it in', raw`$$-2(-6) - 1 = 11$$`)),
    q(raw`Let $f(x) = \sqrt{4 - \sqrt{2 - x}}$. How many integers are in the domain of $f(x)$?`, number('17', { units: ['integers'] }), steps(
      'Use the inside root', raw`$$2 - x \ge 0$$ $$x \le 2$$`,
      'Use the outside root', raw`$$\sqrt{2 - x} \le 4$$ $$2 - x \le 16$$ $$x \ge -14$$`,
      'Count', raw`From $-14$ to 2 there are $14 + 1 + 2 = 17$.`)),
  ],
  'trig-mechanics': [
    q(raw`Consider the six trig functions sin, cos, tan, cot, sec, and csc on the domain $0° \le \theta \le 180°$. How many of the six functions can have a value of 0.8?`, number('4'), steps(
      'Check sine and cosine', raw`Both can be anything from 0 to 1 here, so both work.`,
      'Check tangent and cotangent', raw`Both can be any positive number, so both work.`,
      'Check secant and cosecant', raw`These are never between $-1$ and 1, so neither works. That makes 4.`)),
    q(raw`$\theta$ is an angle in a right triangle. If $\tan\theta = 2\cot\theta$, find $\sin\theta$. Give the exact answer.`, expression('√6/3'), steps(
      'Find the tangent', raw`$$\tan^2\theta = 2$$ $$\tan\theta = \sqrt2$$`,
      'Draw the triangle', raw`The legs are $\sqrt2$ and 1, so the hypotenuse is $\sqrt3$: $$\sin\theta = \frac{\sqrt2}{\sqrt3} = \frac{\sqrt6}{3}$$`)),
    q(raw`A surveyor, at the water's edge, sighted the top of a tree directly across a river at an angle of elevation of 6°25′. He then walked 260 ft. downstream and sighted the top of the tree at 5°26′. If the instrument used for the sighting is 5 ft. from the ground, how tall is the tree? Give the answer to the nearest 10th of a foot.`, number('51.3', { units: ['ft', 'ft.', 'feet'] }), steps(
      'Write both distances', raw`Let $h$ be the part above the instrument. The distances across the ground are $$\frac{h}{\tan 6°25'} \approx 8.892h$$ $$\frac{h}{\tan 5°26'} \approx 10.514h$$`,
      'Use the right angle', raw`He walked along the river, so the second distance is a hypotenuse: $$(10.514h)^2 - (8.892h)^2 = 260^2$$`,
      'Solve', raw`$$h \approx 46.3$$ $$46.3 + 5 = 51.3$$`)),
  ],
});
