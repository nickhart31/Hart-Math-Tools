// State Meet 1998. See `state`, `p` and `s` in helpers.js. Its relays were called Round I and II, Teams A and B, in this
// order, and not by color.
import { raw, number, expression, pair, values, all, steps, drawn, review, p, s, state } from './helpers.js';

const bars = (inside, n) => raw`Find the largest integer solution to $\left|${inside}\right| < ${n}$.`;
const median = () => raw`$ABCD$ is a trapezoid and $\overline{XY}$ is the median. Find the length of $\overline{PT}$.`;
const medianSteps = (long, short) => steps(
  'Find the median', raw`It is the average of the two bases: $$\tfrac12(${long} + ${short}) = ${(long + short) / 2}$$`,
  'Find the two ends', raw`$XP$ joins the midpoints of two sides of a triangle with the short base. So it is half of ${short}, which is ${short / 2}. $TY$ is the same.`,
  'Subtract', raw`$$${(long + short) / 2} - ${short / 2} - ${short / 2} = ${(long - short) / 2}$$`);
const couples = (word) => raw`${word} couples have reserved seats in a given row for a concert. In how many ways can they be seated, if the two members of each couple wish to sit together?`;
const product = (a, b) => raw`Find the sum of $a$ and $b$, if $$\begin{bmatrix} ${a} \end{bmatrix} \begin{bmatrix} a \\ b \end{bmatrix} = \begin{bmatrix} ${b} \end{bmatrix}$$`;
const tangent = (chord, touch) => raw`Points $A$, $B$ and $C$ are in order on a circle. The tangent at $C$ meets $\overline{AB}$ extended at $T$. If $AB = ${chord}$ and $CT = ${touch}$, find $BT$.`;
const tangentSteps = (chord, touch, answer) => steps(
  'Use the tangent rule', raw`The tangent squared is the outside part times the whole: $$x(x + ${chord}) = ${touch}^2$$`,
  'Factor', raw`$$x^2 + ${chord}x - ${touch * touch} = 0$$ $$(x - ${answer})(x + ${answer + chord}) = 0$$ A length is positive, so $x = ${answer}$.`);
const ellipse = raw`$$9x^2 + 16y^2 + 36x - 96y = -36$$`;
const ellipseSteps = (...last) => steps(
  'Complete the squares', raw`$$9(x + 2)^2 + 16(y - 3)^2$$ $$= -36 + 36 + 144 = 144$$`,
  'Divide by 144', raw`$$\frac{(x + 2)^2}{16} + \frac{(y - 3)^2}{9} = 1$$ The half-lengths are 4 and 3.`,
  'Find the chord', raw`From the center, 4 and 3 are the legs of a right triangle: $\sqrt{16 + 9} = 5$`, ...last);

export default state(1998, {
  individual: [
    [
      p('matrices', raw`Solve for $c$, if $$\begin{vmatrix} c + 2 & 3 \\ 4 & -2 \end{vmatrix} - \begin{vmatrix} 1 & 2 \\ -3 & c \end{vmatrix} = -34$$`, number('4'), steps(
        'Find each one', raw`$$-2(c + 2) - 12 = -2c - 16$$ $$c - (-6) = c + 6$$`,
        'Subtract', raw`$$-2c - 16 - c - 6 = -34$$ $$-3c = -12$$ $$c = 4$$`)),
      p('matrices', raw`A chemistry lab can be used by 38 students at one time. The lab has 16 workstations, some set up for two students and the rest for three students. How many are there of each kind of workstation? Write your answer as (two-student stations, three-student stations).`, pair('10', '6'), steps(
        'Pretend they all hold two', raw`$$16(2) = 32$$`,
        'Use the extra students', raw`There are $38 - 32 = 6$ more students, so 6 stations hold three.`,
        'Find the rest', raw`$16 - 6 = 10$ hold two.`)),
      p('exponents', raw`Find the real solution(s) for $y$, if $\sqrt{y + 2\sqrt y + 1} = 4$.`, number('9'), steps(
        'See the square', raw`$$y + 2\sqrt y + 1 = (\sqrt y + 1)^2$$`,
        'Solve', raw`$$\sqrt y + 1 = 4$$ $$\sqrt y = 3$$ $$y = 9$$`)),
    ],
    [
      p('similarity', raw`A man 6 ft 3 in tall casts a 100 ft shadow. How long is the shadow of a 5 ft woman at the same time of the day?`, number('80', { units: ['ft', 'feet'] }), steps(
        'Write a proportion', raw`6 ft 3 in is 6.25 ft: $$\frac{6.25}{100} = \frac5x$$`,
        'Solve', raw`$$6.25x = 500$$ $$x = 80$$`)),
      p('similarity', raw`$\overline{QR}$ of right triangle $PQR$ is divided into 5 equal parts. Four line segments parallel to $\overline{PQ}$ are drawn to $\overline{PR}$ from the points of division. If $PQ = 12$, find the sum of the lengths of the four line segments.`, number('24'), steps(
        'Use similar triangles', raw`From $R$, the segments are $\frac15$, $\frac25$, $\frac35$ and $\frac45$ of the way to $PQ$. So they are those parts of 12.`,
        'Add', raw`$$12 \cdot \frac{1 + 2 + 3 + 4}{5} = 24$$`), { figure: 's-1998-segments' }),
      p('sequences', raw`An object falling from rest in a vacuum falls 16 feet the first second, 48 ft the second second, 80 ft the third second, 112 ft the fourth second and so on. How far will the object fall in 15 seconds?`, number('3600', { units: ['feet', 'ft'] }), steps(
        'Find the 15th second', raw`Each second adds 32 ft: $$16 + 14(32) = 464$$`,
        'Add all 15', raw`$$\tfrac{15}{2}(16 + 464) = 3600$$`)),
    ],
    [
      p('number-theory', raw`Joel was 13 years old in a year in the 1980's, when he noticed that his age was a factor of the year. In what year was Joel born?`, number('1976'), steps(
        'Find the year', raw`$1980 \div 13$ is a little more than 152. $$13(153) = 1989$$`,
        'Subtract', raw`$$1989 - 13 = 1976$$`)),
      p('complex', raw`Find $a$ and $b$, if $b + 3ai + 2a + 4bi = 5$.`, pair('4', '-3'), steps(
        'Match the parts', raw`The real part is 5 and the imaginary part is 0: $$2a + b = 5$$ $$3a + 4b = 0$$`,
        'Solve', raw`$b = 5 - 2a$: $$3a + 20 - 8a = 0$$ $$a = 4$$ $$b = -3$$`)),
      p('ratio', raw`A search plane has a cruising speed of 250 mph and carries enough fuel for at most 5 hours of flying time. If there is a wind that averages 30 mph and the direction of the search is with the wind one way and against the wind the other, how far out can the plane search before it has to return?`, number('616', { units: ['miles', 'mi'] }), steps(
        'Find the two speeds', raw`With the wind it goes 280 mph. Against it, 220 mph.`,
        'Write an equation', raw`Both ways are the same distance: $$280t = 220(5 - t)$$ $$500t = 1100$$ $$t = 2.2$$`,
        'Find the distance', raw`$$280(2.2) = 616$$`)),
    ],
    [
      p('algebraic-fractions', raw`Simplify: $$\frac{t + 3}{3t - 1} + \frac{8t^2 + 8t + 2}{3t^2 - 7t + 2} - \frac{2t + 3}{t - 2}$$`, expression('(t + 1)/(t - 2)', { form: 'fraction' }), steps(
        'Find the common denominator', raw`$$3t^2 - 7t + 2 = (3t - 1)(t - 2)$$`,
        'Write each top', raw`$$(t + 3)(t - 2) = t^2 + t - 6$$ $$(2t + 3)(3t - 1) = 6t^2 + 7t - 3$$`,
        'Add and subtract', raw`$$t^2 + t - 6 + 8t^2 + 8t + 2$$ $$-\ 6t^2 - 7t + 3 = 3t^2 + 2t - 1$$`,
        'Factor and cancel', raw`$$\frac{(3t - 1)(t + 1)}{(3t - 1)(t - 2)} = \frac{t + 1}{t - 2}$$`)),
      p('number-theory', raw`Find the smallest positive integer that is divisible by every positive multiple of 10 less than 100.`, number('25200'), steps(
        'Take out the 10', raw`The numbers are 10 times 1 to 9. So find the LCM of 1 to 9 and multiply by 10.`,
        'Find the LCM', raw`$$2^3 \cdot 3^2 \cdot 5 \cdot 7 = 2520$$`,
        'Multiply', raw`$$10(2520) = 25200$$`)),
      p('logs', raw`If $c$ and $d$ are the solutions to $8x(x - 1) = x - 1$, find the value of $\log_2 c + \log_2 d$.`, number('-3'), steps(
        'Factor', raw`$$8x(x - 1) - (x - 1) = 0$$ $$(8x - 1)(x - 1) = 0$$ $x = \frac18$ or 1.`,
        'Add the logs', raw`$$\log_2\tfrac18 + \log_2 1 = -3 + 0 = -3$$`)),
    ],
    [
      p('logs', raw`Find the value of $A$, if $A = \log_{\sqrt{27}} 81$.`, number('8/3'), steps(
        'Use powers of 3', raw`$\sqrt{27} = 3^{3/2}$ and $81 = 3^4$: $$\left(3^{3/2}\right)^A = 3^4$$`,
        'Solve', raw`$$\tfrac32A = 4$$ $$A = \tfrac83$$`)),
      p('ratio', raw`In the 1984 Olympics, Carl Lewis of the United States won the gold medal in the 100 meter race with a time of 9.99 seconds. In the 1896 Olympics, Thomas Burke, also of the US, won the gold medal in the 100 meter race in 12.0 seconds. If they ran in the same race, repeating their respective times, by how many meters would Lewis beat Burke?`, number('16.75', { units: ['meters', 'm'] }), steps(
        'Find where Burke is', raw`After 9.99 seconds Burke has run $$\frac{100}{12}(9.99) = 83.25$$`,
        'Subtract', raw`$$100 - 83.25 = 16.75$$`)),
      p('areas', raw`A triangle whose sides are 7 ft, 7 ft and 6 ft is rotated through 270° around its shortest side. Find the volume of the solid which is generated.`, expression('60π', { units: ['ft^3', 'cubic ft', 'cubic feet'] }), steps(
        'Picture the solid', raw`A full turn makes two cones, base to base. Each has a height of 3, half of the 6 ft side.`,
        'Find the radius', raw`$$\sqrt{7^2 - 3^2} = \sqrt{40}$$`,
        'Find the full volume', raw`$$2 \cdot \tfrac13\pi(40)(3) = 80\pi$$`,
        'Take the part', raw`270° is $\frac34$ of a turn: $\frac34(80\pi) = 60\pi$`)),
    ],
    [
      p('exponents', raw`Evaluate $x + 2(-x^x - x)$ when $x = -2$.`, number('3/2'), steps(
        'Find the power', raw`$$(-2)^{-2} = \frac{1}{(-2)^2} = \tfrac14$$`,
        'Put it all in', raw`$$-2 + 2\left(-\tfrac14 + 2\right)$$ $$= -2 + \tfrac72 = \tfrac32$$`)),
      p('areas', raw`The inner diagonal of a cube is 18 inches long. Find the length of each edge of the cube.`, expression('6√3', { form: 'simplest', units: ['inches', 'in'] }), steps(
        'Use the diagonal rule', raw`$$x^2 + x^2 + x^2 = 18^2$$ $$x\sqrt3 = 18$$`,
        'Solve', raw`$$x = \frac{18}{\sqrt3} = 6\sqrt3$$`)),
      p('polynomials', raw`If $f(x) = 2x^3 + 11x^2 + ax + b$ has zeroes of $-\frac12$ and 1, find the value of $-2a + b$.`, number('8'), steps(
        'Use the zero at 1', raw`$$2 + 11 + a + b = 0$$ $$a + b = -13$$`,
        'Use the zero at -1/2', raw`$$-\tfrac14 + \tfrac{11}{4} - \tfrac a2 + b = 0$$ $$a - 2b = 5$$`,
        'Solve', raw`Subtract: $3b = -18$. So $b = -6$ and $a = -7$.`,
        'Put them in', raw`$$-2(-7) - 6 = 8$$`)),
    ],
  ],
  relays: [
    [
      s('inequalities', bars(raw`1 - \tfrac t2`, 5), '11', 'A', '', '11', steps(
        'Write it without the bars', raw`$$-5 < 1 - \tfrac t2 < 5$$`,
        'Solve', raw`$$-6 < -\tfrac t2 < 4$$ $$12 > t > -8$$`,
        'Pick the largest integer', raw`It must be less than 12, so it is **11**.`)),
      s('similarity', median(), '11', '2(X + B)', '2(22)', '44', medianSteps(54, 32), { figure: 's-1998-median-54' }),
      s('percent', raw`How many milliliters of pure acid must be added to 150 ml of a 30% solution of acid to obtain a 40% solution of acid?`, '25', '2C - X', '50 - 44', '6', steps(
        'Write an equation', raw`$$0.3(150) + x = 0.4(150 + x)$$`,
        'Solve', raw`$$45 + x = 60 + 0.4x$$ $$0.6x = 15$$ $$x = 25$$`)),
      s('counting', couples('Three'), '48', raw`\sqrt{\frac{DX}{2}}`, raw`\sqrt{144}`, '12', steps(
        'Put the couples in order', raw`$$3! = 6$$`,
        'Switch the two in each couple', raw`$$2 \cdot 2 \cdot 2 = 8$$`,
        'Multiply', raw`$$6(8) = 48$$`)),
      s('matrices', product(raw`4 & -3 \\ -3 & 2`, raw`-1 \\ 2`), '-9', raw`\left(\frac X2\right)\left(\frac3E\right)`, raw`6\left(-\tfrac13\right)`, '-2', steps(
        'Write two equations', raw`$$4a - 3b = -1$$ $$-3a + 2b = 2$$`,
        'Solve', raw`Double the first, triple the second, and add: $-a = 4$. So $a = -4$ and $b = -5$.`,
        'Add', raw`$$-4 + (-5) = -9$$`)),
    ],
    [
      s('inequalities', bars('3 - 2t', 7), '4', 'A', '', '4', steps(
        'Write it without the bars', raw`$$-7 < 3 - 2t < 7$$`,
        'Solve', raw`$$-10 < -2t < 4$$ $$5 > t > -2$$`,
        'Pick the largest integer', raw`It must be less than 5, so it is **4**.`)),
      s('similarity', median(), '9', raw`\sqrt{BX}`, raw`\sqrt{36}`, '6', medianSteps(35, 17), { figure: 's-1998-median-35' }),
      s('percent', raw`How many milliliters of water must be removed from 80 ml of a 40% salt solution to obtain a 50% salt solution?`, '16', raw`\frac{3C}{X}`, raw`\frac{48}{6}`, '8', steps(
        'Find the salt', raw`$$0.4(80) = 32$$`,
        'Find the new total', raw`32 is 50% of it, so it is 64 ml.`,
        'Subtract', raw`$$80 - 64 = 16$$`)),
      s('counting', couples('Four'), '384', raw`\sqrt{\frac{D}{3X}}`, raw`\sqrt{16}`, '4', steps(
        'Put the couples in order', raw`$$4! = 24$$`,
        'Switch the two in each couple', raw`$$2 \cdot 2 \cdot 2 \cdot 2 = 16$$`,
        'Multiply', raw`$$24(16) = 384$$`)),
      s('matrices', product(raw`2 & -1 \\ -3 & 1`, raw`8 \\ -11`), '1', raw`\frac{X + 8E}{4}`, raw`\frac{12}{4}`, '3', steps(
        'Write two equations', raw`$$2a - b = 8$$ $$-3a + b = -11$$`,
        'Solve', raw`Add them: $-a = -3$. So $a = 3$ and $b = -2$.`,
        'Add', raw`$$3 + (-2) = 1$$`)),
    ],
    [
      s('star-operations', raw`$\langle a \rangle$ means the smallest perfect square greater than $a$. Find the largest perfect square less than the product of $\langle 20 \rangle$ and $\langle 8 \rangle$.`, '196', 'A', '', '196', steps(
        'Do the operation', raw`$\langle 20 \rangle = 25$ and $\langle 8 \rangle = 9$.`,
        'Multiply', raw`$$25(9) = 225 = 15^2$$`,
        'Go to the square before it', raw`$$14^2 = 196$$`)),
      s('circles', tangent(24, 16), '8', raw`\frac{X}{B - 4} + 1`, '49 + 1', '50', tangentSteps(24, 16, 8)),
      s('algebraic-fractions', raw`The average of the reciprocals of two consecutive integers is $\frac{9}{40}$. Find the smaller of the two integers.`, '4', raw`\frac{25C}{X}`, raw`\frac{100}{50}`, '2', steps(
        'Find the sum', raw`The average is $\frac{9}{40}$, so the sum is $\frac{9}{20}$: $$\frac1n + \frac{1}{n + 1} = \frac{9}{20}$$`,
        'Clear the fractions', raw`$$20(2n + 1) = 9n(n + 1)$$ $$9n^2 - 31n - 20 = 0$$ $$(9n + 5)(n - 4) = 0$$`,
        'Pick the integer', raw`$n = 4$. Check: $\frac14 + \frac15 = \frac{9}{20}$`)),
      s('conics', raw`Find the length of the chord that connects an endpoint of the major axis with an endpoint of the minor axis of the ellipse ${ellipse}`, '5', 'X^D', '2^5', '32', ellipseSteps()),
      s('trig-mechanics', raw`Find the value of the cosine of the largest angle of the triangle with sides of 8, 10, 12.`, '1/8', '2EX', raw`2\left(\tfrac18\right)(32)`, '8', steps(
        'Pick the angle', raw`The largest angle is across from the longest side, 12.`,
        'Use the law of cosines', raw`$$\frac{8^2 + 10^2 - 12^2}{2(8)(10)} = \frac{20}{160} = \frac18$$`)),
    ],
    [
      s('star-operations', raw`$\langle a \rangle$ means the largest perfect square less than $a$. Find the smallest perfect square greater than the product of $\langle 20 \rangle$ and $\langle 8 \rangle$.`, '81', 'A', '', '81', steps(
        'Do the operation', raw`$\langle 20 \rangle = 16$ and $\langle 8 \rangle = 4$.`,
        'Multiply', raw`$$16(4) = 64 = 8^2$$`,
        'Go to the next square', raw`$$9^2 = 81$$`)),
      s('circles', tangent(12, 8), '4', raw`\frac{X - 1}{B}`, raw`\frac{80}{4}`, '20', tangentSteps(12, 8, 4)),
      s('algebraic-fractions', raw`The average of the reciprocals of two consecutive even integers is $\frac{7}{48}$. Find the larger of the two integers.`, '8', '(X - 12)(C + 2)', '8(10)', '80', steps(
        'Find the sum', raw`The average is $\frac{7}{48}$, so the sum is $\frac{7}{24}$: $$\frac1n + \frac{1}{n + 2} = \frac{7}{24}$$`,
        'Clear the fractions', raw`$$24(2n + 2) = 7n(n + 2)$$ $$7n^2 - 34n - 48 = 0$$ $$(7n + 8)(n - 6) = 0$$`,
        'Pick the larger integer', raw`$n = 6$, so the larger one is **8**. Check: $\frac16 + \frac18 = \frac{7}{24}$`)),
      s('conics', raw`Find the perimeter of the quadrilateral whose vertices are the endpoints of the major and minor axes of the ellipse ${ellipse}`, '20', raw`\frac XD + 4`, '4 + 4', '8', ellipseSteps('Add four of them', raw`$$4(5) = 20$$`)),
      s('trig-mechanics', raw`Find the value of the cosine of the smallest angle of the triangle with sides of 8, 10, and 12.`, '3/4', '5 + EX', '5 + 6', '11', steps(
        'Pick the angle', raw`The smallest angle is across from the shortest side, 8.`,
        'Use the law of cosines', raw`$$\frac{10^2 + 12^2 - 8^2}{2(10)(12)} = \frac{180}{240} = \frac34$$`)),
    ],
  ],
  team: [
    [
      p('literal', raw`Solve $v = c\left(1 - \frac tn\right)$ for $n$. Express the answer in simplest form.`, expression('ct/(c - v)', { form: 'fraction' }), steps(
        'Multiply by n', raw`$$vn = cn - ct$$`,
        'Get the n terms together', raw`$$ct = cn - vn$$ $$ct = n(c - v)$$`,
        'Divide', raw`$$n = \frac{ct}{c - v}$$`)),
      p('angles', raw`In hexagon $BDFHJK$, $\overline{BD} \perp \overline{BK}$. When $\overline{DF}$ and $\overline{JH}$ are extended, they meet to form an angle of 36°. The interior angles at $D$, $F$, $J$ and $K$ are congruent. Find the number of degrees in angle $FHJ$.`, number('78', { units: ['degrees', '°'] }), drawn('s-1998-hexagon', steps(
        'Look at the small triangle', raw`Say the lines meet at $P$, and each equal angle is $x$. In triangle $FHP$, the angle at $F$ is $180 - x$ and $P$ is 36. $\angle FHJ$ is outside that triangle, so it is the sum of those two: $$180 - x + 36 = 216 - x$$`,
        'Add the angles of the hexagon', raw`They add to 720: $$90 + 4x + (216 - x) = 720$$ $$3x = 414$$ $$x = 138$$`,
        'Find angle FHJ', raw`$$216 - 138 = 78$$`))),
      p('areas', raw`A jumbo chocolate bar measures 12 cm by 7 cm by 3 cm. Due to escalating costs, management decided to reduce the volume of the bar by 10%. To accomplish this reduction, they decide the new bar should be 3 cm thick as was the original, but the other dimensions should be reduced an equal amount. To the nearest hundredth of a cm, what should the new length and width be?`, all('11.55', '6.55'), steps(
        'Write an equation', raw`The thickness stays the same, so the top must be 90% as big. Take $x$ off each side: $$(12 - x)(7 - x) = 0.9(84)$$`,
        'Simplify', raw`$$x^2 - 19x + 8.4 = 0$$`,
        'Use the quadratic formula', raw`$$x = \frac{19 - \sqrt{327.4}}{2} \approx 0.45$$ The other answer, 18.55, is too big.`,
        'Subtract', raw`$12 - 0.45 = 11.55$ and $7 - 0.45 = 6.55$`)),
      p('functions', raw`If $f(x) = 2x^2 + 5$ and $g(x) = 3x + a$, find all values of $a$ so that the graph of $f(g(x))$ crosses the $y$-axis at 23.`, values('3', '-3'), steps(
        'Put in x = 0', raw`$$g(0) = a$$ $$f(a) = 2a^2 + 5$$`,
        'Set it equal to 23', raw`$$2a^2 = 18$$ $$a = \pm3$$`)),
      p('sequences', raw`An arithmetic sequence has 12 terms. The sum of the first 8 terms is equal to the sum of the last 4 terms. If the first term is 15, find the last term.`, number('81'), steps(
        'Write each sum', raw`The first 8 terms are $8(15) + 28d$. The last 4 are $4(15) + 38d$.`,
        'Set them equal', raw`$$120 + 28d = 60 + 38d$$ $$d = 6$$`,
        'Find the last term', raw`$$15 + 11(6) = 81$$`)),
      p('logs', raw`Find $x$ if $\log_3[\log_{27}(\log_8 2x)] = -1$.`, number('256'), steps(
        'Undo the outside log', raw`$$\log_{27}(\log_8 2x) = 3^{-1} = \tfrac13$$`,
        'Undo the next one', raw`$$\log_8 2x = 27^{1/3} = 3$$`,
        'Undo the last one', raw`$$2x = 8^3 = 512$$ $$x = 256$$`)),
      p('trig-identities', raw`Find all solutions for $\theta$, where $0 \le \theta < 2\pi$ and $\theta$ is in radians. $$2\cos^2\tfrac\theta2 - 3\cos\theta = 0$$`, values('π/3', '5π/3'), steps(
        'Use a half angle rule', raw`$2\cos^2\frac\theta2 = 1 + \cos\theta$: $$1 + \cos\theta - 3\cos\theta = 0$$`,
        'Solve', raw`$$\cos\theta = \tfrac12$$`,
        'Find the angles', raw`$\theta = \frac\pi3$ or $\frac{5\pi}{3}$`),
      review('wording', raw`“Find all solutions for $\theta$.” The answers are $\frac\pi3 + 2k\pi$ and $\frac{5\pi}{3} + 2k\pi$, where $k$ is any integer.`, raw`It asks only for the solutions with $0 \le \theta < 2\pi$.`, raw`An endless list can be typed in many ways, so the app can't check it well. Limiting $\theta$ leaves $\frac\pi3$ and $\frac{5\pi}{3}$.`)),
      p('exponents', raw`Solve for $x$: $$\frac{x^{8/x}}{x} = x(x^x)$$`, values('1', '2', '-4'), steps(
        'Use one power on each side', raw`$$x^{8/x - 1} = x^{x + 1}$$`,
        'Match the powers', raw`$$\frac8x - 1 = x + 1$$ $$x^2 + 2x - 8 = 0$$ $$(x + 4)(x - 2) = 0$$`,
        'Try 1 and -1', raw`1 to any power is 1, so $x = 1$ works. With $-1$ the left side is $-1$ and the right side is 1, so it doesn't.`,
        'Check -4', raw`$$\frac{(-4)^{-2}}{-4} = -\frac{1}{64}$$ $$-4(-4)^{-4} = -\frac{1}{64}$$ So $x$ is 1, 2 or $-4$.`)),
    ],
    [
      p('ratio', raw`A blueprint has a scale of 1 inch represents 4 ft. Find the area of a rectangular room that measures $3\frac12$ inches by $5\frac34$ inches on the blueprint.`, number('322', { units: ['square feet', 'sq ft', 'ft^2'] }), steps(
        'Find the real sides', raw`$$4(3.5) = 14$$ $$4(5.75) = 23$$`,
        'Multiply', raw`$$14(23) = 322$$`)),
      p('algebraic-fractions', raw`Solve for $p$, if $$2 - \frac{3p}{p - 4} = \frac{14}{p + 7}$$`, values('0', '-29'), steps(
        'Clear the fractions', raw`$$2(p - 4)(p + 7) - 3p(p + 7)$$ $$= 14(p - 4)$$`,
        'Simplify', raw`$$-p^2 - 15p - 56 = 14p - 56$$ $$p^2 + 29p = 0$$`,
        'Factor', raw`$$p(p + 29) = 0$$ $p = 0$ or $-29$. Neither makes a bottom 0.`)),
      p('sequences', raw`Find the smallest integer $x$ such that $$x + \tfrac25x + \tfrac{4}{25}x + \tfrac{8}{125}x + \cdots > 28$$`, number('17'), steps(
        'Use the sum rule', raw`The ratio is $\frac25$: $$\frac{x}{1 - \frac25} = \tfrac53x$$`,
        'Solve', raw`$$\tfrac53x > 28$$ $$x > 16.8$$ The smallest integer is **17**.`)),
      p('counting', raw`The fourth and fifth terms of the expansion of $(c + d)^8$ are equal. If $c$ and $d$ are positive numbers whose sum is 1, find $c$.`, number('5/9'), steps(
        'Write the two terms', raw`$$\binom83c^5d^3 = \binom84c^4d^4$$`,
        'Simplify', raw`$$56c = 70d$$ $$4c = 5d$$`,
        'Use the sum', raw`$d = 1 - c$: $$4c = 5 - 5c$$ $$c = \tfrac59$$`)),
      p('probability', raw`The operations $+$, $-$ and $\times$ are used to fill in the blanks below at random. Each one is used once. Find the probability that the value of the expression is non-negative. $$2 \;\underline{\quad}\; 5 \;\underline{\quad}\; 2 \;\underline{\quad}\; 8$$`, number('5/6'), steps(
        'List all 6 orders', raw`$$2 \times 5 + 2 - 8 = 4$$ $$2 \times 5 - 2 + 8 = 16$$ $$2 + 5 \times 2 - 8 = 4$$ $$2 - 5 \times 2 + 8 = 0$$ $$2 + 5 - 2 \times 8 = -9$$ $$2 - 5 + 2 \times 8 = 13$$`,
        'Count', raw`Only one is negative, and 0 counts as non-negative: $\frac56$`)),
      p('coordinate', raw`$(6, -1)$ and $(10, 5)$ are the endpoints of the base of an isosceles triangle. Find the coordinates of the vertex, if the vertex is on the line $y = \frac52x + 1$.`, pair('2', '6'), steps(
        'Find the line through the vertex', raw`The vertex is on the perpendicular bisector of the base. The midpoint is $(8, 2)$. The base has slope $\frac64 = \frac32$, so this line has slope $-\frac23$: $$2x + 3y = 22$$`,
        'Put in the other line', raw`$$2x + 3\left(\tfrac52x + 1\right) = 22$$ $$\tfrac{19}{2}x = 19$$ $$x = 2$$`,
        'Find y', raw`$$y = \tfrac52(2) + 1 = 6$$`)),
      p('trig-identities', raw`Find the numerical value of the following: $$\frac{\sin 9°\cos 21° - \cos 171°\cos 69°}{\cos 78°\cos 48° + \cos 12°\cos 42°}$$`, expression('√3/3', { form: 'simplest' }), steps(
        'Simplify the top', raw`$\cos 171° = -\cos 9°$ and $\cos 69° = \sin 21°$: $$\sin 9°\cos 21° + \cos 9°\sin 21°$$ $$= \sin 30°$$`,
        'Simplify the bottom', raw`$\cos 12° = \sin 78°$ and $\cos 42° = \sin 48°$: $$\cos 78°\cos 48° + \sin 78°\sin 48°$$ $$= \cos 30°$$`,
        'Divide', raw`$$\frac{\sin 30°}{\cos 30°} = \tan 30° = \frac{\sqrt3}{3}$$`)),
      p('polynomials', raw`A cubic function with rational coefficients has roots of $1 - \sqrt2$ and 3. Write the equation of the function, if it has a $y$-intercept of 8. Express your answer in the form $f(x) = ax^3 + bx^2 + cx + d$.`, expression('(8/3)x³ - (40/3)x² + (40/3)x + 8'), steps(
        'Find the third root', raw`The coefficients are rational, so $1 + \sqrt2$ is a root too. Those two make the factor $x^2 - 2x - 1$.`,
        'Multiply the factors', raw`$$k(x^2 - 2x - 1)(x - 3)$$ $$= k(x^3 - 5x^2 + 5x + 3)$$`,
        'Use the y-intercept', raw`$$3k = 8$$ $$k = \tfrac83$$`,
        'Multiply it in', raw`$$f(x) = \tfrac83x^3 - \tfrac{40}{3}x^2 + \tfrac{40}{3}x + 8$$`),
      review('answer', raw`The worked solution ends with $-\frac83x^3 - \frac83x^2 + \frac{56}{3}x + 8$. The answer sheet has $\frac83x^3 - \frac{40}{3}x^2 + \frac{40}{3}x + 8$.`, raw`The answer is the one on the answer sheet.`, raw`The worked solution used the factor $x + 3$. A root of 3 needs $x - 3$.`)),
    ],
  ],
});
