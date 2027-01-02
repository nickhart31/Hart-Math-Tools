// The pre-made problems for Meet 2. written.js says what each part means.
import { raw, number, pair, expression, values, steps } from '../meets/helpers.js';
import { w } from './written-kit.js';

export default [
  w('ratio', '3w1', 'parts', '2024-11', raw`Three hikers shared a bag of trail mix, one after another. Each one took $\frac14$ of the pieces that were in the bag at the time. After all three had taken some, 81 pieces were left. How many pieces were in the bag at the start?`, number('192', { units: ['pieces'] }), steps(
    'Look at what stays', raw`Each hiker takes $\frac14$, so $\frac34$ stays in the bag.`,
    'Work backward', raw`To undo “times $\frac34$”, multiply by $\frac43$. Do it once for each hiker: $$81 \cdot \tfrac43 = 108$$ $$108 \cdot \tfrac43 = 144$$ $$144 \cdot \tfrac43 = 192$$`,
    'Check', raw`The hikers take 48, 36 and 27 pieces: $$192 - 48 - 36 - 27 = 81$$`)),
  w('ratio', '3w2', 'puzzle', '1992-11', raw`In a stairway there are 42 steps of equal height. If each step were $1\frac12$ inches higher, there would have been only 35 steps. How many inches high is each step?`, number('7.5', { units: ['inches', 'in'] }), steps(
    'Find what stays the same', raw`The whole stairway has the same height both ways.`,
    'Write an equation', raw`Let $h$ be the height of a step: $$42h = 35(h + 1.5)$$`,
    'Solve', raw`$$42h = 35h + 52.5$$ $$7h = 52.5$$ $$h = 7.5$$`,
    'Check', raw`$42 \cdot 7.5 = 315$ inches, and $35 \cdot 9 = 315$ inches.`)),
  w('ratio', '4w1', 'puzzle', '2009-11', raw`From the set of natural numbers less than or equal to sixty, all the multiples of two, multiples of three, and multiples of seven are removed. How many numbers remain?`, number('17'), steps(
    'Count the multiples of each', raw`Divide 60 by each number and drop the remainder. There are 30 multiples of 2, 20 multiples of 3 and 8 multiples of 7. $$30 + 20 + 8 = 58$$`,
    'Take out what was counted twice', raw`There are 10 multiples of 6, 4 of 14 and 2 of 21: $$58 - 10 - 4 - 2 = 42$$`,
    'Put back what was taken out too often', raw`42 is a multiple of all three. It was added 3 times and taken out 3 times, so add it back once: $$42 + 1 = 43$$`,
    'Subtract from 60', raw`$$60 - 43 = 17$$`)),
  w('ratio', '4w2', 'puzzle', '1991-11', raw`Find the units digit of the number $N$ given that $43^{51} + 44^{51} + 45^{51} = N$.`, number('6'), steps(
    'Use only the units digits', raw`The units digit of a product comes from the units digits alone. So look at powers of 3, 4 and 5.`,
    'Find the pattern for 3', raw`The units digits of $3, 3^2, 3^3, 3^4$ are 3, 9, 7, 1, and then they repeat every 4. $51 \div 4$ has a remainder of 3, so $43^{51}$ ends in 7.`,
    'Find the patterns for 4 and 5', raw`Powers of 4 end in 4 when the power is odd and in 6 when it is even. So $44^{51}$ ends in 4. Powers of 5 always end in 5.`,
    'Add', raw`$$7 + 4 + 5 = 16$$ $N$ ends in 6.`)),
  w('ratio', '5w1', 'puzzle', '2012-11', raw`In a school of 120 students, 48 take art, 52 take music and 60 take drama. 20 take both art and music, 18 take both art and drama, and 24 take both music and drama. 9 of those students take all three. How many students take none of the three?`, number('13', { units: ['students'] }), steps(
    'Add the three classes', raw`$$48 + 52 + 60 = 160$$ That is more than 120, because some students were counted two or three times.`,
    'Take out the pairs', raw`$$160 - 20 - 18 - 24 = 98$$`,
    'Put back the students in all three', raw`They were added 3 times and taken out 3 times, so now they aren't counted at all: $$98 + 9 = 107$$`,
    'Subtract from the whole school', raw`$$120 - 107 = 13$$`)),
  w('ratio', '5w2', 'groups', '1998-11', raw`Each student in a class gave the same amount to a class fund. Each used exactly the same 8 coins, which were pennies, nickels, dimes or quarters. \$5.51 was collected in all. How many students are in the class?`, number('19', { units: ['students'] }), steps(
    'Factor the total', raw`The number of students times what each gave is 551 cents: $$551 = 19 \cdot 29$$ Both are prime, so the number of students is 1, 19, 29 or 551.`,
    'Leave out what can’t be', raw`One student can't give 551 cents with 8 coins, since 8 quarters are only 200 cents. And 551 students can't give 1 cent each with 8 coins.`,
    'Try 19 cents each', raw`19 cents needs 4 pennies, and then 15 cents from 4 coins. Four nickels are already 20 cents. With 9 pennies there are too many coins. So 19 cents doesn't work.`,
    'Try 29 cents each', raw`4 pennies leave 25 cents from 4 coins: 3 nickels and 1 dime. That works, so there are 19 students.`)),

  w('sequences', '3w1', 'mixed', '2002-11', raw`The first two terms of a five-term sequence are 2 and 6. If the sequence is arithmetic, its fifth term is $x$. If it is geometric, its fifth term is $y$. Find $y - x$.`, number('144'), steps(
    'Arithmetic: add each time', raw`The difference is $6 - 2 = 4$: $$2, 6, 10, 14, 18$$ So $x = 18$.`,
    'Geometric: multiply each time', raw`The ratio is $6 \div 2 = 3$: $$2, 6, 18, 54, 162$$ So $y = 162$.`,
    'Subtract', raw`$$162 - 18 = 144$$`)),
  w('sequences', '3w2', 'geometric', '2005-11', raw`The second term of a geometric sequence is 12. The fourth term is $\frac{27}{4}$. Find all possible values of the common ratio.`, values('3/4', '-3/4'), steps(
    'Count the steps', raw`From the 2nd term to the 4th, you multiply by the ratio twice: $$12r^2 = \tfrac{27}{4}$$`,
    'Solve for the square', raw`$$r^2 = \tfrac{27}{4} \div 12 = \tfrac{27}{48} = \tfrac{9}{16}$$`,
    'Take both square roots', raw`$$r = \tfrac34 \quad \text{or} \quad r = -\tfrac34$$ With the negative ratio the terms change sign each time, and the 2nd and 4th are both still positive.`)),
  w('sequences', '4w1', 'rule', '1996-11', raw`Find the sum of the first 15 terms of the sequence: $$2, 5, 10, 4, 8, 10, 6, 11, 10, \ldots$$`, number('135'), steps(
    'Split it up', raw`Look at every third number. There are three sequences mixed together: $$\begin{aligned} & 2, 4, 6, \ldots \\ & 5, 8, 11, \ldots \\ & 10, 10, 10, \ldots \end{aligned}$$`,
    'See how many of each', raw`15 terms make 5 groups of three, so take 5 terms from each one.`,
    'Add each one', raw`$$\begin{aligned} 2 + 4 + 6 + 8 + 10 &= 30 \\ 5 + 8 + 11 + 14 + 17 &= 55 \\ 5 \cdot 10 &= 50 \end{aligned}$$`,
    'Add them together', raw`$$30 + 55 + 50 = 135$$`)),
  w('sequences', '4w2', 'letters', '1992-11', raw`The first three terms of an arithmetic sequence are $2x + 3$, $4x + 1$, and $5x + 6$. Find the 15th term.`, number('185'), steps(
    'Use what arithmetic means', raw`The two differences are equal: $$(4x + 1) - (2x + 3) = (5x + 6) - (4x + 1)$$`,
    'Solve', raw`$$2x - 2 = x + 5$$ $$x = 7$$`,
    'Find the terms', raw`The terms are 17, 29 and 41. They go up by 12, which checks.`,
    'Go to the 15th term', raw`That is 14 steps after the first: $$17 + 14 \cdot 12 = 17 + 168 = 185$$`)),
  w('sequences', '5w1', 'mixed', '1989-11', raw`The three infinite arithmetic progressions P, Q, and R have exactly one number in common whose value is between 600 and 800. Find this common value. $$\begin{aligned} P &= 7, 12, 17, 22, \ldots \\ Q &= 5, 11, 17, 23, \ldots \\ R &= 3, 10, 17, 24, \ldots \end{aligned}$$`, number('647'), steps(
    'Find the first match', raw`List a few terms. 17 is in all three.`,
    'Find how often they match', raw`P goes up by 5, Q by 6 and R by 7. They match again after the LCM of 5, 6 and 7: $$5 \cdot 6 \cdot 7 = 210$$`,
    'Count up', raw`$$17, 227, 437, 647, 857$$ Only 647 is between 600 and 800.`,
    'Check', raw`$647 - 7 = 640$ is a multiple of 5, $647 - 5 = 642$ is a multiple of 6, and $647 - 3 = 644$ is a multiple of 7.`)),
  w('sequences', '5w2', 'rule', '2016-11', raw`The whole numbers are written in a triangle. Row 1 has one number, row 2 has two, and so on. $$\begin{array}{ccccccc} & & & 1 & & & \\ & & 2 & & 3 & & \\ & 4 & & 5 & & 6 & \\ 7 & & 8 & & 9 & & 10 \end{array}$$ Find the sum of the numbers in row 20.`, number('4010'), steps(
    'Find the last number in row 20', raw`Row 20 ends after $1 + 2 + 3 + \cdots + 20$ numbers: $$\frac{20 \cdot 21}{2} = 210$$`,
    'Find the first number in row 20', raw`There are 20 numbers, so the row starts at $210 - 19 = 191$.`,
    'Add them', raw`The average of the first and last, times how many there are: $$\frac{191 + 210}{2} \cdot 20 = 4010$$`,
    'Check with a small row', raw`Row 4 ends at 10 and starts at 7. The same way gives $\frac{7 + 10}{2} \cdot 4 = 34$, and $7 + 8 + 9 + 10 = 34$.`)),

  w('counting', '3w1', 'dice', '2021-11', raw`Four dice are rolled. Each die has eight sides with the numbers 1 through 8. The numbers showing are then added. How many different sums are possible?`, number('29'), steps(
    'Find the smallest and largest sums', raw`All 1's give $4 \cdot 1 = 4$. All 8's give $4 \cdot 8 = 32$.`,
    'See what is in between', raw`Turn one die up by 1 and the sum goes up by 1. So every whole number from 4 to 32 is possible.`,
    'Count them', raw`Both ends count: $$32 - 4 + 1 = 29$$`)),
  w('counting', '3w2', 'rules', '1989-11', raw`How many natural numbers less than 600 can be formed using the digits 1, 3, 4, 6, 7 and 9 if no digit can be repeated in any number?`, number('96'), steps(
    'Count the one-digit numbers', raw`There are 6.`,
    'Count the two-digit numbers', raw`6 choices for the first digit and 5 for the second: $$6 \cdot 5 = 30$$`,
    'Count the three-digit numbers', raw`To be less than 600, the first digit must be 1, 3 or 4. Then there are 5 digits left, and then 4: $$3 \cdot 5 \cdot 4 = 60$$`,
    'Add', raw`$$6 + 30 + 60 = 96$$`)),
  w('counting', '4w1', 'choices', '2021-11', raw`Omar has 6 shirts, 3 pairs of pants and 2 pairs of shoes. An outfit is one shirt, one pair of pants and one pair of shoes. He wears a different outfit every day, starting on March 1, until he has worn them all. On what date (month and day) does he wear the last one?`, { type: 'date', value: 'April 5' }, steps(
    'Count the outfits', raw`$$6 \cdot 3 \cdot 2 = 36$$`,
    'Count the days', raw`March 1 is day 1, so March 31 is day 31.`,
    'Go on into April', raw`There are $36 - 31 = 5$ days left, and April 1 is the first of them. The last one is April 5.`)),
  w('counting', '4w2', 'unknown', '2005-11', raw`If the 4th term in the expansion of $\left(x + \frac12\right)^6$ is equal to $-\frac{20}{27}$, find $x$.`, number('-2/3'), steps(
    'Write the 4th term', raw`In the 4th term, $\frac12$ has the power 3, and $x$ has the power $6 - 3 = 3$. There are $\frac{6 \cdot 5 \cdot 4}{3 \cdot 2 \cdot 1} = 20$ ways to choose it: $$20 \cdot x^3 \cdot \left(\tfrac12\right)^3 = \tfrac52x^3$$`,
    'Set it equal', raw`$$\tfrac52x^3 = -\tfrac{20}{27}$$ $$x^3 = -\tfrac{20}{27} \cdot \tfrac25 = -\tfrac{8}{27}$$`,
    'Take the cube root', raw`$$x = -\tfrac23$$ A cube root can be negative, so there is only this one real answer.`)),
  w('counting', '5w1', 'series', '1996-11', raw`The streets of a town make a square grid. The school is 5 blocks east and 3 blocks north of Nora's house. The bakery is 2 blocks east and 1 block north of her house. Nora walks to school and goes only east and north. How many different paths pass the bakery?`, number('30', { units: ['paths'] }), steps(
    'Go from home to the bakery', raw`She walks 3 blocks, and 1 of them is north. Choose which one: 3 paths.`,
    'Go from the bakery to school', raw`The school is $5 - 2 = 3$ blocks east and $3 - 1 = 2$ blocks north of the bakery. That is 5 blocks, and 2 of them are north: $$\frac{5 \cdot 4}{2 \cdot 1} = 10$$`,
    'Multiply', raw`Any first part can go with any second part: $$3 \cdot 10 = 30$$`)),
  w('counting', '5w2', 'dice', '1989-11', raw`Find the probability of selecting at least two prime numbers when drawing three different numbers at random from the first twelve natural numbers. Give your answer in lowest terms.`, number('4/11'), steps(
    'Find the primes', raw`2, 3, 5, 7 and 11 are prime. That is 5 primes, and $12 - 5 = 7$ numbers that aren't. 1 is not prime.`,
    'Count all the ways', raw`$$\frac{12 \cdot 11 \cdot 10}{3 \cdot 2 \cdot 1} = 220$$`,
    'Count the good ways', raw`Two primes and one other number, or three primes: $$\begin{aligned} \text{two primes: } & \frac{5 \cdot 4}{2 \cdot 1} \cdot 7 = 70 \\ \text{three primes: } & \frac{5 \cdot 4 \cdot 3}{3 \cdot 2 \cdot 1} = 10 \end{aligned}$$`,
    'Divide', raw`$$\frac{70 + 10}{220} = \frac{80}{220} = \frac{4}{11}$$`)),

  w('polynomials', '3w1', 'rational-roots', '2008-11', raw`Maya wants to solve the polynomial equation $3x^3 - 4x^2 + 5x - 6 = 0$. She writes down every possible rational root that the Rational Root Theorem gives. How many different numbers does she write down?`, number('12'), steps(
    'Know the rule', raw`A rational root is a factor of the last number over a factor of the first number, positive or negative.`,
    'List the factors', raw`Factors of 6: 1, 2, 3, 6. Factors of 3: 1, 3.`,
    'Make the fractions', raw`Over 1: 1, 2, 3, 6. Over 3: $\frac13$, $\frac23$, $\frac33$, $\frac63$. The last two are 1 and 2 again, so the new ones are $\frac13$ and $\frac23$. That is 6 numbers.`,
    'Use both signs', raw`$$2 \cdot 6 = 12$$`)),
  w('polynomials', '3w2', 'division', '2004-11', raw`Find the quotient when $a^4 - 81$ is divided by $a + 3$.`, expression('a^3 - 3a^2 + 9a - 27'), steps(
    'Write the missing powers', raw`There is no $a^3$, $a^2$ or $a$, so use 0 for each: 1, 0, 0, 0, −81.`,
    'Use synthetic division with −3', raw`$$\begin{array}{r|rrrrr} -3 & 1 & 0 & 0 & 0 & -81 \\ & & -3 & 9 & -27 & 81 \\ \hline & 1 & -3 & 9 & -27 & 0 \end{array}$$`,
    'Read the quotient', raw`The power starts one lower: $$a^3 - 3a^2 + 9a - 27$$ The remainder is 0, so it divides evenly.`)),
  w('polynomials', '4w1', 'root-sums', '2004-11', raw`The square of the sum of two numbers is 130 more than the sum of their squares. The sum of the two numbers is 18. Find the larger number.`, number('13'), steps(
    'Write it with letters', raw`$$(a + b)^2 = a^2 + b^2 + 130$$`,
    'Multiply out the square', raw`$$a^2 + 2ab + b^2 = a^2 + b^2 + 130$$ The squares cancel: $$2ab = 130$$ $$ab = 65$$`,
    'Find the numbers', raw`They add to 18 and multiply to 65, so they are the roots of $$x^2 - 18x + 65 = 0$$ $$(x - 5)(x - 13) = 0$$ The larger one is 13.`,
    'Check', raw`$18^2 = 324$, and $5^2 + 13^2 = 25 + 169 = 194$. $$324 - 194 = 130$$`)),
  w('polynomials', '4w2', 'factor', '2008-11', raw`Factor completely over the set of polynomials with integral coefficients. $$x^4 - 6x^3 + 14x^2 - 24x + 40$$`, expression('(x^2 + 4)(x^2 - 6x + 10)', { form: 'factored completely' }), steps(
    'Look at the odd powers', raw`$-6x^3 - 24x = -6x(x^2 + 4)$. So try $x^2 + 4$ as a factor.`,
    'Take out the same factor from the rest', raw`The rest is $x^4 + 14x^2 + 40$. Two numbers that multiply to 40 and add to 14 are 4 and 10: $$(x^2 + 4)(x^2 + 10)$$`,
    'Put it together', raw`$$(x^2 + 4)(x^2 + 10) - 6x(x^2 + 4)$$ $$= (x^2 + 4)(x^2 - 6x + 10)$$`,
    'See if it can go further', raw`$x^2 + 4$ has no real zeros. For $x^2 - 6x + 10$, $b^2 - 4ac = 36 - 40 = -4$, so it has none either. It is finished.`)),
  w('polynomials', '5w1', 'graph', '2008-11', raw`A ball is thrown upward from the roof of a building 60 meters tall. Its approximate height above the ground in meters $t$ seconds later is given by the function $f(t) = 60 + 20t - 5t^2$. How many meters above the ground does the ball go?`, number('80', { units: ['meters', 'm'] }), steps(
    'Find when it is highest', raw`The graph is a parabola that opens down. Its top is at $$t = \frac{-b}{2a} = \frac{-20}{2(-5)} = 2$$`,
    'Find the height then', raw`$$60 + 20(2) - 5(2)^2 = 60 + 40 - 20 = 80$$`,
    'Check the seconds before and after', raw`At $t = 1$ the height is $60 + 20 - 5 = 75$, and at $t = 3$ it is $60 + 60 - 45 = 75$. Both are lower, by the same amount.`)),
  w('polynomials', '5w2', 'graph', '2021-11', raw`The function $$f(x) = x^4 - 8x^3 + 22x^2 - 24x + 12$$ is graphed. At how many points does the graph meet the line $y = 3$?`, number('2'), steps(
    'Set them equal', raw`$$x^4 - 8x^3 + 22x^2 - 24x + 12 = 3$$ $$x^4 - 8x^3 + 22x^2 - 24x + 9 = 0$$`,
    'Look for a perfect square', raw`The first term is $x^2$ squared and the last is 3 squared. Try $(x^2 - 4x + 3)^2$: $$x^4 - 8x^3 + (16 + 6)x^2 - 24x + 9$$ It matches.`,
    'Factor', raw`$$\left[(x - 1)(x - 3)\right]^2 = 0$$ So $x = 1$ or $x = 3$.`,
    'Count', raw`The graph meets the line at 2 points. A square is never negative, so the graph only touches the line there and never goes below it.`)),

  w('areas', '3w1', 'rectangles', '2004-11', raw`The areas of a rectangle and a square are equal. If the perimeter of the square is 24 and the length of the rectangle is nine times its width, what is the perimeter of the rectangle?`, number('40'), steps(
    'Find the area of the square', raw`The side is $24 \div 4 = 6$, so the area is $6^2 = 36$.`,
    'Find the sides of the rectangle', raw`Let $w$ be the width. The length is $9w$: $$9w \cdot w = 36$$ $$w^2 = 4$$ $$w = 2$$ The length is $9 \cdot 2 = 18$.`,
    'Find the perimeter', raw`$$2(18 + 2) = 40$$`)),
  w('areas', '3w2', 'boxes', '2011-11', raw`How many little cubical blocks with side lengths of 3 units does it take to fill a box that is 12 units by 9 units by 15 units?`, number('60', { units: ['blocks'] }), steps(
    'See how many fit along each side', raw`$$12 \div 3 = 4 \qquad 9 \div 3 = 3 \qquad 15 \div 3 = 5$$`,
    'Multiply', raw`$$4 \cdot 3 \cdot 5 = 60$$`,
    'Check with volumes', raw`The box is $12 \cdot 9 \cdot 15 = 1620$ and a block is $3^3 = 27$. $$1620 \div 27 = 60$$ Dividing by 3 and not by 27 is the common mistake.`)),
  w('areas', '4w1', 'inside', '2004-11', raw`Three balls, each with a radius of 2 inches, are stacked in a can that is a right circular cylinder. The balls touch the side, the top and the bottom of the can. Find the volume in cubic inches of the empty space in the can. Leave $\pi$ in your answer.`, expression('16π'), steps(
    'Find the size of the can', raw`The can has the same radius as a ball, 2. Its height is three diameters: $3 \cdot 4 = 12$.`,
    'Find the volume of the can', raw`$$\pi \cdot 2^2 \cdot 12 = 48\pi$$`,
    'Find the volume of the balls', raw`$$3 \cdot \tfrac43\pi \cdot 2^3 = 4\pi \cdot 8 = 32\pi$$`,
    'Subtract', raw`$$48\pi - 32\pi = 16\pi$$`)),
  w('areas', '4w2', 'circles', '1991-11', raw`The area of a sector of a circle is $30\pi$. The length of the arc of the sector is $5\pi$. How long is the radius of the circle?`, number('12'), steps(
    'Compare the sector with the circle', raw`The sector is the same fraction of the circle's area as the arc is of its circumference: $$\frac{30\pi}{\pi r^2} = \frac{5\pi}{2\pi r}$$`,
    'Simplify', raw`$$\frac{30}{r^2} = \frac{5}{2r}$$`,
    'Cross multiply', raw`$$60r = 5r^2$$ $$r = 12$$`,
    'Check', raw`The circumference is $24\pi$, so the arc is $\frac{5}{24}$ of it. And $\frac{5}{24}$ of the area $144\pi$ is $30\pi$.`)),
  w('areas', '5w1', 'circles', '2013-11', raw`Two circles are concentric. A chord of the larger circle is 16 units long and is tangent to the smaller circle. Find the area between the two circles. Leave $\pi$ in your answer.`, expression('64π'), steps(
    'Draw a right triangle', raw`Let $R$ and $r$ be the two radii. Go from the center to the point where the chord touches the small circle. That is $r$, and it makes a right angle with the chord and cuts it in half. Half of the chord is 8.`,
    'Use the Pythagorean theorem', raw`$$r^2 + 8^2 = R^2$$ $$R^2 - r^2 = 64$$`,
    'Find the area', raw`$$\pi R^2 - \pi r^2 = \pi(R^2 - r^2) = 64\pi$$ You never need to know $R$ or $r$.`)),
  w('areas', '5w2', 'boxes', '1988-11', raw`Find the volume in cubic centimeters of a cube with its diagonal 2 centimeters more than its edge. The diagonal goes through the middle of the cube. Give an exact answer.`, expression('10 + 6√3'), steps(
    'Write the diagonal', raw`For a cube with edge $s$, the diagonal is $\sqrt{s^2 + s^2 + s^2} = s\sqrt3$: $$s\sqrt3 = s + 2$$`,
    'Solve for the edge', raw`$$s(\sqrt3 - 1) = 2$$ $$s = \frac{2}{\sqrt3 - 1} \cdot \frac{\sqrt3 + 1}{\sqrt3 + 1} = \frac{2(\sqrt3 + 1)}{2} = \sqrt3 + 1$$`,
    'Square it', raw`$$(\sqrt3 + 1)^2 = 3 + 2\sqrt3 + 1 = 4 + 2\sqrt3$$`,
    'Multiply once more', raw`$$(4 + 2\sqrt3)(\sqrt3 + 1)$$ $$= 4\sqrt3 + 4 + 6 + 2\sqrt3 = 10 + 6\sqrt3$$`)),
];
