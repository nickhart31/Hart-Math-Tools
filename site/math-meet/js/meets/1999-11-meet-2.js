// November 1999, Meet 2. See `older` in helpers.js.
import { raw, number, expression, decimal, values, steps, q, review, older2 } from './helpers.js';

export default older2('1999-11', 'November 1999', {
  ratio: [
    q(raw`Simplify. Give an exact answer. $$\frac{8 \cdot 19 \div 19 \cdot 8}{8 + 19 - 19 + 8}$$`, number('4'), steps(
      'Do the top from left to right', raw`$$152 \div 19 \cdot 8 = 8 \cdot 8 = 64$$`,
      'Do the bottom', raw`$$8 + 19 - 19 + 8 = 16$$`,
      'Divide', raw`$$\tfrac{64}{16} = 4$$`)),
    q(raw`If 3 pips = 5 pops and 7 pops = 9 paps, how many pips are in 105 paps?`, number('49', { units: ['pips'] }), steps(
      'Turn paps into pops', raw`$$105 \cdot \tfrac79 = \tfrac{245}{3}$$`,
      'Turn pops into pips', raw`$$\tfrac{245}{3} \cdot \tfrac35 = 49$$`)),
    q(raw`It takes 15 workers to build 500 ft. of fencing in 6 hours. At this same rate, how many workers are needed to build 1000 ft. of fencing in 9 hours?`, number('20', { units: ['workers'] }), steps(
      'Find the work in worker-hours', raw`500 ft takes $15(6) = 90$ worker-hours, so 1000 ft takes 180.`,
      'Divide by the hours', raw`$$180 \div 9 = 20$$`)),
  ],
  sequences: [
    q(raw`Find the 10th term of the sequence which begins 5, 3.0, 1.8, … Round your answer to the nearest 10,000th.`, decimal('0.0503884800', 4), steps(
      'Find the ratio', raw`$$3 \div 5 = 0.6$$`,
      'Find the 10th term', raw`$$5(0.6)^9 \approx 0.0504$$`)),
    q(raw`The 19th term of an arithmetic sequence is $-8$. The 85th term is 1114. Find the 65th term.`, number('774'), steps(
      'Find the step', raw`$$\frac{1114 - (-8)}{85 - 19} = \frac{1122}{66} = 17$$`,
      'Go back 20 terms', raw`$$1114 - 20(17) = 774$$`)),
    q(raw`The first three terms of a geometric series of positive integers are represented in $x$ as follows: $x - 8$, $2x - 1$, $10x - 5$. Find the numerical value of the 4th term.`, number('625'), steps(
      'Find the ratio', raw`$$\frac{10x - 5}{2x - 1} = 5$$`,
      'Find x', raw`$$2x - 1 = 5(x - 8)$$ $$x = 13$$`,
      'Find the terms', raw`5, 25, 125. The 4th is $125(5) = 625$.`)),
  ],
  counting: [
    q(raw`Sara's family has a porch swing that holds three people. There are 10 ways of selecting the three people to sit on the swing. How many people are there in Sara's family?`, number('5', { units: ['people'] }), steps(
      'Write an equation', raw`$$\binom n3 = 10$$ $$n(n - 1)(n - 2) = 60$$`,
      'Solve', raw`$5 \cdot 4 \cdot 3 = 60$, so $n = 5$.`)),
    q(raw`Find the numerical coefficient of $abc$ in the expansion of: $\left((a + b) + c\right)^3$`, number('6'), steps(
      'Think of three factors', raw`To get $abc$, take $a$ from one factor, $b$ from another and $c$ from the last.`,
      'Count the ways', raw`$$3! = 6$$`)),
    q(raw`Al, Ben and Carl play youth football. Eight parents, each with a vehicle that can carry at least 4 growing boys, have volunteered to transport the youths to and from the game. Any one, two or all three of the boys can return home in any one or some of the 8 vehicles. In how many different ways can they board the vehicles and return home?`, number('512'), steps(
      'Look at one boy', raw`Each boy can pick any of the 8 vehicles. There is always room.`,
      'Multiply', raw`$$8 \cdot 8 \cdot 8 = 512$$`)),
  ],
  polynomials: [
    q(raw`Find the sum of the coefficients of the polynomial resulting from the product $(x + 2)(x + 3)(x + 5)(x - 1)$.`, number('0'), steps(
      'Put in x = 1', raw`That leaves only the coefficients, added up.`,
      'Find it', raw`$$(3)(4)(6)(0) = 0$$`)),
    q(raw`Find the zeroes of the polynomial $12x^3 + 16x^2 - 27x - 36$.`, values('3/2', '-3/2', '-4/3'), steps(
      'Group', raw`$$4x^2(3x + 4) - 9(3x + 4)$$ $$= (4x^2 - 9)(3x + 4)$$`,
      'Factor', raw`$$(2x - 3)(2x + 3)(3x + 4) = 0$$`,
      'Solve', raw`$x$ is $\frac32$, $-\frac32$ or $-\frac43$.`),
    review('answer', raw`The key has only $-\frac32$ and $-\frac43$.`, raw`The answers are $\frac32$, $-\frac32$ and $-\frac43$.`, raw`A cubic can have three zeroes. $\frac32$ works too: $40.5 + 36 - 40.5 - 36 = 0$. The key's first answer may have been $\pm\frac32$.`)),
    q(raw`Find all the solutions of the equation $x^4 + 4x^3 - x^2 - 8x + 4 = 0$.`, values('1', '-2', '(-3 + √17)/2', '(-3 - √17)/2'), steps(
      'Find easy roots', raw`1 works: $1 + 4 - 1 - 8 + 4 = 0$. $-2$ works: $16 - 32 - 4 + 16 + 4 = 0$`,
      'Divide', raw`$(x - 1)(x + 2) = x^2 + x - 2$, and the other factor is $x^2 + 3x - 2$.`,
      'Use the quadratic formula', raw`$$x = \frac{-3 \pm \sqrt{17}}{2}$$`)),
  ],
  areas: [
    q(raw`Find the volume in cubic centimeters of a square pyramid whose height is twice as long as its base edge, if its base area is 144 cm².`, number('1152', { units: ['cm^3', 'cubic cm', 'cubic centimeters'] }), steps(
      'Find the edge and height', raw`The edge is $\sqrt{144} = 12$, so the height is 24.`,
      'Find the volume', raw`$$\tfrac13(144)(24) = 1152$$`)),
    q(raw`Find the area of a triangle whose sides are 8, 12, and 16.`, expression('12√15'), steps(
      'Use Heron’s formula', raw`Half the perimeter is $s = 18$: $$\sqrt{18(18 - 8)(18 - 12)(18 - 16)}$$`,
      'Simplify', raw`$$\sqrt{18(10)(6)(2)} = \sqrt{2160} = 12\sqrt{15}$$`)),
    q(raw`7 ball bearings with diameters of 1 cm are placed in a shallow can of water which is filled to the top with water. The inside height of the can and of the water is the same as the height of each ball bearing. Find the volume of water left in the can in cubic centimeters, if all the ball bearings are tangent and these are tangent to the can, as pictured. Give an exact answer.`, expression('13π/12', { units: ['cm^3', 'cubic cm', 'cubic centimeters'] }), steps(
      'Find the can', raw`3 balls fit across, so its radius is $\frac32$. Its height is 1: $$\pi\left(\tfrac32\right)^2(1) = \tfrac{9\pi}{4}$$`,
      'Find the balls', raw`$$7 \cdot \tfrac43\pi\left(\tfrac12\right)^3 = \tfrac{7\pi}{6}$$`,
      'Subtract', raw`$$\tfrac{27\pi}{12} - \tfrac{14\pi}{12} = \tfrac{13\pi}{12}$$`), { figure: 'o2-1999-5' }),
  ],
});
