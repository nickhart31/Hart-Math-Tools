// February 2002, Meet 4. The PDF dates its first round March 2002. See `older` in helpers.js.
import { raw, number, expression, interval, pair, all, steps, q, p, review, older4 } from './helpers.js';

export default older4('2002-02', 'February 2002', {
  literal: [
    q(raw`If $I = \frac{.05p + p}{R}$, solve for $p$. Express the answer in simplest form with no decimals.`, expression('20ir/21', { show: '20IR/21' }), steps(
      'Add the p terms', raw`$$I = \frac{1.05p}{R}$$ $$IR = 1.05p$$`,
      'Use a fraction', raw`$1.05 = \frac{21}{20}$, so $$p = \frac{20IR}{21}$$`)),
    q(raw`Solve for $D$ in the following equation. Express the answer in simplest form. $$\frac12 = \frac{\frac AB + \frac CD}{\frac EF}$$`, expression('2bcf/(be - 2af)', { show: '2BCF/(BE - 2AF)' }), steps(
      'Multiply by E/F', raw`$$\frac{E}{2F} = \frac AB + \frac CD$$`,
      'Get C/D alone', raw`$$\frac CD = \frac{E}{2F} - \frac AB = \frac{BE - 2AF}{2BF}$$`,
      'Flip both sides and multiply by C', raw`$$D = \frac{2BCF}{BE - 2AF}$$`)),
    q(raw`If the legs of a right triangle are $x$ and $3x + y$, and the hypotenuse is $4x - y$, find the ratio of $x$ to $y$ in simplest form.`, { type: 'ratio', value: '7:3' }, steps(
      'Use the Pythagorean theorem', raw`$$x^2 + (3x + y)^2 = (4x - y)^2$$ $$10x^2 + 6xy + y^2 = 16x^2 - 8xy + y^2$$`,
      'Solve', raw`$$14xy = 6x^2$$ $$7y = 3x$$ $$\frac xy = \frac73$$`)),
  ],
  logs: [
    q(raw`Express in simplest form: $$\log_5 5\sqrt5 + \log_5 10\sqrt5 - \log_5 2$$`, number('3'), steps(
      'Write one log', raw`$$\log_5\frac{5\sqrt5 \cdot 10\sqrt5}{2} = \log_5\frac{250}{2}$$`,
      'Find it', raw`$$\log_5 125 = 3$$`)),
    q(raw`If $$3\log_6 2.1 - 2\log_6 .7 - \tfrac12\log_6 1.44 = \log_6 x$$ find the decimal value of $x$.`, number('15.75'), steps(
      'Move the numbers in as powers', raw`$$x = \frac{(2.1)^3}{(.7)^2(1.44)^{\frac12}}$$`,
      'Cancel', raw`$2.1 = 3(.7)$, and $\sqrt{1.44} = 1.2$: $$x = \frac{27(.7)}{1.2} = \frac{18.9}{1.2} = 15.75$$`)),
    q(raw`If $$10^{\log_{10} 9} = \log_5(x^2 + 8x + 20)^3$$ find all possible values of $x$.`, all('7', '-15'), steps(
      'Simplify the left side', raw`A power and a log with the same base undo each other, so it is 9.`,
      'Move the 3 out', raw`$$9 = 3\log_5(x^2 + 8x + 20)$$ $$\log_5(x^2 + 8x + 20) = 3$$`,
      'Solve', raw`$$x^2 + 8x + 20 = 125$$ $$x^2 + 8x - 105 = 0$$ $$(x + 15)(x - 7) = 0$$`),
    review('wording', raw`The left side is $\log^{\log_{10} 9}$, a log with a power but no number after it.`, raw`The left side is $10^{\log_{10} 9}$.`, raw`The key's answers, 7 and $-15$, fit this one.`)),
  ],
  coordinate: [
    q(raw`Find $k$ so that the lines $5x + 2y = 13$ and $3x - ky = -5$ are parallel.`, number('-6/5'), steps(
      'Use the same ratio', raw`Parallel lines have $x$ and $y$ numbers in the same ratio: $$\frac{3}{5} = \frac{-k}{2}$$`,
      'Solve', raw`$$k = -\tfrac65$$`)),
    q(raw`Parallelogram $ABCD$ has coordinates $A(3, 2)$, $B(-5, 6)$, $C(x, y)$ and $D(5, -5)$. Find the coordinates of $C$ so that parallelogram $ABCD$ has a vertex in each of the four quadrants.`, pair('-3', '-1'), steps(
      'Go across from A', raw`$C = B + D - A$: $$(-5 + 5 - 3, 6 - 5 - 2) = (-3, -1)$$`,
      'Check the quadrants', raw`$A$ is in the first, $B$ in the second, $C$ in the third and $D$ in the fourth.`)),
    q(raw`Find the orthocenter (the point of concurrency of the altitudes) of the triangle whose vertices are $(4, 3)$, $(-2, -3)$ and $(12, 1)$.`, pair('8/5', '57/5'), steps(
      'Write one altitude', raw`The side from $(-2, -3)$ to $(4, 3)$ has a slope of 1. The altitude to it from $(12, 1)$ has a slope of $-1$: $$x + y = 13$$`,
      'Write another', raw`The side from $(4, 3)$ to $(12, 1)$ has a slope of $-\frac14$. The altitude to it from $(-2, -3)$ has a slope of 4: $$y = 4x + 5$$`,
      'Find where they meet', raw`$$5x + 5 = 13$$ $$x = \tfrac85 \qquad y = \tfrac{57}{5}$$`)),
  ],
  functions: [
    q(raw`Determine the range of the function $p(x)$, if $p(x) = \sqrt{x^2 + 4}$.`, interval('y ≥ 2'), steps(
      'Find the smallest value', raw`$x^2$ is at least 0, so $x^2 + 4$ is at least 4, and its root is at least 2.`,
      'Look at large values', raw`It grows without end, so the range is $y \ge 2$.`)),
    q(raw`Determine the value of $k$ so that $f \circ g(x) = g \circ f(x)$, when $f(x) = 3x - 5$ and $g(x) = 2x + k$.`, number('-5/2'), steps(
      'Write each side', raw`$$f(g(x)) = 6x + 3k - 5$$ $$g(f(x)) = 6x - 10 + k$$`,
      'Solve', raw`$$3k - 5 = k - 10$$ $$k = -\tfrac52$$`)),
    q(raw`If $f(2x - 5) = 4x^2 - 24x + 38$, find $f(3x + 8)$.`, expression('9x^2 + 42x + 51'), steps(
      'Use u for 2x − 5', raw`$2x = u + 5$: $$f(u) = (u + 5)^2 - 12(u + 5) + 38$$ $$= u^2 - 2u + 3$$`,
      'Put in 3x + 8', raw`$$(3x + 8)^2 - 2(3x + 8) + 3$$ $$= 9x^2 + 42x + 51$$`)),
  ],
  'trig-mechanics': [
    q(raw`The pitches of the front and back roofs of a salt box house are 45° and 40°, respectively. If the width of the back section is 7.5 m (as shown), what is the width of the front section? Round the answer to the nearest hundredth of a meter.`, number('6.29', { units: ['m', 'meters'] }), steps(
      'Find the height', raw`$$7.5\tan 40° \approx 6.29$$`,
      'Use the 45° side', raw`With a 45° angle, the width and the height are the same: 6.29 m.`), { figure: 'o4-2002-3' }),
    q(raw`A baseball diamond is a square with a side length of 90 feet. The center of the pitcher's rubber is 60 feet 6 inches from the furthest point of home plate, which is a vertex of the square. The center of the pitcher's rubber lies on a line between the furthest point of home plate and the center of second base. How far is the center of the pitcher's rubber from the center of first base (another vertex of the square)? Give your answer to the nearest tenth of a foot.`, number('63.7', { units: ['feet', 'ft'] }), steps(
      'See the triangle', raw`Home, first base and the rubber make a triangle with sides of 90 and 60.5. The line to second base cuts the corner in half, so the angle is 45°.`,
      'Use the law of cosines', raw`$$90^2 + 60.5^2 - 2(90)(60.5)\cos 45°$$ $$\approx 4060$$`,
      'Take the root', raw`$$\sqrt{4060} \approx 63.7$$`)),
    q(raw`The altitudes of a parallelogram have lengths of 8 and 10 and intersect at an angle whose sine is $\frac14$. Compute the area of the parallelogram.`, number('320'), steps(
      'Find the angle of the parallelogram', raw`Each altitude is perpendicular to a side. So the altitudes meet at the same angle as the sides do, and its sine is $\frac14$ too.`,
      'Find a side', raw`The altitude of 8 is the sine times a slanted side: $$8 = \tfrac14s$$ $$s = 32$$`,
      'Find the area', raw`The altitude of 10 goes to that side: $$32(10) = 320$$`),
    review('answer', raw`The key says 20.`, raw`The answer is 320.`, raw`The area is $\frac{8 \cdot 10}{\sin\theta}$, so divide 80 by $\frac14$. The key seems to multiply 80 by it.`)),
  ],
});
