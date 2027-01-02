// State Meet 2011. See `state`, `p` and `s` in helpers.js.
import { raw, number, expression, points, complex, steps, p, s, state } from './helpers.js';

const coins = (count, cents, unknown, ...last) => steps(
  'Write an equation', raw`Let $d$ be the number of dimes. The other $${count} - d$ are nickels: $$10d + 5(${count} - d) = ${cents}$$`,
  'Solve', raw`$$5d + ${5 * count} = ${cents}$$ $$d = ${(cents - 5 * count) / 5}$$`, ...last);
const speedSteps = (slow, less, answer) => steps(
  'Write the distances', raw`Let $r$ be the slower speed. The distances are $${slow}r$ and $${slow - 1}(r + 5)$.`,
  'Write an equation', raw`$$${slow - 1}(r + 5) = ${slow}r - ${less}$$`,
  'Solve', raw`$$${slow - 1}r + ${5 * (slow - 1)} = ${slow}r - ${less}$$ $$r = ${answer}$$`);
const product = (a, c, ...last) => steps(
  'Use the rule', raw`For $ax^2 + bx + c = 0$, the product of the roots is $\frac ca$.`,
  'Put in the numbers', raw`$$\frac{${c}}{${a}}${last.length ? ` = ${last[0]}` : ''}$$`);
const jones = (rate) => raw`Mr. Jones invested $\$20{,}000$, part at 6% and the rest at 8%. If the 6% investment yielded $\$80$ more than the 8% investment, how many dollars were invested at ${rate}%?`;
const jonesSteps = (...last) => steps(
  'Write an equation', raw`Let $x$ be the amount at 6%: $$0.06x = 0.08(20000 - x) + 80$$`,
  'Solve', raw`$$0.14x = 1680$$ $$x = 12000$$`, ...last);
const heightSteps = (a, b, c, h) => steps(
  'Find AB', raw`$$\sqrt{${a}^2 + ${b}^2} = ${c}$$`,
  'Find the area two ways', raw`$$\tfrac12(${c})(CD) = \tfrac12(${a})(${b})$$ $$CD = \frac{${a * b}}{${c}} = ${h}$$`);

export default state(2011, {
  individual: [
    [
      p('areas', raw`Find the area of quadrilateral $PQRS$.`, number('345'), steps(
        'Name the shape', raw`$PS$ and $QR$ are both perpendicular to $PQ$, so they are parallel. It is a trapezoid with height 15.`,
        'Find the area', raw`$$\tfrac12(15)(19 + 27) = 15(23) = 345$$`), { figure: 's-2011-trapezoid' }),
      p('percent', raw`A store prices an item in dollars and cents so that when a 5% sales tax is added to the price, no rounding is necessary on the total cost, because the price of the item plus the tax results is exactly $n$ dollars. Find the smallest value for $n$, where $n$ is an integer.`, number('21', { units: ['dollars'] }), steps(
        'Work in cents', raw`Let the price be $c$ cents. With the tax, it is $\frac{105}{100}c$: $$\tfrac{21}{20}c = 100n$$`,
        'Look at the factors', raw`$$21c = 2000n$$ 21 and 2000 have no common factor, so 21 must divide $n$.`,
        'Use the smallest', raw`$n = 21$, and the price is $\$20$.`)),
      p('sequences', raw`The 7th term of an arithmetic series is 59. The 19th term is 131. If there are 61 terms in the series, find the sum of all the terms.`, number('12383'), steps(
        'Find the step', raw`From the 7th to the 19th is 12 steps: $$\frac{131 - 59}{12} = 6$$`,
        'Find the middle term', raw`Of 61 terms, the middle one is the 31st. It is 12 steps after the 19th: $$131 + 12(6) = 203$$`,
        'Find the sum', raw`The middle term is the average: $$61(203) = 12383$$`)),
    ],
    [
      p('statistics', raw`On the number line, what number is halfway between $\frac17$ and $\frac19$?`, number('8/63'), steps(
        'Add', raw`$$\tfrac17 + \tfrac19 = \tfrac{9}{63} + \tfrac{7}{63} = \tfrac{16}{63}$$`,
        'Take half', raw`$$\tfrac12 \cdot \tfrac{16}{63} = \tfrac{8}{63}$$`)),
      p('functions', raw`If $f(x) = \frac23x(x + 1)(x + 2)$, then find in simplest form $f(r) - f(r - 1)$.`, expression('2r(r + 1)'), steps(
        'Write each one', raw`$$f(r) = \tfrac23r(r + 1)(r + 2)$$ $$f(r - 1) = \tfrac23(r - 1)(r)(r + 1)$$`,
        'Factor out what they share', raw`$$\tfrac23r(r + 1)[(r + 2) - (r - 1)]$$`,
        'Simplify', raw`The brackets make 3: $$\tfrac23r(r + 1)(3) = 2r(r + 1)$$`)),
      p('areas', raw`Find the area of the kite $ABCD$.`, number('420'), steps(
        'Draw the other diagonal', raw`It is perpendicular to $AC$. Let $h$ be half of it, and let it split 28 into $x$ and $28 - x$.`,
        'Use two right triangles', raw`$$17^2 - x^2 = 25^2 - (28 - x)^2$$ $$289 = 625 - 784 + 56x$$ $$x = 8$$`,
        'Find the height', raw`$$h = \sqrt{17^2 - 8^2} = 15$$`,
        'Find the area', raw`The diagonals are 28 and 30: $$\tfrac12(28)(30) = 420$$`), { figure: 's-2011-kite' }),
    ],
    [
      p('exponents', raw`Simplify: $16 \times 4 \div 4 \times 16$`, number('256'), steps(
        'Go from left to right', raw`Multiplying and dividing have the same rank: $$16 \times 4 = 64$$ $$64 \div 4 = 16$$ $$16 \times 16 = 256$$`)),
      p('number-theory', raw`Find the sum of the positive factors of 480.`, number('1512'), steps(
        'Factor 480', raw`$$480 = 2^5 \cdot 3 \cdot 5$$`,
        'Add the powers of each prime', raw`$$1 + 2 + 4 + 8 + 16 + 32 = 63$$ $$1 + 3 = 4$$ $$1 + 5 = 6$$`,
        'Multiply', raw`Multiplied out, these sums give every factor once: $$63 \cdot 4 \cdot 6 = 1512$$`)),
      p('sequences', raw`A basketball is dropped from a height of 30 ft. and rebounds $\frac23$ of the height from which it was dropped. If it continues in this fashion, how many feet will the ball travel until it comes to rest?`, number('150', { units: ['feet', 'ft'] }), steps(
        'Add up the bounces', raw`They go up 20, then $\frac23$ of that each time: $$\frac{20}{1 - \frac23} = 60$$`,
        'Count up and down', raw`Each bounce goes up and comes down: $$2(60) = 120$$`,
        'Add the first drop', raw`$$30 + 120 = 150$$`)),
    ],
    [
      p('number-theory', raw`Before Andy started a 3-hour drive his odometer read 29792. When he reached his destination his odometer read another palindrome. If he never exceeded the speed limit of 75 mph, what was his greatest average speed in mph for the drive?`, number('211/3', { units: ['mph', 'miles per hour'] }), steps(
        'Find the limit', raw`In 3 hours he went at most $3(75) = 225$ miles, to 30017.`,
        'Find the palindromes', raw`They are 29892, 29992 and 30003. The greatest is 30003.`,
        'Find the speed', raw`$$\frac{30003 - 29792}{3} = \frac{211}{3} = 70\tfrac13$$`)),
      p('trig-mechanics', raw`Find the length of side $BC$ in the following triangle. The measure of angle $BAC$ is 30°, $AB = 4$ and $AC = 3\sqrt3$.`, expression('√7'), steps(
        'Draw the height BD', raw`In the 30-60-90 triangle $ABD$: $BD = 2$ and $AD = 2\sqrt3$.`,
        'Find DC', raw`$$3\sqrt3 - 2\sqrt3 = \sqrt3$$`,
        'Use the Pythagorean Theorem', raw`$$BC = \sqrt{2^2 + (\sqrt3)^2} = \sqrt7$$`), { figure: 's-2011-triangle' }),
      p('algebraic-fractions', raw`Solve: $$\frac{x - 4}{x - 3} - \frac{x - 3}{x - 1} = \frac{2x^2 - 20}{x^2 - 4x + 3}$$`, number('-5/2'), steps(
        'Clear the fractions', raw`The LCD is $(x - 3)(x - 1)$: $$(x - 4)(x - 1) - (x - 3)^2$$ $$= 2x^2 - 20$$`,
        'Write a quadratic', raw`$$x - 5 = 2x^2 - 20$$ $$2x^2 - x - 15 = 0$$ $$(2x + 5)(x - 3) = 0$$`,
        'Check', raw`$x = 3$ makes a bottom 0, so leave it out. The answer is $x = -\frac52$.`)),
    ],
    [
      p('exponents', raw`If $$\frac{x^xy^y}{x^yy^x} = \left(\frac yx\right)^m$$ find $m$.`, expression('y - x'), steps(
        'Subtract exponents', raw`$$x^{x-y}y^{y-x}$$`,
        'Make the exponents match', raw`$x^{x-y}$ is $\frac{1}{x^{y-x}}$: $$\frac{y^{y-x}}{x^{y-x}} = \left(\frac yx\right)^{y-x}$$ So $m = y - x$.`)),
      p('probability', raw`At a soda machine, on the average, 2 out of every 3 persons choose a Pepsi low-calorie soda. If 6 people come to get a drink from the machine, what is the probability that exactly 4 of them choose a Pepsi low-calorie soda?`, number('80/243'), steps(
        'Count which 4 people', raw`$$\binom64 = 15$$`,
        'Find the chance of each way', raw`$$\left(\tfrac23\right)^4\left(\tfrac13\right)^2 = \tfrac{16}{729}$$`,
        'Multiply', raw`$$15 \cdot \tfrac{16}{729} = \tfrac{80}{243}$$`)),
      p('logs', raw`Find all values of $x$, such that $$\log_3(x + 3) + \log_3(3x + 1)$$ $$= \log_3(6x^2 - 3x - 7)$$`, number('5'), steps(
        'Put the logs together', raw`$$(x + 3)(3x + 1) = 6x^2 - 3x - 7$$`,
        'Write a quadratic', raw`$$3x^2 + 10x + 3 = 6x^2 - 3x - 7$$ $$3x^2 - 13x - 10 = 0$$ $$(3x + 2)(x - 5) = 0$$`,
        'Check', raw`$x = -\frac23$ makes $3x + 1$ negative, so it doesn't work. $x = 5$ gives $8 \cdot 16 = 128$ on both sides.`)),
    ],
    [
      p('polynomials', raw`Simplify: $$\frac{2000^2}{1254^2 - 1246^2}$$`, number('200'), steps(
        'Factor the bottom', raw`$$(1254 + 1246)(1254 - 1246)$$ $$= 2500 \cdot 8 = 20000$$`,
        'Divide', raw`$$\frac{4000000}{20000} = 200$$`)),
      p('trig-identities', raw`Find the value of $$\sin 105°\cos 345° - \cos 105°\sin 345°$$`, expression('√3/2'), steps(
        'Use the sine of a difference', raw`$$\sin(105° - 345°) = \sin(-240°)$$`,
        'Find it', raw`$-240°$ is the same angle as 120°: $$\sin 120° = \frac{\sqrt3}{2}$$`)),
      p('circles', raw`$\overline{DC}$ is the diameter through center $O$. $OB = 5$, $m\angle CBO = 60°$ and the measure of arc $AD$ is 60°. Find the length of segment $AB$.`, number('5'), steps(
        'Find angle C', raw`It is half of arc $AD$: 30°. Then angle $BOC$ is $$180° - 60° - 30° = 90°$$`,
        'Use the 30-60-90 triangle BOC', raw`$OB = 5$, so $BC = 10$ and $OC = 5\sqrt3$.`,
        'Use triangle DAC', raw`$DC = 10\sqrt3$. Angle $A$ is 90° because $DC$ is a diameter: $$AC = 10\sqrt3\cos 30° = 15$$`,
        'Subtract', raw`$$AB = 15 - 10 = 5$$`), { figure: 's-2011-circle' }),
    ],
  ],
  relays: [
    [
      s('literal', raw`$n$ nickels and $d$ dimes make 65 cents. If there are 8 coins, how many nickels are there?`, '3', '5A + 5', '15 + 5', '20', coins(8, 65, 'nickels', 'Find the nickels', raw`$$8 - 5 = 3$$`)),
      s('ratio', raw`Dan drove 7 hours at an average speed. Ed drove 6 hours at a speed which was 5 mph faster than Dan's, but covered 20 fewer miles. What was Dan's average speed?`, '50', raw`\frac{2X + B}{2}`, raw`\frac{40 + 50}{2}`, '45', speedSteps(7, 20, 50)),
      s('similarity', raw`$\overline{BD} \parallel \overline{AE}$, $BD = 6$, $CD = 8$, and $DE = 12$. Find $AE$.`, '15', raw`\frac{X + 3C}{3}`, raw`\frac{45 + 45}{3}`, '30', steps(
        'Match the sides', raw`$\triangle CBD$ and $\triangle CAE$ are similar. $CE = 8 + 12 = 20$: $$\frac{AE}{6} = \frac{20}{8}$$`,
        'Solve', raw`$$AE = 15$$`), { figure: 's-2011-blue' }),
      s('polynomials', raw`Find the product of the roots of $3x^2 - x - 14 = 0$.`, '-14/3', raw`\frac{X - 3D}{4}`, raw`\frac{30 + 14}{4}`, '11', product(3, -14)),
      s('trig-identities', raw`Evaluate: $2\sin 75°\cos 75°$.`, '1/2', raw`\frac{\frac X2 + 4E}{5}`, raw`\frac{5.5 + 2}{5}`, '3/2', steps(
        'Use the double angle rule', raw`$$2\sin\theta\cos\theta = \sin 2\theta$$`,
        'Find it', raw`$$\sin 150° = \tfrac12$$`)),
    ],
    [
      s('literal', raw`Sam has 75 cents in nickels and dimes. If he has 11 coins in all, how many dimes does he have?`, '4', '5A + 5', '20 + 5', '25', coins(11, 75)),
      s('ratio', raw`Pete drove 8 hours at an average speed. Rick drove 7 hours at an average speed 5 mph faster than Pete's speed and covered 5 fewer miles than Pete. How fast did Pete drive, in mph?`, '40', raw`\frac{2X + B}{3}`, raw`\frac{50 + 40}{3}`, '30', speedSteps(8, 5, 40)),
      s('similarity', raw`$\overline{DE} \parallel \overline{AC}$, $DE = 6$, $BD = 10$, and $CD = 15$. Find $AC$.`, '15', raw`\frac{3C + X}{5}`, raw`\frac{45 + 30}{5}`, '15', steps(
        'Match the sides', raw`$\triangle BED$ and $\triangle BAC$ are similar. $BC = 10 + 15 = 25$: $$\frac{AC}{6} = \frac{25}{10}$$`,
        'Solve', raw`$$AC = 15$$`), { figure: 's-2011-green' }),
      s('polynomials', raw`Find the product of the roots of $4x^2 + 21x - 18 = 0$.`, '-9/2', raw`\frac{\frac X2 - 3D}{7}`, raw`\frac{7.5 + 13.5}{7}`, '3', product(4, -18, raw`-\frac92`)),
      s('trig-identities', raw`Evaluate: $$\cos 75°\cos 15° + \sin 75°\sin 15°$$`, '1/2', raw`\frac{2X + 6E}{9}`, raw`\frac{6 + 3}{9}`, '1', steps(
        'Use the cosine of a difference', raw`$$\cos(75° - 15°)$$`,
        'Find it', raw`$$\cos 60° = \tfrac12$$`)),
    ],
    [
      s('inequalities', raw`If $x < y$, find the largest integral value for $x$ that satisfies $5x + 2y < 47$.`, '6', '100A', '100(6)', '600', steps(
        'Use the smallest y', raw`$y$ is more than $x$, so $5x + 2y$ is more than $7x$: $$7x < 47$$ $$x < 6\tfrac57$$`,
        'Find the largest integer', raw`It is **6**. For example, $x = 6$ and $y = 7$ gives 44.`)),
      s('percent', jones(6), '12000', raw`\frac{10B}{X}`, raw`\frac{120000}{600}`, '200', jonesSteps()),
      s('similarity', raw`$m\angle ACB = 90°$, $AC = 9$, $BC = 12$ and $\overline{CD} \perp \overline{AB}$. Find $CD$.`, ['7.2', number('36/5')], raw`\frac{CX}{20}`, raw`\frac{7.2(200)}{20}`, '72', heightSteps(9, 12, 15, 7.2), { figure: 's-2011-pink' }),
      s('inequalities', raw`Find the smallest integer $x$ such that $|4x - 8| \le 7x + 3$.`, '1', raw`\frac{X}{D + 8}`, raw`\frac{72}{9}`, '8', steps(
        'Write two inequalities', raw`$4x - 8$ must be between $-(7x + 3)$ and $7x + 3$.`,
        'Solve each one', raw`$$4x - 8 \ge -7x - 3$$ $$x \ge \tfrac{5}{11}$$ $$4x - 8 \le 7x + 3$$ $$x \ge -\tfrac{11}{3}$$`,
        'Find the smallest integer', raw`Both are true when $x \ge \frac{5}{11}$. The smallest integer is **1**.`)),
      s('counting', raw`In how many distinguishable ways can the letters of "Statemeet" be rearranged?`, '10080', raw`\frac{E}{9X}`, raw`\frac{10080}{72}`, '140', steps(
        'Count the letters', raw`There are 9 letters, with 3 T's and 3 E's.`,
        'Divide out the repeats', raw`$$\frac{9!}{3! \cdot 3!} = \frac{362880}{36}$$ $$= 10080$$`)),
    ],
    [
      s('inequalities', raw`If $x < y$, find the largest integral value of $x$ such that $8x + 5y < 81$. ($y$ doesn't have to be an integer.)`, '6', 'A + 14', '6 + 14', '20', steps(
        'Use the smallest y', raw`$y$ is more than $x$, so $8x + 5y$ is more than $13x$: $$13x < 81$$ $$x < 6\tfrac{3}{13}$$`,
        'Find the largest integer', raw`It is **6**. For example, $x = 6$ and $y = 6.1$ gives 78.5.`),
      { review: { kind: 'wording', pdf: raw`It doesn't say what kind of number $y$ is.`, app: raw`It adds that $y$ doesn't have to be an integer.`, why: raw`If $y$ had to be an integer, $x = 6$ would need $y \ge 7$, and $48 + 35 = 83$ is too big. Then the answer would be 5, not the 6 on the answer sheet.` } }),
      s('percent', jones(8), '8000', raw`\frac{B}{2X}`, raw`\frac{8000}{40}`, '200', jonesSteps('Find the amount at 8%', raw`$$20000 - 12000 = 8000$$`)),
      s('similarity', raw`$\overline{AC} \perp \overline{BC}$, $\overline{CD} \perp \overline{AB}$, $AC = 15$ and $BC = 20$. Find $CD$.`, '12', raw`\frac{3X}{10C}`, raw`\frac{600}{120}`, '5', heightSteps(15, 20, 25, 12), { figure: 's-2011-yellow' }),
      s('inequalities', raw`Find the least integer $x$, such that $|5x - 12| \le 3x + 2$.`, '2', '10X + 9D', '50 + 18', '68', steps(
        'Write two inequalities', raw`$5x - 12$ must be between $-(3x + 2)$ and $3x + 2$.`,
        'Solve each one', raw`$$5x - 12 \ge -3x - 2$$ $$x \ge \tfrac54$$ $$5x - 12 \le 3x + 2$$ $$x \le 7$$`,
        'Find the least integer', raw`From $\frac54$ to 7, it is **2**.`)),
      s('counting', raw`In how many distinguishable ways can the letters of "statesday" be rearranged?`, '45360', raw`\frac{E}{X + 2}`, raw`\frac{45360}{70}`, '648', steps(
        'Count the letters', raw`There are 9 letters, with 2 S's, 2 T's and 2 A's.`,
        'Divide out the repeats', raw`$$\frac{9!}{2! \cdot 2! \cdot 2!} = \frac{362880}{8}$$ $$= 45360$$`)),
    ],
  ],
  team: [
    [
      p('logs', raw`Evaluate: $$\frac{\log_3\sqrt[5]9 - \log_2\sqrt[4]8}{\log_6\sqrt[3]{36} + \log_5\sqrt[6]{125}}$$`, number('-3/10'), steps(
        'Write each one as a power', raw`$\sqrt[5]9 = 3^{2/5}$, $\sqrt[4]8 = 2^{3/4}$, $\sqrt[3]{36} = 6^{2/3}$ and $\sqrt[6]{125} = 5^{1/2}$.`,
        'Use the exponents', raw`$$\frac{\frac25 - \frac34}{\frac23 + \frac12} = \frac{-\frac{7}{20}}{\frac76}$$`,
        'Divide', raw`$$-\tfrac{7}{20} \cdot \tfrac67 = -\tfrac{3}{10}$$`)),
      p('counting', raw`In how many distinguishable ways can a choice of 2 apples from 5 apples and 2 oranges from 3 oranges be made?`, number('30'), steps(
        'Choose the apples', raw`$$\binom52 = 10$$`,
        'Choose the oranges', raw`$$\binom32 = 3$$`,
        'Multiply', raw`$$10(3) = 30$$`)),
      p('polynomials', raw`If $x - 2$ is a factor of $x^3 + kx^2 + 12x - 8$, find $k$.`, number('-6'), steps(
        'Put in x = 2', raw`It must give 0: $$8 + 4k + 24 - 8 = 0$$`,
        'Solve', raw`$$4k = -24$$ $$k = -6$$`)),
      p('conics', raw`Find the vertices of the ellipse whose equation is $$16x^2 + 25y^2 - 96x$$ $$+ 200y + 144 = 0$$`, points([['8', '-4'], ['-2', '-4']]), steps(
        'Complete the squares', raw`$$16(x - 3)^2 + 25(y + 4)^2$$ $$= -144 + 144 + 400 = 400$$`,
        'Divide by 400', raw`$$\frac{(x - 3)^2}{25} + \frac{(y + 4)^2}{16} = 1$$`,
        'Find the vertices', raw`The center is $(3, -4)$. The long half is 5, and it goes along $x$: $$(8, -4) \text{ and } (-2, -4)$$`)),
      p('percent', raw`How many quarts of a solution which contains 50% salt must be mixed with 15 quarts of a solution which is 90% salt, so as to make a solution which is 75% salt?`, number('9', { units: ['quarts'] }), steps(
        'Write an equation for the salt', raw`$$0.5x + 0.9(15) = 0.75(x + 15)$$`,
        'Solve', raw`$$13.5 - 11.25 = 0.25x$$ $$x = 9$$`)),
      p('exponents', raw`If $$-2^{-(2k+1)} + 2^{-(2k-1)} - 2^{-2k} = 2^P$$ find $P$ in simplest form.`, expression('-2k - 1'), steps(
        'Write each with the same power', raw`$$2^{-2k}\left(-\tfrac12 + 2 - 1\right)$$`,
        'Simplify', raw`$$2^{-2k} \cdot 2^{-1} = 2^{-2k-1}$$ So $P = -2k - 1$.`)),
      p('counting', raw`Let $n$ be the number of ways that 10 dollars can be changed into dimes and quarters, with at least one of each coin being used. Find $n$.`, number('19'), steps(
        'Write an equation', raw`With $d$ dimes and $q$ quarters: $$10d + 25q = 1000$$ $$2d = 200 - 5q$$`,
        'Find the values of q', raw`$q$ must be even. It is at least 2, and less than 40 so that there is a dime: 2, 4, 6, ..., 38.`,
        'Count them', raw`$$38 \div 2 = 19$$`)),
      p('areas', raw`Square $PQRS$ is cut into 4 pieces, where $U$ and $V$ are midpoints and $\overline{ST} \perp \overline{UP}$. These four pieces are then put together to form rectangle $ABCD$. Find the ratio of the base $BC$ to the height $AB$ of the rectangle.`, { type: 'ratio', value: '1:5', show: '1/5' }, steps(
        'Pick a size', raw`Let the square have side 2, so its area is 4. Then $SU = 1$ and $UP = \sqrt5$.`,
        'Find ST', raw`Use the area of triangle $SUP$ two ways: $$\tfrac12(\sqrt5)(ST) = \tfrac12(1)(2)$$ $$ST = \frac{2}{\sqrt5}$$`,
        'Find the base', raw`$ST$ becomes the top of the rectangle, $AD$. So $BC = \frac{2}{\sqrt5}$.`,
        'Find the height', raw`The area is still 4: $$AB = 4 \div \frac{2}{\sqrt5} = 2\sqrt5$$`,
        'Find the ratio', raw`$$\frac{2}{\sqrt5} \div 2\sqrt5 = \frac15$$`), { figure: 's-2011-pieces' }),
    ],
    [
      p('algebraic-fractions', raw`Simplify: $$\cfrac{a - \cfrac1b}{b - \cfrac1a}$$`, expression('a/b'), steps(
        'Write the top and bottom as fractions', raw`$$\frac{ab - 1}{b} \div \frac{ab - 1}{a}$$`,
        'Flip and multiply', raw`$$\frac{\cancel{ab - 1}}{b} \cdot \frac{a}{\cancel{ab - 1}} = \frac ab$$`)),
      p('trig-mechanics', raw`In the figure, $\overline{CD} \perp \overline{AB}$, $AC = 863$, $m\angle A = 29°34'$, and $m\angle B = 42°16'$. Find $BC$ to the nearest 100th.`, number('633.13'), steps(
        'Find CD', raw`$$CD = 863\sin 29°34' \approx 425.84$$ Keep all the digits in your calculator.`,
        'Find BC', raw`$$BC = \frac{CD}{\sin 42°16'} \approx 633.13$$`), { figure: 's-2011-altitude' }),
      p('coordinate', raw`Find the sum of the $x$- and $y$-intercepts of the perpendicular bisector of $\overline{AB}$, where $A = (5, 4)$ and $B = (9, 2)$.`, number('-11/2'), steps(
        'Find the midpoint', raw`$$(7, 3)$$`,
        'Find the slope', raw`$AB$ has slope $\frac{2 - 4}{9 - 5} = -\frac12$, so the bisector has slope 2.`,
        'Write the line', raw`$$y - 3 = 2(x - 7)$$ $$y = 2x - 11$$`,
        'Find the intercepts', raw`They are $5\frac12$ and $-11$: $$5\tfrac12 - 11 = -5\tfrac12$$`)),
      p('ratio', raw`If it takes 60 men 200 hours to pick 5000 bushels of grapes, how many hours will it take 20 men to pick 1000 bushels?`, number('120', { units: ['hours', 'hr'] }), steps(
        'Find the work for each bushel', raw`$$\frac{60(200)}{5000} = 2.4$$ Each bushel takes 2.4 hours of one man's work.`,
        'Use the new numbers', raw`1000 bushels take 2400 hours of work. Split it between 20 men: $$2400 \div 20 = 120$$`)),
      p('complex', raw`Find all values of $x$ such that: $$2x^4 + 7x^3 + 14x^2$$ $$+ 11x - 10 = 0$$`, complex('1/2', '-2', '-1 + 2i', '-1 - 2i'), steps(
        'Try x = -2', raw`$$32 - 56 + 56 - 22 - 10 = 0$$ It works. Divide by $x + 2$: $$2x^3 + 3x^2 + 8x - 5$$`,
        'Try x = 1/2', raw`$$\tfrac14 + \tfrac34 + 4 - 5 = 0$$ It works. Divide by $2x - 1$: $$x^2 + 2x + 5$$`,
        'Complete the square', raw`$$(x + 1)^2 = -4$$ $$x = -1 \pm 2i$$`)),
      p('trig-mechanics', raw`In $\triangle ABC$, $m\angle ABC = 120°$, $AB = 3$ and $BC = 4$. If perpendiculars constructed to $\overline{AB}$ at $A$ and to $\overline{BC}$ at $C$ meet at point $D$, find the length of $\overline{CD}$.`, expression('10√3/3'), steps(
        'Find angle D', raw`In quadrilateral $ABCD$, angles $A$ and $C$ are 90°: $$360° - 90° - 90° - 120° = 60°$$`,
        'Make a big right triangle', raw`Make $AB$ longer past $B$ until it meets line $DC$ at $E$. Triangle $BCE$ is right at $C$, and angle $CBE$ is 60°: $$BE = 8, \quad CE = 4\sqrt3$$`,
        'Use triangle DAE', raw`$AE = 3 + 8 = 11$, and angle $D$ is 60°: $$DE = \frac{11}{\sin 60°} = \frac{22}{\sqrt3} = \frac{22\sqrt3}{3}$$`,
        'Subtract', raw`$$CD = \tfrac{22\sqrt3}{3} - \tfrac{12\sqrt3}{3} = \tfrac{10\sqrt3}{3}$$`)),
      p('sequences', raw`The first three terms of a geometric sequence of real numbers are $x - 2$, $2x - 2$, and $8x - 2$, where each succeeding term is greater than the previous term. What is the numerical sum of the first 5 terms of the sequence?`, number('1555/2'), steps(
        'Use the common ratio', raw`$$(2x - 2)^2 = (x - 2)(8x - 2)$$ $$4x^2 - 8x + 4 = 8x^2 - 18x + 4$$`,
        'Solve', raw`$$4x^2 - 10x = 0$$ $$x = 0 \text{ or } x = 2.5$$ With $x = 0$ every term is $-2$, so $x = 2.5$.`,
        'Write the terms', raw`They are $\frac12$, 3, 18, and the ratio is 6. The next two are 108 and 648.`,
        'Add', raw`$$\tfrac12 + 3 + 18 + 108 + 648$$ $$= 777\tfrac12$$`)),
      p('probability', raw`Watson's winning a game is in jeopardy. His chances of winning are enhanced greatly, if he can guess correctly some of the next 6 questions. If his probability of answering a question correctly is 0.8, what is the probability that he answers at least three of the 6 questions correctly? Give the exact answer.`, number('0.98304'), steps(
        'Look at the opposite', raw`He answers 0, 1 or 2 correctly: $$0.2^6 = 0.000064$$ $$6(0.8)(0.2)^5 = 0.001536$$ $$15(0.8)^2(0.2)^4 = 0.01536$$`,
        'Add', raw`The sum is 0.01696.`,
        'Subtract from 1', raw`$$1 - 0.01696 = 0.98304$$`)),
    ],
  ],
});
