// December 1989, Meet 3. See `older` in helpers.js.
import { raw, number, degrees, expression, complex, all, steps, q, older3 } from './helpers.js';

export default older3('1989-12', 'December 1989', {
  exponents: [
    q(raw`Simplify: $$\frac{\frac{5}{\sqrt3} + \sqrt3}{\frac{2}{\sqrt3} + 1}$$`, expression('16 - 8√3', { form: 'simplest' }), steps(
      'Multiply top and bottom by √3', raw`$$\frac{5 + 3}{2 + \sqrt3} = \frac{8}{2 + \sqrt3}$$`,
      'Clear the root below', raw`$$\frac{8(2 - \sqrt3)}{4 - 3} = 16 - 8\sqrt3$$`)),
    q(raw`Find all real numbers $x$ so that $$4^x + 4^{x + 1} = 160$$`, number('5/2'), steps(
      'Factor', raw`$$4^x(1 + 4) = 160$$ $$4^x = 32$$`,
      'Use base 2', raw`$$2^{2x} = 2^5$$ $$x = \tfrac52$$`)),
    q(raw`Find all real numbers $t$ such that $$t + 2 = \sqrt{4 + t\sqrt{8 - t}}$$`, all('0', '-1'), steps(
      'Square both sides', raw`$$t^2 + 4t + 4 = 4 + t\sqrt{8 - t}$$ $$t(t + 4) = t\sqrt{8 - t}$$`,
      'Split it', raw`Either $t = 0$, or $t + 4 = \sqrt{8 - t}$. Square that one: $$t^2 + 8t + 16 = 8 - t$$ $$(t + 1)(t + 8) = 0$$`,
      'Check', raw`$t = -8$ makes $t + 2$ negative, so it fails. $t = -1$ gives $1 = \sqrt{4 - 3}$, and $t = 0$ gives $2 = 2$. Both work.`)),
  ],
  angles: [
    q(raw`One side of a triangle is 6 cm longer than another side. A ray bisecting the angle formed by these two sides divides the third side of the triangle into segments of 5 cm and 8 cm. Find the perimeter of the triangle in centimeters.`, number('39', { units: ['cm', 'centimeters'] }), steps(
      'Use the angle bisector rule', raw`The two parts of the third side have the same ratio as the other two sides: $$\frac{x}{x + 6} = \frac58$$`,
      'Solve', raw`$$8x = 5x + 30$$ $$x = 10$$`,
      'Add', raw`$$10 + 16 + 13 = 39$$`)),
    q(raw`A pentagon has a 90° angle and a 100° angle. The other three angles are in the ratio of $8 : 12 : 15$. Find the measures of the other three angles.`, all('80', '120', '150'), steps(
      'Find what is left', raw`The angles of a pentagon add to $3(180) = 540$: $$540 - 90 - 100 = 350$$`,
      'Share it', raw`There are $8 + 12 + 15 = 35$ parts, so each is 10°. The angles are 80°, 120° and 150°.`)),
    q(raw`$\overleftrightarrow{AB} \parallel \overleftrightarrow{CD}$. Find $m\angle 1 + m\angle 2 + m\angle 3$, in degrees.`, degrees('360'), steps(
      'Draw a third parallel line', raw`Draw it through the corner at angle 2. It splits angle 2 into a top part and a bottom part.`,
      'Use each pair of lines', raw`Angle 1 and the top part are on the same side between parallel lines, so they add to 180°. Angle 3 and the bottom part do too.`,
      'Add', raw`$$180 + 180 = 360$$`), { figure: 'o3-1989-5' }),
  ],
  complex: [
    q(raw`Find the reciprocal of $3 - 4i$. State your answer in $a + bi$ form with $a$ and $b$ as real numbers.`, complex('3/25 + 4i/25'), steps(
      'Multiply by the conjugate', raw`$$\frac{1}{3 - 4i} \cdot \frac{3 + 4i}{3 + 4i} = \frac{3 + 4i}{25}$$`,
      'Split it', raw`$$\frac{3}{25} + \frac{4}{25}i$$`)),
    q(raw`Find all the roots of $$9x^4 - 21x^3 - x^2 + 19x - 10 = 0$$`, complex('-1', '2', '2/3 + i/3', '2/3 - i/3'), steps(
      'Try small numbers', raw`At $-1$: $9 + 21 - 1 - 19 - 10 = 0$. At 2: $144 - 168 - 4 + 38 - 10 = 0$. Both are roots.`,
      'Divide them out', raw`Divide by $(x + 1)(x - 2) = x^2 - x - 2$: $$9x^2 - 12x + 5 = 0$$`,
      'Use the quadratic formula', raw`$$x = \frac{12 \pm \sqrt{144 - 180}}{18} = \frac23 \pm \frac13i$$`)),
    q(raw`Find the value of the fraction in $a + bi$ form. $$\frac{i \cdot i^4 \cdot i^7 \cdot i^{10} \cdots i^{61} \cdot i^{64}}{i + i^4 + i^7 + i^{10} + \cdots + i^{61} + i^{64}}$$`, complex('-1/2 - i/2'), steps(
      'Multiply on top', raw`The exponents 1, 4, 7, … , 64 are 22 numbers. They add to $\frac{22(65)}{2} = 715$. Dividing 715 by 4 leaves 3, so the top is $i^3 = -i$.`,
      'Add on the bottom', raw`The terms go $i, 1, -i, -1$ and repeat. Each four add to 0. Of 22 terms, 20 cancel and two are left: $i + 1$.`,
      'Divide', raw`$$\frac{-i}{1 + i} \cdot \frac{1 - i}{1 - i} = \frac{-i - 1}{2} = -\frac12 - \frac12i$$`)),
  ],
});
