// November 2014, Meet 2. See `older` in helpers.js.
import { raw, number, expression, values, steps, q, review, older2 } from './helpers.js';

export default older2('2014-11', 'November 2014', {
  ratio: [
    q(raw`If you add up all the whole numbers from 1 to 7, you get 28. The ratio of 28 to 7 is 4:1. What is the ratio of the sum of all the whole numbers from 1 to 13 to the number 13?`, { type: 'ratio', value: '7:1' }, steps(
      'Find the sum', raw`$$\frac{13(14)}{2} = 91$$`,
      'Write the ratio', raw`$$91 : 13 = 7:1$$`)),
    q(raw`If $a$ varies directly with $b$, $b$ varies inversely with $c$, and $c$ varies directly with the square of $d$, by what is $d$ multiplied, if $a$ doubles?`, expression('√2/2'), steps(
      'Follow the chain', raw`If $a$ doubles, $b$ doubles. Then $c$ is cut in half, and so is $d^2$.`,
      'Take the square root', raw`$$\sqrt{\tfrac12} = \frac{\sqrt2}{2}$$`)),
    q(raw`Let $k$ be the smallest real number, greater than 0, such that the product of $k$ and each member of the set $\left\{\frac{25}{18}, \frac{80}{27}, \frac{5}{12}\right\}$ is a whole number. Find $$\tfrac{25}{18}k + \tfrac{80}{27}k + \tfrac{5}{12}k$$`, number('103'), steps(
      'Find k', raw`Its top is the LCM of 18, 27 and 12, which is 108. Its bottom is the GCF of 25, 80 and 5, which is 5. So $k = \frac{108}{5}$.`,
      'Multiply', raw`The products are 30, 64 and 9.`,
      'Add', raw`$$30 + 64 + 9 = 103$$`)),
  ],
  sequences: [
    q(raw`Find the 47th term of the sequence $-47$, $-36$, $-25$, …`, number('459'), steps(
      'Take 46 steps of 11', raw`$$-47 + 46(11) = 459$$`)),
    q(raw`An infinite geometric series has a sum of 100 and a first term of 40. What is the fifth term in the series?`, number('648/125'), steps(
      'Find the ratio', raw`$$\frac{40}{1 - r} = 100$$ $$r = \tfrac35$$`,
      'Find the fifth term', raw`$$40\left(\tfrac35\right)^4 = \tfrac{648}{125} = 5.184$$`)),
    q(raw`The 4th term of a geometric sequence is 567. The 8th term is 45,927. What are all possible sums of the first three terms?`, values('273', '-147'), steps(
      'Find the ratio', raw`$$r^4 = \tfrac{45927}{567} = 81$$ $$r = \pm3$$`,
      'Use 3', raw`Going back from 567: 189, 63, 21. They add to 273.`,
      'Use -3', raw`Going back from 567: $-189$, 63, $-21$. They add to $-147$.`),
    review('answer', raw`“What is the sum of the first three terms?” The 2014 answer sheet has 273 or 147.`, raw`It asks for all possible sums. The answers are 273 and $-147$.`, raw`With a ratio of $-3$ the terms are $-21$, 63 and $-189$, and $-21 + 63 - 189 = -147$. The older answer key has $-147$ too, and the older copy asks for “all possible sums.”`)),
  ],
  counting: [
    q(raw`President, vice-president, secretary and treasurer are to be chosen from a club of 10 members. How many different choices are possible?`, number('5040'), steps(
      'Fill the jobs in turn', raw`$$10 \cdot 9 \cdot 8 \cdot 7 = 5040$$`)),
    q(raw`A classroom contains 7 girls, 8 boys, and 1 teacher. If the order of departure from the classroom during a fire drill is recorded in terms of G's, B's, and the T, how many orders are possible?`, number('102960', { units: ['orders'] }), steps(
      'Place the teacher', raw`There are 16 places.`,
      'Place the girls', raw`7 of the other 15 places: $$\binom{15}{7} = 6435$$ The boys take the rest.`,
      'Multiply', raw`$$16(6435) = 102960$$`)),
    q(raw`In the expansion of $(2x + 3y)^9$, what is the sum of the coefficients of the 5th and the 6th terms?`, number('816480'), steps(
      'Write both', raw`$$\binom94(2)^5(3)^4 = 126(2592)$$ $$\binom95(2)^4(3)^5 = 126(3888)$$`,
      'Add', raw`$$126(2592 + 3888) = 126(6480) = 816480$$`)),
  ],
  polynomials: [
    q(raw`Find all values of $x$ such that $x^2 - 12x + 20 = 0$.`, values('10', '2'), steps(
      'Factor', raw`$$(x - 10)(x - 2) = 0$$ $x$ is 10 or 2.`)),
    q(raw`Find the remainder when dividing $$x^9 + 2x^8 + 3x^7 + 4x^6 + \cdots$$ $$+ 8x^2 + 9x + 10$$ by $x + 2$.`, number('-224'), steps(
      'Use synthetic division with -2', raw`Bring down 1. Each time, multiply by $-2$ and add the next coefficient.`,
      'Work across', raw`1, 0, 3, $-2$, 9, $-12$, 31, $-54$, 117, $-224$. The last number is the remainder.`)),
    q(raw`For any integer values of $a$ and $b$, let $S$ be the set of all possible rational roots for all cubic polynomials of the form $6x^3 + ax^2 + bx - 12$. How many elements are in the set?`, number('24'), steps(
      'Use the rational root theorem', raw`A rational root is a factor of 12 over a factor of 6.`,
      'List the positive ones', raw`Whole numbers: 1, 2, 3, 4, 6, 12. The others: $\frac12$, $\frac32$, $\frac13$, $\frac23$, $\frac43$, $\frac16$. That is 12.`,
      'Count the negatives too', raw`$$2(12) = 24$$`)),
  ],
  areas: [
    q(raw`Cube $A$ has base edges of 6. Cube $B$ has edges half as long as cube $A$. What is their combined volume?`, number('243'), steps(
      'Find both', raw`$$6^3 = 216, \quad 3^3 = 27$$`,
      'Add', raw`$$216 + 27 = 243$$`)),
    q(raw`A rectangular pyramid has base edges of 6 and 8 and a height of 4. All the lateral edges are congruent. Find the total surface area of the pyramid.`, expression('88 + 24√2'), steps(
      'Find the slant heights', raw`To the 8 edges: $\sqrt{4^2 + 3^2} = 5$. To the 6 edges: $\sqrt{4^2 + 4^2} = 4\sqrt2$.`,
      'Find the sides', raw`Two of each: $$8(5) + 6(4\sqrt2) = 40 + 24\sqrt2$$`,
      'Add the base', raw`$$48 + 40 + 24\sqrt2$$ $$= 88 + 24\sqrt2 \approx 121.94$$`),
    review('answer', raw`The 2014 answer sheet has $88 + 24\sqrt3$ or 129.5692.`, raw`The answer is $88 + 24\sqrt2$.`, raw`The slant height to the edge of 6 is $\sqrt{32} = 4\sqrt2$. The PDF's own worked solution and the older key both have $\sqrt2$.`)),
    q(raw`A spherical balloon has a volume of $288\pi$ cubic cm. If it begins losing volume at the rate of $18\pi$ cubic cm. per hour, how many hours will it take until the number for its surface area equals the number for its volume?`, number('14', { units: ['hours', 'hrs', 'hr'] }), steps(
      'Find when they are equal', raw`$$4\pi r^2 = \tfrac43\pi r^3$$ $$r = 3$$`,
      'Find that volume', raw`$$\tfrac43\pi(27) = 36\pi$$`,
      'Find the time', raw`$$\frac{288\pi - 36\pi}{18\pi} = \frac{252}{18} = 14$$`)),
  ],
});
