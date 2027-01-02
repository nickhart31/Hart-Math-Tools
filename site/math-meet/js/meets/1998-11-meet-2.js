// November 1998, Meet 2. See `older` in helpers.js.
import { raw, number, expression, values, steps, q, p, review, older2 } from './helpers.js';

const paper = older2('1998-11', 'November 1998', {
  ratio: [
    q(raw`At the Sweet Shop, one can buy 8 Pips for a dime, 4 Quips for a quarter, and 13 Rips for a nickel. How many Rips can be purchased for the same cost as what one would pay for a total of 40 Pips and 40 Quips?`, number('780', { units: ['rips'] }), steps(
      'Find the cost', raw`40 Pips cost 5 dimes, or 50¢. 40 Quips cost 10 quarters, or \$2.50. Together that is \$3.00.`,
      'Buy Rips', raw`\$3.00 is 60 nickels: $$60(13) = 780$$`)),
    q(raw`Given: $\frac ab = 3$, $\frac ac = 12$, and $\frac ad = 2$, find the value of $\frac{ab}{cd}$.`, number('8'), steps(
      'Use one letter', raw`$$b = \tfrac a3, \quad c = \tfrac{a}{12}, \quad d = \tfrac a2$$`,
      'Put them in', raw`$$\frac{ab}{cd} = \frac{a^2/3}{a^2/24} = \frac{24}{3} = 8$$`)),
    q(raw`Each student in the third grade made an identical donation to the room fund. Each contributed by using exactly the same 10 coins. \$3.91 was collected. How many students are in the third grade class?`, number('17', { units: ['students'] }), steps(
      'Factor 391', raw`$$391 = 17 \cdot 23$$ So it is 17 students with 23¢, or 23 students with 17¢.`,
      'Try 17¢ with 10 coins', raw`With 2 pennies, 8 coins would make 15¢. With 7 pennies, 3 coins make at least 15¢, not 10¢. With 12 there are too many. It can't be done.`,
      'Try 23¢ with 10 coins', raw`8 pennies and 2 coins that make 15¢: a nickel and a dime. That works, so there are 17 students.`)),
  ],
  sequences: [
    q(raw`How many terms of the sequence 29, 24, 19, … are necessary so that the sequence ends with $-101$?`, number('27', { units: ['terms'] }), steps(
      'Count the steps of 5', raw`$$\frac{29 - (-101)}{5} = 26$$`,
      'Add the first term', raw`$$26 + 1 = 27$$`)),
    q(raw`If an arithmetic sequence has 1 for a first term, $\frac{37}{64}$ for the 82nd term, and 0 for the last term, how many terms are there in the sequence?`, number('193', { units: ['terms'] }), steps(
      'Find the step', raw`It drops $1 - \frac{37}{64} = \frac{27}{64}$ in 81 steps: $$\tfrac{27}{64} \div 81 = \tfrac{1}{192}$$`,
      'Count the steps to 0', raw`It takes 192 steps to drop by 1, so there are $192 + 1 = 193$ terms.`)),
    q(raw`During 1998, 1400 acre-feet of water will flow over Harmony Falls. If the flow of water over the falls decreases at a rate of 1% per year, how many acre-feet of water will flow over the falls from January 1, 1999 through the end of time?`, number('138600', { units: ['acre-feet'] }), steps(
      'Find the flow in 1999', raw`$$1400(0.99) = 1386$$`,
      'Add the infinite series', raw`$$\frac{1386}{1 - 0.99} = \frac{1386}{0.01} = 138600$$`)),
  ],
  counting: [
    q(raw`Seven people enter a cribbage tournament. Each entry is to play the other entries exactly once. How many games will be played in all?`, number('21', { units: ['games'] }), steps(
      'Choose 2 people', raw`$$\binom72 = \frac{7 \cdot 6}{2} = 21$$`)),
    q(raw`From the letters A, B, C, D, E, F, how many three letter “words” can be formed using the following criteria? The word must begin and end with a consonant. The middle letter must be a vowel. No letter may be used twice.`, number('24', { units: ['words'] }), steps(
      'Sort the letters', raw`The consonants are B, C, D and F. The vowels are A and E.`,
      'Multiply', raw`4 choices first, 3 left for the end, and 2 in the middle: $$4(2)(3) = 24$$`)),
    q(raw`Express the 4th term in the expansion of the following binomial in simplest form: $$\left(x^2 - (y - 2)\right)^6$$`, expression('-20x^6y^3 + 120x^6y^2 - 240x^6y + 160x^6'), steps(
      'Write the 4th term', raw`$$\binom63(x^2)^3\left(-(y - 2)\right)^3$$ $$= -20x^6(y - 2)^3$$`,
      'Cube y - 2', raw`$$y^3 - 6y^2 + 12y - 8$$`,
      'Multiply', raw`$$-20x^6y^3 + 120x^6y^2$$ $$- 240x^6y + 160x^6$$`)),
  ],
  polynomials: [
    q(raw`Solve: $x^2 - 2x - 323 = 0$`, values('-17', '19'), steps(
      'Complete the square', raw`$$x^2 - 2x + 1 = 324$$ $$(x - 1)^2 = 18^2$$`,
      'Solve', raw`$$x = 1 \pm 18$$ $x = 19$ or $-17$`)),
    q(raw`Given: $f(x) = x^3 - 2x^2 + 10x$ and $g(x) = -\frac14x^2 + 3x + 3$. Find all real values of $x$ for which $f(x) = 4 \cdot g(x)$.`, number('3'), steps(
      'Write the equation', raw`$$x^3 - 2x^2 + 10x = -x^2 + 12x + 12$$ $$x^3 - x^2 - 2x - 12 = 0$$`,
      'Find a root', raw`3 works: $27 - 9 - 6 - 12 = 0$`,
      'Look for more', raw`$$(x - 3)(x^2 + 2x + 4) = 0$$ The discriminant of the second part is $4 - 16 < 0$, so 3 is the only real one.`)),
    q(raw`Factor completely: $$x^4 - 3x^3 - 7x^2 + 27x - 18$$`, expression('(x - 1)(x - 2)(x - 3)(x + 3)', { form: 'factored completely' }), steps(
      'Find a root', raw`1 works: $1 - 3 - 7 + 27 - 18 = 0$. Divide by $x - 1$: $$x^3 - 2x^2 - 9x + 18$$`,
      'Group', raw`$$x^2(x - 2) - 9(x - 2)$$ $$= (x^2 - 9)(x - 2)$$`,
      'Finish', raw`$$(x - 1)(x - 2)(x - 3)(x + 3)$$`)),
  ],
  areas: [
    q(raw`Find the diameter of a sphere that has a volume equal to its surface area.`, number('6'), steps(
      'Set them equal', raw`$$\tfrac43\pi r^3 = 4\pi r^2$$`,
      'Solve', raw`$$\tfrac r3 = 1$$ $r = 3$, so the diameter is 6.`)),
    q(raw`Sandy has a water glass in the shape of a right circular cylinder and a rack holding many right circular cones, point down. Each cone has the same radius and height as the water glass. How many of the cones can be filled half way to the top with all the water from the glass?`, number('24', { units: ['cones'] }), steps(
      'Fill whole cones', raw`A cone holds $\frac13$ of what the glass holds.`,
      'Fill half way up', raw`Half the height also has half the radius, so it holds $\left(\frac12\right)^3 = \frac18$ of a cone.`,
      'Divide', raw`Each one uses $\frac13 \cdot \frac18 = \frac{1}{24}$ of the glass, so 24 can be filled.`)),
    q(raw`The point of a compass is placed at the midpoint of side $BC$ in equilateral triangle $ABC$. A circle passing through vertices $B$ and $C$ is drawn with the compass. If the length of a side of triangle $ABC$ is 2, find the exact area of the region inside triangle $ABC$ and outside the circle. Express your answer in simplest radical form in terms of $\pi$.`, expression('√3/2 - π/6'), steps(
      'Find where the circle cuts the sides', raw`Call the midpoint $M$. The radius is 1. It cuts $AB$ at $D$, and triangle $MBD$ has two sides of 1 and a 60° angle, so it is equilateral. The same is true at $C$.`,
      'Split the inside of the circle', raw`Two equilateral triangles with sides of 1, and a 60° sector between them: $$2 \cdot \frac{\sqrt3}{4} + \frac{\pi}{6}$$`,
      'Subtract from the big triangle', raw`The big triangle is $\sqrt3$: $$\sqrt3 - \frac{\sqrt3}{2} - \frac{\pi}{6} = \frac{\sqrt3}{2} - \frac{\pi}{6}$$`)),
  ],
  team: [
    p('polynomials', raw`Find the numerical value of $q$ so that $9x^2 - 54x + q = 0$ will have only one real number solution.`, number('81'), steps(
      'Set the discriminant to 0', raw`$$54^2 - 4(9)q = 0$$`,
      'Solve', raw`$$q = \frac{2916}{36} = 81$$`,
      'Check', raw`$9x^2 - 54x + 81 = 9(x - 3)^2$, so $x = 3$ is the only solution.`)),
    p('counting', raw`There are 10 boys and 12 girls in a math class. A committee of 2 boys and 3 girls is selected randomly. How many different committees are possible?`, number('9900', { units: ['committees'] }), steps(
      'Choose each', raw`$$\binom{10}{2} = 45, \quad \binom{12}{3} = 220$$`,
      'Multiply', raw`$$45(220) = 9900$$`)),
    p('areas', raw`Cube A has 72.8% more volume than Cube B. By what percent does the side length of Cube A exceed the side length of Cube B?`, number('20', { units: ['%', 'percent'] }), steps(
      'Compare the volumes', raw`Cube A's volume is 1.728 times Cube B's.`,
      'Take the cube root', raw`$$\sqrt[3]{1.728} = 1.2$$ The side is 20% longer.`)),
    p('areas', raw`In the figure, $ABCE$ is a rectangle and $AC = 2AF = 5$ cm, $AE = 3$ cm, and $AF = FE = ED = DC$. Find the area of the shaded part in square centimeters.`, number('12', { units: ['cm^2', 'square cm', 'sq cm', 'square centimeters'] }), steps(
      'Find the rectangle', raw`Triangle $AEC$ has a leg of 3 and a hypotenuse of 5, so $EC = 4$. Triangle $ABC$ has an area of $\frac12(4)(3) = 6$.`,
      'Find triangle AFE', raw`Its sides are 2.5, 2.5 and 3. The height is $\sqrt{2.5^2 - 1.5^2} = 2$, so the area is $\frac12(3)(2) = 3$.`,
      'Find triangle EDC', raw`Its sides are 2.5, 2.5 and 4. The height is $\sqrt{2.5^2 - 2^2} = 1.5$, so the area is $\frac12(4)(1.5) = 3$.`,
      'Add', raw`$$6 + 3 + 3 = 12$$`),
    { figure: 'o2-1998-6', ...review('answer', raw`The solution has 18. The problem gives $AF = FE = DC$.`, raw`The answer is 12, and the problem also gives $ED$ as the same length.`, raw`The three shaded triangles have areas of 6, 3 and 3. 18 would need the whole rectangle, 12, to be shaded. Without the length of $ED$, triangle $EDC$ can't be found.`) }),
    p('sequences', raw`Let $a_n = \frac1n - \frac{1}{n + 1}$. Find $(a_1 + a_2 + a_3 + \cdots + a_{100})$.`, number('100/101'), steps(
      'Write some terms', raw`$$\left(1 - \tfrac12\right) + \left(\tfrac12 - \tfrac13\right) + \cdots + \left(\tfrac{1}{100} - \tfrac{1}{101}\right)$$`,
      'Cancel', raw`Each fraction in the middle is subtracted and then added back. Only the ends are left: $$1 - \tfrac{1}{101} = \tfrac{100}{101}$$`)),
    p('counting', raw`Let $S$ be the infinite set of all possible products of 5 consecutive positive integers. Find the greatest common factor (GCF) of all elements of $S$.`, number('120'), steps(
      'Look at the smallest one', raw`$1 \cdot 2 \cdot 3 \cdot 4 \cdot 5 = 120$, so the GCF can't be more than 120.`,
      'See that 120 always works', raw`The number of ways to choose 5 things from $n$ is $$\frac{n(n-1)(n-2)(n-3)(n-4)}{5!}$$ It is a whole number, so 120 goes into every product.`)),
    p('polynomials', raw`If $a$ and $b$ are integers such that $x^2 - x - 1$ is a factor of $ax^3 + bx^2 + 1$, then find the value of $7b - 8a$.`, number('-22'), steps(
      'Find the other factor', raw`It starts with $ax$, and $-1$ times its last number is 1. So it is $ax - 1$.`,
      'Multiply', raw`$$(x^2 - x - 1)(ax - 1)$$ $$= ax^3 - (a + 1)x^2 + (1 - a)x + 1$$`,
      'Match', raw`There is no $x$ term, so $a = 1$. Then $b = -2$.`,
      'Answer', raw`$$7(-2) - 8(1) = -22$$`)),
    p('ratio', raw`Find the sum of the reciprocals of two numbers, given that these numbers have a sum of 50 and a product of 25.`, number('2'), steps(
      'Add the reciprocals', raw`$$\frac1x + \frac1y = \frac{x + y}{xy}$$`,
      'Put in the numbers', raw`$$\frac{50}{25} = 2$$`)),
    p('sequences', raw`Consider a two-unit-by-two-unit square. Inscribe a circle in the square and shade the area inside the square but outside the circle. Inscribe another square inside the circle. Inscribe another circle inside this square and shade as before. Repeat the process indefinitely. What is the total area of the shaded regions? Give an exact answer.`, expression('8 - 2π'), steps(
      'Find the first shaded part', raw`The square is 4 and the circle has a radius of 1: $$4 - \pi$$`,
      'Find the ratio', raw`The next square has a diagonal of 2, so its area is $\frac12(2)(2) = 2$. That is half of the first. Everything is half as big each time.`,
      'Add the infinite series', raw`$$\frac{4 - \pi}{1 - \frac12} = 8 - 2\pi$$`),
    review('answer', raw`The solution has $8 - \pi$.`, raw`The answer is $8 - 2\pi$.`, raw`The sum is $2(4 - \pi)$, and the 2 multiplies both parts. $8 - \pi \approx 4.86$ is more than the whole square's area of 4.`)),
  ],
});
// This paper says "No Calculators" for areas and volumes.
paper.rounds.areas.calculators = false;
export default paper;
