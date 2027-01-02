// January 2008, Meet 4. See `older` in helpers.js.
import { raw, number, expression, interval, pair, decimal, equation, equations, values, steps, q, older4 } from './helpers.js';

export default older4('2008-01', 'January 2008', {
  literal: [
    q(raw`If 14 fluid ounces of grape juice is equivalent to 414 milliliters, what fraction of a fluid ounce is equivalent to 23 milliliters?`, number('7/9'), steps(
      'Find the part', raw`$$\tfrac{23}{414} = \tfrac{1}{18}$$`,
      'Take that part of 14', raw`$$\tfrac{14}{18} = \tfrac79$$`)),
    q(raw`The total surface area of a right circular cylinder is given by the formula $A = 2\pi rh + 2\pi r^2$. Find $r$, if $h = 7$ and $A = 396\pi$.`, number('11'), steps(
      'Divide by 2π', raw`$$198 = 7r + r^2$$`,
      'Solve', raw`$$(r + 18)(r - 11) = 0$$ A radius is positive, so $r = 11$.`)),
    q(raw`If $m^2f - am = f^2m$, find $f$ in terms of $a$ and $m$ in simplest form.`, values('(m + √(m^2 - 4a))/2', '(m - √(m^2 - 4a))/2'), steps(
      'Divide by m', raw`$$mf - a = f^2$$ $$f^2 - mf + a = 0$$`,
      'Use the quadratic formula', raw`$$f = \frac{m \pm \sqrt{m^2 - 4a}}{2}$$`)),
  ],
  logs: [
    q(raw`Find the value of $$\log_2\left[\log_B(B^4)\right]^3$$`, number('6'), steps(
      'Start inside', raw`$$\log_B(B^4) = 4$$`,
      'Finish', raw`$$\log_2 4^3 = \log_2 64 = 6$$`)),
    q(raw`If $ab^c = \frac de$, $\log a = W$, $\log c = X$, $\log d = Y$, and $\log e = Z$, find $\log b$ in terms of $W$, $X$, $Y$, and $Z$.`, expression('(y - z - w)/10^x', { show: '(Y - Z - W)/10^X' }), steps(
      'Take the log of both sides', raw`$$W + c\log b = Y - Z$$`,
      'Find c', raw`$\log c = X$ means $c = 10^X$.`,
      'Solve', raw`$$\log b = \frac{Y - Z - W}{10^X}$$`)),
    q(raw`Find $B$, if $$\log_B\tfrac58 = \frac{\frac85\log_{16} B^{\frac52} - 3}{\log_2 B}$$ Express it in simplest form.`, number('5'), steps(
      'Simplify the top', raw`$$\tfrac85 \cdot \tfrac52\log_{16} B = 4\log_{16} B = \log_2 B$$ So the top is $\log_2 B - 3$.`,
      'Multiply by log₂B', raw`$$\log_2 B \cdot \log_B\tfrac58 = \log_2\tfrac58$$ $$\log_2 5 - 3 = \log_2 B - 3$$`,
      'Solve', raw`$$B = 5$$`)),
  ],
  coordinate: [
    q(raw`The ordered pair $(2, 3)$ is reflected across the $x$-axis. The image is then reflected across the line $y = x$ to become $(a, b)$. Find the numerical values for $a$ and $b$. Express the answer as an ordered pair.`, pair('-3', '2'), steps(
      'Reflect across the x-axis', raw`$$(2, -3)$$`,
      'Reflect across y = x', raw`Swap the numbers: $(-3, 2)$.`)),
    q(raw`One leg of a right triangle is on the line $3x - 4y = 12$. The hypotenuse is on the $y$-axis. The vertex of the right angle is on the $x$-axis. Find the equation of the line on which the remaining leg of the right triangle lies. Express the answer in the form $Ax + By = C$, where $A$, $B$, and $C$ are all relatively prime integers and $A$ is positive.`, equation('4x + 3y = 16', 'standard'), steps(
      'Find the right angle', raw`The line crosses the $x$-axis at $(4, 0)$.`,
      'Find the slope', raw`The line has a slope of $\frac34$, so the other leg has a slope of $-\frac43$.`,
      'Write the line', raw`$4x + 3y$ stays the same, and at $(4, 0)$ it is 16: $$4x + 3y = 16$$`)),
    q(raw`Find the equations of the angle bisectors of the lines $3x + 4y = 15$ and $5x - 12y = 16$. Express the answers in the form $Ax + By = C$, where $A$, $B$, and $C$ are relatively prime integers and $A \ge 0$.`, equations('14x + 112y = 115', '64x - 8y = 275'), steps(
      'Use equal distances', raw`A point on a bisector is the same distance from both lines: $$\frac{3x + 4y - 15}{5} = \pm\frac{5x - 12y - 16}{13}$$`,
      'Use the plus sign', raw`$$39x + 52y - 195 = 25x - 60y - 80$$ $$14x + 112y = 115$$`,
      'Use the minus sign', raw`$$39x + 52y - 195 = -25x + 60y + 80$$ $$64x - 8y = 275$$`)),
  ],
  functions: [
    q(raw`Find the domain of the function $f$, if $f(x) = \sqrt{9 - x^2}$.`, interval('-3 ≤ x ≤ 3'), steps(
      'Keep the root real', raw`$$9 - x^2 \ge 0$$ $$x^2 \le 9$$ $$-3 \le x \le 3$$`)),
    q(raw`Given $f(x) = 2x + A$, $g(x) = A - 2x$ and $f(g(4)) = -7$, find $A$.`, number('3'), steps(
      'Find g(4)', raw`$$A - 8$$`,
      'Put it in f', raw`$$2(A - 8) + A = -7$$ $$3A = 9$$ $$A = 3$$`)),
    q(raw`Find the range of $f$, if $$f(x) = x^4 + 2x^3 - 11x^2 - 12x + 36$$`, interval('y ≥ 0'), steps(
      'See a square', raw`$$f(x) = (x^2 + x - 6)^2$$ $$= (x + 3)^2(x - 2)^2$$`,
      'Read the range', raw`A square is never negative. It is 0 at $x = 2$, and it grows without end: $y \ge 0$.`)),
  ],
  'trig-mechanics': [
    q(raw`$\triangle ABC$ is a right triangle, $m\angle A = 90°$, $BC = 7$, and $m\angle B = 40°$. Find the length of segment $AB$.`, decimal('5.3623111018'), steps(
      'Use cosine', raw`$BC$ is the hypotenuse and $AB$ is next to angle $B$: $$7\cos 40° \approx 5.3623$$`)),
    q(raw`The rotation of $\frac{4\pi}{5}$ radians of the point $(2, 0)$ counterclockwise about the origin results in the new ordered pair $(a, b)$. Find the ordered pair $(a, b)$ and give the answer in ordered pair form.`, { ...pair('-1.6180339887', '1.1755705046'), show: '(-1.6180, 1.1756)' }, steps(
      'Use cosine and sine', raw`The new point is 2 units from the origin, at an angle of $\frac{4\pi}{5}$, which is 144°: $$\left(2\cos\tfrac{4\pi}{5}, 2\sin\tfrac{4\pi}{5}\right)$$`,
      'Use a calculator', raw`$$(-1.6180, 1.1756)$$`)),
    q(raw`In $\triangle ABC$, $AB = 7.362$, $m\angle B = 63°38'$ and $BC = 4.781$. Find the measure of angle $A$ to the nearest second.`, { type: 'angle', value: '39.2725804', seconds: true, show: '39°16′21″', help: 'Type degrees, minutes and seconds like 12°34\'56". You can type deg for °.' }, steps(
      'Find the height from C', raw`Drop a line from $C$ to $AB$. It is $$4.781\sin 63°38' \approx 4.28375$$ and it meets $AB$ at $$4.781\cos 63°38' \approx 2.12330$$ from $B$.`,
      'Use tangent', raw`$$\tan A = \frac{4.28375}{7.362 - 2.12330}$$ $$A \approx 39.27258°$$`,
      'Change to minutes and seconds', raw`$0.27258(60) = 16.355$ and $0.355(60) \approx 21$: $$39°16'21''$$`)),
  ],
});
