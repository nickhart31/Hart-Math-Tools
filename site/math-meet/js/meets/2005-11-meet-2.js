// November 2005, Meet 2. See `older` in helpers.js.
import { raw, number, expression, points, values, steps, q, older2 } from './helpers.js';

export default older2('2005-11', 'November 2005', {
  ratio: [
    q(raw`At a recent meeting, shoe styles were noticed. For every person wearing sneakers, there were two wearing dress shoes. For every two people wearing sandals, there were three people wearing dress shoes. What is the ratio of sandals to sneakers?`, { type: 'ratio', value: '4:3' }, steps(
      'Use 6 people in dress shoes', raw`6 works for both 2 and 3.`,
      'Find the others', raw`6 dress shoes go with 3 sneakers and with 4 sandals. The ratio of sandals to sneakers is 4:3.`)),
    q(raw`Express the following as a single fraction in lowest terms: $$\left(\frac{1}{\frac13 + \frac34} - 1\frac56\right)^2$$`, number('5041/6084'), steps(
      'Do the bottom', raw`$$\tfrac13 + \tfrac34 = \tfrac{13}{12}$$ So the first part is $\frac{12}{13}$.`,
      'Subtract', raw`$$\tfrac{12}{13} - \tfrac{11}{6} = \tfrac{72 - 143}{78} = -\tfrac{71}{78}$$`,
      'Square it', raw`$$\tfrac{71^2}{78^2} = \tfrac{5041}{6084}$$`)),
    q(raw`If $a / b$ and $a \cdot b$ are in a ratio of 1 to 16 and if $a + b$ and $a - b$ are in a ratio of 2 to 1, find all possible ordered pairs of integers $(a, b)$ that fit the criteria.`, points([['12', '4'], ['-12', '-4']]), steps(
      'Use the first ratio', raw`$$\frac{a/b}{ab} = \frac{1}{b^2} = \frac{1}{16}$$ $$b = \pm4$$`,
      'Use the second ratio', raw`$$a + b = 2(a - b)$$ $$a = 3b$$`,
      'Put them together', raw`$(12, 4)$ and $(-12, -4)$`)),
  ],
  sequences: [
    q(raw`The fourth term of a geometric sequence is $\frac{27}{5}$. The second term is 15. $R$ is the common ratio of the sequence. Find all value(s) of $R$.`, values('3/5', '-3/5'), steps(
      'Write an equation', raw`It takes 2 steps to get from the 2nd to the 4th: $$15R^2 = \tfrac{27}{5}$$`,
      'Solve', raw`$$R^2 = \tfrac{9}{25}$$ $$R = \pm\tfrac35$$`)),
    q(raw`The first term of an infinite geometric sequence is 90. If the sum of the infinite sequence is 135, find the 6th term of the sequence.`, number('10/27'), steps(
      'Find the ratio', raw`$$\frac{90}{1 - r} = 135$$ $$1 - r = \tfrac23$$ $$r = \tfrac13$$`,
      'Find the 6th term', raw`$$90\left(\tfrac13\right)^5 = \tfrac{90}{243} = \tfrac{10}{27}$$`)),
    q(raw`The sums of two infinite geometric series are equal. All terms are positive. The first term of sequence one is two less than the first term of sequence two. The common ratio of sequence two is 25% less than the common ratio of sequence one. The product of the first terms is 8. Find the infinite sum of either series.`, number('10'), steps(
      'Find the first terms', raw`$$a(a + 2) = 8$$ $$(a + 4)(a - 2) = 0$$ All terms are positive, so they are 2 and 4.`,
      'Set the sums equal', raw`$$\frac{2}{1 - r} = \frac{4}{1 - 0.75r}$$ $$2 - 1.5r = 4 - 4r$$ $$r = 0.8$$`,
      'Find the sum', raw`$$\frac{2}{1 - 0.8} = 10$$`,
      'Check', raw`The other is $\frac{4}{1 - 0.6} = 10$.`)),
  ],
  counting: [
    q(raw`In how many distinguishable ways can the letters AAAABBBBB be arranged?`, number('126', { units: ['ways'] }), steps(
      'Choose places for the A’s', raw`4 of the 9 places: $$\binom94 = 126$$`)),
    q(raw`If the 5th term in the expansion of $\left(x + \frac12\right)^7$ is equal to $-\frac{20}{49}$, find $x$.`, number('-4/7'), steps(
      'Write the 5th term', raw`$$\binom74x^3\left(\tfrac12\right)^4 = \tfrac{35}{16}x^3$$`,
      'Solve', raw`$$\tfrac{35}{16}x^3 = -\tfrac{20}{49}$$ $$x^3 = -\tfrac{64}{343}$$ $$x = -\tfrac47$$`)),
    q(raw`Ford has a new car with 3 individual front seats and three individual back seats. Five teenagers intend to take a ride in the car. Only two can drive. How many different ways can they be seated in the car for the journey?`, number('240', { units: ['ways'] }), steps(
      'Pick the driver', raw`2 choices`,
      'Seat the others', raw`The other 4 pick from the 5 seats that are left: $$5 \cdot 4 \cdot 3 \cdot 2 = 120$$`,
      'Multiply', raw`$$2(120) = 240$$`)),
  ],
  polynomials: [
    q(raw`Find the value of $k$, so that $f(x)$ has only one real zero, given that $f(x) = x^2 - 10x + 2k - 3$.`, number('14'), steps(
      'Make a perfect square', raw`$x^2 - 10x + 25 = (x - 5)^2$ has one zero.`,
      'Solve', raw`$$2k - 3 = 25$$ $$k = 14$$`)),
    q(raw`If $(x - 1)(x - 2)(x - 3)$ divides into $2x^4 + \ldots + 6$ with no remainder, find the missing terms of the polynomial.`, expression('-13x^3 + 28x^2 - 23x'), steps(
      'Multiply the three factors', raw`$$x^3 - 6x^2 + 11x - 6$$`,
      'Find the last factor', raw`It starts with $2x$, and $-6$ times its last number is 6. So it is $2x - 1$.`,
      'Multiply', raw`$$2x^4 - 13x^3 + 28x^2 - 23x + 6$$ The missing terms are $-13x^3 + 28x^2 - 23x$.`)),
    q(raw`Find the value(s) of $b$ so that $4x^4 + 2x^2 + bx - 21$ has the same remainder when divided by $x + 2$ as it does when divided by $x - 3$.`, number('-54'), steps(
      'Use the remainder theorem', raw`At $-2$: $64 + 8 - 2b - 21 = 51 - 2b$. At 3: $324 + 18 + 3b - 21 = 321 + 3b$.`,
      'Set them equal', raw`$$51 - 2b = 321 + 3b$$ $$b = -54$$`)),
  ],
  areas: [
    q(raw`Given the square $ABCD$ as shown with $DE = 2EC$. What is the ratio of the area of $\triangle BED$ to the area of square $ABCD$? Express your answer as a common fraction in reduced form.`, number('1/3'), steps(
      'Find the base', raw`Let the side be $s$. $DE$ is $\frac23$ of the side.`,
      'Find the triangle', raw`Its height from $B$ is $BC = s$: $$\tfrac12 \cdot \tfrac23s \cdot s = \tfrac13s^2$$ That is $\frac13$ of the square.`), { figure: 'o2-2005-3' }),
    q(raw`A trapezoid is inscribed in a semicircle of radius 3 so that one base is a diameter and the other base has length 3. What is the area of the trapezoid? Express your answer in simplest radical form.`, expression('27√3/4', { form: 'simplest' }), steps(
      'Find the height', raw`Draw radii to the ends of the short base. They make an equilateral triangle with sides of 3, and its height is $\frac{3\sqrt3}{2}$.`,
      'Find the area', raw`$$\tfrac12(6 + 3)\left(\tfrac{3\sqrt3}{2}\right) = \frac{27\sqrt3}{4}$$`)),
    q(raw`The base of a right prism is a regular octagon and the area of the center square made by horizontal and vertical diagonals as shown is 4 in². What is the volume of the prism in simplest radical form, if the height of the prism is 6 in.?`, expression('48 + 48√2', { form: 'simplest', units: ['cubic inches', 'in^3', 'cu in'] }), steps(
      'Find the pieces', raw`The center square has sides of 2, and so does the octagon. The corner triangles are 45-45-90 with a hypotenuse of 2, so their legs are $\sqrt2$.`,
      'Find the area', raw`The square is 4. The 4 rectangles are $2\sqrt2$ each. The 4 triangles are 1 each: $$4 + 8\sqrt2 + 4 = 8 + 8\sqrt2$$`,
      'Multiply by the height', raw`$$6(8 + 8\sqrt2) = 48 + 48\sqrt2$$`), { figure: 'o2-2005-5' }),
  ],
});
