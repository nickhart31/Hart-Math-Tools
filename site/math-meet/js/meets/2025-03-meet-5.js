// March 2025, Meet 5. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
import { raw, number, decimal, expression, pair, values, trig, equation } from './helpers.js';

export default {
  id: '2025-03',
  meet: 5,
  date: 'March 2025',
  rounds: {
    'algebraic-fractions': {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Find all values of $x$, such that $$\frac{1}{x - 6} + \frac{2}{x - 4} = \frac{11}{x^2 - 10x + 24}$$`,
          answer: number('9'),
          steps: [
            { title: 'Clear the fractions', body: raw`$x^2 - 10x + 24$ is $(x - 6)(x - 4)$: $$(x - 4) + 2(x - 6) = 11$$` },
            { title: 'Solve', body: raw`$$3x - 16 = 11$$ $$x = 9$$` },
            { title: 'Check', body: raw`$$\tfrac13 + \tfrac25 = \tfrac{11}{15}$$ and $81 - 90 + 24 = 15$.` },
          ],
        },
        {
          points: 4,
          text: raw`$$\frac{9 - x^2}{2x^2 - x - 15}$$ divided by $$\frac{2x^2 + 9x + 9}{2x^2 - 7x - 15}$$ gives a result of $\frac{a - x}{bx + c}$. Find the value of $(a + b + c)$.`,
          answer: number('12'),
          steps: [
            { title: 'Flip and multiply', body: raw`Factor everything: $$\frac{-(x - 3)(x + 3)}{(2x + 5)(x - 3)} \cdot \frac{(2x + 3)(x - 5)}{(2x + 3)(x + 3)}$$` },
            { title: 'Cancel', body: raw`$$\frac{-(x - 5)}{2x + 5} = \frac{5 - x}{2x + 5}$$` },
            { title: 'Add', body: raw`$a = 5$, $b = 2$ and $c = 5$: $$5 + 2 + 5 = 12$$` },
          ],
        },
        {
          points: 5,
          text: raw`Solve: $$\frac{5}{x + 2} - \frac{1}{x - 2} = \frac{1}{x - 1}$$`,
          answer: values('4', '4/3'),
          steps: [
            { title: 'Clear the fractions', body: raw`$$5(x - 2)(x - 1) - (x + 2)(x - 1)$$ $$= (x + 2)(x - 2)$$` },
            { title: 'Multiply out', body: raw`$$5x^2 - 15x + 10 - x^2 - x + 2$$ $$= x^2 - 4$$ $$3x^2 - 16x + 16 = 0$$` },
            { title: 'Factor', body: raw`$$(3x - 4)(x - 4) = 0$$ $$x = 4 \text{ or } \tfrac43$$ Neither one makes a denominator 0.` },
          ],
        },
      ],
    },
    'trig-identities': {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`$\tan\theta = \frac34$. Find $\sec\theta$, if $0° < \theta < 90°$.`,
          answer: number('5/4'),
          steps: [
            { title: 'Draw a right triangle', body: raw`The opposite side is 3 and the adjacent side is 4, so the hypotenuse is 5.` },
            { title: 'Write secant', body: raw`Secant is hypotenuse over adjacent: $$\sec\theta = \frac54$$` },
          ],
        },
        {
          points: 4,
          text: raw`Evaluate: $$\sin^2 15° + \sin^2 30° + \sin^2 45°$$ $$+ \sin^2 60° + \sin^2 75°$$`,
          answer: number('5/2'),
          steps: [
            { title: 'Pair the angles that add to 90°', body: raw`$\sin 75° = \cos 15°$ and $\sin 60° = \cos 30°$. Since $\sin^2 + \cos^2 = 1$, each pair makes 1.` },
            { title: 'Find the middle one', body: raw`$$\sin^2 45° = \left(\frac{\sqrt2}{2}\right)^2 = \frac12$$` },
            { title: 'Add', body: raw`$$1 + 1 + \tfrac12 = 2\tfrac12$$` },
          ],
        },
        {
          points: 5,
          text: raw`Express $$\frac{\sin(A + B) - \sin(A - B)}{\cos(A + B) - \cos(A - B)}$$ as a single trig function with no fractions.`,
          answer: trig('-cot A', 'trig without fractions'),
          steps: [
            { title: 'Expand the top', body: raw`The $\sin A\cos B$ parts cancel, and the others double: $$2\cos A\sin B$$` },
            { title: 'Expand the bottom', body: raw`The $\cos A\cos B$ parts cancel: $$-2\sin A\sin B$$` },
            { title: 'Divide', body: raw`$$\frac{2\cos A\sin B}{-2\sin A\sin B} = -\cot A$$` },
          ],
        },
      ],
    },
    circles: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`In the figure, the circle has chords $MD$ and $PN$ intersecting at $Q$. If $MQ = 15$, $QP = 10$ and $QN = QD + 7$, find the length of $\overline{MD}$.`,
          figure: 'crossing-chords',
          answer: number('29'),
          steps: [
            { title: 'Use the two chords', body: raw`When chords cross, the products of their parts are equal. Let $QD = x$: $$15x = 10(x + 7)$$` },
            { title: 'Solve', body: raw`$$5x = 70$$ $$x = 14$$` },
            { title: 'Add the parts', body: raw`$$MD = 15 + 14 = 29$$` },
          ],
        },
        {
          points: 4,
          text: raw`Given that $PS = 16$, $TR = 8$, $RQ = 12$ and $QT = 10$, find the length $PT$ in the circle.`,
          figure: 'chord-triangles',
          answer: number('40/3'),
          steps: [
            { title: 'Find similar triangles', body: raw`Angles $P$ and $Q$ are inscribed in the same arc $SR$, so they are equal. The angles at $T$ are equal too. So triangle $PTS$ is similar to triangle $QTR$.` },
            { title: 'Write a proportion', body: raw`$$\frac{PT}{QT} = \frac{PS}{QR}$$ $$\frac{PT}{10} = \frac{16}{12}$$` },
            { title: 'Solve', body: raw`$$PT = \frac{160}{12} = \frac{40}{3} = 13\tfrac13$$` },
          ],
        },
        {
          points: 5,
          text: raw`Three spheres are placed on a level table, each tangent to the other two. A fourth sphere is placed on top to make a pyramid of spheres. If each sphere has a 6-inch radius, how tall is the pyramid?`,
          answer: expression('12 + 4√6', { units: ['inches', 'in'] }),
          steps: [
            { title: 'Join the centers', body: raw`The four centers make a pyramid with every edge $6 + 6 = 12$.` },
            { title: 'Find the middle of the base', body: raw`From a corner of an equilateral triangle with side 12 to its middle is $$\frac{12}{\sqrt3} = 4\sqrt3$$` },
            { title: 'Find the height between centers', body: raw`An edge of 12 is the hypotenuse: $$\sqrt{12^2 - (4\sqrt3)^2}$$ $$= \sqrt{144 - 48} = 4\sqrt6$$` },
            { title: 'Add the top and bottom', body: raw`There is one more radius below the base and one above the top center: $$6 + 4\sqrt6 + 6 = 12 + 4\sqrt6$$ That is about 21.798 inches.` },
          ],
        },
      ],
    },
    conics: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`What is the closest distance the circle $$x^2 + y^2 + 10x - 4y - 7 = 0$$ comes to the origin?`,
          answer: expression('6 - √29'),
          steps: [
            { title: 'Complete the squares', body: raw`$$(x + 5)^2 + (y - 2)^2$$ $$= 7 + 25 + 4 = 36$$ The center is $(-5, 2)$ and the radius is 6.` },
            { title: 'Find the distance to the center', body: raw`$$\sqrt{25 + 4} = \sqrt{29}$$ That is less than 6, so the origin is inside the circle.` },
            { title: 'Subtract from the radius', body: raw`$$6 - \sqrt{29} \approx 0.6148$$` },
          ],
        },
        {
          points: 4,
          text: raw`Find the center of the conic section given by $$3x^2 - 2y^2 + 18x + 20y - 41 = 0$$`,
          answer: pair('-3', '5'),
          steps: [
            { title: 'Group the letters', body: raw`$$3(x^2 + 6x) - 2(y^2 - 10y) = 41$$` },
            { title: 'Complete the squares', body: raw`$$3(x + 3)^2 - 2(y - 5)^2$$ $$= 41 + 27 - 50 = 18$$` },
            { title: 'Read the center', body: raw`The center is $(-3, 5)$.` },
          ],
        },
        {
          points: 5,
          text: raw`Find the equation in standard form, $Ax + By = C$ (where $A$ is positive), of the tangent line to the circle $$x^2 + y^2 - 12x + 8y + 7 = 0$$ at the point $(3, 2)$.`,
          answer: equation('x - 2y = -1', 'standard'),
          steps: [
            { title: 'Find the center', body: raw`$$(x - 6)^2 + (y + 4)^2 = 45$$ The center is $(6, -4)$.` },
            { title: 'Find the slope of the radius', body: raw`From $(6, -4)$ to $(3, 2)$: $$\frac{2 - (-4)}{3 - 6} = -2$$` },
            { title: 'Find the slope of the tangent', body: raw`It is perpendicular to the radius, so its slope is $\frac12$.` },
            { title: 'Write the line', body: raw`$$y - 2 = \tfrac12(x - 3)$$ $$2y - 4 = x - 3$$ $$x - 2y = -1$$` },
          ],
        },
      ],
    },
    statistics: {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`$a$, $b$, $c$ are positive integers such that $a < b < c$ and $abc = 100$. There are four such groups. Find the sum of the mean, median and mode of these 12 numbers.`,
          answer: number('16'),
          steps: [
            { title: 'List the groups', body: raw`$(1, 2, 50)$, $(1, 4, 25)$, $(1, 5, 20)$ and $(2, 5, 10)$` },
            { title: 'Put them in order', body: raw`1, 1, 1, 2, 2, 4, 5, 5, 10, 20, 25, 50` },
            { title: 'Find the three values', body: raw`The mean is $126 \div 12 = 10.5$. The median is halfway between 4 and 5, which is 4.5. The mode is 1.` },
            { title: 'Add', body: raw`$$10.5 + 4.5 + 1 = 16$$` },
          ],
        },
        {
          points: 4,
          text: raw`There are 7 positive integers which have a mean and median of 30. What is the largest possible number for these 7 integers?`,
          answer: number('117'),
          steps: [
            { title: 'Find the total', body: raw`$$7 \cdot 30 = 210$$` },
            { title: 'Make the others small', body: raw`The middle number is 30. The three below it can all be 1. The two just above it can be 30: $$1 + 1 + 1 + 30 + 30 + 30 = 93$$` },
            { title: 'Subtract', body: raw`$$210 - 93 = 117$$` },
          ],
        },
        {
          points: 5,
          text: raw`Michael was participating in a 100-meter dash. He wanted to compare his time with the other participants, so he created a stem-and-leaf plot to predict how he would do. $$\begin{array}{r|l} \text{Stem} & \text{Leaf} \\ \hline 1 & 7\ 9\ 9 \\ 2 & 3\ 5\ 7\ 8 \\ 3 & 1\ 1\ 2\ 5\ 6\ 9 \\ 5 & 3\ 7\ 7\ 7\ 8\ 9 \end{array}$$ What is the mean value, minus the median, plus the mode, minus the range of the data? In case you might not know: Stem 3 and Leaf 9 makes the number 39.`,
          answer: number('20'),
          steps: [
            { title: 'Find the mean', body: raw`There are 19 numbers, and they add to 703: $$703 \div 19 = 37$$` },
            { title: 'Find the median', body: raw`The 10th number is 32.` },
            { title: 'Find the mode and range', body: raw`57 comes up three times. The range is $59 - 17 = 42$.` },
            { title: 'Put them together', body: raw`$$37 - 32 + 57 - 42 = 20$$` },
          ],
        },
      ],
    },
    team: {
      calculators: true,
      problems: [
        {
          points: 3,
          category: 'conics',
          text: raw`Find the coordinates of the vertex of the graph of the conic whose equation is $$y = -3x^2 + 6x - 2$$`,
          answer: pair('1', '1'),
          steps: [
            { title: 'Find x', body: raw`$$x = -\frac{b}{2a} = -\frac{6}{2(-3)} = 1$$` },
            { title: 'Find y', body: raw`$$y = -3 + 6 - 2 = 1$$ The vertex is $(1, 1)$.` },
          ],
        },
        {
          points: 3,
          category: 'trig-identities',
          text: raw`Express $$\cot x\csc x\cos x + \sin x\sec x\tan x$$ as a single fraction in terms of only $\tan x$.`,
          answer: trig('(1 + tan⁴ x)/(tan² x)', 'fraction of tangents', { help: 'Type a power like tan^3 x. Put parentheses around the top, like (tan x + 5)/tan x.' }),
          steps: [
            { title: 'Simplify the first part', body: raw`$\csc x\cos x = \frac{\cos x}{\sin x} = \cot x$: $$\cot x \cdot \cot x = \cot^2 x$$` },
            { title: 'Simplify the second part', body: raw`$\sin x\sec x = \frac{\sin x}{\cos x} = \tan x$: $$\tan x \cdot \tan x = \tan^2 x$$` },
            { title: 'Write one fraction', body: raw`$$\frac{1}{\tan^2 x} + \tan^2 x = \frac{1 + \tan^4 x}{\tan^2 x}$$` },
          ],
        },
        {
          points: 3,
          category: 'statistics',
          text: raw`The mean of three numbers is 7 and their mode is 5. What is their range?`,
          answer: number('6'),
          steps: [
            { title: 'Find the numbers', body: raw`The mode is 5, so two of them are 5. The total is $3(7) = 21$, so the third is $21 - 10 = 11$.` },
            { title: 'Subtract', body: raw`$$11 - 5 = 6$$` },
          ],
        },
        {
          points: 4,
          category: 'algebraic-fractions',
          text: raw`Simplify: $$\frac{x - 5}{2x^2 - 13x + 20} + \frac{2x - 7}{x^2 - 5x + 4}$$ $$- \frac{3x^2 - 11x + 5}{2x^3 - 15x^2 + 33x - 20}$$`,
          answer: expression('(x - 7)/(x² - 5x + 4)', { form: 'fraction', help: 'Type a fraction with parentheses, like (x + 1)/(x^2 - 6).' }),
          steps: [
            { title: 'Factor the denominators', body: raw`They are $(2x - 5)(x - 4)$ and $(x - 4)(x - 1)$. The last one has all three factors.` },
            { title: 'Write each top', body: raw`$$(x - 5)(x - 1) = x^2 - 6x + 5$$ $$(2x - 7)(2x - 5) = 4x^2 - 24x + 35$$` },
            { title: 'Combine the tops', body: raw`Add those two and subtract $3x^2 - 11x + 5$: $$2x^2 - 19x + 35$$ $$= (2x - 5)(x - 7)$$` },
            { title: 'Cancel', body: raw`$2x - 5$ cancels: $$\frac{x - 7}{(x - 4)(x - 1)}$$` },
          ],
        },
        {
          points: 4,
          category: 'trig-identities',
          text: raw`Find the sum of all values of $x$ where $0° \le x < 300°$ that satisfy the equation $$2 = 16^{\sin^2 x}$$`,
          answer: number('390', { units: ['degrees', '°'] }),
          steps: [
            { title: 'Match the exponents', body: raw`$16^{1/4} = 2$, so $$\sin^2 x = \tfrac14$$ $$\sin x = \pm\tfrac12$$` },
            { title: 'Find the angles', body: raw`They are 30°, 150°, 210° and 330°. The last one is past 300°, so leave it out.` },
            { title: 'Add', body: raw`$$30 + 150 + 210 = 390$$` },
          ],
        },
        {
          points: 4,
          category: 'circles',
          text: raw`The centers of two circles with radii of 8 cm and 12 cm in a plane are 27 cm apart. How long is the common internal tangent of the two circles?`,
          answer: expression('√329', { units: ['cm'] }),
          steps: [
            { title: 'Slide the tangent', body: raw`A radius meets a tangent at a right angle. Slide the tangent segment so that it starts at the small center. It is now a leg of a right triangle. The other leg is $12 + 8 = 20$.`, figure: 'internal-tangent' },
            { title: 'Use the Pythagorean Theorem', body: raw`The hypotenuse joins the centers: $$\sqrt{27^2 - 20^2} = \sqrt{329} \approx 18.1384$$` },
          ],
        },
        {
          points: 5,
          category: 'circles',
          text: raw`Circles with 8 cm, 6 cm and 2 cm radii are internally tangent to two rays, that start at point $Z$. The tangent segment from the largest circle, through the point of tangency of the medium sized circle, to the point of tangency of the smallest circle is 48 cm long on both rays. Find the distance from the center of the smaller circle to the center of the medium sized circle.`,
          answer: expression('4√65', { units: ['cm'] }),
          steps: [
            { title: 'Compare the largest and smallest', body: raw`Draw a line from the smallest center, parallel to the ray. It makes a right triangle with legs 48 and $8 - 2 = 6$: $$\sqrt{48^2 + 6^2} = 6\sqrt{65}$$`, figure: 'three-in-rays' },
            { title: 'Compare the medium and smallest', body: raw`The same line makes a similar triangle. Its short leg is $6 - 2 = 4$.` },
            { title: 'Use the ratio', body: raw`It is $\frac46$ as big: $$\tfrac46 \cdot 6\sqrt{65} = 4\sqrt{65} \approx 32.2490$$` },
          ],
        },
        {
          points: 5,
          category: 'conics',
          text: raw`An elliptical oil tank has a major axis of 44 in. and a minor axis of 27 in. If the length of the tank is 5 ft, what is the volume of oil, in gallons, that will go into the tank? The elliptical bases are perpendicular to the ground and 0.004329 gal = 1 cubic in.`,
          answer: decimal('242.3511909255', 4, { units: ['gallons', 'gal'] }),
          steps: [
            { title: 'Find the area of the ellipse', body: raw`Use half of each axis: $$\pi(22)(13.5) = 297\pi$$` },
            { title: 'Find the volume', body: raw`5 feet is 60 inches: $$297\pi \cdot 60 \approx 55983.1811 \text{ in}^3$$` },
            { title: 'Change to gallons', body: raw`$$55983.1811 \cdot 0.004329 \approx 242.3512$$` },
          ],
        },
        {
          points: 5,
          category: 'conics',
          text: raw`The line $y = mx + 1$ intersects the ellipse $x^2 + 4y^2 = 1$ exactly once. Find the value of $m^2$.`,
          answer: number('3/4'),
          steps: [
            { title: 'Substitute', body: raw`$$x^2 + 4(mx + 1)^2 = 1$$ $$(4m^2 + 1)x^2 + 8mx + 3 = 0$$` },
            { title: 'Make the discriminant 0', body: raw`One meeting point means one solution: $$(8m)^2 - 4(4m^2 + 1)(3) = 0$$ $$16m^2 - 12 = 0$$` },
            { title: 'Solve', body: raw`$$m^2 = \tfrac{12}{16} = \tfrac34$$` },
          ],
        },
      ],
    },
  },
};
