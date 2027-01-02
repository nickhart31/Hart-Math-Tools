// March 2014, Meet 5. See `older` in helpers.js.
import { raw, number, degrees, expression, equation, points, values, steps, q, review, older5 } from './helpers.js';

export default older5('2014-03', 'March 2014', {
  'algebraic-fractions': [
    q(raw`Simplify: $$\frac{3}{x + 3} + \frac{2}{2x + 1} - \frac{6x + 8}{2x^2 + 7x + 3}$$`, expression('1/(x+3)', { form: 'fraction' }), steps(
      'Write the tops', raw`$2x^2 + 7x + 3 = (x + 3)(2x + 1)$: $$3(2x + 1) + 2(x + 3) - (6x + 8)$$ $$= 2x + 1$$`,
      'Cancel', raw`$$\frac{2x + 1}{(x + 3)(2x + 1)} = \frac{1}{x + 3}$$`)),
    q(raw`Find $7B - 3A$, if $$\frac{A}{2x - 3} + \frac{B}{2x + 3} = \frac{24x + 6}{4x^2 - 9}$$`, number('14'), steps(
      'Clear the fractions', raw`$$A(2x + 3) + B(2x - 3) = 24x + 6$$`,
      'Match the two sides', raw`$$2A + 2B = 24$$ $$3A - 3B = 6$$ So $A + B = 12$ and $A - B = 2$.`,
      'Find A and B', raw`$A = 7$ and $B = 5$: $$7(5) - 3(7) = 14$$`)),
    q(raw`Find all $x$ such that $$\frac{x - 4}{x + 3} - \frac{x - 10}{x - 3} = \frac{x - 8}{2x + 6}$$`, values('15', '-4'), steps(
      'Clear the fractions', raw`Multiply by $2(x + 3)(x - 3)$: $$2(x - 4)(x - 3) - 2(x - 10)(x + 3)$$ $$= (x - 8)(x - 3)$$`,
      'Simplify', raw`The $x$ terms on the left cancel: $$84 = x^2 - 11x + 24$$ $$x^2 - 11x - 60 = 0$$`,
      'Factor', raw`$$(x - 15)(x + 4) = 0$$ $x = 15$ or $x = -4$`)),
  ],
  'trig-identities': [
    q(raw`In right triangle $ABC$ with $m\angle C = 90°$, $\tan B = \frac{15}{8}$. Find $\sin A$.`, number('8/17'), steps(
      'Draw the triangle', raw`$\tan B = \frac{AC}{BC}$, so let $AC = 15$ and $BC = 8$: $$AB = \sqrt{15^2 + 8^2} = 17$$`,
      'Find the sine', raw`$$\sin A = \frac{BC}{AB} = \frac{8}{17}$$`)),
    q(raw`Find the exact value of $\tan 157°30′$.`, expression('1-√2', { form: 'simplest' }), steps(
      'Use a smaller angle', raw`$$180° - 157°30′ = 22°30′$$ So $\tan 157°30′ = -\tan 22.5°$.`,
      'Use the half angle', raw`$$\tan 22.5° = \frac{1 - \cos 45°}{\sin 45°}$$ $$= \frac{2 - \sqrt2}{\sqrt2} = \sqrt2 - 1$$`,
      'Change the sign', raw`$$1 - \sqrt2$$`)),
    q(raw`Find all $\theta$, where $0° \le \theta < 360°$, for which $$\begin{aligned} \sqrt3\sec^2\theta - \tan\theta& \\ = \sqrt3\tan\theta &+ \sqrt3 - 1 \end{aligned}$$`, values('30', '45', '210', '225'), steps(
      'Use one function', raw`Let $t = \tan\theta$. Then $\sec^2\theta = 1 + t^2$: $$\sqrt3 + \sqrt3t^2 - t = \sqrt3t + \sqrt3 - 1$$ $$\sqrt3t^2 - t - \sqrt3t + 1 = 0$$`,
      'Factor by grouping', raw`$$t(\sqrt3t - 1) - (\sqrt3t - 1) = 0$$ $$(t - 1)(\sqrt3t - 1) = 0$$`,
      'Find the angles', raw`$\tan\theta = 1$ at 45° and 225°. $\tan\theta = \frac{1}{\sqrt3}$ at 30° and 210°.`),
    review('wording', raw`The equation has two equals signs, and ends with “$= 0$.”`, raw`The “$= 0$” is gone.`, raw`The key says there is a “mistake in problem, though.” Without the second equals sign, the equation gives the key's four angles.`)),
  ],
  circles: [
    q(raw`Find the measure of arc $ABC$ in the figure.`, degrees('220'), steps(
      'Find the other arc', raw`Angle $B$ is half of the arc from $A$ to $C$ that doesn't go through $B$: $$2(70°) = 140°$$`,
      'Subtract from the whole circle', raw`$$360° - 140° = 220°$$`), { figure: 'o5-2014-3' }),
    q(raw`In the figure, $PQ = 8$, $QR = 7$, $SP = MT$, $ST = 2$ and $MN = 1$. Find all possible values of $RM$.`, values('2', '5'), steps(
      'Use the two secants', raw`Let $SP = x$: $$x(x + 2) = 8(8 + 7)$$ $$x^2 + 2x - 120 = 0$$ $$(x - 10)(x + 12) = 0$$ So $SP = MT = 10$.`,
      'Use the two chords', raw`Let $RM = y$. Then $MQ = 7 - y$: $$y(7 - y) = 10 \cdot 1$$ $$y^2 - 7y + 10 = 0$$ $$(y - 2)(y - 5) = 0$$`,
      'Write both', raw`Nothing in the problem rules one out, so $RM$ is 2 or 5.`), { figure: 'o5-2014-4' }),
    q(raw`Point $P$ is 9 cm from a sphere whose diameter is 16 cm. Find the exact distance from $P$ to the center of the circle made by the locus of points of tangency from $P$ to the sphere.`, number('225/17', { units: ['cm'] }), steps(
      'Find the tangent', raw`The radius is 8, and $P$ is $9 + 8 = 17$ from the sphere's center $O$: $$\sqrt{17^2 - 8^2} = 15$$`,
      'Use similar triangles', raw`Let $T$ be a point of tangency and $M$ the circle's center. Triangles $PMT$ and $PTO$ are similar: $$\frac{PM}{15} = \frac{15}{17}$$ $$PM = \frac{225}{17}$$`)),
  ],
  conics: [
    q(raw`Each of three different circles, centered at the origin, contains one of the following points: $(4, 7)$, $(-3, 8)$ and $(5, -6)$. What is the equation of the smallest circle?`, equation('x^2+y^2=61'), steps(
      'Find each radius squared', raw`$$16 + 49 = 65$$ $$9 + 64 = 73$$ $$25 + 36 = 61$$`,
      'Use the smallest', raw`$$x^2 + y^2 = 61$$`)),
    q(raw`Find the eccentricity of the ellipse whose equation is $$x^2 + 16y^2 + 14x - 288y + 1329 = 0$$`, expression('√15/4', { form: 'simplest' }), steps(
      'Complete the squares', raw`$$(x + 7)^2 + 16(y - 9)^2$$ $$= -1329 + 49 + 1296 = 16$$ $$\frac{(x + 7)^2}{16} + (y - 9)^2 = 1$$`,
      'Find c', raw`$$c^2 = 16 - 1 = 15$$`,
      'Divide', raw`$$\frac ca = \frac{\sqrt{15}}{4}$$`)),
    q(raw`Find the coordinates of the foci of the hyperbola $$16y^2 - 9x^2 + 72x + 160y + 832 = 0$$`, points([['14', '-5'], ['-6', '-5']]), steps(
      'Complete the squares', raw`$$16(y + 5)^2 - 9(x - 4)^2$$ $$= -832 + 400 - 144 = -576$$`,
      'Divide by −576', raw`$$\frac{(x - 4)^2}{64} - \frac{(y + 5)^2}{36} = 1$$`,
      'Find c', raw`$$c^2 = 64 + 36 = 100$$ The foci are 10 to the right and left of $(4, -5)$: $(14, -5)$ and $(-6, -5)$.`)),
  ],
  statistics: [
    q(raw`$N$ is the least common multiple of 5, 6, and 7. Find the exact mean of the numbers one gets when dividing $N$ by 5, then by 6, and then by 7, starting with $N$ each time.`, number('107/3'), steps(
      'Find N', raw`5, 6 and 7 share no factors: $$N = 5 \cdot 6 \cdot 7 = 210$$`,
      'Divide', raw`$$210 \div 5 = 42$$ $$210 \div 6 = 35$$ $$210 \div 7 = 30$$`,
      'Find the mean', raw`$$\frac{42 + 35 + 30}{3} = \frac{107}{3} = 35\tfrac23$$`),
    review('wording', raw`“When dividing $N$ by 5, then 6, then 7.” The key says $35\frac23$, and adds “$16\frac23$ appealed.”`, raw`It says to start with $N$ each time.`, raw`Someone at the meet read it as one chain: 210, then 42, 7 and 1. Those have a mean of $16\frac23$. The new words leave only the key's first answer.`)),
    q(raw`Convert $344_5 + 233_4 + 122_3$ to base 6.`, number('431'), steps(
      'Change each to base 10', raw`$$344_5 = 75 + 20 + 4 = 99$$ $$233_4 = 32 + 12 + 3 = 47$$ $$122_3 = 9 + 6 + 2 = 17$$`,
      'Add', raw`$$99 + 47 + 17 = 163$$`,
      'Change to base 6', raw`$$163 = 4(36) + 3(6) + 1$$ It is $431_6$.`)),
    q(raw`The mean, median, and mode of a group of 8 positive integers are 8, 9, and 10, respectively. $M$ is the largest of these integers. Find the sum of the largest and smallest possible values for $M$ for all such groups.`, number('32'), steps(
      'Use the sum and the median', raw`They add up to 64. The 4th and 5th numbers add up to 18.`,
      'Find the smallest M', raw`10 is in the group, so $M$ can't be less than 10. It can be 10, as in 4, 5, 7, 9, 9, 10, 10, 10.`,
      'Find the largest M', raw`Make the other seven as small as you can. The 4th and 5th can be 8 and 10. If 10 is there three times, 1 can be there twice: $$1, 1, 2, 8, 10, 10, 10$$ They add up to 42, so $M = 22$.`,
      'Check two 10s', raw`Then no other number can repeat: 1, 2, 3, 8, 10, 10, 11. They add up to 45, so $M$ is only 19.`,
      'Add', raw`$$22 + 10 = 32$$`)),
  ],
});
