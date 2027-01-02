// November 2010, Meet 2. See `older` in helpers.js.
import { raw, number, expression, steps, q, review, older2 } from './helpers.js';

export default older2('2010-11', 'November 2010', {
  ratio: [
    q(raw`Find the 3-digit number $ABC$ in the multiplication shown. $$\begin{array}{rrrrrr} & & & A & B & C \\ \times & & & 9 & 7 & 5 \\ \hline & & 3 & 4 & 3 & 5 \\ & 4 & 8 & 0 & 9 & \\ 6 & 1 & 8 & 3 & & \\ \hline 6 & 6 & 9 & 8 & 2 & 5 \end{array}$$`, number('687'), steps(
      'Use the first line', raw`It is 5 times $ABC$: $$3435 \div 5 = 687$$`,
      'Check', raw`$7(687) = 4809$ and $9(687) = 6183$, just as shown.`)),
    q(raw`The number of cards Bill has is in a ratio of 2 to 3 to the number that Mark has. If Bill gives Mark 5 cards, then the ratio that Bill has is 9 to 16 to the number that Mark has. How many cards does Mark have after Bill gives him the 5 cards?`, number('80', { units: ['cards'] }), steps(
      'Write an equation', raw`Let Bill have $2k$ and Mark have $3k$: $$\frac{2k - 5}{3k + 5} = \frac{9}{16}$$`,
      'Solve', raw`$$32k - 80 = 27k + 45$$ $$k = 25$$`,
      'Find Mark’s cards', raw`He has 75 at first, and $75 + 5 = 80$ after.`),
    review('wording', raw`“How many cards does Mark have?”`, raw`It asks how many he has after Bill gives him 5.`, raw`Mark has 75 before and 80 after. The key's 80 is after, and the question doesn't say which.`)),
    q(raw`If $\frac ab = \frac89$, $\frac ac = \frac{4}{15}$, and $\frac ad = \frac23$, find $\frac{bd}{ac}$.`, number('9/20'), steps(
      'Pick an easy a', raw`Let $a = 8$. Then $b = 9$, $c = 30$ and $d = 12$.`,
      'Put them in', raw`$$\frac{9(12)}{8(30)} = \frac{108}{240} = \frac{9}{20}$$`)),
  ],
  sequences: [
    q(raw`Find $693 + 686 + 679 + 672 + \cdots$ $+ (-686) + (-693) + (-700)$.`, number('-700'), steps(
      'Cancel', raw`693 and $-693$ add to 0, and so do 686 and $-686$, and so on.`,
      'See what is left', raw`Only $-700$ has nothing to cancel it.`)),
    q(raw`Find $x$, if $$\sqrt{1 + 3 + 5 + 7 + \cdots + x} = 11$$`, number('21'), steps(
      'Add the odd numbers', raw`The first $n$ odd numbers add to $n^2$, and $\sqrt{n^2} = n$. So $n = 11$.`,
      'Find the 11th odd number', raw`$$2(11) - 1 = 21$$`)),
    q(raw`Let $a$, $b$, $c$, and $d$ be natural numbers with $a < b < c < d$. If $a$, $b$, $c$, and $d$ are the first four terms of an arithmetic sequence and $a$, $b$, and $d$ are the first three terms of a geometric sequence, what is the numerical value of $b/c$?`, number('2/3'), steps(
      'Write the terms', raw`Let the step be $s$: $a$, $a + s$, $a + 2s$, $a + 3s$`,
      'Use the geometric sequence', raw`$$(a + s)^2 = a(a + 3s)$$ $$s^2 = as$$ $s$ isn't 0, so $s = a$.`,
      'Find b/c', raw`$b = 2a$ and $c = 3a$: $$\frac{2a}{3a} = \frac23$$`)),
  ],
  counting: [
    q(raw`Find the coefficient of $x$ in the expansion of $\left(x + \frac1x\right)^7$.`, number('35'), steps(
      'Find which term', raw`With $k$ of the second part, the power of $x$ is $7 - 2k$. It is 1 when $k = 3$.`,
      'Find the coefficient', raw`$$\binom73 = 35$$`)),
    q(raw`A high school Interact Club has 12 members, 7 of whom are girls. The club has been asked to be represented by 7 members at a convention. How many different groups of members can be sent, if 4 of the group are girls and 3 are boys?`, number('350', { units: ['groups'] }), steps(
      'Choose each', raw`There are 5 boys: $$\binom74 = 35, \quad \binom53 = 10$$`,
      'Multiply', raw`$$35(10) = 350$$`)),
    q(raw`Mr. Trendilines has one of those cars that has 3 separate seats in the front and 3 separate seats in the back. If 5 persons, only 2 of whom can drive, get in to take a joyride, how many possible ways can they be seated?`, number('240', { units: ['ways'] }), steps(
      'Pick the driver', raw`2 choices`,
      'Seat the others', raw`The other 4 pick from the 5 seats that are left: $$5 \cdot 4 \cdot 3 \cdot 2 = 120$$`,
      'Multiply', raw`$$2(120) = 240$$`)),
  ],
  polynomials: [
    q(raw`Find the coefficient of $x^3$ in the polynomial that results from $(x - 1)(x - 2)(x - 3)(x - 4)$.`, number('-10'), steps(
      'See how x³ is made', raw`Take $x$ from three factors and the number from the other one.`,
      'Add', raw`$$-1 - 2 - 3 - 4 = -10$$`)),
    q(raw`Find the distance between the two $x$-intercepts of the graph of $$y = x^2 - \tfrac{13}{6}x - \tfrac{28}{6}$$`, number('29/6'), steps(
      'Clear the fractions', raw`$$6x^2 - 13x - 28 = 0$$`,
      'Factor', raw`$$(2x - 7)(3x + 4) = 0$$ $x = \frac72$ or $-\frac43$`,
      'Subtract', raw`$$\tfrac72 + \tfrac43 = \tfrac{29}{6}$$`)),
    q(raw`Find the product of the greatest and the least roots of $$x^5 - x^4 - 25x^3 - 11x^2 + 144x + 180$$`, number('-15'), steps(
      'Try 3', raw`$$243 - 81 - 675 - 99 + 432 + 180 = 0$$ so $x - 3$ is a factor. Dividing leaves $$x^4 + 2x^3 - 19x^2 - 68x - 60$$`,
      'Try 5', raw`$625 + 250 - 475 - 340 - 60 = 0$, so $x - 5$ is a factor. Dividing leaves $$x^3 + 7x^2 + 16x + 12$$`,
      'Factor the rest', raw`$$(x + 2)^2(x + 3)$$ The roots are 5, 3, $-2$, $-2$ and $-3$.`,
      'Multiply', raw`$$5(-3) = -15$$`)),
  ],
  areas: [
    q(raw`In the figure, $AB = GJ = AH = 2$ units. $ABCK$ and $GFEJ$ are rectangles, and $GJ \perp AK$. $HJ = JD$. $GF = BC = 3$ units. Find the area of $ABCDEFGH$.`, number('11'), steps(
      'Find the two rectangles', raw`Each is 2 by 3: an area of 6.`,
      'Find where they overlap', raw`$AK = 3$ and $AH = 2$, so $HK = 1$. Then $JD = 1$ and $HJ = 1$. The overlap is 1 by 1.`,
      'Add and take away the overlap', raw`$$6 + 6 - 1 = 11$$`), { figure: 'o2-2010-3' }),
    q(raw`A plane cuts a sphere in a circle 7 inches from the sphere's center. If the area of the circle is $576\pi$ square inches, what is the surface area of the sphere in square inches? Give your answer to the nearest square inch.`, expression('2500π', { units: ['square inches', 'sq in', 'in^2'] }), steps(
      'Find the radius of the circle', raw`$$r^2 = 576$$`,
      'Find the radius of the sphere', raw`It is the hypotenuse of a right triangle with legs 7 and $r$: $$R^2 = 49 + 576 = 625$$`,
      'Find the surface area', raw`$$4\pi(625) = 2500\pi \approx 7854$$`)),
    q(raw`The opposite lateral faces of this frustum are congruent. Find the volume of the frustum. The height of the frustum is 5.`, number('190'), steps(
      'Find the bottom', raw`The top is 6 by 4. The bottom is the same shape, and the side by the 4 is 6. So it is $\frac64 = 1.5$ times as big: 9 by 6.`,
      'Find the two areas', raw`The top is 24 and the bottom is 54.`,
      'Use the frustum rule', raw`$$\tfrac h3\left(B_1 + B_2 + \sqrt{B_1B_2}\right)$$ $$= \tfrac53(24 + 54 + 36) = 190$$`), { figure: 'o2-2010-5' }),
  ],
});
