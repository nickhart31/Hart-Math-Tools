// State Meet 2025. See `state`, `p` and `s` in helpers.js.
import { raw, number, expression, pair, steps, review, p, s, state } from './helpers.js';

const only = (n, k, m, c) => raw`Find the only positive integer satisfying $$3(${n} - x) - ${k}\left(\tfrac{x^2}{${k}} - \tfrac{${m}}{4} - ${c}\right) = 0$$`;
const average = (who, list, subject) => raw`${who} has received ${list} on ${who === 'Judi' ? 'her' : 'his'} ${subject} quizzes this semester. What is ${who === 'Judi' ? 'her' : 'his'} ${subject} quiz average?`;
const simplifies = (top, bottom) => raw`The expression $$\frac{${top}}{${bottom}}$$ simplifies to an expression of the form $ax^2 + bx + c$, where $a$, $b$ and $c$ are integers. Find the product $abc$.`;

export default state(2025, {
  individual: [
    [
      p('number-theory', raw`Find the least common multiple (LCM) of 75 and 81.`, number('2025'), steps(
        'Factor each number', raw`$$75 = 3 \cdot 5^2$$ $$81 = 3^4$$`,
        'Take the highest power of each prime', raw`$$3^4 \cdot 5^2 = 81(25) = 2025$$`)),
      p('conics', raw`For what positive value of $k$ will the circle $$x^2 + y^2 - 6x + ky + 9 = 0$$ have a radius of 5?`, number('10'), steps(
        'Complete the squares', raw`$$(x - 3)^2 + \left(y + \tfrac k2\right)^2 = -9 + 9 + \tfrac{k^2}{4}$$`,
        'Use the radius', raw`The right side is $r^2 = 25$: $$\tfrac{k^2}{4} = 25$$ $$k^2 = 100$$ $k$ is positive, so $k = 10$.`)),
      p('similarity', raw`A high-tension power line that is straight passes 2550 feet due north of a house and 1360 feet due east of the house. What is the closest the line gets to the house?`, number('1200', { units: ['feet', 'ft'] }), steps(
        'See the triangle', raw`North and east make a right angle at the house, so the line is the hypotenuse of a right triangle with legs 2550 and 1360.`,
        'Find the hypotenuse', raw`$1360 = 170(8)$ and $2550 = 170(15)$. This is an 8-15-17 triangle, so the hypotenuse is $170(17) = 2890$.`,
        'Find the height to it', raw`The closest distance $d$ is the height to the hypotenuse. Write the area in two ways: $$2890d = 2550(1360)$$ $$d = 1200$$`)),
    ],
    [
      p('algebraic-fractions', raw`Find $x$, if $\dfrac1x + \dfrac2x + \dfrac3x = \dfrac14$.`, number('24'), steps(
        'Add the fractions', raw`They have the same bottom: $$\tfrac6x = \tfrac14$$`,
        'Cross multiply', raw`$$x = 24$$`)),
      p('number-theory', raw`If the decimal (base 10) number 2025 is written in the binary (base 2) system, how many of its 11 digits will be 1's?`, number('8'), steps(
        'Take out powers of 2', raw`$$\begin{aligned} 2025 & = 1024 + 512 + 256 \\ & \quad + 128 + 64 + 32 \\ & \quad + 8 + 1 \end{aligned}$$`,
        'Count them', raw`Each power of 2 is a digit 1. There are **8**. In base 2 the number is 11111101001.`)),
      p('sequences', raw`The 10th term of a 50-term arithmetic sequence is 13 and the 41st term is 18. Find the sum of all terms in the sequence.`, number('775'), steps(
        'Pair the terms', raw`The 10th term is 10th from the start, and the 41st is 10th from the end. So they are a pair, and every pair adds to the same number: $$13 + 18 = 31$$`,
        'Add all the pairs', raw`50 terms make 25 pairs: $$25(31) = 775$$`)),
    ],
    [
      p('coordinate', raw`Find the value of constant $k$ so that the line $5x + ky + 17 = 0$ passes through the point $(2, 5)$.`, number('-27/5'), steps(
        'Put in the point', raw`$$5(2) + k(5) + 17 = 0$$`,
        'Solve', raw`$$5k = -27$$ $$k = -\tfrac{27}{5}$$`)),
      p('ratio', raw`Zippy enters a short triathlon that involves running for 4 km, swimming for 1 km, and biking for 8 km. She averages 6 m/s running, 2 m/s swimming and 15 m/s biking, where m/s is meters per second. The whole triathlon takes her MM:SS, where MM is the number of minutes and SS is the number of seconds, with SS less than 60. Find her total time and express it in MM:SS format.`, { type: 'minutes', value: '28:20', help: 'Type minutes and seconds, like 12:05.' }, steps(
        'Find each time in seconds', raw`Running: $\frac{4000}{6} = 666\frac23$. Swimming: $\frac{1000}{2} = 500$. Biking: $\frac{8000}{15} = 533\frac13$.`,
        'Add', raw`$$666\tfrac23 + 500 + 533\tfrac13 = 1700$$`,
        'Change to minutes', raw`$1700 = 60(28) + 20$, so the time is **28:20**.`)),
      p('trig-mechanics', raw`From point $P$, the tangent of the angle from the horizontal on the ground to the top of a flagpole is $\frac{13}{10}$. From point $Q$, twenty feet further from the base of the flagpole, the tangent of the angle from the horizontal on the ground to the top of the flagpole is $\frac{13}{14}$. Find the height of the flagpole in feet. Assume the ground in this problem is flat.`, number('65', { units: ['feet', 'ft'] }), steps(
        'Write two equations', raw`Let $h$ be the height and $x$ the distance from $P$ to the base. Tangent is the height over the distance: $$\frac hx = \frac{13}{10}$$ $$\frac{h}{x + 20} = \frac{13}{14}$$`,
        'Cross multiply', raw`$$10h = 13x$$ $$14h = 13x + 260$$`,
        'Subtract', raw`$$4h = 260$$ $$h = 65$$`,
        'Check', raw`$x = 50$: $\frac{65}{50} = \frac{13}{10}$ and $\frac{65}{70} = \frac{13}{14}$.`)),
    ],
    [
      p('percent', raw`Find $58\frac13\%$ of 84.`, number('49'), steps(
        'Write the percent as a fraction', raw`$$58\tfrac13\% = \frac{175}{300} = \frac{7}{12}$$`,
        'Multiply', raw`$$\tfrac{7}{12}(84) = 7(7) = 49$$`)),
      p('logs', raw`Find $M$ if $$\log_3 N = 2 + \frac{1}{\log_2 3}$$ and $$\log_M N = 1 - \frac{2}{\log_2 M}$$`, number('72'), steps(
        'Flip the fractions', raw`$\frac{1}{\log_2 3} = \log_3 2$, and $\frac{1}{\log_2 M} = \log_M 2$.`,
        'Find N', raw`$$\log_3 N = \log_3 9 + \log_3 2$$ $$N = 18$$`,
        'Find M', raw`$$\log_M 18 = \log_M M - \log_M 2^2$$ $$18 = \tfrac M4$$ $$M = 72$$`)),
      p('conics', raw`A ball is thrown at a somewhat upward angle and its position is given by the parametric equations $x = 32t$ and $y = 6 + 48t - 16t^2$, where $t$ is the elapsed time in seconds since the ball was thrown, $x$ is the horizontal distance in feet the ball has traveled at time $t$, and $y$ is the height of the ball in feet at time $t$. Find the location of the ball when it reaches its zenith (highest point). Write your answer as an $(x, y)$ ordered pair.`, pair('48', '42'), steps(
        'Find when it is highest', raw`$y$ is a parabola in $t$ that opens down, so the top is its vertex: $$t = \frac{-48}{2(-16)} = \frac32$$`,
        'Find x', raw`$$32\left(\tfrac32\right) = 48$$`,
        'Find y', raw`$$6 + 48\left(\tfrac32\right) - 16\left(\tfrac94\right)$$ $$= 6 + 72 - 36 = 42$$ The ball is at $(48, 42)$.`)),
    ],
    [
      p('angles', raw`Three lines are drawn in a plane and no two are parallel. The lines can be drawn in any way where all acute angles have measures of $m$ degrees. Find the sum of $m$ and $n$, where $n$ is the maximum number of $m$ degree angles that can be formed.`, number('66'), steps(
        'Make a triangle', raw`If the lines make an equilateral triangle, they cross in 3 places, and every acute angle is 60°. Each crossing has 2 acute angles, so there are 6.`,
        'Try another way', raw`If two lines meet at 90° and the third makes 45° angles with both, there are only 4 acute angles. Three lines through one point can make 6 angles of 60°, which ties.`,
        'Add', raw`The most is $n = 6$, with $m = 60$: $$60 + 6 = 66$$`)),
      p('trig-identities', raw`Find the value of the expression below if $\theta = 30°$. $$\sqrt{1 - \frac{1}{\cos^2\theta + \tan^2\theta + \sin^2\theta}}$$`, number('1/2'), steps(
        'Simplify the bottom', raw`$\cos^2\theta + \sin^2\theta = 1$, and $1 + \tan^2\theta = \sec^2\theta$.`,
        'Flip it', raw`$$\frac{1}{\sec^2\theta} = \cos^2\theta$$`,
        'Use the identity again', raw`$$\sqrt{1 - \cos^2\theta} = \sqrt{\sin^2\theta} = \sin 30° = \tfrac12$$`)),
      p('number-theory', raw`How many of the 21 natural numbers in the set $\{110, 111, 112, \ldots, 129, 130\}$ are composite numbers?`, number('19'), steps(
        'Cross out the primes', raw`It is easier to find the primes. The 11 even numbers are not prime. Neither are 115 and 125.`,
        'Check the other odd numbers', raw`111, 117, 123 and 129 are multiples of 3. $119 = 7(17)$ and $121 = 11^2$. Only 113 and 127 are left, and both are prime.`,
        'Subtract', raw`$$21 - 2 = 19$$`)),
    ],
    [
      p('counting', raw`Define 2, 3, 5, 6, 8, 9 and 0 as "curly digits", since most people write them using curves. How many of the 900 3-digit whole numbers can be formed using only "curly digits"?`, number('294'), steps(
        'Count the choices for each digit', raw`The first digit can't be 0, so it has 6 choices. The other two have 7 each.`,
        'Multiply', raw`$$6 \cdot 7 \cdot 7 = 294$$`)),
      p('circles', raw`As shown, three pulleys, each of radius $r$, are mounted in a plane so that their centers are vertices of an equilateral triangle. A fan belt is then installed over the pulleys. If each pulley is at a distance $r$ from the other two pulleys, then the length of the belt can be expressed as $kr$, where $k$ is a constant. Find the value of $k$.`, expression('9 + 2π'), steps(
        'Find the straight parts', raw`The centers are $r + r + r = 3r$ apart. Each straight part of the belt is as long as that, so the three parts add to $9r$.`,
        'Find the curved parts', raw`The belt turns 120° around each pulley. Three of those make one full circle: $2\pi r$.`,
        'Add', raw`The belt is $9r + 2\pi r$, so $k = 9 + 2\pi$.`), { figure: 's-2025-pulleys' }),
      p('counting', raw`Three beakers are placed on a rack, the left beaker ($L$), the middle beaker ($M$) and the right beaker ($R$). Beaker $L$ has a capacity of 5 oz. and is initially full of water. Beakers $M$ and $R$ have capacities of 4 oz. and 2 oz., respectively, and are initially empty. Using from 1 to 3 pour operations, how many possibilities are there for water left in beaker $L$ after the pours? A pour operation consists of pouring all the contents of one beaker into another. If the contents of the pouring beaker are greater than the remaining capacity of the receiving beaker, the excess remains in the pouring beaker.`, number('6'), steps(
        'Write what each beaker has', raw`Write the ounces in $L$, $M$ and $R$ in order. We start at 5-0-0.`,
        'Use 1 pour', raw`$L$ into $M$ gives 1-4-0. $L$ into $R$ gives 3-0-2.`,
        'Use 2 pours', raw`From 1-4-0, $L$ into $R$ gives 0-4-1, and $M$ back into $L$ gives 5-0-0. So $L$ can have 0, 1, 3 or 5.`,
        'Use 3 pours', raw`For 2: 3-0-2, then $L$ into $M$ gives 0-3-2, then $R$ into $L$ gives 2-3-0. For 4: 1-4-0, then 0-4-1, then $M$ into $L$ gives 4-0-1.`,
        'Count', raw`$L$ can have 0, 1, 2, 3, 4 or 5 ounces. That is **6** possibilities.`)),
    ],
  ],
  relays: [
    [
      s('polynomials', only(8, 12, 'x', 10), '12', '4A', '4(12)', '48', steps(
        'Multiply it out', raw`$$24 - 3x - x^2 + 3x + 120 = 0$$`,
        'Solve', raw`$-3x$ and $3x$ cancel: $$x^2 = 144$$ The positive solution is $x = 12$.`)),
      s('ratio', raw`Jerry can eat a whoopie pie every 40 seconds. Willy can eat one every 48 seconds. How many total whoopie pies can they eat in 4 minutes?`, '11', 'X - 4B', '48 - 4(11)', '4', steps(
        'Use seconds', raw`4 minutes is 240 seconds.`,
        'Count the pies', raw`Jerry eats $240 \div 40 = 6$ and Willy eats $240 \div 48 = 5$: $$6 + 5 = 11$$`)),
      s('circles', raw`$\overline{AB}$ is a chord in the circle with center $O$, and $O$ is on $\overline{AB}$. Point $C$ is on the circle and $m\angle AOC = 29°$. Find the measure of angle $ACB$ in degrees.`, '90', raw`\frac{2C}{X}`, raw`\frac{2(90)}{4}`, '45', steps(
        'See what AB is', raw`$\overline{AB}$ goes through the center, so it is a diameter.`,
        'Use the half circle', raw`An angle drawn in a half circle is a right angle: $\angle ACB = 90°$. We don't need the 29°.`), { figure: 's-2025-semicircle' }),
      s('polynomials', raw`Find the product of the two solutions of $5x^2 + 25x - 180 = 0$.`, '-36', raw`\sqrt{\frac{5D}{-X}}`, raw`\sqrt{\frac{5(-36)}{-45}}`, '2', steps(
        'Use the product rule', raw`For $ax^2 + bx + c = 0$, the solutions multiply to $\frac ca$: $$\frac{-180}{5} = -36$$`,
        'Check', raw`The solutions are 4 and $-9$, and $4(-9) = -36$.`)),
      s('counting', raw`A gondola has 6 seats arranged into two rows of 3 seats each, with each row facing the other. In how many ways can 6 people be seated in the gondola, if April and Ben insist on sitting next to each other, Chris and Dottie refuse to sit either next to each other or directly across from each other, and Earl and Fritz don't care where they sit?`, '96', raw`\frac{E}{X^2}`, raw`\frac{96}{2^2}`, '24', steps(
        'Seat April and Ben', raw`There are 4 pairs of seats next to each other, and 2 orders: $4(2) = 8$ ways.`,
        'Seat Chris and Dottie', raw`Four seats are left: one next to April and Ben, and the other whole row. Those seats make 6 pairs. One pair is across from each other and two are next to each other, so 3 pairs work, in 2 orders: 6 ways.`,
        'Seat Earl and Fritz', raw`They take the last two seats in 2 ways.`,
        'Multiply', raw`$$8 \cdot 6 \cdot 2 = 96$$`)),
    ],
    [
      s('polynomials', only(11, 4, '3x', 22), '11', '4A', '4(11)', '44', steps(
        'Multiply it out', raw`$$33 - 3x - x^2 + 3x + 88 = 0$$`,
        'Solve', raw`$-3x$ and $3x$ cancel: $$x^2 = 121$$ The positive solution is $x = 11$.`)),
      s('ratio', raw`A cold water faucet can fill a quart container in 12 seconds. A hot water faucet, in a different sink, can fill a quart container in 16 seconds. Using both faucets, how many quarts can be filled in 4 minutes?`, '35', 'X - B', '44 - 35', '9', steps(
        'Use seconds', raw`4 minutes is 240 seconds.`,
        'Count the quarts', raw`Cold fills $240 \div 12 = 20$ and hot fills $240 \div 16 = 15$: $$20 + 15 = 35$$`)),
      s('circles', raw`Chords $AB$, $CD$ and $EF$ all pass through $O$, the center of the circle shown. If $m\overset{\frown}{BC} = 75°$ and $m\overset{\frown}{AE} = 40°$, find $m\overset{\frown}{DF}$ in degrees.`, '65', 'C - 3X', '65 - 3(9)', '38', steps(
        'Use the half circle', raw`$\overline{AB}$ is a diameter, so the arcs from $A$ to $E$ to $C$ to $B$ add to 180°: $$\overset{\frown}{EC} = 180 - 40 - 75 = 65°$$`,
        'Use vertical angles', raw`$\angle DOF$ is across from $\angle COE$, so arc $DF$ is 65° too.`), { figure: 's-2025-diameters' }),
      s('polynomials', raw`Find the product of the two solutions of $4x^2 - 8x - 140 = 0$.`, '-35', 'D - X', '-35 - 38', '-73', steps(
        'Use the product rule', raw`For $ax^2 + bx + c = 0$, the solutions multiply to $\frac ca$: $$\frac{-140}{4} = -35$$`,
        'Check', raw`The solutions are 7 and $-5$, and $7(-5) = -35$.`)),
      s('counting', raw`A gondola has 8 seats arranged into two rows of 4 seats where each row faces the other. In how many ways can 8 different people be seated in the gondola, if April, Ben and Chris insist on sitting in 3 adjacent seats with Ben in the middle, Dottie insists on sitting in one of the end seats, and the four other people don't care where they sit?`, '576', 'E + 7X', '576 + 7(-73)', '65', steps(
        'Seat April, Ben and Chris', raw`Each row has 2 groups of 3 seats together, so there are 4 groups. April and Chris can switch sides: $4(2) = 8$ ways.`,
        'Seat Dottie', raw`There are 4 end seats, and the group always takes 1 of them. That leaves 3.`,
        'Seat the others', raw`Four people in 4 seats: $4! = 24$ ways.`,
        'Multiply', raw`$$8 \cdot 3 \cdot 24 = 576$$`)),
    ],
    [
      s('exponents', raw`For what value of $k$ is $8^k = \frac14$?`, '-2/3', '12A', raw`12\left(-\tfrac23\right)`, '-8', steps(
        'Use powers of 2', raw`$$2^{3k} = 2^{-2}$$`,
        'Solve', raw`$$3k = -2$$ $$k = -\tfrac23$$`)),
      s('statistics', average('Judi', "one 73, seven 80's, ten 85's, nine 90's, five 95's and four 100's", 'Latin'), '88', 'B - 10X', '88 - 10(-8)', '168', steps(
        'Count the quizzes', raw`$$1 + 7 + 10 + 9 + 5 + 4 = 36$$`,
        'Add the scores', raw`$$\begin{aligned} & 73 + 560 + 850 \\ & + 810 + 475 + 400 = 3168 \end{aligned}$$`,
        'Divide', raw`$$3168 \div 36 = 88$$`)),
      s('coordinate', raw`The vertices of a triangle are $A(5, 8)$, $B(2, 6)$ and $C(-2, 12)$. Calculate the area of the triangle.`, '13', '5C + X + 10', '5(13) + 168 + 10', '243', steps(
        'Look at the slopes', raw`$AB$ has slope $\frac{2}{3}$ and $BC$ has slope $\frac{6}{-4} = -\frac32$. They multiply to $-1$, so there is a right angle at $B$.`,
        'Find the legs', raw`$$AB = \sqrt{3^2 + 2^2} = \sqrt{13}$$ $$BC = \sqrt{4^2 + 6^2} = 2\sqrt{13}$$`,
        'Find the area', raw`$$\tfrac12 \cdot \sqrt{13} \cdot 2\sqrt{13} = 13$$`)),
      s('polynomials', simplifies(raw`\begin{gathered} 2x^5 - 16x^4 + 11x^3 \\ {} + 144x^2 - 251x + 30 \end{gathered}`, 'x^3 - 4x^2 - 11x + 30'), '-16', 'X + 15D', '243 + 15(-16)', '3', steps(
        'Find a and c from the ends', raw`The first terms give $2x^5 \div x^3 = 2x^2$. The last terms give $30 \div 30 = 1$. So it is $2x^2 + bx + 1$.`,
        'Find b', raw`Multiply back and look at $x^4$: $bx \cdot x^3$ and $2x^2(-4x^2)$ make $-16x^4$: $$b - 8 = -16$$ $$b = -8$$`,
        'Check the middle', raw`For $x^3$: $2(-11) + (-8)(-4) + 1 = 11$.`,
        'Multiply', raw`$$2(-8)(1) = -16$$`)),
      s('functions', raw`$f(x) = \dfrac{x + 3}{x - 2}$. If $f(f(f(x))) = \dfrac{ax + b}{cx + d}$, where $c > 0$ and $x \neq 2$ or 7, find the value of $ab - cd$.`, '120', 'EX', '120(3)', '360', steps(
        'Find f(f(x))', raw`Put $f(x)$ in for $x$, then multiply the top and bottom by $x - 2$: $$\frac{(x + 3) + 3(x - 2)}{(x + 3) - 2(x - 2)}$$ $$= \frac{4x - 3}{-x + 7}$$`,
        'Do it once more', raw`Multiply the top and bottom by $-x + 7$: $$\frac{(4x - 3) + 3(-x + 7)}{(4x - 3) - 2(-x + 7)}$$ $$= \frac{x + 18}{6x - 17}$$`,
        'Find ab - cd', raw`$$1(18) - 6(-17) = 18 + 102 = 120$$`)),
    ],
    [
      s('exponents', raw`For what value of $k$ is $8^k = \frac1{16}$?`, '-4/3', '24A', raw`24\left(-\tfrac43\right)`, '-32', steps(
        'Use powers of 2', raw`$$2^{3k} = 2^{-4}$$`,
        'Solve', raw`$$3k = -4$$ $$k = -\tfrac43$$`)),
      s('statistics', average('Burt', "one 60, eight 80's, nine 85's, nine 90's, six 95's and two 100's", 'French'), '87', 'B - 3X', '87 - 3(-32)', '183', steps(
        'Count the quizzes', raw`$$1 + 8 + 9 + 9 + 6 + 2 = 35$$`,
        'Add the scores', raw`$$\begin{aligned} & 60 + 640 + 765 \\ & + 810 + 570 + 200 = 3045 \end{aligned}$$`,
        'Divide', raw`$$3045 \div 35 = 87$$`)),
      s('coordinate', raw`The vertices of a triangle are $A(4, 3)$, $B(8, 13)$ and $C(9, 1)$. Find the area of the triangle.`, '29', raw`7\left(\frac X3 - 2C\right)`, raw`7(61 - 58)`, '21', steps(
        'Look at the slopes', raw`$AB$ has slope $\frac{10}{4} = \frac52$ and $AC$ has slope $-\frac25$. They multiply to $-1$, so there is a right angle at $A$.`,
        'Find the legs', raw`$$AB = \sqrt{4^2 + 10^2} = 2\sqrt{29}$$ $$AC = \sqrt{5^2 + 2^2} = \sqrt{29}$$`,
        'Find the area', raw`$$\tfrac12 \cdot 2\sqrt{29} \cdot \sqrt{29} = 29$$`)),
      s('polynomials', simplifies(raw`\begin{gathered} 3x^5 - 22x^4 + 24x^3 \\ {} + 83x^2 - 144x + 20 \end{gathered}`, 'x^3 - 5x^2 - 4x + 20'), '-21', 'X - 3D', '21 - 3(-21)', '84', steps(
        'Find a and c from the ends', raw`The first terms give $3x^5 \div x^3 = 3x^2$. The last terms give $20 \div 20 = 1$. So it is $3x^2 + bx + 1$.`,
        'Find b', raw`Multiply back and look at $x^4$: $bx \cdot x^3$ and $3x^2(-5x^2)$ make $-22x^4$: $$b - 15 = -22$$ $$b = -7$$`,
        'Check the middle', raw`For $x^3$: $3(-4) + (-7)(-5) + 1 = 24$.`,
        'Multiply', raw`$$3(-7)(1) = -21$$`)),
      s('functions', raw`$f(x) = \dfrac{x - 2}{x + 1}$. If $f(f(f(x))) = \dfrac{ax + b}{cx + d}$, where $c > 0$ and $x \neq \frac12$ or $-1$, find $abcd$.`, '-50', 'X - 8E', '84 - 8(-50)', '484', steps(
        'Find f(f(x))', raw`Put $f(x)$ in for $x$, then multiply the top and bottom by $x + 1$: $$\frac{(x - 2) - 2(x + 1)}{(x - 2) + (x + 1)}$$ $$= \frac{-x - 4}{2x - 1}$$`,
        'Do it once more', raw`Multiply the top and bottom by $2x - 1$: $$\frac{(-x - 4) - 2(2x - 1)}{(-x - 4) + (2x - 1)}$$ $$= \frac{-5x - 2}{x - 5}$$`,
        'Multiply', raw`$$(-5)(-2)(1)(-5) = -50$$`),
      review('wording', raw`It says $x \neq -\frac12$ or $-1$.`, raw`It says $x \neq \frac12$ or $-1$.`, raw`$f(f(x)) = \frac{-x - 4}{2x - 1}$, and its bottom is 0 at $x = \frac12$, not $-\frac12$. The answer is the same.`)),
    ],
  ],
  team: [
    [
      p('angles', raw`A math teacher has several polygonal cutouts, a triangle, a pentagon, a nonagon, a dodecagon and an icosagon. Find the sum of the number of sides of all the cutouts.`, number('49'), steps(
        'Recall each name', raw`A triangle has 3 sides, a pentagon 5, a nonagon 9, a dodecagon 12 and an icosagon 20.`,
        'Add', raw`$$3 + 5 + 9 + 12 + 20 = 49$$`)),
      p('exponents', raw`Convert each of the five expressions below into an integer and give the largest integer as your answer: $$2^9, \ 17 \cdot 31, \ 31^2 - 21^2, \ 8^3, \ 23^2$$`, number('529'), steps(
        'Work out each one', raw`$$2^9 = 512$$ $$17 \cdot 31 = 527$$ $$31^2 - 21^2 = (52)(10) = 520$$ $$8^3 = 512$$ $$23^2 = 529$$`,
        'Pick the largest', raw`It is **529**.`)),
      p('statistics', raw`Elmer has a goal to average $3.\overline7$ or lower per hole in a 9-hole golf tournament round. After 7 holes, his average is $3.\overline{285714}$ shots per hole. What is the maximum total number of shots he can take on the final two holes and still achieve his goal?`, number('11', { units: ['shots'] }), steps(
        'Write the averages as fractions', raw`$3.\overline7 = 3\frac79 = \frac{34}{9}$, and $3.\overline{285714} = 3\frac27 = \frac{23}{7}$.`,
        'Count the shots', raw`The goal is 34 shots in 9 holes. He has taken 23 in 7 holes.`,
        'Subtract', raw`$$34 - 23 = 11$$`)),
      p('matrices', raw`Find the sum of the entries that result from $$\begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix} \cdot \begin{bmatrix} x \\ y \end{bmatrix}$$ when $\theta = 30°$, $x = 10$ and $y = 2$.`, expression('6√3 + 4'), steps(
        'Multiply', raw`$$10\left(\tfrac{\sqrt3}{2}\right) - 2\left(\tfrac12\right) = 5\sqrt3 - 1$$ $$10\left(\tfrac12\right) + 2\left(\tfrac{\sqrt3}{2}\right) = 5 + \sqrt3$$`,
        'Add the entries', raw`$$6\sqrt3 + 4$$`)),
      p('algebraic-fractions', raw`The solutions for the following equation, in simplest form, are $\dfrac{a \pm b}{c}$. $$\begin{aligned} & \frac{2x - 1}{x^2 + x - 6} + \frac{4x + 3}{x^2 + 7x + 12} \\ & = \frac{3x - 1}{x^2 + 2x - 8} \end{aligned}$$ Find the value of $a^2 + b^2 + c^2$.`, number('48'), steps(
        'Factor the bottoms', raw`$$(x + 3)(x - 2)$$ $$(x + 3)(x + 4)$$ $$(x + 4)(x - 2)$$`,
        'Multiply by all three factors', raw`$$\begin{aligned} & (2x - 1)(x + 4) + (4x + 3)(x - 2) \\ & = (3x - 1)(x + 3) \end{aligned}$$`,
        'Multiply out', raw`$$6x^2 + 2x - 10 = 3x^2 + 8x - 3$$ $$3x^2 - 6x - 7 = 0$$`,
        'Use the quadratic formula', raw`$$x = \frac{6 \pm \sqrt{120}}{6} = \frac{3 \pm \sqrt{30}}{3}$$ None of these makes a bottom 0.`,
        'Add the squares', raw`$a = 3$, $b = \sqrt{30}$ and $c = 3$: $$9 + 30 + 9 = 48$$`)),
      p('coordinate', raw`5 points are plotted in the $xy$-plane. Point $P$ at $(4, 3)$, $Q$ at $(13, 10)$, $R$ at $(16, -1)$, $S$ at $(7, -8)$ and $T$ at $(-6, -2)$. Find the smallest distance between any two of these points.`, expression('5√5'), steps(
        'Compare the squares of the distances', raw`There are 10 pairs. The close ones are: $$PQ^2 = 9^2 + 7^2 = 130$$ $$PS^2 = 3^2 + 11^2 = 130$$ $$PT^2 = 10^2 + 5^2 = 125$$ $$QR^2 = 3^2 + 11^2 = 130$$ $$RS^2 = 9^2 + 7^2 = 130$$ The other five are 160 or more.`,
        'Take the root of the smallest', raw`$$\sqrt{125} = 5\sqrt5$$`)),
      p('exponents', raw`Simplify completely: $$\left(\frac{\sqrt[5]{m^{15}n^{75}} \cdot \sqrt[3]{m^{27}n^{33}}}{\sqrt[4]{m^{24}n^{44}} \cdot \sqrt[6]{m^{54}n^{72}}}\right)^{-\frac23}$$ Give the answer with positive exponents.`, expression('m²/n²'), steps(
        'Take each root', raw`Divide each exponent by the root: $$\frac{m^3n^{15} \cdot m^9n^{11}}{m^6n^{11} \cdot m^9n^{12}}$$`,
        'Combine', raw`$$\frac{m^{12}n^{26}}{m^{15}n^{23}} = \frac{n^3}{m^3}$$`,
        'Use the outside power', raw`The minus sign flips it, then take the $\frac23$ power: $$\left(\frac{m^3}{n^3}\right)^{\frac23} = \frac{m^2}{n^2}$$`)),
      p('number-theory', raw`Players $A$, $B$ and $C$ each start with the same positive integer, $N$, of spirit beads and do a process involving 8 passes. In the first four passes, each passes one-half of the beads he/she then has, first $A$ to $B$, then $B$ to $C$, then $C$ to $B$ and then $B$ to $A$. The last four passes are identical to the first four, except that each player passes one-third of the beads he/she has. If $N$ is the minimum so that all passes involve a whole number of beads, how many beads does $B$ have at the end?`, number('364', { units: ['beads'] }), steps(
        'Pass halves', raw`Use fractions of $N$. $A$ passes $\frac12$, so $B$ has $\frac32$. $B$ passes $\frac34$, so $C$ has $\frac74$. $C$ passes $\frac78$, so $B$ has $\frac{13}{8}$. $B$ passes $\frac{13}{16}$, so $A$ has $\frac{21}{16}$.`,
        'Pass thirds', raw`$A$ passes $\frac{7}{16}$, so $B$ has $\frac{20}{16}$. $B$ passes $\frac{5}{12}$, so $C$ has $\frac78 + \frac{5}{12} = \frac{31}{24}$. $C$ passes $\frac{31}{72}$, so $B$ has $\frac56 + \frac{31}{72} = \frac{91}{72}$. $B$ passes $\frac{91}{216}$.`,
        'Find the smallest N', raw`Every pass has to be whole. The bottoms are 2, 4, 8, 16, 16, 12, 72 and 216, and their LCM is 432.`,
        'Find what B has', raw`$B$ keeps $\frac23$ of $\frac{91}{72}$, which is $\frac{91}{108}$: $$\tfrac{91}{108}(432) = 364$$`)),
    ],
    [
      p('polynomials', raw`The number 3 is a root of $x^3 - 13x^2 + 80x - 150$ and the other two roots are complex numbers. Find the product of these two complex numbers.`, number('50'), steps(
        'Use the product of the roots', raw`When the first term is $x^3$, the three roots multiply to the last number with its sign changed: 150.`,
        'Divide by the root we know', raw`$$150 \div 3 = 50$$`,
        'Check', raw`$(x - 3)(x^2 - 10x + 50)$ multiplies back to the cubic.`)),
      p('coordinate', raw`Points $P$ and $Q$ are located in 3-dimensional space as follows: $P(5, 1, 4)$ and $Q(-7, 10, -4)$. Find the distance from $P$ to $Q$.`, number('17'), steps(
        'Find the three differences', raw`They are 12, 9 and 8.`,
        'Use the distance formula', raw`$$\sqrt{12^2 + 9^2 + 8^2} = \sqrt{289} = 17$$`)),
      p('number-theory', raw`Find the smallest 3-digit whole number greater than 113 that is prime.`, number('127'), steps(
        'Skip the easy ones', raw`Even numbers, 115 and 125 are not prime.`,
        'Check the rest', raw`117 and 123 are multiples of 3. $119 = 7(17)$ and $121 = 11^2$. Next is 127. It is not a multiple of 3, 5, 7 or 11, and $13^2$ is more than 127, so **127** is prime.`)),
      p('sequences', raw`Find the sum of the arithmetic series: $$\begin{aligned} & 95 + 87 + 79 + \cdots \\ & + (-89) + (-97) \end{aligned}$$`, number('-25'), steps(
        'Count the terms', raw`From 95 to $-97$ is 192, which is $192 \div 8 = 24$ steps. So there are 25 terms.`,
        'Use the average', raw`The average is $\frac{95 - 97}{2} = -1$: $$25(-1) = -25$$`)),
      p('number-theory', raw`Suppose $N$ is a positive integer less than 100 with the following two properties: (1) $N$ is a prime number, (2) $N + 2$ is also a prime number. Find the sum of all possible values of $N$.`, number('236'), steps(
        'List the primes', raw`Look for primes that are 2 apart: 3 and 5, 5 and 7, 11 and 13, 17 and 19, 29 and 31, 41 and 43, 59 and 61, 71 and 73.`,
        'Check near 100', raw`97 is prime, but $99$ is not.`,
        'Add the smaller ones', raw`$$\begin{aligned} & 3 + 5 + 11 + 17 \\ & + 29 + 41 + 59 + 71 = 236 \end{aligned}$$`)),
      p('probability', raw`Grace and Sophie flip a fair coin every evening to determine which of them will get to spend an hour playing with and grooming their cat, Muggles, that night. The probability that Grace will get exactly 4 Muggles nights in the next seven days is $\frac mn$, a fully simplified fraction. Find $m + n$.`, number('163'), steps(
        'Count all the ways', raw`Seven flips can go $2^7 = 128$ ways.`,
        'Count the good ways', raw`Pick Grace's 4 nights from 7: ${'$'}{}_7C_4 = 35$.`,
        'Add', raw`The probability is $\frac{35}{128}$, and it can't be simplified: $$35 + 128 = 163$$`)),
      p('counting', raw`To encrypt a word, an algorithm uses four steps as follows: (1) Turn each letter into its rank in the alphabet ($A = 1$, $B = 2$, …, $Z = 26$). (2) Write the sequence of numbers backwards. (3) Subtract each number from 27. (4) Convert each number into its corresponding letter ($1 = A$, $2 = B$, …, $26 = Z$). Decipher: **VVWZPXRSX**`, { type: 'word', value: 'CHICKADEE', help: 'Type the word.' }, steps(
        'Undo step 4', raw`Turn the letters into numbers: 22, 22, 23, 26, 16, 24, 18, 19, 24.`,
        'Undo step 3', raw`Subtract each from 27: 5, 5, 4, 1, 11, 3, 9, 8, 3.`,
        'Undo step 2', raw`Write them backwards: 3, 8, 9, 3, 11, 1, 4, 5, 5.`,
        'Undo step 1', raw`Turn them into letters: **CHICKADEE**.`)),
      p('matrices', raw`The solutions for $$\begin{vmatrix} x - 1 & x + 3 & 5 \\ 2 & x - 5 & 3 \\ x & 2 & x - 3 \end{vmatrix} = 89$$ are $x = d$ and $x = \dfrac{a \pm \sqrt b}{c}$, where $a$, $b$ and $c$ are relatively prime. Find the value of $a + b + c + d$.`, number('36'), steps(
        'Expand along the top row', raw`$$(x - 1)[(x - 5)(x - 3) - 6]$$ $$- (x + 3)[2(x - 3) - 3x]$$ $$+ 5[4 - x(x - 5)]$$`,
        'Simplify', raw`It is $x^3 - 13x^2 + 51x + 29$. Set it equal to 89: $$x^3 - 13x^2 + 51x - 60 = 0$$`,
        'Find a whole number root', raw`$x = 4$ works: $64 - 208 + 204 - 60 = 0$. Divide it out: $$(x - 4)(x^2 - 9x + 15) = 0$$`,
        'Use the quadratic formula', raw`$$x = \frac{9 \pm \sqrt{81 - 60}}{2} = \frac{9 \pm \sqrt{21}}{2}$$`,
        'Add', raw`$$9 + 21 + 2 + 4 = 36$$`)),
    ],
  ],
});
