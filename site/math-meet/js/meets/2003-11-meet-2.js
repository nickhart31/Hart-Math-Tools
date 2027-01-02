// November 2003, Meet 2. See `older` in helpers.js.
import { raw, number, expression, pair, points, values, steps, q, review, older2 } from './helpers.js';

export default older2('2003-11', 'November 2003', {
  ratio: [
    q(raw`Simplify completely: $$2[8 + 3(8 \cdot 6 \div 4 \cdot 12)]$$`, number('880'), steps(
      'Do the inside from left to right', raw`$$48 \div 4 \cdot 12 = 12 \cdot 12 = 144$$`,
      'Work outward', raw`$$8 + 3(144) = 440$$ $$2(440) = 880$$`)),
    q(raw`Mary is 5 ft. 10 in. tall and at 3 PM casts a shadow 7 ft. 6 in. long. A tree in her yard cast a shadow 41 ft. 3 in. long at the same time, measured from the center of the base of the tree. Find the height of the tree. Give your answer in feet and inches.`, { type: 'length', value: '32 ft 1 in' }, steps(
      'Change to inches', raw`Mary is 70 and her shadow is 90. The tree's shadow is $41(12) + 3 = 495$.`,
      'Write a proportion', raw`$$\frac{h}{495} = \frac{70}{90}$$ $$h = 385$$`,
      'Change back', raw`$385 = 32(12) + 1$, so it is 32 ft 1 in.`)),
    q(raw`It takes 18 men 6 hours to dig a trench 720 feet long. Working at the same rate, how many feet of trench can be dug by 24 men in 8 hours?`, number('1280', { units: ['feet', 'ft'] }), steps(
      'Find the work in man-hours', raw`The first job is $18(6) = 108$ and the second is $24(8) = 192$.`,
      'Scale up', raw`$$720 \cdot \frac{192}{108} = 1280$$`)),
  ],
  sequences: [
    q(raw`The eighth term of an arithmetic sequence is 84. If the first term is 35, what is the second term?`, number('42'), steps(
      'Find the step', raw`$$\frac{84 - 35}{7} = 7$$`,
      'Add it', raw`$$35 + 7 = 42$$`)),
    q(raw`Mr. Hobbs gave his son Calvin \$5 the first week of the year, \$6 the second week, \$7 the third week and so on for 52 weeks until the year ended. By the end of the year, what was the total amount that Mr. Hobbs gave Calvin?`, number('1586', { units: ['dollars'], show: '$1,586' }), steps(
      'Find the last week', raw`$$5 + 51 = 56$$`,
      'Add', raw`$$\tfrac{52}{2}(5 + 56) = 26(61) = 1586$$`)),
    q(raw`Find all ordered triples in a geometric sequence, such that their sum is 124 and their product is 8000.`, points([['4', '20', '100'], ['100', '20', '4']]), steps(
      'Use the product', raw`Call them $\frac ar$, $a$ and $ar$. The product is $$a^3 = 8000$$ $$a = 20$$`,
      'Use the sum', raw`$$\frac{20}{r} + 20 + 20r = 124$$ $$5r^2 - 26r + 5 = 0$$`,
      'Solve', raw`$$(5r - 1)(r - 5) = 0$$ $r = 5$ gives (4, 20, 100). $r = \frac15$ gives (100, 20, 4).`)),
  ],
  counting: [
    q(raw`3 different prizes will be awarded to 10 contestants in a contest. If each contestant can receive no more than one prize, in how many ways can the prizes be distributed?`, number('720'), steps(
      'Give out the prizes in turn', raw`$$10 \cdot 9 \cdot 8 = 720$$`)),
    q(raw`Find the numeric value of the term containing no variables in the expansion of $$\left(4x^2 + \frac{1}{2x}\right)^9$$`, number('84'), steps(
      'Find which term', raw`With $k$ of the second part, the power of $x$ is $2(9 - k) - k = 18 - 3k$. It is 0 when $k = 6$.`,
      'Find it', raw`$$\binom96(4)^3\left(\tfrac12\right)^6 = 84\left(\tfrac{64}{64}\right) = 84$$`)),
    q(raw`A mail carrier has three identical pieces of junk mail. She has 8 mail boxes that she can put them in. If she can put all three into one mailbox, or two pieces in one mailbox and one piece in another, or only one in each of 3 mailboxes, in how many different ways can she distribute the junk mail?`, number('120'), steps(
      'Count each kind', raw`All in one box: 8. Two and one: $8(7) = 56$. One in each of three: $\binom83 = 56$.`,
      'Add', raw`$$8 + 56 + 56 = 120$$`),
    review('answer', raw`The key has “400 or 120 or 456.”`, raw`The answer is 120.`, raw`The pieces are identical, so only the number in each box matters. The other two answers treat some of the pieces as different.`)),
  ],
  polynomials: [
    q(raw`If $f(x) = 3x^4 - 2x^3 - 3x + 4$, find $f(2)$.`, number('30'), steps(
      'Put in 2', raw`$$3(16) - 2(8) - 3(2) + 4$$`,
      'Simplify', raw`$$48 - 16 - 6 + 4 = 30$$`),
    review('answer', raw`The key has 10.`, raw`The answer is 30.`, raw`$48 - 16 - 6 + 4 = 30$.`)),
    q(raw`Determine the values of $a$ and $b$ so that $x^3 - 3x^2 + 2x - 5$ is a factor of $$3x^5 - 10x^4 + 12x^3 - 26x^2 + ax + b$$ Write your answer as $(a, b)$.`, pair('11', '-15'), steps(
      'Divide', raw`$3x^2$ times the bottom leaves $-x^4 + 6x^3 - 11x^2 + ax + b$. Then $-x$ leaves $3x^3 - 9x^2 + (a - 5)x + b$.`,
      'Finish', raw`3 times the bottom is $3x^3 - 9x^2 + 6x - 15$. For nothing to be left, $$a - 5 = 6, \quad b = -15$$ So $a = 11$.`)),
    q(raw`If 5 is one of the roots of $$x^5 - 7x^4 + 3x^3 + 43x^2 - 28x - 60 = 0$$ find the other 4 roots.`, values('3', '2', '-1', '-2'), steps(
      'Divide by x - 5', raw`$$x^4 - 2x^3 - 7x^2 + 8x + 12$$`,
      'Try small numbers', raw`2 works: $16 - 16 - 28 + 16 + 12 = 0$. $-1$ works: $1 + 2 - 7 - 8 + 12 = 0$.`,
      'Factor the rest', raw`Dividing by both leaves $$x^2 - x - 6 = (x - 3)(x + 2)$$ The others are 3, 2, $-1$ and $-2$.`,
      'Check', raw`The five roots must add to 7: $5 + 3 + 2 - 1 - 2 = 7$.`),
    review('answer', raw`The key has 4, 3, 2 and $-2$.`, raw`The answers are 3, 2, $-1$ and $-2$.`, raw`The roots must add to 7, and $5 + 4 + 3 + 2 - 2 = 12$. 4 doesn't work in the equation, and $-1$ does.`)),
  ],
  areas: [
    q(raw`A right octagonal pyramid has a volume of 12 and a height of 2. Find the area of the octagon at the base of the pyramid.`, number('18'), steps(
      'Use the volume rule', raw`$$\tfrac13B(2) = 12$$`,
      'Solve', raw`$$B = 18$$`)),
    q(raw`Find the surface area of a solid, spherical ball with a volume of $\frac{\sqrt3}{2}\pi$. Express your answer in exact form.`, expression('3π'), steps(
      'Find the radius', raw`$$\tfrac43\pi r^3 = \tfrac{\sqrt3}{2}\pi$$ $$r^3 = \frac{3\sqrt3}{8}$$ $$r = \frac{\sqrt3}{2}$$`,
      'Find the surface area', raw`$$4\pi\left(\tfrac34\right) = 3\pi$$`)),
    q(raw`The figure shown is created by drawing part of a circle over the isosceles trapezoid $ABCD$ so that the segments $AB$ and $DC$ are tangent to the circle made by the arc at points $A$ and $D$ respectively. Find its exact area or give your answer to the nearest hundredth.`, expression('4π/9 + 23√3/3'), steps(
      'Find the trapezoid', raw`The bottom sticks out 2 on each side, and the slanted sides are 4. So it is a 30-60-90 triangle with a height of $2\sqrt3$: $$\tfrac12(2 + 6)(2\sqrt3) = 8\sqrt3$$`,
      'Find the circle', raw`The angle at $A$ in the trapezoid is 120°. A radius makes 90° with $AB$, so it makes $120° - 90° = 30°$ with $AD$. Then $$r = \frac{1}{\cos 30°} = \frac{2}{\sqrt3}$$ and the angle at the center is 120°.`,
      'Find the piece on top', raw`Take the triangle from the sector: $$\tfrac13\pi\left(\tfrac43\right) - \tfrac12(2)\left(\tfrac{1}{\sqrt3}\right) = \tfrac{4\pi}{9} - \tfrac{\sqrt3}{3}$$`,
      'Add', raw`$$8\sqrt3 + \tfrac{4\pi}{9} - \tfrac{\sqrt3}{3}$$ $$= \tfrac{4\pi}{9} + \tfrac{23\sqrt3}{3} \approx 14.68$$`), { figure: 'o2-2003-5' }),
  ],
});
