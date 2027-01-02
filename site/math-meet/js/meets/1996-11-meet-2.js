// November 1996, Meet 2. See `older` in helpers.js.
import { raw, number, expression, pair, values, steps, q, review, older2 } from './helpers.js';

export default older2('1996-11', 'November 1996', {
  ratio: [
    q(raw`Find $x$, if the ratio of $x$ to 36 is equal to the ratio of 4 to $x$.`, values('12', '-12'), steps(
      'Write a proportion', raw`$$\frac{x}{36} = \frac4x$$`,
      'Cross-multiply', raw`$$x^2 = 144$$ $$x = \pm12$$`)),
    q(raw`Jack has \$10.24 and Jill has \$8.96. When they go shopping they each agree to purchase item(s) by spending exactly half of the money that each has at the time of purchase, until each can no longer make a purchase. After all the possible purchases each can make, how many more cents does Jill have than Jack?`, number('6', { units: ['cents', '¢'] }), steps(
      'Write the money in cents', raw`Each purchase cuts the money in half. It stops at an odd number of cents.`,
      'Do Jack', raw`$$1024 = 2^{10}$$ He can halve it all the way down to 1 cent.`,
      'Do Jill', raw`$$896 = 2^7 \cdot 7$$ She stops at 7 cents.`,
      'Subtract', raw`$$7 - 1 = 6$$`)),
    q(raw`In a factory, 3 goobers are manufactured for every 4 gibbles. For every 3 gibbles, 5 gimlings are manufactured. And for every 5 gimlings, 6 gixcogs are manufactured. If the factory manufactures 130 objects in one day, how many of those objects are goobers?`, number('18', { units: ['goobers'] }), steps(
      'Use 12 gibbles', raw`12 works for both 4 and 3. It goes with 9 goobers and 20 gimlings. 20 gimlings go with 24 gixcogs.`,
      'Add one set', raw`$$9 + 12 + 20 + 24 = 65$$`,
      'Scale up', raw`130 is 2 sets, so there are $2(9) = 18$ goobers.`)),
  ],
  sequences: [
    q(raw`Insert 3 arithmetic means between 11 and 20. Write your answer in order, as $(a, b, c)$.`, pair('53/4', '31/2', '71/4'), steps(
      'Find the step', raw`There are 4 steps from 11 to 20: $$\tfrac94 = 2\tfrac14$$`,
      'Add it', raw`$13\frac14$, $15\frac12$ and $17\frac34$. One more step is 20.`)),
    q(raw`Find the sum of the 1st 12 terms of the sequence: $$1, 3, 9, 2, 7, 9, 4, 11, 9, \ldots$$`, number('87'), steps(
      'Split it into groups of 3', raw`The first ones are 1, 2, 4, and they double, so next is 8. The second ones are 3, 7, 11, and next is 15. The third ones are all 9.`,
      'Add each kind', raw`$$1 + 2 + 4 + 8 = 15$$ $$3 + 7 + 11 + 15 = 36$$ $$4(9) = 36$$`,
      'Add them all', raw`$$15 + 36 + 36 = 87$$`),
    review('wording', raw`Only nine terms are given: 1, 3, 9, 2, 7, 9, 4, 11, 9, …`, raw`It's the same, with the key's 87 as the answer.`, raw`1, 2, 4 could go on to 8 (doubling) or to 7 (adding 1, 2, 3). The second way gives 86. Writing out the 10th term, 8, would settle it.`)),
    q(raw`The 22nd term of an arithmetic series is 119, the 30th term is 47. Find the 8th term.`, number('245'), steps(
      'Find the step', raw`$$\frac{47 - 119}{8} = -9$$`,
      'Go back 14 terms', raw`$$119 + 14(9) = 245$$`)),
  ],
  counting: [
    q(raw`On Mike's 18th birthday he received 3 new shirts, 2 pairs of pants and a pair of shoes. He already had 14 shirts, 10 pairs of pants, and 5 pairs of shoes. If Mike is not concerned about matching his outfits and wears a different outfit each day, how old will he be when he runs through all possible outfits?`, number('21', { units: ['years old', 'years'] }), steps(
      'Count the outfits', raw`17 shirts, 12 pairs of pants and 6 pairs of shoes: $$17(12)(6) = 1224$$`,
      'Change to years', raw`3 years is about 1096 days and 4 years is about 1461. So 1224 days is a little over 3 years.`,
      'Find his age', raw`$$18 + 3 = 21$$`)),
    q(raw`Find the sum of the coefficients in the expansion of $(x + 1)^{11}$.`, number('2048'), steps(
      'Put in x = 1', raw`That leaves only the coefficients, added up.`,
      'Find it', raw`$$(1 + 1)^{11} = 2^{11} = 2048$$`)),
    q(raw`If Freddy the fly starts at point $A$, how many paths can he take to get to $C$, by moving only south and east? Freddy does not fly.`, number('35', { units: ['paths'] }), steps(
      'Count the moves', raw`The grid is 3 blocks across and 4 down. Every path has 3 moves east and 4 south, 7 in all.`,
      'Choose the east moves', raw`$$\binom73 = 35$$`),
    { figure: 'o2-1996-5', ...review('answer', raw`The key has 70.`, raw`The answer is 35.`, raw`The grid in the picture is 3 by 4, and that has $\binom73 = 35$ paths. 70 is $\binom84$, which is for a grid that is 4 by 4.`) }),
  ],
  polynomials: [
    q(raw`Find the zeroes of the function $f$, if $f(x) = 6x^2 + x - 12$.`, values('-3/2', '4/3'), steps(
      'Factor', raw`$$(2x + 3)(3x - 4) = 0$$`,
      'Solve', raw`$$x = -\tfrac32 \text{ or } x = \tfrac43$$`)),
    q(raw`Find the value of the constant $c$, if the difference of the roots of $x^2 - 11x + c = 0$ is 3.`, number('28'), steps(
      'Find the roots', raw`They add to 11 and are 3 apart, so they are 7 and 4.`,
      'Multiply', raw`The product of the roots is $c$: $$7(4) = 28$$`)),
    q(raw`Which roots of $x^3 - 4x^2 + x + 6 = 0$ are also roots of $x^3 - 3x^2 - 4x + 12 = 0$?`, values('2', '3'), steps(
      'Subtract the equations', raw`A root of both makes the difference 0 too: $$x^2 - 5x + 6 = 0$$ $$(x - 2)(x - 3) = 0$$`,
      'Check', raw`$8 - 16 + 2 + 6 = 0$ and $27 - 36 + 3 + 6 = 0$, so 2 and 3 both work.`)),
  ],
  areas: [
    q(raw`What is the volume in cubic inches of a spherical shell with inner radius 4 inches and outer radius 5 inches? Express your answer in terms of $\pi$, in simplest form.`, expression('244π/3', { form: 'simplest' }), steps(
      'Subtract the two spheres', raw`$$\tfrac43\pi(5^3 - 4^3)$$`,
      'Simplify', raw`$$\tfrac43\pi(61) = \frac{244\pi}{3}$$`)),
    q(raw`A child's puzzle is created by cutting a 10 by 10 inch piece of cardboard as shown, with each cut being made at a 45° angle to a side of the original square. One cut begins at the midpoint of the left side. What is the area of the shaded region in square inches? Give an exact answer.`, number('31.25'), steps(
      'Fit in the big triangle', raw`The long cut runs from the bottom right corner toward the top left. Under it, and to the left, is half of the square: 50.`,
      'Find the small square', raw`Put the bottom left corner at (0, 0). The white square has corners (0, 5), (2.5, 7.5), (5, 5) and (2.5, 2.5). Its diagonals are 5, so its area is 12.5.`,
      'Find the white triangle', raw`Above the white square on the left is a triangle with corners (0, 5), (0, 10) and (2.5, 7.5). Its area is $\frac12(5)(2.5) = 6.25$.`,
      'Subtract', raw`$$50 - 12.5 - 6.25 = 31.25$$`),
    { figure: 'o2-1996-4', ...review('wording', raw`It doesn't say where the left cut begins.`, raw`It says the cut begins at the midpoint of the left side.`, raw`The area depends on where that cut begins. The key's 31.25 comes from the midpoint, and the picture looks that way.`) }),
    q(raw`If a triangle with sides 3, 4, and 5 is rotated about one vertex as shown (with the axis of revolution parallel to the side of length 4), what is the volume of the resulting solid? Express your answer in terms of $\pi$.`, expression('24π'), steps(
      'See the solid', raw`It is a cylinder with a cone taken out. Both have a radius of 3 and a height of 4.`,
      'Find both volumes', raw`The cylinder is $9\pi(4) = 36\pi$. The cone is a third of that, $12\pi$.`,
      'Subtract', raw`$$36\pi - 12\pi = 24\pi$$`), { figure: 'o2-1996-5b' }),
  ],
});
