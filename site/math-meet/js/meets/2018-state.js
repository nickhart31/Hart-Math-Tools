// State Meet 2018. See `state`, `p` and `s` in helpers.js.
import { raw, number, expression, interval, steps, review, p, s, state } from './helpers.js';

const runners = (slow, fast, miles) => raw`Runners R and S both leave a common starting point at the same time. R runs at ${slow} mph and S runs at ${fast} mph. When S reaches a house ${miles} miles from the start, she immediately turns around and runs back toward the starting point. How many miles from the house do R and S pass each other?`;
const runnerSteps = (slow, fast, miles, time, far, left) => steps(
  'Add their distances', raw`When they pass, together they have covered the whole way twice, which is ${2 * miles} miles: $$${slow}t + ${fast}t = ${2 * miles}$$ $$t = ${time}$$`,
  'Find how far R ran', raw`$$${slow}\left(${time}\right) = ${far}$$`,
  'Subtract from the whole way', raw`$$${miles} - ${far} = ${left}$$`);
const bisectors = (a, b) => raw`One segment has endpoints $(1, 7)$ and $(8, 7)$, while another segment has endpoints $${a}$ and $${b}$. Find the $y$-coordinate of the point where their perpendicular bisectors meet. Express it as a mixed number.`;
const notCircle = (near, far, a) => review('wording', raw`It calls the segments chords of one circle, and asks for the $y$-coordinate of the center.`, raw`It asks for the $y$-coordinate of the point where their perpendicular bisectors meet.`,
  raw`No circle goes through all four endpoints. The point where the bisectors meet is about ${near} from $(1, 7)$ but about ${far} from $${a}$. The answer is the same.`);
const cubic = (b, c, d, re, im) => raw`The expression $x^3 - ${b}x^2 + ${c}x - ${d}$ factors into $$\begin{aligned} & (x - [${re} + ${im}i])(x - [${re} - ${im}i]) \\ & \cdot (x - k) \end{aligned}$$ Find the value of $k$. $i = \sqrt{-1}$.`;
const cubicSteps = (d, re, im, k) => steps(
  'Multiply the two complex roots', raw`$$(${re} + ${im}i)(${re} - ${im}i) = ${re * re} + ${im * im} = 13$$`,
  'Use the product of the roots', raw`The three roots multiply to ${d}, the last number with its sign changed: $$13k = ${d}$$ $$k = ${k}$$`);
const percent = (j, top, bottom) => raw`If $J$ is ${j}% of $K$, what percent is $${top}J$ of $${bottom}K$? The answer is $A$%. Find $A$.`;
const candy = (few, change, many) => raw`Molly buys ${few} boxes of candy and gets ${change} cents in change, when she pays with a ten dollar bill. How many cents of change would she receive if she bought ${many} boxes and paid with a fifty dollar bill? Assume no sales tax and each box is priced the same.`;
const candySteps = (few, change, many, each) => steps(
  'Find the price of a box', raw`In cents: $$1000 - ${change} = ${1000 - change}$$ $$${1000 - change} \div ${few} = ${each}$$`,
  'Find the cost of the others', raw`$$${many}(${each}) = ${many * each}$$`,
  'Find the change', raw`$$5000 - ${many * each} = ${5000 - many * each}$$`);
const split = (ab, bc, ca) => raw`In triangle $ABC$, $AB = ${ab}$, $BC = ${bc}$ and $CA = ${ca}$. Point $D$ is placed on $\overline{BC}$ and segment $\overline{AD}$ is drawn. If $\overline{AD}$ bisects $\angle BAC$, find the length $DC$.`;
const splitSteps = (ab, bc, ca, one, two, answer) => steps(
  'Use the angle bisector', raw`It cuts the opposite side in the same ratio as the other two sides: $$BD : DC = ${ab} : ${ca} = ${one} : ${two}$$`,
  'Find DC', raw`$DC$ is ${two} of the ${one + two} parts: $$\tfrac{${two}}{${one + two}}(${bc}) = ${answer}$$`);
const perfect = (ask) => raw`$P$ is a perfect number if and only if there exists some positive integer, $N$, such that $P = (2^N - 1)(2^{N - 1})$ and $2^N - 1$ is a prime number. Find ${ask}.`;
const interval2 = (low, high, ratio, first, second) => raw`If the interval $${low} \le x \le ${high}$ is divided into sub-intervals with lengths from the smaller number to the larger number in the ratio of $${ratio}$, where is the division between the ${first} and ${second} sub-intervals? Give the answer as a mixed number.`;

export default state(2018, {
  individual: [
    [
      p('counting', raw`Welcome to the Maine State Math Meet! At today's meet there are 6 individual rounds, each with a 3-point, a 4-point and a 5-point problem. An individual's score for the meet is the total of all points scored during these 6 rounds. How many unique individual score totals are there?`, number('69'), steps(
        'Count every whole number', raw`The most is $6(12) = 72$. From 0 to 72 there are 73 whole numbers.`,
        'Take out the ones that can\'t happen', raw`No one can score 1 or 2. No one can miss just 1 or 2 points, so 71 and 70 are out too.`,
        'Check the rest', raw`Every number from 3 to 69 can be made with 3s, 4s and 5s: $$73 - 4 = 69$$`)),
      p('circles', raw`$ABCDE$ is a pentagon inscribed in a circle. $m\angle EAB = 110°$ and $m\angle BCD = 120°$. Find the absolute value of the difference between the degree measure of the largest angle and the smallest angle in triangle $BDE$.`, number('20', { units: ['degrees', '°'] }), steps(
        'Use quadrilateral ABDE', raw`Opposite angles in a circle add to 180°: $$\angle BDE = 180° - 110° = 70°$$`,
        'Use quadrilateral BCDE', raw`$$\angle BED = 180° - 120° = 60°$$`,
        'Find the last angle', raw`$$\angle EBD = 180° - 70° - 60° = 50°$$`,
        'Subtract', raw`$$70° - 50° = 20°$$`), { figure: 's-2018-pentagon' }),
      p('number-theory', raw`Just out of curiosity, how many positive integer factors does $15!$ have?`, number('4032'), steps(
        'Factor 15!', raw`Count each prime in the numbers from 1 to 15: $$2^{11} \cdot 3^6 \cdot 5^3 \cdot 7^2 \cdot 11 \cdot 13$$`,
        'Count the factors', raw`Add 1 to each exponent and multiply: $$12 \cdot 7 \cdot 4 \cdot 3 \cdot 2 \cdot 2 = 4032$$`)),
    ],
    [
      p('counting', raw`In how many ways can 7 students line up to leave a classroom, if the girls must leave ahead of the 4 boys?`, number('144'), steps(
        'Line up the girls', raw`There are $7 - 4 = 3$ girls: $3! = 6$ ways.`,
        'Line up the boys', raw`$4! = 24$ ways.`,
        'Multiply', raw`$$6(24) = 144$$`)),
      p('ratio', raw`Buses leave Boston going north on I-95 to Maine every hour on the hour. If the buses all travel at 55 mph, then a limousine traveling at 70 mph south on I-95 from Maine will pass a northbound bus every $N$ minutes. Find $N$ to the nearest tenth.`, number('132/5', { units: ['minutes'] }), steps(
        'Find the gap between buses', raw`In one hour a bus goes 55 miles, so the buses are 55 miles apart.`,
        'Find how fast they close in', raw`They go toward each other: $55 + 70 = 125$ mph.`,
        'Find the time', raw`$$\tfrac{55}{125}(60) = 26.4$$`)),
      p('trig-identities', raw`Find the sum of all values of $\theta$, where $0° \le \theta < 360°$, that satisfy the following: $$\begin{aligned} & 3\tan\theta\sec^2\theta - 4\tan\theta \\ & = 3\sqrt3\sec^2\theta - 4\sqrt3 \end{aligned}$$`, number('1020', { units: ['degrees', '°'] }), steps(
        'Factor', raw`$$\tan\theta(3\sec^2\theta - 4)$$ $$= \sqrt3(3\sec^2\theta - 4)$$ $$(\tan\theta - \sqrt3)(3\sec^2\theta - 4) = 0$$`,
        'Solve the first part', raw`$\tan\theta = \sqrt3$ at 60° and 240°.`,
        'Solve the second part', raw`$\sec^2\theta = \frac43$, so $\cos\theta = \pm\frac{\sqrt3}{2}$: 30°, 150°, 210° and 330°.`,
        'Add', raw`$$300° + 720° = 1020°$$`)),
    ],
    [
      p('ratio', raw`Suzie's bicycle has tires with a radius of 20 inches. Each of her tires makes 780 full revolutions when she rides to the gym. How many revolutions would the tires each make, if she instead rode her brother's bicycle that has 24 inch radius tires?`, number('650'), steps(
        'Compare the tires', raw`The distance is the same, so the radius times the turns stays the same: $$20(780) = 24n$$`,
        'Solve', raw`$$n = \tfrac56(780) = 650$$`)),
      p('similarity', raw`In the right triangle $ABC$, angle $C$ is a right angle. $\overline{CD}$ is drawn perpendicular to $\overline{AB}$ at $D$. If $AD = 10$ and $BC = 12$, find the length of $\overline{CD}$.`, expression('4√5'), steps(
        'Use similar triangles', raw`Let $BD = x$. Triangles $CBD$ and $ABC$ are similar: $$\frac{x}{12} = \frac{12}{x + 10}$$`,
        'Solve', raw`$$x^2 + 10x - 144 = 0$$ $$(x - 8)(x + 18) = 0$$ $$x = 8$$`,
        'Find CD', raw`$$CD^2 = 12^2 - 8^2 = 80$$ $$CD = 4\sqrt5$$`), { figure: 's-2018-altitude' }),
      p('percent', raw`Teams $A$ and $B$ play in a local baseball league. At one point, team $A$ had won $62\frac12\%$ of its games and team $B$ had won $58\frac13\%$ of its games. If team $B$ had won 12 more games than team $A$ and also lost 12 more games than team $A$, how many games had team $A$ lost?`, number('18'), steps(
        'Write the percents as fractions', raw`$62\frac12\% = \frac58$ and $58\frac13\% = \frac7{12}$. So team $A$ has $5x$ wins and $3x$ losses.`,
        'Use team B', raw`It has $5x + 12$ wins in $8x + 24$ games: $$\frac{5x + 12}{8x + 24} = \frac{7}{12}$$`,
        'Solve', raw`$$60x + 144 = 56x + 168$$ $$x = 6$$ Team $A$ lost $3(6) = 18$.`,
        'Check', raw`Team $A$: 30 of 48. Team $B$: 42 of 72, which is $\frac7{12}$.`)),
    ],
    [
      p('sequences', raw`The first three terms of an arithmetic progression are $\frac7{32}$, $\frac{17}{64}$ and $\frac5{16}$. Find the 21st term. Express it as an improper fraction in simplest form.`, number('37/32'), steps(
        'Find the step', raw`$$\tfrac{17}{64} - \tfrac{14}{64} = \tfrac{3}{64}$$`,
        'Take 20 steps', raw`$$\tfrac{14}{64} + 20\left(\tfrac{3}{64}\right) = \tfrac{74}{64} = \tfrac{37}{32}$$`)),
      p('number-theory', raw`Find the least possible positive value of constant $k$, so that each member of the set $\left\{\frac{25}{12}k, \frac{35}{48}k, \frac{75}{108}k\right\}$ is an integer. Express $k$ as an improper fraction in simplest form.`, number('144/5'), steps(
        'Simplify', raw`$\frac{75}{108} = \frac{25}{36}$.`,
        'See what k needs', raw`The top of $k$ has to cancel 12, 48 and 36, so use their LCM, 144. The bottom has to go into 25, 35 and 25, so use their GCF, 5.`,
        'Write k and check', raw`$k = \frac{144}{5}$ makes the members 60, 21 and 20.`)),
      p('statistics', raw`The elements in data set $A$ have a mean value of 8. The elements in data set $B$ have a mean of 25. If the mean value of all the elements of $A$ and $B$ together is 19 and both $A$ and $B$ have at least 100 elements, what is the least possible number of elements in set $B$?`, number('187'), steps(
        'Write an equation', raw`With $a$ and $b$ elements: $$8a + 25b = 19(a + b)$$ $$6b = 11a$$`,
        'Use whole numbers', raw`$a = 6k$ and $b = 11k$. We need $6k \ge 100$, so $k$ is at least 17.`,
        'Find b', raw`$$11(17) = 187$$`)),
    ],
    [
      p('logs', raw`Find integer $N$, if $\log_4 N = 3 + \log_4 3$.`, number('192'), steps(
        'Put the logs together', raw`$$\log_4\tfrac N3 = 3$$`,
        'Undo the log', raw`$$\tfrac N3 = 4^3 = 64$$ $$N = 192$$`)),
      p('trig-mechanics', raw`If $AC = 40$, $FE = 8\sqrt3$, $m\angle BAC = 60° = m\angle BED$, $\overline{AB} \perp \overline{BC}$, $\overline{BD} \perp \overline{CE}$, $\overline{EF} \perp \overline{CE}$ and $\overline{CD} \cong \overline{BD}$. Find $DF$.`, expression('14√2'), steps(
        'Find BC', raw`Triangle $ABC$ is 30-60-90 with hypotenuse 40, so $AB = 20$ and $BC = 20\sqrt3$.`,
        'Find BD', raw`Triangle $BDC$ is a right triangle with equal legs: $$BD = \frac{20\sqrt3}{\sqrt2} = 10\sqrt6$$`,
        'Find DE', raw`Triangle $BDE$ is 30-60-90, with $BD$ across from 60°: $$DE = \frac{10\sqrt6}{\sqrt3} = 10\sqrt2$$`,
        'Find DF', raw`$$DF^2 = (10\sqrt2)^2 + (8\sqrt3)^2$$ $$= 200 + 192 = 392$$ $$DF = 14\sqrt2$$`), { figure: 's-2018-triangles' }),
      p('functions', raw`Let $f(x) = \dfrac{k}{1 - x}$. Find all positive values of constant $k$ such that $f^{-1}(x)$ will equal $x$ for some real value of $x$.`, interval('0 < k ≤ 1/4'), steps(
        'Turn it around', raw`If $f^{-1}(x) = x$, then $f(x) = x$ too: $$\frac{k}{1 - x} = x$$`,
        'Write a quadratic', raw`$$x^2 - x + k = 0$$`,
        'Use the discriminant', raw`It has a real solution when $1 - 4k \ge 0$: $$k \le \tfrac14$$ $k$ is positive, so $0 < k \le \frac14$.`)),
    ],
    [
      p('matrices', raw`Find $xy$ if $22x + 23y = 16$ and $23x + 22y = 29$.`, number('-42'), steps(
        'Add the equations', raw`$$45x + 45y = 45$$ $$x + y = 1$$`,
        'Subtract the first from the second', raw`$$x - y = 13$$`,
        'Solve', raw`$2x = 14$, so $x = 7$ and $y = -6$: $$xy = -42$$`)),
      p('coordinate', raw`Two lines, whose slopes are $\frac23$ and $\frac58$, have an $x$-intercept of 6. What is the absolute value of the difference of their $y$-intercepts? Give the answer as a fraction.`, number('1/4'), steps(
        'Find each y-intercept', raw`Going from $x = 6$ back to 0 changes $y$ by $-6$ times the slope: $$-6\left(\tfrac23\right) = -4$$ $$-6\left(\tfrac58\right) = -\tfrac{15}{4}$$`,
        'Find the difference', raw`$$\left|-4 + \tfrac{15}{4}\right| = \tfrac14$$`)),
      p('circles', raw`A lookout is positioned on a crow's nest of a ship, and the lookout's eyes are 52.8 feet above the surface of the ocean. To the nearest integer, how far from the ship in miles can the lookout see the horizon? Assume the earth is a perfect sphere with radius of 4000 miles.`, number('9', { units: ['miles'] }), steps(
        'Change to miles', raw`$$52.8 \div 5280 = 0.01$$`,
        'Draw a right triangle', raw`The line of sight is tangent to the earth, so it makes a right angle with the radius there: $$4000^2 + d^2 = 4000.01^2$$`,
        'Solve', raw`$$d^2 = 2(4000)(0.01) + 0.01^2$$ $$= 80.0001$$ $d$ is about 8.94, which rounds to **9** miles.`)),
    ],
  ],
  relays: [
    [
      s('matrices', raw`Find $y$ given the system: $7x - 12y = -19$ and $5x + 6y = 103$.`, '8', 'A^2', '8^2', '64', steps(
        'Make the y terms cancel', raw`Double the second and add: $$17x = 187$$ $$x = 11$$`,
        'Find y', raw`$$55 + 6y = 103$$ $$y = 8$$`)),
      s('ratio', runners(7, 9, 7), '7/8', '5BX', raw`5\left(\tfrac78\right)(64)`, '280', runnerSteps(7, 9, 7, raw`\tfrac78`, raw`6\tfrac18`, raw`\tfrac78`)),
      s('coordinate', bisectors('(0, 1)', '(4, 9)'), '15/4', 'CX', raw`\tfrac{15}{4}(280)`, '1050', steps(
        'Find the first bisector', raw`The first segment is flat, so its bisector is the line $x = \frac92$.`,
        'Find the second bisector', raw`The midpoint is $(2, 5)$ and the slope is 2, so the bisector has slope $-\frac12$: $$y - 5 = -\tfrac12(x - 2)$$`,
        'Put them together', raw`$$y = 5 - \tfrac12\left(\tfrac52\right) = 3\tfrac34$$`), notCircle('4.8', '5.3', '(0, 1)')),
      s('complex', cubic(15, 67, 117, 3, 2), '9', raw`\frac{X}{D + 21}`, raw`\frac{1050}{30}`, '35', cubicSteps(117, 3, 2, 9)),
      s('trig-mechanics', raw`Evaluate $$\sin\left(\tan^{-1}\left(\cos\left(\sin^{-1}\left(\tfrac12\right)\right)\right)\right)$$ using only first quadrant angles.`, [raw`\tfrac{\sqrt{21}}{7}`, expression('√21/7')], 'E^2X', raw`\tfrac37(35)`, '15', steps(
        'Work from the inside', raw`$\sin^{-1}\frac12 = 30°$, and $\cos 30° = \frac{\sqrt3}{2}$.`,
        'Draw a triangle', raw`An angle with tangent $\frac{\sqrt3}{2}$ has legs $\sqrt3$ and 2, and hypotenuse $\sqrt{3 + 4} = \sqrt7$.`,
        'Find its sine', raw`$$\frac{\sqrt3}{\sqrt7} = \frac{\sqrt{21}}{7}$$`)),
    ],
    [
      s('matrices', raw`Find $y$ given that $9x - 8y = -151$ and $-7x + 4y = 93$.`, '11', '(A + 2)^2', '13^2', '169', steps(
        'Make the y terms cancel', raw`Double the second and add: $$-5x = 35$$ $$x = -7$$`,
        'Find y', raw`$$49 + 4y = 93$$ $$y = 11$$`)),
      s('ratio', runners(6, 7, 10), '10/13', raw`\frac{4BX}{5}`, raw`\tfrac45\left(\tfrac{10}{13}\right)(169)`, '104', runnerSteps(6, 7, 10, raw`\tfrac{20}{13}`, raw`9\tfrac{3}{13}`, raw`\tfrac{10}{13}`)),
      s('coordinate', bisectors('(-1, 2)', '(5, 10)'), '33/8', 'CX', raw`\tfrac{33}{8}(104)`, '429', steps(
        'Find the first bisector', raw`The first segment is flat, so its bisector is the line $x = \frac92$.`,
        'Find the second bisector', raw`The midpoint is $(2, 6)$ and the slope is $\frac43$, so the bisector has slope $-\frac34$: $$y - 6 = -\tfrac34(x - 2)$$`,
        'Put them together', raw`$$y = 6 - \tfrac34\left(\tfrac52\right) = 4\tfrac18$$`), notCircle('4.5', '5.9', '(-1, 2)')),
      s('complex', cubic(17, 65, 169, 2, 3), '13', raw`\frac XD`, raw`\frac{429}{13}`, '33', cubicSteps(169, 2, 3, 13)),
      s('trig-mechanics', raw`Evaluate $$\sec\left(\cot^{-1}\left(\sin\left(\cos^{-1}\left(\tfrac12\right)\right)\right)\right)$$ using only first quadrant angles.`, [raw`\tfrac{\sqrt{21}}{3}`, expression('√21/3')], 'E^2X', raw`\tfrac73(33)`, '77', steps(
        'Work from the inside', raw`$\cos^{-1}\frac12 = 60°$, and $\sin 60° = \frac{\sqrt3}{2}$.`,
        'Draw a triangle', raw`Cotangent is the near leg over the far leg. So the near leg is $\sqrt3$, the far leg is 2 and the hypotenuse is $\sqrt7$.`,
        'Find its secant', raw`$$\frac{\sqrt7}{\sqrt3} = \frac{\sqrt{21}}{3}$$`)),
    ],
    [
      s('percent', percent(90, 2, 3), '60', raw`\frac35A`, raw`\tfrac35(60)`, '36', steps(
        'Use an easy number', raw`Let $K = 10$. Then $J = 9$.`,
        'Compare', raw`$$\frac{2(9)}{3(10)} = \frac{18}{30} = 60\%$$`)),
      s('percent', candy(2, 126, 11), '193', 'B - 5X', '193 - 5(36)', '13', candySteps(2, 126, 11, 437)),
      s('similarity', split(14, 15, 21), '9', raw`\frac{3C + 5X}{2}`, raw`\frac{27 + 65}{2}`, '46', splitSteps(14, 15, 21, 2, 3, 9)),
      s('ratio', interval2(raw`4\frac34`, raw`14\frac18`, '3:4:5:6:7', '3rd', '4th'), ['9\\tfrac14', number('37/4')], raw`\frac{4D + 9}{X}`, raw`\frac{37 + 9}{46}`, '1', steps(
        'Find the width', raw`$$14\tfrac18 - 4\tfrac34 = 9\tfrac38 = \tfrac{75}{8}$$`,
        'Find the part before the division', raw`The first three are $3 + 4 + 5 = 12$ of the 25 parts: $$\tfrac{12}{25} \cdot \tfrac{75}{8} = 4\tfrac12$$`,
        'Add it to the start', raw`$$4\tfrac34 + 4\tfrac12 = 9\tfrac14$$`)),
      s('number-theory', perfect('the sum of the least three perfect numbers'), '530', raw`\sqrt{E - X}`, raw`\sqrt{530 - 1}`, '23', steps(
        'Try each N', raw`$2^N - 1$ is 1, 3, 7, 15, 31 for $N$ from 1 to 5. It is prime for 2, 3 and 5.`,
        'Find the perfect numbers', raw`$$3(2) = 6$$ $$7(4) = 28$$ $$31(16) = 496$$`,
        'Add', raw`$$6 + 28 + 496 = 530$$`)),
    ],
    [
      s('percent', percent(30, 3, 2), '45', raw`\frac35A`, raw`\tfrac35(45)`, '27', steps(
        'Use an easy number', raw`Let $K = 10$. Then $J = 3$.`,
        'Compare', raw`$$\frac{3(3)}{2(10)} = \frac{9}{20} = 45\%$$`)),
      s('percent', candy(3, 76, 16), '72', '3X - B', '3(27) - 72', '9', candySteps(3, 76, 16, 308)),
      s('similarity', split(15, 24, 25), '15', raw`\frac{3C + 5X}{9}`, raw`\frac{45 + 45}{9}`, '10', splitSteps(15, 24, 25, 3, 5, 15)),
      s('ratio', interval2(raw`4\frac14`, raw`16\frac18`, '4:5:6:7:8', '2nd', '3rd'), ['7\\tfrac{13}{16}', number('125/16')], raw`\frac{100X}{D}`, raw`1000 \div \tfrac{125}{16}`, '128', steps(
        'Find the width', raw`$$16\tfrac18 - 4\tfrac14 = 11\tfrac78 = \tfrac{95}{8}$$`,
        'Find the part before the division', raw`The first two are $4 + 5 = 9$ of the 30 parts: $$\tfrac{9}{30} \cdot \tfrac{95}{8} = \tfrac{57}{16} = 3\tfrac{9}{16}$$`,
        'Add it to the start', raw`$$4\tfrac14 + 3\tfrac{9}{16} = 7\tfrac{13}{16}$$`)),
      s('number-theory', perfect('the fourth least perfect number'), '8128', raw`\sqrt{\frac{E + 64}{X}}`, raw`\sqrt{\frac{8192}{128}}`, '8', steps(
        'Try each N', raw`$2^N - 1$ is 1, 3, 7, 15, 31, 63, 127 for $N$ from 1 to 7. It is prime for 2, 3, 5 and 7.`,
        'Use the fourth one', raw`$N = 7$: $$127(64) = 8128$$`)),
    ],
  ],
  team: [
    [
      p('number-theory', raw`Sally receives an electronic payment every month "on the third Wednesday of the month". The dates of the days within the months on which she receives these payments are therefore from day number $A$ (earliest day of the month) through day $B$ (latest day), inclusive. Find the product $AB$.`, number('315'), steps(
        'Find the earliest', raw`If the 1st is a Wednesday, the third one is the 15th.`,
        'Find the latest', raw`The first Wednesday is the 7th at the latest, and then the third one is the 21st.`,
        'Multiply', raw`$$15(21) = 315$$`)),
      p('exponents', raw`Find $|x - y|$ if $\sqrt x + \sqrt y = \sqrt{7 + 2\sqrt{10}}$, where $x$ and $y$ are positive integers.`, number('3'), steps(
        'Square both sides', raw`$$x + y + 2\sqrt{xy} = 7 + 2\sqrt{10}$$`,
        'Match the parts', raw`$x + y = 7$ and $xy = 10$, so the numbers are 5 and 2.`,
        'Subtract', raw`$$|5 - 2| = 3$$`),
      review('wording', raw`It doesn't say what kind of numbers $x$ and $y$ are.`, raw`It adds "where $x$ and $y$ are positive integers."`, raw`Without that there are many answers. For example, $y = 0$ and $x = 7 + 2\sqrt{10}$ fits too. The key's answer, 3, is the one for integers.`)),
      p('conics', raw`The circle $x^2 + y^2 - 2x + 4y - 164 = 0$ intersects the line $x = -4$ at two points, $(-4, y_1)$ and $(-4, y_2)$. Find the product of $y_1$ and $y_2$.`, number('-140'), steps(
        'Put in -4', raw`$$16 + y^2 + 8 + 4y - 164 = 0$$ $$y^2 + 4y - 140 = 0$$`,
        'Use the product of the solutions', raw`For $y^2 + by + c = 0$ the solutions multiply to $c$: **-140**.`,
        'Check', raw`The solutions are 10 and $-14$.`)),
      p('counting', raw`Let $N$ equal the number of unique non-empty subsets of the set $S$, where $S = \{A, B, C, D, E, F, G, H\}$. Find the value of $N$ in the binary system of numeration ($N$ is in base 2). Remember that any set is a subset of itself.`, number('11111111'), steps(
        'Count the subsets', raw`Each of the 8 letters is in or out: $2^8 = 256$. Take away the empty set: 255.`,
        'Write it in base 2', raw`$256$ is 1 followed by eight 0s. One less is eight 1s: $$11111111_2$$`)),
      p('number-theory', raw`The 9 ordered triples listed below are all side lengths of triangles. How many are right triangles? $(8, 15, 17)$, $(18, 80, 82)$, $(65, 72, 97)$, $(37, 51, 63)$, $(30, 40, 50)$, $\left(\frac12, \frac23, \frac56\right)$, $(24, 70, 74)$, $(19, 77, 80)$, $(15, 36, 39)$`, number('7'), steps(
        'Look for known triangles', raw`$(8, 15, 17)$ is one. $(18, 80, 82)$ is twice 9-40-41. $(30, 40, 50)$ is ten times 3-4-5, and $\left(\frac12, \frac23, \frac56\right)$ is one sixth of it. $(24, 70, 74)$ is twice 12-35-37. $(15, 36, 39)$ is three times 5-12-13.`,
        'Check the others', raw`$$65^2 + 72^2 = 9409 = 97^2$$ $$37^2 + 51^2 = 3970, \ 63^2 = 3969$$ $$19^2 + 77^2 = 6290, \ 80^2 = 6400$$ Only the first of these works.`,
        'Count', raw`$$6 + 1 = 7$$`)),
      p('number-theory', raw`Find the greatest prime number factor of 124,488, which equals $53^3 - 29^3$.`, number('19'), steps(
        'Use the difference of cubes', raw`$53 - 29 = 24$ is a factor: $$124488 \div 24 = 5187$$`,
        'Keep factoring', raw`$$5187 = 3 \cdot 1729$$ $$1729 = 7 \cdot 13 \cdot 19$$`,
        'Pick the greatest', raw`It is **19**.`)),
      p('ratio', raw`April and May both begin running laps at the start/finish line of a circular track at the same time, but run in opposite directions. If both runners maintain constant speeds and they first pass each other when April has gone 170 degrees around the track, how many laps has May run when the two first pass each other at the start/finish line?`, number('19', { units: ['laps'] }), steps(
        'Compare their speeds', raw`When April has gone 170°, May has gone $360° - 170° = 190°$. So their speeds are in the ratio $17 : 19$.`,
        'Use whole laps', raw`At the start/finish line both have run whole laps. 17 and 19 have no common factor, so the first time is after 17 laps for April and **19** for May.`)),
      p('probability', raw`A number is chosen at random from the whole numbers 200 to 700. What is the probability that the number chosen is divisible by 2 or 3, but not 6? Express it as a fraction in simplest form.`, number('84/167'), steps(
        'Count the numbers', raw`$$700 - 200 + 1 = 501$$`,
        'Count the multiples', raw`There are 251 multiples of 2, 167 multiples of 3, and 83 multiples of 6.`,
        'Take out the multiples of 6', raw`They are in both lists, so take them out of each: $$251 + 167 - 2(83) = 252$$`,
        'Divide', raw`$$\tfrac{252}{501} = \tfrac{84}{167}$$`)),
    ],
    [
      p('probability', raw`Sylvia has 6 quarters in her pocket, including 2 rare quarters. If she selects 2 of the quarters at random, what is the probability she selects neither of the rare coins? Write the answer as a fraction.`, number('2/5'), steps(
        'Pick one at a time', raw`4 of the 6 are not rare. After one of those is gone, 3 of the 5 are not rare: $$\tfrac46 \cdot \tfrac35 = \tfrac25$$`)),
      p('inequalities', raw`For how many integer values of $x$ is $-20 < \sqrt[3]{x} < -10$?`, number('6999'), steps(
        'Cube each part', raw`$$-8000 < x < -1000$$`,
        'Count', raw`From $-7999$ to $-1001$: $$7999 - 1001 + 1 = 6999$$`)),
      p('matrices', raw`If $$\begin{bmatrix} 2 & 3 & -1 \\ 1 & -1 & 3 \\ 6 & 5 & -7 \end{bmatrix} \begin{bmatrix} x \\ y \\ z \end{bmatrix} = \begin{bmatrix} 14 \\ -16 \\ 34 \end{bmatrix}$$ find the value of $x + y - z$.`, number('6'), steps(
        'Write the first and third equations', raw`$$2x + 3y - z = 14$$ $$6x + 5y - 7z = 34$$`,
        'Look for a shortcut', raw`Add them: $$8x + 8y - 8z = 48$$ $$x + y - z = 6$$`,
        'Check', raw`The solution is $x = -2$, $y = 5$, $z = -3$.`)),
      p('areas', raw`Square $ABCD$ is inscribed in a circle. The circle is inscribed in a 12-35-37 right triangle. Point $E$ is selected at random on $\overline{AB}$ and triangle $ECD$ is drawn. Find the area of triangle $ECD$.`, number('25'), steps(
        'Find the radius of the circle', raw`For a right triangle it is half of the legs minus the hypotenuse: $$\frac{12 + 35 - 37}{2} = 5$$`,
        'Find the square', raw`Its diagonal is the diameter, 10, so its area is $\frac12(10)(10) = 50$.`,
        'Find the triangle', raw`$ECD$ has the same base and height as the square, wherever $E$ is. So it is half: **25**.`)),
      p('angles', raw`On the coordinate system shown, $C$ is on the positive $y$-axis and $B$ is on the positive $x$-axis. $\overline{CD}$ bisects $\angle BCE$, and $\overline{BD}$ bisects $\angle CBF$. Find $m\angle D$ in degrees.`, number('45', { units: ['degrees', '°'] }), steps(
        'Name the half angles', raw`Let $\angle BCD = x$ and $\angle CBD = y$. Then the angles of triangle $ABC$ at $C$ and $B$ are $180 - 2x$ and $180 - 2y$.`,
        'Use the right angle at A', raw`Those two add to 90: $$360 - 2x - 2y = 90$$ $$x + y = 135$$`,
        'Use triangle BCD', raw`$$\angle D = 180 - 135 = 45$$`), { figure: 's-2018-bisectors' }),
      p('complex', raw`The points $P = (1 + i)^{10}$ and $Q = (1 - i)^{10}$ are graphed in the complex plane. Find the distance in this plane between $P$ and $Q$.`, number('64'), steps(
        'Square first', raw`$(1 + i)^2 = 2i$ and $(1 - i)^2 = -2i$.`,
        'Raise to the 5th power', raw`$$P = (2i)^5 = 32i$$ $$Q = (-2i)^5 = -32i$$`,
        'Find the distance', raw`$$32 + 32 = 64$$`)),
      p('polynomials', raw`Let $$p(x) = x^4 + ax^3 + bx^2 + cx + d$$ where $a$, $b$, $c$ and $d$ are integers. If there exist 40 possible unique rational roots of $p(x)$, for a given value of $d$ with unknown integer values for $a$, $b$, and $c$, find the least possible positive value for $d$.`, number('240'), steps(
        'Use the rational root rule', raw`The first number is 1, so every rational root is a factor of $d$, positive or negative. 40 possible roots means $d$ has 20 positive factors.`,
        'See how to get 20', raw`The exponents plus 1 multiply to 20: 20, $10 \cdot 2$, $5 \cdot 4$ or $5 \cdot 2 \cdot 2$.`,
        'Make the smallest number', raw`$$2^4 \cdot 3 \cdot 5 = 240$$ The others are larger: $2^9 \cdot 3 = 1536$ and $2^4 \cdot 3^3 = 432$.`),
      review('wording', raw`It says "40 possible unique real roots" and "the least possible value for $d$."`, raw`It says "rational roots" and "the least possible positive value for $d$."`, raw`There is no limit on how many real numbers could be a root, but only 40 rational numbers can. Without "positive", $d$ could be a negative number with 20 factors. The answer is the same.`)),
      p('number-theory', raw`Ignoring the colon, the display on a 12 hour digital clock can read as a three- or four-digit whole number. How many of the whole numbers displayed are perfect squares?`, number('16'), steps(
        'List the three-digit squares', raw`The last two digits have to be less than 60. These work: 100, 121, 144, 225, 256, 324, 400, 441, 529, 625, 729, 841 and 900. That is 13.`,
        'List the four-digit squares', raw`The clock stops at 12:59. These work: 1024, 1156 and 1225. That is 3.`,
        'Add', raw`$$13 + 3 = 16$$`)),
    ],
  ],
});
