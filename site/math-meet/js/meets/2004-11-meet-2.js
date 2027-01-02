// November 2004, Meet 2. See `older` in helpers.js.
import { raw, number, expression, values, steps, q, review, older2 } from './helpers.js';

export default older2('2004-11', 'November 2004', {
  ratio: [
    q(raw`If the cost of installing a window is proportional to the area of the window, and it cost \$30 to install a window of area 4 m², how much would it cost to install a window of 3 m²?`, number('22.50', { units: ['dollars'], show: '$22.50' }), steps(
      'Find the cost for 1 m²', raw`$$30 \div 4 = 7.50$$`,
      'Multiply', raw`$$3(7.50) = 22.50$$`)),
    q(raw`Given $y = ax^2z^3$, where no variable equals zero, what happens to the value of $y$ when $x$ is doubled and $z$ is halved? Write the number that $y$ is multiplied by.`, number('1/2'), steps(
      'Put in the new values', raw`$$a(2x)^2\left(\tfrac z2\right)^3$$`,
      'Simplify', raw`$$4 \cdot \tfrac18 \cdot ax^2z^3 = \tfrac12y$$ So $y$ is cut in half.`)),
    q(raw`Ed's grandmother drove her motorcycle at 60 km/hr to his house. She returned home on the same road at a rate of 90 km/hr. If her total time on that road was 2 hours, how far away do they live from each other?`, number('72', { units: ['km', 'kilometers'] }), steps(
      'Write an equation', raw`Time is distance divided by speed: $$\frac{d}{60} + \frac{d}{90} = 2$$`,
      'Solve', raw`Multiply by 180: $$3d + 2d = 360$$ $$d = 72$$`)),
  ],
  sequences: [
    q(raw`Each term of a sequence of numbers is one more than twice the preceding term. If the first term of the sequence is 5, find the value of the 6th term.`, number('191'), steps(
      'Write the terms', raw`Double and add 1 each time: 5, 11, 23, 47, 95, 191`)),
    q(raw`If you added six (6) rows to the bottom of this picture, how many of the small triangles would you have all together?`, number('100', { units: ['triangles'] }), steps(
      'Count each row', raw`The rows have 1, 3, 5 and 7 small triangles. They are the odd numbers.`,
      'Add 10 rows', raw`There are $4 + 6 = 10$ rows. The first $n$ odd numbers add to $n^2$: $$10^2 = 100$$`), { figure: 'o2-2004-4' }),
    q(raw`A certain type of ball can rebound $\frac23$ of the distance that it is dropped from the ground. If it is released 81 feet above the ground, how far will it travel before it comes to rest?`, number('405', { units: ['feet', 'ft'] }), steps(
      'Count the bounces', raw`It falls 81. Then it goes up and down 54, 36, 24 and so on.`,
      'Add the bounces', raw`$$\frac{54}{1 - \frac23} = 162$$ It goes both up and down, so that is $2(162) = 324$.`,
      'Add the first fall', raw`$$81 + 324 = 405$$`)),
  ],
  counting: [
    q(raw`Find, in simplest form, the value of the coefficient (in terms of $r$) of $t^{15}$ in the expansion of $(r^2 - t^3)^{15}$.`, expression('-3003r^20'), steps(
      'Find which term', raw`$t^{15}$ is $(t^3)^5$, so the second part is used 5 times.`,
      'Write the term', raw`$$\binom{15}{5}(r^2)^{10}(-t^3)^5$$ $$= -3003r^{20}t^{15}$$`),
    review('answer', raw`It asks for “the coefficient (in terms of $r$ and $t$) that contains $t^{15}$.” The key has $-3003$.`, raw`It asks for the coefficient of $t^{15}$ in terms of $r$. The answer is $-3003r^{20}$.`, raw`In terms of $r$, the coefficient of $t^{15}$ needs its $r^{20}$. The key gives only the number.`)),
    q(raw`A grocery makes fruit baskets using as many as four apples, three pears, and four oranges. A basket must contain at least one piece of fruit. How many different fruit baskets are possible? (For instance, if there were only 2 apples and 1 pear, the choices would be: 1 apple, or 2 apples, or 1 pear, or 1 pear and 1 apple, or 1 pear and 2 apples. That is 5 different baskets.)`, number('99', { units: ['baskets'] }), steps(
      'Count the choices', raw`0 to 4 apples is 5, 0 to 3 pears is 4, and 0 to 4 oranges is 5: $$5(4)(5) = 100$$`,
      'Take away the empty one', raw`$$100 - 1 = 99$$`)),
    q(raw`In the World Series, the American League team A, and the National League team N, play until one has won 4 games. If the sequence NAAAA means the National League team won the 1st game and lost the next 4, how many different sequences are possible so that the Boston Red Sox win the World Series?`, number('35', { units: ['sequences'] }), steps(
      'See what has to happen', raw`The Red Sox are an American League team. They win the last game and 3 of the games before it.`,
      'Count by the number of losses', raw`$$1 + \binom41 + \binom52 + \binom63$$ $$= 1 + 4 + 10 + 20 = 35$$`)),
  ],
  polynomials: [
    q(raw`Find the quotient when $a^5 - 32$ is divided by $a - 2$.`, expression('a^4 + 2a^3 + 4a^2 + 8a + 16'), steps(
      'Use the pattern', raw`$32 = 2^5$. In $a^5 - b^5$ divided by $a - b$, the powers of $a$ go down and the powers of $b$ go up.`,
      'Write it', raw`$$a^4 + 2a^3 + 4a^2 + 8a + 16$$`)),
    q(raw`The difference between the square of the sum of two numbers and the sum of the squares of the same two numbers is 40. Find all of the possible products of the two numbers.`, number('20'), steps(
      'Write it with letters', raw`$$(x + y)^2 - (x^2 + y^2) = 40$$`,
      'Simplify', raw`$$2xy = 40$$ $$xy = 20$$ That is the only one.`)),
    q(raw`If one root of $x^2 - 2x + n = 0$ is the square of the second root, find all possible values of $n$.`, values('-8', '1'), steps(
      'Use the sum', raw`Call the roots $r$ and $r^2$. They add to 2: $$r^2 + r - 2 = 0$$ $$(r + 2)(r - 1) = 0$$`,
      'Use the product', raw`$n = r \cdot r^2 = r^3$. That is $-8$ or 1.`)),
  ],
  areas: [
    q(raw`The areas of a rectangle and a square are equal. If the perimeter of the square is 16 and the length of the rectangle is four times its width, what is the perimeter of the rectangle?`, number('20'), steps(
      'Find the area', raw`The square's side is 4, so the area is 16.`,
      'Find the rectangle', raw`$$w(4w) = 16$$ $w = 2$ and the length is 8.`,
      'Find the perimeter', raw`$$2(2 + 8) = 20$$`)),
    q(raw`Four (4) bowling balls each with a radius of 12 inches are to be shipped in a box which is in the shape of a rectangular prism and is of least volume. A plastic foam is then sprayed into the box containing the bowling balls to completely fill the space between the balls and the box. Find the volume of the foam needed in cubic inches. Round your answer to the nearest 100th.`, expression('55296 - 9216π', { units: ['cubic inches', 'cu in', 'in^3'] }), steps(
      'Find the box', raw`Each ball is 24 inches across. In two rows of two, the box is 48 by 48 by 24: $$48(48)(24) = 55296$$ All four in a row takes the same volume.`,
      'Find the balls', raw`$$4 \cdot \tfrac43\pi(12)^3 = 9216\pi$$`,
      'Subtract', raw`$$55296 - 9216\pi \approx 26343.08$$`),
    review('answer', raw`The key has 121.96.`, raw`The answer is 26,343.08 cubic inches.`, raw`Each ball has a volume of about 7238 cubic inches, and the box is 55,296 with about 28,953 of it filled by balls. 121.96 is far too small in cubic inches.`)),
    q(raw`A square pyramid has all edges congruent. If the area of a lateral face is $81\sqrt3$, find the volume of the pyramid. Give an exact answer or round to the nearest 100th.`, expression('972√2'), steps(
      'Find the edge', raw`Each face is an equilateral triangle: $$\frac{s^2\sqrt3}{4} = 81\sqrt3$$ $$s = 18$$`,
      'Find the height', raw`From the middle of the base to a corner is $9\sqrt2$: $$h = \sqrt{18^2 - (9\sqrt2)^2} = 9\sqrt2$$`,
      'Find the volume', raw`$$\tfrac13(324)(9\sqrt2) = 972\sqrt2 \approx 1374.62$$`)),
  ],
});
