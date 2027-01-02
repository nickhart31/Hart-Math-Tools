// October 2002, Meet 1. See `older` in helpers.js.
import { raw, number, interval, expression, steps, q, review, older } from './helpers.js';

export default older('2002-10', 'October 2002', {
  'star-operations': [
    q(raw`If $a * b = a - b$, find $[(x * y) * x] * (-y)$ in simplest form.`, number('0'), steps(
      'Start inside', raw`$$x * y = x - y$$ $$(x - y) * x = x - y - x = -y$$`,
      'Do the last one', raw`$$-y * (-y) = -y - (-y) = 0$$`,
      'Check with numbers', raw`Let $x = 5$ and $y = 2$: $5 - 2 = 3$, then $3 - 5 = -2$, then $-2 - (-2) = 0$.`)),
    q(raw`Find the following product in base 7: $345_7 \times 36_7$.`, number('20112', { units: ['(base 7)', 'base 7', 'base seven', '_7'] }), steps(
      'Change to base 10', raw`The places in base 7 are 49, 7 and 1: $$345_7 = 3(49) + 4(7) + 5 = 180$$ $$36_7 = 3(7) + 6 = 27$$`,
      'Multiply', raw`$$180 \cdot 27 = 4860$$`,
      'Change back to base 7', raw`The places are 2401, 343, 49, 7 and 1: $$4860 = 2(2401) + 58$$ $$58 = 1(49) + 1(7) + 2$$ There are no 343s, so the answer is $20112_7$.`)),
    q(raw`Let $x\lozenge = \dfrac{2x + 1}{4}$, $$x\lozenge\lozenge = \frac{2\left(\frac{2x + 1}{4}\right) + 1}{4}$$ and so on. Find $x\lozenge\lozenge\lozenge\ldots$ for all real $x$. Your answer will be a numerical constant.`, number('1/2'), steps(
      'Name the answer', raw`Call it $t$. Using $\lozenge$ one more time on something that goes on forever does not change it, so $$t = \frac{2t + 1}{4}$$`,
      'Solve', raw`$$4t = 2t + 1$$ $$t = \tfrac12$$`,
      'See that it gets there', raw`Each $\lozenge$ cuts the distance from $\frac12$ in half. Starting at $x = 4$: $\frac94$, $\frac{11}{8}$, $\frac{15}{16}$, and so on toward $\frac12$.`)),
  ],
  inequalities: [
    q(raw`Solve: $|4 - x| > |2 - x|$.`, interval('x < 3'), steps(
      'Think of distance', raw`$|4 - x|$ is how far $x$ is from 4, and $|2 - x|$ is how far it is from 2. So $x$ has to be closer to 2.`,
      'Find the halfway point', raw`3 is the same distance from both. Everything to the left of it is closer to 2: $x < 3$.`,
      'Check', raw`At $x = 0$: $4 > 2$ is true. At $x = 5$: $1 > 3$ is false.`)),
    q(raw`Find the least possible integer value of $x$ if $|x - 5| < 3$ and $|x - 3| < 5$.`, number('3'), steps(
      'Solve each one', raw`$$-3 < x - 5 < 3 \ \to\ 2 < x < 8$$ $$-5 < x - 3 < 5 \ \to\ -2 < x < 8$$`,
      'Keep what fits both', raw`$2 < x < 8$.`,
      'Pick the least integer', raw`2 is not included, so it is **3**.`,
      'Check', raw`$|3 - 5| = 2 < 3$, and $|3 - 3| = 0 < 5$.`)),
    q(raw`Let $N$ and $D$ be relatively prime positive integers. Suppose the fraction $\dfrac ND < \dfrac{7}{10}$. Suppose also that $7 + D < 10 + N$. Find the number of ordered pairs, $(N, D)$, that meet these requirements.`, number('4'), steps(
      'Use the second fact', raw`$D < N + 3$. The fraction is less than 1, so $D$ is bigger than $N$. That means $D$ is $N + 1$ or $N + 2$.`,
      'Try D = N + 1', raw`$$10N < 7(N + 1)$$ $$3N < 7$$ $N$ is 1 or 2, which gives $(1, 2)$ and $(2, 3)$.`,
      'Try D = N + 2', raw`$$10N < 7(N + 2)$$ $$3N < 14$$ $N$ is 1, 2, 3 or 4. But 2 and 4 would make $\frac24$ and $\frac46$, which are not in lowest terms. That leaves $(1, 3)$ and $(3, 5)$.`,
      'Count', raw`There are **4** pairs.`)),
  ],
  matrices: [
    q(raw`Find $a + b + c + d$ if $$\begin{aligned} a - b &= 5 \\ b - c &= -7 \\ c - d &= 9 \\ d + a &= -3 \end{aligned}$$`, number('-2'), steps(
      'Add the first three', raw`$b$ and $c$ cancel: $$a - d = 5 - 7 + 9 = 7$$`,
      'Use the last equation', raw`Add $a + d = -3$: $$2a = 4$$ $$a = 2$$ So $d = -5$.`,
      'Find b and c', raw`$b = a - 5 = -3$, and $c = b + 7 = 4$.`,
      'Add and check', raw`$2 - 3 + 4 - 5 = -2$. Also $c - d = 4 + 5 = 9$.`)),
    q(raw`Find $a$ if $$\begin{aligned} 2a + 2b - c &= 1 \\ -3a + 5b + 5c &= -30 \\ 7a - 7b + 6c &= 69 \end{aligned}$$`, number('5'), steps(
      'Get rid of c', raw`The first equation gives $c = 2a + 2b - 1$. Put it in the others: $$7a + 15b = -25$$ $$19a + 5b = 75$$`,
      'Get rid of b', raw`Multiply the second one by 3, then subtract the first: $$57a + 15b = 225$$ $$50a = 250$$ $$a = 5$$`,
      'Check', raw`$b = -4$ and $c = 1$. Then $-15 - 20 + 5 = -30$, and $35 + 28 + 6 = 69$.`)),
    q(raw`Find the sum of all 4 elements of the 2 by 2 matrix $B$ if $$\begin{bmatrix} 2 & -1 \\ -3 & -1 \end{bmatrix} \cdot B = \begin{bmatrix} -5 & 7 \\ 5 & -8 \end{bmatrix}$$`, number('1'), steps(
      'Find the first column', raw`Call it $p$ over $r$: $$2p - r = -5$$ $$-3p - r = 5$$ Subtract: $5p = -10$, so $p = -2$ and $r = 1$.`,
      'Find the second column', raw`Call it $q$ over $s$: $$2q - s = 7$$ $$-3q - s = -8$$ Subtract: $5q = 15$, so $q = 3$ and $s = -1$.`,
      'Add', raw`$$-2 + 3 + 1 - 1 = 1$$`)),
  ],
  'number-theory': [
    q(raw`A corral contains three times as many people as horses. If there are 80 feet on the ground in the corral (and every creature is standing on all of his or her feet), how many people are in the corral?`, number('24', { units: ['people'] }), steps(
      'Count the feet', raw`Let $h$ be the number of horses. There are $3h$ people: $$4h + 2(3h) = 80$$`,
      'Solve', raw`$$10h = 80$$ $$h = 8$$`,
      'Find the people and check', raw`$3(8) = 24$ people. They have 48 feet, the horses have 32, and $48 + 32 = 80$.`)),
    q(raw`Ms. Z is a kindergarten teacher with 16 students. She wants to take a number of tokens to school so that if any number up to 4 of her students is absent, she can still divide all the tokens evenly among the students present with no tokens left over. What is the least positive number of tokens Ms. Z should take to school?`, number('21840', { units: ['tokens'] }), steps(
      'See who could be there', raw`There could be 16, 15, 14, 13 or 12 students. The number of tokens has to be a multiple of all of these.`,
      'Find the LCM', raw`$$16 = 2^4$$ $$15 = 3 \cdot 5$$ $$14 = 2 \cdot 7$$ $$12 = 2^2 \cdot 3$$ and 13 is prime. The LCM is $$2^4 \cdot 3 \cdot 5 \cdot 7 \cdot 13$$`,
      'Multiply', raw`$16 \cdot 15 = 240$, and $7 \cdot 13 = 91$: $$240 \cdot 91 = 21{,}840$$`)),
    q(raw`Find the smallest natural number with exactly 20 positive factors.`, number('240'), steps(
      'Use the factor count rule', raw`Add 1 to each exponent in the prime factorization, and multiply. So we need ways to write 20 as a product: $$20, \ 10 \cdot 2, \ 5 \cdot 4, \ 5 \cdot 2 \cdot 2$$`,
      'Find the smallest number for each', raw`Put the biggest exponent on 2: $$2^{19} = 524{,}288$$ $$2^9 \cdot 3 = 1536$$ $$2^4 \cdot 3^3 = 432$$ $$2^4 \cdot 3 \cdot 5 = 240$$`,
      'Pick the smallest', raw`The answer is **240**.`)),
  ],
  similarity: [
    q(raw`In the diagram, the segments inside triangle $ABC$ are parallel to $\overline{AB}$. Given that $XY = 16$, find the perimeter of triangle $ABC$.`, number('45'), steps(
      'Find two sides', raw`$AC$ is five parts of 2, which is 10. $BC$ is five parts of 3, which is 15.`,
      'Find the scale', raw`$X$ and $Y$ are four of the five parts away from $C$. So triangle $XYC$ is $\frac45$ the size of triangle $ABC$.`,
      'Find AB', raw`$$\tfrac45 \cdot AB = 16$$ $$AB = 20$$`,
      'Add', raw`$$10 + 15 + 20 = 45$$`), { figure: 'o-2002-3' }),
    q(raw`On a rectangular athletic field 40 meters wide, a cheerer walks straight from the 0 meter line on one side toward a point on the other side, crossing the 10 meter line $X$ meters from the side, as shown. Find the distance $Y$ from the 0 meter line to the point on the opposite side of the field that the cheerer crosses. Express your answer as a common fraction involving $X$, in simplest form.`, expression('400/X'), steps(
      'Find similar triangles', raw`The path is the long side of two right triangles. The small one is 10 down and $X$ across. The big one is $Y$ down and 40 across.`,
      'Set up a proportion', raw`$$\frac{Y}{10} = \frac{40}{X}$$`,
      'Solve', raw`$$Y = \frac{400}{X}$$`,
      'Check', raw`If $X$ were 10, the path would go down as much as it goes across. Then $Y = 40$, and $\frac{400}{10} = 40$.`), { figure: 'o-2002-4' }),
    q(raw`Elmer must measure the distance between electric pylons $A$ and $B$ on opposite sides of a canyon. From $B$, he walks 10 m parallel to the canyon edge and pounds in a stake $V$. He continues 10 meters further in the same direction, to a point marked $W$. He turns 90° left and walks 48 m until $A$ and $B$ are in line. This is point $Y$. He turns 90° right and walks 18 m until $V$ and $A$ are in line. This is point $Z$. Find the distance between $A$ and $B$ in meters.`, number('65', { units: ['m', 'meters'] }), steps(
      'Find BY', raw`Triangle $BWY$ has a right angle at $W$, with legs $BW = 20$ and $WY = 48$: $$BY = \sqrt{400 + 2304} = 52$$`,
      'Find similar triangles', raw`$BV$ is parallel to $YZ$. So triangle $ABV$ is similar to triangle $AYZ$: $$\frac{AB}{AY} = \frac{BV}{YZ} = \frac{10}{18}$$`,
      'Solve', raw`Let $AB = x$, so $AY = x + 52$: $$18x = 10(x + 52)$$ $$8x = 520$$ $$x = 65$$`,
      'Check', raw`$\frac{65}{117} = \frac59$, which is $\frac{10}{18}$.`), {
      figure: 'o-2002-5',
      ...review('wording', raw`The letters and lengths are printed away from the picture, and point $A$ is off to the side.`, raw`The picture is redrawn to scale from Elmer's steps.`, raw`Check that the new picture shows what you want. The answer matches the key, 65.`),
    }),
  ],
});
