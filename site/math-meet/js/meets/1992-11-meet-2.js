// November 1992, Meet 2. See `older` in helpers.js.
import { raw, number, pair, values, steps, q, older2 } from './helpers.js';

export default older2('1992-11', 'November 1992', {
  ratio: [
    q(raw`In a stairway there are 36 steps of equal height. If each step were 1 inch higher, there would have been 32 steps. How high is each step?`, number('8', { units: ['inches', 'in'] }), steps(
      'Write an equation', raw`The stairway is just as high both ways: $$36h = 32(h + 1)$$`,
      'Solve', raw`$$4h = 32$$ $$h = 8$$`)),
    q(raw`Simplify and reduce to lowest form: $$\frac{\left(\frac32 \div \frac{9}{16}\right) + \left(\frac12 - \frac13 + 2\frac56\right)}{\left(\frac13 + \frac14\right) \div 7}$$`, number('68'), steps(
      'Do the top', raw`$$\tfrac32 \cdot \tfrac{16}{9} = \tfrac83$$ $$\tfrac12 - \tfrac13 + 2\tfrac56 = 3$$ $$\tfrac83 + 3 = \tfrac{17}{3}$$`,
      'Do the bottom', raw`$$\tfrac{7}{12} \div 7 = \tfrac{1}{12}$$`,
      'Divide', raw`$$\tfrac{17}{3} \cdot 12 = 68$$`)),
    q(raw`Lucy, Linus, and Charlie Brown's other friends decided to form a club. Dues were the same for everyone, and everyone paid with five coins. If \$4.37 was collected, how many pennies were there if each person used the same 5 coins, and all paid their dues?`, number('57', { units: ['pennies'] }), steps(
      'Factor 437', raw`$$437 = 19 \cdot 23$$ So it is 19 people at 23¢, or 23 people at 19¢.`,
      'Try 19¢ with five coins', raw`It needs 4 pennies, and one more coin can't be 15¢.`,
      'Try 23¢ with five coins', raw`3 pennies and 2 dimes work.`,
      'Count the pennies', raw`19 people with 3 each: $$19(3) = 57$$`)),
  ],
  sequences: [
    q(raw`Mark's javelin throws increase by 4% for each of the first four throws. Thereafter his throws vary as much as 2% of his fourth throw. If his first throw is 200 meters, find his longest possible throw. Express your answer to the nearest meter.`, number('229', { units: ['meters', 'm'] }), steps(
      'Find the fourth throw', raw`It goes up 3 times: $$200(1.04)^3 \approx 224.97$$`,
      'Add 2%', raw`$$224.97(1.02) \approx 229.5$$ More exactly it is 229.47, so it rounds to 229.`)),
    q(raw`The first four terms of an arithmetic sequence are $3x + 2$, $5x + 1$, $6x + 3$ and $10x - 4$. Find the 20th term.`, number('106'), steps(
      'Set two steps equal', raw`$$(5x + 1) - (3x + 2) = 2x - 1$$ $$(6x + 3) - (5x + 1) = x + 2$$ So $x = 3$.`,
      'Write the terms', raw`11, 16, 21, 26. The step is 5.`,
      'Find the 20th', raw`$$11 + 19(5) = 106$$`)),
    q(raw`The second term of a geometric series is 21 more than the first. The third term is 84 more than the second. Find the three terms. Write your answer in order, as $(a, b, c)$.`, pair('7', '28', '112'), steps(
      'Write two equations', raw`$$ar - a = a(r - 1) = 21$$ $$ar^2 - ar = ar(r - 1) = 84$$`,
      'Divide them', raw`$$r = \tfrac{84}{21} = 4$$`,
      'Find the terms', raw`$3a = 21$, so $a = 7$. The terms are 7, 28 and 112.`)),
  ],
  polynomials: [
    q(raw`Find $k$ so that $2x^2 - 3x - 3k$ has only one root.`, number('-3/8'), steps(
      'Set the discriminant to 0', raw`$$9 - 4(2)(-3k) = 0$$`,
      'Solve', raw`$$9 + 24k = 0$$ $$k = -\tfrac38$$`)),
    q(raw`Solve for $x$: $$\left(3x - \tfrac8x\right)^2 - 7\left(3x - \tfrac8x\right) + 10 = 0$$`, values('2', '-4/3', '8/3', '-1'), steps(
      'Use one letter for the repeated part', raw`Let $u = 3x - \frac8x$: $$u^2 - 7u + 10 = 0$$ $u = 2$ or $u = 5$`,
      'Solve for u = 2', raw`Multiply by $x$: $$3x^2 - 2x - 8 = 0$$ $$(3x + 4)(x - 2) = 0$$`,
      'Solve for u = 5', raw`$$3x^2 - 5x - 8 = 0$$ $$(3x - 8)(x + 1) = 0$$`,
      'List them', raw`$x$ is 2, $-\frac43$, $\frac83$ or $-1$.`)),
    q(raw`Find all value(s) of $k$ so that $(x + k)^4 - 5(x + k)^2 + 6$ has a remainder of 2 when divided by $x - 2$.`, values('0', '-4', '-3', '-1'), steps(
      'Use the remainder theorem', raw`Put in $x = 2$, and let $u = 2 + k$: $$u^4 - 5u^2 + 6 = 2$$`,
      'Factor', raw`$$(u^2 - 1)(u^2 - 4) = 0$$ $u$ is $\pm1$ or $\pm2$.`,
      'Find k', raw`Subtract 2 from each: $-1$, $-3$, 0 and $-4$.`)),
  ],
  areas: [
    q(raw`The bases of a trapezoid are 12 ft. and 26 ft. and its area is 285 sq. ft. Find the distance between the bases.`, number('15', { units: ['ft', 'feet'] }), steps(
      'Use the area rule', raw`$$\tfrac12(12 + 26)h = 285$$`,
      'Solve', raw`$$19h = 285$$ $$h = 15$$`)),
    q(raw`A square and an equilateral triangle have the same perimeter. If the area of the triangle is $32\sqrt3$ sq. cm, find the length of the diagonal of the square.`, number('12', { units: ['cm'] }), steps(
      'Find the side of the triangle', raw`$$\frac{s^2\sqrt3}{4} = 32\sqrt3$$ $$s^2 = 128, \quad s = 8\sqrt2$$`,
      'Find the side of the square', raw`The perimeter is $24\sqrt2$, so each side is $6\sqrt2$.`,
      'Find the diagonal', raw`$$6\sqrt2 \cdot \sqrt2 = 12$$`)),
    q(raw`Find the ratio of the volume of the right circular cone to the volume of the inscribed sphere. The height of the cone is 8 and the base radius is 6.`, { type: 'ratio', value: '8:3' }, steps(
      'Cut it down the middle', raw`The cut is a triangle with a base of 12 and two sides of $\sqrt{36 + 64} = 10$. The sphere is its inscribed circle.`,
      'Find the radius of the sphere', raw`The area is 48, and it is also half the perimeter times $r$: $$16r = 48$$ $$r = 3$$`,
      'Find the volumes', raw`$$\tfrac13\pi(36)(8) = 96\pi$$ $$\tfrac43\pi(27) = 36\pi$$`,
      'Write the ratio', raw`$$\tfrac{96}{36} = \tfrac83$$`), { figure: 'o2-1992-5' }),
  ],
});
