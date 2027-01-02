// November 1993, Meet 2. See `older` in helpers.js.
import { raw, number, expression, pair, values, steps, q, older2 } from './helpers.js';

export default older2('1993-11', 'November 1993', {
  sequences: [
    q(raw`What is the common difference, if one inserts 23 arithmetic means between $-5$ and 59?`, number('8/3'), steps(
      'Count the steps', raw`23 numbers in between make 24 steps.`,
      'Divide', raw`$$\frac{59 - (-5)}{24} = \frac{64}{24} = \frac83$$`)),
    q(raw`Find all numerical value(s) of $k$ so that the sequence $$2k^2 - 5k + 2, \quad k^2 - k + 3,$$ $$3k^2 - 3k - 5$$ is an arithmetic progression.`, values('3', '-1'), steps(
      'Use the middle term', raw`Twice the middle is the sum of the ends: $$2(k^2 - k + 3) = 5k^2 - 8k - 3$$`,
      'Solve', raw`$$3k^2 - 6k - 9 = 0$$ $$3(k - 3)(k + 1) = 0$$ $k = 3$ or $-1$`,
      'Check', raw`$k = 3$ gives 5, 9, 13. $k = -1$ gives 9, 5, 1.`)),
    q(raw`Three non-zero numbers form an arithmetic progression. Increasing the first term by 2 results in a geometric progression. Increasing the third term of the original by 4 results in yet another different geometric progression. Find all value(s) of the second number.`, number('24'), steps(
      'Name the numbers', raw`Call them $a - d$, $a$ and $a + d$. In a geometric progression the middle one squared is the product of the ends.`,
      'Write two equations', raw`$$(a - d + 2)(a + d) = a^2$$ $$(a - d)(a + d + 4) = a^2$$`,
      'Simplify', raw`$$2a + 2d = d^2$$ $$4a - 4d = d^2$$ So $2a + 2d = 4a - 4d$, and $a = 3d$.`,
      'Solve', raw`$$8d = d^2$$ $d = 8$ and $a = 24$. ($d = 0$ would make them all 0.)`,
      'Check', raw`16, 24, 32. Then 18, 24, 32 and 16, 24, 36 are both geometric.`)),
  ],
  counting: [
    q(raw`7 students from Central High, 6 students from Washington High and 7 students from North High have been selected to participate on a committee. The students from each high school shake hands once with each student from the other high schools. How many handshakes take place?`, number('133'), steps(
      'Take two schools at a time', raw`Central and Washington: $7(6) = 42$. Central and North: $7(7) = 49$. Washington and North: $6(7) = 42$.`,
      'Add', raw`$$42 + 49 + 42 = 133$$`)),
    q(raw`Mrs. Lumn's students are making a flag. It has 13 stripes alternating red and white, beginning and ending with white. The top 7 stripes are shorter, to make room for the stars in the upper corner. Each student is to make a stripe. In how many ways can the students place them correctly on the background?`, number('5184'), steps(
      'Sort the stripes', raw`The top 7 are W, R, W, R, W, R, W. That is 4 short white and 3 short red. The other 6 are 3 long red and 3 long white.`,
      'Arrange each kind', raw`Stripes of the same kind can trade places: $$4! \cdot 3! \cdot 3! \cdot 3!$$`,
      'Multiply', raw`$$24(6)(6)(6) = 5184$$`)),
    q(raw`There are 8 seniors, 7 juniors and 4 sophomores on a committee. A leadership committee will be selected randomly, containing one member from each class. No siblings can sit on the committee at the same time. Each of 3 of the seniors has a junior sibling. How many different leadership committees are possible?`, number('212'), steps(
      'Count them all', raw`$$8(7)(4) = 224$$`,
      'Count the ones with siblings', raw`There are 3 sibling pairs, each with any of 4 sophomores: $3(4) = 12$`,
      'Subtract', raw`$$224 - 12 = 212$$`)),
  ],
  polynomials: [
    q(raw`The polynomial function $f(x) = ax^2 + bx + c$ has zeroes of $-1$ and $-1\frac12$. Find $f(x)$, where $a$, $b$ and $c$ are positive integers and are relatively prime.`, expression('2x² + 5x + 3', { form: 'expanded' }), steps(
      'Write the factors', raw`$-1$ gives $x + 1$. $-\frac32$ gives $2x + 3$.`,
      'Multiply', raw`$$(x + 1)(2x + 3) = 2x^2 + 5x + 3$$`)),
    q(raw`Solve for $x$: $x^3 - 2x - 1 = 0$. Express answers in simplest exact form, or to the nearest thousandth, if not integers.`, values('-1', '(1 + √5)/2', '(1 - √5)/2'), steps(
      'Find an easy root', raw`$-1$ works: $-1 + 2 - 1 = 0$`,
      'Divide by x + 1', raw`$$(x + 1)(x^2 - x - 1) = 0$$`,
      'Use the quadratic formula', raw`$$x = \frac{1 \pm \sqrt5}{2}$$ That is about 1.618 and $-0.618$.`)),
    q(raw`Find $a$ and $b$ so that $2x^4 + x^2 + ax + b$ is divisible by both $x + 1$ and $x - 2$. Write your answer as $(a, b)$.`, pair('-11', '-14'), steps(
      'Use the factor theorem', raw`It must be 0 at $-1$ and at 2: $$2 + 1 - a + b = 0$$ $$32 + 4 + 2a + b = 0$$`,
      'Subtract', raw`$$33 + 3a = 0$$ $$a = -11$$`,
      'Find b', raw`$$3 + 11 + b = 0$$ $$b = -14$$`)),
  ],
  areas: [
    q(raw`A pathway is cemented completely around a garden, which measures 4 m by 6 m. The pathway is 1.5 m wide. Find the area of the pathway in square meters.`, number('39'), steps(
      'Find the outside', raw`The path adds 1.5 m on each side, so it is 7 m by 9 m: 63 square meters.`,
      'Take away the garden', raw`$$63 - 24 = 39$$`)),
    q(raw`How many different triangles with different base and height can be made with the following criteria? The area of each is 24 sq. in. The measure of each base and height is an integer. The measure of the base is greater than the height.`, number('5'), steps(
      'Write the area', raw`$$\tfrac12bh = 24$$ $$bh = 48$$`,
      'List the pairs', raw`48 and 1, 24 and 2, 16 and 3, 12 and 4, 8 and 6. That is 5.`)),
    q(raw`A ten-inch high cone with a twenty-inch base diameter is truncated. The truncated cone is half the volume of the original. Find the radius of the upper base of the truncated cone in inches. Express the answer in simplest and exact form.`, expression('5∛4', { form: 'simplest' }), steps(
      'Look at the part cut off', raw`It is a small cone like the big one, and it is the other half of the volume.`,
      'Find the scale', raw`Volume goes by the cube, so the scale is $\frac{1}{\sqrt[3]2}$. The big radius is 10: $$r = \frac{10}{\sqrt[3]2}$$`,
      'Clear the root below', raw`Multiply the top and bottom by $\sqrt[3]4$: $$\frac{10\sqrt[3]4}{2} = 5\sqrt[3]4$$`)),
  ],
});
