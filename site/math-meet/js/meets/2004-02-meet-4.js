// February 2004, Meet 4. See `older` in helpers.js.
import { raw, number, degrees, expression, interval, equation, steps, q, p, older4 } from './helpers.js';

export default older4('2004-02', 'February 2004', {
  literal: [
    q(raw`Find the numerical value of $a$ in simplest form, if $$\frac{ap + 2p}{3m + am} = \frac{5p}{2m}$$ Assume $p \ne 0$.`, number('-11/3'), steps(
      'Factor and cancel', raw`$$\frac{p(a + 2)}{m(3 + a)} = \frac{5p}{2m}$$ $$\frac{a + 2}{a + 3} = \frac52$$`,
      'Solve', raw`$$2a + 4 = 5a + 15$$ $$a = -\tfrac{11}{3}$$`)),
    q(raw`There are 12 trays of eggs in a case, so $T = 12C$. There are $2\frac12$ dozen eggs per tray, so $D = \frac52T$. There are 3 eggs per omelet, so $O = 4D$. It takes 17 bites to eat an omelet, so $B = 17(O)$. How many bites does it take to eat 2 cases of eggs made into omelets (find $B$ if $C = 2$)?`, number('4080', { units: ['bites'] }), steps(
      'Go down the list', raw`$$T = 24 \qquad D = 60$$ $$O = 240$$`,
      'Find the bites', raw`$$17(240) = 4080$$`)),
    q(raw`Mrs. Gibbs, the seventh grade teacher, wants to give pencils to her talented and gifted math students to start the year. If she expects 6, 7, 8, or 9 students, what is the least number of pencils she should buy to make sure that each gets the same amount?`, number('504', { units: ['pencils'] }), steps(
      'Find the LCM', raw`6, 7, 8 and 9 need $2^3$, $3^2$ and 7: $$8 \cdot 9 \cdot 7 = 504$$`)),
  ],
  logs: [
    q(raw`Let $F$ be the future flow rate of the Bridal Veil Falls, $R$ the flow rate of the Falls in 2003, and $t$ the number of elapsed years since 2003. The log equation giving the future flow rate is $$\log F = \log R + t \cdot \log(.9)$$ In terms of $R$, find the flow rate in 2005 ($t = 2$).`, expression('0.81r', { show: '0.81R' }), steps(
      'Use t = 2', raw`$$\log F = \log R + \log(.9)^2$$`,
      'Write one log', raw`$$\log F = \log .81R$$ $$F = .81R$$`)),
    q(raw`Find $N$ if $\log_{13} N < 3$, $\log_3 N > 7$, and $N$ is a multiple of 10.`, number('2190'), steps(
      'Write them as powers', raw`$$N < 13^3 = 2197$$ $$N > 3^7 = 2187$$`,
      'Pick the multiple of 10', raw`Only 2190 is between them.`)),
    q(raw`Let $A = \log 2$ and $B = \log_2 3$. Express the following in simplest terms using $A$ and $B$, without using logs or exponents: $$\frac{\log\left(\left(\frac32\right)^{\log\frac{256}{243}}\right)}{\log\frac23}$$`, expression('5ab - 8a', { show: '5AB - 8A' }), steps(
      'Move the power out', raw`$$\frac{\log\frac{256}{243} \cdot \log\frac32}{\log\frac23}$$`,
      'Cancel', raw`$\log\frac32 = -\log\frac23$, so this is $$-\log\tfrac{256}{243} = \log 3^5 - \log 2^8$$`,
      'Use A and B', raw`$\log 3 = \log 2 \cdot \log_2 3 = AB$: $$5AB - 8A$$`)),
  ],
  coordinate: [
    q(raw`Find the equation of the line in slope-intercept form which crosses the $y$-axis at 10 and is perpendicular to the line $y = -\frac25x + 3$.`, equation('y = 5/2 x + 10'), steps(
      'Flip the slope and switch the sign', raw`The new slope is $\frac52$: $$y = \tfrac52x + 10$$`)),
    q(raw`Triangle $ABC$ has vertices $A(1, 4)$, $B(5, 2)$, and $C(-2, 9)$. Find the equation of the line which contains the median to $AC$. Express your answer in $Ax + By = C$ form, where $A$, $B$, and $C$ are relatively prime.`, equation('9x + 11y = 67', 'standard'), steps(
      'Find the midpoint of AC', raw`$$\left(-\tfrac12, \tfrac{13}{2}\right)$$`,
      'Find the slope from B', raw`$$\frac{\frac{13}{2} - 2}{-\frac12 - 5} = \frac{9}{-11}$$`,
      'Write the line', raw`A slope of $-\frac{9}{11}$ means $9x + 11y$ stays the same. At $B$ it is $45 + 22 = 67$. $$9x + 11y = 67$$`)),
    q(raw`Line $A$ crosses the $y$-axis at $\frac14$ and the $x$-axis at $\frac13$. Line $B$ is parallel to line $A$ and has positive $x$- and $y$-intercepts whose sum is 70. Find the distance between line $A$ and line $B$.`, number('119/5'), steps(
      'Write line A', raw`$$3x + 4y = 1$$`,
      'Write line B', raw`It is $3x + 4y = c$, with intercepts $\frac c3$ and $\frac c4$: $$\tfrac{7c}{12} = 70$$ $$c = 120$$`,
      'Find the distance', raw`$$\frac{120 - 1}{\sqrt{3^2 + 4^2}} = \frac{119}{5}$$`)),
  ],
  functions: [
    q(raw`The domain of a function has six distinct elements. What is the maximum number of distinct elements in the range?`, number('6'), steps(
      'Use the meaning of a function', raw`Each number in the domain goes to just one number in the range. The most there can be is a different one for each: 6.`)),
    q(raw`Find the inverse of the function $f$, if $f(x) = \frac{x + 5}{x - 10}$.`, expression('(10x + 5)/(x - 1)'), steps(
      'Swap x and y', raw`$$x = \frac{y + 5}{y - 10}$$ $$xy - 10x = y + 5$$`,
      'Solve for y', raw`$$y(x - 1) = 10x + 5$$ $$y = \frac{10x + 5}{x - 1}$$`)),
    q(raw`If $f(x) = \frac{1}{x - 5}$, $g(x) = \sqrt{5 - x}$, and $h(x) = \sqrt{x^2 - 9}$, find the domain of $f(g(h(x)))$.`, interval('-√34 ≤ x ≤ -3 or 3 ≤ x ≤ √34'), steps(
      'Use h', raw`$x^2 - 9 \ge 0$, so $x \ge 3$ or $x \le -3$.`,
      'Use g', raw`$$\sqrt{x^2 - 9} \le 5$$ $$x^2 \le 34$$`,
      'Use f', raw`$g$ can't be 5. It is at most $\sqrt5$, so that never happens.`,
      'Put them together', raw`$-\sqrt{34} \le x \le -3$ or $3 \le x \le \sqrt{34}$`)),
  ],
  'trig-mechanics': [
    q(raw`Convert 2.5 radians to degree measure, rounded to the nearest 1000th of a degree.`, degrees('143.239'), steps(
      'Multiply by 180/π', raw`$$2.5 \cdot \frac{180}{\pi} \approx 143.239$$`)),
    q(raw`Find the perimeter of the triangle in the figure. Express your answer to the nearest thousandth of a unit.`, number('18.867', { units: ['units'] }), steps(
      'Find the other sides', raw`$$6\tan 40° \approx 5.0346$$ $$\frac{6}{\cos 40°} \approx 7.8324$$`,
      'Add', raw`$$6 + 5.0346 + 7.8324 = 18.867$$`), { figure: 'o4-2004-4' }),
    q(raw`Find the area of the kite $ABCD$, given that angles $A$, $B$ and $C$ are all 80° and $AB = 8$. Give the answer to the nearest 10th.`, number('46.8'), steps(
      'Draw AC', raw`Triangle $ABC$ has two sides of 8 with 80° between them: $$\tfrac12(8)(8)\sin 80° \approx 31.51$$ $$AC = 16\sin 40° \approx 10.285$$`,
      'Find the other triangle', raw`In triangle $ABC$ the angles at $A$ and $C$ are 50°, so in triangle $ADC$ they are $80 - 50 = 30°$. Its height is $$\tfrac12(10.285)\tan 30° \approx 2.969$$`,
      'Add the areas', raw`$$31.51 + \tfrac12(10.285)(2.969)$$ $$\approx 31.51 + 15.27 \approx 46.8$$`), { figure: 'o4-2004-5' }),
  ],
});
