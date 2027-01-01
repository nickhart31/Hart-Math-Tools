// March 2022, Meet 5. In the text, $...$ is inline math and $$...$$ is math on its own line (TeX).
// Every answer was worked out again from the problem; tests/math-meet.test.js repeats that check.
// One place differs from the PDF. Team question 8: (b - a²)/c depends on how far x is simplified. The sheet's 114
// comes from the quadratic formula before simplifying, so the question now says that.
import { raw, number, expression, values, trig, equation } from './helpers.js';

export default {
  id: '2022-03',
  meet: 5,
  date: 'March 2022',
  rounds: {
    'algebraic-fractions': {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Simplify: $$\frac{6p + 9q}{3} - \frac{7p + 21q}{7}$$`,
          answer: expression('p'),
          steps: [
            { title: 'Divide each fraction', body: raw`$$(2p + 3q) - (p + 3q)$$` },
            { title: 'Subtract', body: raw`$3q - 3q = 0$: $$2p - p = p$$` },
          ],
        },
        {
          points: 4,
          text: raw`Express the following as a single fraction. Do not leave in factored form. $$\frac{x}{x^2 + 8x + 16}$$ $$-\ \frac{x + 2}{x^2 - 2x - 24}$$ $$\div\ \frac{x + 2}{x^2 - 8x + 12}$$`,
          answer: expression('(-x² - x + 8)/(x² + 8x + 16)', { form: 'unfactored fraction', help: 'Type a fraction with parentheses, like (x^2 + 1)/(x - 3).' }),
          steps: [
            { title: 'Divide first', body: raw`Flip the last fraction and multiply. $x + 2$ and $x - 6$ cancel: $$\frac{x + 2}{(x - 6)(x + 4)} \cdot \frac{(x - 6)(x - 2)}{x + 2}$$ $$= \frac{x - 2}{x + 4}$$` },
            { title: 'Find a common denominator', body: raw`$x^2 + 8x + 16 = (x + 4)^2$: $$\frac{x - (x - 2)(x + 4)}{(x + 4)^2}$$` },
            { title: 'Multiply out', body: raw`$$\frac{x - (x^2 + 2x - 8)}{(x + 4)^2}$$ $$= \frac{-x^2 - x + 8}{x^2 + 8x + 16}$$` },
          ],
        },
        {
          points: 5,
          text: raw`Simplify the following. Do not leave in factored form. $$\left[x + (x + x^{-1})^{-1}\right]^{-1}$$`,
          answer: expression('(x² + 1)/(x³ + 2x)', { form: 'unfactored fraction', help: 'Type a fraction with parentheses, like (x^2 + 5)/(x - 3).' }),
          steps: [
            { title: 'Start inside', body: raw`$$x + \frac1x = \frac{x^2 + 1}{x}$$` },
            { title: 'Flip it, then add x', body: raw`$$x + \frac{x}{x^2 + 1} = \frac{x^3 + 2x}{x^2 + 1}$$` },
            { title: 'Flip again', body: raw`$$\frac{x^2 + 1}{x^3 + 2x}$$` },
          ],
        },
      ],
    },
    'trig-identities': {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Simplify $$\frac{\sin^2 x}{\cos^2 x} + (\sin x)(\csc x)$$ to a one-term expression involving one trigonometric function.`,
          answer: trig('sec² x', 'one trig function'),
          steps: [
            { title: 'Rewrite each part', body: raw`$\frac{\sin x}{\cos x} = \tan x$, and $\csc x = \frac{1}{\sin x}$: $$\tan^2 x + 1$$` },
            { title: 'Use an identity', body: raw`$$\tan^2 x + 1 = \sec^2 x$$` },
          ],
        },
        {
          points: 4,
          text: raw`If $\cos 2A = \frac23$, find $\sin A$.`,
          answer: { ...values('√6/6', '-√6/6'), show: '±√6/6', help: 'If there is more than one value, type them all. You can type ± as +/-.' },
          steps: [
            { title: 'Use the double angle formula', body: raw`$$1 - 2\sin^2 A = \frac23$$` },
            { title: 'Solve', body: raw`$$\sin^2 A = \frac16$$ $$\sin A = \pm\frac{1}{\sqrt6} = \pm\frac{\sqrt6}{6}$$ The problem doesn't say where $A$ is, so both signs count.` },
          ],
        },
        {
          points: 5,
          text: raw`Find the sum of the solutions for the following, where $0 \le x < 2\pi$. $$\tan x\sin x - 1 - \sin x + \tan x = 0$$`,
          answer: expression('3π/2'),
          steps: [
            { title: 'Factor by grouping', body: raw`$$\tan x(\sin x + 1) - (\sin x + 1) = 0$$ $$(\sin x + 1)(\tan x - 1) = 0$$` },
            { title: 'Solve each part', body: raw`$\tan x = 1$ gives $x = \frac{\pi}{4}$ and $\frac{5\pi}{4}$. $\sin x = -1$ gives $x = \frac{3\pi}{2}$.` },
            { title: 'Check', body: raw`$\tan\frac{3\pi}{2}$ is undefined, so $\frac{3\pi}{2}$ is not a solution.` },
            { title: 'Add', body: raw`$$\frac{\pi}{4} + \frac{5\pi}{4} = \frac{6\pi}{4} = \frac{3\pi}{2}$$` },
          ],
        },
      ],
    },
    circles: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Point $E$ is the center of the circle. The measure of angle $AED$ is 72°. Find the measure of angle $EBD$.`,
          figure: 'inscribed-angle',
          answer: number('36', { units: ['degrees', '°'] }),
          steps: [
            { title: 'Find the arc', body: raw`$AED$ is a central angle, so arc $AD$ is also 72°.` },
            { title: 'Use the inscribed angle', body: raw`$EBD$ is an inscribed angle on the same arc, so it is half: $$\tfrac12(72°) = 36°$$` },
          ],
        },
        {
          points: 4,
          text: raw`Given the figure with angle $Q$ and arc measures as indicated, find the value of $x + y$.`,
          figure: 'two-secants',
          answer: number('16'),
          steps: [
            { title: 'Use angle Q', body: raw`An angle outside a circle is half the difference of its two arcs: $$y + 31 = \tfrac12[(12y + 12) - (4y + 4)]$$ $$y + 31 = 4y + 4$$ $$y = 9$$` },
            { title: 'Add all the arcs', body: raw`The arcs make 360°: $$16y + 16 + 15x + 95 = 360$$ $$15x = 249 - 16(9) = 105$$ $$x = 7$$` },
            { title: 'Add', body: raw`$$7 + 9 = 16$$` },
          ],
        },
        {
          points: 5,
          text: raw`Secant $BE$ intersects chord $AD$ at $C$ and the circle at $F$. $\overline{AB}$ is a tangent segment. With segment measures as indicated, find the value of $(x + 2y)^2$.`,
          figure: 'tangent-secant',
          answer: number('133'),
          steps: [
            { title: 'Use the tangent and the secant', body: raw`$AB^2 = BF \cdot BE$, and $BE$ is the whole length $(x + 5) + 3 + (x + 4)$: $$(3x + 3)^2 = (x + 5)(2x + 12)$$ $$7x^2 - 4x - 51 = 0$$ $$(7x + 17)(x - 3) = 0$$ A length can't be negative, so $x = 3$.` },
            { title: 'Use the two chords', body: raw`$AC \cdot CD = CF \cdot CE$: $$(y - 2)(y + 5) = 3(7)$$ $$y^2 + 3y - 31 = 0$$ $$y = \frac{-3 + \sqrt{133}}{2}$$` },
            { title: 'Put them together', body: raw`$$x + 2y = 3 - 3 + \sqrt{133}$$ $$(x + 2y)^2 = 133$$` },
          ],
        },
      ],
    },
    conics: {
      calculators: false,
      problems: [
        {
          points: 3,
          text: raw`Given the circle $$x^2 + y^2 - 8x + 14y - 56 = 0$$ where $(h, k)$ is its center and $r$ its radius, find the value of $r(h + k)$.`,
          answer: number('-33'),
          steps: [
            { title: 'Complete the squares', body: raw`$$(x - 4)^2 + (y + 7)^2$$ $$= 56 + 16 + 49 = 121$$` },
            { title: 'Read the parts', body: raw`The center is $(4, -7)$ and the radius is 11.` },
            { title: 'Find the value', body: raw`$$11(4 - 7) = -33$$` },
          ],
        },
        {
          points: 4,
          text: raw`What is the sum of the lengths of the major axis and minor axis of the ellipse $$x^2 + 4y^2 - 8x + 16y - 32 = 0$$`,
          answer: number('24', { units: ['units'] }),
          steps: [
            { title: 'Complete the squares', body: raw`$$(x - 4)^2 + 4(y + 2)^2$$ $$= 32 + 16 + 16 = 64$$` },
            { title: 'Divide by 64', body: raw`$$\frac{(x - 4)^2}{64} + \frac{(y + 2)^2}{16} = 1$$` },
            { title: 'Find the axes', body: raw`The major axis is $2(8) = 16$ and the minor axis is $2(4) = 8$: $$16 + 8 = 24$$` },
          ],
        },
        {
          points: 5,
          text: raw`The equations of the asymptotes of a hyperbola are $4y - 3x = -5$ and $4y + 3x = 13$. One of its foci is $(3, 11)$. Find the equation of the hyperbola in one of the forms: $$\frac{(x - h)^2}{a^2} - \frac{(y - k)^2}{b^2} = 1$$ or $$\frac{(y - k)^2}{b^2} - \frac{(x - h)^2}{a^2} = 1$$`,
          answer: equation('(y - 1)²/36 - (x - 3)²/64 = 1', 'equals 1'),
          steps: [
            { title: 'Find the center', body: raw`The asymptotes cross at the center. Add them: $8y = 8$, so $y = 1$. Then $x = 3$.` },
            { title: 'Find c', body: raw`From $(3, 1)$ to the focus $(3, 11)$ is 10, straight up. So $c = 10$, and the hyperbola opens up and down.` },
            { title: 'Use the slope', body: raw`The asymptotes have slopes $\pm\frac34$, so $\frac ba = \frac34$. With $a^2 + b^2 = 10^2$, that is the 6, 8, 10 triangle: $b = 6$ and $a = 8$.` },
            { title: 'Write the equation', body: raw`$$\frac{(y - 1)^2}{36} - \frac{(x - 3)^2}{64} = 1$$` },
          ],
        },
      ],
    },
    statistics: {
      calculators: true,
      problems: [
        {
          points: 3,
          text: raw`Kaya has scores of 62, 76 and 90 on her first three tests in history class. What should the average of her next two tests be so that the mean on all five tests is exactly 80?`,
          answer: number('86'),
          steps: [
            { title: 'Find the total she needs', body: raw`$$5 \cdot 80 = 400$$` },
            { title: 'Take away what she has', body: raw`$$400 - (62 + 76 + 90) = 172$$` },
            { title: 'Split it over two tests', body: raw`$$172 \div 2 = 86$$` },
          ],
        },
        {
          points: 4,
          text: raw`Brianna considers all the decimal numbers 0.01, 0.02, 0.03, . . . , 0.97, 0.98, 0.99. Find the total number of decimal numbers, which when written in simplest fraction form, have a denominator of 25.`,
          answer: number('20'),
          steps: [
            { title: 'Find which ones can work', body: raw`$\frac{1}{25} = 0.04$, so count multiples of 0.04 up to 0.96. There are $96 \div 4 = 24$.` },
            { title: 'Take out the ones that reduce more', body: raw`0.20, 0.40, 0.60 and 0.80 are fifths: $$24 - 4 = 20$$` },
          ],
        },
        {
          points: 5,
          text: raw`Find the sum of all integers $x$ such that the mean and median of the five numbers 6, 3, 16, 11 and $x$ are equal.`,
          answer: number('22'),
          steps: [
            { title: 'Write the mean', body: raw`$$\frac{36 + x}{5}$$ In order, the other four are 3, 6, 11, 16. So the median is 6, $x$ or 11.` },
            { title: 'Try the median 6', body: raw`$36 + x = 30$ gives $x = -6$. It is below 6, so the median really is 6.` },
            { title: 'Try the median x', body: raw`$36 + x = 5x$ gives $x = 9$. It is between 6 and 11, so it works.` },
            { title: 'Try the median 11', body: raw`$36 + x = 55$ gives $x = 19$. It is above 11, so it works.` },
            { title: 'Add', body: raw`$$-6 + 9 + 19 = 22$$` },
          ],
        },
      ],
    },
    team: {
      calculators: true,
      problems: [
        {
          points: 3,
          category: 'trig-identities',
          text: raw`If $0° \le \theta < 90°$ and $\sin\theta = \frac{12}{37}$, find $\cos\theta$.`,
          answer: number('35/37'),
          steps: [
            { title: 'Find the third side', body: raw`In a right triangle with opposite side 12 and hypotenuse 37: $$\sqrt{37^2 - 12^2} = \sqrt{1225} = 35$$` },
            { title: 'Write cosine', body: raw`$$\cos\theta = \frac{35}{37}$$` },
          ],
        },
        {
          points: 3,
          category: 'conics',
          text: raw`For the hyperbola given, find the sum of the distances from each vertex to the origin. $$\frac{(y - 2)^2}{25} - \frac{(x + 7)^2}{4} = 1$$`,
          answer: expression('7√2 + √58'),
          steps: [
            { title: 'Find the vertices', body: raw`The center is $(-7, 2)$. The $y$ part is positive, so go 5 up and 5 down: $(-7, 7)$ and $(-7, -3)$.` },
            { title: 'Find the distances', body: raw`$$\sqrt{49 + 49} = 7\sqrt2$$ $$\sqrt{49 + 9} = \sqrt{58}$$` },
            { title: 'Add', body: raw`$$7\sqrt2 + \sqrt{58} \approx 17.5153$$` },
          ],
        },
        {
          points: 3,
          category: 'trig-identities',
          text: raw`Evaluate: $$\frac{(\sin 225°)(\tan 300°)}{\cos 150°}$$`,
          answer: expression('-√2'),
          steps: [
            { title: 'Find each value', body: raw`$\sin 225° = -\frac{\sqrt2}{2}$, $\tan 300° = -\sqrt3$ and $\cos 150° = -\frac{\sqrt3}{2}$.` },
            { title: 'Multiply the top', body: raw`A negative times a negative is positive: $$\frac{\sqrt2}{2} \cdot \sqrt3 = \frac{\sqrt2\sqrt3}{2}$$` },
            { title: 'Divide', body: raw`$\frac{\sqrt3}{2}$ cancels, and the negative stays: $$-\sqrt2 \approx -1.4142$$` },
          ],
        },
        {
          points: 4,
          category: 'circles',
          text: raw`Circles $O$ and $P$ intersect at $G$ and $H$. The radii of $O$ and $P$ have lengths of 5 and 6 respectively, and $OP = 7$. Find the length of segment $GH$.`,
          figure: 'common-chord',
          answer: expression('24√6/7'),
          steps: [
            { title: 'Find the area of triangle OGP', body: raw`Its sides are 5, 6 and 7, so half the perimeter is 9. Use Heron's formula: $$\sqrt{9 \cdot 4 \cdot 3 \cdot 2} = 6\sqrt6$$` },
            { title: 'Find its height', body: raw`With base $OP = 7$: $$\tfrac12(7)h = 6\sqrt6$$ $$h = \frac{12\sqrt6}{7}$$` },
            { title: 'Double it', body: raw`$OP$ cuts $GH$ in half: $$GH = \frac{24\sqrt6}{7} \approx 8.3983$$` },
          ],
        },
        {
          points: 4,
          category: 'conics',
          text: raw`Find the sum of the values of $k$, such that the circle with equation $$(x - k)^2 + (y - 2k)^2 = 10$$ passes through the point $(1, 1)$.`,
          answer: number('6/5'),
          steps: [
            { title: 'Put in the point', body: raw`$$(1 - k)^2 + (1 - 2k)^2 = 10$$ $$5k^2 - 6k - 8 = 0$$` },
            { title: 'Solve', body: raw`$$(5k + 4)(k - 2) = 0$$ $$k = -\tfrac45 \text{ or } 2$$` },
            { title: 'Add', body: raw`$$2 - \tfrac45 = \tfrac65$$` },
          ],
        },
        {
          points: 4,
          category: 'algebraic-fractions',
          text: raw`Express $$\frac{a + 5}{a} + \frac{a - 3}{a - 2} - \frac{a + 4}{a + 3}$$ as a single fraction in simplest form. Find the sum of the coefficients and constants of the numerator and denominator when each is written in unfactored form.`,
          answer: number('-31'),
          steps: [
            { title: 'Find the denominator', body: raw`$$a(a - 2)(a + 3) = a^3 + a^2 - 6a$$` },
            { title: 'Write each top', body: raw`$$(a + 5)(a - 2)(a + 3)$$ $$= a^3 + 6a^2 - a - 30$$ $$a(a - 3)(a + 3) = a^3 - 9a$$ $$a(a + 4)(a - 2) = a^3 + 2a^2 - 8a$$` },
            { title: 'Combine', body: raw`Add the first two and subtract the third: $$\frac{a^3 + 4a^2 - 2a - 30}{a^3 + a^2 - 6a}$$ The top isn't 0 when $a$ is 0, 2 or −3, so nothing cancels.` },
            { title: 'Add the numbers', body: raw`$$(1 + 4 - 2 - 30) + (1 + 1 - 6)$$ $$= -27 - 4 = -31$$` },
          ],
        },
        {
          points: 5,
          category: 'algebraic-fractions',
          text: raw`Find the difference between the highest value and lowest value of $x$ which satisfy the equation $$\frac{7}{x^2 - 8x + 15} - \frac{6}{x^2 - 9x + 20}$$ $$= -\frac{1}{x^2 - 5x + 6}$$`,
          answer: number('11/2'),
          steps: [
            { title: 'Factor the denominators', body: raw`They are $(x - 5)(x - 3)$, $(x - 5)(x - 4)$ and $(x - 2)(x - 3)$.` },
            { title: 'Clear the fractions', body: raw`Multiply by all four factors: $$7(x - 2)(x - 4) - 6(x - 2)(x - 3)$$ $$= -(x - 4)(x - 5)$$` },
            { title: 'Solve', body: raw`$$x^2 - 12x + 20 = -x^2 + 9x - 20$$ $$2x^2 - 21x + 40 = 0$$ $$(2x - 5)(x - 8) = 0$$ $$x = \tfrac52 \text{ or } 8$$ Neither one makes a denominator 0.` },
            { title: 'Subtract', body: raw`$$8 - \tfrac52 = 5\tfrac12$$` },
          ],
        },
        {
          points: 5,
          review: {
            kind: 'wording',
            pdf: raw`It asks for the value without saying how to write the root.`,
            app: raw`The question has a note at the end: use the quadratic formula on an equation with no common factor, and do not simplify the root.`,
            why: raw`The value depends on the form. The sheet has 114, which comes from the root before it is simplified. A student who simplifies first gets 57.`,
          },
          category: 'conics',
          text: raw`The $x$ coordinate of the intersection of the two ellipses $$\frac{(x - 5)^2}{16} + \frac{(y + 3)^2}{9} = 1$$ and $$\frac{(x + 2)^2}{16} + \frac{(y + 3)^2}{36} = 1$$ is given by $\frac{a + \sqrt b}{c}$. Find the value of $\frac{b - a^2}{c}$. (Get $a$, $b$ and $c$ by using the quadratic formula on an equation whose whole numbers have no common factor. Do not simplify the root.)`,
          answer: number('114'),
          steps: [
            { title: 'Clear the fractions', body: raw`$$9(x - 5)^2 + 16(y + 3)^2 = 144$$ $$36(x + 2)^2 + 16(y + 3)^2 = 576$$` },
            { title: 'Subtract to remove y', body: raw`$$36(x + 2)^2 - 9(x - 5)^2 = 432$$ $$27x^2 + 234x - 513 = 0$$ Divide by 9: $$3x^2 + 26x - 57 = 0$$` },
            { title: 'Use the quadratic formula', body: raw`$$x = \frac{-26 \pm \sqrt{676 + 684}}{6}$$ The ellipses meet where $x$ is positive, so use the plus sign: $$x = \frac{-26 + \sqrt{1360}}{6}$$` },
            { title: 'Find the value', body: raw`$$\frac{1360 - 676}{6} = \frac{684}{6} = 114$$` },
          ],
        },
        {
          points: 5,
          category: 'statistics',
          text: raw`Given the data set $S$ with the numbers 26, 62, 49, 4, 40, 53, 11 and $Z$, where $Z$ can be any positive integer including one that is already an element of $S$, find the number of values of $Z$ for which the median of $S$ is greater than the arithmetic mean of $S$.`,
          answer: number('100'),
          steps: [
            { title: 'Set up', body: raw`In order, the seven numbers are 4, 11, 26, 40, 49, 53, 62. They add to 245, so the mean is $\frac{245 + Z}{8}$. With eight numbers, the median is halfway between the 4th and 5th.` },
            { title: 'When Z is 26 or less', body: raw`The median is $\frac{26 + 40}{2} = 33$: $$33 > \frac{245 + Z}{8}$$ $$Z < 19$$ So $Z$ can be 1 to 18.` },
            { title: 'When Z is between 26 and 49', body: raw`The median is $\frac{40 + Z}{2}$: $$4(40 + Z) > 245 + Z$$ $$Z > 28\tfrac13$$ So $Z$ can be 29 to 48.` },
            { title: 'When Z is 49 or more', body: raw`The median is $\frac{40 + 49}{2} = 44.5$: $$356 > 245 + Z$$ $$Z < 111$$ So $Z$ can be 49 to 110.` },
            { title: 'Count', body: raw`$Z$ is 1 to 110, but not 19 to 28: $$110 - 10 = 100$$` },
          ],
        },
      ],
    },
  },
};
