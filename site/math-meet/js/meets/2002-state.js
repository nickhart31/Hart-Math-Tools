// State Meet 2002. See `state`, `p` and `s` in helpers.js.
import { raw, number, expression, pair, steps, review, p, s, state } from './helpers.js';

const solid = (a, b) => raw`Rectangular solid A measures ${a}. Rectangular solid B measures ${b} and has 30% more volume than A. Find $H$.`;
const solidSteps = (volume, sides, base, answer) => steps(
  'Find the volume of B', raw`$$1.3(${volume}) = ${volume * 1.3}$$`,
  'Divide by the other sides', raw`The other two sides multiply to $${sides} = ${base}$. $$${volume * 1.3} \div ${base} = ${answer}$$`);
const cds = (who) => raw`If Sally had 5 more CDs, she would have twice as many as Bill. If instead she were to give Bill 3 CDs, he would then have $\frac34$ as many as Sally. How many CDs does ${who} have?`;
const cdSteps = (last) => steps(
  'Write two equations', raw`Sally has $s$ and Bill has $b$: $$s + 5 = 2b$$ $$b + 3 = \tfrac34(s - 3)$$`,
  'Put in s = 2b - 5', raw`$$4b + 12 = 3(2b - 8)$$ $$36 = 2b$$ $$b = 18$$`, ...last);
const split = (ask) => raw`In $\triangle PST$, $\overline{RQ} \parallel \overline{ST}$. $\overline{QR}$ splits $\triangle PST$ into the triangle and the quadrilateral such that the quadrilateral's area is 3 times that of the triangle. ${ask}`;
const splitSteps = (last) => steps(
  'Compare the areas', raw`The small triangle is 1 part and the quadrilateral is 3, so the whole triangle is 4 parts.`,
  'Compare the sides', raw`The triangles are similar. Areas are $1 : 4$, so sides are $1 : 2$.`,
  'Find the length', last);
const term = (nth) => raw`The 9th term of an arithmetic sequence is 83. The 15th term is 137. Find the ${nth}.`;
const termSteps = (n, answer) => steps(
  'Find the step', raw`$$\frac{137 - 83}{15 - 9} = \frac{54}{6} = 9$$`,
  'Go back from the 9th term', raw`$$83 - ${9 - n}(9) = ${answer}$$`);
const cubicSteps = (last) => steps(
  'Move everything to one side', raw`$$x^3 - 5x^2 - 4x + 20 = 0$$`,
  'Factor in groups', raw`$$x^2(x - 5) - 4(x - 5) = 0$$ $$(x^2 - 4)(x - 5) = 0$$ $x$ is 2, $-2$ or 5.`, ...last);
const squares = (difference, total) => raw`Suppose $A - B = ${difference}$ and $A + B = ${total}$. Find the value of $A^2 - B^2$.`;
const squareSteps = (difference, total) => steps(
  'Factor', raw`$$A^2 - B^2 = (A - B)(A + B)$$`,
  'Multiply', raw`$$${difference}(${total}) = ${difference * total}$$`);
const ages = (who) => raw`Mack's age exceeds twice Zach's age by 1 year. In 15 years, three times Zach's age will be twice Mack's age then. How old is ${who}?`;
const ageSteps = (...last) => steps(
  'Write an equation', raw`Zach is $z$ and Mack is $2z + 1$. In 15 years: $$3(z + 15) = 2(2z + 16)$$`,
  'Solve', raw`$$3z + 45 = 4z + 32$$ $$z = 13$$`, ...last);
const towns = (far, big) => raw`Flatville is exactly ${far} miles from route 50, which is perfectly straight. If Flatville is exactly ${big} mi. from Bigberg, and exactly 17 mi. from Alleytown, and both Bigberg and Alleytown are on route 50, find the least possible distance between Alleytown and Bigberg.`;
const townSteps = (far, big, one, two) => steps(
  'Draw two right triangles', raw`Both have a leg of ${far}, from Flatville straight to the road.`,
  'Find the distances along the road', raw`$$\sqrt{${big}^2 - ${far}^2} = ${one}$$ $$\sqrt{17^2 - ${far}^2} = ${two}$$`,
  'Put the towns on the same side', raw`That makes them closest: $${Math.max(one, two)} - ${Math.min(one, two)} = ${Math.abs(one - two)}$`);
const theater = (before, after) => raw`A theater manager calculated that if adult prices were raised from \$5.50 to \$6.50 and children's from \$${before} to \$${after}, the proceeds would increase 20%, if the same crowd attended the theater. What percent of the theater's patrons pay the children's rate?`;
const theaterSteps = (before, grown, after, gap, ratio, answer) => steps(
  'Write an equation', raw`There are $a$ adults and $c$ children. 20% more means 1.2 times: $$1.2(5.50a + ${before}c)$$ $$= 6.50a + ${after}c$$`,
  'Simplify', raw`$$6.60a + ${grown}c = 6.50a + ${after}c$$ $$0.10a = ${gap}c$$`,
  'Find the percent', raw`${ratio}, so children are ${answer}% of the crowd.`);
const sequence = (n) => raw`The first three terms of an arithmetic sequence are 7, 15, and 23. Which term is ${n}?`;
const sequenceSteps = (n) => steps(
  'Count the steps', raw`Each step is 8: $$\frac{${n} - 7}{8} = ${(n - 7) / 8}$$`,
  'Find the term', raw`The first term has 0 steps, so add 1: $$${(n - 7) / 8} + 1 = ${(n - 7) / 8 + 1}$$`);
const sequenceReview = (n) => review('wording', raw`“The first three terms of a sequence are 7, 15, and 23. Which term is ${n}?”`, raw`It says “an arithmetic sequence”.`, raw`Three terms don't fix a sequence. The answer needs it to keep going up by 8.`);

export default state(2002, {
  individual: [
    [
      p('counting', raw`A rectangular ball field is to be divided into different regions by laying out straight chalk lines running from one edge of the field to one of the other three edges. If 4 lines are to be drawn, find the maximum number of resulting regions of the field.`, number('11'), steps(
        'See what each new line adds', raw`A new line that crosses all the others is cut into one more piece than the number of lines it crosses. Each piece splits a region in two.`,
        'Add them up', raw`Start with 1 region. The four lines add 1, 2, 3 and 4: $$1 + 1 + 2 + 3 + 4 = 11$$`)),
      p('counting', raw`9 squares arranged as shown must be colored. Each square must be red, yellow, blue, or green. No touching squares, whether touching sides or corners, may be the same color. If the indicated square is colored yellow, find the least number of squares that will be either blue or green squares.`, number('3'), steps(
        'Look at the corners', raw`The middle square touches all the others, so its color is used only once. In each corner, the 4 squares of a 2 by 2 block all touch, so they use all 4 colors.`,
        'See why 2 is too few', raw`If the middle is blue, every 2 by 2 block still needs a green. One green square is in at most 2 of the 4 blocks, so there are at least 2 greens. That makes 3.`,
        'Check the other choice', raw`If the middle is red, every block needs both a blue and a green. That takes at least 4. So the least is 3, like green, blue, green across the middle row.`), { figure: 's-2002-squares' }),
      p('areas', raw`On an $xy$-grid, point $B$ is 4 units from point $A$, $B$ and $C$ are 5 units apart, and $A$ and $C$ are 6 units apart. How many units is $B$ from the line connecting $A$ and $C$? Express your answer in exact form.`, expression('5√7/4', { form: 'simplest' }), steps(
        'Use Heron\'s formula', raw`Half the perimeter is $\frac{15}{2}$: $$\sqrt{\tfrac{15}{2} \cdot \tfrac72 \cdot \tfrac52 \cdot \tfrac32} = \frac{15\sqrt7}{4}$$`,
        'Use the base AC', raw`$$\tfrac12(6)h = \frac{15\sqrt7}{4}$$ $$h = \frac{5\sqrt7}{4}$$`)),
    ],
    [
      p('literal', raw`Courtney has a secret whole number in mind. In order, she triples it, adds 7 to the result, takes the square root, cubes the result, divides by 20, and subtracts 19. If the result is 31, what was Courtney's secret whole number?`, number('31'), steps(
        'Work backwards', raw`$$31 + 19 = 50$$ $$50(20) = 1000$$ $$\sqrt[3]{1000} = 10$$ $$10^2 = 100$$ $$100 - 7 = 93$$ $$93 \div 3 = 31$$`)),
      p('polynomials', raw`Find $k$ so that $-5$ is a root of $$f(x) = 3x^4 + 12x^3 - 21x^2 - kx - 10$$`, number('32'), steps(
        'Put in -5', raw`$$3(625) + 12(-125) - 21(25) + 5k - 10$$`,
        'Set it equal to 0', raw`$$1875 - 1500 - 525 - 10 + 5k = 0$$ $$5k = 160$$ $$k = 32$$`)),
      p('functions', raw`One of the zeroes of a quadratic function that passes through $(1, 3)$ and $(3, -7)$ is 2. Find the other.`, number('-1/2'), steps(
        'Write it with its zeroes', raw`$$f(x) = a(x - 2)(x - r)$$`,
        'Use the two points', raw`$$a(-1)(1 - r) = 3$$ $$a(1)(3 - r) = -7$$`,
        'Divide them', raw`$$\frac{3 - r}{r - 1} = -\frac73$$ $$9 - 3r = -7r + 7$$ $$r = -\tfrac12$$`)),
    ],
    [
      p('ratio', raw`If there are exactly 1.6 kilometers in a mile and a type of pea is 4 mm in diameter, how many peas placed in a line, each one touching the next, would it take to extend to a mile?`, number('400000', { units: ['peas'] }), steps(
        'Change to millimeters', raw`$$1.6 \text{ km} = 1600 \text{ m}$$ $$= 1{,}600{,}000 \text{ mm}$$`,
        'Divide', raw`$$1{,}600{,}000 \div 4 = 400{,}000$$`)),
      p('number-theory', raw`There are exactly two positive 3-digit numbers meeting the following criteria: (1) the tens digit is a perfect square, (2) the first two digits form a perfect square, and (3) the last two digits form a perfect square. Find the sum of the two numbers.`, number('1465'), steps(
        'List the first two digits', raw`The 2-digit squares are 16, 25, 36, 49, 64 and 81. The tens digit must be 0, 1, 4 or 9, so that leaves 49, 64 and 81.`,
        'Find the last two digits', raw`81 needs a square from 10 to 19: 16. That gives 816. 64 needs one from 40 to 49: 49. That gives 649. 49 needs one from 90 to 99, and there are none.`,
        'Add', raw`$$816 + 649 = 1465$$`)),
      p('ratio', raw`Jennifer can row at 6 mph in still water. The Bighorn River flows at 4 mph. At noon, Jennifer begins rowing upstream. At 1:00 p.m. Jennifer's hat falls unseen into the river and begins floating downstream. At 2:00 p.m. Jennifer notices the hat is missing and immediately turns around and rows downstream. At what time does Jennifer reach the hat?`, { type: 'time', value: '3:00 PM' }, steps(
        'Find the gap at 2:00', raw`In that hour Jennifer goes $6 - 4 = 2$ miles up, and the hat floats 4 miles down. They are 6 miles apart.`,
        'Find how fast it closes', raw`Going downstream she moves at 10 mph and the hat at 4 mph. She gains 6 miles each hour.`,
        'Find the time', raw`It takes 1 hour, so it is 3:00 p.m.`)),
    ],
    [
      p('literal', raw`If $V = iR$ and $P = iV$, find $V$ in terms of $R$ and $P$ only. Assume all values are positive.`, expression('√(PR)', { cased: true }), steps(
        'Solve the second for i', raw`$$i = \frac PV$$`,
        'Put it in the first', raw`$$V = \frac PV \cdot R$$ $$V^2 = PR$$`,
        'Take the root', raw`$$V = \sqrt{PR}$$`)),
      p('percent', raw`According to Metcalfe's Law, the value of a network is directly proportional to the square of the number of computers connected to it. In the past year, the value of Network X has increased by 96%. If Network X had 70 computers a year ago, how many does it have now?`, number('98', { units: ['computers'] }), steps(
        'Find the change in the number', raw`The square is 1.96 times as big, so the number is $\sqrt{1.96} = 1.4$ times as big.`,
        'Multiply', raw`$$70(1.4) = 98$$`)),
      p('circles', raw`Circle $O$ has tangents $\overline{AP}$ and $\overline{CP}$. If $PD = 10$, $DB = 14$, and $m\angle APC = 60°$, find the area of circle $O$.`, expression('80π'), steps(
        'Find the tangent', raw`$$AP^2 = PD \cdot PB = 10(24) = 240$$`,
        'Find the radius', raw`$PO$ cuts the 60° angle in half. So $AP$ and the radius are the legs of a 30-60-90 triangle: $$r = \frac{\sqrt{240}}{\sqrt3} = \sqrt{80}$$`,
        'Find the area', raw`$$\pi r^2 = 80\pi$$`), { figure: 's-2002-tangents' }),
    ],
    [
      p('ratio', raw`A person jogging at $7\frac12$ miles per hour travels how many feet in one second? (There are 5280 feet in a mile.)`, number('11', { units: ['feet', 'ft'] }), steps(
        'Find the feet in an hour', raw`$$7.5(5280) = 39600$$`,
        'Divide by the seconds in an hour', raw`$$39600 \div 3600 = 11$$`)),
      p('probability', raw`In a coin-flip game, player H gets a point if heads is flipped and player T gets a point if tails is flipped. The first player with 5 points wins. If player H leads 3 points to 2 after 5 flips, what is the probability player H will win? Give the answer as a fraction in simplest form.`, number('11/16'), steps(
        'See what is needed', raw`H needs 2 more heads and T needs 3 more tails. That is settled after at most 4 more flips, so think of all 4.`,
        'Count when H loses', raw`H loses with 0 or 1 heads in 4 flips: $1 + 4 = 5$ of the 16 ways.`,
        'Subtract', raw`$$\tfrac{16 - 5}{16} = \tfrac{11}{16}$$`)),
      p('inequalities', raw`There is only one point, $(x, y)$, where $x$ and $y$ are both integers, such that: $$y > x^2 + 3x + 2$$ $$y < -x^2 - x + 2$$ Find that point.`, pair('-1', '1'), steps(
        'Find where y can fit', raw`The first must be less than the second: $$x^2 + 3x + 2 < -x^2 - x + 2$$ $$2x^2 + 4x < 0$$`,
        'Solve', raw`$$2x(x + 2) < 0$$ $x$ is between $-2$ and 0, so $x = -1$.`,
        'Find y', raw`At $x = -1$: $y > 0$ and $y < 2$. So $y = 1$, and the point is $(-1, 1)$.`)),
    ],
    [
      p('probability', raw`Meghan has a partial deck of 11 playing cards. 10 of her cards are red and 1 card is black. Find the exact probability that Meghan can deal 4 random cards from her partial deck without dealing a black card. Express your answer in simplest form.`, number('7/11'), steps(
        'Think about the black card', raw`It is just as likely to be in any of the 11 places.`,
        'Count the places that work', raw`It must be one of the 7 cards that are not dealt: $\frac{7}{11}$`)),
      p('areas', raw`The globe in Mr. Pedersen's room has a diameter of 24 inches. To highlight Maine's part of the earth, Mr. Pedersen outlines a “wedge” of the earth bounded by 65° W longitude, 75° W longitude, and the equator. What is the exact surface area of this wedge in square inches? Express in simplest form.`, expression('8π', { units: ['square inches', 'sq in', 'in^2'] }), steps(
        'Find the whole globe', raw`$$4\pi(12)^2 = 576\pi$$`,
        'Find the part', raw`10° is $\frac{1}{36}$ of the way around. The equator cuts that in half: $\frac{1}{72}$`,
        'Multiply', raw`$$\frac{576\pi}{72} = 8\pi$$`)),
      p('number-theory', raw`A triangle with sides measuring 45-50-75 is to be laid out on a floor using straws. The straws all measure 6, 7, or 8 units. If the straws cannot overlap, cannot be bent, and cannot be cut, what is the least number of straws necessary?`, number('23', { units: ['straws'] }), steps(
        'Find the fewest for each side', raw`The longest straw is 8. $45 \div 8$ is more than 5, so that side needs 6. $50 \div 8$ is more than 6, so it needs 7. $75 \div 8$ is more than 9, so it needs 10.`,
        'Check that they fit', raw`$$45 = 8(4) + 7 + 6$$ $$50 = 8 + 7(6)$$ $$75 = 8(7) + 7 + 6(2)$$`,
        'Add', raw`$$6 + 7 + 10 = 23$$`)),
    ],
  ],
  relays: [
    [
      s('percent', solid(raw`$4 \times 5 \times 9$`, raw`$3 \times 6 \times H$`), '13', raw`\frac{A + 5}{2}`, raw`\frac{18}{2}`, '9', solidSteps(180, '3(6)', 18, 13)),
      s('literal', cds('Sally'), '31', '2(B - X)', '2(31 - 9)', '44', cdSteps(['Find Sally\'s', raw`$$2(18) - 5 = 31$$`])),
      s('similarity', split(raw`If $PQ = 5$, find $QS$.`), '5', raw`\frac{C + X + 1}{5}`, raw`\frac{50}{5}`, '10', splitSteps(raw`$PS = 2(5) = 10$, so $QS = 10 - 5 = 5$.`), { figure: 's-2002-split' }),
      s('sequences', term('3rd'), '29', raw`\frac{DX}{5}`, raw`\frac{290}{5}`, '58', termSteps(3, 29)),
      s('polynomials', raw`Find the sum of the positive values of $x$, such that $x^3 - 5x^2 = 4x - 20$.`, '7', raw`\frac{X - E}{3}`, raw`\frac{51}{3}`, '17', cubicSteps(['Add the positive ones', raw`$$2 + 5 = 7$$`])),
    ],
    [
      s('percent', solid(raw`$5 \times 6 \times 7$`, raw`$3 \times 13 \times H$`), '7', raw`\frac{A + 5}{2}`, raw`\frac{12}{2}`, '6', solidSteps(210, '3(13)', 39, 7)),
      s('literal', cds('Bill'), '18', raw`\frac{B + X}{3}`, raw`\frac{24}{3}`, '8', cdSteps([])),
      s('similarity', split(raw`If $PR = 10$, find $PT$.`), '20', raw`\frac{C - X}{2}`, raw`\frac{12}{2}`, '6', splitSteps(raw`$$PT = 2(10) = 20$$`), { figure: 's-2002-split' }),
      s('sequences', term('5th'), '47', raw`\frac{DX}{3}`, raw`\frac{282}{3}`, '94', termSteps(5, 47)),
      s('polynomials', raw`Find the only negative root of $x^3 + 20 = 5x^2 + 4x$.`, '-2', raw`\frac{E + X}{4}`, raw`\frac{92}{4}`, '23', cubicSteps(['Pick the negative one', raw`$x = -2$`])),
    ],
    [
      s('literal', squares(5, 23), '115', raw`\frac A5`, raw`\frac{115}{5}`, '23', squareSteps(5, 23)),
      s('literal', ages('Zach'), '13', raw`\frac{B + X}{4}`, raw`\frac{36}{4}`, '9', ageSteps()),
      s('angles', towns(15, 25), '12', '2X - C', '18 - 12', '6', townSteps(15, 25, 20, 8)),
      s('percent', theater('3.75', '4.65'), '40', raw`\frac{D + 2X}{4}`, raw`\frac{52}{4}`, '13', theaterSteps('3.75', '4.50', '4.65', '0.15', 'There are 3 adults for every 2 children', 40)),
      s('sequences', sequence(199), '25', '2(E - X)', '2(25 - 13)', '24', sequenceSteps(199), sequenceReview(199)),
    ],
    [
      s('literal', squares(7, 21), '147', raw`\frac A7`, raw`\frac{147}{7}`, '21', squareSteps(7, 21)),
      s('literal', ages('Mack'), '27', raw`\frac{B + X}{6}`, raw`\frac{48}{6}`, '8', ageSteps('Find Mack\'s age', raw`$$2(13) + 1 = 27$$`)),
      s('angles', towns(8, 10), '9', '2C + X', '18 + 8', '26', townSteps(8, 10, 6, 15)),
      s('percent', theater('4.25', '5.50'), '20', raw`\frac{D + \frac12X}{3}`, raw`\frac{33}{3}`, '11', theaterSteps('4.25', '5.10', '5.50', '0.40', 'There are 4 adults for every child', 20)),
      s('sequences', sequence(351), '44', raw`\frac EX`, raw`\frac{44}{11}`, '4', sequenceSteps(351), sequenceReview(351)),
    ],
  ],
  team: [
    [
      p('ratio', raw`A large truck has 18 identical tires. The truck also carries 3 spare tires. If each tire lasts 36,000 miles and the operator uses all 21 tires equally, how far can the truck be driven until new tires are necessary?`, number('42000', { units: ['miles', 'mi'] }), steps(
        'Add up all the tire miles', raw`$$21(36000) = 756000$$`,
        'Divide by the tires in use', raw`$$756000 \div 18 = 42000$$`)),
      p('circles', raw`A near-earth satellite orbits the earth at an altitude of 100 miles. Assuming the earth is a perfect sphere with radius 4000 miles, find the distance in miles from the satellite to the furthest point on the earth's surface it can “see.”`, number('900', { units: ['miles', 'mi'] }), steps(
        'Draw the tangent', raw`The furthest point is where a line from the satellite just touches the earth. It makes a right angle with the radius.`,
        'Use the Pythagorean theorem', raw`$$\sqrt{4100^2 - 4000^2}$$ $$= \sqrt{100(8100)} = 900$$`)),
      p('areas', raw`Sean has a regular glass in the shape of a cylinder and another glass in the shape of a cone. The cone has the same diameter as the cylinder but half the height. Sean fills the conical glass and pours the contents into the cylindrical glass. How many times must this be done to fill the cylindrical glass to the top?`, number('6', { units: ['times'] }), steps(
        'Compare the volumes', raw`A cone is $\frac13$ of a cylinder with the same height. With half the height it is $$\tfrac13 \cdot \tfrac12 = \tfrac16$$`,
        'Count', raw`It takes 6 cones to fill the cylinder.`)),
      p('logs', raw`Maine's population is growing at 0.8% per year. At that rate, in how many years will the population double? Round the answer to the nearest whole year.`, number('87', { units: ['years'] }), steps(
        'Write an equation', raw`$$1.008^x = 2$$`,
        'Use logs', raw`$$x = \frac{\log 2}{\log 1.008} \approx 86.99$$`,
        'Round', raw`87 years`)),
      p('percent', raw`The four bases in major league baseball are arranged at the vertices of a square. What percent faster would you have to run if you ran all the way around touching all four bases by traveling in a circle instead of along the sides of the square, in the same time? Round your answer to the nearest integer percent.`, number('11', { units: ['%', 'percent'] }), steps(
        'Find each distance', raw`Say each side is $s$. The square is $4s$. The circle's diameter is the diagonal, so it is $\pi s\sqrt2$.`,
        'Divide', raw`$$\frac{\pi\sqrt2}{4} \approx 1.1107$$`,
        'Find the percent', raw`In the same time, the speed must be about 11% faster.`)),
      p('trig-mechanics', raw`Consider vertex $A$ in the $8 \times 9 \times 12$ rectangular solid shown. If the inner diagonal $AE$ is drawn, find the greatest angle measure between $AE$ and any of the edges meeting at $A$: $AB$, $AC$, and $AD$. Express your answer in degrees, rounding to the nearest tenth.`, number('61.9', { units: ['degrees', '°'] }), steps(
        'Find the diagonal', raw`$$\sqrt{8^2 + 9^2 + 12^2} = \sqrt{289} = 17$$`,
        'Write each cosine', raw`Each edge is a leg of a right triangle with hypotenuse $AE$. The cosines are $\frac{8}{17}$, $\frac{9}{17}$ and $\frac{12}{17}$.`,
        'Use the smallest cosine', raw`It makes the greatest angle: $$\cos^{-1}\left(\tfrac{8}{17}\right) \approx 61.9°$$`), { figure: 's-2002-box' }),
      p('number-theory', raw`Suppose $x$ is divisible by 2, $x + 1$ is divisible by 3, $x + 2$ is divisible by 4, $x + 3$ is divisible by 5, $x + 4$ is divisible by 6, and $x + 5$ is divisible by 7. Find the least possible value of $x$ greater than 2.`, number('422'), steps(
        'Look for a pattern', raw`$x = 2$ works for all of them. Going up by a multiple of 2, 3, 4, 5, 6 and 7 keeps it working.`,
        'Find the LCM', raw`The LCM of 2, 3, 4, 5, 6 and 7 is 420.`,
        'Add', raw`$$2 + 420 = 422$$`)),
      p('trig-mechanics', raw`A ship left harbor at 7:00 a.m. traveling at 10 knots. Another ship left the harbor at 9:00 a.m. traveling slower than the first ship and at a heading 10° different. At noon, the two ships were exactly 25 nautical miles apart. Find the speed of the second ship in knots. Round your answer to the nearest 10th.`, number('8.6', { units: ['knots'] }), steps(
        'Find the distances', raw`By noon the first ship has gone $5(10) = 50$ miles. The second has gone 3 hours at speed $s$, which is $3s$.`,
        'Use the law of cosines', raw`$$25^2 = 50^2 + (3s)^2 - 2(50)(3s)\cos 10°$$ $$9s^2 - 295.44s + 1875 = 0$$`,
        'Use the quadratic formula', raw`$s \approx 8.6$ or 24.2. The second ship is slower than 10 knots, so it is 8.6.`)),
    ],
    [
      p('circles', raw`A regular polygon is inscribed in a circle. If the side length of the polygon is the same as the radius of the circle, how many sides does the polygon have?`, number('6'), steps(
        'Draw two radii', raw`With one side they make an equilateral triangle, so the angle at the center is 60°.`,
        'Divide', raw`$$360 \div 60 = 6$$`)),
      p('number-theory', raw`How many of the 10 smallest prime numbers are factors of 2002?`, number('4'), steps(
        'Factor', raw`$$2002 = 2 \cdot 7 \cdot 11 \cdot 13$$`,
        'Check the list', raw`The 10 smallest primes go up to 29. All 4 of these are on it.`)),
      p('ratio', raw`A 10-speed bicycle is geared so that if you are in gear $x$, you must make $\frac1x$ revolutions with the pedals to rotate the bicycle wheels 1 revolution. If the bicycle wheels have a radius of $\frac6\pi$ feet, how many revolutions must you make with the pedals in 5th gear to travel a mile?`, number('88', { units: ['revolutions'] }), steps(
        'Find one turn of the wheels', raw`$$2\pi \cdot \frac6\pi = 12 \text{ feet}$$`,
        'Find one turn of the pedals', raw`In 5th gear it turns the wheels 5 times: 60 feet.`,
        'Divide', raw`$$5280 \div 60 = 88$$`)),
      p('sequences', raw`On day 1, Elmer is paid 1 cent. Each day thereafter, Elmer is paid one cent more than twice the previous day's payment. On what day number does Elmer first receive over \$1000?`, number('17'), steps(
        'Find the pattern', raw`1, 3, 7, 15, 31. On day $n$ the pay is $2^n - 1$ cents.`,
        'Compare with 100,000 cents', raw`$2^{16} - 1 = 65535$ is too small. $2^{17} - 1 = 131071$ is enough, so it is day 17.`)),
      p('counting', raw`A digital clock displays three digits between 1:00 and 3:00. For how many minutes during this period do two of the digits displayed sum to the third digit?`, number('22', { units: ['minutes', 'min'] }), steps(
        'Count the times from 1:00', raw`1:01, 1:10, 1:12, 1:21, 1:23, 1:32, 1:34, 1:43, 1:45, 1:54 and 1:56. That is 11.`,
        'Count the times from 2:00', raw`2:02, 2:11, 2:13, 2:20, 2:24, 2:31, 2:35, 2:42, 2:46, 2:53 and 2:57. That is 11 more.`,
        'Add', raw`$$11 + 11 = 22$$`)),
      p('polynomials', raw`As the polynomial $f(x) = x^3 + 2x^2 - 9x - 18$ is graphed from left to right on the Cartesian coordinate system, it is positive and decreasing on only one interval, $a \le x \le b$, where $b$ is an integer. Find $b$.`, number('-2'), steps(
        'Factor in groups', raw`$$x^2(x + 2) - 9(x + 2)$$ $$= (x + 3)(x - 3)(x + 2)$$ The zeroes are $-3$, $-2$ and 3.`,
        'Picture the graph', raw`It starts low, crosses at $-3$, goes up and turns, and comes down through $-2$. Then it is negative until 3, and after that it goes up.`,
        'Find b', raw`It is above the axis and going down only until it gets to 0 at $x = -2$.`)),
      p('circles', raw`Circle $O$ is inscribed in a square with side length 2. Find the radius of the largest circle, $Q$, that can be inscribed inside the square and outside circle $O$, as shown. Express in exact form.`, expression('3 - 2√2', { form: 'simplest' }), steps(
        'Measure to the corner', raw`Circle $O$ has radius 1. From $O$ to the corner is $\sqrt2$. From $Q$ to the corner is $r\sqrt2$ in the same way.`,
        'Write an equation', raw`Along that line: $$1 + r + r\sqrt2 = \sqrt2$$ $$r = \frac{\sqrt2 - 1}{\sqrt2 + 1}$$`,
        'Simplify', raw`Multiply the top and bottom by $\sqrt2 - 1$: $$r = (\sqrt2 - 1)^2 = 3 - 2\sqrt2$$`), { figure: 's-2002-corner' }),
      p('similarity', raw`In right triangle $ABC$, altitude $BD$ is drawn to the hypotenuse and circle $O$ is inscribed inside triangle $ABD$. Find the radius of circle $O$. Express your answer as a fraction in the form $\frac ab$, where $a$ and $b$ are relatively prime.`, number('280/53'), steps(
        'Look at the whole triangle', raw`The hypotenuse is $\sqrt{28^2 + 45^2} = 53$. The circle inscribed in a right triangle has radius $$\frac{28 + 45 - 53}{2} = 10$$`,
        'Use similar triangles', raw`$\triangle ABD$ is similar to $\triangle ABC$. Their hypotenuses are 28 and 53.`,
        'Scale the radius', raw`$$10 \cdot \frac{28}{53} = \frac{280}{53}$$`), { figure: 's-2002-inscribed' }),
    ],
  ],
});
