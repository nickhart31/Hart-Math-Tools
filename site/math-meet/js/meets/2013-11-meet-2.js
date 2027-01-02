// November 2013, Meet 2. See `older` in helpers.js.
import { raw, number, expression, pair, values, steps, q, older2 } from './helpers.js';

export default older2('2013-11', 'November 2013', {
  ratio: [
    q(raw`Five line segments are drawn. Segment 2 is $\frac12$ the length of segment 1. Segment 3 is $\frac23$ the length of segment 2. Segment 4 is $\frac34$ the length of segment 3. Segment 5 is $\frac45$ the length of segment 4. Find the ratio of the length of segment 5 to the length of segment 1.`, { type: 'ratio', value: '1:5' }, steps(
      'Multiply', raw`$$\tfrac12 \cdot \tfrac23 \cdot \tfrac34 \cdot \tfrac45 = \tfrac15$$ Each top cancels with the bottom before it.`)),
    q(raw`A carpet installation company offers a sale such that if the largest room is carpeted at full price, then it will include the installation in 2 smaller rooms free of charge. A homeowner takes advantage of the offer. The two smaller rooms each need $\frac13$ of the carpet as the homeowner's largest room. What fractional part of the cost of installing the carpet at full price in all three rooms did the customer pay?`, number('3/5'), steps(
      'Use 3 for the largest room', raw`Then the two smaller rooms are 1 each. All three are 5.`,
      'Divide', raw`The customer paid for 3 of the 5: $\frac35$`)),
    q(raw`Find the fractional equivalent of $0.819\overline4$ in simplest form.`, number('59/72'), steps(
      'Line up the repeats', raw`Let $x = 0.819\overline4$: $$10000x = 8194.\overline4$$ $$1000x = 819.\overline4$$`,
      'Subtract', raw`$$9000x = 7375$$`,
      'Simplify', raw`$$x = \tfrac{7375}{9000} = \tfrac{59}{72}$$`)),
  ],
  sequences: [
    q(raw`An arithmetic sequence is defined as $A_{N+1} = A_N + \frac34$. If $A_1 = \frac12$, find the value of $A_9$.`, number('13/2'), steps(
      'Take 8 steps', raw`$$\tfrac12 + 8\left(\tfrac34\right) = 6\tfrac12$$`)),
    q(raw`One-fourth of the air in a tank is removed with each stroke of a vacuum pump. What fractional part of the air remains in the tank after 4 strokes?`, number('81/256'), steps(
      'See what stays', raw`$\frac34$ of the air stays after each stroke.`,
      'Do it 4 times', raw`$$\left(\tfrac34\right)^4 = \tfrac{81}{256}$$`)),
    q(raw`The 9th term of an arithmetic sequence is 16. The 42nd term is 214. What is the sum of the first 50 terms of the sequence?`, number('5750'), steps(
      'Use the two terms', raw`$9 + 42 = 51$ and $1 + 50 = 51$. So these two terms add to the same as the 1st and the 50th.`,
      'Add', raw`There are 25 such pairs: $$25(16 + 214) = 5750$$`)),
  ],
  counting: [
    q(raw`How many distinguishable ways can ten A's and three B's be arranged in a row?`, number('286', { units: ['ways'] }), steps(
      'Choose places for the B’s', raw`$$\binom{13}{3} = \frac{13 \cdot 12 \cdot 11}{6} = 286$$`)),
    q(raw`Find the third term in the expansion of $\left((2x)^3 - \frac{1}{x^2}\right)^5$.`, expression('5120x^5'), steps(
      'Write the term', raw`$$\binom52\left(8x^3\right)^3\left(-\tfrac{1}{x^2}\right)^2$$`,
      'Simplify', raw`$$10(512)x^{9 - 4} = 5120x^5$$`)),
    q(raw`A committee of three people is randomly selected from a club consisting of 11 females and 10 males. Let $A$ be the number of committees with more females than males, and $B$ the number of committees with more males than females. How many more committees are in $A$ than there are in $B$?`, number('100', { units: ['committees'] }), steps(
      'Find A', raw`$$\binom{11}{3} + \binom{11}{2}(10) = 165 + 550 = 715$$`,
      'Find B', raw`$$\binom{10}{3} + \binom{10}{2}(11) = 120 + 495 = 615$$`,
      'Subtract', raw`$$715 - 615 = 100$$`)),
  ],
  polynomials: [
    q(raw`Let $$A = 3x^2y - xy^2 - 4x^3y + 2x^2y^2$$ $$B = x^2y^2 - xy^2 - x^2y + x^3y$$ Find the polynomial created by $2(A + B) - 3(A - B)$.`, expression('3x²y² - 4xy² - 8x²y + 9x³y', { form: 'expanded' }), steps(
      'Simplify first', raw`$$2A + 2B - 3A + 3B = 5B - A$$`,
      'Multiply B by 5', raw`$$5x^2y^2 - 5xy^2 - 5x^2y + 5x^3y$$`,
      'Subtract A', raw`$$3x^2y^2 - 4xy^2 - 8x^2y + 9x^3y$$`)),
    q(raw`Find the solutions for the equation: $x^3 + 19x = 8x^2 + 12$`, values('1', '3', '4'), steps(
      'Get 0 on one side', raw`$$x^3 - 8x^2 + 19x - 12 = 0$$`,
      'Try 1', raw`The coefficients add to 0, so $x - 1$ is a factor: $$(x - 1)(x^2 - 7x + 12) = 0$$`,
      'Factor', raw`$$(x - 1)(x - 3)(x - 4) = 0$$ $x$ is 1, 3 or 4.`)),
    q(raw`Determine $a$ and $b$ such that 2 is a double zero for the polynomial: $$x^4 + (a - 2)x^3 + bx^2 + (a + b)x + 4$$ Write your answer as $(a, b)$.`, pair('-1', '1'), steps(
      'Write the factors', raw`$(x - 2)^2 = x^2 - 4x + 4$ is a factor. The ends are $x^4$ and 4, so the other is $x^2 + cx + 1$.`,
      'Multiply', raw`$$x^4 + (c - 4)x^3 + (5 - 4c)x^2$$ $$+ (4c - 4)x + 4$$`,
      'Match', raw`$a = c - 2$ and $b = 5 - 4c$. Then $a + b = 3 - 3c$ must be $4c - 4$, so $c = 1$.`,
      'Answer', raw`$a = -1$ and $b = 1$`)),
  ],
  areas: [
    q(raw`Home plate used in baseball is in the shape of the pentagonal region $ABCDE$ shown. The square with 1 foot sides has two right isosceles triangles attached as shown in the figure. What is the area of home plate in square feet?`, number('1.5', { units: ['square feet', 'sq ft', 'ft^2'] }), steps(
      'Find the triangles', raw`Each has a hypotenuse of 1. Its legs are $\frac{\sqrt2}{2}$, so its area is $\frac12 \cdot \frac12 = \frac14$.`,
      'Add', raw`$$1 + 2\left(\tfrac14\right) = 1.5$$`), { figure: 'o2-2013-3' }),
    q(raw`A hemisphere and an inscribed right cone have the same base. What is the ratio of the volume of the cone to the volume of the hemisphere?`, { type: 'ratio', value: '1:2' }, steps(
      'Find both volumes', raw`The cone's height is the radius: $$\tfrac13\pi r^2(r) = \tfrac13\pi r^3$$ The hemisphere is half a sphere: $\frac23\pi r^3$`,
      'Write the ratio', raw`$$\tfrac13 : \tfrac23 = 1:2$$`)),
    q(raw`Two circles are concentric. A chord $C$ units long of the larger circle is tangent to the smaller circle. Express the area between the two circles, in terms of $C$.`, expression('πC^2/4'), steps(
      'Make a right triangle', raw`The small radius $r$ meets the chord at its middle. The large radius $R$ is the hypotenuse: $$R^2 - r^2 = \left(\tfrac C2\right)^2$$`,
      'Find the area', raw`$$\pi R^2 - \pi r^2 = \frac{\pi C^2}{4}$$`)),
  ],
});
