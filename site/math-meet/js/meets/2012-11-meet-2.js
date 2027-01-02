// November 2012, Meet 2. See `older` in helpers.js.
import { raw, number, expression, values, steps, q, older2 } from './helpers.js';

export default older2('2012-11', 'November 2012', {
  ratio: [
    q(raw`A large cylindrical tube is accurately marked from bottom to top in 8ths. When it was $\frac18$ full, 15 gallons of liquid were added, making it now $\frac34$ full. How many more gallons are needed to fill the tank?`, number('6', { units: ['gallons', 'gal'] }), steps(
      'Find one eighth', raw`It went from $\frac18$ to $\frac68$, so $\frac58$ is 15 gallons. One eighth is 3 gallons.`,
      'Fill the rest', raw`$\frac28$ is left: $2(3) = 6$`)),
    q(raw`Suppose that $\frac xy = \frac47$ and that $\frac yz = \frac{14}{3}$. What is the numerical value of $\frac{x + y}{z}$? Express your answer as a fraction in the form $\frac ab$.`, number('22/3'), steps(
      'Pick easy numbers', raw`Let $y = 14$. Then $x = 8$ and $z = 3$.`,
      'Put them in', raw`$$\frac{8 + 14}{3} = \frac{22}{3}$$`)),
    q(raw`In a class of 100 students, 38 students took calculus, 46 took physics and 55 took US History. 22 took physics and history, 16 took calculus and history, 9 took calculus and physics, and 4 students took all three courses. How many took none of the three subjects?`, number('4', { units: ['students'] }), steps(
      'Add the three courses', raw`$$38 + 46 + 55 = 139$$`,
      'Take away the ones counted twice', raw`$$139 - 22 - 16 - 9 = 92$$`,
      'Add back the ones in all three', raw`They were counted 3 times and taken away 3 times: $$92 + 4 = 96$$`,
      'Subtract from 100', raw`$$100 - 96 = 4$$`)),
  ],
  sequences: [
    q(raw`Find the sum of the series $$(-300) + (-297) + (-294) + \cdots$$ $+ (306) + (309)$.`, number('918'), steps(
      'Cancel', raw`$-300$ and 300 add to 0, and so do $-297$ and 297, and so on.`,
      'Add what is left', raw`$$303 + 306 + 309 = 918$$`)),
    q(raw`In a sequence, every term after the second term is twice the sum of the two preceding terms. The seventh term of the sequence is 8, and the ninth term is 24. What is the eleventh term of the sequence?`, number('160'), steps(
      'Find the 8th term', raw`$$24 = 2(8 + a_8)$$ $$a_8 = 4$$`,
      'Keep going', raw`The 10th is $2(4 + 24) = 56$. The 11th is $2(24 + 56) = 160$.`)),
    q(raw`$w$, $x$, $y$, and $z$ are consecutive terms of an arithmetic sequence with a common difference of 2012. Find the following: $$\frac{z^2 - w^2}{y^2 - x^2}$$`, number('3'), steps(
      'Factor', raw`$$\frac{(z - w)(z + w)}{(y - x)(y + x)}$$`,
      'Compare the sums', raw`In an arithmetic sequence the ends add to the same as the middle two, so $z + w = y + x$. They cancel.`,
      'Compare the differences', raw`$z - w$ is 3 steps and $y - x$ is 1 step, so the answer is 3.`)),
  ],
  counting: [
    q(raw`How many distinguishable automobile license plates of 6 digits can be made, if the first digit (on the left) cannot be 0 (zero)?`, number('900000', { units: ['plates'] }), steps(
      'Count the choices', raw`The first digit has 9 choices, and the other five have 10 each: $$9(10)^5 = 900000$$`)),
    q(raw`Find the coefficient of the term in the expansion of $\left(4x^2 - \frac{1}{2x^3}\right)^8$ that contains $x$ to a power of 1.`, number('-7168'), steps(
      'Find which term', raw`With $k$ of the second part, the power of $x$ is $2(8 - k) - 3k = 16 - 5k$. It is 1 when $k = 3$.`,
      'Find the coefficient', raw`$$\binom83(4)^5\left(-\tfrac12\right)^3$$ $$= 56(1024)\left(-\tfrac18\right) = -7168$$`)),
    q(raw`Three fair, standard six-faced dice of different colors are rolled. In how many ways can the dice show a sum of 10 on the top faces?`, number('27', { units: ['ways'] }), steps(
      'List the numbers', raw`1-3-6, 1-4-5, 2-2-6, 2-3-5, 2-4-4 and 3-3-4`,
      'Count the orders', raw`Three different numbers can go in 6 orders. Two alike can go in 3: $$6 + 6 + 3 + 6 + 3 + 3 = 27$$`)),
  ],
  polynomials: [
    q(raw`Find the solutions of $2x^2 + 3x - 5 = 0$.`, values('1', '-5/2'), steps(
      'Factor', raw`$$(2x + 5)(x - 1) = 0$$`,
      'Solve', raw`$x = 1$ or $x = -\frac52$`)),
    q(raw`Let $P(x) = kx^3 + 2k^2x^2 + k^3$. Find the sum of all real numbers $k$ for which $x - 2$ is a factor of $P(x)$.`, number('-8'), steps(
      'Use the factor theorem', raw`$P(2)$ must be 0: $$8k + 8k^2 + k^3 = 0$$`,
      'Factor', raw`$$k(k^2 + 8k + 8) = 0$$`,
      'Add the roots', raw`One is 0. The other two are real, because $64 - 32 > 0$, and they add to $-8$.`)),
    q(raw`If $P(x) = 3x^3 + x^2 - 62x + 40$, find all values of $x$ such that $P(x) = 0$.`, values('-5', '4', '2/3'), steps(
      'Find a root', raw`4 works: $192 + 16 - 248 + 40 = 0$`,
      'Divide by x - 4', raw`$$(x - 4)(3x^2 + 13x - 10)$$`,
      'Factor', raw`$$(x - 4)(3x - 2)(x + 5) = 0$$ $x$ is 4, $\frac23$ or $-5$.`)),
  ],
  areas: [
    q(raw`A slanted pentagonal pyramid has a base area of 32 cm². If it stands 3 cm high, what is its volume in cubic centimeters?`, number('32', { units: ['cm^3', 'cubic cm', 'cubic centimeters'] }), steps(
      'Use the volume rule', raw`It works for slanted pyramids too: $$\tfrac13(32)(3) = 32$$`)),
    q(raw`The area of a cross-section of a pyramid is 36 cm². The cross-section is 4 cm from the base and the height of the pyramid is 16 cm. What is the volume of the pyramid in cubic centimeters?`, number('1024/3', { units: ['cm^3', 'cubic cm', 'cubic centimeters'] }), steps(
      'Find the scale', raw`The small pyramid above the cut is 12 high. That is $\frac{12}{16} = \frac34$ of the big one.`,
      'Find the base', raw`Area goes by the square: $$\tfrac{9}{16}B = 36$$ $$B = 64$$`,
      'Find the volume', raw`$$\tfrac13(64)(16) = \tfrac{1024}{3} \approx 341.33$$`)),
    q(raw`$BC$ is the diameter of the base of the right circular cone. The measure of angle $BAC$ is 60°. A metallic ball is placed in the cone tangent to the lateral surface such that $AD = 20$. The ball is also tangent to the base of the cone at point $E$. Find the exact volume of the cone or round the volume to the nearest 100th.`, expression('8000π√3/3'), steps(
      'Look at the cross-section', raw`$AB = AC$ and angle $A$ is 60°, so triangle $ABC$ is equilateral. The ball is its inscribed circle.`,
      'Find the side', raw`The circle touches each side at its midpoint, so $D$ is half way: $$AC = 2(20) = 40$$`,
      'Find the cone', raw`The radius is 20 and the height is $20\sqrt3$: $$\tfrac13\pi(400)(20\sqrt3) = \frac{8000\pi\sqrt3}{3} \approx 14510.39$$`), { figure: 'o2-2012-5' }),
  ],
});
