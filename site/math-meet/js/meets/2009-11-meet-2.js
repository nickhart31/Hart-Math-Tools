// November 2009, Meet 2. See `older` in helpers.js.
import { raw, number, expression, pair, steps, q, older2 } from './helpers.js';

export default older2('2009-11', 'November 2009', {
  ratio: [
    q(raw`The ratio of girls to boys in a class is 3 to 4. If there are 28 students, how many more boys than girls are in the class?`, number('4'), steps(
      'Find one part', raw`$$28 \div 7 = 4$$`,
      'Subtract', raw`There are 16 boys and 12 girls: $16 - 12 = 4$`)),
    q(raw`From the set of natural numbers less than or equal to fifty, all the multiples of two, multiples of three, and multiples of five are removed. How many numbers remain?`, number('14'), steps(
      'Do 1 to 30', raw`These stay: 1, 7, 11, 13, 17, 19, 23, 29. That is 8.`,
      'Do 31 to 50', raw`These stay: 31, 37, 41, 43, 47, 49. That is 6.`,
      'Add', raw`$$8 + 6 = 14$$`)),
    q(raw`Presume that there are 29,000 moose at the beginning of moose-hunting season. 3020 moose permits are issued. For each 90 hunters that get their moose, 10 hunters do not. Three out of every ten of the 29,000 moose die by causes not related to hunting. Given these parameters, how many moose would need to be born and survive after one year to preserve the 29,000 moose population?`, number('11418', { units: ['moose'] }), steps(
      'Count the moose hunted', raw`90 out of 100 hunters get one: $$0.9(3020) = 2718$$`,
      'Count the others', raw`$$0.3(29000) = 8700$$`,
      'Add', raw`$$2718 + 8700 = 11418$$`)),
  ],
  sequences: [
    q(raw`Find the seventeenth term of the following sequence: $$-3, \; -4\tfrac12, \; -6, \; -7\tfrac12, \; \ldots$$`, number('-27'), steps(
      'Find the step', raw`It goes down $1\frac12$ each time.`,
      'Take 16 steps', raw`$$-3 - 16\left(1\tfrac12\right) = -27$$`)),
    q(raw`A science lab has a vacuum pump that removes air from a tank. One-fourth of the air is removed after each pump stroke. What fractional part of the original amount of air remains in the tank after the 4th stroke? Express your answer as a fraction in simplest form.`, number('81/256'), steps(
      'See what stays', raw`$\frac34$ of the air stays after each stroke.`,
      'Do it 4 times', raw`$$\left(\tfrac34\right)^4 = \tfrac{81}{256}$$`)),
    q(raw`Given the sequence: $$1, 1, 2, 2, 3, 5, 4, 9, 8, 8, \ldots$$ What is the 17th term of the sequence?`, number('243'), steps(
      'Split it into groups of 3', raw`(1, 1, 2), (2, 3, 5), (4, 9, 8), (8, …`,
      'Find the patterns', raw`The first ones double: 1, 2, 4, 8. The second ones triple: 1, 3, 9. The third ones go up by 3: 2, 5, 8.`,
      'Find the 17th', raw`$17 = 3(5) + 2$, so it is the second one in the 6th group: $$3^5 = 243$$`)),
  ],
  counting: [
    q(raw`In how many distinguishable ways can the letters of “stressed” be arranged?`, number('3360', { units: ['ways'] }), steps(
      'Count the letters', raw`There are 8 letters, with 3 s's and 2 e's.`,
      'Divide out the repeats', raw`$$\frac{8!}{3! \cdot 2!} = \frac{40320}{12} = 3360$$`)),
    q(raw`Find the 5th term in the expansion of $\left(2x + \frac y4\right)^7$.`, expression('35x^3y^4/32'), steps(
      'Write the term', raw`$$\binom74(2x)^3\left(\tfrac y4\right)^4$$`,
      'Multiply', raw`$$35 \cdot 8 \cdot \tfrac{1}{256}x^3y^4 = \tfrac{35}{32}x^3y^4$$`)),
    q(raw`Five cards from a deck of 52 are drawn. How many different combinations of 3 cards of one value and two cards of another value (a full house) are there?`, number('3744', { units: ['combinations'] }), steps(
      'Pick the three of a kind', raw`13 values, and 3 of its 4 cards: $13(4) = 52$`,
      'Pick the pair', raw`12 values left, and 2 of its 4 cards: $12(6) = 72$`,
      'Multiply', raw`$$52(72) = 3744$$`)),
  ],
  polynomials: [
    q(raw`Find the product: $$(x^3 + 4x^2 - 1)(x^2 + 5x - 6)$$`, expression('x^5 + 9x^4 + 14x^3 - 25x^2 - 5x + 6', { form: 'expanded' }), steps(
      'Multiply each part', raw`$x^3$ gives $x^5 + 5x^4 - 6x^3$. $4x^2$ gives $4x^4 + 20x^3 - 24x^2$. $-1$ gives $-x^2 - 5x + 6$.`,
      'Add', raw`$$x^5 + 9x^4 + 14x^3$$ $$- 25x^2 - 5x + 6$$`)),
    q(raw`Determine the remainder when $x^5 + 3x^4 - x^3 + 1$ is divided by $x + 1$.`, number('4'), steps(
      'Use the remainder theorem', raw`Put in $-1$: $$-1 + 3 + 1 + 1 = 4$$`)),
    q(raw`The real zeroes of the following function exist between the integers $a$ and $b$, where $a$ and $b$ form the smallest possible interval. Find $a$ and $b$ where $a < b$. Write your answer as $(a, b)$. $$f(x) = x^6 - 5x - 1$$`, pair('-1', '2'), steps(
      'Make a table', raw`$f(-1) = 5$, $f(0) = -1$, $f(1) = -5$ and $f(2) = 53$`,
      'Look for sign changes', raw`The sign changes between $-1$ and 0, and again between 1 and 2. So there are zeroes in both places.`,
      'See that there are no more', raw`The graph goes down and then up just once, so it can cross only twice. All the zeroes are between $-1$ and 2.`)),
  ],
  areas: [
    q(raw`One angle of a rhombus measures 120°. The perimeter is 96. Find the area of the rhombus.`, expression('288√3'), steps(
      'Split the rhombus', raw`Each side is 24. The other angle is 60°, so the short diagonal makes two equilateral triangles.`,
      'Find the area', raw`$$2 \cdot \frac{24^2\sqrt3}{4} = 288\sqrt3$$`)),
    q(raw`A right rectangular pyramid is 15 inches high and has base edges which measure 9 inches by 12 inches. Find the area in square inches of a cross-section 10 inches above the base.`, number('12', { units: ['square inches', 'sq in', 'in^2'] }), steps(
      'Find the scale', raw`Above the cut is a small pyramid that is 5 high. Its sides are $\frac{5}{15} = \frac13$ of the big ones.`,
      'Find the area', raw`It is 3 by 4: $$3(4) = 12$$`)),
    q(raw`In the diagram, the circle and square share the same center. If the area of the region $ABC$, which is outside the circle and inside the square, equals the area of the region bounded by chord $CD$ and minor arc $CD$, which is inside the circle and outside the square, find the exact ratio of the side of the square to the radius of the circle.`, { type: 'expression', value: '√π', help: 'Type it as one number, like √2.' }, steps(
      'Count the regions', raw`There are 4 corners like $ABC$ and 4 pieces like the one at $CD$, all the same area.`,
      'Compare the whole shapes', raw`Take the 4 corners off the square and add the 4 pieces. That makes the circle. So the two have the same area.`,
      'Find the ratio', raw`$$s^2 = \pi r^2$$ $$\frac sr = \sqrt\pi$$`), { figure: 'o2-2009-5' }),
  ],
});
