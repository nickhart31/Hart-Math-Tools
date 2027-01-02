// November 1995, Meet 2. See `older` in helpers.js.
import { raw, number, expression, pair, steps, q, review, older2 } from './helpers.js';

export default older2('1995-11', 'November 1995', {
  ratio: [
    q(raw`An 8-foot piece of tin is to be cut into three pieces in the ratio of 1:2:3. How long will the middle sized piece be if the cut is made by a pair of tin snips? Give your answer in feet and inches.`, { type: 'length', value: '2 ft 8 in' }, steps(
      'Count the parts', raw`$1 + 2 + 3 = 6$ parts. The middle piece is 2 of them, or $\frac13$ of the tin.`,
      'Find the length', raw`$$\tfrac13(8) = 2\tfrac23 \text{ feet}$$ $\frac23$ of a foot is 8 inches, so it is 2 ft 8 in.`)),
    q(raw`How many pairs of factors of 84 are in a ratio of 1:3?`, number('6', { units: ['pairs'] }), steps(
      'Factor 84', raw`$$84 = 2^2 \cdot 3 \cdot 7$$`,
      'Find the small ones', raw`If $3n$ is a factor of 84, then $n$ is a factor of $84 \div 3 = 28$.`,
      'Count them', raw`28 has the factors 1, 2, 4, 7, 14 and 28. That makes 6 pairs, from 1 and 3 to 28 and 84.`)),
    q(raw`To use a concentrated liquid household cleaner, you mix 1 part cleaner with 8 parts water. One quart of this solution will clean an area of 250 sq. ft. How many gallons of water are needed to clean a 30 ft. by 25 ft. area? Give your answer as exact or to the nearest 100th.`, number('2/3', { units: ['gallons', 'gallon', 'gal'] }), steps(
      'Find the solution', raw`The area is $30(25) = 750$ square feet: $$750 \div 250 = 3 \text{ quarts}$$`,
      'Find the water', raw`8 of the 9 parts are water: $$\tfrac89(3) = \tfrac83 \text{ quarts}$$`,
      'Change to gallons', raw`4 quarts make a gallon: $$\tfrac83 \div 4 = \tfrac23$$`)),
  ],
  sequences: [
    q(raw`Find three positive geometric means between 8 and 1152. Write your answer in order, as $(a, b, c)$.`, pair('16√3', '96', '192√3'), steps(
      'Find the ratio', raw`It takes 4 steps to get from 8 to 1152: $$r^4 = \tfrac{1152}{8} = 144$$ $$r = \sqrt{12} = 2\sqrt3$$`,
      'Multiply', raw`$$8(2\sqrt3) = 16\sqrt3$$ $$16\sqrt3(2\sqrt3) = 96$$ $$96(2\sqrt3) = 192\sqrt3$$`,
      'Check', raw`$192\sqrt3(2\sqrt3) = 1152$.`),
    review('answer', raw`The key has $16\sqrt[4]3$, 96 and $192\sqrt[4]3$.`, raw`The answers are $16\sqrt3$, 96 and $192\sqrt3$.`, raw`The ratio is $\sqrt[4]{144} = \sqrt{12} = 2\sqrt3$, so the roots are square roots. With fourth roots the steps wouldn't be equal.`)),
    q(raw`A substance initially weighing 64 grams is decaying at a rate such that after 4 hours only 32 grams are left, after 2 more hours only 16 grams are left, after 1 more hour only 8 grams are left and so on. How long will it take before nothing is left?`, number('8', { units: ['hours', 'hrs', 'hr'] }), steps(
      'List the times', raw`Each half takes half as long as the one before: $$4 + 2 + 1 + \tfrac12 + \cdots$$`,
      'Add the infinite series', raw`$$\frac{4}{1 - \frac12} = 8$$`),
    review('wording', raw`It says “after 4 hours only 32 grams are left, after 2 hours only 16 grams are left, after 1 hour only 8 grams are left.”`, raw`It says after 2 <em>more</em> hours and after 1 <em>more</em> hour.`, raw`As written, less is left after 1 hour than after 4 hours. The key's 8 hours comes from adding the times.`)),
    q(raw`The first three terms of a sequence are in an arithmetic series with the first term being 4 more than the second term. All terms after the third are found by adding the two previous terms. If the fifth term is 340, find the ninth term.`, number('2384'), steps(
      'Write the terms', raw`Let the second be $x$. The first three are $x + 4$, $x$ and $x - 4$. The fourth is $2x - 4$ and the fifth is $3x - 8$.`,
      'Solve', raw`$$3x - 8 = 340$$ $$x = 116$$`,
      'Keep adding', raw`The fourth term is 228. Then 340, 568, 908, 1476 and 2384. The ninth term is 2384.`)),
  ],
  counting: [
    q(raw`Determine the 4th term in the expansion of $\left(2x - \frac12y\right)^6$.`, expression('-20x^3y^3'), steps(
      'Write the term', raw`$$\binom63(2x)^3\left(-\tfrac12y\right)^3$$`,
      'Multiply', raw`$$20(8)\left(-\tfrac18\right)x^3y^3 = -20x^3y^3$$`)),
    q(raw`A searching party has 12 people. They have decided to split up into 3 groups of 4 and will go to 3 separate locations to search. In how many ways can the groups be composed and sent out?`, number('34650'), steps(
      'Pick a group for each place', raw`$$\binom{12}{4} = 495, \quad \binom84 = 70, \quad \binom44 = 1$$`,
      'Multiply', raw`$$495(70)(1) = 34650$$ The places are different, so the order of the groups already counts.`),
    review('answer', raw`The key has 207,900.`, raw`The answer is 34,650.`, raw`207,900 is 34,650 times $3!$. Choosing a group for each place in turn already sends the groups to the places, so the $3!$ counts that twice.`)),
    q(raw`Mr. Bumsted found that doing grocery shopping was not as easy as he thought. Among other things, he needed to get a toothbrush and toothpaste. At the store he had a choice of 3 brands of toothbrushes, each with 3 standards of softness and each in 5 different colors. That was the easy part. He then had a choice of 3 different brands of toothpaste, two of which had 3 different flavors and 3 different sizes of each. The other had 2 flavors and 2 different sizes of each. How many different choices does he have?`, number('990'), steps(
      'Count the toothbrushes', raw`$$3(3)(5) = 45$$`,
      'Count the toothpastes', raw`$$2(3)(3) + 2(2) = 22$$`,
      'Multiply', raw`$$45(22) = 990$$`)),
  ],
  polynomials: [
    q(raw`Determine the sum of $A + B + C + D + E$, if $$(x + 2)(x + 3)(x - 2)(x + 5)$$ $$= Ax^4 + Bx^3 + Cx^2 + Dx + E$$`, number('-72'), steps(
      'Put in x = 1', raw`Every power of 1 is 1, so the right side becomes the sum of the letters.`,
      'Use the left side', raw`$$(3)(4)(-1)(6) = -72$$`)),
    q(raw`Determine the value of $k$ so that $x^2 - 5x + 6$ is a factor of $x^3 + kx^2 - 14x + 24$.`, number('-1'), steps(
      'Find the other factor', raw`It starts with $x$, and 6 times its last number is 24. So it is $x + 4$.`,
      'Multiply', raw`$$(x^2 - 5x + 6)(x + 4)$$ $$= x^3 - x^2 - 14x + 24$$ So $k = -1$.`)),
    q(raw`If $$P(x + 2) = x^3 + 9x^2 + 26x + 23$$ find $P(x - 2)$.`, expression('x^3 - 3x^2 + 2x - 1', { form: 'simplest' }), steps(
      'See what to put in', raw`$x - 2$ is $(x - 4) + 2$. So put $x - 4$ in for $x$.`,
      'Look for a pattern', raw`$$x^3 + 9x^2 + 26x + 24 = (x + 2)(x + 3)(x + 4)$$ So $P(x + 2)$ is that product minus 1.`,
      'Put in x - 4', raw`$$(x - 2)(x - 1)(x) - 1$$ $$= x^3 - 3x^2 + 2x - 1$$`)),
  ],
  areas: [
    q(raw`Find the area of the shaded region. Give an exact answer or to the nearest 100th.`, expression('48 - 12π'), steps(
      'Find the size of a circle', raw`3 circles fit across 6, so each has a diameter of 2 and a radius of 1.`,
      'Find the rectangle', raw`4 circles fit down, so it is 6 by 8: an area of 48.`,
      'Take away the circles', raw`$$48 - 12\pi \approx 10.30$$`), { figure: 'o2-1995-3' }),
    q(raw`A rectangular pyramid has base dimensions of 8 by 12 and is 16 units high. Find the area of the cross-section 4 units from the base.`, number('54'), steps(
      'Find the scale', raw`The small pyramid above the cut is $16 - 4 = 12$ high. Its sides are $\frac{12}{16} = \frac34$ of the big ones.`,
      'Find the cross-section', raw`$$\tfrac34(8) = 6, \quad \tfrac34(12) = 9$$ $$6(9) = 54$$`)),
    q(raw`Find the volume of this right rectangular pyramid in cubic centimeters if $BC = 24$ cm, $CD = 18$ cm and $AD = 25$ cm.`, number('2880', { units: ['cm^3', 'cubic cm', 'cubic centimeters'] }), steps(
      'Find half the diagonal', raw`The base's diagonal is $\sqrt{24^2 + 18^2} = 30$. Half of it is 15.`,
      'Find the height', raw`$$\sqrt{25^2 - 15^2} = 20$$`,
      'Find the volume', raw`$$\tfrac13(24)(18)(20) = 2880$$`), { figure: 'o2-1995-5' }),
  ],
});
