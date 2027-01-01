// March 2024, Meet 5. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
// Small additions to the PDF's wording, so that each question has one answer:
//   Team question 6: S and T share no numbers. Team question 9: C and A are whole numbers, since
//   C = 1 would allow a smaller A (about 18.7°).
import { raw, number, expression, values, trig, equation, points } from './helpers.js';

export default {
  id: '2024-03',
  meet: 5,
  date: 'March 2024',
  rounds: {
    'algebraic-fractions': {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Simplify: $$\frac{x^2 + 5x - 14}{2 - x}$$`,
          answer: expression('-x - 7', { form: 'polynomial', help: 'Type an expression like 3x + 2.' }),
          steps: [
            { title: 'Factor the top', body: raw`$$\frac{(x + 7)(x - 2)}{2 - x}$$` },
            { title: 'Cancel', body: raw`$x - 2$ and $2 - x$ are opposites, so they leave $-1$: $$-(x + 7) = -x - 7$$` },
          ],
        },
        {
          points: 4,
          text: raw`Express in simplest terms: $$\frac{x^3 - 5x^2 - 4x + 20}{x^2 + x - 6}$$ $$\cdot\ \frac{x^2 + 8x + 15}{x^2 + 7x + 10}$$`,
          answer: expression('x - 5', { form: 'polynomial', help: 'Type an expression like 3x + 2.' }),
          steps: [
            { title: 'Factor the cubic by grouping', body: raw`$$x^2(x - 5) - 4(x - 5)$$ $$= (x - 5)(x - 2)(x + 2)$$` },
            { title: 'Factor the rest', body: raw`$$\frac{(x - 5)(x - 2)(x + 2)}{(x + 3)(x - 2)}$$ $$\cdot\ \frac{(x + 5)(x + 3)}{(x + 5)(x + 2)}$$` },
            { title: 'Cancel', body: raw`Everything cancels but $x - 5$.` },
          ],
        },
        {
          points: 5,
          text: raw`If $64x^6 - 729y^6$ is factored into simplest form, find the sum of the coefficients of each of the factors.`,
          answer: number('30'),
          steps: [
            { title: 'Use the difference of squares', body: raw`$$(8x^3 - 27y^3)(8x^3 + 27y^3)$$` },
            { title: 'Use the difference and sum of cubes', body: raw`$8x^3 = (2x)^3$ and $27y^3 = (3y)^3$: $$(2x - 3y)(4x^2 + 6xy + 9y^2)$$ $$\cdot\ (2x + 3y)(4x^2 - 6xy + 9y^2)$$` },
            { title: 'Add the coefficients', body: raw`The four factors give $-1$, 19, 5 and 7: $$-1 + 19 + 5 + 7 = 30$$` },
          ],
        },
      ],
    },
    'trig-identities': {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Find $\theta$, where $270° \le \theta < 360°$, if $2\cos\theta - 1 = 0$.`,
          answer: number('300', { units: ['degrees', '°'] }),
          steps: [
            { title: 'Solve for cosine', body: raw`$$\cos\theta = \tfrac12$$ In the first quadrant, that is 60°.` },
            { title: 'Move to the fourth quadrant', body: raw`$$360° - 60° = 300°$$` },
          ],
        },
        {
          points: 4,
          text: raw`Find the degree measure of angle $A$, if $$\cos^4(77°) - \sin^4(77°) = \cos A$$ and $0° \le A < 360°$.`,
          answer: values('154', '206'),
          steps: [
            { title: 'Factor', body: raw`$$(\cos^2 77° + \sin^2 77°)$$ $$\cdot\ (\cos^2 77° - \sin^2 77°)$$ The first part is 1.` },
            { title: 'Use the double angle formula', body: raw`$$\cos^2 77° - \sin^2 77° = \cos 154°$$` },
            { title: 'Find the other angle', body: raw`$360° - 154° = 206°$ has the same cosine, so $A$ is **154°** or **206°**.` },
          ],
        },
        {
          points: 5,
          text: raw`Find the sum of all values of $\theta$, where $0° \le \theta < 360°$, which satisfies the following: $$2\sin^3\theta - \cos^2\theta = \sin\theta - 1$$`,
          answer: number('630', { units: ['degrees', '°'] }),
          steps: [
            { title: 'Change cosine to sine', body: raw`Let $s = \sin\theta$. Then $\cos^2\theta = 1 - s^2$: $$2s^3 - 1 + s^2 = s - 1$$ $$2s^3 + s^2 - s = 0$$` },
            { title: 'Factor', body: raw`$$s(2s - 1)(s + 1) = 0$$ $$s = 0,\ \tfrac12,\ -1$$` },
            { title: 'Find the angles', body: raw`0 gives 0° and 180°. $\frac12$ gives 30° and 150°. $-1$ gives 270°.` },
            { title: 'Add', body: raw`$$0 + 180 + 30 + 150 + 270 = 630$$` },
          ],
        },
      ],
    },
    circles: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`In the figure, arc $AB$ measures 40° and $m\angle APB = 12°$. Find the measure of $\angle ECD$.`,
          figure: 'secants-chord',
          answer: number('8', { units: ['degrees', '°'] }),
          steps: [
            { title: 'Find arc ED', body: raw`An angle outside a circle is half the difference of its two arcs: $$12 = \tfrac12(40 - x)$$ $$x = 16$$` },
            { title: 'Use the inscribed angle', body: raw`$ECD$ is an inscribed angle on arc $ED$, so it is half: $$\tfrac12(16°) = 8°$$` },
          ],
        },
        {
          points: 4,
          text: raw`In the circle shown, compass points are marked for north (N), south (S), west (W) and southeast (SE). Chords are then drawn from N to S, N to SE, and W to SE. Point $P$ is then labeled at the intersection shown. Find the measure of the angle with vertex at $P$ and rays passing through points N and SE.`,
          figure: 'compass',
          answer: number('225/2', { units: ['degrees', '°'] }),
          steps: [
            { title: 'Find the two arcs', body: raw`An angle where two chords cross is half the sum of its arc and the arc across from it. From N to SE is $90 + 45 = 135°$. Across from it, W to S is 90°.` },
            { title: 'Take half the sum', body: raw`$$\tfrac12(135° + 90°) = 112.5°$$` },
          ],
        },
        {
          points: 5,
          text: raw`In the circle shown, $\overline{AC}$ is a diameter and $\angle BAC$ and $\angle DAC$ both measure 30°. If $AD$ is 2, find the sum of the lengths of the perimeter and the diagonals of quadrilateral $ABCD$.`,
          figure: 'diameter-kite',
          answer: expression('6 + 8√3/3'),
          steps: [
            { title: 'Find the right triangles', body: raw`$AC$ is a diameter, so the angles at $B$ and $D$ are 90°. Triangles $ABC$ and $ADC$ are equal 30-60-90 triangles, and $AB = AD = 2$.` },
            { title: 'Find the other sides', body: raw`$$CD = CB = \frac{2}{\sqrt3} = \frac{2\sqrt3}{3}$$ $$AC = 2 \cdot CD = \frac{4\sqrt3}{3}$$` },
            { title: 'Find BD', body: raw`Angle $BAD$ is 60° and $AB = AD$, so triangle $ABD$ is equilateral: $BD = 2$.` },
            { title: 'Add', body: raw`$$2 + 2 + 2 + \frac{2\sqrt3}{3} + \frac{2\sqrt3}{3} + \frac{4\sqrt3}{3}$$ $$= 6 + \frac{8\sqrt3}{3} \approx 10.6188$$` },
          ],
        },
      ],
    },
    conics: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`If the circle $$x^2 + y^2 - 6x - 4y = -9$$ is moved one unit to the right and one unit up on the same coordinate plane, its new equation will be $$x^2 + y^2 + ax + by = -21$$ Find $a + b$.`,
          answer: number('-14'),
          steps: [
            { title: 'Complete the squares', body: raw`$$(x - 3)^2 + (y - 2)^2 = 4$$` },
            { title: 'Move the center', body: raw`The center goes from $(3, 2)$ to $(4, 3)$: $$(x - 4)^2 + (y - 3)^2 = 4$$` },
            { title: 'Multiply out', body: raw`$$x^2 + y^2 - 8x - 6y = -21$$ $$a + b = -8 - 6 = -14$$` },
          ],
        },
        {
          points: 4,
          text: raw`An ellipse is internally tangent to the circle $$x^2 + y^2 + 6x - 10y - 15 = 0$$ at endpoints of its diameter and has an area exactly one half the area of the circle. Find the length of the minor axis of the ellipse. Hint: the area of an ellipse is $\pi ab$, $a$ is the length of the semi-major axis and $b$ is the length of the semi-minor axis.`,
          answer: number('7', { units: ['units'] }),
          steps: [
            { title: 'Find the radius', body: raw`$$(x + 3)^2 + (y - 5)^2$$ $$= 15 + 9 + 25 = 49$$ The radius is 7 and the area is $49\pi$.` },
            { title: 'Find b', body: raw`The ellipse touches the circle at the ends of a diameter, so $a = 7$: $$7\pi b = \frac{49\pi}{2}$$ $$b = \frac72$$` },
            { title: 'Double it', body: raw`The minor axis is $2b = 7$.` },
          ],
        },
        {
          points: 5,
          text: raw`Conic section $E$ is an ellipse with equation $$16x^2 + 25y^2 - 64x + 150y = 111$$ Conic section $H$ is a hyperbola with equation $$16x^2 - 25y^2 - 64x - 150y = 561$$ Let $e_E$ equal the eccentricity of the ellipse and $e_H$ equal the eccentricity of the hyperbola. Find $\frac{e_H}{e_E}$.`,
          answer: expression('√41/3'),
          steps: [
            { title: 'Write the ellipse', body: raw`$$16(x - 2)^2 + 25(y + 3)^2 = 400$$ $$\frac{(x - 2)^2}{25} + \frac{(y + 3)^2}{16} = 1$$` },
            { title: 'Find its eccentricity', body: raw`$c^2 = 25 - 16 = 9$, so $$e_E = \frac ca = \frac35$$` },
            { title: 'Write the hyperbola', body: raw`$$16(x - 2)^2 - 25(y + 3)^2 = 400$$ $$\frac{(x - 2)^2}{25} - \frac{(y + 3)^2}{16} = 1$$` },
            { title: 'Find its eccentricity', body: raw`$c^2 = 25 + 16 = 41$, so $$e_H = \frac{\sqrt{41}}{5}$$` },
            { title: 'Divide', body: raw`$$\frac{\sqrt{41}}{5} \div \frac35 = \frac{\sqrt{41}}{3}$$` },
          ],
        },
      ],
    },
    statistics: {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`Find the sum of the mean and median in this data set: 438793, 438813, 438801, 438796, 438811, 438800, 438799, 438788, 438799, 438810`,
          answer: number('1755201/2', { show: '877,600.5' }),
          steps: [
            { title: 'Use smaller numbers', body: raw`Write how far each one is from 438,800, in order: −12, −7, −4, −1, −1, 0, 1, 10, 11, 13` },
            { title: 'Find the mean', body: raw`They add to 10, and there are 10 of them, so the mean is 1 above: 438,801.` },
            { title: 'Find the median', body: raw`Halfway between the 5th and 6th is $-\frac12$: 438,799.5.` },
            { title: 'Add', body: raw`438,801 + 438,799.5 = **877,600.5**` },
          ],
        },
        {
          points: 4,
          text: raw`In a data set there are four 5's, six 3's, two 8's, three 7's and nine 2's. Find the sum of the mean, median, mode and range of the data set.`,
          answer: number('119/8'),
          steps: [
            { title: 'Find the mean', body: raw`There are 24 numbers. They add to $20 + 18 + 16 + 21 + 18 = 93$: $$\frac{93}{24} = 3\tfrac78$$` },
            { title: 'Find the median', body: raw`In order, there are nine 2's and then six 3's. The 12th and 13th are both 3.` },
            { title: 'Find the mode and range', body: raw`The mode is 2. The range is $8 - 2 = 6$.` },
            { title: 'Add', body: raw`$$3\tfrac78 + 3 + 2 + 6 = 14\tfrac78$$` },
          ],
        },
        {
          points: 5,
          text: raw`A baseball batting average is calculated by dividing the number of hits by the number of "at-bats", multiplying by 1000, and rounding to the nearest integer. Thus, a player with 11 hits in 40 at-bats has a 275 batting average. If a player with 123 hits has a 312 batting average, what is the minimum number of additional at-bats required to raise his batting average to at least 320?`,
          answer: number('5', { units: ['at-bats', 'at bats'] }),
          steps: [
            { title: 'Find the at-bats so far', body: raw`$123 \div 0.312 \approx 394.2$. Only 394 at-bats rounds to 312.` },
            { title: 'Write an inequality', body: raw`The fastest way is a hit every time. 319.5 rounds up to 320: $$\frac{123 + x}{394 + x} \ge 0.3195$$` },
            { title: 'Solve', body: raw`$$0.6805x \ge 2.883$$ $$x \ge 4.24$$ So he needs **5** more at-bats.` },
          ],
        },
      ],
    },
    team: {
      calculators: true,
      problems: [
        {
          points: 3,
          category: 'circles',
          text: raw`Chord $\overline{AB}$ is 14 units from the center of circle $R$. If the radius of $R$ is 16 units, what is the length of $\overline{AB}$?`,
          answer: expression('4√15', { units: ['units'] }),
          steps: [
            { title: 'Find half the chord', body: raw`The distance meets the chord at its middle, at a right angle: $$\sqrt{16^2 - 14^2} = \sqrt{60} = 2\sqrt{15}$$` },
            { title: 'Double it', body: raw`$$AB = 4\sqrt{15} \approx 15.4919$$` },
          ],
        },
        {
          points: 3,
          category: 'algebraic-fractions',
          text: raw`Simplify: $$\frac{2x^2 + 13x + 20}{2x^2 - 7x - 15}$$ $$\cdot\ \frac{2x^2 - 5x - 12}{2x^2 + 9x + 4}$$ $$\cdot\ \frac{2x^2 - 9x - 5}{2x^2 + 11x + 15}$$`,
          answer: expression('(x - 4)/(x + 3)', { form: 'fraction', help: 'Type a fraction with parentheses, like (x + 1)/(x - 6).' }),
          steps: [
            { title: 'Factor everything', body: raw`$$\frac{(2x + 5)(x + 4)}{(2x + 3)(x - 5)}$$ $$\cdot\ \frac{(2x + 3)(x - 4)}{(2x + 1)(x + 4)}$$ $$\cdot\ \frac{(2x + 1)(x - 5)}{(2x + 5)(x + 3)}$$` },
            { title: 'Cancel', body: raw`Only $x - 4$ on the top and $x + 3$ on the bottom are left: $$\frac{x - 4}{x + 3}$$` },
          ],
        },
        {
          points: 3,
          category: 'conics',
          text: raw`Find the coordinates of the foci of the hyperbola $$x^2 - 4y^2 - 10x - 56y = 187$$`,
          answer: points([['5 + 2√5', '-7'], ['5 - 2√5', '-7']], { show: '(5 ± 2√5, -7)', help: 'Type both points, like (3, 5) and (1, 2). You can type ± as +/-, like (1 +/- sqrt(3), 2).' }),
          steps: [
            { title: 'Complete the squares', body: raw`$$(x - 5)^2 - 4(y + 7)^2$$ $$= 187 + 25 - 196 = 16$$ $$\frac{(x - 5)^2}{16} - \frac{(y + 7)^2}{4} = 1$$` },
            { title: 'Find c', body: raw`$$c = \sqrt{16 + 4} = 2\sqrt5$$` },
            { title: 'Move from the center', body: raw`The center is $(5, -7)$, and the hyperbola opens left and right: $$(5 \pm 2\sqrt5, -7)$$ That is about $(9.4721, -7)$ and $(0.5279, -7)$.` },
          ],
        },
        {
          points: 4,
          category: 'trig-identities',
          text: raw`Express as one single trig function, in simplest form, with no fractions. $$\frac{\sin 2x}{\sin x} - \frac{\cos 2x}{\cos x}$$`,
          answer: trig('sec x', 'trig without fractions'),
          steps: [
            { title: 'Use the double angle formulas', body: raw`$$\frac{2\sin x\cos x}{\sin x} - \frac{2\cos^2 x - 1}{\cos x}$$` },
            { title: 'Simplify', body: raw`$$2\cos x - 2\cos x + \frac{1}{\cos x}$$` },
            { title: 'Write it as one function', body: raw`$$\frac{1}{\cos x} = \sec x$$` },
          ],
        },
        {
          points: 4,
          category: 'conics',
          text: raw`What is the equation of the directrix of $y^2 - x - 4y + 6 = 0$?`,
          answer: equation('x = 7/4'),
          steps: [
            { title: 'Complete the square', body: raw`$$y^2 - 4y + 4 = x - 6 + 4$$ $$(y - 2)^2 = x - 2$$` },
            { title: 'Find p', body: raw`The form is $(y - k)^2 = 4p(x - h)$, so $4p = 1$ and $p = \frac14$.` },
            { title: 'Move from the vertex', body: raw`The vertex is $(2, 2)$ and the parabola opens right. The directrix is the vertical line $\frac14$ to the left: $$x = 2 - \tfrac14 = \tfrac74$$` },
          ],
        },
        {
          points: 4,
          review: {
            kind: 'wording',
            pdf: raw`It does not say if the two sets can share numbers.`,
            app: raw`The question says that the two sets have no numbers in common.`,
            why: raw`A shared number counts only once in the union, which changes its mean. The sheet has 5, which needs sets that share nothing.`,
          },
          category: 'statistics',
          text: raw`Set $S$ has an arithmetic mean of 17. Set $T$ has an arithmetic mean of 28. The two sets have no numbers in common. If the union of sets $S$ and $T$ has an arithmetic mean of 23, find the fewest possible number of elements in set $S$.`,
          answer: number('5'),
          steps: [
            { title: 'Write an equation', body: raw`Let $S$ have $s$ numbers and $T$ have $t$. The totals add: $$17s + 28t = 23(s + t)$$` },
            { title: 'Simplify', body: raw`$$5t = 6s$$` },
            { title: 'Find the smallest', body: raw`$6s$ has to be a multiple of 5, so $s$ is at least **5** (and $t = 6$).` },
          ],
        },
        {
          points: 5,
          category: 'circles',
          text: raw`Elmer has a vast collection of spherical balls of different sizes. He selects three large balls, all with a diameter of 2, and places them on a flat table in a triangle shape with each ball tangent to the other two. He then finds the largest possible little ball that can be dropped through the triangle of balls so that it brushes the surfaces of each large ball as it passes through. What is the diameter of the little ball?`,
          answer: expression('4√3/3 - 2'),
          steps: [
            { title: 'Look from above', body: raw`The three centers make an equilateral triangle with side 2. The little ball passes through its middle, $P$.`, figure: 'three-balls' },
            { title: 'Find the distance from P to a center', body: raw`$BD$ is half a side, 1. Triangle $BDP$ is a 30-60-90 triangle: $$PB = \frac{2}{\sqrt3} = \frac{2\sqrt3}{3}$$` },
            { title: 'Take away the big radius', body: raw`The little radius is $\frac{2\sqrt3}{3} - 1$.` },
            { title: 'Double it', body: raw`$$\frac{4\sqrt3}{3} - 2 \approx 0.3094$$` },
          ],
        },
        {
          points: 5,
          category: 'algebraic-fractions',
          text: raw`Simplify: $$\frac{a^3 + b^3 + c^3 + 3a^2b + 3ab^2}{a^2 + b^2 + c^2 + 2ab - ac - bc}$$`,
          answer: expression('a + b + c', { form: 'polynomial', help: 'Type an expression like 2a + 3b.' }),
          steps: [
            { title: 'See the cube', body: raw`$a^3 + 3a^2b + 3ab^2 + b^3$ is $(a + b)^3$, so the top is $$(a + b)^3 + c^3$$` },
            { title: 'Factor the sum of cubes', body: raw`$$(a + b + c)$$ $$\cdot\ [(a + b)^2 - (a + b)c + c^2]$$` },
            { title: 'Cancel', body: raw`The brackets multiply out to the bottom, $$a^2 + 2ab + b^2 - ac - bc + c^2$$ They cancel and leave $a + b + c$.` },
          ],
        },
        {
          points: 5,
          review: {
            kind: 'wording',
            pdf: raw`It says that $C$ is a constant and $A$ is the least possible number of degrees.`,
            app: raw`The question also says that $C$ and $A$ are whole numbers.`,
            why: raw`With $C = 1$, a smaller $A$ works, about 18.7°. The sheet has $C = 4$ and $A = 40$, for 44.`,
          },
          category: 'trig-identities',
          text: raw`The expression $$2\sin^2 70° + \tan^2 70°$$ $$+\ 2\cos^2 70° + \cot^2 70°$$ can be written in simplest form as $C\csc^2(A)$, where $C$ is a constant and $A$ is the least possible positive number of degrees. $C$ and $A$ are both whole numbers. Find $C + A$.`,
          answer: number('44'),
          steps: [
            { title: 'Combine sine and cosine', body: raw`$2\sin^2 70° + 2\cos^2 70° = 2$. Give 1 to each of the others: $$(\tan^2 70° + 1) + (\cot^2 70° + 1)$$ $$= \sec^2 70° + \csc^2 70°$$` },
            { title: 'Add the fractions', body: raw`$$\frac{\sin^2 70° + \cos^2 70°}{\sin^2 70°\cos^2 70°}$$ $$= \frac{1}{\sin^2 70°\cos^2 70°}$$` },
            { title: 'Use the double angle formula', body: raw`$\sin 70°\cos 70° = \frac12\sin 140°$: $$\frac{4}{\sin^2 140°} = 4\csc^2 140°$$` },
            { title: 'Find the smallest angle', body: raw`$\sin 140° = \sin 40°$, so $A = 40$: $$4 + 40 = 44$$` },
          ],
        },
      ],
    },
  },
};
