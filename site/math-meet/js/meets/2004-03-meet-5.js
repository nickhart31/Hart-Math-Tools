// March 2004, Meet 5. See `older` in helpers.js.
import { raw, number, expression, pair, equation, values, steps, q, older5 } from './helpers.js';

export default older5('2004-03', 'March 2004', {
  'algebraic-fractions': [
    q(raw`Simplify: $$\frac{x}{x^2 + 5x + 6} + \frac{4}{x^2 + 2x}$$`, expression('(x^2+4x+12)/(x(x+2)(x+3))', { form: 'fraction' }), steps(
      'Factor the bottoms', raw`They are $(x + 2)(x + 3)$ and $x(x + 2)$. The common denominator is $x(x + 2)(x + 3)$.`,
      'Add the tops', raw`$$x \cdot x + 4(x + 3) = x^2 + 4x + 12$$`,
      'Write the answer', raw`$$\frac{x^2 + 4x + 12}{x(x + 2)(x + 3)}$$`)),
    q(raw`Mark can paint a side of a certain house in 3 fewer hours than Todd can paint the same surface. If they work together, it takes them 6 hours 40 minutes. At the same rate, how long does it take Todd to do the job alone?`, number('15', { units: ['hours', 'hrs'] }), steps(
      'Write an equation', raw`6 hours 40 minutes is $\frac{20}{3}$ hours. Let Todd take $t$ hours: $$\frac1t + \frac{1}{t - 3} = \frac{3}{20}$$`,
      'Solve', raw`$$20(2t - 3) = 3t(t - 3)$$ $$3t^2 - 49t + 60 = 0$$ $$(3t - 4)(t - 15) = 0$$`,
      'Pick the one that fits', raw`$t = \frac43$ would make Mark's time negative. Todd takes 15 hours.`)),
    q(raw`Find the value(s) of $x$ for which $$\frac{1}{x - x^3} = \frac1x + \frac{2}{x - 1}$$`, number('-2/3'), steps(
      'Factor', raw`$$x - x^3 = -x(x - 1)(x + 1)$$`,
      'Clear the fractions', raw`$$-1 = (x - 1)(x + 1) + 2x(x + 1)$$ $$-1 = 3x^2 + 2x - 1$$ $$x(3x + 2) = 0$$`,
      'Check each one', raw`$x = 0$ makes a bottom 0, so the answer is $-\frac23$.`)),
  ],
  'trig-identities': [
    q(raw`Find all $x$, where $-360° \le x \le 360°$, such that $\cos x = \frac12$.`, values('60', '-60', '300', '-300'), steps(
      'Find the positive angles', raw`Cosine is $\frac12$ at 60° and 300°.`,
      'Use the negative ones', raw`$\cos(-x) = \cos x$, so $-60°$ and $-300°$ work too.`)),
    q(raw`If $\cos\frac\pi8 = n$ and $\sin\frac\pi8 = m$, find the product $m \cdot n$ in simplest radical form.`, expression('√2/4', { form: 'simplest' }), steps(
      'Use the double angle', raw`$$2mn = 2\sin\tfrac\pi8\cos\tfrac\pi8 = \sin\tfrac\pi4$$`,
      'Divide by 2', raw`$$mn = \tfrac12 \cdot \tfrac{\sqrt2}{2} = \tfrac{\sqrt2}{4}$$`)),
    q(raw`Find all value(s) of $x$ in degrees, where $0° \le x \le 180°$, if $$\begin{aligned} 2\cos 2x\cos x - 8\sin x&\cos\tfrac x2\cos x\sin\tfrac x2 \\ &+ 1 = 0 \end{aligned}$$`, values('40', '80', '160'), steps(
      'Use the half angles', raw`$2\sin\frac x2\cos\frac x2 = \sin x$, so the middle term is $4\sin^2 x\cos x$: $$2\cos 2x\cos x - 4\sin^2 x\cos x + 1 = 0$$`,
      'See a cosine of a sum', raw`$2\sin^2 x\cos x = \sin 2x\sin x$: $$2(\cos 2x\cos x - \sin 2x\sin x) + 1 = 0$$ $$2\cos 3x + 1 = 0$$`,
      'Solve', raw`$\cos 3x = -\frac12$, where $3x$ goes up to 540°. So $3x$ is 120°, 240° or 480°, and $x$ is 40°, 80° or 160°.`)),
  ],
  circles: [
    q(raw`A regular hexagon is inscribed in a circle. The radius of the circle is 3 cm. Find the length, in cm, of the arc between two consecutive vertices of the hexagon. Express your answer in terms of $\pi$.`, expression('π', { units: ['cm'] }), steps(
      'Find the circumference', raw`$$2\pi(3) = 6\pi$$`,
      'Divide by 6', raw`The six vertices cut it into six equal arcs: $$6\pi \div 6 = \pi$$`)),
    q(raw`A train wheel is made up of a main wheel and a flange wheel, with the same center (see the diagram). $AB = 24$ cm and $CD = 3$ cm. Find the length, in cm, of the radius $R$ of the main wheel.`, number('22.5', { units: ['cm'] }), steps(
      'Use the two chords', raw`In the flange wheel, $AC = CB = 12$. The chord through $C$ and the center has parts 3 and $2R + 3$: $$3(2R + 3) = 12 \cdot 12$$`,
      'Solve', raw`$$2R + 3 = 48$$ $$R = 22.5$$`), { figure: 'o5-2004-4' }),
    q(raw`In the figure, the measure of arc $AB$ is 90°, and the measures of arcs $AD$ and $BC$ are 120°. If $AB = 10$, find the length of segment $AD$ in simplest radical form.`, expression('5√6', { form: 'simplest' }), steps(
      'Find the radius', raw`A 90° arc makes a 45-45-90 triangle with the center: $$r = \frac{10}{\sqrt2} = 5\sqrt2$$`,
      'Find AD', raw`A chord of a 120° arc is $r\sqrt3$: $$5\sqrt2 \cdot \sqrt3 = 5\sqrt6$$`), { figure: 'o5-2004-5' }),
  ],
  conics: [
    q(raw`Find the center of the circle $x^2 + y^2 - 4x - 6y + 7 = 0$.`, pair('2', '3'), steps(
      'Complete the squares', raw`$$(x - 2)^2 + (y - 3)^2 = -7 + 4 + 9 = 6$$`,
      'Read the center', raw`$$(2, 3)$$`)),
    q(raw`Find the equation of the parabola in the form $x^2 + Ax + By + C = 0$ or $y^2 + Ax + By + C = 0$, if its directrix is $y = 3$ and its focus is $(-3, -7)$.`, equation('x^2+6x+20y+49=0'), steps(
      'Find the vertex', raw`It is halfway between the focus and the directrix: $(-3, -2)$.`,
      'Find p', raw`The focus is 5 below the vertex, so the parabola opens down with $4p = 20$: $$(x + 3)^2 = -20(y + 2)$$`,
      'Multiply it out', raw`$$x^2 + 6x + 9 = -20y - 40$$ $$x^2 + 6x + 20y + 49 = 0$$`)),
    q(raw`Find the equation of the circle whose center is the center of the hyperbola $7y^2 - 9x^2 - 28y - 54x = 116$, and two of whose points are the foci of the hyperbola.`, equation('(x+3)^2+(y-2)^2=16'), steps(
      'Complete the squares', raw`$$7(y - 2)^2 - 9(x + 3)^2$$ $$= 116 + 28 - 81 = 63$$`,
      'Divide by 63', raw`$$\frac{(y - 2)^2}{9} - \frac{(x + 3)^2}{7} = 1$$`,
      'Find the radius', raw`The foci are $c$ from the center, and $c^2 = 9 + 7 = 16$: $$(x + 3)^2 + (y - 2)^2 = 16$$`)),
  ],
  statistics: [
    q(raw`Find $A$ in the whole number $215{,}7A2$ such that the whole number is divisible by 36.`, number('1'), steps(
      'Use 9', raw`The digits must add up to a multiple of 9. They add up to $17 + A$, so $A = 1$.`,
      'Check 4', raw`The last two digits are 12, which is divisible by 4. So $215{,}712$ is divisible by 36.`)),
    q(raw`Find the number $N$ such that the data $5, 2, 3, 3, 4, N, 4, 4, 3$ would have a mean which would be one more than the median of the data.`, number('17'), steps(
      'Find the median', raw`The other eight numbers in order are 2, 3, 3, 3, 4, 4, 4, 5. If $N$ is 4 or more, the median is 4. If it is 3 or less, the median is 3.`,
      'Try a median of 4', raw`The mean is 5: $$\frac{28 + N}{9} = 5$$ $$N = 17$$`,
      'Try a median of 3', raw`The mean is 4, and $28 + N = 36$ gives $N = 8$. That isn't 3 or less, so it doesn't work.`)),
    q(raw`To the list below Jill added a positive whole number so that the median and the mean of the 15 numbers are the same. Find the variance to the nearest 1000th of the 15 numbers. $$\begin{aligned} &32, 56, 44, 49, 39, 33, 58, \\ &63, 55, 42, 38, 53, 43, 60 \end{aligned}$$`, number('121.067'), steps(
      'Put them in order', raw`32, 33, 38, 39, 42, 43, 44, 49, 53, 55, 56, 58, 60, 63. They add up to 665.`,
      'Find the new number', raw`If the new number $N$ is 49 or more, the median is 49: $$665 + N = 15 \cdot 49 = 735$$ $$N = 70$$ If it is 44 or less, the median is 44, and $N$ would be negative. Between them, $665 + N = 15N$ has no whole answer.`,
      'Find the variance', raw`Subtract 49 from each number and square. The squares add up to 1816: $$1816 \div 15 \approx 121.067$$`)),
  ],
});
