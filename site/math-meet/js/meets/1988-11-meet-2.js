// November 1988, Meet 2. The PDF dates its counting round December 1988. See `older` in helpers.js.
import { raw, number, expression, interval, values, steps, q, review, older2 } from './helpers.js';

export default older2('1988-11', 'November 1988', {
  sequences: [
    q(raw`How many terms are there in the sequence 4, 11, 18, 25, 32, …, 1124?`, number('161', { units: ['terms'] }), steps(
      'Count the steps of 7', raw`$$\frac{1124 - 4}{7} = \frac{1120}{7} = 160$$`,
      'Add the first term', raw`There is one more term than there are steps: $160 + 1 = 161$`)),
    q(raw`The sum to infinity of the terms of an infinite geometric progression is 6. Find the first term(s) of the progression if the sum of the first two terms is $4\frac12$.`, values('3', '9'), steps(
      'Write both sums', raw`$$\frac{a}{1 - r} = 6$$ $$a + ar = a(1 + r) = \tfrac92$$`,
      'Put a = 6(1 - r) in the second', raw`$$6(1 - r)(1 + r) = \tfrac92$$ $$1 - r^2 = \tfrac34$$ $$r = \pm\tfrac12$$`,
      'Find a', raw`$6\left(\frac12\right) = 3$ or $6\left(\frac32\right) = 9$`,
      'Check', raw`$3 + 1.5 = 4.5$ and $9 - 4.5 = 4.5$.`)),
    q(raw`The difference between two positive numbers is 10. The arithmetic mean of these two numbers is one more than their geometric mean. Find the product of the arithmetic mean and the geometric mean.`, number('156'), steps(
      'Square both means', raw`Let $A = \frac{a + b}{2}$ and $G = \sqrt{ab}$: $$A^2 - G^2 = \frac{(a + b)^2 - 4ab}{4}$$ $$= \frac{(a - b)^2}{4} = 25$$`,
      'Factor', raw`$$(A - G)(A + G) = 25$$ $A - G = 1$, so $A + G = 25$.`,
      'Solve and multiply', raw`$A = 13$ and $G = 12$: $$13(12) = 156$$`,
      'Check', raw`The numbers are 18 and 8. Their mean is 13, and $\sqrt{144} = 12$.`)),
  ],
  counting: [
    q(raw`Two fair dice are thrown. If the sum is 6, what is the probability that one of the numbers is a two?`, number('2/5'), steps(
      'List the ways to get 6', raw`(1, 5), (2, 4), (3, 3), (4, 2) and (5, 1). That is 5.`,
      'Count the ones with a 2', raw`(2, 4) and (4, 2): $\frac25$`)),
    q(raw`In the expansion of $\left(4x^3 - \frac{y^2}{2}\right)^8$ find the coefficient of the term containing $x^9y^{10}$.`, number('-112'), steps(
      'Find the powers', raw`$x^9$ needs $(4x^3)^3$, and $y^{10}$ needs the other part 5 times.`,
      'Write the term', raw`$$\binom85(4x^3)^3\left(-\tfrac{y^2}{2}\right)^5$$`,
      'Find the coefficient', raw`$$56(64)\left(-\tfrac{1}{32}\right) = -112$$`)),
    q(raw`How many different arrangements of the letters of the word THEATRE begin and end with a vowel? Consider only 7 letter arrangements.`, number('180'), steps(
      'List the ends', raw`The vowels are E, E and A. The ends can be E…E, E…A or A…E.`,
      'Fill in the middle', raw`Each way leaves 5 letters with two T's: $$\frac{5!}{2!} = 60$$`,
      'Multiply', raw`$$3(60) = 180$$`)),
  ],
  polynomials: [
    q(raw`Find the value(s) of $k$ so that $3x^2 - 7x - k = 0$ has real solutions.`, interval('k ≥ -49/12'), steps(
      'Use the discriminant', raw`Solutions are real when $b^2 - 4ac \ge 0$: $$49 - 4(3)(-k) \ge 0$$`,
      'Solve', raw`$$49 + 12k \ge 0$$ $$k \ge -\tfrac{49}{12}$$`),
    review('wording', raw`“Find the value(s) of $k$ so that $3x^2 - 7x - k = 0$.” The key has $k \ge -\frac{49}{12}$.`, raw`It asks when the equation has real solutions.`, raw`The question stops too soon. The key's answer is the rule for real solutions.`)),
    q(raw`For what value(s) of $T$ will the polynomial $P(x) = 3x^3 + 6x^2 + Tx + k$, where $T$ and $k$ are rational numbers, have a zero equal to $\sqrt2$?`, number('-6'), steps(
      'Put in √2', raw`$$3(2\sqrt2) + 6(2) + T\sqrt2 + k = 0$$`,
      'Split the parts', raw`$$(6 + T)\sqrt2 + (12 + k) = 0$$ $T$ and $k$ are rational, so the $\sqrt2$ part must be 0 by itself.`,
      'Solve', raw`$$6 + T = 0$$ $$T = -6$$`)),
    q(raw`Find $(p + q)r$ if $$x^4 + 4x^3 + 6px^2 + 4qx + r$$ is exactly divisible by $x^3 + 3x^2 + 9x + 3$.`, number('15'), steps(
      'Find the other factor', raw`It starts with $x$. The $x^3$ parts must add to 4, and $3 + 1 = 4$, so it is $x + 1$.`,
      'Multiply', raw`$$(x^3 + 3x^2 + 9x + 3)(x + 1)$$ $$= x^4 + 4x^3 + 12x^2 + 12x + 3$$`,
      'Match the parts', raw`$6p = 12$, $4q = 12$ and $r = 3$. So $p = 2$ and $q = 3$.`,
      'Answer', raw`$$(2 + 3)(3) = 15$$`)),
  ],
  areas: [
    q(raw`Find $r$, the radius of the hole, so that the area of the circular washer (the gray part) and the area of the hole are equal. Give your answer in centimeters with a rational denominator.`, expression('3√2/2', { form: 'simplest', units: ['cm'] }), steps(
      'Write the two areas', raw`The outside radius is 3: $$9\pi - \pi r^2 = \pi r^2$$`,
      'Solve', raw`$$2r^2 = 9$$ $$r = \frac{3}{\sqrt2} = \frac{3\sqrt2}{2}$$`), { figure: 'o2-1988-3' }),
    q(raw`If the altitude, $h$, of a triangle is increased by a length, $m$, how much must be taken from the corresponding base $b$ so that the area of the new triangle is one-half that of the original triangle? Give your answer in terms of $b$, $h$ and $m$ as a single rational expression.`, expression('b(h + 2m)/(2(h + m))', { form: 'fraction' }), steps(
      'Write an equation', raw`Let $t$ be what is taken off: $$\tfrac12(b - t)(h + m) = \tfrac12 \cdot \tfrac12bh$$`,
      'Get b - t alone', raw`$$b - t = \frac{bh}{2(h + m)}$$`,
      'Find t', raw`$$t = b - \frac{bh}{2(h + m)}$$ $$= \frac{2bh + 2bm - bh}{2(h + m)}$$ $$= \frac{b(h + 2m)}{2(h + m)}$$`)),
    q(raw`Find the volume in cubic centimeters of a cube with its diagonal 4 centimeters more than its edge.`, expression('80 + 48√3', { form: 'simplest' }), steps(
      'Find the edge', raw`The diagonal is $e\sqrt3$: $$e\sqrt3 = e + 4$$ $$e = \frac{4}{\sqrt3 - 1} = 2(\sqrt3 + 1)$$`,
      'Cube it', raw`$$e^3 = 8(\sqrt3 + 1)^3$$ $$= 8(3\sqrt3 + 9 + 3\sqrt3 + 1)$$`,
      'Simplify', raw`$$8(10 + 6\sqrt3) = 80 + 48\sqrt3$$`)),
  ],
});
