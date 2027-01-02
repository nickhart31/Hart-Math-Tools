// November 2007, Meet 2. See `older` in helpers.js.
import { raw, number, expression, values, steps, q, review, older2 } from './helpers.js';

export default older2('2007-11', 'November 2007', {
  ratio: [
    q(raw`Allen, Brent and Carla altogether have \$5.00, in a ratio respectively of 2:3:5. How much money does Brent have?`, number('1.50', { units: ['dollars'], show: '$1.50' }), steps(
      'Find one part', raw`$2 + 3 + 5 = 10$ parts, so each is \$0.50.`,
      'Multiply', raw`$$3(0.50) = 1.50$$`)),
    q(raw`Doug has \$8.70. Brian has \$5.70. How much money should Doug give Brian so that Doug will then have $\frac{15}{17}$ as much as Brian?`, number('1.95', { units: ['dollars'], show: '$1.95' }), steps(
      'Find the total', raw`$8.70 + 5.70 = 14.40$. It stays the same.`,
      'Split it', raw`There are $15 + 17 = 32$ parts: $$14.40 \div 32 = 0.45$$ Doug should have $15(0.45) = 6.75$.`,
      'Subtract', raw`$$8.70 - 6.75 = 1.95$$`)),
    q(raw`$m$ is directly proportional to the cube of $h$ and inversely proportional to the square of $p$. When $m$ is 45 and $p$ is 20, $h$ is 5. What is $h$ when $m$ is 54 and $p$ is 24?`, number('6'), steps(
      'Write the rule', raw`$$m = \frac{kh^3}{p^2}$$`,
      'Find k', raw`$$45 = \frac{125k}{400}$$ $$k = 144$$`,
      'Use it', raw`$$54 = \frac{144h^3}{576}$$ $$h^3 = 216$$ $$h = 6$$`)),
  ],
  sequences: [
    q(raw`The 57th term of an arithmetic series of numbers is 241. The 59th term is 257. What is the 60th term?`, number('265'), steps(
      'Find the step', raw`$$\frac{257 - 241}{2} = 8$$`,
      'Add it', raw`$$257 + 8 = 265$$`)),
    q(raw`The 2nd term of a geometric sequence is 324. The 5th term is 96. Find the first term.`, number('486'), steps(
      'Find the ratio', raw`$$r^3 = \tfrac{96}{324} = \tfrac{8}{27}$$ $$r = \tfrac23$$`,
      'Go back one', raw`$$324 \div \tfrac23 = 486$$`)),
    q(raw`In the sequence of numbers below, 7 is the first term, 16 is the second term, 20 is the third term and so on. Find the 77th term. $$7, 16, 20, 28, 37, 41,$$ $$49, 58, 62, 70, \ldots$$`, number('541'), steps(
      'Find the pattern', raw`It goes up by 9, 4, 8, then 9, 4, 8 again. Every 3 terms it goes up 21.`,
      'Find the place', raw`$77 = 3(25) + 2$, so the 77th is 25 groups after the 2nd term.`,
      'Add', raw`$$16 + 25(21) = 541$$`)),
  ],
  counting: [
    q(raw`Find the 4th term in the expansion of $\left(\frac13x + 9y\right)^6$. Express your answer in simplest form.`, expression('540x^3y^3'), steps(
      'Write the term', raw`$$\binom63\left(\tfrac13x\right)^3(9y)^3$$`,
      'Multiply', raw`$$20 \cdot \tfrac{729}{27}x^3y^3 = 540x^3y^3$$`)),
    q(raw`There are 8 girls and 8 boys at a dance. In how many ways can they be matched up so that each girl has a boy to dance with?`, number('40320', { units: ['ways'] }), steps(
      'Give each girl a boy', raw`The first has 8 choices, the next 7, and so on: $$8! = 40320$$`)),
    q(raw`A flagpole on a ship can hold up to 5 flags. The flags represent a signal. Put vertically on the pole, a red flag above a blue flag would make a certain signal. A blue flag above a red flag would make a different signal. If there are 5 flags and all are different colors, how many signals of at least one flag can be made?`, number('325', { units: ['signals'] }), steps(
      'Count by the number of flags', raw`1 flag: 5. 2 flags: $5(4) = 20$. 3 flags: $5(4)(3) = 60$. 4 flags: 120. 5 flags: 120.`,
      'Add', raw`$$5 + 20 + 60 + 120 + 120 = 325$$`),
    review('wording', raw`It says “if all flags are different colors” and that the pole “can hold up to 5 flags.”`, raw`It also says there are 5 flags.`, raw`It never says how many flags there are to pick from. The key's 325 comes from having 5.`)),
  ],
  polynomials: [
    q(raw`In the product of $3x^2 - 7x + 5$ and $4x^2 + 8x - 6$, what is the coefficient of the middle term, if the product is written in ascending powers of $x$?`, number('-54'), steps(
      'Find the middle term', raw`The powers go from 0 to 4, so the middle one is $x^2$.`,
      'Add what makes x²', raw`$$3(-6) + (-7)(8) + 5(4)$$ $$= -18 - 56 + 20 = -54$$`)),
    q(raw`If $$\frac{15x^2 + 5x - 13}{5x - 3} = R(x) + \frac{4x - 7}{5x - 3}$$ find $R(x)$.`, expression('3x + 2'), steps(
      'Subtract the fractions', raw`$$R(x) = \frac{15x^2 + x - 6}{5x - 3}$$`,
      'Factor', raw`$$\frac{(5x - 3)(3x + 2)}{5x - 3} = 3x + 2$$`)),
    q(raw`The equation $$6x^4 - 11x^3 - 84x^2 - 61x + 30 = 0$$ has two integral solutions and two fractional solutions. Find the fractional solutions.`, values('1/3', '-3/2'), steps(
      'Find the whole number ones', raw`$-2$ works: $96 + 88 - 336 + 122 + 30 = 0$. 5 works: $$3750 - 1375 - 2100 - 305 + 30 = 0$$`,
      'Divide by both', raw`$$(x + 2)(x - 5) = x^2 - 3x - 10$$ The other factor is $6x^2 + 7x - 3$.`,
      'Factor', raw`$$(3x - 1)(2x + 3) = 0$$ $x = \frac13$ or $-\frac32$`)),
  ],
  areas: [
    q(raw`A triangle has its vertices on the intersections of the following six lines: $x = 0$, $x = 2$, $x = 4$, $y = 0$, $y = 2$, and $y = 5$. Find the positive difference between the maximum and minimum possible areas of the triangle.`, number('9'), steps(
      'Find the largest', raw`The points fill a rectangle that is 4 by 5. The largest triangle is half of it: 10.`,
      'Find the smallest', raw`Try $(0, 0)$, $(2, 2)$ and $(4, 5)$. They are almost in a line. Its area is $$\tfrac12|2(5) - 4(2)| = 1$$`,
      'See why it can’t be smaller', raw`All the $x$'s are even, so twice the area is a whole number that is even. The area is a whole number, and it can't be 0.`,
      'Subtract', raw`$$10 - 1 = 9$$`),
    review('answer', raw`The key has 8.`, raw`The answer is 9.`, raw`The smallest area is 1, from $(0, 0)$, $(2, 2)$ and $(4, 5)$. The key must have used 2, the smallest area with one side flat and one side upright.`)),
    q(raw`Assuming the earth is a sphere with radius 4000 miles, then 50% of the earth's volume is within $R$ miles of the center. Find the value of $R$ rounded to the nearest mile.`, number('3175', { units: ['miles', 'mi'] }), steps(
      'Compare the volumes', raw`Volume goes by the cube of the radius: $$\left(\frac{R}{4000}\right)^3 = \frac12$$`,
      'Solve', raw`$$R = \frac{4000}{\sqrt[3]2} \approx 3175$$`)),
    q(raw`Elmer has a fenced in petunia patch in the shape of an equilateral triangle. He notes that if each side of the triangle were 1 unit longer, the ratio of the area fenced to the perimeter of the larger triangle would be 10% greater than that same ratio for the smaller triangle. How many petunia plants are in Elmer's patch, if each plant occupies $\sqrt3$ square units of area?`, number('25', { units: ['plants'] }), steps(
      'Write the ratio', raw`$$\frac{s^2\sqrt3}{4} \div 3s = \frac{s\sqrt3}{12}$$ It goes up just as the side does.`,
      'Find the side', raw`$$s + 1 = 1.1s$$ $$s = 10$$`,
      'Count the plants', raw`The area is $\frac{100\sqrt3}{4} = 25\sqrt3$: $$25\sqrt3 \div \sqrt3 = 25$$`)),
  ],
});
