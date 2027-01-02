// November 2015, Meet 2. See `older` in helpers.js.
import { raw, number, expression, complex, steps, q, p, older2 } from './helpers.js';

export default older2('2015-11', 'November 2015', {
  ratio: [
    q(raw`The ratio of green, blue and orange M&Ms is 5 to 3 to 4, respectively. If there are 156 M&Ms altogether, how many are orange?`, number('52'), steps(
      'Find one part', raw`There are 12 parts: $$156 \div 12 = 13$$`,
      'Multiply', raw`$$4(13) = 52$$`)),
    q(raw`The ratio of $x$ to $y$ is 3 to 4. Let $S$ be the result when $y$ is increased by 2 and let $R$ be the result when $x$ is decreased by 6. The ratio of $R$ to $S$ is 3 to 5. Find the numerical value of $x + y$.`, number('84'), steps(
      'Write an equation', raw`Let $x = 3k$ and $y = 4k$: $$\frac{3k - 6}{4k + 2} = \frac35$$`,
      'Solve', raw`$$15k - 30 = 12k + 6$$ $$k = 12$$`,
      'Add', raw`$$36 + 48 = 84$$`)),
    q(raw`In the enchanted land of Mathtinicus, the intelligence of any man is inversely proportional to his shoe size and jointly proportional to his age and the square of his height. Albert is 2 meters tall, 15 years old and his shoe size is 8. Steve is 3 meters tall and has shoe size 12. How old is Steve, if he and Albert have equal intelligence?`, number('10', { units: ['years old', 'years'] }), steps(
      'Write the rule', raw`$$I = \frac{k \cdot \text{age} \cdot \text{height}^2}{\text{shoe size}}$$`,
      'Set them equal', raw`$$\frac{15(4)}{8} = \frac{9a}{12}$$`,
      'Solve', raw`$$7.5 = 0.75a$$ $$a = 10$$`)),
  ],
  sequences: [
    q(raw`The 24th term of this sequence marks the year that one of the MAML Board members was born. What year was it? $$2015, 2012, 2009, \ldots$$`, number('1946'), steps(
      'Take 23 steps of 3', raw`$$2015 - 23(3) = 1946$$`)),
    q(raw`An infinite geometric series has its fourth term equal to 3 and its common ratio equal to two-thirds. Find the sum of the series.`, number('243/8'), steps(
      'Find the first term', raw`$$a\left(\tfrac23\right)^3 = 3$$ $$a = \tfrac{81}{8}$$`,
      'Add the series', raw`$$\tfrac{81}{8} \div \tfrac13 = \tfrac{243}{8}$$`)),
    q(raw`The first three terms of an arithmetic sequence are 76, 72, and 68. There are two values of $n$ such that the sum of the first $n$ terms is 448. Find the sum of the two values of $n$.`, number('39'), steps(
      'Write the sum', raw`The $n$th term is $80 - 4n$: $$\tfrac n2(76 + 80 - 4n) = 448$$`,
      'Simplify', raw`$$78n - 2n^2 = 448$$ $$n^2 - 39n + 224 = 0$$`,
      'Add the roots', raw`They add to 39. They are 7 and 32.`)),
  ],
  counting: [
    q(raw`A team consisting of 3 girls and 2 boys is selected from 10 girls and 5 boys. How many different teams can be made?`, number('1200', { units: ['teams'] }), steps(
      'Choose each', raw`$$\binom{10}{3} = 120, \quad \binom52 = 10$$`,
      'Multiply', raw`$$120(10) = 1200$$`)),
    q(raw`What is the ratio of the coefficients of the $x^2$ term to the $x^3$ term in the expansion of $(2x - 3y)^7$?`, { type: 'ratio', value: '-9:10' }, steps(
      'Write both', raw`$$x^2: \; \binom72(2)^2(-3)^5 = 21(4)(-243)$$ $$x^3: \; \binom73(2)^3(-3)^4 = 35(8)(81)$$`,
      'Divide', raw`$$\frac{21(4)(-243)}{35(8)(81)} = \frac{21(-3)}{35(2)} = -\frac{9}{10}$$`)),
    q(raw`Find the number of positive integers less than 10,000 with all distinct digits.`, number('5274', { units: ['integers'] }), steps(
      'Count by the number of digits', raw`The first digit can't be 0. One digit: 9. Two: $9(9) = 81$. Three: $9(9)(8) = 648$. Four: $9(9)(8)(7) = 4536$.`,
      'Add', raw`$$9 + 81 + 648 + 4536 = 5274$$`)),
  ],
  polynomials: [
    q(raw`From what polynomial must $5x^3 - 2x^2 + 3x$ be subtracted so as to obtain the polynomial $x^3 - 2$?`, expression('6x^3 - 2x^2 + 3x - 2'), steps(
      'Undo the subtraction', raw`Add the two polynomials: $$(x^3 - 2) + (5x^3 - 2x^2 + 3x)$$ $$= 6x^3 - 2x^2 + 3x - 2$$`)),
    q(raw`The Rational Root Theorem (also called the Rational Zero Theorem) can be used to generate a list of all possible rational roots of a function. What is the product of all the possible rational roots, according to the theorem, of $$f(x) = 2x^4 - 7x^3 + 5x^2 + 14x + 8$$`, number('-1024'), steps(
      'List them', raw`A factor of 8 over a factor of 2: $$\pm1, \pm2, \pm4, \pm8, \pm\tfrac12$$`,
      'Multiply the positive ones', raw`$$1(2)(4)(8)\left(\tfrac12\right) = 32$$`,
      'Put in the negatives', raw`They multiply to $-32$, because there are 5 of them: $$32(-32) = -1024$$`)),
    q(raw`If one root of the equation $$x^4 - 5x^3 - 22x^2 + 230x - 204 = 0$$ is $5 + 3i$, find the sum of the remaining roots.`, complex('-3i'), steps(
      'Add all four', raw`For $x^4 - 5x^3 + \cdots$ the roots add to 5.`,
      'Subtract the one you know', raw`$$5 - (5 + 3i) = -3i$$`)),
  ],
  areas: [
    q(raw`A 6 inch by 8 inch by 12 inch box is sitting on its smallest face. What is the total surface area of the box in square inches, if it is open on the top?`, number('384', { units: ['square inches', 'sq in', 'in^2'] }), steps(
      'Find the bottom', raw`The smallest face is $6(8) = 48$.`,
      'Find the sides', raw`$$2(6)(12) + 2(8)(12) = 336$$`,
      'Add', raw`$$48 + 336 = 384$$`)),
    q(raw`Spherical planet A has a surface area of 270,000,000 square miles. Spherical planet B has a volume $\frac{8}{27}$ of planet A's volume. Find the surface area of planet B in square miles.`, number('120000000', { units: ['square miles', 'sq mi', 'mi^2'] }), steps(
      'Find the scale', raw`$$\sqrt[3]{\tfrac{8}{27}} = \tfrac23$$`,
      'Square it for area', raw`$$\tfrac49(270{,}000{,}000) = 120{,}000{,}000$$`)),
    q(raw`A fancy salt shaker in the shape of a pyramid has an equilateral triangle measuring 2 cm on a side for a base and a height of 8 cm. Find the capacity of the shaker in grains of salt if there are 27 grains of salt per mm³. Assume all grains of salt are whole grains. Round your answer to the nearest hundred grains.`, number('124700', { units: ['grains'] }), steps(
      'Work in millimeters', raw`The base has sides of 20 and the height is 80.`,
      'Find the volume', raw`$$\tfrac13 \cdot \tfrac{20^2\sqrt3}{4} \cdot 80 = \tfrac{8000\sqrt3}{3} \approx 4618.8$$`,
      'Count the grains', raw`$$27(4618.8) \approx 124{,}708$$ To the nearest hundred that is 124,700.`)),
  ],
  team: [
    p('sequences', raw`What is the sum of the next three numbers in this sequence? $$1, 1, 2, 4, 7, 11, \ldots$$`, number('67'), steps(
      'Find the pattern', raw`It goes up by 0, 1, 2, 3, 4. Next it goes up by 5, 6 and 7.`,
      'Find the next three', raw`16, 22 and 29`,
      'Add', raw`$$16 + 22 + 29 = 67$$`)),
    p('counting', raw`Find the sum of the coefficients in the expansion of $(2a - 3b + 5c)^2$.`, number('16'), steps(
      'Put in 1 for each letter', raw`That leaves only the coefficients, added up: $$(2 - 3 + 5)^2 = 16$$`)),
    p('polynomials', raw`Find the sum of the positive zeroes for $f(x)$, if $f(x) = x^4 - 6x^3 + 11x^2 - 6x$.`, number('6'), steps(
      'Take out x', raw`$$x(x^3 - 6x^2 + 11x - 6)$$`,
      'Factor', raw`$$x(x - 1)(x - 2)(x - 3)$$`,
      'Add the positive ones', raw`$$1 + 2 + 3 = 6$$`)),
    p('sequences', raw`Find the sum of the positive integers less than 1000 which are multiples of 13.`, number('38038'), steps(
      'Count them', raw`$1000 \div 13$ is a little more than 76, so there are 76.`,
      'Add', raw`$$13 \cdot \frac{76(77)}{2} = 13(2926) = 38038$$`)),
    p('counting', raw`What is the value of the constant term in the expansion of $\left(x - \frac{1}{x^3}\right)^8$?`, number('28'), steps(
      'Find which term', raw`With $k$ of the second part, the power of $x$ is $(8 - k) - 3k$. It is 0 when $k = 2$.`,
      'Find it', raw`$$\binom82(-1)^2 = 28$$`)),
    p('counting', raw`A large van sits two in the front seats (one being the driver), 3 in the next row behind the front two, and four in the way back. How many seating arrangements can be made for an autumn scenic drive by 8 students if only three can drive and both front seats are occupied?`, number('105840', { units: ['arrangements'] }), steps(
      'Fill the front', raw`3 choices for the driver, and 7 for the other front seat: 21`,
      'Seat the others', raw`The other 6 pick from 7 seats: $$7 \cdot 6 \cdot 5 \cdot 4 \cdot 3 \cdot 2 = 5040$$`,
      'Multiply', raw`$$21(5040) = 105840$$`)),
    p('sequences', raw`Find the least value of $N$ so that $$17 + 34 + 51 + \cdots + N > 1{,}000{,}000$$`, number('5831'), steps(
      'Take out the 17', raw`With $n$ terms: $$17 \cdot \frac{n(n + 1)}{2} > 1{,}000{,}000$$ $$n(n + 1) > 117{,}647.06$$`,
      'Find n', raw`$342(343) = 117{,}306$ is too small. $343(344) = 117{,}992$ is enough.`,
      'Find N', raw`$$17(343) = 5831$$`)),
    p('areas', raw`The figure is a diagram of a 1 mile track in a figure-eight layout. The track was constructed using 240° arcs of circles of identical radii. The circular arcs were placed in opposition (opening towards each other) and connected with line segments meeting the edge of the arcs as tangents. Find the area inside the two lobes of the track in square feet rounded to the nearest 100 ft².`, number('910700', { units: ['square feet', 'sq ft', 'ft^2'] }), steps(
      'Find the lengths', raw`The missing part of each circle is 120°. Half of it is 60°, so each tangent from the middle point is $r\sqrt3$ long. Each arc is $\frac23(2\pi r) = \frac43\pi r$.`,
      'Find the radius', raw`There are 2 arcs and 4 tangents, and a mile is 5280 feet: $$\tfrac83\pi r + 4\sqrt3r = 5280$$ $$r \approx 344.967$$`,
      'Find the area of a lobe', raw`It is a 240° sector and two right triangles with legs $r$ and $r\sqrt3$: $$\tfrac23\pi r^2 + r^2\sqrt3$$`,
      'Find both', raw`$$2r^2\left(\tfrac23\pi + \sqrt3\right) \approx 910{,}714$$ To the nearest 100 that is 910,700.`), { figure: 'o2-2015-t8' }),
    p('polynomials', raw`The polynomial $p(x) = x^3 - 4x^2 + 5x - 1.9$ has roots $a$, $b$, and $c$. Find the area of a triangle with side lengths of $a$, $b$, and $c$.`, expression('√5/5'), steps(
      'Use Heron’s formula', raw`The roots add to 4, so half the perimeter is $s = 2$: $$\sqrt{2(2 - a)(2 - b)(2 - c)}$$`,
      'See the polynomial', raw`$(2 - a)(2 - b)(2 - c)$ is $p(2)$: $$8 - 16 + 10 - 1.9 = 0.1$$`,
      'Find the area', raw`$$\sqrt{2(0.1)} = \sqrt{\tfrac15} = \frac{\sqrt5}{5} \approx 0.4472$$`)),
  ],
});
