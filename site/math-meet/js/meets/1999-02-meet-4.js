// February 1999, Meet 4. See `older` in helpers.js.
import { raw, number, degrees, expression, pair, equation, values, steps, q, review, older4 } from './helpers.js';

export default older4('1999-02', 'February 1999', {
  literal: [
    q(raw`If $ax + by - cx = d$, solve for $x$.`, expression('(d - by)/(a - c)'), steps(
      'Get the x terms alone', raw`$$ax - cx = d - by$$ $$x(a - c) = d - by$$`,
      'Divide', raw`$$x = \frac{d - by}{a - c}$$`)),
    q(raw`Solve the following equation for $x$. Express the answers in simplest form. $$x^2 + 2ax - 3xy - 6ay = 0$$`, values('-2a', '3y'), steps(
      'Group', raw`$$x(x + 2a) - 3y(x + 2a) = 0$$ $$(x + 2a)(x - 3y) = 0$$`,
      'Solve', raw`$x$ is $-2a$ or $3y$.`)),
    q(raw`Find the smallest possible sum of three distinct positive integers if their greatest common factor is 1 and their least common multiple is 391.`, number('41'), steps(
      'List the factors', raw`$391 = 17 \cdot 23$, so the numbers come from 1, 17, 23 and 391.`,
      'Use the smallest three', raw`1, 17 and 23 have a GCF of 1 and an LCM of 391: $$1 + 17 + 23 = 41$$`)),
  ],
  logs: [
    q(raw`Find $A$ if $$A = \log_9 3 + \log_2 8 + \log_{16} 8$$`, number('17/4'), steps(
      'Find each log', raw`$9^{\frac12} = 3$, $2^3 = 8$, and $16^{\frac34} = 8$.`,
      'Add', raw`$$\tfrac12 + 3 + \tfrac34 = \tfrac{17}{4}$$`)),
    q(raw`If $4^x = 8$, find $\log_x\left(\frac34\sqrt6\right)$.`, number('3/2'), steps(
      'Find x', raw`$$2^{2x} = 2^3$$ $$x = \tfrac32$$`,
      'Write the number as a power of 3/2', raw`Square it: $$\tfrac{9}{16} \cdot 6 = \tfrac{27}{8} = \left(\tfrac32\right)^3$$`,
      'Take the root', raw`The number is $\left(\frac32\right)^{\frac32}$, so its log is $\frac32$.`)),
    q(raw`If $\log x = n$ and $\log y = n^2$, then solve for $n$ in the equation $$\begin{aligned} &\log x^2y^2 - \log x^{2n} \\ &+ (\log y)^{\frac12} = \log_y x \end{aligned}$$`, values('√3/3', '-1'), steps(
      'Write each part with n', raw`$\log x^2y^2 = 2n + 2n^2$ and $\log x^{2n} = 2n \cdot n = 2n^2$.`,
      'Look at the root', raw`$(n^2)^{\frac12}$ is $|n|$, because a square root is never negative.`,
      'Write the right side', raw`$$\log_y x = \frac{\log x}{\log y} = \frac{n}{n^2} = \frac1n$$`,
      'If n is positive', raw`$$2n + n = \frac1n$$ $$n^2 = \tfrac13$$ $$n = \frac{\sqrt3}{3}$$`,
      'If n is negative', raw`$$2n - n = \frac1n$$ $$n^2 = 1$$ $$n = -1$$`),
    review('answer', raw`The key says $\pm\frac{\sqrt3}{3}$.`, raw`The answers are $\frac{\sqrt3}{3}$ and $-1$.`, raw`The key writes $(n^2)^{\frac12}$ as $n$, but for a negative $n$ it is $-n$. At $-\frac{\sqrt3}{3}$ the left side is about $-0.58$ and the right side is about $-1.73$. At $-1$ both sides are $-1$.`)),
  ],
  coordinate: [
    q(raw`Find the equation of the perpendicular bisector of the segment joining $A(3, 7)$ and $B(-1, 5)$. Put your answer in standard form ($Ax + By = C$, where $A \ge 0$, and $A$, $B$, and $C$ are integers).`, equation('2x + y = 8', 'standard'), steps(
      'Find the midpoint', raw`$$(1, 6)$$`,
      'Find the slope', raw`$AB$ has a slope of $\frac24 = \frac12$, so the new slope is $-2$.`,
      'Write the line', raw`A slope of $-2$ means $2x + y$ stays the same: $2(1) + 6 = 8$. $$2x + y = 8$$`)),
    q(raw`Find an equation in standard form of the line through the midpoints of segments $AC$ and $BC$, given $A(3, 7)$, $B(-1, 5)$ and $C(6, -2)$.`, equation('2x - 4y = -1', 'standard'), steps(
      'Find one midpoint', raw`The midpoint of $AC$ is $\left(\frac92, \frac52\right)$.`,
      'Find the slope', raw`The segment that joins two midpoints is parallel to the third side, $AB$. Its slope is $\frac12$.`,
      'Write the line', raw`A slope of $\frac12$ means $x - 2y$ stays the same: $$\tfrac92 - 5 = -\tfrac12$$ $$x - 2y = -\tfrac12$$ $$2x - 4y = -1$$`)),
    q(raw`Given the points $A(3, 7)$, $B(-1, 5)$ and $C(6, -2)$, find the center of the circle containing all three points.`, pair('3', '2'), steps(
      'Use the bisector of AB', raw`The center is the same distance from $A$ and $B$. The midpoint is $(1, 6)$ and the slope is $-2$: $$2x + y = 8$$`,
      'Use the bisector of BC', raw`The midpoint is $\left(\frac52, \frac32\right)$. $BC$ has a slope of $-1$, so the new slope is 1: $$x - y = 1$$`,
      'Find where they meet', raw`$$3x = 9$$ $$x = 3 \qquad y = 2$$`)),
  ],
  functions: [
    q(raw`Given $f(x) = x^2 + 5$ and $g(x) = 3x - 2$, find the value of $$\frac{g(f(3))}{f(g(3))}$$ Express the answer in simplest form.`, number('20/27'), steps(
      'Find the top', raw`$f(3) = 14$ and $g(14) = 40$.`,
      'Find the bottom', raw`$g(3) = 7$ and $f(7) = 54$.`,
      'Divide', raw`$$\tfrac{40}{54} = \tfrac{20}{27}$$`)),
    q(raw`If $f(x) = [x]$ and $[x]$ means to take the greatest integer less than or equal to $x$, determine the following: $$f\left(3f\left(\tfrac12f\left(\tfrac13f\left(-\tfrac25\right)\right)\right)\right)$$`, number('-3'), steps(
      'Start inside', raw`$$\left[-\tfrac25\right] = -1$$`,
      'Work out', raw`$$\left[-\tfrac13\right] = -1$$ $$\left[-\tfrac12\right] = -1$$ $$[-3] = -3$$`)),
    q(raw`A function $f$ from the integers to the integers is defined as follows: $$f(n) = \begin{cases} n + 3 & \text{if } n \text{ is odd} \\ \frac n2 & \text{if } n \text{ is even} \end{cases}$$ Suppose that $k$ is odd and $f(f(f(k))) = 27$. What is the sum of the digits of $k$?`, number('6'), steps(
      'Take the first two steps', raw`$k$ is odd, so $f(k) = k + 3$. That is even, so the next one is $\frac{k + 3}{2}$.`,
      'Take the third step', raw`If $\frac{k + 3}{2}$ is odd, it must be 24, which is even, so that fails. If it is even, half of it is 27: $$\frac{k + 3}{4} = 27$$ $$k = 105$$`,
      'Add the digits', raw`$$1 + 0 + 5 = 6$$`)),
  ],
  'trig-mechanics': [
    q(raw`Find the measure of angle $B$ to the nearest minute.`, { type: 'angle', value: '32.709551401198', minutes: true, show: '32°43′' }, steps(
      'Use cosine', raw`$$\cos B = \frac{1682}{1999}$$ $$B \approx 32.709°$$`,
      'Change to minutes', raw`$$0.709(60) \approx 43$$ It is 32°43′.`), { figure: 'o4-1999-3' }),
    q(raw`A geologist measured a 43° angle of elevation to the top of a volcano crater. After moving 0.25 km farther away, the angle of elevation was 38°. How high is the top of the volcano crater? Give the answer to the nearest 10th of a km.`, number('1.2', { units: ['km'] }), steps(
      'Write both distances', raw`With a height of $h$, they are $\frac{h}{\tan 43°}$ and $\frac{h}{\tan 38°}$.`,
      'Subtract', raw`$$h\left(\frac{1}{\tan 38°} - \frac{1}{\tan 43°}\right) = 0.25$$ $$h(0.2076) = 0.25$$`,
      'Divide', raw`$$h \approx 1.2$$`)),
    q(raw`Highway curves are usually banked or tilted inward, so that cars can negotiate the curve more safely. The proper banking angle $\theta$ for a car making a turn of radius $r$ ft. at a velocity of $v$ ft. per second is given by the equation $$\tan\theta = \frac{v^2}{gr}$$ where $g = 32$ ft/sec². An engineer is designing a curve with a radius of 1000 ft. If the speed limit on the curve will be 55 mph, at what angle should the curve be banked? Give the answer to the nearest 10th of a degree.`, degrees('11.5'), steps(
      'Change the speed', raw`$$55 \cdot \tfrac{5280}{3600} \approx 80.67 \text{ ft/sec}$$`,
      'Use the equation', raw`$$\tan\theta = \frac{80.67^2}{32(1000)} \approx 0.2033$$`,
      'Use inverse tangent', raw`$$\theta \approx 11.5°$$`)),
  ],
});
