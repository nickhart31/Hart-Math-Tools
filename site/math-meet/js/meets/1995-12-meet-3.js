// December 1995, Meet 3. See `older` in helpers.js.
import { raw, number, degrees, expression, interval, complex, steps, q, review, older3 } from './helpers.js';

export default older3('1995-12', 'December 1995', {
  probability: [
    q(raw`Let set $A$ contain 43, 68, 73, 78, 80, 88, 92, 70, 75, 65, and 52. Find the difference of the means of sets $P$ and $Q$, where $P$ is the set of numbers of set $A$ which are greater than the mean of set $A$, and $Q$ is the set of numbers of set $A$ which are less than the mean of set $A$.`, number('21.4'), steps(
      'Find the mean of A', raw`$$784 \div 11 \approx 71.3$$`,
      'Find the mean of P', raw`73, 75, 78, 80, 88 and 92: $$486 \div 6 = 81$$`,
      'Find the mean of Q', raw`43, 52, 65, 68 and 70: $$298 \div 5 = 59.6$$`,
      'Subtract', raw`$$81 - 59.6 = 21.4$$`)),
    q(raw`Harold is a regular customer at Ron's Soda Shop. The menu contains three items: soda, hamburgers and fries. Ron has noticed that Harold's probability of ordering a hamburger is 0.85 and that of ordering fries is 0.7. What is the probability that Harold orders more than a soda the next time he enters? Give the answer to the nearest thousandth. Assume that Harold always orders soda, and that his other choices don't depend on each other.`, number('0.955'), steps(
      'Find the chance of only a soda', raw`He skips the hamburger and the fries: $$0.15(0.3) = 0.045$$`,
      'Subtract from 1', raw`$$1 - 0.045 = 0.955$$`)),
    q(raw`A local lottery selects 6 numbers at random from the set of whole numbers from 1 to 12. What is the probability that the second smallest number selected is 5? Express it as a fraction in simplest form.`, number('5/33'), steps(
      'Count all the picks', raw`$$\tbinom{12}{6} = 924$$`,
      'Count the ones that work', raw`One number is from 1 to 4, one is 5, and four are from 6 to 12: $$4 \cdot \tbinom74 = 4(35) = 140$$`,
      'Divide', raw`$$\tfrac{140}{924} = \tfrac{5}{33}$$`)),
  ],
  exponents: [
    q(raw`Simplify: $$\sqrt{5000} - \frac{7}{\sqrt2} - \sqrt{\frac18}$$`, expression('185√2/4', { form: 'simplest' }), steps(
      'Simplify each part', raw`$$\sqrt{5000} = 50\sqrt2$$ $$\frac{7}{\sqrt2} = \frac{7\sqrt2}{2}$$ $$\sqrt{\tfrac18} = \frac{\sqrt2}{4}$$`,
      'Put them over 4', raw`$$\frac{200\sqrt2 - 14\sqrt2 - \sqrt2}{4} = \frac{185\sqrt2}{4}$$`)),
    q(raw`Find all solutions for $x$ for which $$4 \cdot 3^{x^2 - x} - 4^3 > -4(7)$$`, interval('x < -1 or x > 2'), steps(
      'Get the power alone', raw`$$4 \cdot 3^{x^2 - x} > 36$$ $$3^{x^2 - x} > 3^2$$`,
      'Compare the exponents', raw`$$x^2 - x - 2 > 0$$ $$(x - 2)(x + 1) > 0$$`,
      'Find where it is positive', raw`Both factors have the same sign when $x < -1$ or $x > 2$.`)),
    q(raw`Solve for $y$, if $$\frac{(y - 2)^{-\frac12} - (y - 2)^{\frac12}}{3 - y} = \frac15$$`, number('27'), steps(
      'Use u for the root', raw`Let $u = \sqrt{y - 2}$. The top is $\frac1u - u = \frac{1 - u^2}{u}$.`,
      'Simplify', raw`$1 - u^2 = 1 - (y - 2) = 3 - y$, so it cancels with the bottom: $$\frac1u = \frac15$$`,
      'Solve', raw`$$\sqrt{y - 2} = 5$$ $$y = 27$$`)),
  ],
  angles: [
    q(raw`Given quadrilateral $ABCD$ with $m\angle D = 130°$ and $m\angle B = 72°$. The bisector of angle $A$ intersects the line through $C$ parallel to segment $AB$ at point $F$. If quadrilateral $ADCF$ is a trapezoid, find the measure of angle $BCD$.`, degrees('58'), steps(
      'Find the parallel sides', raw`$CF$ is parallel to $AB$, so it can't be parallel to $AD$ too. The parallel sides of the trapezoid are $AF$ and $DC$.`,
      'Find angle A', raw`Angles $D$ and $DAF$ are between the parallel sides: $$m\angle DAF = 180 - 130 = 50$$ That is half of angle $A$, so $m\angle A = 100°$.`,
      'Subtract', raw`$$360 - 100 - 130 - 72 = 58$$`)),
    q(raw`The sum of the exterior angles of polygon $A$ is equal to the sum of the interior angles of a polygon with ten fewer sides. How many sides does polygon $A$ have?`, number('14', { units: ['sides'] }), steps(
      'Use the exterior angles', raw`They add to 360° for any polygon. Interior angles add to 360° only for a shape with 4 sides.`,
      'Add 10', raw`$$4 + 10 = 14$$`)),
    q(raw`A regular hexagon has an area of $864\sqrt3$ sq. cm. Three squares are attached to the exterior of the hexagon so that a side of each square is a side of the hexagon. Three equilateral triangles are attached in a similar fashion to the other three sides of the hexagon. Find the perimeter in centimeters of the concave polygon formed in this manner.`, number('360', { units: ['cm', 'centimeters'] }), steps(
      'Find a side', raw`The hexagon is 6 equilateral triangles: $$6 \cdot \frac{s^2\sqrt3}{4} = 864\sqrt3$$ $$s^2 = 576$$ $$s = 24$$`,
      'Count the outside sides', raw`Each square has 3 sides on the outside and each triangle has 2: $$3(3) + 3(2) = 15$$`,
      'Multiply', raw`$$15(24) = 360$$`),
    review('wording', raw`The area is printed as “3 864 sq. cm.”`, raw`The area is $864\sqrt3$ sq. cm.`, raw`A root sign seems to be lost. An area of $864\sqrt3$ makes the sides 24 and gives the key's 360. An area of 3864 would make the sides about 38.6.`)),
  ],
  complex: [
    q(raw`Simplify, and express your answer in simplest $a + bi$ form: $$\frac{2 + 3i}{i(4 + i)}$$`, complex('10/17 - 11i/17'), steps(
      'Multiply on the bottom', raw`$$i(4 + i) = -1 + 4i$$`,
      'Multiply by the conjugate', raw`$$\frac{(2 + 3i)(-1 - 4i)}{1 + 16} = \frac{10 - 11i}{17}$$ $$\frac{10}{17} - \frac{11}{17}i$$`)),
    q(raw`Solve the following for $x$ and express it in simplest $a + bi$ form: $$2 + 3ix - (4 + 5i) = (4i - 3)x - 5i$$`, complex('3/5 + i/5'), steps(
      'Collect the x terms', raw`$-5i$ is on both sides, so it cancels: $$-2 = (4i - 3)x - 3ix$$ $$-2 = (-3 + i)x$$`,
      'Divide', raw`$$x = \frac{-2}{-3 + i} = \frac{2}{3 - i}$$`,
      'Multiply by the conjugate', raw`$$\frac{2(3 + i)}{10} = \frac35 + \frac15i$$`)),
    q(raw`$1 + 2i$ is a root of $$7x^3 - 29x^2 + 65x - 75 = 0$$ Find all other roots.`, { ...complex('1 - 2i', '15/7'), show: '1 - 2i and 15/7' }, steps(
      'Use the conjugate', raw`The coefficients are real, so $1 - 2i$ is a root too.`,
      'Multiply the pair', raw`They add to 2 and multiply to 5: $$x^2 - 2x + 5$$`,
      'Divide it out', raw`$7x^3 \div x^2 = 7x$ and $-75 \div 5 = -15$: $$(x^2 - 2x + 5)(7x - 15)$$ The last root is $\frac{15}{7}$.`)),
  ],
  percent: [
    q(raw`What minimum score should Cheryl get on her next exam so that her grade average will improve by 2 points? Her exam grades so far are 75, 86 and 82.`, number('89'), steps(
      'Find the average now', raw`$$(75 + 86 + 82) \div 3 = 81$$`,
      'Find the new total', raw`She needs an average of 83 on 4 exams: $$4(83) = 332$$`,
      'Subtract', raw`$$332 - 243 = 89$$`)),
    q(raw`How many books each containing 250 pages can a student read in 30 days, if she can read $1\frac23$ pages per minute? She reads two-thirds of her leisure time and she has 2 hours of leisure time each day.`, number('16', { units: ['books'] }), steps(
      'Find the minutes', raw`$\frac23$ of 120 is 80 minutes each day. In 30 days, that is 2400.`,
      'Find the pages', raw`$$2400 \cdot \tfrac53 = 4000$$`,
      'Divide', raw`$$4000 \div 250 = 16$$`)),
    q(raw`A merchant paid \$960 on a bill of goods on which he had been given successive discounts of 25%, 20% and 20%. What was the original bill?`, number('2000', { units: ['dollars'], show: '$2,000' }), steps(
      'Multiply what is left', raw`$$0.75(0.8)(0.8) = 0.48$$`,
      'Divide', raw`$$960 \div 0.48 = 2000$$`)),
  ],
});
