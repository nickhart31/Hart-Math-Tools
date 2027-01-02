// State Meet 2013. See `state`, `p` and `s` in helpers.js.
import { raw, number, expression, interval, equation, points, complex, all, steps, review, p, s, state } from './helpers.js';

const ages = (who) => raw`Joseph's age is 9 years less than 3 times Mary's age. In 13 years, Mary's age will be $\frac47$ of what Joseph's age will be then. How old is ${who} now?`;
const ageSteps = (...last) => steps(
  'Write an equation', raw`Mary is $m$ and Joseph is $3m - 9$. In 13 years: $$m + 13 = \tfrac47(3m + 4)$$`,
  'Solve', raw`$$7m + 91 = 12m + 16$$ $$5m = 75$$ $$m = 15$$`, ...last);
const inscribed = (ask) => raw`A square is inscribed in a circle of radius 8. The area inside the circle and outside the square is $A\pi - B$. Find $${ask}$.`;
const inscribedSteps = (work) => steps(
  'Find the area of the circle', raw`$$\pi(8)^2 = 64\pi$$`,
  'Find the area of the square', raw`Its diagonals are 16: $$\tfrac12(16)(16) = 128$$`,
  'Put them together', raw`The area is $64\pi - 128$, so $A = 64$ and $B = 128$: $$${work}$$`);
const logs = (which) => raw`Find the ${which} value of $x$ such that: $$\log_4(2x^2 - 45) - \log_4(3x - 9)$$ $$= \log_4(x - 3)$$`;
const logSteps = (answer) => steps(
  'Put the logs together', raw`$$\frac{2x^2 - 45}{3x - 9} = x - 3$$`,
  'Write a quadratic', raw`$$2x^2 - 45 = 3x^2 - 18x + 27$$ $$x^2 - 18x + 72 = 0$$ $$(x - 6)(x - 12) = 0$$`,
  'Check', raw`For 6 and for 12, all three logs are of positive numbers. So both work, and the answer is ${answer}.`);
const nested = (n) => raw`Simplify: $$\cfrac{1}{1 - \cfrac{1}{1 + \cfrac{1}{${n} + 1}}}$$`;
const nestedSteps = (n) => steps(
  'Start at the bottom', raw`$$1 + \tfrac{1}{${n + 1}} = \tfrac{${n + 2}}{${n + 1}}$$`,
  'Flip it and subtract', raw`$$1 - \tfrac{${n + 1}}{${n + 2}} = \tfrac{1}{${n + 2}}$$`,
  'Flip again', raw`$$1 \div \tfrac{1}{${n + 2}} = ${n + 2}$$`);
const chord = (bd) => raw`$G$ is the midpoint of $\overline{AC}$, $DG = 4BG$ and $BD = ${bd}$. Find the length of $\overline{AC}$.`;
const chordSteps = (bd, bg) => steps(
  'Split up BD', raw`$BG$ is 1 of 5 equal parts: $BG = ${bg}$ and $DG = ${4 * bg}$.`,
  'Use the chords rule', raw`$AG = GC$, so $$AG^2 = ${bg}(${4 * bg}) = ${4 * bg * bg}$$ $$AG = ${2 * bg}$$`,
  'Double it', raw`$$AC = ${4 * bg}$$`);
const ellipse = (ask) => raw`The endpoints of the major axis of an ellipse are $(5, -13)$ and $(5, 7)$. A focus is $(5, 3)$. The equation of the ellipse is $$\frac{(x - h)^2}{a^2} + \frac{(y - k)^2}{b^2} = 1$$ where $a$ and $b$ are positive. Find the value of $${ask}$.`;
const ellipseSteps = (work) => steps(
  'Find the center', raw`It is the midpoint of the major axis, $(5, -3)$. So $h = 5$ and $k = -3$.`,
  'Find the long half', raw`From $-3$ up to 7 is 10.`,
  'Find the short half', raw`The focus is 6 from the center: $$\sqrt{10^2 - 6^2} = 8$$ So $a$ and $b$ are 8 and 10.`,
  'Put them together', raw`$$${work}$$`);
const ellipseNote = review('wording', raw`The equation is $\frac{(x - h)^2}{a^2} + \frac{(y - h)^2}{b^2}$.`, raw`The equation is $\frac{(x - h)^2}{a^2} + \frac{(y - k)^2}{b^2} = 1$, and $a$ and $b$ are positive.`, raw`The PDF has a second $h$ where $k$ should be, and no "= 1". The answer is the same.`);

export default state(2013, {
  individual: [
    [
      p('coordinate', raw`Find the slope-intercept form of the equation of the line passing through the points $(-2, -7)$ and $(5, -21)$.`, equation('y = -2x - 11'), steps(
        'Find the slope', raw`$$\frac{-21 + 7}{5 + 2} = -2$$`,
        'Find b', raw`Put $(-2, -7)$ in $y = -2x + b$: $$-7 = 4 + b$$ $$b = -11$$`,
        'Write the equation', raw`$$y = -2x - 11$$`)),
      p('exponents', raw`Find the smallest sum $A + B + C + D$, if all are natural numbers and $$X^{3/2}Y^{2/5}Z^{1/3}$$ $$= \sqrt[A]{X^BY^CZ^D}$$`, number('97'), steps(
        'Use one denominator', raw`The LCM of 2, 5 and 3 is 30: $$X^{45/30}Y^{12/30}Z^{10/30}$$`,
        'Write it as a root', raw`$$\sqrt[30]{X^{45}Y^{12}Z^{10}}$$`,
        'Add', raw`$$30 + 45 + 12 + 10 = 97$$`)),
      p('probability', raw`A pair of dice are tossed. Find the probability that the sum of the numbers on the top faces is a prime number.`, number('5/12'), steps(
        'Count the ways for each prime', raw`2 has 1 way, 3 has 2, 5 has 4, 7 has 6 and 11 has 2.`,
        'Divide by 36', raw`$$\tfrac{15}{36} = \tfrac{5}{12}$$`)),
    ],
    [
      p('percent', raw`Ernie has 20 pieces of chewing gum. If he gives Frank 20%, George 30% and Henry 10%, how many pieces does he have left for himself?`, number('8'), steps(
        'Find the percent left', raw`$$100 - 20 - 30 - 10 = 40$$`,
        'Find 40% of 20', raw`$$0.4(20) = 8$$`)),
      p('complex', raw`If $A = 2 + 3i$ and $B = 6 - 5i$, where $i = \sqrt{-1}$, find the value of $A^2 + 2AB + B^2$.`, complex('60 - 32i'), steps(
        'Look for a square', raw`$$A^2 + 2AB + B^2 = (A + B)^2$$`,
        'Add, then square', raw`$$A + B = 8 - 2i$$ $$(8 - 2i)^2 = 64 - 32i - 4$$ $$= 60 - 32i$$`)),
      p('statistics', raw`Each of the following data points $x$, $x + 7$, $n$, $x + 2$, $x - 1$ and $x - 2$ is a natural number, where $n$ is the second largest data point. The mean is one unit larger than the median. The product of the smallest data point and $n$ exceeds the mean by 4. Find the mean.`, number('5'), steps(
        'Put them in order', raw`$x - 2$, $x - 1$, $x$, $x + 2$, $n$, $x + 7$. The median is $x + 1$, so the mean is $x + 2$.`,
        'Use the mean', raw`$$5x + 6 + n = 6(x + 2)$$ $$n = x + 6$$`,
        'Use the product', raw`$$(x - 2)(x + 6) = (x + 2) + 4$$ $$x^2 + 3x - 18 = 0$$ $$(x + 6)(x - 3) = 0$$`,
        'Find the mean', raw`$x = 3$, so the mean is 5.`,
        'Check', raw`1, 2, 3, 5, 9, 10: the mean is 5, the median is 4, and $1(9) = 5 + 4$.`),
      review('wording', raw`One data point is $x + 5$.`, raw`That data point is $x + 7$.`, raw`With $x + 5$ no natural numbers fit. The worked solution adds the points to $5x + 6 + n$ and gets $n = x + 6$ as the second largest. Both of those need $x + 7$, and then its answer of 5 is right.`)),
    ],
    [
      p('number-theory', raw`Find the LCM of 48 and 64.`, number('192'), steps(
        'Factor each number', raw`$$48 = 2^4 \cdot 3$$ $$64 = 2^6$$`,
        'Use the largest powers', raw`$$2^6 \cdot 3 = 192$$`)),
      p('similarity', raw`$\triangle ABC$ is similar to $\triangle ACD$, $AB = 4$, $BC = 6$ and $AC = 6$. Find the perimeter of $\triangle ACD$.`, number('24'), steps(
        'Match the sides', raw`$AB$ goes with $AC$, so the ratio is $$\tfrac64 = \tfrac32$$`,
        'Use the perimeter', raw`$ABC$ has perimeter $4 + 6 + 6 = 16$: $$\tfrac32(16) = 24$$`), { figure: 's-2013-similar' }),
      p('counting', raw`A panel, composed of members of 3 political parties, has 60 Democrats, 64 Republicans and 8 Greens. A committee is chosen from the panel that is proportional to the party members and relatively prime. If a two-person leadership team is chosen randomly from the committee, how many different pairs could be selected such that both members of the team are from the same party?`, number('226'), steps(
        'Find the committee', raw`Divide by 4: 15 Democrats, 16 Republicans and 2 Greens.`,
        'Count the pairs in each party', raw`$$\tbinom{15}{2} = 105$$ $$\tbinom{16}{2} = 120$$ $$\tbinom22 = 1$$`,
        'Add', raw`$$105 + 120 + 1 = 226$$`)),
    ],
    [
      p('star-operations', raw`If $a * b = a^2 - \dfrac b2$, find the value of $2 * (3 * 4)$.`, number('1/2'), steps(
        'Do the parentheses', raw`$$3 * 4 = 9 - 2 = 7$$`,
        'Do the other one', raw`$$2 * 7 = 4 - \tfrac72 = \tfrac12$$`)),
      p('trig-mechanics', raw`The area of $\triangle ABC$ is 90. $AC$ is five times as long as $AB$. $m\angle A = 30°$. Find the sum of the lengths of sides $AC$ and $AB$.`, expression('36√2', { form: 'simplest' }), steps(
        'Use the area rule', raw`Let $AB = x$: $$\tfrac12(x)(5x)\sin 30° = 90$$`,
        'Solve', raw`$$\tfrac54x^2 = 90$$ $$x^2 = 72$$ $$x = 6\sqrt2$$`,
        'Add the sides', raw`$$6x = 36\sqrt2$$`)),
      p('algebraic-fractions', raw`Find the smallest sum $N + M$ such that $M$ and $N$ are natural numbers which satisfy the equation: $$\frac NM + \frac{M}{3N} = \frac{2M + 3}{6N} - \frac{2N - M}{4MN}$$`, number('3'), steps(
        'Clear the fractions', raw`Multiply by $12MN$: $$12N^2 + 4M^2$$ $$= 4M^2 + 6M - 6N + 3M$$`,
        'Simplify', raw`$$12N^2 + 6N = 9M$$ $$M = \frac{4N^2 + 2N}{3}$$`,
        'Try the smallest N', raw`$N = 1$ gives $M = 2$. Larger $N$ gives larger $M$: $$1 + 2 = 3$$`)),
    ],
    [
      p('angles', raw`Determine the number of degrees in each angle of a regular octagon.`, number('135', { units: ['degrees', '°'] }), steps(
        'Find the exterior angle', raw`$$360° \div 8 = 45°$$`,
        'Subtract from 180°', raw`$$180° - 45° = 135°$$`)),
      p('polynomials', raw`Find the middle term of the expansion of $\left(2x + \frac14y^2\right)^6$.`, expression('5/2 x^3 y^6'), steps(
        'Find which term it is', raw`There are 7 terms, so the middle one is the 4th. Each part is cubed.`,
        'Work it out', raw`$$\binom63(2x)^3\left(\tfrac14y^2\right)^3$$ $$= 20 \cdot 8x^3 \cdot \tfrac{1}{64}y^6$$ $$= \tfrac52x^3y^6$$`)),
      p('sequences', raw`The sums of the two infinite decreasing geometric series $A$ and $B$ are the same. The sum of the first term of series $A$ and the first term of series $B$ is 700. The sum of the common ratios is 0.6. One common ratio is twice the other. Find the sum of either series.`, number('500'), steps(
        'Find the ratios', raw`$r + 2r = 0.6$, so they are 0.2 and 0.4.`,
        'Write the first terms', raw`With a sum of $S$, a first term is $S(1 - r)$: $$0.8S + 0.6S = 700$$`,
        'Solve', raw`$$1.4S = 700$$ $$S = 500$$`)),
    ],
    [
      p('angles', raw`The measure of one of the angles of an isosceles triangle is 70°. What are the possible measures of the other two angles? List each possible measure.`, all('40', '55', '70'), steps(
        'Say 70° is the one that is different', raw`The other two are equal: $$\frac{180 - 70}{2} = 55$$ They are 55° and 55°.`,
        'Say 70° is one of the equal ones', raw`Another is 70°, and the last is $$180 - 70 - 70 = 40$$ They are 70° and 40°.`),
      review('wording', raw`The answer is in pairs: 55°, 55° or 70°, 40°.`, raw`It asks to list each possible measure, and takes 40, 55 and 70 in any order.`, 'One answer box works best with one list. The solution shows both pairs.')),
      p('matrices', raw`Find the determinant of the matrix: $$\begin{bmatrix} 2 & 4 & -1 \\ 3 & -2 & 2 \\ 1 & 3 & 4 \end{bmatrix}$$`, number('-79'), steps(
        'Go across the top row', raw`$$\begin{aligned} & 2(-8 - 6) \\ & - 4(12 - 2) \\ & - 1(9 + 2) \end{aligned}$$`,
        'Add', raw`$$-28 - 40 - 11 = -79$$`)),
      p('trig-identities', raw`Find all values of $\theta$, where $0° \le \theta < 360°$, such that $$2\sin\theta - 2\sin\theta\cos\theta + \cos\theta = 1$$`, all('0', '30', '150'), steps(
        'Factor in groups', raw`$$2\sin\theta(1 - \cos\theta) - (1 - \cos\theta) = 0$$ $$(2\sin\theta - 1)(1 - \cos\theta) = 0$$`,
        'Solve', raw`$\sin\theta = \frac12$ at 30° and 150°. $\cos\theta = 1$ at 0°.`)),
    ],
  ],
  relays: [
    [
      s('inequalities', raw`Find the greatest possible integer $x$, such that $3x + 4 > 5x - 2$.`, '2', '4^A', '4^2', '16', steps(
        'Solve', raw`$$6 > 2x$$ $$x < 3$$`,
        'Find the greatest integer', raw`It is **2**.`)),
      s('literal', ages('Mary'), '15', '8(X - B)', '8(16 - 15)', '8', ageSteps()),
      s('areas', inscribed('B - A'), '64', 'C - 6X', '64 - 6(8)', '16', inscribedSteps('128 - 64 = 64')),
      s('algebraic-fractions', raw`Determine the largest possible value of $x$, such that $$\frac{x}{x + 1} + \frac{3x - 1}{3x} = \frac{x + 1}{x}$$`, '2', raw`\frac{X}{2D}`, raw`\frac{16}{4}`, '4', steps(
        'Clear the fractions', raw`Multiply by $3x(x + 1)$: $$3x^2 + (3x - 1)(x + 1) = 3(x + 1)^2$$`,
        'Write a quadratic', raw`$$6x^2 + 2x - 1 = 3x^2 + 6x + 3$$ $$3x^2 - 4x - 4 = 0$$ $$(3x + 2)(x - 2) = 0$$`,
        'Pick the largest', raw`$x = 2$`)),
      s('logs', logs('largest'), '12', '4E - 5X', '4(12) - 5(4)', '28', logSteps(12)),
    ],
    [
      s('inequalities', raw`Find the greatest possible integer $x$, such that $2x - 5 > 6x + 7$.`, '-4', 'A + 5', '-4 + 5', '1', steps(
        'Solve', raw`$$-12 > 4x$$ $$x < -3$$`,
        'Find the greatest integer', raw`It is **-4**.`)),
      s('literal', ages('Joseph'), '36', raw`\frac{B}{X + 3}`, raw`\frac{36}{4}`, '9', ageSteps('Find Joseph', raw`$$3(15) - 9 = 36$$`)),
      s('areas', inscribed('A + B'), '192', 'C - 20X', '192 - 20(9)', '12', inscribedSteps('64 + 128 = 192')),
      s('algebraic-fractions', raw`Determine the largest possible value of $x$, such that $$\frac{x}{x + 1} + \frac{2x + 1}{4x} = \frac{x + 4}{4}$$`, '1', 'X - D^3', '12 - 1^3', '11', steps(
        'Clear the fractions', raw`Multiply by $4x(x + 1)$: $$4x^2 + (2x + 1)(x + 1)$$ $$= x(x + 1)(x + 4)$$`,
        'Put it on one side', raw`$$6x^2 + 3x + 1 = x^3 + 5x^2 + 4x$$ $$x^3 - x^2 + x - 1 = 0$$`,
        'Factor', raw`$$(x - 1)(x^2 + 1) = 0$$ $x^2 + 1$ is never 0, so $x = 1$.`)),
      s('logs', logs('smallest'), '6', '6E - 3X', '6(6) - 3(11)', '3', logSteps(6)),
    ],
    [
      s('algebraic-fractions', nested(2), '4', raw`\frac{A}{(-1)^3}`, raw`\frac{4}{-1}`, '-4', nestedSteps(2)),
      s('literal', raw`The sum of three consecutive positive integers is three less than the product of the smallest and the largest of these integers. Find the value of the sum of the three integers.`, '12', raw`\frac{B}{X - 2}`, raw`\frac{12}{-6}`, '-2', steps(
        'Write an equation', raw`Let them be $x - 1$, $x$ and $x + 1$: $$3x = (x - 1)(x + 1) - 3$$`,
        'Solve', raw`$$x^2 - 3x - 4 = 0$$ $$(x - 4)(x + 1) = 0$$ $$x = 4$$`,
        'Add', raw`$$3 + 4 + 5 = 12$$`)),
      s('circles', chord(10), '8', 'X^{C/2}', '(-2)^4', '16', chordSteps(10, 2), { figure: 's-2013-chords' }),
      s('conics', raw`Find the sum of the coordinates of the ordered pairs of the intersection(s) of $x + 4y = 1$ and $y = x^2 + x - 5$.`, '-7/16', 'DX', raw`-\tfrac{7}{16}(16)`, '-7', steps(
        'Put the second in the first', raw`$$x + 4(x^2 + x - 5) = 1$$ $$4x^2 + 5x - 21 = 0$$ $$(4x - 7)(x + 3) = 0$$`,
        'Find each y', raw`$y = \frac{1 - x}{4}$: the points are $(-3, 1)$ and $\left(\frac74, -\frac{3}{16}\right)$.`,
        'Add all four', raw`$$-3 + 1 + \tfrac74 - \tfrac{3}{16} = -\tfrac{7}{16}$$`)),
      s('conics', ellipse('h + k + a + b'), '20', raw`\frac{E}{X + 9}`, raw`\frac{20}{2}`, '10', ellipseSteps('5 - 3 + 8 + 10 = 20'), ellipseNote),
    ],
    [
      s('algebraic-fractions', nested(3), '5', raw`\frac{4}{3 - A}`, raw`\frac{4}{-2}`, '-2', nestedSteps(3)),
      s('literal', raw`The sum of three consecutive positive integers is 5 less than the product of the two smallest of these integers. Find the sum of the three integers.`, '15', raw`\frac{B}{X - 3}`, raw`\frac{15}{-5}`, '-3', steps(
        'Write an equation', raw`Let them be $x$, $x + 1$ and $x + 2$: $$3x + 3 = x(x + 1) - 5$$`,
        'Solve', raw`$$x^2 - 2x - 8 = 0$$ $$(x - 4)(x + 2) = 0$$ $$x = 4$$`,
        'Add', raw`$$4 + 5 + 6 = 15$$`)),
      s('circles', chord(15), '12', '(X + 1)^{C/2}', '(-2)^6', '64', chordSteps(15, 3), { figure: 's-2013-chords' }),
      s('conics', raw`Find the sum of the coordinates of the ordered pairs of the intersection(s) of $x + 3y = 1$ and $y = x^2 + x - 1$.`, '-2/9', raw`\frac{-X}{3D}`, raw`-64 \div \left(-\tfrac23\right)`, '96', steps(
        'Put the second in the first', raw`$$x + 3(x^2 + x - 1) = 1$$ $$3x^2 + 4x - 4 = 0$$ $$(3x - 2)(x + 2) = 0$$`,
        'Find each y', raw`$y = \frac{1 - x}{3}$: the points are $(-2, 1)$ and $\left(\frac23, \frac19\right)$.`,
        'Add all four', raw`$$-2 + 1 + \tfrac23 + \tfrac19 = -\tfrac29$$`)),
      s('conics', ellipse('(a + b) - (h + k)'), '16', raw`\frac{X}{E - 4}`, raw`\frac{96}{12}`, '8', ellipseSteps('(8 + 10) - (5 - 3) = 16'), ellipseNote),
    ],
  ],
  team: [
    [
      p('coordinate', raw`Find the sum of the $x$-intercept, $y$-intercept and slope of the line whose equation is $3x + 4y = 7$. Express your answer as a mixed number.`, number('10/3'), steps(
        'Find each one', raw`The $x$-intercept is $\frac73$, the $y$-intercept is $\frac74$ and the slope is $-\frac34$.`,
        'Add', raw`$$\tfrac73 + \tfrac74 - \tfrac34 = \tfrac73 + 1 = 3\tfrac13$$`)),
      p('percent', raw`The original price of a Kindle is $\$100$. A 10% discount of the original price was issued after the first week. A 9% discount of the original price was issued after the second week. This discount continued weekly by a difference of 1% until there was no discount. What was the price of the Kindle at that time?`, number('45'), steps(
        'Add the discounts', raw`They are all percents of the original price: $$10 + 9 + 8 + \cdots + 1 = 55$$`,
        'Subtract', raw`55% of $\$100$ is $\$55$: $$100 - 55 = 45$$`)),
      p('algebraic-fractions', raw`Simplify: $$\frac{x^3 - 6x^2 + 11x - 6}{x^3 - 2x^2 - 5x + 6}$$`, expression('(x - 2)/(x + 2)'), steps(
        'Factor each part', raw`$x = 1$ and $x = 3$ make both 0: $$\frac{(x - 1)(x - 2)(x - 3)}{(x - 1)(x + 2)(x - 3)}$$`,
        'Cancel', raw`$$\frac{\cancel{(x - 1)}(x - 2)\cancel{(x - 3)}}{\cancel{(x - 1)}(x + 2)\cancel{(x - 3)}}$$ $$= \frac{x - 2}{x + 2}$$`)),
      p('number-theory', raw`Find the quotient when 22024 base six is divided by 52 base six. Give the answer in base six.`, number('235', { units: ['(base 6)', 'base 6', 'base six', '_6'] }), steps(
        'Change both to base 10', raw`$$2(1296) + 2(216) + 2(6) + 4 = 3040$$ $$5(6) + 2 = 32$$`,
        'Divide', raw`$$3040 \div 32 = 95$$`,
        'Change back to base 6', raw`$$95 = 2(36) + 3(6) + 5$$ So it is $235_6$.`)),
      p('inequalities', raw`$f(x) = 2x - 3$ and $g(x) = \dfrac{1 - x^2}{x}$. For what values of $x$ is $\dfrac{g(x)}{f(x)} > 0$?`, interval('-1 < x < 0 or 1 < x < 3/2'), steps(
        'Write one fraction', raw`$$\frac{1 - x^2}{x(2x - 3)} > 0$$`,
        'Find the important numbers', raw`The top is 0 at $\pm1$. The bottom is 0 at 0 and $\frac32$.`,
        'Test each part', raw`It is negative at $-2$, positive at $-\frac12$, negative at $\frac12$, positive at $\frac54$ and negative at 2.`,
        'Write the answer', raw`$$-1 < x < 0$$ $$1 < x < \tfrac32$$`),
      review('wording', raw`It asks "For what values of $x$ is the domain of $\frac{g(x)}{f(x)} > 0$?"`, raw`It asks for what values of $x$ the fraction is greater than 0.`, 'A domain is a set of numbers, so it can\'t be greater than 0. The worked solution finds where the fraction is positive.')),
      p('coordinate', raw`Lines $y = 2x + 1$ and $y = -2x + 11$ intersect at point $P$. $y = a$ contains the base of triangle $PQR$, where $y = a$ is below $P$ and points $R$ and $Q$ are on $y = a$ and on the two lines. Find $R$ and $Q$ if the area of triangle $PQR$ is 18.`, points([['-1/2', '0'], ['11/2', '0']]), steps(
        'Find P', raw`Add the equations: $2y = 12$, so $y = 6$ and $x = \frac52$.`,
        'Compare the base and height', raw`The slopes are 2 and $-2$. Go down $h$, and each line moves $\frac h2$ to the side. So the base is $h$ too.`,
        'Use the area', raw`$$\tfrac12h^2 = 18$$ $$h = 6$$`,
        'Find the points', raw`Go down 6 from $P$ to $y = 0$, and 3 to each side of $\frac52$: $$\left(-\tfrac12, 0\right) \text{ and } \left(\tfrac{11}{2}, 0\right)$$`)),
      p('similarity', raw`Triangle $ABC$ is equilateral with perimeter 36. $Q$ is the centroid of $\triangle ABC$ and the midpoint of segment $\overline{AD}$. Find the perimeter of quadrilateral $ABDC$.`, expression('24 + 8√3'), steps(
        'Find the height', raw`Each side is 12, so the height $AM$ is $6\sqrt3$.`,
        'Use the centroid', raw`$AQ$ is $\frac23$ of the height: $4\sqrt3$. So $QD = 4\sqrt3$ too. $QM = 2\sqrt3$, which leaves $MD = 2\sqrt3$.`,
        'Find DC', raw`$MC = 6$: $$\sqrt{6^2 + (2\sqrt3)^2} = \sqrt{48} = 4\sqrt3$$`,
        'Add', raw`$$12 + 12 + 4\sqrt3 + 4\sqrt3$$ $$= 24 + 8\sqrt3$$`), { figure: 's-2013-centroid' }),
      p('functions', raw`Find the largest value of $f(x)$, such that $f(x)$ is a real number and $$f(x) = \sqrt{8x - x^2} - \sqrt{14x - x^2 - 48}$$`, expression('2√3', { form: 'simplest' }), steps(
        'Find the domain', raw`The first root needs $8x - x^2 \ge 0$, so $x$ is from 0 to 8. The second needs $(x - 6)(8 - x) \ge 0$, so $x$ is from 6 to 8. Use 6 to 8.`,
        'Look at each root', raw`The first root gets smaller from 6 to 8. The second root is 0 at $x = 6$, which is as small as it can be.`,
        'Put in x = 6', raw`$$\sqrt{48 - 36} - 0 = \sqrt{12} = 2\sqrt3$$`)),
    ],
    [
      p('polynomials', raw`Find the sum of the coefficients when $3x^2 + 4xy - 10y^2 - 7y^3$ is subtracted from $3xy - 7y^2 - y^3 + x$.`, number('6'), steps(
        'Use 1 for each letter', raw`That gives the sum of the coefficients. The second one: $$3 - 7 - 1 + 1 = -4$$ The first one: $$3 + 4 - 10 - 7 = -10$$`,
        'Subtract', raw`$$-4 - (-10) = 6$$`)),
      p('number-theory', raw`Find the base ten value of $5t63$ base twelve. ($t$ is the digit for ten.)`, number('10155'), steps(
        'Use powers of 12', raw`$$5(1728) + 10(144) + 6(12) + 3$$`,
        'Add', raw`$$8640 + 1440 + 72 + 3 = 10155$$`)),
      p('algebraic-fractions', raw`Simplify $$\cfrac{1}{1 + \cfrac{1}{x - \cfrac{1}{1 - x}}}$$`, expression('(x^2 - x + 1)/x^2'), steps(
        'Start at the bottom', raw`$$x - \frac{1}{1 - x} = \frac{x - x^2 - 1}{1 - x}$$ $$= \frac{x^2 - x + 1}{x - 1}$$`,
        'Flip it and add 1', raw`$$1 + \frac{x - 1}{x^2 - x + 1} = \frac{x^2}{x^2 - x + 1}$$`,
        'Flip again', raw`$$\frac{x^2 - x + 1}{x^2}$$`)),
      p('areas', raw`$ABCDE$ is a right square pyramid. $AC = 6$ and $AE = 5$. Find the volume of the pyramid.`, number('24'), steps(
        'Find the base', raw`$AC$ is a diagonal of the square: $$\tfrac12(6)(6) = 18$$`,
        'Find the height', raw`It meets the middle of $AC$, 3 from $A$: $$\sqrt{5^2 - 3^2} = 4$$`,
        'Find the volume', raw`$$\tfrac13(18)(4) = 24$$`), { figure: 's-2013-pyramid' }),
      p('conics', raw`Write the equation of the line in slope-intercept form which connects the vertices of the parabolas $y = 3x^2 - 6x + 1$ and $y = -2x^2 - 8x + 11$.`, equation('y = -7x + 5'), steps(
        'Find the vertices', raw`Use $x = -\frac{b}{2a}$. The first is at $x = 1$: $(1, -2)$. The second is at $x = -2$: $(-2, 19)$.`,
        'Find the slope', raw`$$\frac{19 + 2}{-2 - 1} = -7$$`,
        'Find b', raw`$$-2 = -7(1) + b$$ $$b = 5$$`)),
      p('complex', raw`Find $|a + b|$, if $a$ and $b$ are integers with no common factor and $$\frac{a - bi}{b - ai} = \frac{12 - 5i}{13}$$`, number('5'), steps(
        'Make the bottom real', raw`Multiply by $b + ai$: $$\frac{2ab + (a^2 - b^2)i}{a^2 + b^2} = \frac{12 - 5i}{13}$$`,
        'Match the parts', raw`$$a^2 + b^2 = 13$$ $$a^2 - b^2 = -5$$ $$2ab = 12$$`,
        'Solve', raw`$a^2 = 4$ and $b^2 = 9$, and $ab$ is positive. So they are 2 and 3, or $-2$ and $-3$: $$|a + b| = 5$$`),
      review('wording', raw`It doesn't say what kind of numbers $a$ and $b$ are.`, raw`It says that they are integers with no common factor.`, raw`Only the ratio $a : b = 2 : 3$ is fixed. For example, $a = 4$ and $b = 6$ works too, and gives 10. The answer sheet has 5.`)),
      p('inequalities', raw`Find all values of $x$ such that $$\frac{|3x - 1|}{|x + 1|} \le |x - 1|$$`, interval('x ≤ (-3 - √17)/2 or 0 ≤ x ≤ (-3 + √17)/2 or x ≥ 3', { help: 'You can type a root in an end, like x ≤ (1 - sqrt(5))/2.' }), steps(
        'Clear the fraction', raw`$|x + 1|$ is positive when $x \ne -1$: $$|3x - 1| \le |x^2 - 1|$$`,
        'Find where they are equal', raw`$3x - 1 = x^2 - 1$ gives 0 and 3. $3x - 1 = 1 - x^2$ gives $x^2 + 3x - 2 = 0$: $$x = \frac{-3 \pm \sqrt{17}}{2}$$ These are about $-3.6$ and 0.6.`,
        'Test each part', raw`It is true at $-4$, false at $-2$ and at $-\frac12$, true at $\frac14$, false at 2 and true at 4.`,
        'Write the answer', raw`$$x \le \frac{-3 - \sqrt{17}}{2}$$ $$0 \le x \le \frac{-3 + \sqrt{17}}{2}$$ $$x \ge 3$$`)),
      p('sequences', raw`Let $a_1, a_2, a_3, \ldots, a_k, \ldots$ be an infinite arithmetic series. $a_4 + a_7 + a_{10} = 17$ and $$a_4 + a_5 + a_6 + \cdots + a_{14} = 77$$ If $a_k = 13$, find $k$.`, number('18'), steps(
        'Use the middle terms', raw`The middle of the first three is $a_7 = \frac{17}{3}$. The middle of the other eleven is $a_9 = \frac{77}{11} = 7$.`,
        'Find the step', raw`$$2d = 7 - \tfrac{17}{3} = \tfrac43$$ $$d = \tfrac23$$`,
        'Count from the 9th term', raw`$$\frac{13 - 7}{2/3} = 9$$ $$k = 9 + 9 = 18$$`)),
    ],
  ],
});
