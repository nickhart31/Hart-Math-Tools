// February 2011, Meet 4. See `older` in helpers.js.
import { raw, number, degrees, equation, all, steps, q, review, older4 } from './helpers.js';

export default older4('2011-02', 'February 2011', {
  literal: [
    q(raw`Find the sum of the natural number divisors of 108.`, number('280'), steps(
      'Factor', raw`$$108 = 2^2 \cdot 3^3$$`,
      'Add with groups', raw`Each divisor is one of 1, 2, 4 times one of 1, 3, 9, 27: $$(1 + 2 + 4)(1 + 3 + 9 + 27)$$ $$= 7(40) = 280$$`)),
    q(raw`If $A$ and $B$ are negative integers, $\frac AB(D) = 2C$, $AC = B(D + 4)$ and $D = -8$, find $C$.`, number('-4'), steps(
      'Use D', raw`Let $k = \frac AB$. It is positive, because both are negative. $$-8k = 2C$$ $$C = -4k$$`,
      'Use the second equation', raw`Divide it by $B$: $$kC = -4$$ $$-4k^2 = -4$$ $$k = 1$$`,
      'Find C', raw`$$C = -4$$`)),
    q(raw`If $a = b$, neither is 0, and $$\frac{a(c + 5)}{d - 1} = a - b$$ what must $c$ be?`, number('-5'), steps(
      'Use a = b', raw`The right side is 0, so the top of the left side is 0: $$a(c + 5) = 0$$`,
      'Solve', raw`$a$ isn't 0, so $c + 5 = 0$ and $c = -5$. ($d$ can be anything but 1.)`),
    review('wording', raw`It says “find all values for $a$, $b$, $c$, and $d$ that make the following true.”`, raw`It says that $a$ and $b$ aren't 0, and asks only for $c$.`, raw`The full answer has two cases. Either $a = b = 0$ and $c$ is anything, or $c = -5$. In both, $d$ is anything but 1. The app needs one thing to check.`)),
  ],
  logs: [
    q(raw`If $\log a = .21$ and $\log b = .09$, find $\log a^2b$.`, number('0.51'), steps(
      'Split it up', raw`$$2\log a + \log b = .42 + .09 = .51$$`)),
    q(raw`$\ln a = 3$ and $\ln b = 2$. Find $$\ln\left(\frac{a^2}{\sqrt{be}}\right)$$`, number('4.5'), steps(
      'Split it up', raw`$$2\ln a - \tfrac12(\ln b + \ln e)$$`,
      'Put in the values', raw`$\ln e = 1$: $$6 - \tfrac12(3) = 4.5$$`)),
    q(raw`If $$\log\sqrt{2x - 1} + \log\sqrt{x - 9} = 1$$ solve for $x$.`, number('13'), steps(
      'Write one log', raw`$$\sqrt{(2x - 1)(x - 9)} = 10$$ $$(2x - 1)(x - 9) = 100$$`,
      'Solve', raw`$$2x^2 - 19x - 91 = 0$$ $$(x - 13)(2x + 7) = 0$$`,
      'Check', raw`$x = -\frac72$ makes $x - 9$ negative, so it fails. At 13: $25 \cdot 4 = 100$.`)),
  ],
  coordinate: [
    q(raw`Find the equation of the line in standard form ($Ax + By = C$, where $A$, $B$, and $C$ are relatively prime integers and $A > 0$) passing through $(-2, 5)$ and parallel to the line $3y + 2x = 5$.`, equation('2x + 3y = 11', 'standard'), steps(
      'Keep the same left side', raw`A parallel line is $2x + 3y = C$.`,
      'Use the point', raw`$$2(-2) + 3(5) = 11$$ $$2x + 3y = 11$$`)),
    q(raw`Find the equation in standard form, in terms of $a$ and $b$, for the line which is the perpendicular bisector of the line segment joining $(2a, 0)$ and $(0, 2b)$.`, { ...equation('ax - by = a^2 - b^2'), letters: 'xyab', help: 'Type a whole equation with an = sign.' }, steps(
      'Find the midpoint', raw`$$(a, b)$$`,
      'Find the slope', raw`The segment has a slope of $-\frac ba$, so the new slope is $\frac ab$.`,
      'Write the line', raw`A slope of $\frac ab$ means $ax - by$ stays the same. At $(a, b)$ it is $a^2 - b^2$: $$ax - by = a^2 - b^2$$`)),
    q(raw`Determine $k$ so that the line with equation $3x - 4y = k$ is $\frac65$ units away from the point $(2, 3)$.`, all('0', '-12'), steps(
      'Use the distance formula', raw`$$\frac{|3(2) - 4(3) - k|}{5} = \frac65$$ $$|-6 - k| = 6$$`,
      'Solve', raw`$-6 - k = 6$ gives $-12$. $-6 - k = -6$ gives 0.`)),
  ],
  functions: [
    q(raw`Suppose $f(x) = \frac x2$ and $g(x) = x - 3$. Find $f(g(-5))$.`, number('-4'), steps(
      'Start inside', raw`$$g(-5) = -8$$`,
      'Use f', raw`$$\tfrac{-8}{2} = -4$$`)),
    q(raw`A function $f(n)$ defined for all positive integers has the property that $f(m) + f(n) = f(mn)$ for any two positive integers $m$ and $n$. If $f(2) = 7$ and $f(3) = 10$, then calculate $f(12)$.`, number('24'), steps(
      'Factor 12', raw`$$f(12) = f(2) + f(2) + f(3)$$`,
      'Add', raw`$$7 + 7 + 10 = 24$$`)),
    q(raw`Let $f(x)$ be a function such that $$f(x) + f\left(\frac{1}{1 - x}\right) = x$$ for all $x$ not equal to 0 or 1. Find the exact value of $f(2)$.`, number('7/4'), steps(
      'Use x = 2', raw`$\frac{1}{1 - 2} = -1$: $$f(2) + f(-1) = 2$$`,
      'Use x = −1 and x = 1/2', raw`$$f(-1) + f\left(\tfrac12\right) = -1$$ $$f\left(\tfrac12\right) + f(2) = \tfrac12$$`,
      'Lose the others', raw`Add the first and third, and subtract the second: $$2f(2) = 2 + \tfrac12 + 1 = \tfrac72$$ $$f(2) = \tfrac74$$`)),
  ],
  'trig-mechanics': [
    q(raw`A rhombus has sides 25 units long and its height is 24 units. Find the measure of its obtuse angle to the nearest hundredth of a degree.`, degrees('106.26'), steps(
      'Find the acute angle', raw`$$\sin\theta = \tfrac{24}{25}$$ $$\theta \approx 73.74°$$`,
      'Subtract from 180', raw`$$180 - 73.74 = 106.26$$`)),
    q(raw`The side of the beach shelter shown below is made of four 30°-60°-90° triangles. Find the dimension marked $x$. Give the exact answer, or the answer rounded to the nearest thousandth. The side $AB$ is 2 meters long.`, number('9/8', { units: ['m', 'meters'] }), steps(
      'See the pattern', raw`The hypotenuse of each triangle after the first is the long leg of the one before it. So each step multiplies by $\frac{\sqrt3}{2}$.`,
      'Do it 4 times', raw`$$2\left(\frac{\sqrt3}{2}\right)^4 = 2 \cdot \frac{9}{16} = \frac98$$`), { figure: 'o4-2011-4' }),
    q(raw`A vertical pole 30 meters tall standing on a 10° slope is braced by two cables extending from the top of the pole to two points on the ground, one point 25 meters directly up the slope and the other point 25 meters directly down the slope. To the nearest hundredth, find the sum of the lengths of the two cables.`, number('77.82', { units: ['m', 'meters'] }), steps(
      'Find the angles', raw`The pole makes an angle of $90 - 10 = 80°$ with the slope going up, and 100° with the slope going down.`,
      'Use the law of cosines', raw`$$\sqrt{30^2 + 25^2 - 1500\cos 80°} \approx 35.56$$ $$\sqrt{30^2 + 25^2 - 1500\cos 100°} \approx 42.26$$`,
      'Add', raw`Keep all the digits until the end: 77.82.`)),
  ],
});
