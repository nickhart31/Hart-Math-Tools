// March 2003, Meet 5. See `older` in helpers.js.
import { raw, number, degrees, expression, equation, values, steps, q, review, older5 } from './helpers.js';

export default older5('2003-03', 'March 2003', {
  'algebraic-fractions': [
    q(raw`Express in simplest form: $$\frac{x + x^2 + x^3 + x^4 + x^5 + x^6 + x^7}{x^3 + x^4 + x^5 + x^6 + x^7 + x^8 + x^9}$$`, expression('1/x^2', { form: 'fraction' }), steps(
      'Take out x² from the bottom', raw`Each term of the bottom is $x^2$ times a term of the top: $$\frac{T}{x^2 \cdot T}$$`,
      'Cancel', raw`$$\frac{1}{x^2}$$`)),
    q(raw`Find $N$ so that $$\frac{N}{x - 5} + \frac{3}{x + 4} = \frac{10x + 13}{x^2 - x - 20}$$`, number('7'), steps(
      'Clear the fractions', raw`$$N(x + 4) + 3(x - 5) = 10x + 13$$`,
      'Use x = 5', raw`$$9N = 63$$ $$N = 7$$`)),
    q(raw`Find all values of $x$ that satisfy the equation: $$\begin{aligned} \frac{6}{\sqrt{x - 8} - 9} &+ \frac{1}{\sqrt{x - 8} - 4} \\ + \frac{7}{\sqrt{x - 8} + 4} &+ \frac{12}{\sqrt{x - 8} + 9} = 0 \end{aligned}$$`, values('17', '44'), steps(
      'Use one letter and pair the fractions', raw`Let $u = \sqrt{x - 8}$. Pair the 9s and the 4s: $$\frac{6(u + 9) + 12(u - 9)}{u^2 - 81} = \frac{18(u - 3)}{u^2 - 81}$$ $$\frac{(u + 4) + 7(u - 4)}{u^2 - 16} = \frac{8(u - 3)}{u^2 - 16}$$`,
      'Take out u − 3', raw`Either $u = 3$, or $$18(u^2 - 16) + 8(u^2 - 81) = 0$$ $$26u^2 = 936$$ $$u = 6$$ A square root can't be $-6$.`,
      'Find x', raw`$x = u^2 + 8$, which is 17 or 44.`)),
  ],
  'trig-identities': [
    q(raw`Solve for $x$, where $0° \le x \le 180°$ and $$\sin x\cos x\tan x\sec x\csc x = 1$$`, degrees('45'), steps(
      'Cancel', raw`$\sin x\csc x = 1$ and $\cos x\sec x = 1$, so $\tan x = 1$.`,
      'Find the angle', raw`From 0° to 180°, that is only 45°.`)),
    q(raw`Evaluate: $$\cos\tfrac{5\pi}{12}\cos\tfrac{\pi}{12} + \sin\tfrac{5\pi}{12}\sin\tfrac{\pi}{12}$$ Express your answer as a fraction in simplest form.`, number('1/2'), steps(
      'Use the cosine of a difference', raw`$$\cos\left(\tfrac{5\pi}{12} - \tfrac{\pi}{12}\right) = \cos\tfrac{\pi}{3}$$`,
      'Find its value', raw`$$\cos\tfrac\pi3 = \tfrac12$$`)),
    q(raw`Find all values of $x$, where $0° \le x \le 360°$, if $\sin x + \cos x = \frac{\sqrt2}{2}$.`, values('105', '345'), steps(
      'Write it as one sine', raw`$$\sin x + \cos x = \sqrt2\sin(x + 45°)$$ $$\sin(x + 45°) = \tfrac12$$`,
      'Find the angles', raw`$x + 45°$ is 150° or 390°. 30° would make $x$ negative.`,
      'Subtract 45°', raw`$x$ is 105° or 345°.`)),
  ],
  circles: [
    q(raw`Given: arc $BC$ measures 68°, $\overline{AC}$ is a tangent segment, and arcs $CD$ and $BD$ have the same measure. Find $m\angle A$.`, degrees('39'), steps(
      'Find arc CD', raw`The two equal arcs make the rest of the circle: $$(360° - 68°) \div 2 = 146°$$`,
      'Use the outside angle', raw`It is half the difference of its arcs: $$\tfrac12(146° - 68°) = 39°$$`), { figure: 'o5-2003-3' }),
    q(raw`Circles $P$ and $L$ are tangent and have radii of 9 and 4 respectively. Find the length of the common tangent $GN$.`, number('12'), steps(
      'Draw a right triangle', raw`The centers are $9 + 4 = 13$ apart. One leg is the difference of the radii, 5. The other is as long as $GN$.`,
      'Solve', raw`$$GN = \sqrt{13^2 - 5^2} = 12$$`), { figure: 'o5-2003-4' }),
    q(raw`The tangent circles meet at $B$. $AB = 32$, $BC = 24$, $PD = QN = 12$, $PE = 16$, $AP > PB$, and $\overline{DE} \parallel \overline{MN}$. Find the length of segment $MQ$.`, number('9'), steps(
      'Find AP and PB', raw`The parts of two chords have the same product: $$AP \cdot PB = 12 \cdot 16 = 192$$ They add up to 32, so $AP = 24$ and $PB = 8$.`,
      'Find BQ', raw`$\overline{DE} \parallel \overline{MN}$, so triangles $BPE$ and $BQN$ are similar: $$\frac{BQ}{8} = \frac{12}{16}$$ $$BQ = 6$$ Then $QC = 24 - 6 = 18$.`,
      'Use the second circle', raw`$$MQ \cdot 12 = 6 \cdot 18$$ $$MQ = 9$$`), { figure: 'o5-2003-5' }),
  ],
  conics: [
    q(raw`Find the distance between the foci of the ellipse $$\frac{x^2}{225} + \frac{y^2}{625} = 1$$`, number('40'), steps(
      'Find c', raw`$$c^2 = 625 - 225 = 400$$ $$c = 20$$`,
      'Double it', raw`$$2(20) = 40$$`)),
    q(raw`Given the hyperbola centered at the origin with a conjugate axis of length 10 and a $y$-intercept of 8, find its eccentricity. Express it in simplest form.`, expression('√89/8', { form: 'simplest' }), steps(
      'Find a and b', raw`The $y$-intercept is a vertex, so $a = 8$. Half of the conjugate axis is $b = 5$.`,
      'Find c', raw`$$c^2 = 64 + 25 = 89$$`,
      'Divide', raw`$$\frac ca = \frac{\sqrt{89}}{8}$$`)),
    q(raw`The two parabolas $y^2 - 2x - 6y + 1 = 0$ and $y^2 + 2x - 6y - 7 = 0$ when graphed enclose a region which appears to be elliptical in shape. Use the axes of the elliptical shape and their point of intersection as the center to form an equation of an ellipse. Express your answer in $$Ax^2 + By^2 + Cx + Dy + E = 0$$ form, where $A$, $B$, $C$, $D$ and $E$ are integers and their GCF is 1.`, equation('x^2+3y^2-4x-18y-5=0'), steps(
      'Find the vertices', raw`$$(y - 3)^2 = 2(x + 4)$$ $$(y - 3)^2 = -2(x - 8)$$ They are $(-4, 3)$ and $(8, 3)$. The long axis is 12.`,
      'Find where the parabolas meet', raw`$$2(x + 4) = -2(x - 8)$$ $$x = 2 \qquad (y - 3)^2 = 12$$ The short axis goes from $3 - \sqrt{12}$ to $3 + \sqrt{12}$.`,
      'Write the ellipse', raw`The center is $(2, 3)$: $$\frac{(x - 2)^2}{36} + \frac{(y - 3)^2}{12} = 1$$`,
      'Multiply it out', raw`$$(x - 2)^2 + 3(y - 3)^2 = 36$$ $$x^2 + 3y^2 - 4x - 18y - 5 = 0$$`)),
  ],
  statistics: [
    q(raw`On a certain day Ruth has 200 hits in 600 at bats for a batting average of $.3333\ldots$. Williams on the other hand has 199 hits in 600 at bats. On the next day, Ruth goes 8 hits for 8 at bats, while Williams goes 11 for 13. At the end of the day, what is the difference between the batting averages of the two players? Round your answer to the nearest hundred thousandth.`, number('0.00047'), steps(
      'Find each new average', raw`$$\text{Ruth: } \frac{208}{608} \approx .342105$$ $$\text{Williams: } \frac{210}{613} \approx .342577$$`,
      'Subtract', raw`$$.342577 - .342105 \approx .00047$$ Williams is now ahead.`)),
    q(raw`The histogram shows the frequency distribution for the number of points scored in a game by the WHS basketball team over the course of a season. Assuming the points scored in each game is the middle of the range it falls in, what is the population standard deviation to the nearest hundredth?`, number('13.51'), steps(
      'List the middles', raw`There are 2 games of 45, 4 of 55, 7 of 65, 6 of 75, 3 of 85 and 2 of 95. That is 24 games.`,
      'Find the mean', raw`$$\frac{1660}{24} \approx 69.167$$`,
      'Find the mean of the squares', raw`The squares add up to 119,200: $$\frac{119{,}200}{24} \approx 4966.667$$`,
      'Use the rule', raw`$$\sqrt{4966.667 - 69.167^2} \approx 13.51$$`),
    { figure: 'o5-2003-bars', ...review('wording', raw`It asks for the standard deviation “to the nearest hundred.” The key has four answers: 12.08, 13.51, 13.81 and 0.`, raw`It asks for the population standard deviation to the nearest hundredth. The answer is 13.51.`, raw`To the nearest hundred, the answer is 0. To the nearest hundredth, 13.51 is the population value and 13.81 is the sample value, which divides by 23. One kind has to be named for there to be one answer.`) }),
    q(raw`A pile of melons weighed 100 pounds and was 99 percent water by weight. On a hot day the pile dried out until it was only 98 percent water. How much did the pile weigh at this point?`, number('50', { units: ['pounds', 'lbs', 'lb'] }), steps(
      'Find what isn’t water', raw`1% of 100 pounds is 1 pound. It doesn't dry out.`,
      'Use the new percent', raw`That 1 pound is now 2% of the pile: $$1 \div .02 = 50$$`)),
  ],
});
