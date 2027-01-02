// March 2000, Meet 5. See `older` in helpers.js.
import { raw, number, degrees, expression, pair, trig, equation, values, steps, q, older5 } from './helpers.js';

export default older5('2000-03', 'March 2000', {
  'algebraic-fractions': [
    q(raw`Reduce to lowest terms. Leave no parentheses in your answer, apart from the ones around the top and the bottom. $$\frac{12x^2 - x - 20}{12x^4 - 25x^3 + 12x^2}$$`, expression('(4x+5)/(4x^3-3x^2)', { form: 'unfactored fraction' }), steps(
      'Factor', raw`$$\frac{(4x + 5)(3x - 4)}{x^2(3x - 4)(4x - 3)}$$`,
      'Cancel 3x − 4', raw`$$\frac{4x + 5}{x^2(4x - 3)}$$`,
      'Multiply out the bottom', raw`$$\frac{4x + 5}{4x^3 - 3x^2}$$`)),
    q(raw`Rewrite as a single fraction in simplest form. Leave the denominator in factored form. $$\frac{1}{x^2 - 3x + 2} + \frac{1}{x^2 - 5x + 6} + \frac{1}{x^3 - x^2 - 4x + 4}$$`, expression('(2x^2+x-11)/((x-1)(x-2)(x+2)(x-3))', { form: 'fraction' }), steps(
      'Factor the bottoms', raw`They are $(x - 1)(x - 2)$, $(x - 2)(x - 3)$ and $(x - 1)(x - 2)(x + 2)$.`,
      'Write the tops', raw`The common denominator is $(x - 1)(x - 2)(x + 2)(x - 3)$: $$(x + 2)(x - 3) = x^2 - x - 6$$ $$(x - 1)(x + 2) = x^2 + x - 2$$ $$x - 3$$`,
      'Add them', raw`$$\frac{2x^2 + x - 11}{(x - 1)(x - 2)(x + 2)(x - 3)}$$`)),
    q(raw`Find all value(s) of $x$ such that $$\frac{\dfrac{1}{x - 3} + \dfrac{1}{x - 2}}{1 - \dfrac{2x - 9}{x^2 - 5x + 6}} = \frac79$$`, values('6', '25/7'), steps(
      'Multiply top and bottom', raw`$x^2 - 5x + 6 = (x - 3)(x - 2)$. Multiply the top and the bottom by it: $$\frac{2x - 5}{x^2 - 7x + 15} = \frac79$$`,
      'Cross multiply', raw`$$18x - 45 = 7x^2 - 49x + 105$$ $$7x^2 - 67x + 150 = 0$$ $$(7x - 25)(x - 6) = 0$$`,
      'Solve', raw`$x = \frac{25}{7}$ or $x = 6$`)),
  ],
  'trig-identities': [
    q(raw`Find the value of $M$ if $$M = \sin\left(\text{Arccos } \tfrac45\right) + \cos(\text{Arcsec } 3) - \tan\left(\text{Arctan } \tfrac23\right)$$`, number('4/15'), steps(
      'Find each part', raw`A 3-4-5 triangle gives $\sin = \frac35$. A secant of 3 is a cosine of $\frac13$. The last part is $\frac23$.`,
      'Put them together', raw`$$\tfrac35 + \tfrac13 - \tfrac23 = \tfrac{9 + 5 - 10}{15} = \tfrac{4}{15}$$`)),
    q(raw`Rewrite in terms of only one trig function, such as only sines, in simplest form: $$\frac{\sin x\csc y + \cos x\sec y}{\sin x\csc y - \cos x\sec y}$$`, trig('sin(x+y)/sin(x-y)', undefined, { help: 'Type it like sin(a + b)/sin(a - b).' }), steps(
      'Multiply top and bottom', raw`Multiply both by $\sin y\cos y$: $$\frac{\sin x\cos y + \cos x\sin y}{\sin x\cos y - \cos x\sin y}$$`,
      'Use the sum and difference rules', raw`$$\frac{\sin(x + y)}{\sin(x - y)}$$`)),
    q(raw`Solve for $\theta$, if $0 \le \theta \le \pi$: $$\cos^4\theta - 6\cos^2\theta\sin^2\theta + \sin^4\theta = 0$$`, values('π/8', '3π/8', '5π/8', '7π/8'), steps(
      'Make a square', raw`$$(\cos^2\theta - \sin^2\theta)^2 - 4\cos^2\theta\sin^2\theta = 0$$`,
      'Use the double angles', raw`$$\cos^2 2\theta - \sin^2 2\theta = 0$$ $$\cos 4\theta = 0$$`,
      'Find the angles', raw`$4\theta$ goes from 0 to $4\pi$: it is $\frac\pi2$, $\frac{3\pi}{2}$, $\frac{5\pi}{2}$ or $\frac{7\pi}{2}$. Divide each by 4.`)),
  ],
  circles: [
    q(raw`$m\angle BAC = 15°$. Diameter $AB$, with center $O$, is 6 cm long. $\overline{DO} \perp \overline{AB}$. Find the length of arc $CAD$.`, expression('4π', { units: ['cm'] }), steps(
      'Find arc AC', raw`Arc $BC$ is $2(15°) = 30°$, so arc $AC$ is 150°.`,
      'Find arc CAD', raw`Arc $AD$ is 90°: $$150° + 90° = 240°$$`,
      'Find its length', raw`The circumference is $6\pi$: $$\tfrac{240}{360}(6\pi) = 4\pi$$`), { figure: 'o5-2000-3' }),
    q(raw`If arc $MQ$ measures 44° and arc $QN$ measures 36°, find the sum of the measures of $\angle P$ and $\angle Q$.`, degrees('40'), steps(
      'Name the small arc', raw`Let the small arc on the side of $P$ be $x$. Arc $MN$ is $44° + 36° = 80°$.`,
      'Write each angle', raw`$$m\angle P = \tfrac12(80° - x)$$ $$m\angle Q = \tfrac12x$$`,
      'Add', raw`The $x$ cancels: $$\tfrac12(80°) = 40°$$`), { figure: 'o5-2000-4' }),
    q(raw`$\overline{CD}$ is internally tangent to both circles. $\overline{EF}$ is externally tangent to both circles. $A$ and $B$ are the centers of the circles. If $AP = 25$, $PB = 10$ and $CD = 28$, find the exact length of $\overline{EF}$ in simplest form or rounded to the nearest hundredth.`, expression('2√286', { form: 'simplest' }), steps(
      'Split CD', raw`Triangles $ACP$ and $BDP$ are similar, and $25 : 10 = 5 : 2$. So $CP = 20$ and $PD = 8$.`,
      'Find the radii', raw`$$AC = \sqrt{25^2 - 20^2} = 15$$ $$BD = \sqrt{10^2 - 8^2} = 6$$`,
      'Find EF', raw`The centers are 35 apart, and the radii differ by 9: $$\sqrt{35^2 - 9^2} = \sqrt{1144}$$ $$= 2\sqrt{286} \approx 33.82$$`), { figure: 'o5-2000-5' }),
  ],
  conics: [
    q(raw`Find the center of the circle whose equation is $$x^2 + y^2 - y - 4x - 4\tfrac34 = 0$$`, pair('2', '1/2'), steps(
      'Complete the squares', raw`$$(x - 2)^2 + \left(y - \tfrac12\right)^2 = 4\tfrac34 + 4 + \tfrac14 = 9$$`,
      'Read the center', raw`$$\left(2, \tfrac12\right)$$`)),
    q(raw`An ellipse with center $(4, 6)$ is tangent to the $x$-axis. Find its equation if its eccentricity is $\frac{\sqrt3}{2}$ and its major axis is parallel to the $x$-axis.`, equation('(x-4)^2/144+(y-6)^2/36=1'), steps(
      'Find b', raw`The center is 6 above the $x$-axis, and the ellipse just touches it, so $b = 6$.`,
      'Find a', raw`$$c^2 = \tfrac34a^2$$ $$b^2 = a^2 - c^2 = \tfrac14a^2$$ $$a^2 = 4(36) = 144$$`,
      'Write the equation', raw`$$\frac{(x - 4)^2}{144} + \frac{(y - 6)^2}{36} = 1$$`)),
    q(raw`The equations of the asymptotes of a hyperbola are $x - 2y = 11$ and $x + 2y = -1$. Find its equation if one of the endpoints of the conjugate axis is $(5, -5)$.`, equation('(x-5)^2/16-(y+3)^2/4=1'), steps(
      'Find the center', raw`Add the equations: $2x = 10$. So $x = 5$ and $y = -3$.`,
      'Find b', raw`$(5, -5)$ is 2 below the center. The conjugate axis is vertical and $b = 2$.`,
      'Find a', raw`The asymptotes have slopes of $\pm\frac12$: $$\frac ba = \frac12 \qquad a = 4$$`,
      'Write the equation', raw`$$\frac{(x - 5)^2}{16} - \frac{(y + 3)^2}{4} = 1$$`)),
  ],
  statistics: [
    q(raw`Find the product $413_5 \times 32_5$ in base five.`, number('24321'), steps(
      'Change to base 10', raw`$$413_5 = 4(25) + 5 + 3 = 108$$ $$32_5 = 15 + 2 = 17$$`,
      'Multiply', raw`$$108 \cdot 17 = 1836$$`,
      'Change to base 5', raw`$$\begin{aligned} 1836 = {}& 2(625) + 4(125) \\ &+ 3(25) + 2(5) + 1 \end{aligned}$$ The product is $24321_5$.`)),
    q(raw`From the following data, find $A$ such that the mean of set $B$ equals the median of set $B$. $$B = \{1, 1, 3, A, 1, 0, -4\}$$`, number('5'), steps(
      'Find the median', raw`There are three 1s among the seven numbers, with $-4$ and 0 below them and 3 above. Wherever $A$ goes, the middle number is 1.`,
      'Set the mean equal to 1', raw`$$\frac{2 + A}{7} = 1$$ $$A = 5$$`)),
    q(raw`Find the sum of the mean, median and mode of the following data. Round your answer to the nearest 100th. $$\sqrt2, \ \sqrt[3]2, \ \tfrac\pi3, \ \sqrt[4]3, \ \sqrt[4]4, \ \sqrt[5]5$$`, number('4.07'), steps(
      'Change them to decimals', raw`In order, they are 1.0472, 1.2599, 1.3161, 1.3797, 1.4142 and 1.4142.`,
      'Find the three numbers', raw`The mean is $7.8313 \div 6 \approx 1.3052$. The median is $\frac12(1.3161 + 1.3797) \approx 1.3479$. The mode is 1.4142.`,
      'Add', raw`$$1.3052 + 1.3479 + 1.4142 \approx 4.07$$`)),
  ],
});
