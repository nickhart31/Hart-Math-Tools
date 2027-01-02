// March 1999, Meet 5. See `older` in helpers.js.
import { raw, number, expression, pair, trig, equation, values, steps, q, review, older5 } from './helpers.js';

export default older5('1999-03', 'March 1999', {
  'algebraic-fractions': [
    q(raw`Simplify: $$\frac{x - 5}{2x - 6} - \frac{x - 7}{4x - 12}$$`, number('1/4'), steps(
      'Use one denominator', raw`$$\frac{2(x - 5) - (x - 7)}{4(x - 3)}$$`,
      'Simplify', raw`$$\frac{x - 3}{4(x - 3)} = \frac14$$`)),
    q(raw`The denominator of a fraction is one less than twice the numerator. If 7 is added to both numerator and denominator, the resulting fraction has a value of $\frac{7}{10}$. Find the original fraction.`, number('7/13'), steps(
      'Write an equation', raw`Let the numerator be $n$. The denominator is $2n - 1$: $$\frac{n + 7}{2n + 6} = \frac{7}{10}$$`,
      'Solve', raw`$$10n + 70 = 14n + 42$$ $$n = 7$$`,
      'Write the fraction', raw`The denominator is $2(7) - 1 = 13$. The fraction is $\frac{7}{13}$.`)),
    q(raw`Find the value(s) of $r$ which satisfy: $$\frac{r + 2}{2r + 1} = \frac r3 + \frac{3}{4r + 2}$$`, number('3/2'), steps(
      'Clear the fractions', raw`Multiply by $6(2r + 1)$: $$6(r + 2) = 2r(2r + 1) + 9$$`,
      'Put it in order', raw`$$4r^2 - 4r - 3 = 0$$ $$(2r - 3)(2r + 1) = 0$$`,
      'Check each one', raw`$r = -\frac12$ makes a bottom 0, so the answer is $\frac32$.`)),
  ],
  'trig-identities': [
    q(raw`Simplify to a single trigonometric function: $$\frac{1}{\sec x}(\tan x + \cot x)$$`, trig('csc(x)', 'one trig function'), steps(
      'Use sine and cosine', raw`$$\cos x\left(\frac{\sin x}{\cos x} + \frac{\cos x}{\sin x}\right) = \sin x + \frac{\cos^2 x}{\sin x}$$`,
      'Add', raw`$$\frac{\sin^2 x + \cos^2 x}{\sin x} = \frac{1}{\sin x} = \csc x$$`)),
    q(raw`If $\sin\alpha = \frac{3\sqrt{10}}{10}$, where $0 < \alpha < \frac\pi2$, find the value of $\sin 2\alpha$.`, number('3/5'), steps(
      'Find the cosine', raw`$$\cos^2\alpha = 1 - \tfrac{90}{100} = \tfrac{1}{10}$$ $$\cos\alpha = \tfrac{\sqrt{10}}{10}$$`,
      'Use the double angle', raw`$$2 \cdot \tfrac{3\sqrt{10}}{10} \cdot \tfrac{\sqrt{10}}{10} = \tfrac{60}{100} = \tfrac35$$`)),
    q(raw`Find all values of $\theta$, where $0° \le \theta < 360°$, for which $\cos^4 2\theta - \sin^4 2\theta = 1$.`, values('0', '90', '180', '270'), steps(
      'Factor', raw`It is a difference of squares, and $\cos^2 2\theta + \sin^2 2\theta = 1$: $$\cos^2 2\theta - \sin^2 2\theta = 1$$`,
      'Use the double angle', raw`$$\cos 4\theta = 1$$ So $4\theta$ is a multiple of 360°, and $\theta$ is a multiple of 90°.`,
      'List them', raw`0°, 90°, 180° and 270°`),
    review('wording', raw`It asks for all solutions. The key says $90n°$ or $\frac{n\pi}{2}$, where $n$ is an integer.`, raw`It asks only for $0° \le \theta < 360°$.`, raw`An endless list can be typed in many ways, so the app can't check it well. These four are the key's answer for one turn.`)),
  ],
  circles: [
    q(raw`Find the length, in inches, of arc $AB$ given that the radius $OA = 3$ inches and $m\angle DOA = 80°$. Give an exact answer or round to the nearest hundredth.`, expression('5π/3', { units: ['inches', 'in'] }), steps(
      'Find angle AOB', raw`$DB$ is a diameter: $$180° - 80° = 100°$$`,
      'Find the arc', raw`$$\tfrac{100}{360} \cdot 2\pi(3) = \tfrac{5\pi}{3} \approx 5.24$$`), { figure: 'o5-1999-3' }),
    q(raw`The diameter $AB$ of circle $O$ intersects chord $RS$ of length 16 at its midpoint $M$. Find $BM$ if $AB = 20$ and $BM < AM$.`, number('4'), steps(
      'Use the two chords', raw`Let $BM = x$. Then $AM = 20 - x$, and $RM = SM = 8$: $$x(20 - x) = 8 \cdot 8$$`,
      'Solve', raw`$$x^2 - 20x + 64 = 0$$ $$(x - 4)(x - 16) = 0$$ $BM$ is the shorter part, 4.`), { figure: 'o5-1999-4' }),
    q(raw`In the diagram, three circles of radius 1 cm are each tangent to each other, and a small circle of radius $r$ is tangent to each of the large circles. Determine the exact value of $r$.`, expression('(2√3-3)/3', { form: 'simplest', units: ['cm'] }), steps(
      'Join the centers', raw`The centers of the large circles make an equilateral triangle with sides of 2. The small circle's center is in the middle of it.`,
      'Find the distance to a corner', raw`The height is $\sqrt3$, and the middle is $\frac23$ of the way down: $$\tfrac23\sqrt3 = \tfrac{2\sqrt3}{3}$$`,
      'Subtract the large radius', raw`$$r = \tfrac{2\sqrt3}{3} - 1 = \tfrac{2\sqrt3 - 3}{3}$$`), { figure: 'o5-1999-5' }),
  ],
  conics: [
    q(raw`Find the focus of the parabola $x^2 - 6x - 4y + 1 = 0$.`, pair('3', '-1'), steps(
      'Complete the square', raw`$$(x - 3)^2 = 4y + 8 = 4(y + 2)$$`,
      'Find the focus', raw`The vertex is $(3, -2)$ and $p = 1$. The parabola opens up, so the focus is $(3, -1)$.`)),
    q(raw`Find the equation of the ellipse in $$Ax^2 + By^2 + Cx + Dy + E = 0$$ form, if its major axis is 10 units long and its foci are $(8, 2)$ and $(0, 2)$.`, equation('9x^2+25y^2-72x-100y+19=0'), steps(
      'Find a, b and c', raw`$a = 5$. The foci are 8 apart, so $c = 4$: $$b^2 = 25 - 16 = 9$$`,
      'Write the equation', raw`The center is $(4, 2)$: $$\frac{(x - 4)^2}{25} + \frac{(y - 2)^2}{9} = 1$$`,
      'Multiply it out', raw`$$9(x - 4)^2 + 25(y - 2)^2 = 225$$ $$\begin{aligned} 9x^2 + 25y^2 - 72x& \\ - 100y + 19 &= 0 \end{aligned}$$`)),
    q(raw`Find the equation of the locus of a point that moves so that its distance from the point $(4, 0)$ is always twice its distance from the line whose equation is $x = 1$.`, equation('3x^2-y^2-12=0'), steps(
      'Write the distances squared', raw`$$(x - 4)^2 + y^2 = 4(x - 1)^2$$`,
      'Multiply it out', raw`$$x^2 - 8x + 16 + y^2 = 4x^2 - 8x + 4$$ $$3x^2 - y^2 = 12$$`)),
  ],
  statistics: [
    q(raw`Meg and Peg both play on the basketball team. Meg made 38 out of 50 shots during the first half of the season, and Peg made 30 of 40 attempts. During the second half of the season, Meg made 42 of 70 attempts and Peg made 14 out of 24. Who had the better average during the entire season, and by how much? Type only how much, as a fraction in simplest form or as a decimal rounded to the nearest 1000th.`, number('1/48', { also: ['0.021'] }), steps(
      'Find Meg’s average', raw`$$\frac{38 + 42}{50 + 70} = \frac{80}{120} = \frac23$$`,
      'Find Peg’s average', raw`$$\frac{30 + 14}{40 + 24} = \frac{44}{64} = \frac{11}{16}$$`,
      'Subtract', raw`$$\tfrac{11}{16} - \tfrac23 = \tfrac{33 - 32}{48} = \tfrac{1}{48}$$ Peg is better by $\frac{1}{48}$, about .021.`)),
    q(raw`A list consisting of seven positive, but not necessarily distinct, integers has an arithmetic mean of 8 and a median of 11. What is the largest value that the range can have for this list? The range is the difference between the largest and smallest numbers.`, number('19'), steps(
      'Find the sum', raw`$$7 \cdot 8 = 56$$`,
      'Make the others small', raw`The middle number is 11. The three before it can be 1, 1 and 1. The two after it must be at least 11, so use 11 and 11.`,
      'Find the largest', raw`$$56 - 3 - 33 = 20$$ The range is $20 - 1 = 19$.`)),
    q(raw`Among 100 applicants for a technical position, 10 had never taken a course in chemistry or physics. Seventy-five had taken at least one chemistry course and 83 had taken at least one physics course. How many had taken both a chemistry and a physics course?`, number('68'), steps(
      'Count who took at least one', raw`$$100 - 10 = 90$$`,
      'Find the overlap', raw`$75 + 83 = 158$ counts the people who took both twice: $$158 - 90 = 68$$`)),
  ],
});
