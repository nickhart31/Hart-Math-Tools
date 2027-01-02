// November 2001, Meet 2. See `older` in helpers.js.
import { raw, number, pair, steps, q, older2 } from './helpers.js';

export default older2('2001-11', 'November 2001', {
  ratio: [
    q(raw`A rectangular garden measures 31 feet by 41 feet. A fence is erected along the perimeter of the garden. Fence posts must be separated by no more than three feet. Find the fewest number of fence posts needed.`, number('50', { units: ['posts'] }), steps(
      'Do the 31-foot sides', raw`$31 \div 3$ is a little more than 10, so each needs 11 gaps.`,
      'Do the 41-foot sides', raw`$41 \div 3$ is a little more than 13, so each needs 14 gaps.`,
      'Add', raw`Going all the way around, there are as many posts as gaps: $$2(11 + 14) = 50$$`)),
    q(raw`Three girls were stringing beads on a string. There were 195 beads in all and they were shared in a ratio of $\frac12$ to $\frac13$ to $\frac14$. How many beads did each of the girls receive? Write your answer in order, as $(a, b, c)$.`, pair('90', '60', '45'), steps(
      'Clear the fractions', raw`Multiply each by 12: 6 to 4 to 3. That is 13 parts.`,
      'Find one part', raw`$$195 \div 13 = 15$$`,
      'Multiply', raw`$6(15) = 90$, $4(15) = 60$ and $3(15) = 45$`)),
    q(raw`The safe load on a horizontal beam supported at both ends varies jointly as the breadth and the square of the depth, and inversely as the length of the beam. If a 2 by 4 inch beam (2 inch breadth) 6 feet long will support 200 lbs. safely, what is the safe load in lbs. for a 4 by 6 inch beam (4 inch breadth) 15 feet long? Both beams are made of the same material.`, number('360', { units: ['lbs', 'pounds'] }), steps(
      'Write the rule', raw`$$W = \frac{kbd^2}{L}$$`,
      'Find k', raw`$$200 = \frac{k(2)(16)}{6}$$ $$k = 37.5$$`,
      'Use it', raw`$$\frac{37.5(4)(36)}{15} = 360$$`)),
  ],
  sequences: [
    q(raw`The second term of an arithmetic sequence is $1\frac34$. The 5th term is $5\frac12$. Find the first term.`, number('1/2'), steps(
      'Find the step', raw`$$\left(5\tfrac12 - 1\tfrac34\right) \div 3 = 3\tfrac34 \div 3 = 1\tfrac14$$`,
      'Go back one', raw`$$1\tfrac34 - 1\tfrac14 = \tfrac12$$`)),
    q(raw`The 4th and 11th terms of an arithmetic sequence are 62 and 167 respectively. Find the sum of the first 15 terms.`, number('1830'), steps(
      'Find the step', raw`$$\frac{167 - 62}{7} = 15$$`,
      'Find the ends', raw`The 1st is $62 - 3(15) = 17$. The 15th is $167 + 4(15) = 227$.`,
      'Add', raw`$$\tfrac{15}{2}(17 + 227) = 1830$$`)),
    q(raw`Find the following sum: $$81 + 64 + 54 + 48 + 36 + 36 + \cdots$$`, number('499'), steps(
      'Split it in two', raw`Every other term makes a geometric series: 81, 54, 36, … has a ratio of $\frac23$, and 64, 48, 36, … has a ratio of $\frac34$.`,
      'Find each sum', raw`$$\frac{81}{1 - \frac23} = 243$$ $$\frac{64}{1 - \frac34} = 256$$`,
      'Add', raw`$$243 + 256 = 499$$`)),
  ],
  counting: [
    q(raw`How many different sets of 3 consonants (including “y”) are there?`, number('1330', { units: ['sets'] }), steps(
      'Count the consonants', raw`$26 - 5 = 21$`,
      'Choose 3', raw`$$\binom{21}{3} = \frac{21 \cdot 20 \cdot 19}{6} = 1330$$`)),
    q(raw`Find the numerical value of the term in the expansion of the following that has no “$x$” factor. $$\left(\frac x6 - \frac{8}{x^3}\right)^8$$`, number('28/729'), steps(
      'Find which term', raw`With $k$ of the second part, the power of $x$ is $(8 - k) - 3k$. It is 0 when $k = 2$.`,
      'Write the term', raw`$$\binom82\left(\tfrac x6\right)^6\left(-\tfrac{8}{x^3}\right)^2 = \frac{28(64)}{6^6}$$`,
      'Simplify', raw`$$\frac{1792}{46656} = \frac{28}{729}$$`)),
    q(raw`In the World Series, the American League team A, and the National League team N, play until one team wins 4 games. If the sequence of winners designated by letters NAAAA means the National League won the first game and lost the next 4, then how many different sequences of winners are there?`, number('70', { units: ['sequences'] }), steps(
      'Count the ways A can win', raw`A wins the last game, and N can win 0, 1, 2 or 3 of the games before it: $$1 + \binom41 + \binom52 + \binom63$$ $$= 1 + 4 + 10 + 20 = 35$$`,
      'Double it', raw`N can win in just as many ways: $2(35) = 70$`)),
  ],
  polynomials: [
    q(raw`Find the remainder when dividing $x^3 + 5x^2 + 7x + 8$ by $x + 3$.`, number('5'), steps(
      'Use the remainder theorem', raw`Put in $-3$: $$-27 + 45 - 21 + 8 = 5$$`)),
    q(raw`Find $a$, given that 5 is the remainder when $x^4 - 2x^3 + ax^2 - x - 1$ is divided by $x + 2$.`, number('-7'), steps(
      'Use the remainder theorem', raw`Put in $-2$: $$16 + 16 + 4a + 2 - 1 = 5$$`,
      'Solve', raw`$$4a = -28$$ $$a = -7$$`)),
    q(raw`Find $p$ so that the roots of $x^3 + 2px^2 - px + 10 = 0$ are integers and are in arithmetic progression.`, number('-3'), steps(
      'Use the product', raw`The roots multiply to $-10$. They are factors of 10 that are evenly spaced.`,
      'Find them', raw`$-1$, 2 and 5 are 3 apart, and $(-1)(2)(5) = -10$.`,
      'Find p', raw`The roots add to $-2p$: $$6 = -2p$$ $$p = -3$$`,
      'Check', raw`The products in pairs add to $-2 - 5 + 10 = 3$, and that is $-p$.`)),
  ],
  areas: [
    q(raw`Use the information below for the diagram: $$AB = BC = CD = DE$$ $$PB \parallel QC \parallel RD \parallel SE$$ $$SE \perp AE$$ $$AE = 16, \quad SE = 12$$ Find the area of quadrilateral $PBDR$.`, number('48'), steps(
      'Find the big triangle', raw`$$\tfrac12(16)(12) = 96$$`,
      'Use the scale', raw`The triangles $ABP$ and $ADR$ have sides $\frac14$ and $\frac34$ as long. Their areas are $\frac{1}{16}$ and $\frac{9}{16}$ of 96.`,
      'Subtract', raw`$$\tfrac{9}{16}(96) - \tfrac{1}{16}(96)$$ $$= 54 - 6 = 48$$`), { figure: 'o2-2001-3' }),
    q(raw`A rectangular container with base 9 cm by 11 cm has a height of 38.5 cm. Assuming that water expands 10 percent when it freezes, determine the depth to which the container can be filled so that the ice does not rise above the top of the container when the contents freeze.`, number('35', { units: ['cm', 'centimeters'] }), steps(
      'Write an equation', raw`The base stays the same, so the depth grows by 10%: $$1.1d = 38.5$$`,
      'Solve', raw`$$d = 35$$`)),
    q(raw`Nine lines parallel to the base of a triangle divide the other sides each into 10 equal segments and the area into 10 distinct parts. If the area of the largest of these parts is 76, find the area of the original triangle.`, number('400'), steps(
      'Find the part above the last line', raw`It is a triangle with sides $\frac{9}{10}$ as long, so its area is $\frac{81}{100}$ of the whole.`,
      'Find the largest part', raw`The bottom part is the rest, $\frac{19}{100}$: $$\tfrac{19}{100}S = 76$$ $$S = 400$$`)),
  ],
});
