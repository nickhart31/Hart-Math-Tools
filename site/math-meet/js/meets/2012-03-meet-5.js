// March 2012, Meet 5. See `older` in helpers.js.
import { raw, number, degrees, expression, equation, points, values, steps, q, older5 } from './helpers.js';

export default older5('2012-03', 'March 2012', {
  'algebraic-fractions': [
    q(raw`Find the lowest common denominator for the following expressions: $$\frac{2x + 3y}{6x^3y^7} + \frac{x - y}{4x^7y^3z} - \frac{x + y}{8x^8yz^7}$$`, expression('24x^8y^7z^7'), steps(
      'Use the numbers', raw`The least common multiple of 6, 4 and 8 is 24.`,
      'Use the letters', raw`Take the highest power of each: $x^8$, $y^7$ and $z^7$.`,
      'Multiply', raw`$$24x^8y^7z^7$$`)),
    q(raw`Simplify: $$\begin{aligned} \frac{2x^2 + 5x + 2}{2x^2 - 5x - 3} &+ \frac{15x^2 + 19x + 6}{3x^2 - 7x - 6} \\ &- \frac{12x^2 + 7x - 12}{4x^2 - 15x + 9} \end{aligned}$$`, expression('(3x+1)/(x-3)', { form: 'fraction' }), steps(
      'Factor and cancel each one', raw`$$\frac{(2x + 1)(x + 2)}{(2x + 1)(x - 3)} = \frac{x + 2}{x - 3}$$ $$\frac{(5x + 3)(3x + 2)}{(3x + 2)(x - 3)} = \frac{5x + 3}{x - 3}$$ $$\frac{(4x - 3)(3x + 4)}{(4x - 3)(x - 3)} = \frac{3x + 4}{x - 3}$$`,
      'Add and subtract the tops', raw`$$(x + 2) + (5x + 3) - (3x + 4)$$ $$= 3x + 1$$`,
      'Write the answer', raw`$$\frac{3x + 1}{x - 3}$$`)),
    q(raw`Solve for $x$, if: $$\frac x3 - \frac{x - 3}{x} = \frac{x - 3}{x + 3} + \frac{x + 3}{2x}$$`, values('3', '-3/2'), steps(
      'Clear the fractions', raw`Multiply by $6x(x + 3)$: $$2x^2(x + 3) - 6(x - 3)(x + 3)$$ $$= 6x(x - 3) + 3(x + 3)^2$$`,
      'Put it in order', raw`$$2x^3 + 54 = 9x^2 + 27$$ $$2x^3 - 9x^2 + 27 = 0$$`,
      'Factor', raw`3 works: $54 - 81 + 27 = 0$. $$(x - 3)(2x^2 - 3x - 9) = 0$$ $$(x - 3)(2x + 3)(x - 3) = 0$$ $x = 3$ or $x = -\frac32$`)),
  ],
  'trig-identities': [
    q(raw`Solve for $x$, such that $0 \le x \le \frac\pi2$: $$3\sin x = 1.5$$`, expression('π/6'), steps(
      'Solve for sine', raw`$$\sin x = \tfrac12$$`,
      'Find the angle', raw`In the first quadrant, that is $\frac\pi6$.`)),
    q(raw`If $\tan x = \frac34$ and $\tan y = \frac{7}{24}$, and $x$ and $y$ are first quadrant angles, find $\sin(x - y)$.`, number('44/125'), steps(
      'Draw each triangle', raw`A 3-4-5 triangle gives $\sin x = \frac35$ and $\cos x = \frac45$. A 7-24-25 triangle gives $\sin y = \frac{7}{25}$ and $\cos y = \frac{24}{25}$.`,
      'Use the sine of a difference', raw`$$\tfrac35 \cdot \tfrac{24}{25} - \tfrac45 \cdot \tfrac{7}{25} = \tfrac{72 - 28}{125} = \tfrac{44}{125}$$`)),
    q(raw`Find all values of $\theta$, where $0° \le \theta < 360°$, such that $\sin 2\theta = \sin\theta$.`, values('0', '60', '180', '300'), steps(
      'Use the double angle', raw`$$2\sin\theta\cos\theta - \sin\theta = 0$$ $$\sin\theta(2\cos\theta - 1) = 0$$`,
      'Solve each part', raw`$\sin\theta = 0$ at 0° and 180°. $\cos\theta = \frac12$ at 60° and 300°.`)),
  ],
  circles: [
    q(raw`In the figure, $m\angle A = 20°$ and arc $AD$ measures 100°. Find the sum of $m\angle D$ and $m\angle AED$.`, degrees('90'), steps(
      'Find angle D', raw`Angles $A$ and $D$ open to the same arc, $BC$. So angle $D$ is 20° and arc $BC$ is 40°.`,
      'Find angle AED', raw`It is half the sum of arcs $AD$ and $BC$: $$\tfrac12(100° + 40°) = 70°$$`,
      'Add', raw`$$20° + 70° = 90°$$`), { figure: 'o5-2012-3' }),
    q(raw`In the figure, $\overline{AB}$ is tangent to the circle at $A$. $AB = 2x$, $BE = x$, $FE = 2$, $CF = x + 6$, $DF = 3$ and $AF = y$. Find $y$.`, number('20/3'), steps(
      'Use the tangent and the secant', raw`$BC = x + 2 + (x + 6) = 2x + 8$: $$(2x)^2 = x(2x + 8)$$ $$4x = 2x + 8$$ $$x = 4$$`,
      'Use the two chords', raw`$CF = 10$: $$3y = 2 \cdot 10$$ $$y = \tfrac{20}{3}$$`), { figure: 'o5-2012-4' }),
    q(raw`Three spheres are placed on the floor. Each is tangent to the other two and all have a radius of 8. A fourth sphere, with the same radius, is placed in the center atop the other three. How high is it from the top of the highest sphere to the floor?`, expression('16+16√6/3', { form: 'simplest' }), steps(
      'Join the centers', raw`The four centers make a pyramid with every edge 16.`,
      'Find its height', raw`The middle of the base is $\frac{16}{\sqrt3}$ from each corner: $$h^2 = 16^2 - \tfrac{256}{3} = \tfrac{512}{3}$$ $$h = \tfrac{16\sqrt6}{3}$$`,
      'Add the radii', raw`There is a radius of 8 below the base and 8 above the top: $$16 + \tfrac{16\sqrt6}{3}$$`)),
  ],
  conics: [
    q(raw`Find the endpoints of the latus rectum of the parabola $y^2 + 12x = 0$.`, points([['-3', '6'], ['-3', '-6']]), steps(
      'Find the focus', raw`$$y^2 = -12x$$ $4p = 12$, so $p = 3$. The parabola opens left, and the focus is $(-3, 0)$.`,
      'Go up and down', raw`The latus rectum is $4p = 12$ long, so its ends are 6 above and 6 below the focus: $(-3, 6)$ and $(-3, -6)$.`)),
    q(raw`The eccentricity of an ellipse is .6 and the minor axis is 2 units shorter than the major axis. The minor axis is horizontal. The center is at the intersection of the lines $5x - y = 2$ and $x + 2y = 7$. Find the equation of the ellipse.`, equation('(x-1)^2/16+(y-3)^2/25=1'), steps(
      'Find the center', raw`From the first line, $y = 5x - 2$: $$x + 10x - 4 = 7$$ $$x = 1 \qquad y = 3$$`,
      'Find a and b', raw`$c = .6a$, so $b = .8a$. The axes differ by 2: $$2a - 1.6a = 2$$ $$a = 5 \qquad b = 4$$`,
      'Write the equation', raw`The major axis is vertical, so 25 goes under $y$: $$\frac{(x - 1)^2}{16} + \frac{(y - 3)^2}{25} = 1$$`)),
    q(raw`One axis of symmetry of a hyperbola is $y + 8 = 0$, which the hyperbola does not intersect. One of the asymptotes of the hyperbola has the equation $2x + y = 0$. The distance between the foci is $6\sqrt5$. Find the equation of the hyperbola.`, equation('(y+8)^2/36-(x-4)^2/9=1'), steps(
      'Find the center', raw`It is where the axis meets the asymptote. $y = -8$ gives $x = 4$.`,
      'Find a and b', raw`The hyperbola opens up and down. The slope of an asymptote is $\pm\frac ab = \pm2$, so $a = 2b$. Also $c = 3\sqrt5$: $$4b^2 + b^2 = 45$$ $$b = 3 \qquad a = 6$$`,
      'Write the equation', raw`$$\frac{(y + 8)^2}{36} - \frac{(x - 4)^2}{9} = 1$$`)),
  ],
  statistics: [
    q(raw`The mean of the set of numbers 21, 42, 25, 55, and $x$ is 37. Find the sum of the mean, median, mode, and range of this set of numbers.`, number('155'), steps(
      'Find x', raw`$$5(37) - (21 + 42 + 25 + 55) = 42$$`,
      'Put them in order', raw`21, 25, 42, 42, 55. The median is 42, the mode is 42 and the range is 34.`,
      'Add', raw`$$37 + 42 + 42 + 34 = 155$$`)),
    q(raw`Five positive integers have an average of 89. The median is 103. The mode is 105. The range is 70. What is the second-smallest of these five integers?`, number('97'), steps(
      'Find the largest', raw`The median is the 3rd number, and 105 is there at least twice. So the 4th and 5th are both 105.`,
      'Find the smallest', raw`$$105 - 70 = 35$$`,
      'Use the sum', raw`$$5(89) - (35 + 103 + 105 + 105) = 97$$`)),
    q(raw`If the following was multiplied out, what would the units digit of the product be? $$242^{81}(363)^{72}(454^{97})$$`, number('8'), steps(
      'Follow the last digits', raw`Powers of 2 end in 2, 4, 8, 6 and repeat. $81$ is 1 more than a multiple of 4, so $242^{81}$ ends in 2.`,
      'Do the same with 3 and 4', raw`Powers of 3 end in 3, 9, 7, 1. $72$ is a multiple of 4, so $363^{72}$ ends in 1. Odd powers of 4 end in 4.`,
      'Multiply', raw`$$2 \cdot 1 \cdot 4 = 8$$`)),
  ],
});
