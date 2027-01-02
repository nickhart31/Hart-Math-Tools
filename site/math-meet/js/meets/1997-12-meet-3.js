// December 1997, Meet 3. The PDF puts a question mark after this date. It has two rounds. See `older` in helpers.js.
import { raw, number, degrees, expression, steps, q, review, older3 } from './helpers.js';

export default older3('1997-12', 'December 1997', {
  probability: [
    q(raw`Determine the probability that a random selection of 2 cards from a deck of 52 will result in having a king and a queen. Express the answer as a fraction in lowest terms.`, number('8/663'), steps(
      'Count the pairs', raw`$$\tbinom{52}{2} = 1326$$`,
      'Count the ones that work', raw`4 kings and 4 queens: $4 \cdot 4 = 16$. $$\tfrac{16}{1326} = \tfrac{8}{663}$$`)),
    q(raw`A game at an amusement park involves tossing a dart at a target. The target is made of concentric circles. The center circle is red, the next larger ring is blue, and the outside one is white. If $2P(\text{red}) = P(\text{blue})$ and $2P(\text{blue}) = P(\text{white})$, determine the cm measure of the radius of the red circle, if the entire target is $28\pi$ cm².`, number('2', { units: ['cm'] }), steps(
      'Share the area', raw`The areas have the same ratio as the chances: red 1 part, blue 2 parts, white 4 parts. That is 7 parts: $$28\pi \div 7 = 4\pi$$`,
      'Find the radius', raw`$$\pi r^2 = 4\pi$$ $$r = 2$$`)),
    q(raw`A 12-member search team is to search a square area that is cut into four smaller squares, $A$, $B$, $C$ and $D$. The team is split at random into four groups of three, one for each of the areas. Find the probability that Mary, Joseph, and Noah are in the same group and search any area but $D$. Express it as a fraction in lowest terms.`, number('3/220'), steps(
      'Look at one area', raw`The group for area $A$ is 3 of the 12 people, and there are $$\tbinom{12}{3} = 220$$ groups. Mary, Joseph and Noah are 1 of them, so the chance is $\frac{1}{220}$.`,
      'Add the three areas', raw`The same is true for $B$ and for $C$: $$3 \cdot \tfrac{1}{220} = \tfrac{3}{220}$$`),
    review('answer', raw`The key says $\frac{3}{880}$.`, raw`The answer is $\frac{3}{220}$.`, raw`The key multiplies $\frac{1}{220}$ by $\frac34$. But $\frac{1}{220}$ is the chance that the three friends are the group for one certain area. Any of the 4 groups can be theirs, so the chance that they are together is $\frac{4}{220}$, and $\frac34$ of that is $\frac{3}{220}$. I also made the wording clearer.`)),
  ],
  angles: [
    q(raw`Find the number of diagonals in a convex octagon.`, number('20', { units: ['diagonals'] }), steps(
      'Count', raw`Each of the 8 corners connects to 5 others, and each diagonal gets counted twice: $$\frac{8 \cdot 5}{2} = 20$$`)),
    q(raw`In the figure, segment $CB$ bisects $\angle ACD$, and $AB = BC = CD$. Find the number of degrees in the measure of angle $A$.`, degrees('36'), steps(
      'Write the angles', raw`Let $\angle A = a$. $AB = BC$, so $\angle BCA = a$. The bisector makes $\angle BCD = a$ too.`,
      'Find the other two', raw`$\angle CBD$ is outside triangle $ABC$, so it is $2a$. $BC = CD$, so $\angle D = 2a$.`,
      'Use triangle BCD', raw`$$a + 2a + 2a = 180$$ $$a = 36$$`), { figure: 'o3-1997-4' }),
    q(raw`Regular hexagon $ABCDEF$ has a perimeter of 36. Find the perimeter of the inner regular hexagon formed by the diagonals as shown. Express the answer exact or to the nearest 100th.`, expression('12√3'), steps(
      'Find a short diagonal', raw`A side is 6, so a short diagonal is $6\sqrt3$.`,
      'Cut it in three', raw`The other diagonals cut it into 3 equal parts, and the middle one is a side of the inner hexagon: $$6\sqrt3 \div 3 = 2\sqrt3$$`,
      'Multiply by 6', raw`$$12\sqrt3 \approx 20.78$$`), { figure: 'o3-1997-5' }),
  ],
});
