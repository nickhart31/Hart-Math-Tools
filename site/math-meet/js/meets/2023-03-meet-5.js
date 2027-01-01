// March 2023, Meet 5. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
// Small additions to the PDF's wording, so that each question has one answer:
//   Algebraic Fractions 5 points: p, q, r and s are rational. Conics 5 points: the roots are simplified.
//   Team question 4: m is positive, since all seven numbers could have the opposite sign.
import { raw, number, decimal, expression, equation } from './helpers.js';

export default {
  id: '2023-03',
  meet: 5,
  date: 'March 2023',
  rounds: {
    'algebraic-fractions': {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`If $$\frac{x - 5}{x - 2} + \frac{x - 6}{x - 4} + \frac{x - 7}{x^2 - 6x + 8}$$ $$= \frac{ax^2 + bx + c}{x^2 - 6x + 8}$$ find the value of $a + b + c$.`,
          answer: number('11'),
          steps: [
            { title: 'Use the common denominator', body: raw`$x^2 - 6x + 8 = (x - 2)(x - 4)$, so the top is $$(x - 5)(x - 4) + (x - 6)(x - 2)$$ $$+ (x - 7)$$` },
            { title: 'Multiply out and combine', body: raw`$$x^2 - 9x + 20 + x^2 - 8x + 12$$ $$+ x - 7$$ $$= 2x^2 - 16x + 25$$` },
            { title: 'Add', body: raw`$$2 - 16 + 25 = 11$$` },
          ],
        },
        {
          points: 4,
          text: raw`Find the value of $CD$, given that $$\frac{C}{x - 2} + \frac{D}{x + 1} = \frac{6x}{x^2 - x - 2}$$`,
          answer: number('8'),
          steps: [
            { title: 'Clear the fractions', body: raw`$x^2 - x - 2 = (x - 2)(x + 1)$: $$C(x + 1) + D(x - 2) = 6x$$` },
            { title: 'Pick easy values of x', body: raw`At $x = 2$, $3C = 12$, so $C = 4$. At $x = -1$, $-3D = -6$, so $D = 2$.` },
            { title: 'Multiply', body: raw`$$CD = 4 \cdot 2 = 8$$` },
          ],
        },
        {
          points: 5,
          review: {
            kind: 'wording',
            pdf: raw`It does not say what kind of numbers $p$, $q$, $r$ and $s$ are.`,
            app: raw`The question says that they are rational.`,
            why: raw`If roots were allowed, many other sets of numbers would work. The answer is the same as the sheet.`,
          },
          text: raw`The fraction $$\frac{30}{\sqrt3 + \sqrt5 + \sqrt8}$$ can be written as $$p\sqrt3 + q\sqrt5 + r\sqrt8 + s\sqrt{30}$$ where $p$, $q$, $r$ and $s$ are rational. Find the value of $p + q + r + s$.`,
          answer: number('6'),
          steps: [
            { title: 'Multiply by a conjugate', body: raw`Multiply the top and bottom by $\sqrt3 + \sqrt5 - \sqrt8$. The bottom becomes $$(\sqrt3 + \sqrt5)^2 - 8$$ $$= 8 + 2\sqrt{15} - 8 = 2\sqrt{15}$$` },
            { title: 'Simplify the number in front', body: raw`$$\frac{30}{2\sqrt{15}} = \frac{15}{\sqrt{15}} = \sqrt{15}$$` },
            { title: 'Multiply', body: raw`$$\sqrt{15}(\sqrt3 + \sqrt5 - \sqrt8)$$ $$= 3\sqrt5 + 5\sqrt3 - 2\sqrt{30}$$` },
            { title: 'Add', body: raw`There is no $\sqrt8$, so $r = 0$: $$5 + 3 + 0 - 2 = 6$$` },
          ],
        },
      ],
    },
    'trig-identities': {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`If $\tan x = \frac52$, find the value of $58\sin x\cos x$.`,
          answer: number('20'),
          steps: [
            { title: 'Draw a right triangle', body: raw`The opposite side is 5 and the adjacent side is 2, so the hypotenuse is $\sqrt{25 + 4} = \sqrt{29}$.` },
            { title: 'Multiply', body: raw`$$58 \cdot \frac{5}{\sqrt{29}} \cdot \frac{2}{\sqrt{29}} = 58 \cdot \frac{10}{29} = 20$$ In the other quadrant both are negative, so the product is the same.` },
          ],
        },
        {
          points: 4,
          text: raw`Find the least possible positive value for $A$, in degrees, that will satisfy the following equation: $$10\sin^2(3A) + 9\cos(3A) - 12 = 0$$`,
          answer: number('20', { units: ['degrees', '°'] }),
          steps: [
            { title: 'Change sine to cosine', body: raw`$\sin^2(3A) = 1 - \cos^2(3A)$. Let $c = \cos(3A)$: $$10 - 10c^2 + 9c - 12 = 0$$ $$10c^2 - 9c + 2 = 0$$` },
            { title: 'Factor', body: raw`$$(2c - 1)(5c - 2) = 0$$ $$c = \tfrac12 \text{ or } \tfrac25$$` },
            { title: 'Pick the smaller angle', body: raw`Cosine goes down from 1 as the angle grows from 0°, so it reaches $\frac12$ first: $$3A = 60°$$ $$A = 20°$$` },
          ],
        },
        {
          points: 5,
          text: raw`Find the sum of all values of $x$ from 0° to 360° which satisfy the following equation: $$4\cot x\sin^2 x\cos 2x = 0.5$$`,
          answer: number('1260', { units: ['degrees', '°'] }),
          steps: [
            { title: 'Simplify', body: raw`$\cot x\sin^2 x = \cos x\sin x$: $$4\sin x\cos x\cos 2x$$ $$= 2\sin 2x\cos 2x = \sin 4x$$` },
            { title: 'Solve for 4x', body: raw`$\sin 4x = 0.5$ when $4x$ is 30° or 150°, plus any number of full turns.` },
            { title: 'List x', body: raw`$x$ is 7.5° or 37.5°, and it repeats every 90°: $$7.5,\ 97.5,\ 187.5,\ 277.5$$ $$37.5,\ 127.5,\ 217.5,\ 307.5$$` },
            { title: 'Add', body: raw`$$570 + 690 = 1260$$` },
          ],
        },
      ],
    },
    circles: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`A sphere is inscribed in a cube. The surface area of the cube is 150 cm². Find the surface area of the sphere.`,
          answer: expression('25π', { units: ['cm^2', 'square cm', 'square centimeters'] }),
          steps: [
            { title: 'Find the side of the cube', body: raw`$$6s^2 = 150$$ $$s = 5$$` },
            { title: 'Find the radius', body: raw`The sphere touches opposite faces, so its diameter is 5 and its radius is $\frac52$.` },
            { title: 'Find the surface area', body: raw`$$4\pi\left(\tfrac52\right)^2 = 25\pi$$` },
          ],
        },
        {
          points: 4,
          text: raw`A chord of a circle has length 14 units and is 24 units from the circle's center. What is the distance from the center of this circle to a chord 30 units long?`,
          answer: number('20', { units: ['units'] }),
          steps: [
            { title: 'Find the radius', body: raw`The distance to a chord meets it at its middle, at a right angle. Half of 14 is 7: $$r = \sqrt{24^2 + 7^2} = 25$$` },
            { title: 'Use the other chord', body: raw`Half of 30 is 15: $$\sqrt{25^2 - 15^2} = \sqrt{400} = 20$$` },
          ],
        },
        {
          points: 5,
          text: raw`Circles $A$ and $B$ are on the surface of a sphere. The center of circle $A$ is 1 cm from the outer surface of the sphere and has an area of $49\pi$ cm². Circle $B$ has an area of $400\pi$ cm². How much closer to the center of the sphere is circle $B$ than circle $A$?`,
          answer: number('9', { units: ['cm', 'centimeters'] }),
          steps: [
            { title: 'Find the sphere’s radius', body: raw`Circle $A$ has radius 7. If its center is $x$ from the sphere's center, the sphere's radius is $x + 1$: $$x^2 + 7^2 = (x + 1)^2$$ $$49 = 2x + 1$$ $$x = 24$$ So the radius is 25.` },
            { title: 'Find the distance to circle B', body: raw`Circle $B$ has radius 20: $$\sqrt{25^2 - 20^2} = 15$$` },
            { title: 'Subtract', body: raw`$$24 - 15 = 9 \text{ cm}$$` },
          ],
        },
      ],
    },
    conics: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Find the length of the radius of the circle whose equation is $$x^2 + y^2 - 16x + 18y + 49 = 0$$`,
          answer: expression('4√6'),
          steps: [
            { title: 'Complete the squares', body: raw`$$(x - 8)^2 + (y + 9)^2$$ $$= -49 + 64 + 81 = 96$$` },
            { title: 'Take the root', body: raw`$$r = \sqrt{96} = \sqrt{16 \cdot 6} = 4\sqrt6$$` },
          ],
        },
        {
          points: 4,
          text: raw`Find the equation of the hyperbola whose eccentricity is $\frac{\sqrt5}{2}$ and whose foci are $(-3 + 2\sqrt5, 6)$ and $(-3 - 2\sqrt5, 6)$.`,
          answer: equation('(x + 3)²/16 - (y - 6)²/4 = 1'),
          steps: [
            { title: 'Find the center and c', body: raw`The center is halfway between the foci: $(-3, 6)$. Each focus is $c = 2\sqrt5$ away, to the left and right.` },
            { title: 'Use the eccentricity', body: raw`$$\frac ca = \frac{2\sqrt5}{a} = \frac{\sqrt5}{2}$$ $$a = 4$$` },
            { title: 'Find b', body: raw`$$b^2 = c^2 - a^2 = 20 - 16 = 4$$` },
            { title: 'Write the equation', body: raw`It opens left and right, so the $x$ part is positive: $$\frac{(x + 3)^2}{16} - \frac{(y - 6)^2}{4} = 1$$` },
          ],
        },
        {
          points: 5,
          review: {
            kind: 'wording',
            pdf: raw`The lengths are $a\sqrt b$ and $c\sqrt d$, with nothing about simplifying.`,
            app: raw`The question says in simplest radical form.`,
            why: raw`The sum changes if a root is not simplified. The answer, 23, is the same as the sheet.`,
          },
          text: raw`In simplest radical form, the lengths of the major and minor axes of the ellipse $$5x^2 + 6y^2 + 100x - 72y + 446 = 0$$ are $a\sqrt b$ and $c\sqrt d$. Find the value of $a + b + c + d$.`,
          answer: number('23'),
          steps: [
            { title: 'Complete the squares', body: raw`$$5(x + 10)^2 + 6(y - 6)^2$$ $$= -446 + 500 + 216 = 270$$` },
            { title: 'Divide by 270', body: raw`$$\frac{(x + 10)^2}{54} + \frac{(y - 6)^2}{45} = 1$$` },
            { title: 'Find the axes', body: raw`$$2\sqrt{54} = 6\sqrt6$$ $$2\sqrt{45} = 6\sqrt5$$` },
            { title: 'Add', body: raw`$$6 + 6 + 6 + 5 = 23$$` },
          ],
        },
      ],
    },
    statistics: {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`Find the interquartile range of the following set of numbers: 19, 20, 20, 22, 25, 26, 28, 30, 30, 34, 35, 38, 39, 41, 41, 43, 48, 50, 51`,
          answer: number('16', { also: ['15.5'] }),
          steps: [
            { title: 'Find the median', body: raw`There are 19 numbers, so the 10th is the median: 34.` },
            { title: 'Find the quartiles', body: raw`The 9 numbers below 34 have the middle number $Q_1 = 25$. The 9 numbers above it have the middle number $Q_3 = 41$.` },
            { title: 'Subtract', body: raw`$$41 - 25 = 16$$ If you count 34 in both halves, $Q_1$ is 25.5 and the answer is 15.5. The meet took both.` },
          ],
        },
        {
          points: 4,
          text: raw`Find the sum of all possible values of $x$, such that the mean of 77, 137, and $x$ is one more than their median.`,
          answer: number('651/2'),
          steps: [
            { title: 'Write the mean', body: raw`$$\frac{214 + x}{3}$$ The median could be 77, 137 or $x$.` },
            { title: 'If the median is 77', body: raw`$214 + x = 3(78)$ gives $x = 20$. It is below 77, so it works.` },
            { title: 'If the median is 137', body: raw`$214 + x = 3(138)$ gives $x = 200$. It is above 137, so it works.` },
            { title: 'If the median is x', body: raw`$214 + x = 3(x + 1)$ gives $x = 105.5$. It is between 77 and 137, so it works.` },
            { title: 'Add', body: raw`$$20 + 200 + 105.5 = 325.5$$` },
          ],
        },
        {
          points: 5,
          text: raw`The fraction $\frac ab$ with $a$ and $b$ relatively prime has the following properties: when 4 is added to the numerator and 3 is subtracted from the denominator, the result is $\frac{39}{5}$. Also, when 3 is subtracted from the numerator and 4 is added to the denominator, the result is $\frac83$. Find $a + b$.`,
          answer: number('43'),
          steps: [
            { title: 'Write two equations', body: raw`$$\frac{a + 4}{b - 3} = \frac{39}{5} \qquad \frac{a - 3}{b + 4} = \frac83$$` },
            { title: 'Cross multiply', body: raw`$$5a - 39b = -137$$ $$3a - 8b = 41$$` },
            { title: 'Remove a', body: raw`Take 3 times the first minus 5 times the second: $$-77b = -616$$ $$b = 8$$` },
            { title: 'Find a', body: raw`$$3a = 41 + 64 = 105$$ $$a = 35$$` },
            { title: 'Add', body: raw`$$35 + 8 = 43$$` },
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
          text: raw`What is the circumference of the circle with equation $$x^2 + y^2 - 10x + 4y - 16 = 0$$`,
          answer: expression('6π√5'),
          steps: [
            { title: 'Complete the squares', body: raw`$$(x - 5)^2 + (y + 2)^2$$ $$= 16 + 25 + 4 = 45$$` },
            { title: 'Find the circumference', body: raw`The radius is $\sqrt{45} = 3\sqrt5$: $$2\pi(3\sqrt5) = 6\pi\sqrt5 \approx 42.1489$$` },
          ],
        },
        {
          points: 3,
          category: 'trig-identities',
          text: raw`If $\sin A = \frac{2x}{3}$, $x > 0$, and $\tan A < 0$, what is $\cos A$ in terms of $x$?`,
          answer: expression('-√(9 - 4x²)/3', { help: 'Type a square root like sqrt(x + 5) and a power like x^2.' }),
          steps: [
            { title: 'Find the sign', body: raw`Sine is positive and tangent is negative, so $A$ is in the second quadrant. Cosine is negative there.` },
            { title: 'Find the size', body: raw`$\cos^2 A = 1 - \sin^2 A$: $$1 - \frac{4x^2}{9} = \frac{9 - 4x^2}{9}$$` },
            { title: 'Take the negative root', body: raw`$$\cos A = -\frac{\sqrt{9 - 4x^2}}{3}$$` },
          ],
        },
        {
          points: 3,
          category: 'statistics',
          text: raw`Find the sum of quartile 1, quartile 2, quartile 3, mean and mode for the following basketball scores during a certain season. 39, 20, 42, 36, 54, 31, 37, 22, 36, 60, 17, 58, 73, 29, 32, 28, 35, 42, 56, 23, 71, 63, 38, 42.`,
          answer: number('411/2'),
          steps: [
            { title: 'Put them in order', body: raw`17, 20, 22, 23, 28, 29, 31, 32, 35, 36, 36, 37, 38, 39, 42, 42, 42, 54, 56, 58, 60, 63, 71, 73` },
            { title: 'Find the quartiles', body: raw`There are 24 numbers. $$Q_2 = \frac{37 + 38}{2} = 37.5$$ $$Q_1 = \frac{29 + 31}{2} = 30$$ $$Q_3 = \frac{54 + 56}{2} = 55$$` },
            { title: 'Find the mean and mode', body: raw`The mean is $984 \div 24 = 41$. The mode is 42.` },
            { title: 'Add', body: raw`$$30 + 37.5 + 55 + 41 + 42$$ $$= 205.5$$` },
          ],
        },
        {
          points: 4,
          review: {
            kind: 'wording',
            pdf: raw`It says that the seven numbers are relatively prime.`,
            app: raw`The question also says that $m$ is greater than 0.`,
            why: raw`All seven numbers could have the opposite sign, which gives 47. The sheet has −47.`,
          },
          category: 'algebraic-fractions',
          text: raw`If $$\frac{x + 3}{6x^2 - 11x - 10} - \frac{2x + 1}{8x^2 - 26x + 15}$$ $$+ \frac{3x + 4}{12x^2 - x - 6}$$ $$= \frac{ax^2 + bx + c}{mx^3 + nx^2 + px + q}$$ find the value of $$a + b + c + m + n + p + q$$ where $a$, $b$, $c$, $m$, $n$, $p$ and $q$ have no common factor and $m > 0$.`,
          answer: number('-47'),
          steps: [
            { title: 'Factor the denominators', body: raw`They are $(2x - 5)(3x + 2)$, $(2x - 5)(4x - 3)$ and $(3x + 2)(4x - 3)$. The common one has all three factors.` },
            { title: 'Write each top', body: raw`$$(x + 3)(4x - 3) = 4x^2 + 9x - 9$$ $$(2x + 1)(3x + 2) = 6x^2 + 7x + 2$$ $$(3x + 4)(2x - 5) = 6x^2 - 7x - 20$$` },
            { title: 'Combine the tops', body: raw`The first, minus the second, plus the third: $$4x^2 - 5x - 31$$` },
            { title: 'Multiply out the bottom', body: raw`$$24x^3 - 62x^2 - 7x + 30$$` },
            { title: 'Add', body: raw`$$(4 - 5 - 31) + (24 - 62 - 7 + 30)$$ $$= -32 - 15 = -47$$` },
          ],
        },
        {
          points: 4,
          category: 'conics',
          text: raw`A square centered at the origin has its vertices on the $x$ and $y$ axes. The graph of the function $f(x) = ax^2 - 4$, where $a > 0$, passes through three of the vertices of the square. Find $a$.`,
          answer: number('1/4'),
          steps: [
            { title: 'Find the bottom vertex', body: raw`$f(0) = -4$, so the graph passes through $(0, -4)$. The square's other vertices are then $(4, 0)$, $(-4, 0)$ and $(0, 4)$.` },
            { title: 'Use another vertex', body: raw`The parabola opens up, so it goes through $(4, 0)$ and $(-4, 0)$: $$16a - 4 = 0$$ $$a = \tfrac14$$` },
          ],
        },
        {
          points: 4,
          category: 'circles',
          text: raw`An "around the lake" trail begins at a trailhead labeled $P$ and goes directly toward the center of a circular lake. When it reaches the lake at a point $A$, it proceeds clockwise around the lake to a point $B$. At point $B$ it leaves the shore and goes directly back to $P$. If segment $BP$ has length of 800 feet and is tangent to the lake trail at $B$ and $\angle BPA$ measures 30 degrees, find the length of the trail rounded to the nearest foot.`,
          figure: 'lake-trail',
          answer: number('3680', { units: ['feet', 'ft'] }),
          steps: [
            { title: 'Draw the radius to B', body: raw`Let $O$ be the center. A radius meets a tangent at a right angle, so triangle $PBO$ is a 30-60-90 triangle: $$OB = \frac{800}{\sqrt3} \approx 461.88$$`, figure: 'lake-trail-solved' },
            { title: 'Find PA', body: raw`$PO$ is twice $OB$, and $OA$ is one of those radii. So $PA$ is also 461.88.` },
            { title: 'Find the walk around the lake', body: raw`Angle $AOB$ is 60°, and the trail goes the long way around: $360 - 60 = 300°$. $$\frac{300}{360} \cdot 2\pi(461.88) \approx 2418.40$$` },
            { title: 'Add', body: raw`$$461.88 + 2418.40 + 800 = 3680.28$$ To the nearest foot, that is **3680**.` },
          ],
        },
        {
          points: 5,
          category: 'circles',
          text: raw`There are two sizes of coinage in country X, big and little coins. If a big coin is placed flat on a table, it takes 9 little coins to encircle it. Each little coin is tangent to the big coin and each little coin is tangent to two other little coins. Find the ratio of the diameter of a little coin to the diameter of a big coin. Give exact answer or round to 4 decimal places.`,
          answer: { ...decimal('0.519803364581'), help: 'Type a decimal, like 3.1416.' },
          steps: [
            { title: 'Draw a right triangle', body: raw`Nine coins go around, so the centers of two neighbors are 40° apart. Half of that is 20°. Let the little radius be 1 and the big radius be $x$.`, figure: 'nine-coins' },
            { title: 'Use sine', body: raw`$$\sin 20° = \frac{1}{x + 1}$$ $$x = \frac{1}{\sin 20°} - 1 = \frac{1 - \sin 20°}{\sin 20°}$$` },
            { title: 'Write the ratio', body: raw`Little to big is $\frac1x$: $$\frac{\sin 20°}{1 - \sin 20°} \approx 0.5198$$` },
          ],
        },
        {
          points: 5,
          category: 'circles',
          text: raw`A portable waterbed is made using six 30-inch tubes attached side by side and two head tubes attached at the side of these. One of the head tubes is 20 inches long and the other 15 inches long. At the ends of each of these tubes, which have a 5-inch radii, hemispheres which have 5 inch radii are attached. If 7.48 gal of water will fill 1 cubic foot, how many gallons of water are needed to fill the waterbed?`,
          answer: decimal('91.2267843573', 4, { units: ['gallons', 'gal'] }),
          steps: [
            { title: 'Find the tubes', body: raw`The tubes have one radius, so put them end to end: $6(30) + 20 + 15 = 215$ inches. $$\pi(5^2)(215) = 5375\pi$$` },
            { title: 'Find the ends', body: raw`Each of the 8 tubes has two hemispheres, which make one sphere: $$8 \cdot \tfrac43\pi(5^3) = \frac{4000\pi}{3}$$` },
            { title: 'Add', body: raw`$$5375\pi + \frac{4000\pi}{3} = \frac{20125\pi}{3} \text{ in}^3$$` },
            { title: 'Change to gallons', body: raw`A cubic foot is $12^3 = 1728$ cubic inches: $$\frac{20125\pi}{3} \cdot \frac{7.48}{1728} \approx 91.2268$$` },
          ],
        },
        {
          points: 5,
          category: 'trig-identities',
          text: raw`$\sin 3x + \cos 3x$ can be transformed into $$a\sin x + b\cos x$$ $$+ c\sin^3 x + d\cos^3 x$$ Find the value of $a^2 + b^2 + c^2 + d^2$.`,
          answer: number('50'),
          steps: [
            { title: 'Expand sin 3x', body: raw`$$\sin(2x + x)$$ $$= 2\sin x\cos^2 x + (1 - 2\sin^2 x)\sin x$$ $$= 3\sin x - 4\sin^3 x$$` },
            { title: 'Expand cos 3x', body: raw`$$\cos(2x + x)$$ $$= (2\cos^2 x - 1)\cos x - 2\sin^2 x\cos x$$ $$= 4\cos^3 x - 3\cos x$$` },
            { title: 'Square and add', body: raw`$a = 3$, $b = -3$, $c = -4$ and $d = 4$: $$9 + 9 + 16 + 16 = 50$$` },
          ],
        },
      ],
    },
  },
};
