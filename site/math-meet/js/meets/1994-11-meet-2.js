// November 1994, Meet 2. See `older` in helpers.js.
import { raw, number, expression, interval, steps, q, review, older2 } from './helpers.js';

export default older2('1994-11', 'November 1994', {
  ratio: [
    q(raw`Henry paid for a meal at a restaurant. The bill included a tax that was $4\frac12$% of the meal, and a tip that was 15% of the meal. The total bill was \$33.94. To the nearest cent, what was the price of the meal?`, number('28.40', { units: ['dollars'], show: '$28.40' }), steps(
      'Add the percents', raw`The meal is 100%, so the bill is $100 + 4.5 + 15 = 119.5$% of it.`,
      'Divide', raw`$$\frac{33.94}{1.195} \approx 28.40$$`)),
    q(raw`Find the ratio of $a$ to $b$ if: $$\frac{2a + 3b - 3c}{a - 2b - 4c} = \frac34$$`, { type: 'ratio', value: '-18:5' }, steps(
      'Cross-multiply', raw`$$4(2a + 3b - 3c) = 3(a - 2b - 4c)$$`,
      'Multiply it out', raw`$$8a + 12b - 12c = 3a - 6b - 12c$$ The $-12c$ is on both sides, so it cancels.`,
      'Solve for a to b', raw`$$5a = -18b$$ $$\frac ab = -\frac{18}{5}$$`)),
    q(raw`3 tabs cost the same as 5 taps, while 10 tabs cost the same as 7 tops. If 25 taps cost \$16, find the cost of 105 tops.`, number('160', { units: ['dollars'], show: '$160' }), steps(
      'Turn tops into tabs', raw`105 tops is 15 groups of 7. Each group costs the same as 10 tabs, so that is 150 tabs.`,
      'Turn tabs into taps', raw`150 tabs is 50 groups of 3. Each costs the same as 5 taps, so that is 250 taps.`,
      'Find the cost', raw`250 taps is 10 times 25 taps: $$10(16) = 160$$`)),
  ],
  sequences: [
    q(raw`Which term of the sequence 85, 82, 79, … is $-200$?`, number('96', { units: ['th'] }), steps(
      'Count the steps of 3', raw`$$\frac{85 - (-200)}{3} = 95$$`,
      'Add the first term', raw`$95 + 1 = 96$, so it is the 96th term.`)),
    q(raw`In a certain sequence of numbers, the first term is 1, and for $n \ge 2$, the product of the first $n$ numbers in the sequence is $n^2$. The sum of the third and fifth terms of this sequence is $P$. Find the numerical value of $P$.`, number('61/16'), steps(
      'Find the third term', raw`Divide the product of the first 3 by the product of the first 2: $$\frac{3^2}{2^2} = \frac94$$`,
      'Find the fifth term', raw`$$\frac{5^2}{4^2} = \frac{25}{16}$$`,
      'Add', raw`$$\frac{36}{16} + \frac{25}{16} = \frac{61}{16}$$`),
    review('wording', raw`It says “for $2 \ge n$.”`, raw`It says for $n \ge 2$.`, raw`The sign is backward. With $2 \ge n$ nothing is known about the third and fifth terms.`)),
    q(raw`A rubber ball bounces back two-thirds of the distance it falls. It is dropped from a height of six feet. The ball is caught at the apex of the bounce after the ball has bounced from the floor five times. How many feet has the ball traveled in all? Express your answer in exact form.`, number('2110/81', { units: ['feet', 'ft'] }), steps(
      'List the bounces', raw`It falls 6. Then it goes up 4, $\frac83$, $\frac{16}{9}$, $\frac{32}{27}$ and $\frac{64}{81}$.`,
      'Count each one', raw`The first four bounces go up and back down. The fifth only goes up, because the ball is caught at the top.`,
      'Add', raw`$$6 + 2\left(4 + \tfrac83 + \tfrac{16}{9} + \tfrac{32}{27}\right) + \tfrac{64}{81}$$ $$= 6 + \tfrac{520}{27} + \tfrac{64}{81} = \tfrac{2110}{81}$$`)),
  ],
  counting: [
    q(raw`For what value of $c$ is $-15{,}120x^4$ the 4th term of $(2x + c)^7$?`, number('-3'), steps(
      'Write the 4th term', raw`$$\binom73(2x)^4c^3 = 35(16)x^4c^3$$`,
      'Solve', raw`$$560c^3 = -15120$$ $$c^3 = -27$$ $$c = -3$$`)),
    q(raw`A pizza may be ordered with any, all, or none of the following toppings: pepperoni, sausage, ground beef, salami, mushroom, peppers, onions, and anchovies. How many different kinds of pizza can be made?`, number('256'), steps(
      'Count the choices', raw`There are 8 toppings. Each one is on the pizza or not, so it has 2 choices.`,
      'Multiply', raw`$$2^8 = 256$$`)),
    q(raw`After a group elects a president and a vice-president, it needs to select a committee of two from the remaining members of the group. The sum of the number of ways to select the officers and the number of ways of selecting the committee is 71. Find the number of people in the group.`, number('8', { units: ['people'] }), steps(
      'Write both counts', raw`Officers: $n(n - 1)$. Committee: $\binom{n - 2}{2} = \frac{(n - 2)(n - 3)}{2}$`,
      'Write an equation', raw`$$n(n - 1) + \frac{(n - 2)(n - 3)}{2} = 71$$`,
      'Solve', raw`$$3n^2 - 7n - 136 = 0$$ $$(n - 8)(3n + 17) = 0$$ $$n = 8$$`,
      'Check', raw`$8(7) = 56$ and $\binom62 = 15$. They add to 71.`)),
  ],
  polynomials: [
    q(raw`Find the remainder when $x^4 - 6x^3 + 7x^2 + 6x - 4$ is divided by $x^2 - 3x - 1$.`, number('-5'), steps(
      'Divide', raw`$x^2$ times the bottom leaves $-3x^3 + 8x^2 + 6x$. Then $-3x$ leaves $-x^2 + 3x - 4$.`,
      'Finish', raw`$-1$ times the bottom is $-x^2 + 3x + 1$. Subtract it: $$-4 - 1 = -5$$`)),
    q(raw`For what values of $c$ are the solutions to $2x^2 + cx + 2 = 2x$ imaginary?`, interval('-2 < c < 6'), steps(
      'Get 0 on one side', raw`$$2x^2 + (c - 2)x + 2 = 0$$`,
      'Use the discriminant', raw`It must be less than 0: $$(c - 2)^2 - 16 < 0$$`,
      'Solve', raw`$$-4 < c - 2 < 4$$ $$-2 < c < 6$$`)),
    q(raw`$P(x)$ is a cubic function. Two of its zeroes are $-3$ and $-1$. The average of the zeroes of $P(x)$ is the same as the average of the zeroes of $$Q(x) = x^4 - 8x^3 + 4x^2 + 28x + 15$$ Find $P(x)$ in an unfactored form, if the $y$-intercept of $P(x)$ is $-2$.`, expression('x^3/15 - 2x^2/5 - 37x/15 - 2', { form: 'expanded' }), steps(
      'Find the average for Q', raw`The four zeroes add to 8, so the average is 2.`,
      'Find the third zero of P', raw`Three zeroes with an average of 2 add to 6: $$-3 - 1 + r = 6$$ $$r = 10$$`,
      'Use the y-intercept', raw`$$P(x) = a(x + 3)(x + 1)(x - 10)$$ $P(0) = -30a = -2$, so $a = \frac{1}{15}$.`,
      'Multiply it out', raw`$$\tfrac{1}{15}(x^3 - 6x^2 - 37x - 30)$$ $$= \tfrac{1}{15}x^3 - \tfrac25x^2 - \tfrac{37}{15}x - 2$$`)),
  ],
  areas: [
    q(raw`Equilateral triangle $ABC$ is inscribed in circle $P$. If the radius of the circle is 12, find the area of the circle that is outside of triangle $ABC$.`, expression('144π - 108√3'), steps(
      'Find the side of the triangle', raw`In a 30-60-90 triangle from the center, half the side is $6\sqrt3$. So the side is $12\sqrt3$.`,
      'Find both areas', raw`The circle is $144\pi$. The triangle is $$\frac{(12\sqrt3)^2\sqrt3}{4} = 108\sqrt3$$`,
      'Subtract', raw`$$144\pi - 108\sqrt3 \approx 265.33$$`), { figure: 'o2-1994-3' }),
    q(raw`Find the volume of a regular square pyramid whose base diagonals and lateral edges have a length of 8 meters. Express your answer to the nearest hundredth of a cubic meter or in exact form.`, expression('128√3/3', { units: ['cubic meters', 'm^3'] }), steps(
      'Find the base', raw`A square with diagonals of 8 has an area of $\frac12(8)(8) = 32$.`,
      'Find the height', raw`Two opposite edges and a diagonal make an equilateral triangle with sides of 8. Its height is $4\sqrt3$.`,
      'Find the volume', raw`$$\tfrac13(32)(4\sqrt3) = \frac{128\sqrt3}{3} \approx 73.90$$`)),
    q(raw`Rectangle $ABCD$ has an area of 21 sq. ft. Isosceles trapezoid $ABQP$ has bases $AB$ and $PQ$ in a ratio of 7 : 3 respectively. If $AP = 4$ ft, find the longest possible length of $AD$. Express your answer to the nearest 1000th.`, expression('1 + √7', { units: ['ft', 'feet'] }), steps(
      'Name the lengths', raw`Let $AB = 7k$, $PQ = 3k$ and $AD = h$. Then $DP = \frac{7k - 3k}{2} = 2k$.`,
      'Write two equations', raw`The area is $7kh = 21$, so $k = \frac3h$. Triangle $ADP$ gives $$h^2 + 4k^2 = 16$$`,
      'Put them together', raw`$$h^2 + \frac{36}{h^2} = 16$$ $$h^4 - 16h^2 + 36 = 0$$`,
      'Solve', raw`$$h^2 = 8 \pm 2\sqrt7$$ Use the plus sign for the longest: $$h = \sqrt{8 + 2\sqrt7} \approx 3.646$$ That is the same as $1 + \sqrt7$.`), { figure: 'o2-1994-5' }),
  ],
});
